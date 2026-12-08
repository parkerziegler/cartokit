import { expect, type Page } from '@playwright/test';

/**
 * Click the 'View Source' button.
 *
 * @param page The Playwright {@link Page} instance.
 */
export async function toggleSourceViaClick(page: Page): Promise<void> {
  // Click the View Source button.
  await page.getByTestId('source-toggle').click();

  // Ensure the Editor Panel is visible.
  await expect(page.getByTestId('program-editor')).toBeVisible();
}

/**
 * Press 's' and wait for the source viewer to reach the expected state.
 *
 * @param page The Playwright {@link Page} instance.
 * @param visible Whether the source viewer should be visible afterward.
 */
export async function toggleSourceViaKeyboard(
  page: Page,
  visible: boolean
): Promise<void> {
  await page.keyboard.press('s');

  await expect(page.getByTestId('source-toggle')).toHaveText(
    visible ? /Hide Source/ : /View Source/
  );
}
