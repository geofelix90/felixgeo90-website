/* Cookie consent: Google Consent Mode v2. Analytics stays off until the visitor accepts. */
(function () {
  var KEY = 'fg-consent';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function apply(v) { if (window.gtag) gtag('consent', 'update', { analytics_storage: v === 'yes' ? 'granted' : 'denied' }); }
  function banner() {
    if (document.getElementById('cc')) return;
    var root = document.querySelector('script[src*="consent.js"]').getAttribute('src').replace(/assets\/consent\.js.*$/, '');
    var d = document.createElement('div'); d.id = 'cc'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Cookie consent');
    d.innerHTML = '<p>This site uses Google cookies to see which pages and calculators are used, and to show the live YouTube subscriber count. No ads, no selling data. <a href="' + root + 'privacy/">Privacy</a></p><div><button class="btn ghost sm" data-v="no">Decline</button><button class="btn pri sm" data-v="yes">Accept</button></div>';
    d.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; set(b.dataset.v); apply(b.dataset.v); d.remove(); window.dispatchEvent(new Event('fg-consent')); });
    document.body.appendChild(d);
  }
  var c = get(); if (c) apply(c);
  window.fgCookieSettings = function () { try { localStorage.removeItem(KEY); } catch (e) {} banner(); };
  if (!c) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', banner); else banner(); }
})();
