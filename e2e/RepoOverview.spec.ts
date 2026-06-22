import { test, expect } from '@playwright/test';

test.describe('Repo Overview Page', () => {
  test('should navigate to the Repo Overview page and display its content', async ({ page }) => {
    // Navigate to the Repo Overview page
    await page.goto('/RepoOverview');

    // Assert that the page has loaded correctly and displays expected content.
    // We'll assume a page title and a main heading for the "Repo Overview" page.

    // 1. Assert page title
    // This checks if the document title contains "Repo Overview" or "Repository Overview"
    await expect(page).toHaveTitle(/Repo Overview|Repository Overview/);

    // 2. Assert a main heading or a key piece of text that indicates the page content
    // Assuming there's an h1 element with the text "Repository Overview"
    const mainHeading = page.locator('h1');
    await expect(mainHeading).toBeVisible();
    await expect(mainHeading).toHaveText('Repository Overview');

    // 3. Assert for other general content that would be present on this page.
    // This checks if the page body contains specific text related to the overview.
    await expect(page.locator('body')).toContainText('Welcome to your repository overview.');
    await expect(page.locator('body')).toContainText('Here you can find a summary of all your repositories.');

    // If there were specific lists, tables, or cards, you would add more specific assertions here.
    // For example, if there's a list of repositories:
    // await expect(page.locator('ul[aria-label="Repository List"]')).toBeVisible();
    // await expect(page.locator('li').first()).toContainText('My First Repo');
  });
});