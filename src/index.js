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
    if (path === '/license/issue') {
      return handleLicenseIssue(request, env);
    }
    if (path === '/license/check' || path === '/license/activate') {
      return handleLicenseCheck(request, env, path);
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

  const password = env.ADMIN_PASSWORD || '';
  const secret = env.TURNSTILE_SECRET || '';
  const passHash = String(body.password_hash || '');
  const token = String(body.turnstile_token || '');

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


const PLAN_SITES = { personal: 1, business: 50, agency: 500 };

async function handleLicenseIssue(request, env) {
  const headers = corsHeaders(request);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method !== 'POST') return json({ ok: false, message: 'POST only' }, 405, headers);
  if (!env.LICENSE_KV) {
    return json({ ok: false, message: 'Bind a KV namespace as LICENSE_KV in wrangler.toml' }, 500, headers);
  }
  // Optional: require ADMIN_PASSWORD session is not available server-side; protect via Cloudflare Access on /admin*
  let body;
  try { body = await request.json(); } catch {
    return json({ ok: false, message: 'Invalid JSON' }, 400, headers);
  }
  const plan = String(body.plan || 'personal').toLowerCase();
  const sites = PLAN_SITES[plan] || 1;
  const years = Math.max(1, Math.min(5, parseInt(body.years, 10) || 1));
  const email = String(body.email || '').slice(0, 200);
  const key = await generateKey();
  const expires = new Date(Date.now() + years * 365.25 * 24 * 3600 * 1000).toISOString();
  const record = { key, plan, sites, email, expires, status: 'active', activations: [], created: new Date().toISOString() };
  await env.LICENSE_KV.put('key:' + key, JSON.stringify(record));
  return json({ ok: true, key, expires, sites, plan }, 200, headers);
}

async function handleLicenseCheck(request, env, path) {
  const headers = corsHeaders(request);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method !== 'POST') return json({ ok: false, message: 'POST only' }, 405, headers);
  if (!env.LICENSE_KV) {
    return json({ status: 'invalid', message: 'LICENSE_KV not configured' }, 200, headers);
  }
  let body;
  try { body = await request.json(); } catch {
    return json({ status: 'invalid', message: 'Invalid JSON' }, 400, headers);
  }
  const key = String(body.key || body.license_key || body.license || '').toUpperCase().trim();
  const site = String(body.site || body.url || '').slice(0, 300);
  const raw = await env.LICENSE_KV.get('key:' + key);
  if (!raw) {
    return json({ status: 'invalid', message: 'Unknown license key', success: false }, 200, headers);
  }
  const rec = JSON.parse(raw);
  if (rec.status !== 'active') {
    return json({ status: 'invalid', message: 'License inactive', success: false, expires: rec.expires }, 200, headers);
  }
  if (rec.expires && Date.parse(rec.expires) < Date.now()) {
    rec.status = 'expired';
    await env.LICENSE_KV.put('key:' + key, JSON.stringify(rec));
    return json({ status: 'invalid', message: 'Subscription expired — renew to restore Pro', success: false, expires: rec.expires }, 200, headers);
  }
  // Bind site on activate
  if (path.endsWith('activate') && site) {
    const acts = Array.isArray(rec.activations) ? rec.activations : [];
    if (!acts.includes(site) && acts.length >= (rec.sites || 1)) {
      return json({ status: 'invalid', message: 'Site limit reached for this plan', success: false, expires: rec.expires }, 200, headers);
    }
    if (!acts.includes(site)) {
      acts.push(site);
      rec.activations = acts;
      await env.LICENSE_KV.put('key:' + key, JSON.stringify(rec));
    }
  }
  return json({
    status: 'valid',
    success: true,
    message: 'License active',
    expires: rec.expires || '',
    plan: rec.plan,
    sites: rec.sites,
  }, 200, headers);
}

async function generateKey() {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return 'AISO-' + hex.slice(0, 8) + '-' + hex.slice(8, 16) + '-' + hex.slice(16, 24);
}
