/**
 * Admin session + password + optional Cloudflare Turnstile.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'aiso_admin_session_v1';

  function cfg() {
    return (global.AISO_CONFIG && global.AISO_CONFIG.admin) || {};
  }

  function sha256(str) {
    var data = new TextEncoder().encode(str);
    return crypto.subtle.digest('SHA-256', data).then(function (buf) {
      return Array.from(new Uint8Array(buf))
        .map(function (b) { return b.toString(16).padStart(2, '0'); })
        .join('');
    });
  }

  function sessionValid() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      var s = JSON.parse(raw);
      if (!s || !s.exp || !s.token) return false;
      if (Date.now() > s.exp) {
        sessionStorage.removeItem(STORAGE_KEY);
        return false;
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function requireAuth(loginUrl) {
    if (sessionValid()) return true;
    var next = encodeURIComponent(location.pathname + location.search);
    location.replace((loginUrl || 'login.html') + '?next=' + next);
    return false;
  }

  function logout() {
    sessionStorage.removeItem(STORAGE_KEY);
    location.href = 'login.html';
  }

  /**
   * @param {string} password
   * @param {string} turnstileToken
   * @returns {Promise<{ok:boolean,message:string}>}
   */
  function login(password, turnstileToken) {
    var c = cfg();
    var expected = String(c.password || '');
    if (!expected || expected === 'ChangeMe-AiSpeedo-Admin-2026') {
      // Still allow login but warn
    }
    if (!password) {
      return Promise.resolve({ ok: false, message: 'Enter the admin password.' });
    }
    if (c.turnstileSiteKey && !turnstileToken) {
      return Promise.resolve({ ok: false, message: 'Complete the CAPTCHA challenge.' });
    }

    var hours = Math.max(1, parseInt(c.sessionHours, 10) || 12);
    var runLocal = function () {
      if (password !== expected) {
        return { ok: false, message: 'Invalid password.' };
      }
      return sha256(password + '|aiso-admin|' + (c.turnstileSiteKey || '')).then(function (token) {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
          token: token,
          exp: Date.now() + hours * 3600 * 1000
        }));
        return { ok: true, message: 'Logged in.' };
      });
    };

    if (c.verifyEndpoint) {
      return sha256(password).then(function (passHash) {
        return fetch(c.verifyEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            password_hash: passHash,
            turnstile_token: turnstileToken || '',
            site: location.origin
          })
        }).then(function (r) { return r.json(); }).then(function (data) {
          if (!data || !data.ok) {
            return { ok: false, message: (data && data.message) || 'Verification failed.' };
          }
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
            token: data.token || passHash,
            exp: Date.now() + hours * 3600 * 1000
          }));
          return { ok: true, message: 'Logged in.' };
        }).catch(function () {
          return { ok: false, message: 'Could not reach verification endpoint.' };
        });
      });
    }

    return Promise.resolve(runLocal()).then(function (x) { return x; });
  }

  function mountTurnstile(containerId) {
    var c = cfg();
    var el = document.getElementById(containerId);
    if (!el || !c.turnstileSiteKey) return;
    el.innerHTML = '';
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    s.async = true;
    s.onload = function () {
      if (global.turnstile) {
        global.turnstile.render(el, {
          sitekey: c.turnstileSiteKey,
          theme: 'dark'
        });
      }
    };
    document.head.appendChild(s);
  }

  function getTurnstileToken() {
    var input = document.querySelector('[name="cf-turnstile-response"]');
    return input && input.value ? input.value : '';
  }

  global.AISOAdminAuth = {
    sessionValid: sessionValid,
    requireAuth: requireAuth,
    login: login,
    logout: logout,
    mountTurnstile: mountTurnstile,
    getTurnstileToken: getTurnstileToken
  };
})(typeof window !== 'undefined' ? window : globalThis);
