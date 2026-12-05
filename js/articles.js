/**
 * Article store — localStorage + optional data/articles.json seed.
 * Supports scheduled publish (publishAt ISO date in the future).
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'aiso_articles_v1';

  const SEED = [
    {
      id: 'cloudflare-page-cache-guide',
      title: 'How disk page cache and Cloudflare work together',
      excerpt: 'Learn why edge rules and origin HTML cache complement each other — and how AISO keeps them in sync.',
      category: 'Performance',
      author: 'AISO Team',
      publishAt: '2026-01-15T10:00:00.000Z',
      updatedAt: '2026-01-15T10:00:00.000Z',
      status: 'published',
      tags: ['cloudflare', 'caching', 'wordpress'],
      content: `<p>WordPress sites often struggle when origin and CDN caches drift out of sync. <strong>All-in-One Speed Optimizer (AISO)</strong> treats disk page cache and Cloudflare as coordinated layers.</p>
<h2>Origin disk cache</h2>
<p>Eligible HTML responses are stored on disk under your uploads cache directory. Logged-in users, carts, and admin requests are never cached.</p>
<h2>Cloudflare edge rules</h2>
<p>When connected with a valid API token, AISO can create a cache rule named <code>[DO NOT EDIT] AISO rules for your-host</code> that excludes sensitive cookies and paths while marking public pages eligible for edge cache.</p>
<h2>Invalidation</h2>
<p>Publishing a post purges matching local HTML. On Pro, the same event can purge Cloudflare automatically so visitors do not see stale content at the edge.</p>
<h2>Practical checklist</h2>
<ul>
<li>Enable disk page cache first and verify HTML is served for anonymous visits.</li>
<li>Connect Cloudflare, select your zone, then apply the AISO cache rule.</li>
<li>Test a content update and confirm both layers refresh.</li>
</ul>
<p>This layered approach improves TTFB without locking you to a single web server such as LiteSpeed.</p>`
    },
    {
      id: 'free-vs-pro-optimization',
      title: 'Free vs Pro: which AISO features belong on every site?',
      excerpt: 'A practical matrix for agencies: deploy Free everywhere, unlock automation where clients need it.',
      category: 'Product',
      author: 'AISO Team',
      publishAt: '2026-02-01T09:00:00.000Z',
      updatedAt: '2026-02-01T09:00:00.000Z',
      status: 'published',
      tags: ['pro', 'licensing', 'agencies'],
      content: `<p>Not every WordPress site needs delayed JavaScript or unused-CSS stripping on day one. AISO separates <em>always-on Free</em> capabilities from <em>Pro automation</em>.</p>
<h2>Ship Free by default</h2>
<p>Page cache, HTML/CSS/JS minify, defer, native lazy loading, font preconnect, diagnostics, and Safe Mode are available without a license. Agencies can standardize Free across client fleets.</p>
<h2>Unlock Pro when automation matters</h2>
<p>Pro adds delay JS, CSS aggregation, critical CSS path, remove unused CSS, marketing-parameter cache keys, viewport prefetch, preloading, database cleanup, and automatic Cloudflare purge.</p>
<h2>Licensing model</h2>
<p>One Pro license activates on one website via the AISO License Server. ThemeForest purchase codes and Stripe Checkout can both issue keys with PDF invoices.</p>`
    },
    {
      id: 'safe-mode-and-compatibility',
      title: 'Using Safe Mode when a theme conflicts with optimization',
      excerpt: 'A recovery path that keeps cache available while you isolate the problematic module.',
      category: 'Guides',
      author: 'AISO Team',
      publishAt: '2026-03-10T12:00:00.000Z',
      updatedAt: '2026-03-10T12:00:00.000Z',
      status: 'published',
      tags: ['compatibility', 'troubleshooting'],
      content: `<p>Aggressive front-end optimization can break builders or third-party scripts. AISO includes <strong>Safe Mode</strong> so you can disable optimization modules without uninstalling the plugin or losing purge tools.</p>
<h2>When to enable Safe Mode</h2>
<ul>
<li>Checkout or membership pages misbehave after enabling delay JS.</li>
<li>Critical CSS was applied with incomplete coverage.</li>
<li>A page builder preview looks wrong only with optimization on.</li>
</ul>
<h2>Recovery steps</h2>
<ol>
<li>Enable Safe Mode from the AISO settings screen.</li>
<li>Purge local page cache and, if used, Cloudflare.</li>
<li>Re-enable minify first, then defer, then Pro features one at a time.</li>
</ol>
<p>Modular design means a single subsystem can stay off without sacrificing disk cache for anonymous traffic.</p>`
    }
  ];

  function loadAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (e) { /* ignore */ }
    return SEED.slice();
  }

  function saveAll(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function slugify(title) {
    return String(title || 'article')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 80) || 'article';
  }

  function isPublic(article, now) {
    now = now || new Date();
    if (article.status === 'draft') return false;
    if (article.status === 'scheduled') {
      return article.publishAt && new Date(article.publishAt) <= now;
    }
    // published: respect future publishAt as scheduled
    if (article.publishAt && new Date(article.publishAt) > now) return false;
    return article.status === 'published' || article.status === 'scheduled';
  }

  function published(now) {
    now = now || new Date();
    return loadAll()
      .filter(function (a) { return isPublic(a, now); })
      .sort(function (a, b) {
        return new Date(b.publishAt) - new Date(a.publishAt);
      });
  }

  function getById(id) {
    return loadAll().find(function (a) { return a.id === id; }) || null;
  }

  function upsert(article) {
    const list = loadAll();
    const idx = list.findIndex(function (a) { return a.id === article.id; });
    article.updatedAt = new Date().toISOString();
    if (!article.publishAt) article.publishAt = article.updatedAt;
    // Auto status from publishAt
    if (article.status !== 'draft') {
      if (new Date(article.publishAt) > new Date()) {
        article.status = 'scheduled';
      } else {
        article.status = 'published';
      }
    }
    if (idx >= 0) list[idx] = article;
    else list.unshift(article);
    saveAll(list);
    return article;
  }

  function remove(id) {
    saveAll(loadAll().filter(function (a) { return a.id !== id; }));
  }

  function resetSeed() {
    saveAll(SEED.slice());
  }

  global.AISOArticles = {
    loadAll: loadAll,
    saveAll: saveAll,
    published: published,
    getById: getById,
    upsert: upsert,
    remove: remove,
    slugify: slugify,
    isPublic: isPublic,
    resetSeed: resetSeed,
    SEED: SEED
  };
})(typeof window !== 'undefined' ? window : globalThis);
