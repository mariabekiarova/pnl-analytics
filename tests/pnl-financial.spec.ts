import { test, expect } from '@playwright/test';
import { mockAuthRequest, signInWithMock } from './mock-auth';

// Functional browser tests using fictional data and blocked browser-side writes.
const origin = 'http://127.0.0.1:3100';
const paths = [
  '/reports/summary', '/planning/forecast', '/planning/scenario-planner',
];
const categories = [
  { id: 'demo-1', name: 'Software' },
  { id: 'demo-2', name: 'Marketing' },
];
const periods = Array.from({ length: 6 }, (_, i) => {
  const now = new Date();
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1));
  return {
    period: d.toISOString().slice(0, 7), year: d.getUTCFullYear(),
    month: d.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' }),
  };
});
const fixtures: Record<string, unknown> = {
  categories,
  revenues: periods.map(({ period, month }, i) => ({ id: i + 1, period, month, amount: 8000 + i * 400 })),
  costs: periods.map((p, i) => ({ ...p, id: i + 1, name: 'Demo software cost', amount: 2400 + i * 100,
    category: 'Software', category_id: 'demo-1', is_fixed: false, is_active: true,
    includes_vat: false, start_period: null, end_period: null })),
  category_budgets: [{ category_id: 'demo-1', budget: 3500 }],
  month_notes: [],
};

test.use({ serviceWorkers: 'block', trace: 'off', video: 'off', screenshot: 'off' });

for (const path of paths) {
  test(`Financial behaviour: ${path}`, async ({ page, context }, testInfo) => {
    test.setTimeout(60_000);
    const errors: string[] = [];
    const loaded = new Set<string>();
    const blockedWrites: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text());
    });

    // Only allow read-only local page/assets and mocked data requests.
    // Never call the actual Supabase REST API or AI endpoints from the test browser.
    await context.route('**/*', async route => {
      const request = route.request();
      const url = new URL(request.url());
      const method = request.method();
      if (await mockAuthRequest(route)) return;
      if (url.origin === origin && !url.pathname.startsWith('/api/') && ['GET', 'HEAD'].includes(method)) {
        return route.continue();
      }
      if (url.origin === origin && url.pathname.startsWith('/api/')) {
        return route.fulfill({ status: 403, json: { error: 'API disabled in smoke tests' } });
      }
      const headers = {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'GET, HEAD, OPTIONS',
        'access-control-allow-headers': request.headers()['access-control-request-headers'] || '*',
      };
      if (url.hostname === 'pnl-test.supabase.co' && url.pathname.startsWith('/rest/v1/')) {
        const table = url.pathname.split('/')[3];
        if (method === 'OPTIONS') return route.fulfill({ status: 204, headers });
        if (method === 'GET' && Object.prototype.hasOwnProperty.call(fixtures, table)) {
          await route.fulfill({ status: 200, headers, json: fixtures[table] });
          loaded.add(table);
          return;
        }
        if (method !== 'GET' && method !== 'HEAD') blockedWrites.push(`${method} ${table}`);
        return route.fulfill({ status: 403, headers, json: { message: 'Not allowed in smoke tests' } });
      }
      return route.abort();
    });

    try {
      const response = await page.goto(`${origin}${path}`);
      expect(response?.ok(), 'Page HTTP response').toBeTruthy();
      await signInWithMock(page);
      await expect(page.locator('main').first()).toBeVisible({ timeout: 15_000 });
      await expect.poll(() => ['categories', 'costs', 'revenues'].every(t => loaded.has(t)), {
        message: 'Core financial fixture requests completed', timeout: 15_000,
      }).toBe(true);
      // Assert business results, not just successful page loading.
      if (path === '/reports/summary') {
        const summary = page.locator('.summary-grid');
        await expect(summary.getByText('$10,000', { exact: true })).toBeVisible();
        await expect(summary.getByText('$2,900', { exact: true })).toBeVisible();
        await expect(summary.getByText('71.0%', { exact: true })).toBeVisible();
        await expect(page.locator('.summary-hero').getByText('$7,100', { exact: true })).toBeVisible();
      }
      if (path === '/planning/forecast') {
        const main = page.locator('main');
        await expect(main.getByText('$10,400', { exact: true })).toBeVisible();
        await expect(main.getByText('$3,000', { exact: true })).toBeVisible();
        await expect(main.getByText('$7,400', { exact: true })).toBeVisible();
      }
      if (path === '/planning/scenario-planner') {
        const results = page.locator('.scenario-result-grid');
        const value = (label: string) => results.locator('.surface-card')
          .filter({ has: page.getByText(label, { exact: true }) }).locator('p').nth(1);
        await expect(value('Revenue')).toHaveText('$10,000');
        await expect(value('Costs')).toHaveText('$2,900');
        await expect(value('Profit')).toHaveText('$7,100');
        await expect(value('Margin')).toHaveText('71.0%');
        // Add a hypothetical $500 expense; this does not save a transaction.
        await page.locator('.scenario-input-group').getByRole('spinbutton').fill('500');
        await expect(value('Costs')).toHaveText('$3,400');
        await expect(value('Profit')).toHaveText('$6,600');
        await expect(value('Margin')).toHaveText('66.0%');
        await page.getByRole('button', { name: 'Reset', exact: true }).click();
        await expect(value('Costs')).toHaveText('$2,900');
        await expect(value('Profit')).toHaveText('$7,100');
        await expect(value('Margin')).toHaveText('71.0%');
      }
      // Allow the post-fetch React render to settle before checking errors.
      await page.waitForTimeout(1000);
      await expect(page.locator('main').first()).toBeVisible();
      expect(blockedWrites, 'Unexpected attempts to write to database').toEqual([]);
      expect(errors, 'Browser runtime and console errors').toEqual([]);
    } finally {
      // Report screenshots use a fresh browser context with synthetic data.
      const screenshot = await page.screenshot({ fullPage: true, timeout: 10_000 }).catch(() => undefined);
      if (screenshot) await testInfo.attach('page-preview', { body: screenshot, contentType: 'image/png' });
    }
  });
}
