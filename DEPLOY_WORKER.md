# Deploy marketing site + /verify (Cloudflare Worker)

## Config (`wrangler.toml`)

```toml
name = "aiso-website-booking-swaylimo"
main = "src/index.js"
compatibility_date = "2024-09-19"

[assets]
directory = "./dist"
binding = "ASSETS"
```

## Deploy

```bash
cd website

# Refresh dist from site files (after HTML/JS changes)
rsync -a --delete --exclude src --exclude dist --exclude workers --exclude node_modules --exclude wrangler.toml --exclude DEPLOY_WORKER.md ./ dist/

npx wrangler deploy

npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put TURNSTILE_SECRET
```

## Verify

```bash
curl -i -X POST 'https://aiso-website.booking-swaylimo.workers.dev/verify' \
  -H 'Content-Type: application/json' \
  -d '{"password_hash":"x","turnstile_token":""}'
```

Expect JSON. Then open `/admin/login.html`.
