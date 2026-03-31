import { test, expect } from '@playwright/test';

const MAX_URLS = 50;

test.describe('Broken Link Checker', () => {

  test('no internal links return 404 or 500', async ({ page }) => {
    const visited = new Set<string>();
    const queue: string[] = ['/'];
    const broken: { source: string; target: string; status: number }[] = [];

    while (queue.length > 0 && visited.size < MAX_URLS) {
      const url = queue.shift()!;
      if (visited.has(url)) continue;
      visited.add(url);

      const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
      const status = response?.status() ?? 0;

      if (status === 404 || status === 500) {
        broken.push({ source: 'crawl', target: url, status });
        continue;
      }

      // Collect all internal links from the page
      const links = await page.$$eval('a[href]', (anchors) =>
        anchors
          .map((a) => a.getAttribute('href') ?? '')
          .filter((href) => href.startsWith('/'))
          .map((href) => {
            // Strip hash and query params for deduplication
            const clean = href.split('#')[0].split('?')[0];
            return clean || '/';
          })
      );

      for (const link of links) {
        if (!visited.has(link) && !queue.includes(link)) {
          queue.push(link);
        }
      }
    }

    // Report broken links
    if (broken.length > 0) {
      const report = broken
        .map((b) => `  ${b.target} (status ${b.status}, found via ${b.source})`)
        .join('\n');
      expect(broken.length, `Broken links found:\n${report}`).toBe(0);
    }

    // Sanity check: we visited at least a few pages
    expect(visited.size).toBeGreaterThan(1);
  });
});
