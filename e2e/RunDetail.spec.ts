import { test, expect } from '@playwright/test';

test.describe('Run Detail Page', () => {

  /**
   * Test to verify navigation to the Run Detail page and the presence of its core content.
   *
   * This test assumes:
   * - The application's base URL is configured in `playwright.config.ts`.
   * - The page title contains "Run Detail".
   * - There is a main heading (h1) on the page that contains "Run Detail".
   * - There is at least one paragraph (p) element visible, indicating content presence.
   *
   * For a more robust test, consider adding `data-testid` attributes to key elements
   * in your React application and using them as selectors.
   */
  test('should navigate to Run Detail page and display correct content', async ({ page }) => {
    // 1. Navigate to the Run Detail page
    // The base URL is expected to be configured in playwright.config.ts
    await page.goto('/RunDetail');

    // 2. Assert the URL to confirm successful navigation
    await expect(page).toHaveURL(/.*\/RunDetail/);

    // 3. Assert the page title
    // This assertion checks if the page title contains "Run Detail".
    // Adjust the regex if your application uses a different title format (e.g., "My App - Run Detail").
    await expect(page).toHaveTitle(/Run Detail/);

    // 4. Assert the presence and content of the main heading (h1)
    // This is a common element for a detail page.
    const mainHeading = page.locator('h1');
    await expect(mainHeading).toBeVisible();
    await expect(mainHeading).toHaveText(/Run Detail/); // Verify the text content of the heading

    // 5. Assert the presence of general content (e.g., a paragraph)
    // Since no specific IDs/TestIDs are provided, we look for a common content element.
    // This ensures that some descriptive content is loaded on the page.
    const detailContentParagraph = page.locator('p').first();
    await expect(detailContentParagraph).toBeVisible();
    // Optionally, if you know specific text that should be in a paragraph, you can assert it:
    // await expect(page.locator('text=Run ID:')).toBeVisible();
    // await expect(page.locator('text=Status: Completed')).toBeVisible();

    // Example of asserting a specific element if it were present (e.g., a div with a specific class)
    // If your page has a div like `<div class="run-id-display">Run ID: 12345</div>`
    // await expect(page.locator('.run-id-display')).toBeVisible();
    // await expect(page.locator('.run-id-display')).toHaveText(/Run ID: \d+/);
  });

  // Add more tests here if there are different states or interactions on the page.
  // For example:
  // - Test for a "loading" state if data is fetched asynchronously.
  // - Test for error messages if the run detail cannot be loaded.
  // - Test for navigation back to a list page if a "Back" button exists.
});