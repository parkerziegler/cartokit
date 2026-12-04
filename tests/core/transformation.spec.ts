import * as path from 'node:path';
import * as url from 'node:url';

import { expect, test, type Page } from '@playwright/test';
import * as turf from '@turf/turf';

import { queryFeatureAt } from '../utils/feature';
import { waitForMapIdle } from '../utils/idle';
import { openCartokit } from '../utils/navigate';

const __dirname = url.fileURLToPath(new URL('.', import.meta.url));

test.describe('transformation', () => {
  test.describe('Polygon transformations', () => {
    test.beforeEach(async ({ page }) => {
      await openCartokit(page);

      // Open the Add Layer modal.
      await page.getByTestId('add-layer-button').click();
      await expect(page.getByTestId('add-layer-modal')).toBeVisible();

      // Select the From File tab.
      await page.getByRole('tab', { name: 'From File' }).click();

      // Upload the Climate Impact Regions GeoJSON file.
      await page
        .locator('#from-file-input')
        .setInputFiles(
          path.join(
            __dirname,
            '../data/workflow-6/wapo-climate-impact-regions.json'
          )
        );

      // Specify the layer's Display Name.
      await page.getByLabel('Display Name').fill('Climate Impact Regions');

      // Add the layer.
      await page
        .getByTestId('add-layer-modal')
        .getByRole('button', { name: 'Add' })
        .click();

      // Wait for the loading indicator to disappear.
      await page.getByTestId('loading-indicator').waitFor({ state: 'hidden' });

      // Ensure the Add Layer modal is no longer visible.
      await expect(page.getByTestId('add-layer-modal')).not.toBeVisible({
        timeout: 10000
      });

      // Wait for the map to tile and render the data.
      await waitForMapIdle(page);
    });

    test('should apply a Centroid transformation to a Polygon layer', async ({
      page
    }) => {
      // Right click on a Polygon feature.
      await page
        .locator('#map')
        .click({ button: 'right', position: { x: 400, y: 400 } });

      const contextMenu = page.getByTestId('context-menu');
      await expect(contextMenu).toBeVisible();

      // Hover the Centroid entry.
      const centroidButton = contextMenu.getByText('Centroid');
      await centroidButton.hover();

      // Wait for the Preview to render.
      await waitForMapIdle(page);

      // Ensure the Preview renders.
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              !!window.__map!.getLayer('climate_impact_regions__1-speculate')
          )
        )
        .toBe(true);

      // Click on the entry.
      await centroidButton.click();

      // Allow the new data to tile.
      await waitForMapIdle(page);

      // Verify the layer exists in the Layers Panel.
      const layerEntries = page.getByTestId('layer-entry');
      await expect(layerEntries).toHaveCount(2);
      await expect(layerEntries.first()).toContainText('(Centroids)');
    });

    test('should apply an Envelope transformation to a Polygon layer', async ({
      page
    }) => {
      // Right click on a Polygon feature.
      await page
        .locator('#map')
        .click({ button: 'right', position: { x: 400, y: 400 } });

      const contextMenu = page.getByTestId('context-menu');
      await expect(contextMenu).toBeVisible();

      // Hover the Envelope entry.
      const envelopeButton = contextMenu.getByText('Envelope');
      await envelopeButton.hover();

      // Wait for the Preview to render.
      await waitForMapIdle(page);

      // Ensure the Preview renders.
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              !!window.__map!.getLayer('climate_impact_regions__1-speculate')
          )
        )
        .toBe(true);

      // Click on the entry.
      await envelopeButton.click();

      // Allow the new data to tile.
      await waitForMapIdle(page);

      // Verify the layer exists in the Layers Panel.
      const layerEntries = page.getByTestId('layer-entry');
      await expect(layerEntries).toHaveCount(2);
      await expect(layerEntries.first()).toContainText('(Envelopes)');
    });
  });

  test.describe('Point transformations', () => {
    test.beforeEach(async ({ page }) => {
      await openCartokit(page);

      // Open the Add Layer modal.
      await page.getByTestId('add-layer-button').click();
      await expect(page.getByTestId('add-layer-modal')).toBeVisible();

      // Select the From Gallery tab.
      await page.getByRole('tab', { name: 'From Gallery' }).click();

      // Add the US Power Plants layer.
      await page.getByRole('button', { name: /US Power Plants/ }).click();

      // Ensure the Add Layer modal is no longer visible.
      await expect(page.getByTestId('add-layer-modal')).not.toBeVisible({
        timeout: 10000
      });

      // Wait for the map to tile and render the data.
      await waitForMapIdle(page);
    });

    test('should apply a Buffer transformation to a Point layer', async ({
      page
    }) => {
      // Right click on a Point feature.
      await page
        .locator('#map')
        .click({ button: 'right', position: { x: 500, y: 350 } });

      const contextMenu = page.getByTestId('context-menu');
      await expect(contextMenu).toBeVisible();

      // Hover the Buffer entry.
      const bufferButton = contextMenu.getByText('Buffer');
      await bufferButton.hover();

      // Wait for the Preview to render.
      await waitForMapIdle(page);

      // Ensure the Preview renders.
      await expect
        .poll(() =>
          page.evaluate(
            () => !!window.__map!.getLayer('us_power_plants__1-speculate')
          )
        )
        .toBe(true);

      // Click on the entry.
      await bufferButton.click();

      // Allow the new data to tile.
      await waitForMapIdle(page);

      // Verify the layer exists in the Layers Panel.
      const layerEntries = page.getByTestId('layer-entry');
      await expect(layerEntries).toHaveCount(2);
      await expect(layerEntries.first()).toContainText('(Buffers)');
    });

    test('should apply an adjusted Buffer transformation to a Point layer', async ({
      page
    }) => {
      // Right click on a Point feature.
      await page
        .locator('#map')
        .click({ button: 'right', position: { x: 500, y: 350 } });

      const contextMenu = page.getByTestId('context-menu');
      await expect(contextMenu).toBeVisible();

      // Hover the Buffer entry.
      const bufferEntry = contextMenu
        .getByRole('listitem')
        .filter({ hasText: 'Buffer' });
      await bufferEntry.hover();

      // Open the Buffer's parameters.
      await bufferEntry.getByRole('button').last().click();
      const distanceInput = bufferEntry.getByLabel('Distance (m)');
      await expect(distanceInput).toBeVisible();

      // Wait for the Preview to render.
      await waitForMapIdle(page);

      // Ensure the Preview renders.
      await expect
        .poll(() =>
          page.evaluate(
            () => !!window.__map!.getLayer('us_power_plants__1-speculate')
          )
        )
        .toBe(true);

      // Adjust the Buffer distance.
      const distance = Number(await distanceInput.inputValue()) * 2;
      await distanceInput.fill(distance.toString());
      await distanceInput.press('Enter');

      // Ensure the Preview persists while the parameters are being edited.
      await waitForMapIdle(page);
      await expect
        .poll(() =>
          page.evaluate(
            () => !!window.__map!.getLayer('us_power_plants__1-speculate')
          )
        )
        .toBe(true);

      // Ensure the adjusted distance is retained.
      await expect(distanceInput).toHaveValue(distance.toString());

      // Click on the entry.
      await bufferEntry.getByText('Buffer').click();

      // Allow the new data to tile.
      await waitForMapIdle(page);

      // Verify the layer exists in the Layers Panel.
      const layerEntries = page.getByTestId('layer-entry');
      await expect(layerEntries).toHaveCount(2);
      await expect(layerEntries.first()).toContainText('(Buffers)');
    });

    test('should remove the Preview when the map zooms while editing Buffer parameters', async ({
      page
    }) => {
      // Right click on a Point feature.
      await page
        .locator('#map')
        .click({ button: 'right', position: { x: 500, y: 350 } });

      const contextMenu = page.getByTestId('context-menu');
      await expect(contextMenu).toBeVisible();

      // Hover the Buffer entry.
      const bufferEntry = contextMenu
        .getByRole('listitem')
        .filter({ hasText: 'Buffer' });
      await bufferEntry.hover();

      // Open the Buffer's parameters.
      await bufferEntry.getByRole('button').last().click();
      await expect(bufferEntry.getByLabel('Distance (m)')).toBeVisible();

      // Wait for the Preview to render.
      await waitForMapIdle(page);

      // Move the mouse off the context menu, onto the map. The Preview should
      // persist because the parameters are still open.
      await page.mouse.move(500, 300);
      await expect
        .poll(() =>
          page.evaluate(
            () => !!window.__map!.getLayer('us_power_plants__1-speculate')
          )
        )
        .toBe(true);

      // Zoom the map, which closes the context menu.
      await page.mouse.wheel(0, -500);
      await expect(contextMenu).not.toBeVisible();

      // Ensure the Preview is removed.
      await waitForMapIdle(page);
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              !window.__map!.getLayer('us_power_plants__1-speculate') &&
              !window.__map!.getSource('us_power_plants__1-speculate')
          )
        )
        .toBe(true);
    });
  });

  test.describe('Transformation dependencies', () => {
    test.beforeEach(async ({ page }) => {
      await openCartokit(page);

      // Open the Add Layer modal.
      await page.getByTestId('add-layer-button').click();
      await expect(page.getByTestId('add-layer-modal')).toBeVisible();

      // Select the From Gallery tab.
      await page.getByRole('tab', { name: 'From Gallery' }).click();

      // Add the US Power Plants layer.
      await page.getByRole('button', { name: /US Power Plants/ }).click();

      // Ensure the Add Layer modal is no longer visible.
      await expect(page.getByTestId('add-layer-modal')).not.toBeVisible({
        timeout: 10000
      });

      // Wait for the map to tile and render the data.
      await waitForMapIdle(page);
    });

    test('should delete all downstream layers if a user opts to when removing an upstream layer', async ({
      page
    }) => {
      // Right click on a Point feature.
      await page
        .locator('#map')
        .click({ button: 'right', position: { x: 500, y: 350 } });

      const contextMenu = page.getByTestId('context-menu');
      await expect(contextMenu).toBeVisible();

      // Click the Buffer entry.
      const bufferButton = contextMenu.getByText('Buffer');
      await bufferButton.click();

      // Wait for the data to tile.
      await waitForMapIdle(page);

      // Ensure the Layers Panel shows two entries.
      const layerEntries = page.getByTestId('layer-entry');
      await expect(layerEntries).toHaveCount(2);

      // Click the Remove Layer button for the upstream layer.
      const upstreamLayer = layerEntries.filter({ hasNotText: '(Buffers)' });
      upstreamLayer.getByTestId('remove-layer-button').click();

      // Confirm the Remove Layer dialog appears.
      const confirmRemoveLayerDialog = page.getByTestId(
        'confirm-remove-layer-dialog'
      );
      await expect(confirmRemoveLayerDialog).toBeVisible();

      // Click the Remove n layers button.
      await confirmRemoveLayerDialog
        .getByRole('button', {
          name: /Remove [0-9]+ layers/
        })
        .click();

      // Ensure the Layers Panel is empty.
      await expect(layerEntries).toHaveCount(0);
    });

    test('should keep downstream layers if a user opts to keep upstream data as needed when removing an upstream layer', async ({
      page
    }) => {
      // Right click on a Point feature.
      await page
        .locator('#map')
        .click({ button: 'right', position: { x: 500, y: 350 } });

      const contextMenu = page.getByTestId('context-menu');
      await expect(contextMenu).toBeVisible();

      // Click the Buffer entry.
      const bufferButton = contextMenu.getByText('Buffer');
      await bufferButton.click();

      // Wait for the data to tile.
      await waitForMapIdle(page);

      // Ensure the Layers Panel shows two entries.
      const layerEntries = page.getByTestId('layer-entry');
      await expect(layerEntries).toHaveCount(2);

      // Click the Remove Layer button for the upstream layer.
      const upstreamLayer = layerEntries.filter({ hasNotText: '(Buffers)' });
      await upstreamLayer.getByTestId('remove-layer-button').click();

      // Confirm the Remove Layer dialog appears.
      const confirmRemoveLayerDialog = page.getByTestId(
        'confirm-remove-layer-dialog'
      );
      await expect(confirmRemoveLayerDialog).toBeVisible();

      // Click the Keep data button.
      await confirmRemoveLayerDialog
        .getByRole('button', {
          name: 'Keep data'
        })
        .click();

      // Ensure the buffered layer still exists.
      await expect(layerEntries).toHaveCount(1);
    });
  });

  test.describe('Transformation reactivity', () => {
    test.beforeEach(async ({ page }) => {
      await openCartokit(page);

      // Open the Add Layer modal.
      await page.getByTestId('add-layer-button').click();
      await expect(page.getByTestId('add-layer-modal')).toBeVisible();

      // Select the From Gallery tab.
      await page.getByRole('tab', { name: 'From Gallery' }).click();

      // Add the US Power Plants layer.
      await page.getByRole('button', { name: /US Power Plants/ }).click();

      // Ensure the Add Layer modal is no longer visible.
      await expect(page.getByTestId('add-layer-modal')).not.toBeVisible({
        timeout: 10000
      });

      // Wait for the map to tile and render the data.
      await waitForMapIdle(page);
    });

    test('should recompute descendant layers when changing ancestor parameters', async ({
      page
    }) => {
      // Rebuilding and re-tiling the Buffer and Envelope layers is slow on CI
      // runners without GPU acceleration.
      test.slow();

      // Right click on a Point feature.
      await page
        .locator('#map')
        .click({ button: 'right', position: { x: 500, y: 350 } });

      const contextMenu = page.getByTestId('context-menu');
      await expect(contextMenu).toBeVisible();

      // Click the Buffer entry.
      const bufferButton = contextMenu.getByText('Buffer');
      await bufferButton.click();

      // Wait for the data to tile.
      await waitForMapIdle(page);

      // Ensure the Layers Panel shows two entries.
      const layerEntries = page.getByTestId('layer-entry');
      await expect(layerEntries).toHaveCount(2);

      // Zoom in around the buffered point so the Buffer polygon is large enough
      // to click inside without hitting its control points, which swallow
      // right clicks.
      await page.evaluate(() => {
        const map = window.__map!;
        map.easeTo({
          zoom: map.getZoom() + 1,
          around: map.unproject([500, 350]),
          duration: 0
        });
      });
      await waitForMapIdle(page);

      // Select one of the Buffer polygons to bring up control points. Click
      // diagonally off-center so only the Buffer polygon is hit, not the
      // source point or the control points at the polygon's cardinal extents.
      const insideBuffer = { x: 520, y: 370 };
      await page.locator('#map').click({ position: insideBuffer });
      const controlPoint = page.getByTestId('control-point-East');

      await expect(controlPoint).toBeVisible();

      // Right click and trigger the Envelope transformation.
      await page
        .locator('#map')
        .click({ button: 'right', position: insideBuffer });

      const envelopeButton = contextMenu.getByText('Envelope');
      await envelopeButton.click();

      // Wait for the data to tile.
      await waitForMapIdle(page);

      // Ensure the Layers Panel shows three entries.
      await expect(layerEntries).toHaveCount(3);

      // Get the initial bounds of a feature in the Envelope layer. The layer is
      // added before its DuckDB query resolves, so the map can go idle with an
      // empty source; poll until the feature renders.
      const envelopeLayerId = 'us_power_plants_buffers_envelopes__3';
      await expect
        .poll(() => queryFeatureAt(page, envelopeLayerId, [500, 350]))
        .toBeDefined();
      const initialFeature = (await queryFeatureAt(
        page,
        envelopeLayerId,
        [500, 350]
      ))!;

      const [minInitialX, minInitialY, maxInitialX, maxInitialY] = turf.bbox(
        initialFeature.geometry
      );

      // Drag the control point.
      const bbox = await controlPoint.boundingBox();

      if (bbox) {
        await controlPoint.hover();
        await page.mouse.down();
        await page.mouse.move(
          bbox.x + bbox.width / 2 + 10,
          bbox.y + bbox.height / 2
        );
        await page.mouse.up();
      }

      // Wait for the data to tile.
      await waitForMapIdle(page);

      // Confirm that the Envelope bounds were recomputed.
      await expect
        .poll(
          async () => {
            const recomputedFeature = await queryFeatureAt(
              page,
              envelopeLayerId,
              [500, 350],
              initialFeature.id
            );

            if (!recomputedFeature) {
              return false;
            }

            const [
              minRecomputedX,
              minRecomputedY,
              maxRecomputedX,
              maxRecomputedY
            ] = turf.bbox(recomputedFeature.geometry);

            return (
              minRecomputedX < minInitialX &&
              minRecomputedY < minInitialY &&
              maxRecomputedX > maxInitialX &&
              maxRecomputedY > maxInitialY
            );
          },
          // Envelope rendering will be slow without a GPU in CI; provide
          // additional time beyond the poll's 5s default timeout.
          { timeout: 20_000 }
        )
        .toBe(true);
    });
  });

  test.describe('Transformation interactions', () => {
    const DIRECTIONS = ['North', 'East', 'South', 'West'] as const;

    /**
     * Get the client xy center of each control point.
     *
     * @param page The Playwright {@link Page} instance.
     * @returns A map from direction to the control point's client xy center.
     */
    async function getControlPointCenters(
      page: Page
    ): Promise<Record<(typeof DIRECTIONS)[number], { x: number; y: number }>> {
      const entries = await Promise.all(
        DIRECTIONS.map(async (direction) => {
          const bbox = (await page
            .getByTestId(`control-point-${direction}`)
            .boundingBox())!;

          return [
            direction,
            { x: bbox.x + bbox.width / 2, y: bbox.y + bbox.height / 2 }
          ] as const;
        })
      );

      return Object.fromEntries(entries) as Record<
        (typeof DIRECTIONS)[number],
        { x: number; y: number }
      >;
    }

    test.beforeEach(async ({ page }) => {
      await openCartokit(page);

      // Open the Add Layer modal.
      await page.getByTestId('add-layer-button').click();
      await expect(page.getByTestId('add-layer-modal')).toBeVisible();

      // Select the From Gallery tab.
      await page.getByRole('tab', { name: 'From Gallery' }).click();

      // Add the US Power Plants layer.
      await page.getByRole('button', { name: /US Power Plants/ }).click();

      // Ensure the Add Layer modal is no longer visible.
      await expect(page.getByTestId('add-layer-modal')).not.toBeVisible({
        timeout: 10000
      });

      // Wait for the map to tile and render the data.
      await waitForMapIdle(page);
    });

    test('should update the rendered Buffer and its control points when typing a new distance', async ({
      page
    }) => {
      // Rebuilding and re-tiling the Buffer layer is slow on CI runners
      // without GPU acceleration.
      test.slow();

      // Right click on a Point feature.
      await page
        .locator('#map')
        .click({ button: 'right', position: { x: 500, y: 350 } });

      const contextMenu = page.getByTestId('context-menu');
      await expect(contextMenu).toBeVisible();

      // Click the Buffer entry.
      await contextMenu.getByText('Buffer').click();

      // Wait for the data to tile.
      await waitForMapIdle(page);

      // Ensure the Layers Panel shows two entries.
      const layerEntries = page.getByTestId('layer-entry');
      await expect(layerEntries).toHaveCount(2);

      // Zoom in around the buffered point so the Buffer polygon is large enough
      // to click inside without hitting its control points.
      await page.evaluate(() => {
        const map = window.__map!;
        map.easeTo({
          zoom: map.getZoom() + 1,
          around: map.unproject([500, 350]),
          duration: 0
        });
      });
      await waitForMapIdle(page);

      // Get the initial bounds of the Buffer polygon. The layer is added before
      // its DuckDB query resolves, so the map can go idle with an empty source;
      // poll until the feature renders.
      const bufferLayerId = 'us_power_plants_buffers__2';
      await expect
        .poll(() => queryFeatureAt(page, bufferLayerId, [500, 350]))
        .toBeDefined();
      const initialFeature = (await queryFeatureAt(
        page,
        bufferLayerId,
        [500, 350]
      ))!;

      const [minInitialX, minInitialY, maxInitialX, maxInitialY] = turf.bbox(
        initialFeature.geometry
      );

      // Select the Buffer polygon to bring up its control points. Click
      // diagonally off-center so only the Buffer polygon is hit, not the
      // source point or the control points at the polygon's cardinal extents.
      await page.locator('#map').click({ position: { x: 520, y: 370 } });
      await expect(page.getByTestId('control-point-East')).toBeVisible();

      const initialCenters = await getControlPointCenters(page);

      // Grow the Buffer distance by typing into the distance input.
      const distanceInput = page.getByLabel('Distance (m)');
      await expect(distanceInput).toBeVisible();

      const distance = Math.round(
        Number(await distanceInput.inputValue()) * 1.25
      );
      await distanceInput.fill(distance.toString());
      await distanceInput.press('Enter');

      // Wait for the data to tile.
      await waitForMapIdle(page);

      // Confirm that the rendered Buffer grew in every direction.
      await expect
        .poll(
          async () => {
            const updatedFeature = await queryFeatureAt(
              page,
              bufferLayerId,
              [500, 350],
              initialFeature.id
            );

            if (!updatedFeature) {
              return false;
            }

            const [minUpdatedX, minUpdatedY, maxUpdatedX, maxUpdatedY] =
              turf.bbox(updatedFeature.geometry);

            return (
              minUpdatedX < minInitialX &&
              minUpdatedY < minInitialY &&
              maxUpdatedX > maxInitialX &&
              maxUpdatedY > maxInitialY
            );
          },
          // Envelope rendering will be slow without a GPU in CI; provide
          // additional time beyond the poll's 5s default timeout.
          { timeout: 20_000 }
        )
        .toBe(true);

      // Confirm that each control point moved outward along its axis.
      await expect
        .poll(async () => {
          const centers = await getControlPointCenters(page);

          return (
            centers.North.y < initialCenters.North.y &&
            centers.East.x > initialCenters.East.x &&
            centers.South.y > initialCenters.South.y &&
            centers.West.x < initialCenters.West.x
          );
        })
        .toBe(true);

      // Ensure the typed distance is retained.
      await expect(distanceInput).toHaveValue(distance.toString());
    });
  });
});
