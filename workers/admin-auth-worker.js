/**
 * Cloudflare Worker: verify admin password hash + Turnstile token.
 * Bind secrets: ADMIN_PASSWORD, TURNSTILE_SECRET
 * Route example: https://aiso-admin-auth.YOUR_SUBDOMAIN.workers.dev/verify
 */
export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: cors(request)
      });
    }
    if (request.method !== 'POST') {
      return json({ ok: false, message: 'Method not allowed' }, 405, request);
    }
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ ok: false, message: 'Invalid JSON' }, 400, request);
    }
    const password = env.ADMIN_PASSWORD || '';
    const secret = env.TURNSTILE_SECRET || '';
    const passHash = String(body.password_hash || '');
    const token = String(body.turnstile_token || '');

    if (secret) {
      if (!token) return json({ ok: false, message: 'CAPTCHA required' }, 400, request);
      const form = new FormData();
      form.append('secret', secret);
      form.append('response', token);
      const tr = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
      const tv = await tr.json();
      if (!tv.success) return json({ ok: false, message: 'CAPTCHA failed' }, 403, request);
    }

    const expected = await sha256(password);
    if (!password || passHash !== expected) {
      return json({ ok: false, message: 'Invalid password' }, 403, request);
    }
    return json({ ok: true, token: passHash.slice(0, 32) }, 200, request);
  }
};

function cors(request) {
  const origin = request.headers.get('Origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function json(data, status, request) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors(request) },
  });
}

async function sha256(str) {
  const data = new TextEncoder().encode(str);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
