import type { AsyncDuckDB } from '@duckdb/duckdb-wasm';
import { strToU8, unzipSync } from 'fflate';

// Shapefiles without a .prj file are assumed to use WGS84.
const WGS84 =
  'GEOGCS["GCS_WGS_1984",DATUM["D_WGS_1984",SPHEROID["WGS_1984",6378137.0,298.257223563]],PRIMEM["Greenwich",0.0],UNIT["Degree",0.0174532925199433]]';

/**
 * Register the files of a zipped Shapefile in DuckDB's virtual file system.
 *
 * GDAL's own .zip support can't read from DuckDB-Wasm's virtual file system, so
 * we extract the archive ourselves.
 *
 * @param db The DuckDB database instance.
 * @param name The name to register the Shapefile under, without an extension.
 * @param url The URL of the .zip archive.
 */
export async function registerShapefile(
  db: AsyncDuckDB,
  name: string,
  url: string
): Promise<void> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to load Shapefile: ${response.status}.`);
  }

  // Skip the resource forks macOS adds to .zip archives.
  const entries = unzipSync(new Uint8Array(await response.arrayBuffer()), {
    filter: (file) =>
      !file.name.startsWith('__MACOSX/') &&
      /\.(cpg|dbf|prj|shp|shx)$/i.test(file.name)
  });
  const paths = Object.keys(entries);
  const shapefiles = paths.filter((path) => /\.shp$/i.test(path));

  if (shapefiles.length !== 1) {
    throw new Error(
      `Expected the .zip archive to contain one .shp file, found ${shapefiles.length}.`
    );
  }

  const stem = shapefiles[0].slice(0, -'.shp'.length).toLowerCase();
  const files = new Map<string, Uint8Array>();

  for (const ext of ['cpg', 'dbf', 'prj', 'shp', 'shx']) {
    const path = paths.find((path) => path.toLowerCase() === `${stem}.${ext}`);

    if (path) {
      files.set(ext, entries[path]);
    }
  }

  for (const ext of ['dbf', 'shx']) {
    if (!files.has(ext)) {
      throw new Error(
        `The .zip archive is missing the Shapefile's .${ext} file.`
      );
    }
  }

  if (!files.has('prj')) {
    files.set('prj', strToU8(WGS84));
  }

  // DuckDB-Wasm can only decode UTF-8 and ISO-8859-1 attributes. Use the latter
  // when no encoding is declared, as GDAL does, and to approximate Windows-1252.
  const encoding = new TextDecoder().decode(files.get('cpg'));

  if (!encoding.trim() || encoding.includes('1252')) {
    files.set('cpg', strToU8('ISO-8859-1'));
  }

  await Promise.all(
    Array.from(files, ([ext, bytes]) =>
      db.registerFileBuffer(`${name}.${ext}`, bytes)
    )
  );
}
