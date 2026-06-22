import { test, expect } from '@playwright/test';

test.describe('Route Detail Page', () => {
  test('should navigate to the Route Detail page and display content', async ({ page }) => {
    // 1. Navigate to the base URL (assuming the app is running on localhost:3000 or similar)
    //    and then directly to the /RouteDetail path.
    await page.goto('/RouteDetail');

    // 2. Assert that the URL is correct after navigation.
    await expect(page).toHaveURL(/.*RouteDetail/);

    // 3. Assert for the presence of a main heading or some visible text.
    //    Since no specific IDs/TestIDs were provided, we'll look for common page elements.
    //    A detail page typically has a main title or some descriptive text.
    //    We'll assert for a heading or text that indicates "Route Detail".
    //    Adjust the selector and text below based on your actual application's content.
    const pageTitle = page.locator('h1, h2, text="Route Detail"').first();
    await expect(pageTitle).toBeVisible();
    await expect(pageTitle).toHaveText(/Route Detail/i); // Case-insensitive check

    // Optional: Assert that the page title in the browser tab is correct
    await expect(page).toHaveTitle(/Route Detail/i);

    // If there are other common elements like a main content area, you could assert its presence:
    // await expect(page.locator('main')).toBeVisible();
  });
});