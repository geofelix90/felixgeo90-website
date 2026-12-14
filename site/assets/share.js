/* Shareable calculator state: inputs <-> URL, copy link, print to PDF */
(function () {
  const calc = document.querySelector('.calc');
  if (!calc) return;
  const fields = () => [...calc.querySelectorAll('input[id],select[id]')].filter(e => e.type !== 'range' || !calc.querySelector('#' + e.id.replace(/r$/, '')));
  const segs = () => [...calc.querySelectorAll('.seg[id]')];

  function apply() {
    const q = new URLSearchParams(location.search);
    if (![...q.keys()].length) return;
    segs().forEach(s => { const v = q.get(s.id); if (v == null) return; const b = s.querySelector(`button[data-v="${CSS.escape(v)}"]`); if (b) b.click(); });
    fields().forEach(e => { const v = q.get(e.id); if (v == null) return; if (e.type === 'checkbox') e.checked = v === '1'; else e.value = v; });
    if (window.__applyState) window.__applyState(q);
    fields().forEach(e => e.dispatchEvent(new Event(e.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })));
  }
  function state() {
    const q = new URLSearchParams();
    segs().forEach(s => { const b = s.querySelector('button.on'); if (b) q.set(s.id, b.dataset.v); });
    fields().forEach(e => { if (e.closest('[data-noshare]')) return; q.set(e.id, e.type === 'checkbox' ? (e.checked ? '1' : '0') : e.value); });
    if (window.__extraState) window.__extraState(q);
    return q;
  }
  let t;
  function sync() { clearTimeout(t); t = setTimeout(() => history.replaceState(null, '', location.pathname + '?' + state().toString()), 250); }
  calc.addEventListener('input', sync); calc.addEventListener('change', sync); calc.addEventListener('click', e => { if (e.target.closest('button')) sync(); });

  // share bar
  const out = calc.querySelector('.out .panel') || calc.querySelector('.panel:last-child');
  const bar = document.createElement('div'); bar.className = 'sharebar noprint';
  bar.innerHTML = '<button class="btn pri sm" data-a="pdf"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14"/></svg>Download PDF</button><button class="btn ghost sm" data-a="link"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/></svg><span>Copy link</span></button>' + (navigator.share ? '<button class="btn ghost sm" data-a="share">Share…</button>' : '');
  out.insertBefore(bar, out.children[2] || null);
  bar.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    const url = location.origin + location.pathname + '?' + state().toString();
    if (window.gtag) gtag('event', 'share_result', { method: b.dataset.a, tool: location.pathname });
    if (b.dataset.a === 'pdf') { document.getElementById('pdate').textContent = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); document.getElementById('purl').textContent = url.replace(/^https?:\/\//, ''); window.print(); }
    if (b.dataset.a === 'link') { try { await navigator.clipboard.writeText(url); } catch (_) { const i = document.createElement('input'); i.value = url; document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove(); } const s = b.querySelector('span'); s.textContent = 'Link copied ✓'; setTimeout(() => s.textContent = 'Copy link', 2200); }
    if (b.dataset.a === 'share') { try { await navigator.share({ title: document.title, url }); } catch (_) {} }
  });

  // print header
  const ph = document.createElement('div'); ph.className = 'printhead';
  ph.innerHTML = `<div><b>${document.querySelector('.tool-hero h1').textContent}</b><span>Prepared with felixgeo90.com · <span id="pdate"></span></span></div><div style="text-align:right"><b>Felix George</b><span>Technical Lead – Critical Infrastructure · RCDD · ATD · PMP</span><span id="purl"></span></div>`;
  document.body.prepend(ph);
  apply();
})();
