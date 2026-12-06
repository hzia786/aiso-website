# Same Worker: aiso-website.booking-swaylimo.workers.dev

Your marketing site **is** a Cloudflare Worker. `/verify` must be handled in **that** Worker’s `fetch` handler.

## Minimal pattern

```js
import { /* your static asset handler */ } from './static';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // --- Admin auth API ---
    if (url.pathname.replace(/\/$/, '') === '/verify') {
      return handleVerify(request, env);
    }

    // --- existing site routing (HTML/CSS/JS) ---
    return handleStatic(request, env, ctx);
  }
};

async function handleVerify(request, env) {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': request.headers.get('Origin') || '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, message: 'POST only' }), { status: 405, headers });
  }

  let body;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ ok: false, message: 'Invalid JSON' }), { status: 400, headers });
  }

  const password = env.ADMIN_PASSWORD || '';
  const secret = env.TURNSTILE_SECRET || '';
  const passHash = String(body.password_hash || '');
  const token = String(body.turnstile_token || '');

  if (!password) {
    return new Response(JSON.stringify({ ok: false, message: 'ADMIN_PASSWORD not set' }), { status: 500, headers });
  }

  if (secret) {
    if (!token) {
      return new Response(JSON.stringify({ ok: false, message: 'CAPTCHA required' }), { status: 400, headers });
    }
    const form = new FormData();
    form.append('secret', secret);
    form.append('response', token);
    const tr = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
    const tv = await tr.json();
    if (!tv.success) {
      return new Response(JSON.stringify({ ok: false, message: 'CAPTCHA failed' }), { status: 403, headers });
    }
  }

  const expected = await sha256(password);
  if (passHash !== expected) {
    return new Response(JSON.stringify({ ok: false, message: 'Invalid password' }), { status: 403, headers });
  }
  return new Response(JSON.stringify({ ok: true, token: passHash.slice(0, 32) }), { status: 200, headers });
}

async function sha256(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
```

## Secrets on this Worker

In Cloudflare Dashboard → Workers → **aiso-website** (booking-swaylimo) → Settings → Variables:

| Name | Type | Value |
|------|------|--------|
| `ADMIN_PASSWORD` | Secret | your admin login password |
| `TURNSTILE_SECRET` | Secret | Turnstile **secret** key |

Or CLI (use the correct worker name):

```bash
npx wrangler secret put ADMIN_PASSWORD --name aiso-website
npx wrangler secret put TURNSTILE_SECRET --name aiso-website
```

## Site config.js

```js
admin: {
  turnstileSiteKey: 'YOUR_SITE_KEY',
  verifyEndpoint: 'https://aiso-website.booking-swaylimo.workers.dev/verify',
  password: ''
}
```

## Test

```bash
curl -i -X POST 'https://aiso-website.booking-swaylimo.workers.dev/verify' \
  -H 'Content-Type: application/json' \
  -d '{"password_hash":"x","turnstile_token":""}'
```

Must return **JSON**, not your HTML homepage.
