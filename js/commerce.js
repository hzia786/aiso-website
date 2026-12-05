/**
 * Wire Free → GitHub, Pro → Polar checkout from AISO_CONFIG.
 */
(function () {
  function apply() {
    var c = window.AISO_CONFIG;
    if (!c) return;
    document.querySelectorAll('#btn-free, [data-aiso="free"]').forEach(function (el) {
      if (c.freeDownloadUrl) {
        el.href = c.freeDownloadUrl;
        el.setAttribute('rel', 'noopener');
        el.setAttribute('target', '_blank');
      }
    });
    document.querySelectorAll('#btn-pro, [data-aiso="pro"]').forEach(function (el) {
      if (c.polarCheckoutUrl && c.polarCheckoutUrl.indexOf('YOUR_CHECKOUT') === -1) {
        el.href = c.polarCheckoutUrl;
        el.setAttribute('rel', 'noopener');
      } else {
        el.href = 'download/index.html';
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', apply);
  } else {
    apply();
  }
})();
