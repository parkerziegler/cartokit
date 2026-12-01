import type { Page } from '@playwright/test';
import type { Geometry } from 'geojson';

/**
 * Query the topmost rendered feature in a layer at a pixel, or the feature with
 * a specific id if one is provided.
 *
 * @param page The Playwright {@link Page} instance.
 * @param layerId The id of the layer to query.
 * @param point The pixel, relative to the map container, to query at.
 * @param featureId The id of the feature to find, if any.
 * @returns The feature's id and geometry, or undefined if no feature matches.
 */
export function queryFeatureAt(
  page: Page,
  layerId: string,
  point: [number, number],
  featureId?: string | number
): Promise<
  { id: string | number | undefined; geometry: Geometry } | undefined
> {
  return page.evaluate(
    ({ layerId, point, featureId }) => {
      const features = window.__map!.queryRenderedFeatures(point, {
        layers: [layerId]
      });
      const feature =
        featureId === undefined
          ? features[0]
          : features.find((f) => f.id === featureId);

      return feature
        ? { id: feature.id, geometry: feature.geometry }
        : undefined;
    },
    { layerId, point, featureId }
  );
}
