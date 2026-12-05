/**
 * AISO site commerce config — edit these after Polar + GitHub Releases setup.
 */
window.AISO_CONFIG = {
  // Live sites
  siteUrl: 'https://aiso-website.booking-swaylimo.workers.dev',
  githubPagesUrl: 'https://hzia786.github.io/aiso-website/',
  githubRepo: 'https://github.com/hzia786/aiso-website',

  /**
   * Free plugin ZIP.
   * Prefer a GitHub Release asset URL after you upload the free plugin zip:
   *   https://github.com/hzia786/aiso-website/releases/download/v1.0.0/all-in-one-speed-optimizer-1.0.0-dev.zip
   * Until then, the Releases page is a safe fallback.
   */
  freeDownloadUrl: 'https://github.com/hzia786/aiso-website/releases/latest',

  /**
   * Polar Checkout Link (permanent URL from Polar dashboard).
   * Catalog → Checkout Links → create for "AISO Pro" → copy Link URL.
   * Example shape: https://buy.polar.sh/polar_cl_xxxxxxxx
   * Replace the placeholder before going live.
   */
  polarCheckoutUrl: 'https://buy.polar.sh/YOUR_CHECKOUT_LINK_ID',

  /** After Polar payment — success page on this site */
  polarSuccessPath: 'download/success.html',

  /** Optional: Pro zip public URL only if you host a gated copy elsewhere.
   * Prefer Polar file benefit or email delivery after purchase. */
  proDownloadUrl: '',

  /**
   * AISO License Server REST base (no trailing slash).
   * Example: https://your-sales-wp.com/wp-json/aiso-license/v1
   * Used by download/verify.html and documented for wp-config AISO_LICENSE_API.
   */
  licenseApiUrl: ''
};
