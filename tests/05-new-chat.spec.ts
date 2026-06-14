import { test, expect } from '@playwright/test';

test('Verify Reset Workspace Flow via New Chat Button', async ({ page }) => {

  // STEP 1: Open URL
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  // Clear cookie banner if it appears
  const cookieAcceptButton = page
    .locator('button')
    .filter({ hasText: /Got it|Allow all|Accept all|Decline optional/i })
    .first();
  if (await cookieAcceptButton.isVisible({ timeout: 4000 }).catch(() => false)) {
    await cookieAcceptButton.click();
  }

  // Dismiss inline sign-in popup if it appears, to expose the workspace layout
  const closePopupIcon = page.getByRole('button', { name: 'Close' }).first();
  if (await closePopupIcon.isVisible({ timeout: 2500 }).catch(() => false)) {
    console.log('[OLIVELABS QA] Dismissing inline login card to expose workspace layout.');
    await closePopupIcon.click();
  }

  // ====================================================================
  // STEP 2: Click chat box, type a query, and hit enter
  // ====================================================================
  await test.step('Submit initial query', async () => {
    const queryInput = page.locator('[id="ask-input"], textarea, [contenteditable="true"]').first();
    await expect(queryInput, 'Main query input should be visible on load').toBeVisible({ timeout: 15000 });
    await queryInput.click();
    await queryInput.pressSequentially('What is the capital of France?', { delay: 60 });
    await queryInput.press('Enter');
  });

  // ====================================================================
  // STEP 3: Wait for results to load and verify
  // ====================================================================
  await test.step('Verify response renders', async () => {
    await expect(async () => {
      const responseParagraph = page.locator('div.prose p, [class*="response"] p, [class*="answer"] p, div.md p').first();
      const text = await responseParagraph.innerText();
      expect(text.trim().length, 'AI response should have rendered content').toBeGreaterThan(5);
    }).toPass({ timeout: 20000 });

    console.log('[OLIVELABS QA] Initial search results loaded successfully.');
  });

  // ====================================================================
  // STEP 4: Click on "New Chat"
  // ====================================================================
  await test.step('Click New Chat button', async () => {
    // Locates the accessibility role link labeled "New" visible on the sidebar layout
    const newChatButton = page.getByRole('link', { name: 'New', exact: true }).first();
    await expect(newChatButton, 'New Chat link should be visible').toBeVisible({ timeout: 10000 });
    await newChatButton.click();
  });

  // ====================================================================
  // STEP 5: Verify workspace was reset to a clean state
  // ====================================================================
  await test.step('Verify workspace reset to a clean state', async () => {
    // The URL should return to the homepage, not remain on a /search/ results page
    await expect(page, 'Should navigate back to homepage after New Chat').toHaveURL(/\/$/, { timeout: 10000 });

    // The query input should be present and empty — positive evidence of a reset workspace
    const queryInput = page.locator('[id="ask-input"], textarea, [contenteditable="true"]').first();
    await expect(queryInput, 'Query input should be visible on the new chat screen').toBeVisible({ timeout: 10000 });

    const inputText = await queryInput.innerText();
    expect(inputText.trim(), 'Query input should be empty after reset').toBe('');

    // The previous response should no longer be present
    const responseParagraph = page.locator('div.prose p, [class*="response"] p, [class*="answer"] p, div.md p').first();
    await expect(responseParagraph, 'Previous response should not remain visible').not.toBeVisible();
  });

  console.log('[OLIVELABS QA] Scenario 5: Clean slate workspace reset verified successfully.');
});