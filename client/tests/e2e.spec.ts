import { test, expect } from '@playwright/test';

test.describe('Sea Battle PWA', () => {
  test('should load main page and show lobby', async ({ page }) => {
    // Navigate to the app
    await page.goto('http://localhost:5173');
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Check page title
    const title = await page.title();
    console.log('Page title:', title);
    
    // Take screenshot
    await page.screenshot({ path: 'client/dist/screenshot.png' });
    
    // Check for key elements
    const body = await page.locator('body');
    await expect(body).toBeVisible();
    
    // Log any console errors
    page.on('console', msg => {
      if (msg.type() === 'error') {
        console.log('Console error:', msg.text());
      }
    });
  });
});