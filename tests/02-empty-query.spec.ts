import { test, expect } from '@playwright/test';

test('Verify System Prevents Empty Query Submission', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  
  const cookieAcceptButton = page.locator('button').filter({ hasText: /^Allow all$/i }).first();
  await cookieAcceptButton.waitFor({ state: 'visible', timeout: 7000 }).catch(() => null);
  
  if (await cookieAcceptButton.isVisible()) {
    await cookieAcceptButton.click({ force: true });
    await page.waitForTimeout(1000);
  }
  
  const queryInput = page.locator('[id="ask-input"], textarea, [contenteditable="true"]').first();
  await expect(queryInput).toBeVisible({ timeout: 15000 });
  
  // Click inside the empty box and hit Enter
  await queryInput.click();
  await queryInput.press('Enter');
  
  // Wait 3 seconds to see if anything changes
  await page.waitForTimeout(3000);
  
  // Verify that we are still sitting on the clean main homepage URL
  const currentUrl = page.url();
  expect(currentUrl === 'https://www.perplexity.ai/' || currentUrl === 'https://www.perplexity.ai').toBe(true);
  
  console.log('[OLIVELABS QA LOG] Scenario 2: Empty query submission prevented successfully.');
});