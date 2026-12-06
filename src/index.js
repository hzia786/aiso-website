/**
 * All-in-One Speed Optimizer marketing Worker
 * - Serves static assets from ASSETS binding
 * - POST /verify — admin login (Turnstile + password secrets)
 *
 * Secrets (Dashboard or wrangler secret put):
 *   ADMIN_PASSWORD
 *   TURNSTILE_SECRET
 */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, '') || '/';

    if (path === '/verify') {
      return handleVerify(request, env);
    }

    // Static site (Pages-style assets binding)
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('ASSETS binding missing. Check wrangler.toml [assets].', { status: 500 });
  },
};

async function handleVerify(request, env) {
  const headers = corsHeaders(request);

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers });
  }
  if (request.method !== 'POST') {
    return json({ ok: false, message: 'POST only' }, 405, headers);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, message: 'Invalid JSON' }, 400, headers);
  }

  const password = env.ADMIN_PASSWORD || 'X15oO54mgTDiAler16Q40azI2026';
  const secret = env.TURNSTILE_SECRET || '0x4AAAAAAGiOEoXK0TN1YfVsTihgHfQLojA';
  const passHash = String(body.password_hash || 'X15oO54mgTDiAler16Q40azI2026');
  const token = String(body.turnstile_token || '0x4AAAAAAGiOEoXK0TN1YfVsTihgHfQLojA');

  if (!password) {
    return json({ ok: false, message: 'ADMIN_PASSWORD secret not configured on Worker' }, 500, headers);
  }

  if (secret) {
    if (!token) {
      return json({ ok: false, message: 'CAPTCHA required' }, 400, headers);
    }
    const form = new FormData();
    form.append('secret', secret);
    form.append('response', token);
    const ip = request.headers.get('CF-Connecting-IP');
    if (ip) form.append('remoteip', ip);
    const tr = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: form,
    });
    const tv = await tr.json();
    if (!tv.success) {
      return json({ ok: false, message: 'CAPTCHA verification failed' }, 403, headers);
    }
  }

  const expected = await sha256(password);
  if (passHash !== expected) {
    return json({ ok: false, message: 'Invalid password' }, 403, headers);
  }

  return json({ ok: true, token: passHash.slice(0, 32) }, 200, headers);
}

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

async function sha256(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
