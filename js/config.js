/**
 * All-in-One Speed Optimizer — public site config (safe to commit).
 * NEVER put Turnstile SECRET keys here. GitGuardian will flag them.
 * Domain: https://aispeedo.com
 */
window.AISO_CONFIG = {
  siteUrl: 'https://aispeedo.com',
  githubPagesUrl: 'https://hzia786.github.io/aiso-website/',
  githubRepo: 'https://github.com/hzia786/aiso-website',
  authorName: 'Hassan Zia',
  authorUrl: 'https://seoxoom.com',
  supportEmail: 'support@aispeedo.com',

  freeDownloadUrl: 'https://github.com/hzia786/aiso-website/releases/latest',
  polarCheckoutUrl: 'https://buy.polar.sh/YOUR_CHECKOUT_LINK_ID',
  polarSuccessPath: 'download/success.html',
  proDownloadUrl: '',
  licenseApiUrl: '',

  /**
   * Blog admin (/admin/). Password is checked by the Worker (preferred)
   * or locally only for offline demos.
   *
   * verifyEndpoint MUST be a full URL ending with /verify, e.g.:
   *   https://aiso-website.booking-swaylimo.workers.dev/verify
   */
  admin: {
    sessionHours: 12,
    /** Cloudflare Turnstile SITE key only (public) */
    turnstileSiteKey: '0x4AAAAAAGiOEgAxC21SHLrX
',
    /** Full verify URL */
    verifyEndpoint: 'https://aiso-website.booking-swaylimo.workers.dev/verify',
    /**
     * Local-only fallback when Worker is unreachable.
     * Leave empty in production when Worker secrets are configured.
     */
    password: 'X15oO54mgTDiAler16Q40azI2026'
  }
};
