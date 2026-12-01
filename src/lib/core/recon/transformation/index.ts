import type { GeoJSONSource } from 'maplibre-gl';

import type { ReconFnParams, ReconFnResult } from '#lib/core/recon/index.ts';
import { db } from '#lib/state/db.svelte.ts';
import { map } from '#lib/state/map.svelte.ts';
import type { CartoKitTableSource } from '#lib/types/source.ts';
import { readTableAsGeoJSON } from '#lib/utils/db.ts';
import { getTransitiveLayerDescendants } from '#lib/utils/ir.ts';

/**
 * Reconcile transformation-related {@link CartoKitDiff}s based on the target
 * {@link CartoKitIR}.
 *
 * @param params A promise that resolves to the {@link ReconFnParams}, including
 * the current {@link CartoKitDiff} and target {@link CartoKitIR}.
 * @returns A promise that resolves to the {@link ReconFnResult}, including
 * the current {@link CartoKitDiff} and target {@link CartoKitIR}.
 */
export async function reconTransformationDiffs(
  params: Promise<ReconFnParams>
): Promise<ReconFnResult> {
  const { diff, targetIR } = await params;

  switch (diff.type) {
    case 'update-buffer-distance': {
      const entries = [
        {
          layerId: diff.layerId,
          source: targetIR.layers[diff.layerId].source as CartoKitTableSource
        },
        ...Array.from(getTransitiveLayerDescendants(targetIR, diff.layerId))
          .filter((descendant) => !targetIR.layers[descendant].layout.deleted) // Avoid redrawing soft-deleted layers.
          .map((descendant) => ({
            layerId: descendant,
            source: targetIR.layers[descendant].source as CartoKitTableSource
          }))
      ];

      // Read all affected tables and swap them into their respective layers'
      // existing sources.
      for (const { layerId, source } of entries) {
        const geojson = await readTableAsGeoJSON(
          db.value!.conn,
          layerId,
          source.table
        );

        map.value!.getSource<GeoJSONSource>(layerId)?.setData(geojson);
      }

      break;
    }
  }

  return {
    diff,
    targetIR
  };
}
