import { expect, type Page, type Route } from '@playwright/test';

// Fictional credentials and an unsigned-for-testing token. No real account is used.
const email = 'portfolio-test@example.invalid';
const password = 'fictional-test-password';
const userId = '00000000-0000-4000-8000-000000000001';

function mockSession() {
  const now = Math.floor(Date.now() / 1000);
  const user = {
    id: userId, aud: 'authenticated', role: 'authenticated', email,
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: {}, created_at: new Date().toISOString(),
  };
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const access_token = [
    encode({ alg: 'HS256', typ: 'JWT' }),
    encode({ sub: userId, aud: 'authenticated', role: 'authenticated', email,
      iat: now, exp: now + 3600, session_id: '00000000-0000-4000-8000-000000000002',
      iss: 'https://pnl-test.supabase.co/auth/v1' }),
    Buffer.from('fake-signature-not-valid-on-any-server').toString('base64url'),
  ].join('.');
  return { access_token, refresh_token: 'fictional-refresh-token', token_type: 'bearer',
    expires_in: 3600, expires_at: now + 3600, user };
}

// Returns true only for the isolated, synthetic authentication service.
export async function mockAuthRequest(route: Route): Promise<boolean> {
  const request = route.request();
  const url = new URL(request.url());
  if (url.hostname !== 'pnl-test.supabase.co' || !url.pathname.startsWith('/auth/v1/')) return false;
  const method = request.method();
  const headers = {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': request.headers()['access-control-request-headers'] || '*',
  };
  if (method === 'OPTIONS') {
    await route.fulfill({ status: 204, headers });
  } else if (method === 'POST' && url.pathname === '/auth/v1/token' && url.searchParams.get('grant_type') === 'password') {
    const body = request.postDataJSON();
    if (body?.email === email && body?.password === password) {
      await route.fulfill({ status: 200, headers, json: mockSession() });
    } else {
      await route.fulfill({ status: 400, headers, json: { code: 'invalid_credentials', message: 'Invalid test credentials' } });
    }
  } else if (method === 'POST' && url.pathname === '/auth/v1/logout') {
    await route.fulfill({ status: 204, headers });
  } else {
    await route.fulfill({ status: 403, headers, json: { message: 'Unexpected mocked auth request' } });
  }
  return true;
}

export async function signInWithMock(page: Page) {
  await expect(page.getByRole('heading', { name: 'Sign in', exact: true })).toBeVisible({ timeout: 15_000 });
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Sign out', exact: true })).toBeVisible({ timeout: 15_000 });
}
