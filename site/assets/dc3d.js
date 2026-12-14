/* Interactive isometric data center with Uptime Tier I–IV topologies — Felix George (three.js r128) */
(function () {
  const host = document.getElementById('dc3d');
  if (!host || !window.THREE) return;
  const T = THREE;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  host.prepend(renderer.domElement);

  const scene = new T.Scene();
  const cam = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 200);
  cam.position.set(22, 18, 22);
  cam.lookAt(0.4, 0.4, -0.2);

  scene.add(new T.HemisphereLight(0xffffff, 0xcfd8e0, 0.85));
  const sun = new T.DirectionalLight(0xffffff, 0.75);
  sun.position.set(10, 22, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 60 });
  scene.add(sun);
  const root = new T.Group(); scene.add(root);

  const M = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75, metalness: 0.05 }, o));
  const mats = {
    floor: M(0xffffff), slab: M(0xe6ecf1), wall: M(0xdfe6ec), rack: M(0x16202e, { roughness: 0.55 }),
    rackDoor: M(0x1e2a3a, { roughness: 0.4, metalness: 0.2 }), white: M(0xf8fafc), steel: M(0xc5ced8, { metalness: 0.3, roughness: 0.5 }),
    teal: M(0x0f766e), mint: M(0x5eead4, { emissive: 0x5eead4, emissiveIntensity: 0.9 }), amberGlow: M(0xf59e0b, { emissive: 0xf59e0b, emissiveIntensity: 0.8 }),
    glass: new T.MeshStandardMaterial({ color: 0x9fe8de, transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false }),
    dark: M(0x253244), gen: M(0x3b4a5c), trayA: M(0x14b8a6, { roughness: 0.5, metalness: 0.3 }), trayB: M(0xf59e0b, { roughness: 0.5, metalness: 0.3 }),
    trayOff: M(0xcbd5e1, { roughness: 0.6 }), red: M(0xdc2626, { transparent: true, opacity: 0.85 })
  };
  const pickables = [];
  function box(w, h, d, mat, x, y, z, parent, cast = true) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
  }
  function edges(group, mat) {
    const list = []; group.traverse(o => { if (o.isMesh && !o.userData.noEdge) list.push(o); });
    list.forEach(o => { const e = new T.LineSegments(new T.EdgesGeometry(o.geometry, 30), mat); e.position.copy(o.position); e.rotation.copy(o.rotation); o.parent.add(e); });
  }
  function pickable(key, group) {
    group.userData.key = key; group.userData.baseY = group.position.y;
    group.userData.edgeMat = new T.LineBasicMaterial({ color: 0x0b1220, transparent: true, opacity: 0.22 });
    edges(group, group.userData.edgeMat); pickables.push(group); root.add(group); return group;
  }
  function slot(parent) { const s = new T.Group(); s.userData.slot = true; s.userData.on = 1; parent.add(s); return s; }

  // ---------- site ----------
  box(28, 0.5, 19, mats.slab, 0, -0.25, 0.4, root, false);
  box(10.2, 0.08, 9.4, mats.floor, -1.4, 0.04, -1.3, root, false);
  const grid = new T.GridHelper(9.6, 16, 0xc8d3dc, 0xdde4ea); grid.position.set(-1.4, 0.085, -1.3); grid.scale.set(1, 1, 9 / 9.6); root.add(grid);
  box(5.2, 0.08, 6.6, mats.floor, 6.3, 0.04, -2.7, root, false);
  [[-1.4, -6.0, 10.2, 0.14], [-1.4, 3.4, 10.2, 0.14], [6.3, -6.0, 5.2, 0.14], [6.3, 0.6, 5.2, 0.14]].forEach(([x, z, w, d]) => box(w, 0.5, d, mats.wall, x, 0.25, z, root));
  [[-6.5, -1.3, 0.14, 9.4], [3.7, -1.3, 0.14, 9.4], [8.9, -2.7, 0.14, 6.6]].forEach(([x, z, w, d]) => box(w, 0.5, d, mats.wall, x, 0.25, z, root));
  // Tier IV compartment wall between UPS room A and B (fire-rated)
  const comp = new T.Group(); root.add(comp);
  box(0.16, 1.6, 6.5, M(0xb91c1c, { transparent: true, opacity: 0.55 }), 6.15, 0.8, -2.7, comp, false);
  comp.userData.on = 0; comp.scale.y = 0.001;

  // ---------- racks ----------
  const ledMats = [0, 1, 2].map(() => M(0x5eead4, { emissive: 0x5eead4, emissiveIntensity: 1 }));
  const racks = new T.Group();
  const RW = 0.6, RH = 2.1, RD = 1.05, N = 8, x0 = -1.4 - (N - 1) * 0.62 / 2;
  [-1.05, 1.05].forEach((z, row) => {
    for (let i = 0; i < N; i++) {
      const x = x0 + i * 0.62;
      box(RW, RH, RD, mats.rack, x, RH / 2 + 0.08, z, racks);
      const front = z < 0 ? z - RD / 2 - 0.005 : z + RD / 2 + 0.005;
      box(RW - 0.08, RH - 0.14, 0.02, mats.rackDoor, x, RH / 2 + 0.08, front, racks, false).userData.noEdge = true;
      for (let k = 0; k < 6; k++) { const led = new T.Mesh(new T.BoxGeometry(0.05, 0.05, 0.02), ledMats[(i + k + row) % 3]); led.position.set(x - 0.18 + (k % 2) * 0.08, 0.45 + k * 0.27, front + (z < 0 ? -0.012 : 0.012)); led.userData.noEdge = true; racks.add(led); }
    }
  });
  box(N * 0.62, 0.04, 1.05, mats.glass, -1.4, RH + 0.1, 0, racks, false).userData.noEdge = true;
  [-1, 1].forEach(s => { box(0.04, RH, 1.05, mats.glass, -1.4 + s * (N * 0.62 / 2), RH / 2 + 0.08, 0, racks, false).userData.noEdge = true; });
  pickable('racks', racks);

  // ---------- power paths (overhead busway/trays) ----------
  const paths = new T.Group();
  const LEN = N * 0.62 + 0.6, TY = RH + 0.55;
  const trayA = box(LEN, 0.07, 0.36, mats.trayA, -1.4, TY, -1.05, paths);
  const runA = box(5.6, 0.07, 0.36, mats.trayA, 1.9 + 2.8, TY, -2.2, paths);  // to UPS room A
  const dropA = box(0.36, 0.07, 1.15, mats.trayA, 1.4, TY, -1.62, paths);
  const pathB = slot(paths);
  const trayB = box(LEN, 0.07, 0.36, mats.trayB, -1.4, TY + 0.02, 1.05, pathB);
  const runB = box(0.36, 0.07, 3.6, mats.trayB, 7.6, TY + 0.02, -0.9, pathB);
  const linkB = box(6.2, 0.07, 0.36, mats.trayB, 4.5, TY + 0.02, 0.9, pathB);
  pickable('paths', paths);
  const pulses = [];
  for (let i = 0; i < 8; i++) { const p = new T.Mesh(new T.SphereGeometry(0.075, 12, 12), i % 2 ? mats.amberGlow : mats.mint); p.userData = { b: i % 2 === 1, t: i / 8 }; root.add(p); pulses.push(p); }

  // ---------- CRAH (data hall back wall), 4 slots ----------
  const crah = new T.Group(); const crahSlots = [];
  [-5.0, -2.6, -0.2, 2.2].forEach(x => {
    const s = slot(crah);
    box(1.9, 2.2, 0.9, mats.white, x, 1.18, -5.3, s);
    box(1.5, 0.5, 0.02, mats.dark, x, 1.75, -4.84, s, false).userData.noEdge = true;
    box(0.5, 0.18, 0.02, mats.mint, x - 0.4, 0.95, -4.84, s, false).userData.noEdge = true;
    crahSlots.push(s);
  });
  pickable('crah', crah);

  // ---------- UPS room: 4 UPS + 4 battery slots, MSB A/B ----------
  const ups = new T.Group(); const upsSlots = [];
  [4.3, 5.2, 7.05, 7.95].forEach(x => {
    const s = slot(ups);
    box(0.8, 2.0, 0.9, mats.white, x, 1.08, -5.2, s);
    box(0.34, 0.2, 0.02, mats.mint, x, 1.65, -4.74, s, false).userData.noEdge = true;
    box(0.72, 1.8, 0.8, mats.dark, x, 0.98, -3.3, s);
    box(0.5, 0.08, 0.02, mats.amberGlow, x, 1.6, -2.89, s, false).userData.noEdge = true;
    upsSlots.push(s);
  });
  const msbA = slot(ups); box(1.5, 1.9, 0.6, M(0xe2e8f0), 4.75, 1.03, -0.5, msbA); box(1.1, 0.14, 0.02, mats.trayA, 4.75, 1.8, -0.19, msbA, false).userData.noEdge = true;
  const msbB = slot(ups); box(1.5, 1.9, 0.6, M(0xe2e8f0), 7.5, 1.03, -0.5, msbB); box(1.1, 0.14, 0.02, mats.trayB, 7.5, 1.8, -0.19, msbB, false).userData.noEdge = true;
  pickable('ups', ups);

  // ---------- generators, 4 slots ----------
  const gen = new T.Group(); const genSlots = [];
  [[6.3, 2.2], [6.3, 3.9], [6.3, 5.6], [2.7, 5.6]].forEach(([x, z]) => {
    const s = slot(gen);
    box(3.2, 1.3, 1.25, mats.gen, x, 0.73, z, s);
    box(3.0, 0.1, 1.05, M(0x4b5b6e), x, 1.43, z, s);
    const st = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.8, 12), mats.steel); st.position.set(x + 1.2, 1.85, z); st.castShadow = true; s.add(st);
    box(0.9, 0.42, 0.02, M(0xf59e0b), x - 0.8, 0.8, z + 0.64, s, false).userData.noEdge = true;
    genSlots.push(s);
  });
  pickable('gen', gen);

  // ---------- chillers, 4 slots ----------
  const chill = new T.Group(); const chillSlots = []; const fans = [];
  [-6.4, -4.3, -2.2, -0.1].forEach(x => {
    const s = slot(chill);
    box(1.95, 1.2, 1.4, M(0xeef2f6), x, 0.68, 5.6, s);
    [-0.45, 0.45].forEach(dx => {
      const ring = new T.Mesh(new T.CylinderGeometry(0.38, 0.38, 0.08, 24), mats.dark); ring.position.set(x + dx, 1.32, 5.6); s.add(ring);
      const bl = new T.Mesh(new T.BoxGeometry(0.66, 0.03, 0.11), mats.steel); bl.position.set(x + dx, 1.38, 5.6); bl.userData.noEdge = true; s.add(bl);
      const b2 = bl.clone(); b2.rotation.y = Math.PI / 2; s.add(b2); fans.push(bl, b2);
    });
    chillSlots.push(s);
  });
  pickable('chill', chill);

  // ---------- CCTV ----------
  const cctv = new T.Group(); const heads = [];
  [[-6.3, 3.2], [3.5, 3.2], [-6.3, -5.8], [8.7, 0.4]].forEach(([x, z], i) => {
    const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.6, 10), mats.steel); pole.position.set(x, 1.3, z); pole.castShadow = true; cctv.add(pole);
    const head = new T.Group(); head.position.set(x, 2.65, z);
    const body = new T.Mesh(new T.BoxGeometry(0.5, 0.2, 0.22), mats.white); body.position.x = 0.18; body.castShadow = true;
    const lens = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.04, 14), mats.teal); lens.rotation.z = Math.PI / 2; lens.position.x = 0.44; lens.userData.noEdge = true;
    head.add(body, lens); head.userData.phase = i * 1.7; head.userData.base = Math.atan2(z, x); cctv.add(head); heads.push(head);
  });
  pickable('cctv', cctv);

  // ---------- airflow ----------
  const PN = reduce ? 0 : 240;
  const pg = new T.BufferGeometry(), pos = new Float32Array(PN * 3), col = new Float32Array(PN * 3), st = [];
  const cold = new T.Color(0x14b8a6), hot = new T.Color(0xf97316);
  for (let i = 0; i < PN; i++) st.push({ t: Math.random(), hot: i % 5 < 2, x: x0 + Math.random() * (N - 1) * 0.62, side: Math.random() < 0.5 ? -1 : 1, sp: 0.12 + Math.random() * 0.1 });
  pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('color', new T.BufferAttribute(col, 3));
  root.add(new T.Points(pg, new T.PointsMaterial({ size: 0.11, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false })));
  function stepParticles(dt) {
    for (let i = 0; i < PN; i++) {
      const s = st[i]; s.t += dt * s.sp; if (s.t > 1) { s.t = 0; s.x = x0 + Math.random() * (N - 1) * 0.62; }
      let x = s.x, y, z, c;
      if (!s.hot) { y = 0.15 + s.t * 1.8; z = s.side * (2.5 - s.t * 0.85); c = cold; }
      else if (s.t < 0.5) { const u = s.t / 0.5; y = 0.4 + u * 1.9; z = s.side * 0.35 * (1 - u); c = hot; }
      else { const u = (s.t - 0.5) / 0.5; y = 2.35 + Math.sin(u * Math.PI) * 0.25; z = -u * 4.6; c = hot; }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true;
  }

  const marker = new T.Mesh(new T.RingGeometry(0.9, 1.05, 48), new T.MeshBasicMaterial({ color: 0x0f766e, transparent: true, opacity: 0, side: T.DoubleSide }));
  marker.rotation.x = -Math.PI / 2; marker.position.y = 0.1; root.add(marker);

  // ---------- tiers ----------
  // Capacity need N = 2 units of UPS, CRAH, chillers and generators in this model.
  const TIERS = {
    1: { name: 'Tier I', label: 'Basic Capacity', n: { ups: 2, crah: 2, chill: 2, gen: 2 }, red: 'N', paths: '1 path', b: 0, bActive: 0, comp: 0,
      sum: 'Dedicated space, a UPS, cooling and a generator, sized to the IT load with no spares (N) and one distribution path. Any failure or planned maintenance on power or cooling shuts the IT load down.',
      cm: 'No', ft: 'No', dt: '≈28.8 h' },
    2: { name: 'Tier II', label: 'Redundant Capacity', n: { ups: 3, crah: 3, chill: 3, gen: 3 }, red: 'N+1', paths: '1 path', b: 0, bActive: 0, comp: 0,
      sum: 'Adds a spare to every capacity component (N+1): one UPS module, CRAH, chiller or generator can fail or be serviced without losing capacity. Power and cooling still run on a single distribution path, so path work means a shutdown.',
      cm: 'Components only', ft: 'No', dt: '≈22 h' },
    3: { name: 'Tier III', label: 'Concurrently Maintainable', n: { ups: 3, crah: 3, chill: 3, gen: 3 }, red: 'N+1', paths: '2 paths · 1 active', b: 1, bActive: 0, comp: 0,
      sum: 'N+1 components plus a second, independent distribution path (A active, B alternate) to dual-corded IT. Any component or path can be isolated for planned maintenance without shutting down IT. A failure can still cause an outage until the load is switched.',
      cm: 'Yes', ft: 'No', dt: '≈1.6 h' },
    4: { name: 'Tier IV', label: 'Fault Tolerant', n: { ups: 4, crah: 4, chill: 4, gen: 4 }, red: '2N', paths: '2 paths · both active', b: 1, bActive: 1, comp: 1,
      sum: 'Two fully independent systems (2N), both active, each able to carry the whole load. Equipment is compartmentalized so a fire or fault on one side can’t reach the other, and continuous cooling holds temperature through a power transfer. A single failure does not affect IT.',
      cm: 'Yes', ft: 'Yes', dt: '≈26 min' }
  };
  const INFO = {
    racks: { k: 'WHITE SPACE', t: 'Server racks', d: {
      1: 'Each rack gets one power feed from a single path. Lose the path, or switch it off for maintenance, and the racks go down.',
      2: 'Still one feed per rack. The spare UPS and cooling units protect against a component failure, but not against a fault or maintenance on the path itself.',
      3: 'Dual-corded IT: every rack is fed from path A and path B. Either path can be switched off for maintenance while the other carries the load.',
      4: 'Dual-corded IT on two simultaneously active paths. If either path fails, the other already carries the load, so nothing goes down.' } },
    paths: { k: 'DISTRIBUTION', t: 'Power distribution paths', d: {
      1: 'One path (teal) from the UPS room to the racks. It is a single point of failure.',
      2: 'One path (teal). Redundant components feed into it, but the path itself has no backup.',
      3: 'Path A (teal) is active; path B (amber) is the alternate. During maintenance the load moves to B, so both paths must be able to carry the full load.',
      4: 'Paths A (teal) and B (amber) are both active and physically separated. Each can carry the full load alone.' } },
    ups: { k: 'POWER', t: 'UPS modules & batteries', d: {
      1: '2 UPS modules for a 2-module load (N), with no spare. A module failure or service work drops the load to bypass or off.',
      2: '3 modules (N+1). One module can fail or be serviced while the other two carry the load, all through one switchboard.',
      3: '3 modules (N+1) with switchboards A and B. Any UPS, battery string or board can be isolated for maintenance without an outage.',
      4: '4 modules as 2N: two per side, in two compartments separated by a fire-rated wall (red). Each side carries the full load alone.' } },
    crah: { k: 'COOLING', t: 'CRAH units', d: {
      1: '2 CRAH units for a 2-unit load (N). If one fails, the hall overheats; servicing one needs a planned shutdown.',
      2: '3 units (N+1). Any one can fail or be serviced without losing cooling capacity.',
      3: '3 units (N+1) on dual chilled-water piping, so any unit, pipe or valve can be isolated without stopping cooling.',
      4: '4 units (2N) on two separate cooling paths. Continuous cooling keeps air moving while power transfers from utility to generator.' } },
    chill: { k: 'HEAT REJECTION', t: 'Chillers', d: {
      1: '2 chillers (N) on one piping loop. Losing a chiller or the loop means losing cooling.',
      2: '3 chillers (N+1): spare capacity, but one shared piping loop.',
      3: '3 chillers (N+1) with two piping paths, so any chiller, pump or valve can be maintained while cooling continues.',
      4: '4 chillers (2N) on two isolated loops. A failure or leak on one side doesn’t interrupt cooling; thermal storage often covers chiller restart.' } },
    gen: { k: 'BACKUP POWER', t: 'Engine generators', d: {
      1: '2 generators (N). Uptime treats on-site generation as the primary power source, and every tier needs at least 12 hours of fuel on site.',
      2: '3 generators (N+1), so the site still has full capacity if one engine fails to start.',
      3: '3 generators (N+1), with fuel supply and switchgear arranged so any part can be maintained while the others run.',
      4: '4 generators (2N) feeding the two sides independently, with fault-tolerant fuel supply.' } },
    cctv: { k: 'SECURITY', t: 'CCTV & physical security', d: {
      1: 'Perimeter and internal cameras recording 24/7. Physical security isn’t part of the Tier topology rating, but every critical site needs it; in Qatar, MOI-SSD sets 120 days of retention.' } }
  };
  INFO.cctv.d[2] = INFO.cctv.d[3] = INFO.cctv.d[4] = INFO.cctv.d[1];

  const panel = document.getElementById('dcinfo');
  const legendBtns = [...document.querySelectorAll('[data-dc]')];
  const tierBtns = [...document.querySelectorAll('[data-tier]')];
  const tierBox = document.getElementById('tierbox');
  let tier = 3, selected = null, hovered = null;

  function setSlots(list, n) { list.forEach((s, i) => s.userData.on = i < n ? 1 : 0); }
  function applyTier(t) {
    tier = t; const d = TIERS[t];
    setSlots(upsSlots, d.n.ups); setSlots(crahSlots, d.n.crah); setSlots(chillSlots, d.n.chill); setSlots(genSlots, d.n.gen);
    pathB.userData.on = d.b; msbB.userData.on = d.b; comp.userData.on = d.comp;
    [trayB, runB, linkB].forEach(m => m.material = d.bActive ? mats.trayB : mats.trayOff);
    tierBtns.forEach(b => b.classList.toggle('on', +b.dataset.tier === t));
    const chip = document.getElementById('tierchip'); if (chip) chip.innerHTML = `<b>●</b> ${d.name} · ${d.label}`;
    if (tierBox) {
      tierBox.querySelector('.tn').textContent = `${d.name} — ${d.label}`;
      tierBox.querySelector('.ts').textContent = d.sum;
      tierBox.querySelector('.tm').innerHTML = [['Components', d.red], ['Power paths', d.paths], ['Concurrent maintenance', d.cm], ['Fault tolerant', d.ft], ['Downtime / yr*', d.dt]].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
      tierBox.classList.remove('flash'); void tierBox.offsetWidth; tierBox.classList.add('flash');
    }
    if (selected) select(selected.userData.key, true);
  }
  tierBtns.forEach(b => b.addEventListener('click', () => applyTier(+b.dataset.tier)));

  function visibleBox(g) {
    const b = new T.Box3();
    g.traverse(o => { if (o.isMesh) { let v = true, p = o; while (p && p !== root) { if (p.userData.slot && !p.userData.on) v = false; p = p.parent; } if (v) b.expandByObject(o); } });
    return b;
  }
  function select(key, keep) {
    selected = key ? pickables.find(p => p.userData.key === key) : null;
    pickables.forEach(p => { p.userData.edgeMat.color.set(p === selected ? 0x0f766e : 0x0b1220); p.userData.edgeMat.opacity = p === selected ? 0.95 : 0.22; });
    legendBtns.forEach(b => b.classList.toggle('on', b.dataset.dc === key));
    if (!selected) { panel.classList.remove('show'); marker.material.opacity = 0; return; }
    const b = visibleBox(selected), c = new T.Vector3(), s = new T.Vector3(); b.getCenter(c); b.getSize(s);
    marker.position.set(c.x, 0.1, c.z); marker.scale.setScalar(Math.max(0.8, Math.max(s.x, s.z) * 0.62)); marker.material.opacity = 0.9;
    const d = INFO[key];
    panel.querySelector('.k').textContent = d.k + ' · ' + TIERS[tier].name.toUpperCase();
    panel.querySelector('h3').textContent = d.t;
    panel.querySelector('p').textContent = d.d[tier];
    panel.classList.add('show');
  }
  panel.querySelector('.x').addEventListener('click', () => select(null));
  legendBtns.forEach(b => b.addEventListener('click', () => select(selected && selected.userData.key === b.dataset.dc ? null : b.dataset.dc)));

  // ---------- interaction ----------
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  let yaw = 0, drag = null, moved = 0, idle = 0;
  function shown(o) { while (o && o !== root) { if (o.userData.slot && !o.userData.on) return false; o = o.parent; } return true; }
  function hit(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    for (const h of ray.intersectObjects(pickables, true)) { if (!h.object.isMesh || !shown(h.object)) continue; let o = h.object; while (o && !o.userData.key) o = o.parent; if (o) return o; }
    return null;
  }
  const el = renderer.domElement;
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, yaw }; moved = 0; });
  addEventListener('pointerup', e => { if (drag && moved < 6 && e.target === el) { const g = hit(e); select(g ? (selected === g ? null : g.userData.key) : null); } drag = null; });
  el.addEventListener('pointermove', e => {
    if (drag) { const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); yaw = Math.max(-1.1, Math.min(1.1, drag.yaw + dx * 0.006)); idle = 0; }
    else if (e.pointerType === 'mouse') { const g = hit(e); hovered = g; el.style.cursor = g ? 'pointer' : 'grab'; }
  });
  el.addEventListener('pointerleave', () => { hovered = null; });

  function resize() {
    const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false);
    const a = w / h, halfH = Math.max(6.6, 11.6 / a);
    cam.left = -halfH * a; cam.right = halfH * a; cam.top = halfH; cam.bottom = -halfH; cam.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host); resize();
  let visible = true; new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(host);

  const allSlots = [...upsSlots, ...crahSlots, ...chillSlots, ...genSlots, pathB, msbA, msbB, comp];
  const clock = new T.Clock(); let t = 0, blink = 0;
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05); t += dt; idle += dt;
    if (!drag && idle > 2.5 && !reduce) yaw += (Math.sin(t * 0.18) * 0.35 - yaw) * 0.01;
    root.rotation.y += (yaw - root.rotation.y) * 0.12;
    allSlots.forEach(s => { const k = reduce ? 1 : 0.14; s.scale.y += ((s.userData.on ? 1 : 0.001) - s.scale.y) * k; s.visible = s.scale.y > 0.01; });
    pickables.forEach(p => { const tgt = p.userData.baseY + ((p === hovered || p === selected) ? 0.12 : 0); p.position.y += (tgt - p.position.y) * 0.15; });
    if (!reduce) {
      blink += dt; if (blink > 0.18) { blink = 0; ledMats[(Math.random() * 3) | 0].emissiveIntensity = Math.random() < 0.5 ? 0.2 : 1.1; }
      fans.forEach(f => f.rotation.y += dt * 6);
      heads.forEach(h => h.rotation.y = -h.userData.base + Math.PI + Math.sin(t * 0.6 + h.userData.phase) * 0.7);
      const bAct = TIERS[tier].bActive;
      pulses.forEach(p => {
        p.userData.t = (p.userData.t + dt * 0.22) % 1; const u = p.userData.t;
        if (p.userData.b) { p.visible = !!bAct; p.position.set(x0 - 0.3 + u * LEN, TY + 0.09, 1.05); }
        else { p.visible = true; p.position.set(x0 - 0.3 + u * LEN, TY + 0.07, -1.05); }
      });
      stepParticles(dt);
      marker.rotation.z += dt * 0.6;
    }
    renderer.render(scene, cam);
  }
  applyTier(3); stepParticles(0); frame();
})();
