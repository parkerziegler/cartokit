import * as path from 'node:path';
import * as url from 'node:url';

import { expect, test } from '@playwright/test';

import { queryFeatureAt } from '../utils/feature';
import { waitForMapIdle } from '../utils/idle';
import { openCartokit } from '../utils/navigate';

const __dirname = url.fileURLToPath(new URL('.', import.meta.url));

test.describe('select', () => {
  test.beforeEach(async ({ page }) => {
    await openCartokit(page);

    // Open the Add Layer modal.
    await page.getByTestId('add-layer-button').click();
    await expect(page.getByTestId('add-layer-modal')).toBeVisible();

    // Select the From File tab.
    await page.getByRole('tab', { name: 'From File' }).click();

    // Upload the Earthquakes GeoParquet file.
    await page
      .locator('#from-file-input')
      .setInputFiles(path.join(__dirname, '../data/all/earthquakes.parquet'));

    // Specify the layer's Display Name.
    await page.getByLabel('Display Name').fill('Earthquakes');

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

  test('should show the Properties Panel when clicking a point in a Heatmap layer', async ({
    page
  }) => {
    const properties = page.locator('#properties');

    // Click on the layer entry in the Layers Panel.
    await page.getByTestId('layer-entry').first().click();
    await expect(properties).toBeVisible();

    // Switch the layer's type to Heatmap.
    await page.locator('#layer-type-select').selectOption('Heatmap');

    // Wait for the Heatmap's companion layer to render an isolated point.
    const point = { x: 659, y: 453 };
    await expect
      .poll(() =>
        queryFeatureAt(page, 'earthquakes__1-points', [point.x, point.y])
      )
      .toBeDefined();

    // Click on an empty area of the map to dismiss the Properties Panel.
    await page.locator('#map').click({ position: { x: 640, y: 360 } });
    await expect(properties).not.toBeVisible();

    // Click on the point.
    await page.locator('#map').click({ position: point });

    // Ensure that the Properties Panel is visible.
    await expect(properties).toBeVisible();
  });
});
