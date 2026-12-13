import { test, expect } from '@playwright/test';
import { mockAuthRequest } from './mock-auth';

const origin = 'http://127.0.0.1:3100';

test.use({ serviceWorkers: 'block', trace: 'off', video: 'off', screenshot: 'off' });

test('Unauthenticated dashboard does not request financial data', async ({ page, context }) => {
  const financialRequests: string[] = [];
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (await mockAuthRequest(route)) return;
    if (url.origin === origin && !url.pathname.startsWith('/api/') && ['GET', 'HEAD'].includes(request.method())) {
      return route.continue();
    }
    if (url.pathname.startsWith('/rest/v1/')) financialRequests.push(url.pathname);
    return route.abort();
  });
  await page.goto(`${origin}/dashboard`);
  await expect(page.getByRole('heading', { name: 'Sign in', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign out', exact: true })).toHaveCount(0);
  expect(financialRequests).toEqual([]);
});
