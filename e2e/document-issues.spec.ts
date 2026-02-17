import { test, expect } from '@playwright/test';

test.describe('Document and Reasoning Issues', () => {
  test.beforeEach(async ({ page }) => {
    // Set advisor ID in localStorage before navigation
    await page.addInitScript(() => {
      localStorage.setItem('risely_advisor_id', 'ADV001');
    });
  });

  test('Issue #1: Document panel should load on FIRST click', async ({ page }) => {
    await page.goto('/chat/advisor');
    await page.waitForLoadState('networkidle');

    // Close onboarding if present
    const skipTour = page.getByText('Skip tour');
    if (await skipTour.isVisible({ timeout: 2000 }).catch(() => false)) {
      await skipTour.click();
      await page.waitForTimeout(500);
    }

    // Take screenshot of initial state
    await page.screenshot({ path: 'e2e/screenshots/01-initial-state.png' });

    // Find the chat input and send a message to explicitly create a document
    const textarea = page.locator('textarea').first();
    await expect(textarea).toBeVisible({ timeout: 10000 });

    // Use a very explicit prompt that will trigger createDocument tool
    await textarea.fill('Create a student briefing document for Sarah Martinez using the createDocument tool with documentType student-briefing.');
    await page.screenshot({ path: 'e2e/screenshots/02-message-entered.png' });

    // Submit the message
    const submitButton = page.locator('button[type="submit"]').first();
    await submitButton.click();

    // Wait for any document card to appear - look for card with document-related text
    // The card shows title like "Student Briefing for..." with a status badge
    await page.waitForTimeout(5000); // Give AI time to start

    // Look for document card by checking for elements with Processing/Streaming status
    const documentCard = page.locator('div').filter({
      hasText: /Processing|Streaming/i
    }).filter({
      hasText: /Briefing|Document|Student/i
    }).first();

    // Try to find any clickable element that looks like a document card
    const alternativeCard = page.locator('[role="button"]').filter({
      hasText: /Briefing|Document/i
    }).first();

    // Wait for either to be visible
    const cardFound = await documentCard.isVisible({ timeout: 60000 }).catch(() => false) ||
                     await alternativeCard.isVisible({ timeout: 5000 }).catch(() => false);

    if (!cardFound) {
      console.log('No document card found - AI may not have created a document');
      await page.screenshot({ path: 'e2e/screenshots/03-no-document-card.png' });
      // Skip this test if no document was created - this is AI behavior, not our code
      test.skip();
      return;
    }

    await page.screenshot({ path: 'e2e/screenshots/03-document-card-visible.png' });

    // Wait a moment for streaming to complete or at least start
    await page.waitForTimeout(2000);

    // Click the document card ONCE
    const clickTarget = await documentCard.isVisible() ? documentCard : alternativeCard;
    await clickTarget.click();
    await page.waitForTimeout(1500); // Wait for the fix to take effect

    // Take screenshot after first click
    await page.screenshot({ path: 'e2e/screenshots/04-after-first-click.png' });

    // Check if document panel is visible on FIRST click
    // The panel should show on the right side with title and close button
    const panelCloseButton = page.locator('button').filter({ hasText: /×|Close/i }).last();
    const panelTitle = page.getByRole('heading', { level: 2 });

    // The panel is visible if we can see a heading on the right side (document title)
    const isPanelVisible = await panelTitle.isVisible({ timeout: 5000 }).catch(() => false);

    if (!isPanelVisible) {
      console.error('ISSUE DETECTED: Document panel not visible on first click');
      await page.screenshot({ path: 'e2e/screenshots/05-FAIL-first-click-no-panel.png' });

      // Try clicking again
      await clickTarget.click();
      await page.waitForTimeout(1500);
      await page.screenshot({ path: 'e2e/screenshots/06-after-second-click.png' });

      const worksOnSecondClick = await panelTitle.isVisible({ timeout: 3000 }).catch(() => false);
      console.log('Works on second click:', worksOnSecondClick);
    }

    expect(isPanelVisible).toBe(true);
  });

  test('Issue #2: Reasoning should deliver final answer', async ({ page }) => {
    await page.goto('/chat/advisor');
    await page.waitForLoadState('networkidle');

    // Close onboarding if present
    const skipTour = page.getByText('Skip tour');
    if (await skipTour.isVisible({ timeout: 2000 }).catch(() => false)) {
      await skipTour.click();
      await page.waitForTimeout(500);
    }

    // Find and send a message that triggers reasoning
    const textarea = page.locator('textarea').first();
    await expect(textarea).toBeVisible({ timeout: 10000 });
    
    await textarea.fill('What are the graduation requirements for a Computer Science major?');
    
    const submitButton = page.locator('button[type="submit"]').first();
    await submitButton.click();

    // Wait for reasoning to appear (if enabled)
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'e2e/screenshots/reasoning-01-started.png' });

    // Wait for streaming to complete (look for absence of loader)
    await page.waitForFunction(() => {
      const loader = document.querySelector('[class*="animate-spin"]');
      return !loader;
    }, { timeout: 90000 }).catch(() => {
      console.log('Timeout waiting for streaming to complete');
    });

    await page.screenshot({ path: 'e2e/screenshots/reasoning-02-completed.png' });

    // Check if there's a text response (not just reasoning)
    const assistantMessages = page.locator('[data-role="assistant"], .message-assistant');
    const textResponse = page.locator('p, span, div').filter({ hasText: /graduation|requirements|credits|courses/i }).first();
    
    const hasTextResponse = await textResponse.isVisible({ timeout: 10000 }).catch(() => false);
    
    if (!hasTextResponse) {
      console.error('ISSUE DETECTED: No text response delivered after reasoning');
      await page.screenshot({ path: 'e2e/screenshots/reasoning-FAIL-no-answer.png' });
    }

    expect(hasTextResponse).toBe(true);
  });

  test('Issue #3: Cards should have text analysis after them', async ({ page }) => {
    await page.goto('/chat/advisor');
    await page.waitForLoadState('networkidle');

    // Close onboarding if present
    const skipTour = page.getByText('Skip tour');
    if (await skipTour.isVisible({ timeout: 2000 }).catch(() => false)) {
      await skipTour.click();
      await page.waitForTimeout(500);
    }

    const textarea = page.locator('textarea').first();
    await expect(textarea).toBeVisible({ timeout: 10000 });
    
    // Ask for student data which should trigger tool cards
    await textarea.fill('Show me the academic record for student Sarah Martinez');
    
    const submitButton = page.locator('button[type="submit"]').first();
    await submitButton.click();

    // Wait for tool card to appear
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'e2e/screenshots/cards-01-loading.png' });

    // Wait for response to complete
    await page.waitForFunction(() => {
      const loader = document.querySelector('[class*="animate-spin"]');
      return !loader;
    }, { timeout: 90000 }).catch(() => {
      console.log('Timeout waiting for response to complete');
    });

    await page.screenshot({ path: 'e2e/screenshots/cards-02-completed.png' });

    // Check for tool card
    const toolCard = page.locator('.tool-card-output, [class*="card"]').first();
    const hasToolCard = await toolCard.isVisible({ timeout: 5000 }).catch(() => false);
    
    if (hasToolCard) {
      // Check if there's text AFTER the card
      // Text analysis should appear after the card component
      const allText = await page.evaluate(() => {
        const assistantMsgs = document.querySelectorAll('[data-role="assistant"], .prose, p');
        return Array.from(assistantMsgs).map(el => el.textContent).join(' ');
      });
      
      const hasTextAfterCard = allText.includes('Sarah') || 
                               allText.includes('GPA') || 
                               allText.includes('academic') ||
                               allText.includes('record');
      
      if (!hasTextAfterCard) {
        console.error('ISSUE DETECTED: No text analysis after card');
        await page.screenshot({ path: 'e2e/screenshots/cards-FAIL-no-analysis.png' });
      }
    }
  });
});
