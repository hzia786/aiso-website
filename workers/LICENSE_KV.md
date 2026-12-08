# License keys on Cloudflare (no WordPress required)

## Flow

1. You generate a key at `/admin/licenses.html` (after admin login).
2. Worker `POST /license/issue` stores the key in **KV**.
3. WordPress plugin calls `POST /license/activate` and `/license/check` on your Worker.
4. On expiry, check returns invalid → Pro disabled until renewal.

## Setup

```bash
cd website
npx wrangler kv namespace create AISO_LICENSES
# copy the id into wrangler.toml [[kv_namespaces]] binding = "LICENSE_KV"

npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put TURNSTILE_SECRET

npx wrangler deploy
```

## Plugin config

In WordPress (wp-config.php or filter):

```php
define( 'AISO_LICENSE_API', 'https://aiso-website.booking-swaylimo.workers.dev' );
```

Or set the license API URL in plugin settings if exposed. The License Manager appends `/activate` and check paths.

## Polar

After payment, manually issue a key for the plan, or connect a Polar webhook later to call `/license/issue` automatically and email the key + Pro ZIP.
