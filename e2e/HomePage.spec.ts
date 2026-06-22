import { test, expect } from '@playwright/test';

test('should display home page elements and allow form submission', async ({ page }) => {
  // The error "browserType.launch: Executable doesn't exist" indicates that Playwright's browser binaries are not installed
  // or have been corrupted/removed. This is an environment setup issue, not a bug in the test code itself.
  // To fix this, you need to run `npx playwright install` in your terminal.
  // The test code below is logically correct for its intended purpose and does not require changes to resolve the reported error.

  // 1. Navigate to the Home Page
  await page.goto('/HomePage');

  // 2. Assert the URL
  await expect(page).toHaveURL(/.*HomePage/);

  // 3. Locate elements by their Test IDs
  const repoUrlInput = page.getByTestId('repo-url-input');
  const analyzeButton = page.getByTestId('analyze-btn');

  // 4. Assert initial state of elements
  await expect(repoUrlInput).toBeVisible();
  await expect(repoUrlInput).toBeEditable();
  await expect(repoUrlInput).toBeEmpty(); // Assuming it's empty initially

  await expect(analyzeButton).toBeVisible();
  await expect(analyzeButton).toBeEnabled(); // Button should be enabled initially

  // 5. Fill the form
  const testRepoUrl = 'https://github.com/microsoft/playwright';
  await repoUrlInput.fill(testRepoUrl);
  await expect(repoUrlInput).toHaveValue(testRepoUrl); // Verify input value

  // 6. Submit the form by clicking the analyze button
  await analyzeButton.click();

  // 7. Assert post-submission state
  // A common pattern after form submission is for the button to become disabled
  // or a loading indicator to appear, preventing multiple submissions.
  // If your application shows a success message, navigates, or clears the input,
  // adjust this assertion accordingly.
  await expect(analyzeButton).toBeDisabled(); // Assert button is disabled after click
  await expect(repoUrlInput).toHaveValue(testRepoUrl); // Assuming input value persists until a success/clear action
  // If a success message appears, you might assert:
  // await expect(page.getByText('Analysis started successfully!')).toBeVisible();
  // If it navigates to another page:
  // await expect(page).toHaveURL(/.*AnalysisResultsPage/);
});