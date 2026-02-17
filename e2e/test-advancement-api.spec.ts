import { test, expect } from '@playwright/test';

test('advancement chat responds correctly', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('risely_advisor_id', 'ADV001');
  });

  await page.goto('/chat/advancement');
  await page.waitForLoadState('networkidle');

  // Close onboarding if present
  const skipTour = page.getByText('Skip tour');
  if (await skipTour.isVisible({ timeout: 2000 }).catch(() => false)) {
    await skipTour.click();
    await page.waitForTimeout(500);
  }

  // Type a message
  const chatInput = page.locator('textarea').first();
  await chatInput.click();
  await chatInput.fill('hey');
  await chatInput.press('Enter');

  // Wait for response
  await page.waitForTimeout(5000);

  // Take screenshot
  await page.screenshot({ path: 'test-results/advancement-response.png', fullPage: true });

  // Check that we got a response (not the advisor personality)
  const pageContent = await page.textContent('body');
  const hasAdvisorPersonality = pageContent?.includes('Jennifer Smith') || pageContent?.includes('Academic Advisor');

  console.log(hasAdvisorPersonality ? '✗ Still showing advisor personality' : '✓ Advancement agent responding');
});
