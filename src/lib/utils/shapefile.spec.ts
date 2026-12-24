import type { AsyncDuckDB } from '@duckdb/duckdb-wasm';
import { strFromU8, strToU8, zipSync } from 'fflate';
import { describe, expect, test } from 'vitest';

import { registerShapefile } from '#lib/utils/shapefile.ts';

describe('registerShapefile', () => {
  /**
   * Register a zipped Shapefile, recording the files registered with DuckDB.
   *
   * @param entries The names and text contents of the files in the archive.
   * @returns A dictionary mapping registered file names to their text contents.
   */
  async function register(
    entries: Record<string, string>
  ): Promise<Record<string, string>> {
    const registered: Record<string, string> = {};
    const db = {
      registerFileBuffer: async (name: string, bytes: Uint8Array) => {
        registered[name] = strFromU8(bytes);
      }
    } as unknown as AsyncDuckDB;

    const zip = zipSync(
      Object.fromEntries(
        Object.entries(entries).map(([name, text]) => [name, strToU8(text)])
      )
    );
    const base64 = Buffer.from(zip).toString('base64');

    await registerShapefile(
      db,
      'layer__1',
      `data:application/zip;base64,${base64}`
    );

    return registered;
  }

  test('should register all files under the provided name', async () => {
    expect(
      await register({
        'a.shp': 'shp',
        'a.shx': 'shx',
        'a.dbf': 'dbf',
        'a.prj': 'prj',
        'a.cpg': 'UTF-8',
        'a.shp.xml': 'xml'
      })
    ).toEqual({
      'layer__1.shp': 'shp',
      'layer__1.shx': 'shx',
      'layer__1.dbf': 'dbf',
      'layer__1.prj': 'prj',
      'layer__1.cpg': 'UTF-8'
    });
  });

  test('should support nested folders, uppercase extensions, and macOS archives', async () => {
    const files = await register({
      'data/A.SHP': 'shp',
      'data/A.SHX': 'shx',
      'data/A.DBF': 'dbf',
      'data/A.PRJ': 'prj',
      '__MACOSX/data/._A.SHP': 'fork'
    });

    expect(files['layer__1.shp']).toBe('shp');
    expect(files['layer__1.prj']).toBe('prj');
  });

  test('should default to WGS84 and ISO-8859-1', async () => {
    const files = await register({ 'a.shp': '', 'a.shx': '', 'a.dbf': '' });

    expect(files['layer__1.prj']).toContain('GCS_WGS_1984');
    expect(files['layer__1.cpg']).toBe('ISO-8859-1');
  });

  test('should read Windows-1252 attributes as ISO-8859-1', async () => {
    const files = await register({
      'a.shp': '',
      'a.shx': '',
      'a.dbf': '',
      'a.cpg': 'ANSI 1252'
    });

    expect(files['layer__1.cpg']).toBe('ISO-8859-1');
  });

  test('should reject archives without exactly one complete Shapefile', async () => {
    await expect(register({ 'a.dbf': '' })).rejects.toThrow('found 0');
    await expect(register({ 'a.shp': '', 'b.shp': '' })).rejects.toThrow(
      'found 2'
    );
    await expect(register({ 'a.shp': '', 'a.dbf': '' })).rejects.toThrow(
      '.shx'
    );
  });
});
