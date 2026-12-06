/**
 * All-in-One Speed Optimizer — site config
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
   * Protected blog admin (/admin/)
   * Change password before production. Optional Cloudflare Turnstile keys.
   */
  admin: {
    password: 'X15oO54mgTDiAler16Q40azI2026',
    sessionHours: 12,
    turnstileSiteKey: '0x4AAAAAAGiOEgAxC21SHLrX',
    verifyEndpoint: '0x4AAAAAAGiOEsmC1CTkcPvxKrZK-YpV5tM'
  }
};
