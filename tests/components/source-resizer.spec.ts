import { expect, test } from '@playwright/test';

import { openCartokit } from '../utils/navigate';

test.describe('source resizer', () => {
  test.beforeEach(async ({ page }) => {
    await openCartokit(page);

    await page.getByTestId('source-toggle').click();
    await expect(page.getByTestId('source-toggle')).toHaveText(/Hide Source/);

    // Wait for the slide-in transition to finish. Otherwise, the resizer is
    // measured mid-flight, and hovering it scrolls <main> to reveal it.
    await page
      .locator('#source-viewer')
      .evaluate((el) =>
        Promise.all(el.getAnimations().map((animation) => animation.finished))
      );
  });

  test('should resize the source viewer with the mouse', async ({ page }) => {
    const resizer = page.getByRole('separator', {
      name: 'Resize source viewer'
    });

    await expect(resizer).toHaveAttribute('aria-valuenow', '33');

    const bbox = (await resizer.boundingBox())!;
    const viewport = page.viewportSize()!;
    const x = bbox.x + bbox.width / 2;
    const y = bbox.y + bbox.height / 2;

    // Drag 5% (1/20) of the viewport to the left. hover() moves the mouse to the
    // resizer's center, (x, y), and verifies that it receives pointer events.
    await resizer.hover();
    await page.mouse.down();
    await page.mouse.move(x - viewport.width / 20, y, { steps: 10 });
    await page.mouse.up();

    await expect(resizer).toHaveAttribute('aria-valuenow', '38');
  });

  test('should resize the source viewer with the keyboard', async ({
    page
  }) => {
    const resizer = page.getByRole('separator', {
      name: 'Resize source viewer'
    });

    await expect(resizer).toHaveAttribute('aria-valuenow', '33');

    await resizer.focus();

    // Arrow keys move the separator by 1%, or by 10% with Shift.
    await resizer.press('ArrowLeft');
    await expect(resizer).toHaveAttribute('aria-valuenow', '34');

    await resizer.press('Shift+ArrowRight');
    await expect(resizer).toHaveAttribute('aria-valuenow', '24');

    // Home and End jump to the minimum and maximum widths.
    await resizer.press('Home');
    await expect(resizer).toHaveAttribute('aria-valuenow', '0');

    await resizer.press('End');
    await expect(resizer).toHaveAttribute('aria-valuenow', '100');
  });

  test('should size the editor from the resizer value', async ({ page }) => {
    const resizer = page.getByRole('separator', {
      name: 'Resize source viewer'
    });

    await resizer.focus();
    await resizer.press('Shift+ArrowLeft');
    await expect(resizer).toHaveAttribute('aria-valuenow', '43');

    const viewport = page.viewportSize()!;
    const { width } = (await page.locator('#source-viewer').boundingBox())!;

    expect(width / viewport.width).toBeCloseTo(0.4333, 2);
  });

  test('should reset the editor to a third on double-click', async ({
    page
  }) => {
    const resizer = page.getByRole('separator', {
      name: 'Resize source viewer'
    });

    await resizer.focus();
    await resizer.press('End');
    await expect(resizer).toHaveAttribute('aria-valuenow', '100');

    await resizer.dblclick();
    await expect(resizer).toHaveAttribute('aria-valuenow', '33');
  });

  test('should not be focusable while the editor is hidden', async ({
    page
  }) => {
    await page.getByTestId('source-toggle').click();
    await expect(page.getByTestId('source-toggle')).toHaveText(/View Source/);

    const resizer = page.getByRole('separator', {
      name: 'Resize source viewer'
    });

    await resizer.focus();
    await expect(resizer).not.toBeFocused();
  });
});
