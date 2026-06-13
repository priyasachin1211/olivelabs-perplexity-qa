import { test, expect } from '@playwright/test';

test('Verify Focus Filter Menu Toggles Successfully', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  
  const cookieAcceptButton = page.locator('button').filter({ hasText: /^Allow all$/i }).first();
  await cookieAcceptButton.waitFor({ state: 'visible', timeout: 5000 }).catch(() => null);
  if (await cookieAcceptButton.isVisible()) {
    await cookieAcceptButton.click({ force: true });
  }

  // 1. Click the "Search" dropdown modifier button inside the prompt bar
  const searchDropdownButton = page.locator('button').filter({ hasText: /^Search$/i }).first();
  await expect(searchDropdownButton).toBeVisible({ timeout: 15000 });
  await searchDropdownButton.click();
  
  // 2. Verify that the search configuration drop menu options appear smoothly
  const targetMenuOption = page.locator('button, [role="menuitem"]').filter({ hasText: /Deep research|Model council|Learn step by step/i }).first();
  await expect(targetMenuOption).toBeVisible({ timeout: 7000 });
  
  console.log('[OLIVELABS QA LOG] Scenario 3: Focus filter toggle validated successfully.');
});