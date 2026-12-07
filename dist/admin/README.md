# Protected admin

1. Edit `website/js/config.js` → `admin.password` (strong password).
2. Optional Cloudflare Turnstile:
   - Create a widget: https://dash.cloudflare.com → Turnstile
   - Set `admin.turnstileSiteKey` to the **site key**
   - For **secret** verification, deploy `workers/admin-auth-worker.js` and set `admin.verifyEndpoint`
3. Open `/admin/login.html` then manage posts at `/admin/index.html`
4. Extra hardening: Cloudflare Access policy on path `/admin*`

Default password is `ChangeMe-AiSpeedo-Admin-2026` — change it before production.
