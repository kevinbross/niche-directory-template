import { test, expect } from '@playwright/test';

test.describe('Error Pages', () => {

  test('404 page renders with correct content', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist-12345');
    expect(response?.status()).toBe(404);

    // Page contains "404" text
    await expect(page.getByText('404')).toBeVisible();

    // Page contains "Page Not Found" heading
    await expect(page.getByRole('heading', { name: /page not found/i })).toBeVisible();

    // Page contains a link back to homepage
    const homepageLink = page.getByRole('link', { name: /back to homepage/i });
    await expect(homepageLink).toBeVisible();
    await expect(homepageLink).toHaveAttribute('href', '/');
  });

  test('404 page homepage link navigates correctly', async ({ page }) => {
    await page.goto('/this-page-does-not-exist-12345');

    // Click the homepage link
    await page.getByRole('link', { name: /back to homepage/i }).click();

    // Verify we land on the homepage
    await page.waitForURL('/');
    await expect(page.locator('h1')).toContainText(/professional/i);
  });
});
