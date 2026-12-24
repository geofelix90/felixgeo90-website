/* Tool animations: number tweening, change pulses and a live, data-driven scene per calculator. */
(function () {
  const calc = document.querySelector('.calc'); if (!calc) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const slug = (location.pathname.match(/tools\/([^/]+)/) || [])[1];
  const $ = s => document.querySelector(s);
  const num = el => { if (!el) return 0; const m = el.textContent.replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? +m[0] : 0; };

  // ---------- 1. number tweening + pulse on every KPI ----------
  const tw = new WeakMap(), prev = new WeakMap();
  function fmtLike(sample, v) {
    const dec = (sample.match(/\d\.(\d+)/) || [, ''])[1].length, comma = /\d,\d{3}/.test(sample) || Math.abs(v) >= 1000;
    return comma ? v.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec);
  }
  function write(el, st, text) { st.written = text; el.textContent = text; }
  function animateNumber(el, from, toText) {
    const st = { busy: true, cur: from }; tw.set(el, st);
    const m = toText.match(/-?\d[\d,]*\.?\d*/);
    if (!m || reduce) { write(el, st, toText); st.busy = false; return; }
    const to = +m[0].replace(/,/g, ''), pre = toText.slice(0, m.index), post = toText.slice(m.index + m[0].length), t0 = performance.now(), D = 520;
    (function step(now) {
      if (tw.get(el) !== st) return;
      const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3); st.cur = from + (to - from) * e;
      write(el, st, p < 1 ? pre + fmtLike(m[0], st.cur) + post : toText);
      if (p < 1) requestAnimationFrame(step); else st.busy = false;
    })(t0);
  }
  [...calc.querySelectorAll('.kpi>div>b')].forEach(b => {
    prev.set(b, num(b));
    new MutationObserver(() => {
      const st = tw.get(b), txt = b.textContent;
      if (st && txt === st.written) return;            // our own frame
      const to = num(b), from = st && st.busy ? st.cur : prev.get(b);
      prev.set(b, to);
      if (from === to) { if (st) st.written = txt; return; }
      const card = b.parentElement; card.classList.remove('bump'); void card.offsetWidth; card.classList.add('bump');
      if (!/×/.test(txt) && (txt.match(/\d[\d,]*\.?\d*/g) || []).length === 1) animateNumber(b, from, txt);
      else { const s2 = { busy: false, written: txt }; tw.set(b, s2); }
    }).observe(b, { childList: true, characterData: true, subtree: true });
  });

  // ---------- 2. entrance ----------
  calc.querySelectorAll('.panel').forEach((p, i) => { p.classList.add('enter'); p.style.animationDelay = (i * 90) + 'ms'; });

  // ---------- 3. scenes ----------
  const out = calc.querySelector('.out .panel'); if (!out) return;
  const sc = document.createElement('div'); sc.className = 'scene'; sc.setAttribute('aria-hidden', 'true');
  const anchor = out.querySelector('.kpi') || out.children[2];
  const S = {
    'cctv-storage': `<svg viewBox="0 0 520 120"><g class="cams">${[20, 50, 80].map((y, i) => `<g transform="translate(20 ${y - 8})"><rect width="34" height="16" rx="4" fill="#e2e8f0"/><circle cx="34" cy="8" r="6" fill="#0b1220"/><circle class="rec" cx="8" cy="8" r="2.5" fill="#ef4444" style="animation-delay:${i * .3}s"/></g>`).join('')}</g>
      ${[20, 50, 80].map(y => `<path class="flow" d="M64 ${y} C 200 ${y}, 260 60, 360 60" fill="none" stroke="#14b8a6" stroke-width="3" stroke-linecap="round"/>`).join('')}
      <g id="nvrs"></g><text x="360" y="112" font-size="12" fill="#5f6b7a" font-family="JetBrains Mono">120 days · 24/7</text></svg>`,
    'pue': `<svg viewBox="0 0 520 120"><rect x="10" y="40" width="70" height="40" rx="8" fill="#0b1220"/><text x="45" y="65" text-anchor="middle" font-size="12" fill="#5eead4" font-family="JetBrains Mono">GRID</text>
      <path id="pIt" class="flow" d="M80 60 C 200 60, 220 35, 330 35" fill="none" stroke="#0f766e" stroke-linecap="round"/><path id="pOv" class="flow amber" d="M80 60 C 200 60, 220 90, 330 90" fill="none" stroke="#f59e0b" stroke-linecap="round"/>
      <rect x="330" y="18" width="80" height="34" rx="8" fill="#ccfbf1"/><text x="370" y="40" text-anchor="middle" font-size="12" fill="#0f766e" font-weight="700" font-family="Inter">IT load</text>
      <rect x="330" y="73" width="80" height="34" rx="8" fill="#fef3c7"/><text x="370" y="95" text-anchor="middle" font-size="12" fill="#92400e" font-weight="700" font-family="Inter">Overhead</text>
      <g class="fan" transform="translate(460 90)"><circle r="16" fill="#fff" stroke="#e2e8f0"/><g class="spin"><path d="M0 0 L0 -12 A12 12 0 0 1 8 -9Z M0 0 L11 5 A12 12 0 0 1 4 11Z M0 0 L-11 6 A12 12 0 0 1 -12 -3Z" fill="#f59e0b"/></g></g>
      <g transform="translate(460 35)"><rect x="-14" y="-14" width="28" height="28" rx="5" fill="#0b1220"/><rect class="blink" x="-8" y="-6" width="5" height="4" fill="#5eead4"/><rect class="blink d2" x="0" y="-6" width="5" height="4" fill="#5eead4"/><rect class="blink d3" x="-8" y="2" width="5" height="4" fill="#5eead4"/></g></svg>`,
    'ups-runtime': `<svg viewBox="0 0 520 120"><text x="14" y="30" font-size="11" fill="#5f6b7a" font-family="JetBrains Mono">UTILITY</text><path class="flow" d="M14 45 H170" fill="none" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
      <rect x="170" y="22" width="90" height="48" rx="8" fill="#0b1220"/><text x="215" y="51" text-anchor="middle" font-size="13" fill="#5eead4" font-weight="700" font-family="Inter">UPS</text>
      <path id="uOut" class="flow" d="M260 45 H420" fill="none" stroke="#0f766e" stroke-width="5" stroke-linecap="round"/><rect x="420" y="25" width="70" height="40" rx="6" fill="#ccfbf1"/><text x="455" y="50" text-anchor="middle" font-size="12" fill="#0f766e" font-weight="700" font-family="Inter">LOAD</text>
      <path class="flow amber" d="M215 70 V86" fill="none" stroke="#f59e0b" stroke-width="4"/><rect x="170" y="86" width="90" height="26" rx="5" fill="none" stroke="#0b1220" stroke-width="2.5"/><rect x="260" y="94" width="5" height="10" rx="1" fill="#0b1220"/><rect id="uLvl" x="174" y="90" width="82" height="18" rx="3" fill="#14b8a6"/>
      <text id="uTxt" x="290" y="104" font-size="12" fill="#3f4a5a" font-family="JetBrains Mono"></text></svg>`,
    'rack-heat-load': `<svg viewBox="0 0 520 120"><rect x="215" y="14" width="90" height="96" rx="6" fill="#101722"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="225" y="${22 + i * 14}" width="70" height="9" rx="2" fill="#1e2a3a"/><rect class="blink${i % 3 ? ' d' + (i % 3 + 1) : ''}" x="285" y="${25 + i * 14}" width="5" height="3" fill="#5eead4"/>`).join('')}
      ${[30, 60, 90].map(y => `<path class="air cold" d="M30 ${y} H205" fill="none" stroke="#22d3ee" stroke-width="3" stroke-linecap="round"/>`).join('')}${[30, 60, 90].map(y => `<path class="air hot" d="M315 ${y} H490" fill="none" stroke="#fb923c" stroke-width="3" stroke-linecap="round"/>`).join('')}
      <text x="30" y="16" font-size="11" fill="#0e7490" font-family="JetBrains Mono">COLD AIR IN</text><text x="400" y="16" font-size="11" fill="#c2410c" font-family="JetBrains Mono">HOT AIR OUT</text><text id="hTxt" x="260" y="118" text-anchor="middle" font-size="11" fill="#5f6b7a" font-family="JetBrains Mono"></text></svg>`,
    'generator-sizing': `<svg viewBox="0 0 520 120"><g id="gens"></g><path id="gOut" class="flow" d="M30 108 H490" fill="none" stroke="#0f766e" stroke-width="4" stroke-linecap="round"/></svg>`,
    'cable-tray-fill': '',
    'tier-checklist': `<svg viewBox="0 0 520 130"><circle cx="70" cy="65" r="48" fill="none" stroke="#e5e9ee" stroke-width="12"/><circle id="tRing" cx="70" cy="65" r="48" fill="none" stroke="#0f766e" stroke-width="12" stroke-linecap="round" stroke-dasharray="301.6" stroke-dashoffset="301.6" transform="rotate(-90 70 65)" style="transition:stroke-dashoffset .9s cubic-bezier(.2,.8,.2,1),stroke .4s"/><text id="tNum" x="70" y="73" text-anchor="middle" font-size="26" font-weight="700" fill="#0b1220" font-family="Space Grotesk">III</text>
      ${['I', 'II', 'III', 'IV'].map((n, i) => `<g transform="translate(${160 + i * 88} 40)"><rect class="tstep" data-i="${i + 1}" width="76" height="50" rx="10" fill="#eef2f5"/><text x="38" y="31" text-anchor="middle" font-size="16" font-weight="700" font-family="Space Grotesk" fill="#5f6b7a">Tier ${n}</text></g>`).join('')}</svg>`
  };
  if (S[slug] === undefined) return;
  if (S[slug]) { sc.innerHTML = S[slug]; out.insertBefore(sc, anchor); }

  const speed = (el, sec) => { if (el) el.style.setProperty('--spd', Math.max(0.25, sec).toFixed(2) + 's'); };
  function update() {
    if (slug === 'cctv-storage') {
      const bw = num($('#kBw')), units = Math.max(1, Math.min(4, num($('#kUnits'))));
      sc.querySelectorAll('.flow').forEach(f => speed(f, 3.2 - Math.min(2.8, bw / 300)));
      $('#nvrs').innerHTML = Array.from({ length: units }, (_, i) => `<g transform="translate(${360 + i * 38} ${30 - (units > 2 ? 0 : 0)})"><rect width="32" height="60" rx="4" fill="#0b1220"/>${[0, 1, 2, 3].map(k => `<rect class="blink${k % 3 ? ' d' + (k % 3 + 1) : ''}" x="7" y="${8 + k * 12}" width="18" height="6" rx="1" fill="#14b8a6"/>`).join('')}</g>`).join('') + (num($('#kUnits')) > 4 ? `<text x="${360 + 4 * 38 + 4}" y="64" font-size="13" font-family="JetBrains Mono" fill="#5f6b7a">+${num($('#kUnits')) - 4}</text>` : '');
    }
    if (slug === 'pue') {
      const p = Math.max(1, num($('#pue'))), it = 1 / p, ov = 1 - it;
      $('#pIt').setAttribute('stroke-width', (4 + it * 22).toFixed(1)); $('#pOv').setAttribute('stroke-width', (2 + ov * 22).toFixed(1));
      speed($('#pIt'), 1.4); speed($('#pOv'), 1.4); sc.querySelector('.spin').style.setProperty('--spd', Math.max(0.3, 2.2 - ov * 3) + 's');
    }
    if (slug === 'ups-runtime') {
      const rt = num($('#rt')) * (/h/.test($('#rt').textContent) ? 60 : 1), lp = num($('#lp')), lvl = Math.max(0.06, Math.min(1, rt / 60));
      $('#uLvl').setAttribute('width', (82 * lvl).toFixed(1)); $('#uLvl').setAttribute('fill', lvl < 0.25 ? '#ef4444' : lvl < 0.5 ? '#f59e0b' : '#14b8a6');
      $('#uOut').setAttribute('stroke-width', (2 + Math.min(100, lp) / 12).toFixed(1)); speed($('#uOut'), 2.4 - Math.min(2, lp / 60));
      $('#uTxt').textContent = $('#rt').textContent + ' on battery';
    }
    if (slug === 'rack-heat-load') {
      const cfm = num($('#kcfm')); sc.querySelectorAll('.air').forEach(a => speed(a, 2.6 - Math.min(2.2, cfm / 20000)));
      $('#hTxt').textContent = $('#kkw').textContent + ' → ' + num($('#ktr')) + ' TR';
    }
    if (slug === 'generator-sizing') {
      const n = Math.max(1, Math.min(6, parseInt($('#kgens').textContent) || 1)), load = num($('#kload'));
      const w = Math.min(70, 440 / n - 8);
      $('#gens').innerHTML = Array.from({ length: n }, (_, i) => { const x = 30 + i * (w + 8); return `<g transform="translate(${x} 22)"><rect width="${w}" height="56" rx="6" fill="#435365"/><rect x="4" y="8" width="${w * 0.45}" height="40" rx="3" fill="#3a4858"/><g transform="translate(${w * 0.72} 28)"><circle r="12" fill="#1f2937"/><g class="spin"><rect x="-1.5" y="-11" width="3" height="22" fill="#9ca3af"/><rect x="-11" y="-1.5" width="22" height="3" fill="#9ca3af"/></g></g><rect x="${w - 12}" y="-10" width="6" height="12" fill="#c5ced8"/>${[0, 1, 2].map(k => `<circle class="puff" cx="${w - 9}" cy="-12" r="4" fill="#cbd5e1" style="animation-delay:${k * .5 + i * .2}s"/>`).join('')}<line x1="${w / 2}" y1="56" x2="${w / 2}" y2="86" stroke="#0f766e" stroke-width="3"/></g>`; }).join('');
      sc.querySelectorAll('.spin').forEach(s => s.style.setProperty('--spd', Math.max(0.25, 1.6 - load / 80) + 's'));
      speed($('#gOut'), 2.2 - Math.min(1.8, load / 60));
    }
    if (slug === 'tier-checklist') {
      const t = { 'I': 1, 'II': 2, 'III': 3, 'IV': 4 }[($('#ktier').textContent.match(/IV|III|II|I/) || [''])[0]] || 0;
      const ring = $('#tRing'); ring.style.strokeDashoffset = (301.6 * (1 - t / 4)).toFixed(1); ring.style.stroke = t >= 3 ? '#0f766e' : t === 2 ? '#f59e0b' : '#ef4444';
      $('#tNum').textContent = t ? ['', 'I', 'II', 'III', 'IV'][t] : '—';
      sc.querySelectorAll('.tstep').forEach(r => { const i = +r.dataset.i; r.setAttribute('fill', i <= t ? (i === t ? '#0f766e' : '#ccfbf1') : '#eef2f5'); r.nextElementSibling.setAttribute('fill', i === t ? '#fff' : i < t ? '#0f766e' : '#5f6b7a'); });
    }
  }
  const later = () => setTimeout(update, 30);
  calc.addEventListener('input', later); calc.addEventListener('change', later); calc.addEventListener('click', later);
  addEventListener('load', later); later();
})();
