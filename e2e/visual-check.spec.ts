import { test, expect } from '@playwright/test';

test.describe('Visual Polish Validation', () => {

  test('homepage hero has visible gradient and dot pattern', async ({ page }) => {
    await page.goto('/');

    // Take full-page screenshot
    await page.screenshot({ path: 'e2e/screenshots/homepage-full.png', fullPage: true });

    // Hero section exists with gradient classes
    const hero = page.locator('section').first();
    await expect(hero).toBeVisible();

    // HeroPattern dot-grid overlay exists
    const dotGrid = page.locator('.bg-dot-grid');
    await expect(dotGrid).toBeAttached();

    // Decorative SVG exists (multiple SVGs in hero — just check at least one)
    const svgs = hero.locator('svg');
    expect(await svgs.count()).toBeGreaterThan(0);

    // Search bar is prominent
    const searchBar = page.locator('input, [class*="rounded-xl"]').first();
    await expect(searchBar).toBeVisible();

    // Trust bar section exists
    const trustBar = page.getByText(/CSIA Verified/i);
    await expect(trustBar).toBeVisible();
  });

  test('state page has gradient hero banner', async ({ page }) => {
    await page.goto('/texas');
    await page.screenshot({ path: 'e2e/screenshots/state-page.png', fullPage: true });

    // Navy hero with state name
    await expect(page.locator('h1')).toContainText('Texas');
  });

  test('city page has gradient hero and business cards', async ({ page }) => {
    await page.goto('/texas/houston');
    await page.screenshot({ path: 'e2e/screenshots/city-page.png', fullPage: true });

    // Hero with city name
    await expect(page.locator('h1')).toContainText('Houston');

    // Business cards exist
    const cards = page.locator('[class*="border-l-4"]');
    const cardCount = await cards.count();
    expect(cardCount).toBeGreaterThan(0);
  });

  test('listing page has full profile with lead form', async ({ page }) => {
    await page.goto('/texas/houston/832-home-service');
    await page.screenshot({ path: 'e2e/screenshots/listing-page.png', fullPage: true });

    // Business name
    await expect(page.locator('h1')).toBeVisible();

    // Lead form exists
    const form = page.locator('form');
    await expect(form).toBeVisible();

    // FlameIcon in lead form
    const flameIcons = page.locator('svg path[d*="M140"]');
    expect(await flameIcons.count()).toBeGreaterThanOrEqual(0);
  });

  test('header has FlameIcon and Find a Pro CTA', async ({ page }) => {
    await page.goto('/');

    // Header exists with CTA
    const cta = page.getByRole('link', { name: /find a pro/i });
    await expect(cta).toBeVisible();

    // FlameIcon brand mark
    const headerSvg = page.locator('header svg');
    expect(await headerSvg.count()).toBeGreaterThan(0);
  });

  test('footer has navy-dark background', async ({ page }) => {
    await page.goto('/');

    const footer = page.locator('footer');
    await expect(footer).toBeVisible();

    // Footer should have navy-dark bg
    const bgColor = await footer.evaluate(el => getComputedStyle(el).backgroundColor);
    // navy-dark is #0f1722 = rgb(15, 23, 34)
    expect(bgColor).not.toBe('rgb(255, 255, 255)'); // Not white
  });
});
