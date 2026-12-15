import { expect, test, type Page } from '@playwright/test';

import { waitForMapIdle } from '../utils/idle';
import { openCartokit } from '../utils/navigate';
import * as d3 from 'd3';

/**
 * Get the color of the first (leftmost) pixel of the ramp in the Legend.
 *
 * @param page The Playwright page.
 * @returns The color of the pixel in hexadecimal format.
 */
async function getFirstRampColor(page: Page): Promise<string> {
  const [r, g, b] = await page
    .getByTestId('choropleth-legend')
    .locator('canvas')
    .evaluate((canvas: HTMLCanvasElement) =>
      Array.from(canvas.getContext('2d')!.getImageData(0, 0, 1, 1).data)
    );

  return d3.rgb(r, g, b).formatHex();
}

test.describe('color scales', () => {
  test.beforeEach(async ({ page }) => {
    await openCartokit(page);

    // Open the Add Layer modal.
    await page.getByTestId('add-layer-button').click();
    await expect(page.getByTestId('add-layer-modal')).toBeVisible();

    // Select the From Gallery tab.
    await page.getByRole('tab', { name: 'From Gallery' }).click();

    // Select the Climate Impact Regions dataset. The modal closes automatically
    // once the MapLibre source finishes loading.
    await page.getByRole('button', { name: 'Climate Impact Regions' }).click();

    // Ensure the Add Layer modal is no longer visible.
    await expect(page.getByTestId('add-layer-modal')).not.toBeVisible({
      timeout: 10000
    });

    // Wait for the map to tile and render the data.
    await waitForMapIdle(page);

    // Click on the layer entry in the Layers Panel.
    await page.getByTestId('layer-entry').first().click();

    // Ensure the Properties Panel is visible.
    await expect(page.locator('#properties')).toBeVisible();

    // Remove the layer's stroke.
    await page.getByTestId('remove-stroke-button').click();

    // Switch the layer's type to Choropleth.
    await page.locator('#layer-type-select').selectOption('Choropleth');

    // Set the layer's Attribute to 'years_2080_2099'.
    await page
      .locator('#fill-attribute-select')
      .selectOption('years_2080_2099');
  });

  test('supports the Quantile classification method', async ({ page }) => {
    // Quantile is the default method; verify it is selected.
    await expect(
      page.locator('#fill-classification-method-select')
    ).toHaveValue('Quantile');

    const quantiles = [-1528.88, -71.62, 4.54, 26.31, 71.87, 608.88];

    // Assert values in the Legend.
    for (const quantile of quantiles) {
      await expect(page.getByTestId('choropleth-legend')).toContainText(
        quantile.toString()
      );
    }
  });

  test('supports the Equal Interval classification method', async ({
    page
  }) => {
    await page
      .locator('#fill-classification-method-select')
      .selectOption('Equal Interval');

    await expect(
      page.locator('#fill-classification-method-select')
    ).toHaveValue('Equal Interval');

    const intervals = [-1528.88, -1101.33, -673.78, -246.22, 181.33, 608.88];

    // Assert values in the Legend.
    for (const interval of intervals) {
      await expect(page.getByTestId('choropleth-legend')).toContainText(
        interval.toString()
      );
    }
  });

  test('supports the Jenks classification method', async ({ page }) => {
    await page
      .locator('#fill-classification-method-select')
      .selectOption('Jenks');

    await expect(
      page.locator('#fill-classification-method-select')
    ).toHaveValue('Jenks');

    const breaks = [-1528.88, -679.37, -258.09, -40.67, 146.42, 608.88];

    // Assert values in the Legend.
    for (const brk of breaks) {
      await expect(page.getByTestId('choropleth-legend')).toContainText(
        brk.toString()
      );
    }
  });

  test('supports the Manual classification method with custom breaks', async ({
    page
  }) => {
    await page
      .locator('#fill-classification-method-select')
      .selectOption('Manual');

    // Verify the breaks editor dialog is visible.
    await expect(page.getByTestId('breaks-editor')).toBeVisible();

    // Set custom breaks.
    const stops = [-400, -200, 0, 200];
    let i = 0;

    for await (const stop of stops) {
      const input = page
        .getByTestId('breaks-editor')
        .locator('input:last-child')
        .nth(i);

      await input.fill(stop.toString());
      await input.press('Enter');
      i++;
    }

    // Assert values in the Legend.
    for (const stop of stops) {
      await expect(page.getByTestId('choropleth-legend')).toContainText(
        stop.toString()
      );
    }

    // Verify the breaks editor is still visible after updating breaks.
    await expect(page.getByTestId('breaks-editor')).toBeVisible();
  });

  test('supports changing the step count', async ({ page }) => {
    // Increase the step count to 9.
    await page.locator('#fill-step-count-select').selectOption('9');

    await expect(page.locator('#fill-step-count-select')).toHaveValue('9');

    // Assert values in the Legend.
    const deciles = [
      -1528.88, -142.63, -55.83, -5.98, 9.43, 21.48, 34.24, 63.83, 106.27,
      608.88
    ];

    for (const decile of deciles) {
      await expect(page.getByTestId('choropleth-legend')).toContainText(
        decile.toString()
      );
    }

    // Decrease the step count to 3.
    await page.locator('#fill-step-count-select').selectOption('3');

    await expect(page.locator('#fill-step-count-select')).toHaveValue('3');

    // Assert values in the Legend.
    const terciles = [-1528.88, -5.98, 34.24, 608.88];

    for (const tercile of terciles) {
      await expect(page.getByTestId('choropleth-legend')).toContainText(
        tercile.toString()
      );
    }
  });

  test('supports changing the color scheme', async ({ page }) => {
    // Switch the color scheme to BrBG (li:nth-child(19)).
    await page.locator('#color-scheme').click();
    await page.locator('li:nth-child(19)').getByRole('button').click();

    // Assert a particular color for the first rectangle in the Legend.
    let firstRect = page
      .getByTestId('choropleth-legend')
      .locator('rect')
      .first();
    await expect(firstRect).toHaveAttribute('fill', d3.schemeBrBG[5][0]);

    // Switch the color scheme to Spectral (li:nth-child(27)).
    await page.locator('#color-scheme').click();
    await page.locator('li:nth-child(27)').getByRole('button').click();

    // Assert a particular color for the first rectangle in the Legend.
    firstRect = page.getByTestId('choropleth-legend').locator('rect').first();
    await expect(firstRect).toHaveAttribute('fill', d3.schemeSpectral[5][0]);
  });

  test('supports reversing the color scheme direction', async ({ page }) => {
    // Reverse the default (Forward) color scheme.
    await page.getByTestId('color-scheme-reverse-button').click();

    // Assert a particular color for the first rectangle in the Legend.
    let firstRect = page
      .getByTestId('choropleth-legend')
      .locator('rect')
      .first();
    await expect(firstRect).toHaveAttribute('fill', d3.schemeOranges[5][4]);

    // Reverse it back to Forward.
    await page.getByTestId('color-scheme-reverse-button').click();

    // Assert a particular color for the first rectangle in the Legend.
    firstRect = page.getByTestId('choropleth-legend').locator('rect').first();
    await expect(firstRect).toHaveAttribute('fill', d3.schemeOranges[5][0]);
  });

  test('supports changing the color ramp', async ({ page }) => {
    // Switch to Continuous to use a color ramp.
    await page
      .locator('#fill-classification-method-select')
      .selectOption('Continuous');

    const options = page.locator('#fill-ramp-options');
    await expect(options).not.toBeVisible();

    // Switch the color ramp to Viridis.
    await page.locator('#fill-ramp').click();
    await expect(options).toBeVisible();
    await options.getByRole('button', { name: 'Viridis' }).click();

    // Ensure the menu closes after picking a ramp.
    await expect(options).not.toBeVisible();

    // Assert the color at the start of the ramp in the Legend.
    await expect
      .poll(() => getFirstRampColor(page))
      .toBe(d3.rgb(d3.interpolateViridis(0)).formatHex());

    // Ensure reopening the menu focuses the current ramp and shows its outline.
    await page.locator('#fill-ramp').click();
    const viridis = options.getByRole('button', { name: 'Viridis' });
    await expect(viridis).toBeFocused();
    await expect(viridis).toHaveCSS('outline-style', 'auto');

    // Switch the color ramp to Spectral.
    await options.getByRole('button', { name: 'Spectral' }).click();
    await expect(options).not.toBeVisible();

    // Assert the color at the start of the ramp in the Legend.
    await expect
      .poll(() => getFirstRampColor(page))
      .toBe(d3.rgb(d3.interpolateSpectral(0)).formatHex());
  });

  test('supports reversing the color ramp direction', async ({ page }) => {
    // Switch to Continuous to use a color ramp.
    await page
      .locator('#fill-classification-method-select')
      .selectOption('Continuous');

    // Assert the color at the start of the default (Forward) ramp.
    await expect
      .poll(() => getFirstRampColor(page))
      .toBe(d3.rgb(d3.interpolateOranges(0)).formatHex());

    // Reverse the color ramp.
    await page.getByTestId('fill-ramp-reverse-button').click();
    await expect
      .poll(() => getFirstRampColor(page))
      .toBe(d3.rgb(d3.interpolateOranges(1)).formatHex());

    // Reverse it back to Forward.
    await page.getByTestId('fill-ramp-reverse-button').click();
    await expect
      .poll(() => getFirstRampColor(page))
      .toBe(d3.rgb(d3.interpolateOranges(0)).formatHex());
  });

  test('supports changing from Continuous to Quantile', async ({ page }) => {
    // Switch to Continuous first.
    await page
      .locator('#fill-classification-method-select')
      .selectOption('Continuous');
    await expect(
      page.locator('#fill-classification-method-select')
    ).toHaveValue('Continuous');

    // Switch back to Quantile.
    await page
      .locator('#fill-classification-method-select')
      .selectOption('Quantile');
    await expect(
      page.locator('#fill-classification-method-select')
    ).toHaveValue('Quantile');

    const quantiles = [-1528.88, -71.62, 4.54, 26.31, 71.87, 608.88];

    // Assert values in the legend.
    for (const quantile of quantiles) {
      await expect(page.getByTestId('choropleth-legend')).toContainText(
        quantile.toString()
      );
    }
  });

  test('supports changing from Quantile to Continuous', async ({ page }) => {
    // Switch to Quantile first.
    await page
      .locator('#fill-classification-method-select')
      .selectOption('Quantile');
    await expect(
      page.locator('#fill-classification-method-select')
    ).toHaveValue('Quantile');

    // Switch back to Continuous.
    await page
      .locator('#fill-classification-method-select')
      .selectOption('Continuous');
    await expect(
      page.locator('#fill-classification-method-select')
    ).toHaveValue('Continuous');

    // Assert values in the legend.
    await expect(page.getByTestId('choropleth-legend')).toContainText(
      '-1528.88'
    );
    await expect(page.getByTestId('choropleth-legend')).toContainText('608.88');

    // No intermediate values.
    await expect(page.getByTestId('choropleth-legend')).not.toContainText(
      '25.89'
    );
  });
});
