import { test, expect } from '@playwright/test';

test('Execute Multi-Turn Chat Workflow and Verify Tabs', async ({ page }) => {

  // Shared locators for Cloudflare / sign-up interception
  const cloudflareWall = page
    .locator('text=Performing security verification, [id*="cloudflare"], text=Verify you are human')
    .first();
  const signupWall = page
    .locator('text=Sign in to continue, text=Sign up below, role=dialog, [class*="modal"]')
    .first();

  // Returns true if a security/sign-up wall is currently blocking the page.
  // Tests are marked as "skipped due to environment block" (not a silent pass)
  // so the HTML report distinguishes this from a real pass.
  // Polls for up to 5s instead of a fixed sleep, since Cloudflare's challenge
  // can take a moment to render.
  const isBlockedBySecurityWall = async (checkpointLabel: string, timeout = 5000): Promise<boolean> => {
    const blocked = await cloudflareWall
      .or(signupWall)
      .isVisible({ timeout })
      .catch(() => false);

    if (blocked) {
      console.log(`[OLIVELABS QA] Security wall detected at checkpoint: "${checkpointLabel}".`);
    }
    return blocked;
  };

  // ====================================================================
  // STEP 1: Open Perplexity and submit the initial query
  // ====================================================================
  await test.step('Load homepage and submit query', async () => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    // Dismiss cookie banner if present
    const cookieAcceptButton = page
      .locator('button')
      .filter({ hasText: /Got it|Allow all|Accept all|Decline optional/i })
      .first();
    if (await cookieAcceptButton.isVisible({ timeout: 4000 }).catch(() => false)) {
      await cookieAcceptButton.click();
    }

    const queryInput = page.locator('[id="ask-input"], textarea, [contenteditable="true"]').first();
    await expect(queryInput, 'Main query input should be visible on load').toBeVisible({ timeout: 15000 });

    await queryInput.click();
    await queryInput.pressSequentially('What is the core of Agentic AI?', { delay: 60 });
    await queryInput.press('Enter');
  });

  if (await isBlockedBySecurityWall('Initial Query Submission')) {
    test.skip(true, 'Blocked by Cloudflare/sign-up wall after query submission — environment issue, not a product defect.');
  }

  // ====================================================================
  // STEP 2: Verify the answer response renders
  // ====================================================================
  await test.step('Verify answer response renders', async () => {
    const responseParagraph = page.locator('div.prose p, [class*="response"] p, [class*="answer"] p, div.md p').first();
    await expect(responseParagraph, 'AI response paragraph should be visible after query submission').toBeVisible({
      timeout: 20000,
    });
  });

  // ====================================================================
  // STEP 3: Links tab — open it and verify a source link works
  // ====================================================================
  await test.step('Open Links tab and verify a source link', async () => {
    const linksTab = page.getByRole('tab', { name: /Links/i }).or(page.locator('text=Links')).first();
    await expect(linksTab, 'Links tab should be present').toBeVisible({ timeout: 10000 });
    await linksTab.click();

    if (await isBlockedBySecurityWall('Links Tab Navigation')) {
      test.skip(true, 'Blocked by Cloudflare/sign-up wall on Links tab.');
    }

    const sourceLink = page
      .locator('[role="tabpanel"] a, [class*="source"] a, a[target="_blank"][href^="http"]')
      .first();
    await expect(sourceLink, 'At least one source link should be present in Links tab').toBeVisible({
      timeout: 10000,
    });

    const [newPage] = await Promise.all([
      page.context().waitForEvent('page', { timeout: 5000 }).catch(() => null),
      sourceLink.click(),
    ]);

    if (await isBlockedBySecurityWall('External Link Click')) {
      test.skip(true, 'Blocked by Cloudflare/sign-up wall after clicking source link.');
    }

    if (newPage) {
      await newPage.waitForLoadState('domcontentloaded');
      expect(newPage.url(), 'New tab should navigate to an external URL').not.toBe('about:blank');
      console.log(`[OLIVELABS QA] Source link opened in new tab: ${newPage.url()}`);
      await newPage.close();
    } else {
      // Link navigated within the same tab — go back to results
      await page.waitForLoadState('domcontentloaded');
      await page.goBack();
      if (await isBlockedBySecurityWall('Back Navigation From Link')) {
        test.skip(true, 'Blocked by Cloudflare/sign-up wall on back navigation.');
      }
    }

    // Return to Answer tab for the next section.
    // Cloudflare can render at any point during/after this navigation, and a
    // fixed-timeout pre-check can race with it. So: try the real assertion
    // first, and if it fails, check whether a security wall is the cause
    // before failing the test outright.
    const answerTab = page.getByRole('tab', { name: /Answer/i }).or(page.locator('text=Answer')).first();
    try {
      await expect(answerTab, 'Answer tab should be present').toBeVisible({ timeout: 10000 });
    } catch (err) {
      if (await isBlockedBySecurityWall('Answer Tab Check (After Returning From Link)', 10000)) {
        test.skip(true, 'Blocked by Cloudflare/sign-up wall when returning to Answer tab.');
      }
      throw err;
    }
    await answerTab.click();
  });

  // ====================================================================
  // STEP 4: Images tab — open it, open an image overlay, then close it
  // ====================================================================
  await test.step('Open Images tab and verify image overlay', async () => {
    const imagesTab = page.getByRole('tab', { name: /Images/i }).or(page.locator('text=Images')).first();
    await expect(imagesTab, 'Images tab should be present').toBeVisible({ timeout: 10000 });
    await imagesTab.click();

    if (await isBlockedBySecurityWall('Images Tab Navigation')) {
      test.skip(true, 'Blocked by Cloudflare/sign-up wall on Images tab.');
    }

    const targetGridImage = page.locator('[role="tabpanel"] img, [class*="image"] img, img[src*="http"]').first();
    await expect(targetGridImage, 'At least one image should render in Images tab').toBeVisible({ timeout: 10000 });

    await targetGridImage.click();

    if (await isBlockedBySecurityWall('Image Overlay Open')) {
      test.skip(true, 'Blocked by Cloudflare/sign-up wall on image overlay open.');
    }

    // Close the overlay (try a close button, fall back to back-navigation)
    const closeModalBtn = page.getByRole('dialog').getByRole('button').first();
    if (await closeModalBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await closeModalBtn.click();
    } else {
      await page.goBack();
    }

    if (await isBlockedBySecurityWall('Close Image Overlay')) {
      test.skip(true, 'Blocked by Cloudflare/sign-up wall on overlay close.');
    }

    // Confirm we're back on the Answer tab content.
    // Same pattern as Step 3: assert first, then attribute failure to a
    // security wall if one is found, rather than racing a fixed pre-check.
    const answerTab = page.getByRole('tab', { name: /Answer/i }).or(page.locator('text=Answer')).first();
    try {
      await expect(answerTab, 'Should return to Answer tab after closing image overlay').toBeVisible({
        timeout: 10000,
      });
    } catch (err) {
      if (await isBlockedBySecurityWall('Answer Tab Check (After Closing Image Overlay)', 10000)) {
        test.skip(true, 'Blocked by Cloudflare/sign-up wall after closing image overlay.');
      }
      throw err;
    }
  });

  console.log('[OLIVELABS QA] Scenario 1 pipeline execution completed successfully.');
});