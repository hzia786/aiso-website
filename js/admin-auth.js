(function (global) {
  'use strict';
  var STORAGE_KEY = 'aiso_admin_session_v1';

  function cfg() {
    return (global.AISO_CONFIG && global.AISO_CONFIG.admin) || {};
  }

  function sha256(str) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function (buf) {
      return Array.from(new Uint8Array(buf)).map(function (b) {
        return b.toString(16).padStart(2, '0');
      }).join('');
    });
  }

  function normalizeEndpoint(url) {
    if (!url) return '';
    url = String(url).trim();
    if (!url) return '';
    if (url.indexOf('http') !== 0) url = 'https://' + url;
    url = url.replace(/\/$/, '');
    if (!/\/verify$/i.test(url)) url += '/verify';
    return url;
  }

  function sessionValid() {
    try {
      var s = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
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
    location.replace((loginUrl || 'login.html') + '?next=' + encodeURIComponent(location.pathname + location.search));
    return false;
  }

  function logout() {
    sessionStorage.removeItem(STORAGE_KEY);
    location.href = 'login.html';
  }

  function saveSession(token, hours) {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
      token: token,
      exp: Date.now() + Math.max(1, hours || 12) * 3600 * 1000
    }));
  }

  function getTurnstileToken() {
    var input = document.querySelector('[name="cf-turnstile-response"]');
    return input && input.value ? input.value : '';
  }

  function mountTurnstile(containerId) {
    var c = cfg();
    var el = document.getElementById(containerId);
    if (!el || !c.turnstileSiteKey) {
      if (el) el.innerHTML = '';
      return;
    }
    el.innerHTML = '';
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = function () {
      if (global.turnstile) {
        global.turnstile.render(el, { sitekey: c.turnstileSiteKey, theme: 'auto' });
      }
    };
    document.head.appendChild(s);
  }

  function login(password, turnstileToken) {
    var c = cfg();
    var hours = parseInt(c.sessionHours, 10) || 12;
    var endpoint = normalizeEndpoint(c.verifyEndpoint);

    if (!password) {
      return Promise.resolve({ ok: false, message: 'Enter the admin password.' });
    }
    if (c.turnstileSiteKey && !turnstileToken) {
      return Promise.resolve({ ok: false, message: 'Complete the CAPTCHA (Turnstile) challenge.' });
    }

    // Preferred: Worker verifies password + Turnstile secret server-side
    if (endpoint) {
      return sha256(password).then(function (passHash) {
        return fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            password_hash: passHash,
            turnstile_token: turnstileToken || '',
            site: location.origin
          })
        }).then(function (r) {
          return r.text().then(function (text) {
            var data;
            try { data = JSON.parse(text); } catch (e) {
              return {
                ok: false,
                message: 'Verify endpoint did not return JSON. Deploy admin-auth Worker at ' + endpoint + ' (HTTP ' + r.status + ').'
              };
            }
            if (!data.ok) {
              return { ok: false, message: data.message || 'Login failed (' + r.status + ').' };
            }
            saveSession(data.token || passHash, hours);
            return { ok: true, message: 'Logged in.' };
          });
        }).catch(function (err) {
          // Fallback local password if configured
          if (c.password && password === c.password) {
            return sha256(password).then(function (tok) {
              saveSession(tok, hours);
              return { ok: true, message: 'Logged in (local fallback; Worker unreachable).' };
            });
          }
          return {
            ok: false,
            message: 'Cannot reach ' + endpoint + '. Check Worker is deployed and CORS allows this site. ' + (err && err.message ? err.message : '')
          };
        });
      });
    }

    // Local-only mode
    if (!c.password) {
      return Promise.resolve({
        ok: false,
        message: 'Set admin.verifyEndpoint (Worker) or admin.password in config.js.'
      });
    }
    if (password !== c.password) {
      return Promise.resolve({ ok: false, message: 'Invalid password.' });
    }
    return sha256(password).then(function (tok) {
      saveSession(tok, hours);
      return { ok: true, message: 'Logged in.' };
    });
  }

  global.AISOAdminAuth = {
    sessionValid: sessionValid,
    requireAuth: requireAuth,
    login: login,
    logout: logout,
    mountTurnstile: mountTurnstile,
    getTurnstileToken: getTurnstileToken,
    normalizeEndpoint: normalizeEndpoint
  };
})(typeof window !== 'undefined' ? window : globalThis);
