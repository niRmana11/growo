import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    // Port 0 tells the OS to assign any free ephemeral port (safe for parallel CI runs)
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe('GrowO API Smoke & Security Checks', () => {
  it('GET /api/health returns 200 OK', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.ok(body.timestamp);
  });

  it('GET /api returns API metadata', async () => {
    const res = await fetch(`${baseUrl}/api`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.version, '1.0.0');
  });

  it('GET /api/does-not-exist returns 404 JSON', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    const body = await res.json();

    assert.equal(res.status, 404);
    assert.equal(body.success, false);
  });

  it('GET /api/habits rejects unauthenticated requests with 401', async () => {
    const res = await fetch(`${baseUrl}/api/habits`);
    const body = await res.json();

    assert.equal(res.status, 401);
    assert.equal(body.success, false);
  });

  it('GET /api/ai/insights rejects unauthenticated requests with 401', async () => {
    const res = await fetch(`${baseUrl}/api/ai/insights`);
    const body = await res.json();

    assert.equal(res.status, 401);
    assert.equal(body.success, false);
  });

  it('GET /api/auth/csrf-token issues a CSRF token and cookie', async () => {
    const res = await fetch(`${baseUrl}/api/auth/csrf-token`);
    const body = await res.json();
    const setCookie = res.headers.get('set-cookie') || '';

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(typeof body.csrfToken, 'string');
    assert.ok(body.csrfToken.length > 10);
    assert.ok(setCookie.includes('x-csrf-token'));
  });

  it('POST /api/auth/logout rejects requests missing a CSRF token with 403', async () => {
    const res = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
    });
    const body = await res.json();

    assert.equal(res.status, 403);
    assert.equal(body.success, false);
    assert.equal(body.code, 'EBADCSRFTOKEN');
  });

  it('POST /api/lemonsqueezy/webhook rejects unsigned requests with 400 JSON (exempt from CSRF)', async () => {
    process.env.LEMON_SQUEEZY_WEBHOOK_SECRET = 'test-webhook-secret';
    const res = await fetch(`${baseUrl}/api/lemonsqueezy/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ meta: { event_name: 'subscription_created' } }),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
  });

  it('POST /api/auth/forgot-password rejects requests missing a CSRF token with 403', async () => {
    const res = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'dev@example.com' }),
    });
    const body = await res.json();

    assert.equal(res.status, 403);
    assert.equal(body.success, false);
    assert.equal(body.code, 'EBADCSRFTOKEN');
  });

  it('POST /api/auth/forgot-password validates email format when CSRF token is provided', async () => {
    const csrfRes = await fetch(`${baseUrl}/api/auth/csrf-token`);
    const { csrfToken } = await csrfRes.json();
    const cookieHeader = (csrfRes.headers.get('set-cookie') || '').split(';')[0];

    const res = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': csrfToken,
        Cookie: cookieHeader,
      },
      body: JSON.stringify({ email: 'not-an-email' }),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
  });

  it('POST /api/auth/reset-password rejects malformed reset token when CSRF token is provided', async () => {
    const csrfRes = await fetch(`${baseUrl}/api/auth/csrf-token`);
    const { csrfToken } = await csrfRes.json();
    const cookieHeader = (csrfRes.headers.get('set-cookie') || '').split(';')[0];

    const res = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': csrfToken,
        Cookie: cookieHeader,
      },
      body: JSON.stringify({ token: 'invalid-short-token', password: 'newpassword123' }),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
  });
});
