import { test, expect } from '@playwright/test';

test.describe('Noindex Verification', () => {

  test('homepage has noindex meta tag', async ({ page }) => {
    await page.goto('/');
    const html = await page.content();
    expect(html).toMatch(/<meta\s+name="robots"\s+content="noindex/i);
  });

  test('state page has noindex meta tag', async ({ page }) => {
    await page.goto('/texas');
    const html = await page.content();
    expect(html).toMatch(/<meta\s+name="robots"\s+content="noindex/i);
  });

  test('city page has noindex meta tag', async ({ page }) => {
    await page.goto('/texas/houston');
    const html = await page.content();
    expect(html).toMatch(/<meta\s+name="robots"\s+content="noindex/i);
  });

  test('robots.txt disallows all crawlers', async ({ request }) => {
    const response = await request.get('/robots.txt');
    expect(response.status()).toBe(200);
    const body = await response.text();
    expect(body).toContain('Disallow: /');
  });
});
