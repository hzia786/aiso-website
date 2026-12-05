# Downloads: GitHub (Free) + Polar (Pro)

Live sites:
- Cloudflare: https://aiso-website.booking-swaylimo.workers.dev
- GitHub Pages: https://hzia786.github.io/aiso-website/

## 1. Free plugin on GitHub Releases

1. Open https://github.com/hzia786/aiso-website/releases/new
2. Tag: `v1.0.0` (or latest)
3. Title: `AISO Free 1.0.0`
4. Upload **Free** ZIP only: `all-in-one-speed-optimizer-1.0.0-dev.zip`
   - Do **not** attach the Pro ZIP as a public release asset
5. Publish release

Optional direct asset URL in `js/config.js`:

```js
freeDownloadUrl: 'https://github.com/hzia786/aiso-website/releases/download/v1.0.0/all-in-one-speed-optimizer-1.0.0-dev.zip',
```

Default is `/releases/latest` which always opens the newest release page.

### Can Free live on Cloudflare?

Yes, but GitHub Releases is better for versioning. On Cloudflare Pages/Workers you could put the ZIP in `/downloads/free.zip` and set:

```js
freeDownloadUrl: 'https://aiso-website.booking-swaylimo.workers.dev/downloads/free.zip',
```

Never put the **Pro** ZIP in a public folder on Cloudflare or GitHub.

## 2. Pro via Polar

1. Create account at https://polar.sh and complete org setup.
2. **Catalog → Products** → create **AISO Pro** (one-time, e.g. $39).
3. Add benefits:
   - **File(s)**: upload Pro ZIP (+ Free ZIP if you want a bundle)
   - **License keys** (if Polar offers key benefits for your plan) *or* deliver keys via your AISO License Server + email
4. **Catalog → Checkout Links** → New link → select AISO Pro
5. Set **Success URL**:
   ```
   https://aiso-website.booking-swaylimo.workers.dev/download/success.html?checkout_id={CHECKOUT_ID}
   ```
6. Copy the Checkout Link URL (e.g. `https://buy.polar.sh/polar_cl_...`)
7. Paste into `js/config.js`:

```js
polarCheckoutUrl: 'https://buy.polar.sh/polar_cl_YOUR_REAL_ID',
```

8. Commit & push so Cloudflare Pages / Workers redeploys.

## 3. Flow summary

| Button | Destination |
|--------|-------------|
| Download Free | GitHub Releases (public ZIP) |
| Buy Pro | Polar Checkout Link |
| After pay | `/download/success.html` + Polar email with files |

## 4. License Server (optional with Polar)

Polar can email files. For **one-site activation** still use AISO License Server:
- Generate keys in License Server, or
- On Polar order webhook / manual fulfill, create a key and email it
- Customer activates under WP → Speed Optimizer → Settings
