import { expect, test, type Download } from '@playwright/test';

import { openCartokit } from '../utils/navigate';
import { toggleSourceViaKeyboard } from '../utils/source-viewer';

test.describe('editor keybindings', () => {
  test.beforeEach(async ({ page }) => {
    await openCartokit(page);
  });

  test("should toggle the source viewer with 's'", async ({ page }) => {
    await expect(page.getByTestId('source-toggle')).toHaveText(/View Source/);

    await toggleSourceViaKeyboard(page, true);
    await expect(page.getByTestId('program-editor')).toBeInViewport();

    await toggleSourceViaKeyboard(page, false);
    await expect(page.getByTestId('program-editor')).not.toBeInViewport();
  });

  test("should copy the current file once with 'p'", async ({ page }) => {
    await toggleSourceViaKeyboard(page, true);

    // Expect the clipboard to initially be empty.
    const initialHandle = await page.evaluateHandle(() =>
      navigator.clipboard.readText()
    );
    const initialContent = await initialHandle.jsonValue();
    expect(initialContent.length).toBe(0);

    // Copy the current text.
    await page.keyboard.press('p');

    const copiedHandle = await page.evaluateHandle(() =>
      navigator.clipboard.readText()
    );
    const copiedContent = await copiedHandle.jsonValue();

    expect(copiedContent.length).toBeGreaterThan(0);
  });

  test("should not copy with 'p' while the source viewer is hidden", async ({
    page
  }) => {
    // Press 'p' before the source viewer has ever been opened.
    await page.keyboard.press('p');

    const initialHandle = await page.evaluateHandle(() =>
      navigator.clipboard.readText()
    );
    const initialContent = await initialHandle.jsonValue();
    expect(initialContent.length).toBe(0);

    // Press 'p' after it has been opened and closed again.
    await toggleSourceViaKeyboard(page, true);
    await toggleSourceViaKeyboard(page, false);
    await page.keyboard.press('p');

    const hiddenHandle = await page.evaluateHandle(() =>
      navigator.clipboard.readText()
    );
    const hiddenContent = await hiddenHandle.jsonValue();
    expect(hiddenContent.length).toBe(0);
  });

  test("should export the project with 'v'", async ({ page }) => {
    await toggleSourceViaKeyboard(page, true);

    const downloadPromise = page.waitForEvent('download');
    await page.keyboard.press('v');

    expect((await downloadPromise).suggestedFilename()).toBe(
      'cartokit-project.zip'
    );
  });

  test("should not export with 'v' while the source viewer is hidden", async ({
    page
  }) => {
    const downloads: Download[] = [];
    page.on('download', (download) => downloads.push(download));

    // Press 'v' before the source viewer has ever been opened, and again after
    // it has been opened and closed.
    await page.keyboard.press('v');
    await toggleSourceViaKeyboard(page, true);
    await toggleSourceViaKeyboard(page, false);
    await page.keyboard.press('v');

    // Exporting is asynchronous, so rather than sleeping, perform one export
    // that should succeed. Any export from the presses above would be recorded
    // before this one completes.
    await toggleSourceViaKeyboard(page, true);
    const downloadPromise = page.waitForEvent('download');
    await page.keyboard.press('v');
    await downloadPromise;

    expect(downloads).toHaveLength(1);
  });
});
