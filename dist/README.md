# All-in-One Speed Optimizer

<p align="center">
  <img src="assets/brand/icon-256.png" width="128" alt="All-in-One Speed Optimizer"/>
</p>

**Website:** [https://aispeedo.com](https://aispeedo.com)  
**Author:** [Hassan Zia](https://seoxoom.com) · support@aispeedo.com

WordPress performance: page cache, Cloudflare, minify, Pro upgrades via **Polar** (not ThemeForest).

## Free plugin

Download releases or WordPress.org (when live).

## Pro + license

1. Customer pays on **Polar**.
2. Polar benefits deliver **Pro ZIP** + optional license key email.
3. Or License Server webhook creates a signed key and emails Pro attachment.
4. Keep Pro private: private GitHub release or Polar file benefit only — never public repo.

## Admin blog

- Login: `/admin/login.html`
- Turnstile **site** key in `js/config.js` only
- Turnstile **secret** + admin password = Cloudflare Worker secrets (never commit)
- Verify URL: `https://YOUR_WORKER.workers.dev/verify`

### Rotate leaked Turnstile secret

1. Cloudflare Dashboard → Turnstile → rotate/create new secret
2. `wrangler secret put TURNSTILE_SECRET`
3. Remove secret from any Git history / GitHub purge
4. Update site key in config if you created a new widget

## Cloudflare Access (recommended)

Zero Trust → Access → Application → Self-hosted → include path `/admin*` on aispeedo.com.

## Brand

![Banner](assets/brand/banner-1544x500.png)
