import type { Geometry } from 'geojson';

import type { CartoKitLayer } from '#lib/types/index.ts';
import type { AttributeKind } from '#lib/types/attribute.ts';
import type { CartoKitSource, VectorGeometry } from '#lib/types/source.ts';

/**
 * Represents a per-attribute catalog entry for a quantitative attribute,
 * including pre-computed classification statistics.
 */
export interface QuantitativeAttributeEntry {
  /** The logical kind of the attribute, 'Quantitative'. */
  kind: Extract<AttributeKind, 'Quantitative'>;
  /** The minimum value of the attribute. */
  min: number;
  /** The maximum value of the attribute. */
  max: number;
  /** The domain of the attribute. */
  domain: number[];
  /** The number of unique values for the attribute. */
  unique: number;
  /** The pre-computed quantile breaks for the attribute. */
  Quantile: {
    3: { breaks: number[] };
    4: { breaks: number[] };
    5: { breaks: number[] };
    6: { breaks: number[] };
    7: { breaks: number[] };
    8: { breaks: number[] };
    9: { breaks: number[] };
  };
  /** The pre-computed equal interval breaks for the attribute. */
  'Equal Interval': {
    3: { breaks: number[] };
    4: { breaks: number[] };
    5: { breaks: number[] };
    6: { breaks: number[] };
    7: { breaks: number[] };
    8: { breaks: number[] };
    9: { breaks: number[] };
  };
  /** The pre-computed Jenks breaks for the attribute. */
  Jenks: {
    3: { breaks: number[] };
    4: { breaks: number[] };
    5: { breaks: number[] };
    6: { breaks: number[] };
    7: { breaks: number[] };
    8: { breaks: number[] };
    9: { breaks: number[] };
  };
}

/** Represents a per-attribute catalog entry for a categorical attribute. */
export interface CategoricalAttributeEntry {
  /** The logical kind of the attribute, 'Categorical'. */
  kind: Extract<AttributeKind, 'Categorical'>;
  /** The unique values of the attribute. */
  values: string[] | number[] | boolean[];
  /** The number of unique values for the attribute. */
  unique: number;
}

/** Represents a per-attribute entry in the {@link Catalog}. */
export type AttributeEntry =
  QuantitativeAttributeEntry | CategoricalAttributeEntry;

/**
 * Represents a catalog entry for a {@link CartoKitLayer} whose data is stored in
 * DuckDB: a GeoJSON, GeoParquet, or FlatGeobuf source, or a layer derived from
 * another layer's table.
 */
export interface DuckDBCatalogEntry {
  /** The type of the layer's source. */
  type: Exclude<CartoKitSource['type'], 'pmtiles'>;
  /** The geometry type of the file's primary geometry column. */
  geometryType: Geometry['type'];
  /** The number of features in the layer. */
  count: number;
  /** A dictionary mapping attribute names to entries. */
  attributes: Record<string, AttributeEntry>;
}

/** Represents a catalog entry for a {@link CartoKitLayer} backed by PMTiles. */
export interface PMTilesCatalogEntry {
  /** The type of the catalog entry ('pmtiles'). */
  type: 'pmtiles';
  /** The geometry type of the vector tile source layer. */
  geometryType: VectorGeometry;
  /** The number of features in the layer. */
  count: number;
  /** A dictionary mapping attribute names to entries. */
  attributes: Record<string, AttributeEntry>;
}

/** Represents a layer entry in the catalog. */
export type CatalogEntry = DuckDBCatalogEntry | PMTilesCatalogEntry;

/** Represents a catalog mapping layerIds to layer metadata. */
export type Catalog = Record<CartoKitLayer['id'], CatalogEntry>;
