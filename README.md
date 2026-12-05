# AISO Marketing Website

Modern, SEO-oriented static site for **All-in-One Speed Optimizer**.

<p align="center">
  <img src="website/assets/brand/icon-256.png" width="128" alt="AISO"/>
</p>

# All-in-One Speed Optimizer

## Stack

| Layer | Technology |
|-------|------------|
| Markup | Semantic **HTML5** |
| Design | **CSS** (no framework lock-in) |
| Behaviour | **JavaScript** (articles, admin, nav) |

**Note:** C++ and server-side Java are not used for this marketing site. Browser sites are HTML/CSS/JS. Product licensing backends already use **PHP** (WordPress License Server). A Java microservice could be added later for a remote blog API if you outgrow localStorage.

## Pages

- `index.html` — product home (SoftwareApplication schema)
- `features.html` — Free / Pro feature map
- `pricing.html` — pricing + activation steps
- `blog/` — article index + reader (`Article` JSON-LD)
- `admin/` — create, edit, schedule, delete posts (**noindex**)

## Admin & scheduled posts

1. Open `/admin/index.html` in a browser.
2. Write semantic HTML in the body field (`<h2>`, `<p>`, `<ul>`, …).
3. Set **Publish at**:
   - **Now or past** → appears on the public blog immediately.
   - **Future** → status becomes **scheduled**; blog shows it only after that time.
4. **Draft** never appears publicly.

Posts are stored in **browser localStorage** for this demo (no server required). For production multi-author hosting, connect the same fields to your License Server / CMS API.

## SEO checklist included

- Unique titles & meta descriptions  
- Canonical hints  
- Open Graph basics on home  
- `robots.txt` (blocks `/admin/`)  
- `sitemap.xml`  
- Semantic landmarks (`header`, `main`, `article`, `footer`)  
- JSON-LD for product and articles  

## Deploy

Upload the `website/` folder to any static host (Netlify, Cloudflare Pages, GitHub Pages, nginx).

Replace `https://example.com` in canonicals / sitemap with your real domain.
