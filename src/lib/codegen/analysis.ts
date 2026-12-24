import type { CartoKitIR, CartoKitLayer } from '#lib/types/index.ts';
import type {
  CartoKitBackend,
  CartoKitBackendAnalysis
} from '#lib/types/codegen.ts';
import {
  hasDescendantsRequiringData,
  isLayerDataRequired
} from '#lib/utils/ir.ts';

/**
 * Determine whether we need to include the PMTiles client library.
 *
 * @param ir The current {@link CartoKitIR}.
 * @param backend The code generation {@link CartoKitBackend} for the analysis.
 * @returns A Boolean value indicating whether we need to include the PMTiles
 * client library.
 */
export function isPMTilesRequired(
  ir: CartoKitIR,
  backend: CartoKitBackend
): boolean {
  return (
    backend.library === 'maplibre' &&
    Object.values(ir.layers).some((layer) => layer.source.type === 'pmtiles')
  );
}

/**
 * Determine whether we need to include DuckDB to load GeoParquet, FlatGeobuf,
 * or Shapefile sources or derive layers from other layers.
 *
 * The call to isLayerDataRequired helps to guard against a case like the
 * following:
 *
 * 1. A user uploads a GeoParquet file and applies a transformation, generating
 *    a descedant layer.
 * 2. They soft delete the parent layer, flipping its deleted flag to true.
 * 3. They later delete the descendant layer, orphaning the parent layer in the
 *    the dependency graph.
 *
 * @param ir The current {@link CartoKitIR}.
 * @returns A Boolean value indicating whether DuckDB is required.
 */
function isDuckDBRequired(ir: CartoKitIR): boolean {
  return Object.values(ir.layers).some(
    (layer) =>
      ['flatgeobuf', 'geoparquet', 'shapefile', 'table'].includes(
        layer.source.type
      ) && isLayerDataRequired(ir, layer.id)
  );
}

/**
 * Determine whether a layer's uploaded file must be registered in DuckDB's
 * virtual file system. This is the case for local GeoParquet and FlatGeobuf
 * files whose data the generated program reads, and for local GeoJSON files
 * read by derived layers. Shapefiles are registered separately, since they must
 * be extracted from their .zip archive first.
 *
 * @param ir The current {@link CartoKitIR}.
 * @param layer The {@link CartoKitLayer} to check.
 * @returns A Boolean value indicating whether the layer's file must be
 * registered.
 */
export function isLayerFileRegistrationRequired(
  ir: CartoKitIR,
  layer: CartoKitLayer
): boolean {
  if (layer.source.location.type !== 'file') {
    return false;
  }

  switch (layer.source.type) {
    case 'flatgeobuf':
    case 'geoparquet':
      return isLayerDataRequired(ir, layer.id);
    case 'geojson':
      return hasDescendantsRequiringData(ir, layer.id);
    case 'pmtiles':
    case 'shapefile':
    case 'table':
      return false;
  }
}

/**
 * Determine whether we need to register files in DuckDB's virtual file system.
 *
 * @param ir The current {@link CartoKitIR}.
 * @returns A Boolean value indicating whether file registration is required.
 */
function isDuckDBFileRegistrationRequired(ir: CartoKitIR): boolean {
  return Object.values(ir.layers).some((layer) =>
    isLayerFileRegistrationRequired(ir, layer)
  );
}

/**
 * Determine whether we need to extract and register zipped Shapefiles.
 *
 * @param ir The current {@link CartoKitIR}.
 * @returns A Boolean value indicating whether any Shapefile's data is required.
 */
function isShapefileRequired(ir: CartoKitIR): boolean {
  return Object.values(ir.layers).some(
    (layer) =>
      layer.source.type === 'shapefile' && isLayerDataRequired(ir, layer.id)
  );
}

/**
 * Analyze the CartoKit IR to glean relevant information for code generation.
 *
 * @param ir The CartoKit IR.
 * @param backend The {@link CartoKitBackend} for the analysis.
 * @returns A {@link CartoKitBackendAnalysis}.
 */
export function analyzeIR(
  ir: CartoKitIR,
  backend: CartoKitBackend
): CartoKitBackendAnalysis {
  return {
    language: backend.language,
    library: backend.library,
    isPMTilesRequired: isPMTilesRequired(ir, backend),
    isDuckDBRequired: isDuckDBRequired(ir),
    isDuckDBFileRegistrationRequired: isDuckDBFileRegistrationRequired(ir),
    isShapefileRequired: isShapefileRequired(ir)
  };
}
