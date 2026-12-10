import { test, expect } from '@playwright/test';

import { waitForMapIdle } from '../utils/idle';
import { openCartokit } from '../utils/navigate';

test.describe('upload-api-flatgeobuf', () => {
  test.beforeEach(async ({ page }) => {
    await openCartokit(page);
  });

  test('should support loading FlatGeobuf files from remote API endpoints', async ({
    page
  }) => {
    // Open the Add Layer modal.
    await page.getByTestId('add-layer-button').click();
    await expect(page.getByTestId('add-layer-modal')).toBeVisible();

    // Select the From API tab.
    await page.getByRole('tab', { name: 'From API' }).click();

    // Add the API endpoint for the Countries FlatGeobuf test file from the
    // FlatGeobuf repository.
    await page
      .locator('#from-endpoint-input')
      .fill(
        'https://raw.githubusercontent.com/flatgeobuf/flatgeobuf/master/test/data/countries.fgb'
      );

    // Specify the layer's Display Name.
    await page.getByLabel('Display Name').fill('Countries');

    // Add the layer.
    await page
      .getByTestId('add-layer-modal')
      .getByRole('button', { name: 'Add' })
      .click();

    // Wait for the loading indicator to disappear.
    await page
      .getByTestId('loading-indicator')
      .waitFor({ state: 'hidden', timeout: 45000 });

    // Ensure the Add Layer modal is no longer visible.
    await expect(page.getByTestId('add-layer-modal')).not.toBeVisible({
      timeout: 10000
    });

    // Wait for the map to tile and render the data.
    await waitForMapIdle(page);

    // Click on the layer entry in the Layers Panel.
    await page.getByTestId('layer-entry').first().click();

    // Ensure that the Properties Panel is visible.
    await expect(page.locator('#properties')).toBeVisible();
  });
});
