// Fills follower counts and the latest LinkedIn posts and videos from updates.json
(() => {
  const me = document.currentScript.src;
  fetch(new URL('updates.json', me), { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject()).then(d => {
    const n = v => Number(v).toLocaleString('en-US');
    const day = s => new Date(s + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    document.querySelectorAll('[data-live="li"]').forEach(e => e.lastChild.textContent = n(Math.floor(d.linkedinFollowers / 1000) * 1000) + '+ followers');
    const subs = document.querySelector('#ytSubs');
    if (subs && !subs.dataset.live) subs.textContent = n(d.youtubeSubscribers) + ' subscribers';
    const box = document.querySelector('#updates');
    if (!box) return;
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
    const safe = u => /^https:\/\/(www\.linkedin\.com|www\.youtube\.com)\//.test(u);
    const list = (title, items, label) => {
      const items2 = items.filter(i => safe(i.url));
      if (!items2.length) return;
      box.append(el('h3', 'up-h', title));
      const g = el('div', 'grid g3');
      items2.forEach(i => {
        const a = el('a', 'card post'); a.href = i.url; a.target = '_blank'; a.rel = 'noopener';
        a.append(el('small', 'up-d', day(i.date)), el('h3', '', i.title));
        if (i.summary) a.append(el('p', '', i.summary));
        a.append(el('span', 'up-more', label));
        g.append(a);
      });
      box.append(g);
    };
    list('Latest on LinkedIn', d.posts, 'Read on LinkedIn →');
    list('Latest videos', d.videos, 'Watch on YouTube →');
    box.append(el('p', 'up-d', 'Updated ' + day(d.updated)));
  }).catch(() => {});
})();
