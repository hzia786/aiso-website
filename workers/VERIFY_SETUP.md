# Admin `/verify` setup (Cloudflare Worker)

Target URL: `https://aiso-website.booking-swaylimo.workers.dev/verify`

## Why login fails without this

The site posts password hash + Turnstile token to `/verify`.  
Your **static** site Worker/Pages app does **not** handle that path until you deploy the auth Worker (or add the route).

## Option A — Separate Worker (recommended)

1. Install Wrangler: `npm i -g wrangler` then `wrangler login`
2. From this folder (`website/workers`):

```bash
npx wrangler deploy
```

Uses `wrangler.toml` → worker name `aiso-admin-auth`.

3. Set secrets (never commit these):

```bash
npx wrangler secret put ADMIN_PASSWORD
# paste your admin password, Enter

npx wrangler secret put TURNSTILE_SECRET
# paste the Turnstile *secret* key (not the site key)
```

4. Note the Worker URL, e.g. `https://aiso-admin-auth.<account>.workers.dev`
5. In `js/config.js`:

```js
admin: {
  turnstileSiteKey: '0x4AAAAA...',  // SITE key only
  verifyEndpoint: 'https://aiso-admin-auth.<account>.workers.dev/verify',
  password: ''  // empty when Worker handles auth
}
```

6. Deploy the website with the updated `config.js`.

### Test

```bash
curl -X POST 'https://aiso-admin-auth.<account>.workers.dev/verify' \
  -H 'Content-Type: application/json' \
  -d '{"password_hash":"test","turnstile_token":""}'
```

Expect JSON like `{"ok":false,"message":"..."}` — not HTML 404.

## Option B — Same host as aiso-website.booking-swaylimo.workers.dev

If the marketing site **is** a Worker (not only Pages):

1. Merge `admin-auth-worker.js` logic into that Worker’s `fetch` handler:
   - If `pathname === '/verify'` → run auth logic
   - Else → serve static assets as today
2. Bind secrets `ADMIN_PASSWORD` and `TURNSTILE_SECRET` on **that** Worker
3. `verifyEndpoint`: `https://aiso-website.booking-swaylimo.workers.dev/verify`

## Turnstile keys

| Key | Where |
|-----|--------|
| **Site key** | `config.js` → `admin.turnstileSiteKey` (public) |
| **Secret key** | Worker secret only — **never** GitHub or config.js |

After any GitGuardian leak: **rotate** the secret in Cloudflare Turnstile, then `wrangler secret put TURNSTILE_SECRET` again.

## Cloudflare Access (optional extra lock)

Zero Trust → Access → Application → `aispeedo.com` path `/admin*` → allow your email only.

## Local fallback (dev only)

```js
admin: {
  password: 'your-temp-password',
  turnstileSiteKey: '',
  verifyEndpoint: ''
}
```

Do not use fallback on production.
