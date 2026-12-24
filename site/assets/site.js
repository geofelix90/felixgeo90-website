(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // scroll progress + active nav
  const bar = $('.progress');
  const secs = $$('section[id]'); const navLinks = $$('.links a');
  addEventListener('scroll', () => {
    const h = document.documentElement; if (bar) bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
    let cur = ''; secs.forEach(s => { if (s.getBoundingClientRect().top < 140) cur = s.id; });
    navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href').endsWith('#' + cur)));
  }, { passive: true });

  // mobile drawer
  const mb = $('.menu-btn'), dr = $('.drawer');
  if (mb && dr) { mb.addEventListener('click', () => { const o = dr.classList.toggle('open'); mb.setAttribute('aria-expanded', o); }); $$('a', dr).forEach(a => a.addEventListener('click', () => dr.classList.remove('open'))); }

  // reveal
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('.rv,.step').forEach((el, i) => { el.style.transitionDelay = ((el.dataset.d || 0) * 90) + 'ms'; io.observe(el); });

  // counters
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, suf = el.dataset.suf || '', t0 = performance.now(), dur = reduce ? 0 : 1600;
    (function tick(now) { const p = dur ? Math.min(1, (now - t0) / dur) : 1; const v = Math.round(end * (1 - Math.pow(1 - p, 4))); el.textContent = v.toLocaleString() + suf; if (p < 1) requestAnimationFrame(tick); })(t0);
  }), { threshold: 0.4 });
  $$('[data-count]').forEach(el => cio.observe(el));

  // rotating words
  const rot = $('.rot');
  if (rot) { const w = $$('span', rot); let i = 0; w[0].classList.add('on'); if (!reduce) setInterval(() => { w[i].classList.replace('on', 'out'); const o = w[i]; setTimeout(() => o.classList.remove('out'), 700); i = (i + 1) % w.length; w[i].classList.add('on'); }, 2600); }

  // card tilt + glow
  if (!reduce && matchMedia('(hover:hover)').matches) $$('.card').forEach(c => {
    if (!c.querySelector('.glow')) { const g = document.createElement('div'); g.className = 'glow'; c.prepend(g); }
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%'); c.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 6}deg) translateY(-4px)`; });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });

  // timeline fill
  const tl = $('.tl'), fill = $('.tl .fill');
  if (tl && fill) addEventListener('scroll', () => { const r = tl.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (innerHeight * 0.7 - r.top) / r.height)); fill.style.height = (p * (r.height - 16)) + 'px'; }, { passive: true });

  // GitHub repos (live)
  const gh = $('#gh-repos');
  if (gh) {
    const user = gh.dataset.user;
    const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const ago = d => { const s = (Date.now() - new Date(d)) / 1000; if (s < 3600) return Math.max(1, Math.round(s / 60)) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago'; return Math.round(s / 86400) + ' days ago'; };
    const nice = n => n.replace(/[-_]/g, ' ').replace(/\b\w/g, m => m.toUpperCase());
    const render = list => {
      gh.innerHTML = list.slice(0, 6).map((r, i) => `<a class="card repo rv in" href="${esc(r.html_url)}" target="_blank" rel="noopener"><div class="top"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 4h12a4 4 0 014 4v12H8a4 4 0 01-4-4z"/><path d="M8 4v16"/></svg>${esc(user)}/${esc(r.name)}</div><h3>${esc(nice(r.name))}</h3><p>${esc(r.description || 'Open-source engineering project.')}</p><div class="meta">${r.language ? `<span class="lang">${esc(r.language)}</span>` : ''}<span>★ ${r.stargazers_count || 0}</span><span>Updated ${ago(r.pushed_at)}</span></div></a>`).join('');
    };
    fetch(`https://api.github.com/users/${user}/repos?sort=pushed&per_page=12`).then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(list => { list = list.filter(r => !r.fork && !r.name.endsWith('toolkita')); if (!list.length) throw 0; render(list); })
      .catch(() => { gh.innerHTML = `<a class="card repo" href="https://github.com/${user}" target="_blank" rel="noopener"><div class="top">github.com/${user}</div><h3>See my repositories on GitHub</h3><p>Data centre engineering toolkit, critical infrastructure toolkit and more.</p><div class="meta"><span>Open GitHub →</span></div></a>`; });
  }

  // CTA network animation
  const cv = $('#net');
  if (cv && !reduce) {
    const x = cv.getContext('2d'); let W, H, P = [];
    const size = () => { const r = cv.getBoundingClientRect(); W = cv.width = r.width * devicePixelRatio; H = cv.height = r.height * devicePixelRatio; P = Array.from({ length: Math.round(r.width / 22) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35 * devicePixelRatio, vy: (Math.random() - .5) * .35 * devicePixelRatio })); };
    size(); addEventListener('resize', size);
    let on = false; new IntersectionObserver(e => on = e[0].isIntersecting).observe(cv);
    (function loop() {
      requestAnimationFrame(loop); if (!on) return; x.clearRect(0, 0, W, H); const L = 140 * devicePixelRatio;
      P.forEach(p => { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; });
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const d = Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y); if (d < L) { x.strokeStyle = `rgba(169,188,255,${(1 - d / L) * 0.35})`; x.lineWidth = devicePixelRatio; x.beginPath(); x.moveTo(P[i].x, P[i].y); x.lineTo(P[j].x, P[j].y); x.stroke(); } }
      x.fillStyle = 'rgba(169,188,255,.8)'; P.forEach(p => { x.beginPath(); x.arc(p.x, p.y, 1.8 * devicePixelRatio, 0, 7); x.fill(); });
    })();
  }

  // Live subscriber count: YouTube's own Subscribe button, only after cookies are accepted
  const ys = $('#ytSubs');
  const liveSubs = () => {
    let ok = false; try { ok = localStorage.getItem('fg-consent') === 'yes'; } catch (e) {}
    if (!ok || !ys || ys.dataset.live) return;
    ys.dataset.live = '1';
    const b = document.createElement('div'); b.className = 'g-ytsubscribe';
    b.dataset.channelid = ys.dataset.channel; b.dataset.layout = 'default'; b.dataset.count = 'default';
    ys.replaceChildren(b);
    const sc = document.createElement('script'); sc.src = 'https://apis.google.com/js/platform.js'; sc.async = true;
    sc.onerror = () => { ys.textContent = '232 subscribers'; };
    document.body.appendChild(sc);
  };
  liveSubs(); window.addEventListener('fg-consent', liveSubs);

  // YouTube: load the uploads playlist only when clicked (no YouTube cookies before that)
  const yp = $('#ytPlay');
  if (yp) yp.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/videoseries?list=UUJsxLS-s-shlASIOcDh8f4g&autoplay=1&rel=0';
    f.title = 'Latest videos from Felix George'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    yp.replaceChildren(f); yp.style.cursor = 'default';
    if (window.gtag) gtag('event', 'youtube_play');
  }, { once: true });
})();
