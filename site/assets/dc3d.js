/* Interactive isometric data center, Uptime Tier I–IV — Felix George (three.js r128)
   Realistic pass: ACES tone mapping, PMREM studio environment, canvas-generated equipment textures,
   hover glow + tooltip, click for tier-specific detail. */
(function () {
  const host = document.getElementById('dc3d');
  if (!host || !window.THREE) return;
  const T = THREE;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = host.closest('.stage') || host.parentElement;

  // ---------- renderer ----------
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  host.prepend(renderer.domElement);

  const scene = new T.Scene();
  const cam = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 200);
  cam.position.set(22, 18, 22); cam.lookAt(0.4, 0.5, -0.2);

  // studio environment for reflections
  (function env() {
    const pm = new T.PMREMGenerator(renderer), es = new T.Scene();
    const room = new T.Mesh(new T.BoxGeometry(40, 20, 40), new T.MeshBasicMaterial({ color: 0xe9eef3, side: T.BackSide })); es.add(room);
    [[0, 9.5, 0, 18, 0.2, 18, 3.2], [-19.5, 4, 0, 0.2, 6, 14, 1.6], [19.5, 4, 0, 0.2, 6, 14, 1.2]].forEach(([x, y, z, w, h, d, k]) => {
      const p = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(k, k, k) })); p.position.set(x, y, z); es.add(p);
    });
    scene.environment = pm.fromScene(es, 0.04).texture; pm.dispose();
  })();

  scene.add(new T.HemisphereLight(0xffffff, 0x9aa8b6, 0.42));
  const sun = new T.DirectionalLight(0xfff6ea, 1.25);
  sun.position.set(9, 20, 12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 60 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  scene.add(sun);
  const fill = new T.DirectionalLight(0xdbe9ff, 0.35); fill.position.set(-12, 10, -6); scene.add(fill);
  const root = new T.Group(); scene.add(root);

  // ---------- canvas textures ----------
  const maxA = renderer.capabilities.getMaxAnisotropy();
  function tex(w, h, draw, rep) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = maxA;
    if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
  }
  const rackFront = tex(256, 768, (g, w, h) => {
    g.fillStyle = '#101722'; g.fillRect(0, 0, w, h);
    let y = 30; const rows = [2, 1, 1, 2, 1, 4, 1, 1, 2, 2, 1, 2, 1, 1, 2, 4];
    rows.forEach((u, i) => { const uh = u * 34; if (y + uh > h - 30) return; g.fillStyle = i % 5 === 3 ? '#232d3b' : '#1a2330'; g.fillRect(18, y, w - 36, uh - 4);
      g.fillStyle = '#0c1118'; for (let k = 0; k < (u > 1 ? 10 : 8); k++) g.fillRect(28 + k * 20, y + 6, 14, uh - 16);
      g.fillStyle = i % 3 ? '#38f2d0' : '#5eead4'; g.fillRect(w - 40, y + 8, 6, 6); g.fillStyle = i % 4 ? '#22c55e' : '#f59e0b'; g.fillRect(w - 30, y + 8, 6, 6); y += uh; });
    // perforated door overlay
    g.fillStyle = 'rgba(30,40,54,.55)'; for (let yy = 0; yy < h; yy += 9) for (let xx = (yy / 9) % 2 ? 4 : 0; xx < w; xx += 9) { g.beginPath(); g.arc(xx, yy, 2.2, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(15,22,32,.7)'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14); g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h);
    g.fillStyle = '#8a97a6'; g.fillRect(w - 28, h / 2 - 50, 8, 100);
  });
  const rackBack = tex(256, 768, (g, w, h) => {
    g.fillStyle = '#121a25'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#0b1018'; for (let yy = 6; yy < h; yy += 8) for (let xx = 6; xx < w; xx += 8) g.fillRect(xx, yy, 4, 4);
    g.fillStyle = '#c2410c'; g.fillRect(14, 40, 10, h - 80); g.fillStyle = '#1d4ed8'; g.fillRect(w - 24, 40, 10, h - 80); // PDU strips
  });
  const sidePanel = tex(256, 768, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#18212d'); gr.addColorStop(1, '#202b39'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20); });
  const crahFront = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#e8ecf0'; g.fillRect(0, 0, w, h); g.fillStyle = '#cfd6dd'; g.fillRect(0, h * 0.06, w, 4);
    g.fillStyle = '#aab6c2'; for (let y = 60; y < 300; y += 12) g.fillRect(40, y, w - 80, 5);
    g.fillStyle = '#0f172a'; g.fillRect(60, 340, 150, 90); g.fillStyle = '#5eead4'; g.font = 'bold 34px monospace'; g.fillText('21.5°', 74, 398); g.fillStyle = '#94a3b8'; g.font = '16px monospace'; g.fillText('SUPPLY', 76, 420);
    g.strokeStyle = '#cbd5e1'; g.lineWidth = 3; g.strokeRect(250, 330, 220, 140); g.beginPath(); g.moveTo(w / 2, 300); g.lineTo(w / 2, 320); g.stroke();
  });
  const upsFront = tex(256, 640, (g, w, h) => {
    g.fillStyle = '#e8ecf0'; g.fillRect(0, 0, w, h); g.fillStyle = '#0f172a'; g.fillRect(40, 70, w - 80, 110);
    g.strokeStyle = '#22c55e'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x < w - 100; x += 4) g.lineTo(50 + x, 140 - Math.sin(x / 14) * 22); g.stroke();
    g.fillStyle = '#5eead4'; g.font = 'bold 22px monospace'; g.fillText('ONLINE', 54, 100);
    g.fillStyle = '#b7c2cd'; for (let y = 230; y < h - 40; y += 14) g.fillRect(30, y, w - 60, 6);
    g.fillStyle = '#0f766e'; g.fillRect(w - 60, 30, 26, 10);
  });
  const battFront = tex(256, 640, (g, w, h) => {
    g.fillStyle = '#2a3646'; g.fillRect(0, 0, w, h); g.fillStyle = '#212c39'; for (let y = 40; y < h - 30; y += 120) g.fillRect(22, y, w - 44, 100);
    g.fillStyle = '#f59e0b'; g.fillRect(30, 18, 70, 12); g.fillStyle = '#0b1220'; g.font = 'bold 12px sans-serif'; g.fillText('DC', 50, 28);
    g.fillStyle = '#1a2330'; for (let y = 60; y < h - 40; y += 120) for (let x = 40; x < w - 40; x += 28) g.fillRect(x, y + 20, 18, 50);
  });
  const msbFront = tex(512, 640, (g, w, h) => {
    g.fillStyle = '#e8ecf0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c3cbd4'; g.lineWidth = 4;
    for (let i = 0; i < 3; i++) g.strokeRect(14 + i * (w - 28) / 3, 14, (w - 28) / 3 - 8, h - 28);
    g.fillStyle = '#334155'; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) g.fillRect(40 + c * 74, 80 + r * 86, 40, 54);
    g.fillStyle = '#ef4444'; g.fillRect(w / 2 - 20, 30, 40, 24);
  });
  const genSide = tex(1024, 384, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4b5b6e'); gr.addColorStop(1, '#3a4858'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,.28)'; for (let x = 40; x < 330; x += 22) g.fillRect(x, 50, 12, h - 100); for (let x = w - 330; x < w - 40; x += 22) g.fillRect(x, 50, 12, h - 100);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.strokeRect(380, 40, 260, h - 80); g.strokeRect(660, 40, 0, h - 80);
    g.fillStyle = '#f59e0b'; g.fillRect(420, 70, 120, 40); g.fillStyle = '#111'; g.font = 'bold 24px sans-serif'; g.fillText('DANGER', 428, 99);
    g.fillStyle = '#9aa7b6'; g.fillRect(600, h / 2 - 6, 30, 12);
  });
  const chillSide = tex(512, 256, (g, w, h) => { g.fillStyle = '#dfe5ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#8f9fae'; for (let x = 10; x < w - 10; x += 5) g.fillRect(x, 20, 2, h - 40); g.strokeStyle = '#d5dde5'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); });
  const fanGuard = tex(256, 256, (g, w, h) => { g.fillStyle = '#1f2937'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9ca3af'; g.lineWidth = 3; for (let r = 20; r < 128; r += 16) { g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } for (let a = 0; a < 8; a++) { g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a * Math.PI / 4) * 124, 128 + Math.sin(a * Math.PI / 4) * 124); g.stroke(); } });
  const floorTex = tex(256, 256, (g, w, h) => { g.fillStyle = '#2b3558'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5566a0'; g.lineWidth = 4; g.strokeRect(1, 1, w - 2, h - 2); g.fillStyle = 'rgba(0,0,0,.02)'; g.fillRect(8, 8, w - 16, h - 16); }, [16, 15]);
  const perfTex = tex(256, 256, (g, w, h) => { g.fillStyle = '#39466e'; g.fillRect(0, 0, w, h); g.fillStyle = '#0d1330'; for (let y = 14; y < h; y += 12) for (let x = 14; x < w; x += 12) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); } g.strokeStyle = '#cfd8e1'; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, h - 2); });
  const slabTex = tex(256, 256, (g, w, h) => { g.fillStyle = '#131a36'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,120,220,.35)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(150,170,255,${Math.random() * 0.08})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, [8, 6]);
  const cylTex = tex(128, 256, (g, w, h) => { g.fillStyle = '#b91c1c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, h * 0.45, w, 30); g.fillStyle = '#b91c1c'; g.font = 'bold 18px sans-serif'; g.fillText('FM-200', 18, h * 0.45 + 22); });

  // ---------- materials ----------
  const S = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0.1, envMapIntensity: 0.55 }, o));
  const M = {
    slab: S({ map: slabTex, roughness: 0.95 }), floor: S({ map: floorTex, roughness: 0.55 }), perf: S({ map: perfTex, roughness: 0.6 }),
    wall: S({ color: 0x26305a, roughness: 0.8, metalness: 0.2 }), glassWall: new T.MeshPhysicalMaterial({ color: 0xcfe9f1, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0, envMapIntensity: 1.2, depthWrite: false }),
    rack: S({ color: 0x18212d, roughness: 0.45, metalness: 0.35 }), rackFront: S({ map: rackFront, roughness: 0.5, metalness: 0.3 }), rackBack: S({ map: rackBack, roughness: 0.6, metalness: 0.3 }), rackSide: S({ map: sidePanel, roughness: 0.45, metalness: 0.35 }),
    white: S({ color: 0xe6ebef, roughness: 0.45, metalness: 0.15 }), crahFront: S({ map: crahFront, roughness: 0.45 }), upsFront: S({ map: upsFront, roughness: 0.4 }),
    batt: S({ color: 0x2a3646, roughness: 0.5, metalness: 0.3 }), battFront: S({ map: battFront, roughness: 0.5, metalness: 0.3 }),
    msb: S({ color: 0xd5dce3, roughness: 0.45, metalness: 0.2 }), msbFront: S({ map: msbFront, roughness: 0.45 }),
    gen: S({ color: 0x435365, roughness: 0.55, metalness: 0.35 }), genSide: S({ map: genSide, roughness: 0.55, metalness: 0.35 }), genTop: S({ color: 0x3a4858, roughness: 0.6, metalness: 0.3 }),
    chill: S({ color: 0xdfe5ea, roughness: 0.45, metalness: 0.2 }), chillSide: S({ map: chillSide, roughness: 0.5, metalness: 0.3 }), guard: S({ map: fanGuard, roughness: 0.5, metalness: 0.5 }),
    steel: S({ color: 0xc5ced8, metalness: 0.85, roughness: 0.3 }), blade: S({ color: 0x9aa5b1, metalness: 0.6, roughness: 0.35 }),
    trayA: S({ color: 0x14b8a6, metalness: 0.6, roughness: 0.35 }), trayB: S({ color: 0xf59e0b, metalness: 0.6, roughness: 0.35 }), trayOff: S({ color: 0xb6c2ce, metalness: 0.6, roughness: 0.4 }),
    contain: new T.MeshPhysicalMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0, envMapIntensity: 1.4, depthWrite: false }),
    cyl: S({ map: cylTex, roughness: 0.35, metalness: 0.4 }), red: S({ color: 0xb91c1c, roughness: 0.6, transparent: true, opacity: 0.65 }),
    mint: new T.MeshBasicMaterial({ color: 0x5eead4 }), amberGlow: new T.MeshBasicMaterial({ color: 0xfbbf24 }), camBody: S({ color: 0xf8fafc, roughness: 0.3, metalness: 0.2 }), lens: S({ color: 0x0b1220, roughness: 0.1, metalness: 0.8 })
  };
  const ledMats = [0, 1, 2].map(() => new T.MeshBasicMaterial({ color: 0x5eead4 }));

  // box with per-face materials: faces order +x,-x,+y,-y,+z,-z
  function box(w, h, d, mat, x, y, z, parent, opt = {}) {
    let m = mat;
    if (opt.front) { const b = opt.side || mat; m = [b, b, opt.top || mat, mat, b, b]; m[opt.front === '+z' ? 4 : opt.front === '-z' ? 5 : opt.front === '+x' ? 0 : 1] = opt.frontMat; if (opt.back) m[opt.front === '+z' ? 5 : opt.front === '-z' ? 4 : opt.front === '+x' ? 1 : 0] = opt.back; }
    const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z); mesh.castShadow = opt.cast !== false; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  }
  const pickables = [];
  function pickable(key, group) {
    group.userData.key = key; group.userData.baseY = group.position.y;
    // own material copies so hover glow only affects this group
    group.traverse(o => {
      if (!o.isMesh || o.userData.keepMat) return;
      o.material = Array.isArray(o.material) ? o.material.map(x => x.clone()) : o.material.clone();
    });
    const lm = new T.LineBasicMaterial({ color: 0x14b8a6, transparent: true, opacity: 0 });
    const outl = []; group.traverse(o => { if (o.isMesh && !o.userData.noEdge && o.geometry.type === 'BoxGeometry') outl.push(o); });
    outl.forEach(o => { const e = new T.LineSegments(new T.EdgesGeometry(o.geometry), lm); e.position.copy(o.position); e.rotation.copy(o.rotation); e.renderOrder = 2; o.parent.add(e); });
    group.userData.lineMat = lm; group.userData.glow = 0; pickables.push(group); root.add(group); return group;
  }
  function setGlow(g, k) {
    g.traverse(o => { if (!o.isMesh || o.userData.keepMat) return; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.emissive) { m.emissive.setRGB(0.06 * k, 0.45 * k, 0.4 * k); } }); });
    g.userData.lineMat.opacity = 0.95 * k;
  }
  function slot(parent) { const s = new T.Group(); s.userData.slot = true; s.userData.on = 1; parent.add(s); return s; }

  // ---------- site ----------
  box(20.6, 0.5, 15.6, M.slab, 0.6, -0.25, 0.1, root, { cast: false });
  { const e = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(20.62, 0.5, 15.62)), new T.LineBasicMaterial({ color: 0x38e8ff })); e.position.set(0.6, -0.25, 0.1); root.add(e); }
  { const r1 = new T.PointLight(0x38e8ff, 0.9, 16); r1.position.set(-9, 3, 6); scene.add(r1); const r2 = new T.PointLight(0xff5ca8, 0.8, 16); r2.position.set(10, 3, -7); scene.add(r2); }
  box(10.2, 0.16, 9.4, M.floor, -1.4, 0.08, -1.3, root, { cast: false });           // raised floor
  const RW = 0.6, RH = 2.0, RD = 1.1, N = 8, PITCH = 0.62, x0 = -1.4 - (N - 1) * PITCH / 2;
  [-2.05, 2.05].forEach(z => { for (let i = 0; i < N; i++) { const t = box(0.6, 0.012, 0.6, M.perf, x0 + i * PITCH, 0.166, z, root, { cast: false }); t.userData.noEdge = true; } }); // perforated tiles, cold aisles
  box(5.2, 0.12, 6.6, M.floor, 6.3, 0.06, -2.7, root, { cast: false });
  [[-1.4, -6.0, 10.2, 0.14], [6.3, -6.0, 5.2, 0.14]].forEach(([x, z, w, d]) => box(w, 2.6, d, M.wall, x, 1.3, z, root));                 // back walls (full height)
  [[-6.5, -1.3, 0.14, 9.4]].forEach(([x, z, w, d]) => box(w, 2.6, d, M.wall, x, 1.3, z, root));
  [[-1.4, 3.4, 10.2, 0.08], [6.3, 0.6, 5.2, 0.08]].forEach(([x, z, w, d]) => box(w, 1.1, d, M.glassWall, x, 0.55, z, root, { cast: false }));   // low glass front
  [[3.7, -1.3, 0.08, 9.4], [8.9, -2.7, 0.08, 6.6]].forEach(([x, z, w, d]) => box(w, 1.1, d, M.glassWall, x, 0.55, z, root, { cast: false }));
  const comp = new T.Group(); root.add(comp); box(0.16, 2.6, 6.5, M.red, 6.15, 1.3, -2.7, comp, { cast: false }); comp.userData.on = 0; comp.scale.y = 0.001;

  // ---------- racks ----------
  const racks = new T.Group();
  [-1.05, 1.05].forEach((z, row) => {
    for (let i = 0; i < N; i++) {
      const x = x0 + i * PITCH, out = z < 0 ? '-z' : '+z';
      box(RW, RH, RD, M.rack, x, RH / 2 + 0.16, z, racks, { front: out, frontMat: M.rackFront, back: M.rackBack, side: M.rackSide, top: M.rack });
      const fz = z < 0 ? z - RD / 2 - 0.012 : z + RD / 2 + 0.012;
      for (let k = 0; k < 4; k++) { const led = new T.Mesh(new T.PlaneGeometry(0.035, 0.035), ledMats[(i + k + row) % 3]); led.position.set(x + 0.2, 0.5 + k * 0.42, fz); if (z > 0) led.rotation.y = 0; else led.rotation.y = Math.PI; led.userData.noEdge = led.userData.keepMat = true; racks.add(led); }
    }
  });
  box(N * PITCH, 0.03, RD - 0.1, M.contain, -1.4, RH + 0.18, 0, racks, { cast: false }).userData.noEdge = true;
  [-1, 1].forEach(s => { box(0.03, RH, RD - 0.1, M.contain, -1.4 + s * (N * PITCH / 2), RH / 2 + 0.16, 0, racks, { cast: false }).userData.noEdge = true; });
  pickable('racks', racks);

  // ---------- fire suppression ----------
  const fire = new T.Group();
  [0, 1, 2].forEach(i => { const c = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 1.3, 20), M.cyl); c.position.set(-6.12, 0.81, -5.6 + i * 0.4); c.castShadow = true; fire.add(c); const v = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.14, 10), M.steel); v.position.set(-6.12, 1.53, -5.6 + i * 0.4); fire.add(v); });
  box(0.14, 0.5, 0.36, S({ color: 0xdc2626 }), -6.36, 1.5, -4.2, fire);
  pickable('fire', fire);

  // ---------- power paths ----------
  const paths = new T.Group();
  const LEN = N * PITCH + 0.6, TY = RH + 0.62;
  box(LEN, 0.08, 0.34, M.trayA, -1.4, TY, -1.05, paths);
  box(5.6, 0.08, 0.34, M.trayA, 4.7, TY, -2.2, paths);
  box(0.34, 0.08, 1.15, M.trayA, 1.4, TY, -1.62, paths);
  const pathB = slot(paths);
  const tB = [box(LEN, 0.08, 0.34, M.trayB, -1.4, TY + 0.02, 1.05, pathB), box(0.34, 0.08, 3.6, M.trayB, 7.6, TY + 0.02, -0.9, pathB), box(6.2, 0.08, 0.34, M.trayB, 4.5, TY + 0.02, 0.9, pathB)];
  pickable('paths', paths);
  const pulses = [];
  for (let i = 0; i < 8; i++) { const p = new T.Mesh(new T.SphereGeometry(0.075, 12, 12), i % 2 ? M.amberGlow : M.mint); p.userData = { b: i % 2 === 1, t: i / 8 }; root.add(p); pulses.push(p); }

  // ---------- CRAH ----------
  const crah = new T.Group(), crahSlots = [];
  [-4.4, -2.2, 0.0, 2.2].forEach(x => { const s = slot(crah); box(1.9, 2.2, 0.85, M.white, x, 1.26, -5.45, s, { front: '+z', frontMat: M.crahFront }); crahSlots.push(s); });
  pickable('crah', crah);

  // ---------- UPS, batteries, switchboards ----------
  const ups = new T.Group(), upsSlots = [], batt = new T.Group(), battSlots = [];
  [4.3, 5.2, 7.05, 7.95].forEach(x => {
    const s = slot(ups); box(0.8, 2.0, 0.85, M.white, x, 1.12, -5.4, s, { front: '+z', frontMat: M.upsFront }); upsSlots.push(s);
    const b = slot(batt); box(0.75, 1.85, 0.8, M.batt, x, 1.045, -3.4, b, { front: '+z', frontMat: M.battFront }); battSlots.push(b);
  });
  pickable('ups', ups); pickable('batt', batt);
  const msb = new T.Group();
  const msbA = slot(msb); box(1.5, 1.95, 0.6, M.msb, 4.75, 1.1, -0.55, msbA, { front: '+z', frontMat: M.msbFront }); box(1.3, 0.08, 0.02, M.trayA, 4.75, 1.95, -0.24, msbA, { cast: false }).userData.noEdge = true;
  const msbB = slot(msb); box(1.5, 1.95, 0.6, M.msb, 7.5, 1.1, -0.55, msbB, { front: '+z', frontMat: M.msbFront }); box(1.3, 0.08, 0.02, M.trayB, 7.5, 1.95, -0.24, msbB, { cast: false }).userData.noEdge = true;
  pickable('msb', msb);

  // ---------- generators ----------
  const gen = new T.Group(), genSlots = [];
  [[6.3, 2.2], [6.3, 3.9], [6.3, 5.6], [2.7, 5.6]].forEach(([x, z]) => {
    const s = slot(gen);
    box(3.2, 1.35, 1.25, M.gen, x, 0.78, z, s, { front: '+z', frontMat: M.genSide, back: M.genSide, top: M.genTop });
    box(3.0, 0.12, 1.05, M.genTop, x, 1.52, z, s);
    const st = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 0.9, 16), M.steel); st.position.set(x + 1.2, 2.0, z); st.castShadow = true; s.add(st);
    const tank = box(3.3, 0.18, 1.35, S({ color: 0x2b3644, roughness: 0.7 }), x, 0.09, z, s); tank.userData.noEdge = true;
    genSlots.push(s);
  });
  pickable('gen', gen);

  // ---------- chillers ----------
  const chill = new T.Group(), chillSlots = [], fans = [];
  [-6.4, -4.3, -2.2, -0.1].forEach(x => {
    const s = slot(chill);
    box(1.95, 1.25, 1.45, M.chill, x, 0.7, 5.6, s, { front: '+z', frontMat: M.chillSide, back: M.chillSide });
    [-0.46, 0.46].forEach(dx => {
      const ring = new T.Mesh(new T.CylinderGeometry(0.4, 0.4, 0.12, 32, 1, true), M.steel); ring.position.set(x + dx, 1.38, 5.6); s.add(ring);
      const g2 = new T.Mesh(new T.CircleGeometry(0.39, 32), M.guard); g2.rotation.x = -Math.PI / 2; g2.position.set(x + dx, 1.43, 5.6); g2.userData.noEdge = true; s.add(g2);
      const hub = new T.Group(); hub.position.set(x + dx, 1.4, 5.6); s.add(hub);
      for (let k = 0; k < 3; k++) { const bl = new T.Mesh(new T.BoxGeometry(0.34, 0.015, 0.1), M.blade); bl.position.x = 0.17; const arm = new T.Group(); arm.rotation.y = k * 2.094; arm.add(bl); bl.userData.noEdge = true; hub.add(arm); }
      fans.push(hub);
    });
    chillSlots.push(s);
  });
  pickable('chill', chill);

  // ---------- CCTV ----------
  const cctv = new T.Group(), heads = [];
  [[-6.3, 3.2], [3.5, 3.2], [8.7, 0.4], [-6.3, 5.9]].forEach(([x, z], i) => {
    const pole = new T.Mesh(new T.CylinderGeometry(0.045, 0.06, 2.6, 12), M.steel); pole.position.set(x, 1.3, z); pole.castShadow = true; cctv.add(pole);
    const head = new T.Group(); head.position.set(x, 2.66, z);
    const body = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.5, 18), M.camBody); body.rotation.z = Math.PI / 2; body.position.x = 0.2; body.castShadow = true;
    const hood = new T.Mesh(new T.BoxGeometry(0.56, 0.03, 0.24), M.camBody); hood.position.set(0.22, 0.12, 0);
    const lens = new T.Mesh(new T.CircleGeometry(0.075, 18), M.lens); lens.rotation.y = Math.PI / 2; lens.position.x = 0.452; lens.userData.noEdge = true;
    head.add(body, hood, lens); head.userData.phase = i * 1.7; head.userData.base = Math.atan2(z, x); cctv.add(head); heads.push(head);
  });
  pickable('cctv', cctv);

  // ---------- realism: cabling, pipework, utility, people ----------
  const mesh = (geo, mat, x, y, z, parent) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.userData.noEdge = true; (parent || root).add(m); return m; };
  const flows = [];
  function flowRun(points, color, radius, speed, tag) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d'); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 0, 64, 8); g.fillStyle = '#fff'; g.fillRect(0, 0, 26, 8);
    for (let i = 0; i < points.length - 1; i++) {
      const a = new T.Vector3(...points[i]), b = new T.Vector3(...points[i + 1]), len = a.distanceTo(b);
      const t2 = new T.CanvasTexture(c); t2.wrapS = t2.wrapT = T.RepeatWrapping; t2.repeat.set(1, len * 1.6); t2.rotation = 0;
      const c2 = document.createElement('canvas'); c2.width = 8; c2.height = 64; const q = c2.getContext('2d'); q.fillStyle = '#333'; q.fillRect(0, 0, 8, 64); q.fillStyle = '#fff'; q.fillRect(0, 0, 8, 26);
      t2.image = c2; t2.needsUpdate = true;
      const m = new T.MeshBasicMaterial({ map: t2, color });
      const seg = mesh(new T.CylinderGeometry(radius, radius, len, 10), m, 0, 0, 0); seg.castShadow = false;
      seg.position.copy(a).lerp(b, 0.5); seg.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      mesh(new T.SphereGeometry(radius * 1.25, 10, 10), M.steel, b.x, b.y, b.z);
      flows.push({ m, t: t2, speed, color: new T.Color(color), tag });
    }
  }
  // chilled water: supply (blue) and return (red)
  flowRun([[-0.1, 0.34, 4.75], [-5.75, 0.34, 4.75], [-5.75, 0.34, -4.75], [2.2, 0.34, -4.75]], 0x29b6ff, 0.085, 0.8, 'water');
  flowRun([[2.2, 0.34, -4.5], [-5.45, 0.34, -4.5], [-5.45, 0.34, 4.45], [-0.1, 0.34, 4.45]], 0xff6a5c, 0.085, 0.8, 'water');
  // utility transformer and incoming feed
  const tx = new T.Group(); root.add(tx);
  box(1.5, 1.3, 1.2, M.gen, -8.2, 0.8, 1.6, tx);
  for (let i = 0; i < 9; i++) { box(0.06, 1.05, 0.28, M.steel, -8.8 + i * 0.15, 0.75, 2.32, tx); box(0.06, 1.05, 0.28, M.steel, -8.8 + i * 0.15, 0.75, 0.88, tx); }
  [-8.65, -8.2, -7.75].forEach(x => { for (let k = 0; k < 4; k++) mesh(new T.CylinderGeometry(0.13 - k * 0.012, 0.13 - k * 0.012, 0.06, 14), M.camBody, x, 1.52 + k * 0.1, 1.6, tx); });
  const txLamp = mesh(new T.SphereGeometry(0.14, 14, 14), new T.MeshBasicMaterial({ color: 0x22ff88 }), -7.6, 1.62, 2.1, tx);
  flowRun([[-7.45, 0.24, 1.6], [-5.0, 0.24, 2.6], [4.0, 0.24, 2.6], [4.0, 0.24, -0.1]], 0x38e8ff, 0.055, 1.6, 'utility');
  flowRun([[4.7, 0.2, 5.6], [4.55, 0.2, 2.0], [5.6, 0.2, 0.9], [6.2, 0.2, -0.15]], 0xffb443, 0.06, 1.8, 'gen');
  // cable droppers from the trays into every rack, with top-of-rack vents
  [-1.05, 1.05].forEach((z, row) => { for (let i = 0; i < N; i++) { const x = x0 + i * PITCH;
    mesh(new T.CylinderGeometry(0.028, 0.028, 0.46, 8), row ? M.trayB : M.trayA, x, RH + 0.39, z, racks);
    for (let k = 0; k < 4; k++) mesh(new T.BoxGeometry(0.42, 0.02, 0.07), M.steel, x, RH + 0.175, z - 0.33 + k * 0.22, racks); } });
  // live server LEDs
  const sLed = [0x38ffb0, 0x38e8ff, 0xffb443, 0x8b7cff].map(c => new T.MeshBasicMaterial({ color: c })), leds = [];
  [-1.05, 1.05].forEach(z => { const out = z < 0 ? -1 : 1; for (let i = 0; i < N; i++) for (let k = 0; k < 14; k++) {
    const l = mesh(new T.PlaneGeometry(0.05, 0.022), sLed[(i + k) % 4], x0 + i * PITCH - 0.18 + (k % 3) * 0.07, 0.35 + k * 0.125, z + out * (RD / 2 + 0.014), racks); l.rotation.y = out < 0 ? Math.PI : 0; l.userData.keepMat = true; l.castShadow = false; leds.push(l); } });
  // CRAH top fans
  crahSlots.forEach(sl => { const x = sl.children[0].position.x; [-0.45, 0.45].forEach(dx => {
    mesh(new T.CylinderGeometry(0.33, 0.33, 0.08, 28, 1, true), M.steel, x + dx, 2.42, -5.45, sl);
    const hub = new T.Group(); hub.position.set(x + dx, 2.42, -5.45); sl.add(hub);
    for (let k = 0; k < 5; k++) { const arm = new T.Group(); arm.rotation.y = k * Math.PI * 0.4; const bl = mesh(new T.BoxGeometry(0.28, 0.02, 0.09), M.blade, 0.14, 0, 0, arm); bl.userData.keepMat = true; hub.add(arm); }
    fans.push(hub); }); });
  // generator detail: silencer, radiator grille, exhaust smoke
  const smoke = [], smokeMat = () => new T.SpriteMaterial({ color: 0xb9c2dd, transparent: true, opacity: 0, depthWrite: false });
  genSlots.forEach((sl, gi) => { const b0 = sl.children[0].position, x = b0.x, z = b0.z;
    const mf = mesh(new T.CylinderGeometry(0.2, 0.2, 1.1, 18), M.steel, x + 0.55, 1.78, z, sl); mf.rotation.z = Math.PI / 2;
    for (let k = 0; k < 7; k++) mesh(new T.BoxGeometry(0.04, 0.95, 0.07), M.steel, x - 1.62, 0.78, z - 0.45 + k * 0.15, sl);
    for (let k = 0; k < 7; k++) { const sp = new T.Sprite(smokeMat()); sp.userData = { gi, t: k / 7, x: x + 1.2, z }; root.add(sp); smoke.push(sp); } });
  // technician on patrol
  const tech = new T.Group(); root.add(tech);
  const vest = S({ color: 0xd9f23a, roughness: 0.7 }), trouser = S({ color: 0x27324a, roughness: 0.8 }), skin = S({ color: 0xc58c6a, roughness: 0.8 });
  const legs = [-0.08, 0.08].map(dx => { const g = new T.Group(); g.position.set(dx, 0.5, 0); mesh(new T.BoxGeometry(0.11, 0.5, 0.13), trouser, 0, -0.25, 0, g); tech.add(g); return g; });
  mesh(new T.BoxGeometry(0.34, 0.46, 0.2), vest, 0, 0.73, 0, tech); mesh(new T.SphereGeometry(0.12, 16, 16), skin, 0, 1.1, 0, tech); mesh(new T.SphereGeometry(0.14, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), S({ color: 0xffffff }), 0, 1.13, 0, tech);
  const route = [[-4.2, 2.45], [2.9, 2.45], [2.9, -2.9], [-4.2, -2.9]];
  // camera view cones
  const coneMat = new T.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide });
  heads.forEach(h => { const cone = mesh(new T.ConeGeometry(0.75, 2.6, 24, 1, true), coneMat, 1.55, -0.55, 0, h); cone.rotation.z = Math.PI / 2 - 0.4; cone.userData.keepMat = true; cone.castShadow = false; cone.raycast = () => {}; });
  // fire beacon
  const beacon = mesh(new T.SphereGeometry(0.11, 14, 14), new T.MeshBasicMaterial({ color: 0xff3344 }), -6.3, 2.72, -4.2);

  // ---------- mains failure simulation ----------
  const hud = stage.querySelector('.hud'), simBtn = document.createElement('button'), banner = document.createElement('div');
  simBtn.type = 'button'; simBtn.className = 'simbtn'; simBtn.textContent = '⚡ Simulate mains failure'; (hud || stage).appendChild(simBtn);
  banner.className = 'simbanner'; banner.setAttribute('aria-live', 'polite'); stage.appendChild(banner);
  let sim = -1, phase = '';
  simBtn.addEventListener('click', () => { if (sim < 0) { sim = 0; simBtn.disabled = true; idle = 0; } });
  const PHASES = [[0, 'bat', 'Utility lost · UPS batteries carry the IT load'], [3.5, 'start', 'Generators starting'], [7, 'genrun', 'Load transferred to generators · UPS recharging'], [12.5, 'back', 'Utility restored · generators cooling down'], [16, '', '']];
  function stepSim(dt) {
    if (sim >= 0) { sim += dt; let q = PHASES[0]; PHASES.forEach(x => { if (sim >= x[0]) q = x; }); if (q[1] !== phase) { phase = q[1]; banner.textContent = q[2]; banner.className = 'simbanner' + (phase ? ' show ' + phase : ''); }
      if (sim >= 16) { sim = -1; simBtn.disabled = false; } }
    const util = phase === '' || phase === 'back', genOn = phase === 'start' || phase === 'genrun' || phase === 'back', genLoad = phase === 'genrun';
    txLamp.material.color.setHex(util ? 0x22ff88 : (Math.sin(t * 12) > 0 ? 0xff3344 : 0x551018));
    flows.forEach(f => { const on = f.tag === 'water' || (f.tag === 'utility' && util) || (f.tag === 'gen' && genLoad);
      f.t.offset.y -= on ? dt * f.speed : 0; f.m.color.copy(f.color).multiplyScalar(on ? 1 : 0.18); });
    genSlots.forEach((sl, i) => { const run = genOn && sl.userData.on; sl.position.x = run ? Math.sin(t * 70 + i) * 0.012 : 0; });
    smoke.forEach(sp => { const sl = genSlots[sp.userData.gi]; sp.userData.t = (sp.userData.t + dt * 0.7) % 1; const u = sp.userData.t, run = genOn && sl.userData.on;
      sp.position.set(sp.userData.x + u * 0.5, 2.45 + u * 2.2, sp.userData.z - u * 0.3); sp.scale.setScalar(0.25 + u * 0.9); sp.material.map = dot; sp.material.opacity = run ? (1 - u) * 0.55 : 0; });
    battSlots.forEach(b => b.children.forEach(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.emissive && phase === 'bat') m.emissive.setRGB(0.55 * (0.5 + 0.5 * Math.sin(t * 6)), 0.25, 0); else if (m.emissive && phase !== 'bat' && m.userData.lit) m.emissive.setRGB(0, 0, 0); m.userData.lit = phase === 'bat'; }); }));
    pulses.forEach(p => p.material = phase === 'bat' || phase === 'start' ? M.amberGlow : (p.userData.b ? M.amberGlow : M.mint));
  }
  function stepLife(dt) {
    leds.forEach(() => {}); for (let i = 0; i < 6; i++) { const l = leds[(Math.random() * leds.length) | 0]; l.visible = !l.visible; }
    let d = (t * 0.9) % 100; const lens = route.map((a, i) => { const b = route[(i + 1) % 4]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }), total = lens.reduce((a, b) => a + b, 0); d %= total; let i = 0; while (d > lens[i]) d -= lens[i++];
    const a = route[i], b = route[(i + 1) % 4], u = d / lens[i]; tech.position.set(a[0] + (b[0] - a[0]) * u, 0.16 + Math.abs(Math.sin(t * 7)) * 0.025, a[1] + (b[1] - a[1]) * u); tech.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);
    legs.forEach((g, k) => g.rotation.x = Math.sin(t * 7 + k * Math.PI) * 0.55);
    beacon.material.color.setHex(Math.sin(t * 3) > 0.6 ? 0xff3344 : 0x4a0d14);
  }

  // ---------- airflow ----------
  const PN = reduce ? 0 : 260;
  const pg = new T.BufferGeometry(), pos = new Float32Array(PN * 3), col = new Float32Array(PN * 3), st = [];
  const cold = new T.Color(0x22d3ee), hot = new T.Color(0xfb923c);
  for (let i = 0; i < PN; i++) st.push({ t: Math.random(), hot: i % 5 < 2, x: x0 + Math.random() * (N - 1) * PITCH, side: Math.random() < 0.5 ? -1 : 1, sp: 0.12 + Math.random() * 0.1 });
  pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('color', new T.BufferAttribute(col, 3));
  const dot = tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  root.add(new T.Points(pg, new T.PointsMaterial({ size: 0.16, map: dot, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false })));
  function stepParticles(dt) {
    for (let i = 0; i < PN; i++) {
      const s = st[i]; s.t += dt * s.sp; if (s.t > 1) { s.t = 0; s.x = x0 + Math.random() * (N - 1) * PITCH; }
      let x = s.x, y, z, c;
      if (!s.hot) { y = 0.2 + s.t * 1.7; z = s.side * (2.1 - s.t * 0.45); c = cold; }
      else if (s.t < 0.5) { const u = s.t / 0.5; y = 0.4 + u * 1.9; z = s.side * 0.35 * (1 - u); c = hot; }
      else { const u = (s.t - 0.5) / 0.5; y = 2.3 + Math.sin(u * Math.PI) * 0.25; z = -u * 4.6; c = hot; }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true;
  }
  const marker = new T.Mesh(new T.RingGeometry(0.9, 1.04, 64), new T.MeshBasicMaterial({ color: 0x14b8a6, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
  marker.rotation.x = -Math.PI / 2; marker.position.y = 0.2; root.add(marker);

  // ---------- tiers & text ----------
  const TIERS = {
    1: { name: 'Tier I', label: 'Basic Capacity', n: 2, red: 'N', paths: '1 path', b: 0, bActive: 0, comp: 0, cm: 'No', ft: 'No', dt: '≈28.8 h',
      sum: 'Dedicated space, a UPS, cooling and a generator, sized to the IT load with no spares (N) and one distribution path. Any failure or planned maintenance on power or cooling shuts the IT load down.' },
    2: { name: 'Tier II', label: 'Redundant Capacity', n: 3, red: 'N+1', paths: '1 path', b: 0, bActive: 0, comp: 0, cm: 'Components only', ft: 'No', dt: '≈22 h',
      sum: 'Adds a spare to every capacity component (N+1): one UPS module, CRAH, chiller or generator can fail or be serviced without losing capacity. Power and cooling still run on a single distribution path, so path work means a shutdown.' },
    3: { name: 'Tier III', label: 'Concurrently Maintainable', n: 3, red: 'N+1', paths: '2 paths · 1 active', b: 1, bActive: 0, comp: 0, cm: 'Yes', ft: 'No', dt: '≈1.6 h',
      sum: 'N+1 components plus a second, independent distribution path (A active, B alternate) to dual-corded IT. Any component or path can be isolated for planned maintenance without shutting down IT. A failure can still cause an outage until the load is switched.' },
    4: { name: 'Tier IV', label: 'Fault Tolerant', n: 4, red: '2N', paths: '2 paths · both active', b: 1, bActive: 1, comp: 1, cm: 'Yes', ft: 'Yes', dt: '≈26 min',
      sum: 'Two fully independent systems (2N), both active, each able to carry the whole load. Equipment is compartmentalized so a fire or fault on one side can’t reach the other, and continuous cooling holds temperature through a power transfer. A single failure does not affect IT.' }
  };
  const P = (a, b, c, d) => ({ 1: a, 2: b, 3: c, 4: d });
  const INFO = {
    racks: { k: 'WHITE SPACE', t: 'Server racks', s: P('Single-corded IT on one power path', 'Single-corded IT on one power path', 'Dual-corded IT fed from paths A and B', 'Dual-corded IT on two live paths'), d: P(
      'Each rack gets one power feed from a single path. Lose the path, or switch it off for maintenance, and the racks go down. Cold air comes up through the perforated tiles in front; hot exhaust goes into the contained aisle behind.',
      'Still one feed per rack. The spare UPS and cooling units protect against a component failure, but not against a fault or maintenance on the path itself.',
      'Dual-corded IT: every rack is fed from path A and path B. Either path can be switched off for maintenance while the other carries the load.',
      'Dual-corded IT on two simultaneously active paths. If either path fails, the other already carries the load, so nothing goes down.') },
    paths: { k: 'DISTRIBUTION', t: 'Power distribution paths', s: P('1 path · single point of failure', '1 path · no path redundancy', 'Path A active, path B standby', 'Paths A and B both active'), d: P(
      'One path (teal) from the UPS room to the racks. It is a single point of failure.',
      'One path (teal). Redundant components feed into it, but the path itself has no backup.',
      'Path A (teal) is active; path B (grey) is the alternate. During maintenance the load moves to B, so both paths must be able to carry the full load.',
      'Paths A (teal) and B (amber) are both active and physically separated. Each can carry the full load alone.') },
    ups: { k: 'POWER', t: 'UPS modules', s: P('2 modules = N, no spare', '3 modules = N+1', '3 modules N+1 on boards A/B', '4 modules = 2N in two rooms'), d: P(
      '2 UPS modules for a 2-module load (N), with no spare. A module failure or service work drops the load to bypass or off.',
      '3 modules (N+1). One module can fail or be serviced while the other two carry the load, all through one switchboard.',
      '3 modules (N+1) with switchboards A and B. Any UPS can be isolated for maintenance without an outage.',
      '4 modules as 2N: two per side, in two compartments separated by a fire-rated wall (red). Each side carries the full load alone.') },
    batt: { k: 'ENERGY STORAGE', t: 'Battery cabinets', s: P('Bridge to generator · no spare string', 'One string set per UPS module', 'Strings isolatable for maintenance', 'Split between sides A and B'), d: P(
      'Batteries carry the load for minutes after a utility failure until the generators start and take over. With N, a failed string can take the UPS down with it.',
      'Each UPS module has its own battery string, so the spare module brings a spare string. Runtime is sized to cover generator start and transfer.',
      'Each string has DC isolation, so a cabinet can be replaced or tested without an outage.',
      'Battery cabinets sit with their UPS on side A or side B, so a battery fault or fire on one side can’t reach the other.') },
    msb: { k: 'SWITCHGEAR', t: 'Main switchboards', s: P('Single switchboard', 'Single switchboard', 'Switchboards A (active) and B', 'Switchboards A and B both live'), d: P(
      'One main switchboard feeds the UPS and the racks. Working on it means shutting the site down.',
      'Still one switchboard. Upstream components have spares, but the board is a single point of failure.',
      'Two switchboards. The load can be moved to the alternate board so either can be maintained live.',
      'Both boards are live and in separate fire compartments, so a single fault on one side doesn’t reach the IT load.') },
    crah: { k: 'COOLING', t: 'CRAH units', s: P('2 units = N', '3 units = N+1', '3 units N+1, dual piping', '4 units = 2N, continuous cooling'), d: P(
      '2 computer-room air handlers for a 2-unit load (N). If one fails, the hall overheats; servicing one needs a planned shutdown.',
      '3 units (N+1). Any one can fail or be serviced without losing cooling capacity.',
      '3 units (N+1) on dual chilled-water piping, so any unit, pipe or valve can be isolated without stopping cooling.',
      '4 units (2N) on two separate cooling paths. Continuous cooling keeps air moving while power transfers from utility to generator.') },
    chill: { k: 'HEAT REJECTION', t: 'Chillers', s: P('2 chillers = N, one loop', '3 chillers = N+1, one loop', '3 chillers N+1, two loops', '4 chillers = 2N, isolated loops'), d: P(
      '2 chillers (N) on one piping loop. Losing a chiller or the loop means losing cooling.',
      '3 chillers (N+1): spare capacity, but one shared piping loop.',
      '3 chillers (N+1) with two piping paths, so any chiller, pump or valve can be maintained while cooling continues.',
      '4 chillers (2N) on two isolated loops. A failure or leak on one side doesn’t interrupt cooling; thermal storage often covers chiller restart.') },
    gen: { k: 'BACKUP POWER', t: 'Engine generators', s: P('2 sets = N', '3 sets = N+1', '3 sets N+1, maintainable fuel', '4 sets = 2N'), d: P(
      '2 generators (N). Uptime treats on-site generation as the primary power source, and every tier needs at least 12 hours of fuel on site (the base tank under each set).',
      '3 generators (N+1), so the site still has full capacity if one engine fails to start.',
      '3 generators (N+1), with fuel supply and switchgear arranged so any part can be maintained while the others run.',
      '4 generators (2N) feeding the two sides independently, with fault-tolerant fuel supply.') },
    cctv: { k: 'SECURITY', t: 'CCTV cameras', s: P(...Array(4).fill('24/7 recording · 120-day MOI-SSD retention')), d: P(...Array(4).fill('Perimeter and internal cameras recording 24/7. Physical security isn’t part of the Tier topology rating, but every critical site needs it; in Qatar, MOI-SSD sets 120 days of retention.')) },
    fire: { k: 'LIFE SAFETY', t: 'Fire suppression', s: P(...Array(4).fill('Clean-agent gas + early smoke detection')), d: P(...Array(4).fill('Clean-agent gas cylinders (such as FM-200 or Novec 1230) with early smoke detection put out a fire without water on live equipment. Not part of the Tier topology rating, but standard in critical rooms.')) }
  };

  const panel = document.getElementById('dcinfo');
  const legendBtns = [...document.querySelectorAll('[data-dc]')];
  const tierBtns = [...document.querySelectorAll('[data-tier]')];
  const tierBox = document.getElementById('tierbox');
  const tip = document.createElement('div'); tip.className = 'dctip'; tip.setAttribute('role', 'tooltip'); stage.appendChild(tip);
  let tier = 3, selected = null, hovered = null;

  function setSlots(list, n) { list.forEach((s, i) => s.userData.on = i < n ? 1 : 0); }
  function applyTier(t) {
    tier = t; const d = TIERS[t];
    [upsSlots, battSlots, crahSlots, chillSlots, genSlots].forEach(l => setSlots(l, d.n));
    pathB.userData.on = d.b; msbB.userData.on = d.b; comp.userData.on = d.comp;
    tB.forEach(m => { const mm = (d.bActive ? M.trayB : M.trayOff).clone(); m.material = mm; });
    tierBtns.forEach(b => b.classList.toggle('on', +b.dataset.tier === t));
    if (tierBox) {
      tierBox.querySelector('.tn').textContent = `${d.name} — ${d.label}`;
      tierBox.querySelector('.ts').textContent = d.sum;
      tierBox.querySelector('.tm').innerHTML = [['Components', d.red], ['Power paths', d.paths], ['Concurrent maintenance', d.cm], ['Fault tolerant', d.ft], ['Downtime / yr*', d.dt]].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
      tierBox.classList.remove('flash'); void tierBox.offsetWidth; tierBox.classList.add('flash');
    }
    if (selected) select(selected.userData.key);
  }
  tierBtns.forEach(b => b.addEventListener('click', () => applyTier(+b.dataset.tier)));

  function visibleBox(g) {
    const b = new T.Box3();
    g.traverse(o => { if (o.isMesh && shown(o)) b.expandByObject(o); });
    return b;
  }
  function select(key) {
    selected = key ? pickables.find(p => p.userData.key === key) : null;
    legendBtns.forEach(b => b.classList.toggle('on', b.dataset.dc === key));
    if (!selected) { panel.classList.remove('show'); marker.material.opacity = 0; return; }
    const b = visibleBox(selected), c = new T.Vector3(), s = new T.Vector3(); b.getCenter(c); b.getSize(s);
    marker.position.set(c.x, 0.2, c.z); marker.scale.setScalar(Math.max(0.8, Math.max(s.x, s.z) * 0.62)); marker.material.opacity = 0.9;
    const d = INFO[key];
    panel.querySelector('.k').textContent = d.k + ' · ' + TIERS[tier].name.toUpperCase();
    panel.querySelector('h3').textContent = d.t;
    panel.querySelector('p').textContent = d.d[tier];
    panel.classList.add('show'); tip.classList.remove('show');
  }
  panel.querySelector('.x').addEventListener('click', () => select(null));
  legendBtns.forEach(b => {
    b.addEventListener('click', () => select(selected && selected.userData.key === b.dataset.dc ? null : b.dataset.dc));
    b.addEventListener('mouseenter', () => { hovered = pickables.find(p => p.userData.key === b.dataset.dc) || null; });
    b.addEventListener('mouseleave', () => { hovered = null; });
  });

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
  function showTip(g, e) {
    if (!g) { tip.classList.remove('show'); return; }
    const d = INFO[g.userData.key], r = stage.getBoundingClientRect();
    tip.innerHTML = `<b>${d.t}</b><span>${d.s[tier]}</span><em>${selected === g ? 'Click to close' : 'Click for details'}</em>`;
    let x = e.clientX - r.left + 16, y = e.clientY - r.top + 16;
    const tw = tip.offsetWidth || 220, th = tip.offsetHeight || 70;
    if (x + tw > r.width - 8) x = e.clientX - r.left - tw - 14;
    if (y + th > r.height - 8) y = e.clientY - r.top - th - 14;
    tip.style.transform = `translate(${x}px,${y}px)`; tip.classList.add('show');
  }
  const el = renderer.domElement;
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, yaw }; moved = 0; });
  addEventListener('pointerup', e => { if (drag && moved < 6 && e.target === el) { const g = hit(e); select(g ? (selected === g ? null : g.userData.key) : null); } drag = null; });
  el.addEventListener('pointermove', e => {
    if (drag) { const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); yaw = Math.max(-1.1, Math.min(1.1, drag.yaw + dx * 0.006)); idle = 0; tip.classList.remove('show'); }
    else if (e.pointerType === 'mouse') { const g = hit(e); hovered = g; el.style.cursor = g ? 'pointer' : 'grab'; showTip(g, e); if (g) idle = 0; }
  });
  el.addEventListener('pointerleave', () => { hovered = null; tip.classList.remove('show'); });

  function resize() {
    const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false);
    const a = w / h, halfH = Math.max(6.4, 11.4 / a);
    cam.left = -halfH * a; cam.right = halfH * a; cam.top = halfH; cam.bottom = -halfH; cam.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host); resize();
  let visible = true; new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(host);

  const allSlots = [...upsSlots, ...battSlots, ...crahSlots, ...chillSlots, ...genSlots, pathB, msbA, msbB, comp];
  const clock = new T.Clock(); let t = 0, blink = 0;
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05); t += dt; idle += dt;
    if (!drag && idle > 3 && !reduce && !hovered) yaw += (Math.sin(t * 0.18) * 0.35 - yaw) * 0.01;
    root.rotation.y += (yaw - root.rotation.y) * 0.12;
    allSlots.forEach(s => { s.scale.y += ((s.userData.on ? 1 : 0.001) - s.scale.y) * (reduce ? 1 : 0.14); s.visible = s.scale.y > 0.01; });
    pickables.forEach(p => {
      const on = p === hovered || p === selected ? 1 : 0;
      p.userData.glow += (on - p.userData.glow) * 0.18;
      if (Math.abs(p.userData.glow - (p.userData._g || 0)) > 0.005) { setGlow(p, p.userData.glow); p.userData._g = p.userData.glow; }
      const tgt = p.userData.baseY + on * 0.1; p.position.y += (tgt - p.position.y) * 0.15;
    });
    if (reduce) stepSim(dt);
    if (!reduce) {
      blink += dt; if (blink > 0.16) { blink = 0; const m = ledMats[(Math.random() * 3) | 0]; m.color.setHex(Math.random() < 0.5 ? 0x0f3a35 : 0x5eead4); }
      fans.forEach(f => f.rotation.y += dt * 7);
      heads.forEach(h => h.rotation.y = -h.userData.base + Math.PI + Math.sin(t * 0.6 + h.userData.phase) * 0.7);
      stepSim(dt);
      const bAct = TIERS[tier].bActive;
      pulses.forEach(p => {
        p.userData.t = (p.userData.t + dt * 0.22) % 1; const u = p.userData.t;
        if (p.userData.b) { p.visible = !!bAct; p.position.set(x0 - 0.3 + u * LEN, TY + 0.1, 1.05); }
        else p.position.set(x0 - 0.3 + u * LEN, TY + 0.08, -1.05);
      });
      stepParticles(dt); stepLife(dt);
      marker.rotation.z += dt * 0.6;
    }
    renderer.render(scene, cam);
  }
  if (!reduce) pickables.forEach((g, i) => g.position.y = g.userData.baseY + 7 + i * 2.2);
  applyTier(3); stepParticles(0); frame();
})();
