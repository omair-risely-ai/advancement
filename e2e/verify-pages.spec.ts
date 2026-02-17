import { test, expect } from '@playwright/test';

test.describe('Page Verification Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('risely_advisor_id', 'ADV001');
    });
  });

  test('advancement page should have prompt library button', async ({ page }) => {
    await page.goto('/chat/advancement');
    await page.waitForLoadState('networkidle');

    // Close onboarding if present
    const skipTour = page.getByText('Skip tour');
    if (await skipTour.isVisible({ timeout: 2000 }).catch(() => false)) {
      await skipTour.click();
      await page.waitForTimeout(500);
    }

    // Check for Help/Prompt Library button
    const helpButton = page.locator('button').filter({ hasText: 'Help' }).or(
      page.locator('[title*="Prompt Library"]')
    );

    await expect(helpButton.first()).toBeVisible({ timeout: 10000 });
    console.log('✓ Prompt library button found on advancement page');

    await page.screenshot({ path: 'test-results/advancement-prompt-library.png' });
  });

  test('advisor page should have sidebar and authentication', async ({ page }) => {
    await page.goto('/chat/advisor');
    await page.waitForLoadState('networkidle');

    // Close onboarding if present
    const skipTour = page.getByText('Skip tour');
    if (await skipTour.isVisible({ timeout: 2000 }).catch(() => false)) {
      await skipTour.click();
      await page.waitForTimeout(500);
    }

    // Check sidebar is visible
    const sidebar = page.getByText('AI Advisor').first();
    await expect(sidebar).toBeVisible({ timeout: 10000 });
    console.log('✓ Sidebar visible on advisor page');

    // Check user is logged in (should see jennifer@risely.ai)
    const userEmail = page.getByText(/jennifer@risely.ai/i);
    await expect(userEmail).toBeVisible({ timeout: 10000 });
    console.log('✓ User authentication working on advisor page');

    await page.screenshot({ path: 'test-results/advisor-sidebar.png' });
  });
});
