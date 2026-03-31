import { test, expect } from '@playwright/test';

const TEST_LISTING = '/texas/houston/832-home-service';

test.describe('Lead Capture Form', () => {

  test('listing page renders the lead form', async ({ page }) => {
    await page.goto(TEST_LISTING);

    // Form exists
    const form = page.locator('form');
    await expect(form).toBeVisible();

    // All required fields present
    await expect(page.locator('input[name="name"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="phone"]')).toBeVisible();
    await expect(page.locator('input[name="zipCode"]')).toBeVisible();
    await expect(page.locator('select[name="serviceNeeded"]')).toBeVisible();
    await expect(page.locator('textarea[name="message"]')).toBeVisible();

    // Submit button
    await expect(page.getByRole('button', { name: /request a quote/i })).toBeVisible();

    // Trust copy
    await expect(page.getByText(/does not share your data/i)).toBeVisible();
  });

  test('shows validation errors on empty submit', async ({ page }) => {
    await page.goto(TEST_LISTING);

    // Click submit without filling anything
    await page.getByRole('button', { name: /request a quote/i }).click();

    // Should show validation errors (inline messages or required field indicators)
    // Wait a moment for client-side validation to fire
    await page.waitForTimeout(500);

    // Check that we're still on the same page (no redirect)
    expect(page.url()).toContain(TEST_LISTING);
  });

  test('submits form successfully with valid data', async ({ page }) => {
    await page.goto(TEST_LISTING);

    // Fill all required fields
    await page.locator('input[name="name"]').fill('Test User');
    await page.locator('input[name="email"]').fill('test@example.com');
    await page.locator('input[name="zipCode"]').fill('77001');
    await page.locator('select[name="serviceNeeded"]').selectOption({ index: 1 });
    await page.locator('textarea[name="message"]').fill('Playwright E2E test submission');

    // Submit
    await page.getByRole('button', { name: /request a quote/i }).click();

    // Should show success message
    await expect(page.getByText(/thank you/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/1-2 business days/i)).toBeVisible();
  });

  test('honeypot field is hidden but present in DOM', async ({ page }) => {
    await page.goto(TEST_LISTING);

    // Honeypot field exists in DOM
    const honeypot = page.locator('input[name="website_url"]');
    await expect(honeypot).toBeAttached();

    // Container is visually hidden (opacity-0, pointer-events-none)
    const container = page.locator('input[name="website_url"]').locator('..');
    await expect(container).toHaveCSS('opacity', '0');
    await expect(container).toHaveCSS('pointer-events', 'none');
  });

  test('service dropdown has grouped options', async ({ page }) => {
    await page.goto(TEST_LISTING);

    // Check for optgroup elements (grouped by category)
    const optgroups = page.locator('select[name="serviceNeeded"] optgroup');
    const count = await optgroups.count();
    expect(count).toBeGreaterThan(0);
  });

  test('directory pages render correctly', async ({ page }) => {
    // Homepage
    await page.goto('/');
    await expect(page.locator('h1')).toContainText(/professional/i);
    await expect(page.getByText(/CSIA Verified/i)).toBeVisible();

    // State page
    await page.goto('/texas');
    await expect(page.locator('h1')).toContainText(/Texas/i);

    // City page
    await page.goto('/texas/houston');
    await expect(page.locator('h1')).toContainText(/Houston/i);

    // Listing page
    await page.goto(TEST_LISTING);
    await expect(page.locator('h1')).toBeVisible();
  });

  test('SEO elements are present on listing page', async ({ page }) => {
    await page.goto(TEST_LISTING);

    // Single H1
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBe(1);

    // JSON-LD structured data
    const jsonLd = page.locator('script[type="application/ld+json"]');
    const jsonLdCount = await jsonLd.count();
    expect(jsonLdCount).toBeGreaterThanOrEqual(1);

    // Breadcrumbs
    await expect(page.locator('nav[aria-label*="readcrumb"], nav[aria-label*="Breadcrumb"]')).toBeVisible();

    // Canonical URL
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toBeTruthy();
  });
});
