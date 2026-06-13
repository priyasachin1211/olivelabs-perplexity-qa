import { test, expect } from '@playwright/test';

test.use({
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
});

test('Verify Reset Workspace Flow via New Chat Button', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  });

  // STEP 1: Open URL
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  
  // Clear cookie banner if it appears
  const cookieAcceptButton = page.locator('button').filter({ hasText: /Got it|Allow all|Accept all|Decline optional/i }).first();
  await cookieAcceptButton.waitFor({ state: 'visible', timeout: 4000 }).catch(() => null);
  if (await cookieAcceptButton.isVisible()) {
    await cookieAcceptButton.click({ force: true });
  }

    // DISMISS RECURRING SIGN-IN DIALOG (If it pops up to block the workspace)
  const closePopupIcon = page.getByRole('button', { name: 'Close' }).first();
  await page.waitForTimeout(2500); 
  if (await closePopupIcon.isVisible().catch(() => false)) {
    console.log('[OLIVELABS QA LOG] Dismissing inline login card to expose workspace layout...');
    await closePopupIcon.click({ force: true });
    await page.waitForTimeout(1000);
    
  // STEP 2: Click chat box, type a query, and hit enter
  const queryInput = page.locator('[id="ask-input"], textarea, [contenteditable="true"]').first();
  await expect(queryInput).toBeVisible({ timeout: 15000 });
  await queryInput.click();
  await queryInput.pressSequentially('What is the capital of France?', { delay: 60 });
  await page.waitForTimeout(1000);
  await queryInput.press('Enter');


  }

  // STEP 3: Wait for results to load and verify
  await expect(async () => {
    const responseParagraph = page.locator('div.prose p, [class*="response"] p, [class*="answer"] p, div.md p').first();
    const text = await responseParagraph.innerText();
    if (text.trim().length < 5) {
      throw new Error('AI content is still streaming...');
    }
  }).toPass({ timeout: 20000 });
  
  console.log('[OLIVELABS QA LOG] Initial search results loaded successfully.');

  // STEP 4: Click on new chat
  // Locates the clean accessibility role link labeled "New" visible on the sidebar layout
  const newChatButton = page.getByRole('link', { name: 'New', exact: true }).first();
  await expect(newChatButton).toBeVisible({ timeout: 10000 });
  await newChatButton.click({ force: true });
  await page.waitForTimeout(2500);

  // STEP 5: Verify if new chat is opened
  const currentUrl = page.url();
  expect(currentUrl === 'https://www.perplexity.ai/' || currentUrl === 'https://www.perplexity.ai' || !currentUrl.includes('/search/')).toBe(true);

  console.log('[OLIVELABS QA LOG] Scenario 5: Clean slate workspace reset verified successfully.');
});