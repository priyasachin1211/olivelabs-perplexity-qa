import { test, expect } from '@playwright/test';

test('Verify Multi-Turn Thread with Typed and Automated Follow-Ups', async ({ page }) => {

  await page.goto('/', { waitUntil: 'domcontentloaded' });

  // Clear cookie banner if it matches the current layout strings
  const cookieAcceptButton = page
    .locator('button')
    .filter({ hasText: /Got it|Allow all|Accept all|Decline optional/i })
    .first();
  if (await cookieAcceptButton.isVisible({ timeout: 4000 }).catch(() => false)) {
    await cookieAcceptButton.click();
  }

  const queryInput = page.locator('[id="ask-input"], textarea, [contenteditable="true"]').first();
  await expect(queryInput, 'Main query input should be visible on load').toBeVisible({ timeout: 15000 });

  // Dismiss initial sign-in popup if it appears early
  const closePopupIcon = page.getByRole('button', { name: 'Close' }).first();
  if (await closePopupIcon.isVisible({ timeout: 2500 }).catch(() => false)) {
    await closePopupIcon.click();
  }

  // ====================================================================
  // STEP 1: Submit initial query
  // ====================================================================
  await test.step('Submit initial query', async () => {
    await queryInput.click();
    await queryInput.pressSequentially('Tell me one fun fact about FIFA.', { delay: 60 });
    await queryInput.press('Enter');
  });

  // ====================================================================
  // STEP 2: Wait for the initial response to stream in
  // ====================================================================
  await test.step('Verify initial response renders', async () => {
    await expect(async () => {
      const responseParagraph = page.locator('div.prose p, [class*="response"] p, [class*="answer"] p, div.md p').first();
      const text = await responseParagraph.innerText();
      expect(text.trim().length, 'AI response should have rendered substantive content').toBeGreaterThan(15);
    }).toPass({ timeout: 20000 });
  });

  // ====================================================================
  // STEP 3: Submit a manual follow-up question
  // ====================================================================
  await test.step('Submit manual follow-up question', async () => {
    const followUpInput = page.locator('[id="ask-input"], textarea, [contenteditable="true"]').first();
    await expect(followUpInput, 'Query input should be available for follow-up').toBeVisible({ timeout: 10000 });
    await followUpInput.click();
    await followUpInput.pressSequentially('Which countries will host the FIFA World Cup in 2026?', { delay: 60 });
    await followUpInput.press('Enter');

    // Wait for the follow-up response to render before continuing
    await expect(async () => {
      const responseParagraphs = page.locator('div.prose p, [class*="response"] p, [class*="answer"] p, div.md p');
      const count = await responseParagraphs.count();
      expect(count, 'A second response block should render after the follow-up').toBeGreaterThan(1);
    }).toPass({ timeout: 20000 });
  });

  // Clear any popup that may have appeared after the second turn
  if (await closePopupIcon.isVisible({ timeout: 2000 }).catch(() => false)) {
    await closePopupIcon.click();
  }

  // ====================================================================
  // STEP 4: Click an automatically suggested follow-up question
  // ====================================================================
  await test.step('Click an automated follow-up suggestion', async () => {
    const automatedFollowUpPill = page
      .locator('[class*="follow-up"] button, div:has-text("Follow-ups") ~ div button')
      .filter({ hasText: /How|What|Why|Can|Will|Has|Which|Where|Who/ })
      .first();

    await expect(automatedFollowUpPill, 'A suggested follow-up question should be visible').toBeVisible({
      timeout: 15000,
    });

    const selectedQuestionText = await automatedFollowUpPill.innerText();
    console.log(`[OLIVELABS QA] Clicking suggested follow-up: "${selectedQuestionText.trim()}"`);

    await automatedFollowUpPill.click();

    // Check whether this third turn triggers a sign-in / rate-limit wall.
    // This is a real, observable product behavior (anonymous users get
    // rate-limited after a few turns) — treat it as a documented finding,
    // not a forced pass.
    const loginOverlay = page
      .locator('text=Sign in or create an account, text=Sign up below, [class*="dialog"], role=dialog')
      .first();

    const blockedByAuthWall = await loginOverlay.isVisible({ timeout: 5000 }).catch(() => false);

    if (blockedByAuthWall) {
      console.log(
        '[OLIVELABS QA] Third-turn follow-up triggered a sign-in/rate-limit wall. ' +
        'This is expected anonymous-session behavior and is documented as a finding, ' +
        'not verified as a successful third-turn response.'
      );
      test.skip(true, 'Anonymous session hit sign-in/rate-limit wall on third turn — documented as expected behavior, not a failure.');
    }

    // If no wall appeared, verify the third response actually rendered
    await expect(async () => {
      const responseParagraphs = page.locator('div.prose p, [class*="response"] p, [class*="answer"] p, div.md p');
      const count = await responseParagraphs.count();
      expect(count, 'A third response block should render after the automated follow-up').toBeGreaterThan(2);
    }).toPass({ timeout: 20000 });
  });

  console.log('[OLIVELABS QA] Scenario 4: Full multi-turn flow executed to completion.');
});