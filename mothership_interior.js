// Interior da nave-mãe alienígena — tema azul-marinho, prata e preto, híper-tecnológico.
// Tudo é gerado por código (sem arquivos externos). Uso:
//   const I = makeMotherInterior(Y0);  scene.add(I.group);
//   I.core (esfera do núcleo) · I.pillars (colunas, para colisão) · I.update(t, dt) a cada quadro
(function () {
  const T = THREE, PI = Math.PI;
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // aleatório com semente: o interior é sempre igual
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const tex = (c, rx, ry) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; };

  // ---------- texturas desenhadas por código ----------
  const traces = []; // circuitos do painel (iguais no mapa de cor e no mapa de brilho)
  for (let i = 0; i < 10; i++) {
    let x = 32 + Math.floor(rnd() * 15) * 32, y = 32 + Math.floor(rnd() * 15) * 32;
    const p = [[x, y]];
    for (let k = 0, n = 3 + Math.floor(rnd() * 3); k < n; k++) {
      const s = (rnd() < .5 ? -1 : 1) * (1 + Math.floor(rnd() * 4)) * 32;
      if (k % 2) y = cl(y + s, 20, 492); else x = cl(x + s, 20, 492);
      p.push([x, y]);
    }
    traces.push(p);
  }
  // g=0: cor (painéis pretos/azul-marinho com moldura prata) · g=1: mapa de brilho (linhas azuis)
  function wallDraw(c, w, h, g) {
    c.fillStyle = g ? '#000' : '#070b16'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const px = i * 256, py = j * 256;
      if (!g) {
        const gr = c.createLinearGradient(px, py, px, py + 256); gr.addColorStop(0, '#10203f'); gr.addColorStop(1, '#050813');
        c.fillStyle = gr; c.fillRect(px + 6, py + 6, 244, 244);
        c.strokeStyle = '#b9c4d6'; c.lineWidth = 3; c.strokeRect(px + 6, py + 6, 244, 244);
        c.strokeStyle = '#1c2f58'; c.lineWidth = 2; c.strokeRect(px + 20, py + 20, 216, 216);
        c.fillStyle = '#d5dde9';
        for (const [a, b] of [[14, 14], [242, 14], [14, 242], [242, 242]]) { c.beginPath(); c.arc(px + a, py + b, 3, 0, 6.283); c.fill(); }
      }
      c.fillStyle = g ? '#2a9bff' : '#0b2447'; // fendas de luz
      c.fillRect(px + 60, py + 26, 136, 5); c.fillRect(px + 60, py + 225, 136, 5);
    }
    c.lineJoin = c.lineCap = 'round';
    for (const p of traces) {
      c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]));
      c.strokeStyle = g ? '#38b6ff' : '#16407a'; c.lineWidth = g ? 3 : 2; c.stroke();
      const e = p[p.length - 1]; c.fillStyle = g ? '#bfeaff' : '#1d5aa8'; c.fillRect(e[0] - 4, e[1] - 4, 8, 8);
    }
  }
  function floorDraw(c, w, h, g) {
    c.fillStyle = g ? '#000' : '#04060b'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const px = i * 128, py = j * 128;
      if (!g) {
        c.fillStyle = '#0a1122'; c.fillRect(px + 5, py + 5, 118, 118);
        c.strokeStyle = '#8e9bb2'; c.lineWidth = 2; c.strokeRect(px + 2, py + 2, 124, 124);
        c.strokeStyle = '#18264a'; c.lineWidth = 1; c.strokeRect(px + 14, py + 14, 100, 100);
      } else { c.fillStyle = '#2d9dff'; c.fillRect(px + 44, py + 62, 40, 4); c.fillRect(px + 62, py + 44, 4, 40); }
    }
  }
  function holoDraw(c, w, h, v) { // tela holográfica com "dados" alienígenas
    c.clearRect(0, 0, w, h);
    c.fillStyle = 'rgba(10,50,110,.28)'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#4cc4ff'; c.lineWidth = 4; c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#4cc4ff';
    for (let i = 0; i < 10; i++) { c.globalAlpha = .35 + rnd() * .5; c.fillRect(18, 22 + i * 14, 20 + rnd() * 90, 6); }
    c.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { const bh = 20 + rnd() * 80; c.fillRect(w * .55 + i * 13, h - 20 - bh, 9, bh); }
    c.lineWidth = 3; c.strokeStyle = '#9fe6ff';
    c.beginPath(); c.arc(w * .3, h * .72, 34 + v * 4, 0, 6.283); c.stroke();
    c.beginPath(); c.arc(w * .3, h * .72, 20, .5, 4.2); c.stroke();
    c.beginPath(); for (let i = 0; i < 10; i++) { const px = w * .5 + i * 11, py = h * .3 + Math.sin(i * .9 + v) * 20; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
  }

  window.makeMotherInterior = function (Y0) {
    const G = new T.Group(), upd = [], H = 100, S = 112, cx = 0, cz = -60, cy = Y0 + 40; // sala: 224 x 224, altura 100
    const V = (x, y, z) => new T.Vector3(x, y, z);
    const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .4, metalness: .5 }, o));
    const B = c => new T.MeshBasicMaterial({ color: c });
    const AD = (c, op) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const silver = M(0xaab4c6, { metalness: .55, roughness: .3 }), black = M(0x080a12, { metalness: .6, roughness: .3 });
    const glowB = B(0x3fb8ff), glowW = B(0xdff6ff);
    const add = (geo, m, x, y, z, p = G) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
    const pl = (w, h) => new T.PlaneGeometry(w, h);
    const dum = new T.Object3D();
    const inst = (geo, m, list) => {
      const im = new T.InstancedMesh(geo, m, list.length);
      list.forEach((q, i) => { dum.position.set(q[0], q[1], q[2]); dum.rotation.set(0, 0, 0); dum.updateMatrix(); im.setMatrixAt(i, dum.matrix); });
      im.frustumCulled = false; G.add(im); return im;
    };

    // ---------- casco: piso, teto e paredes ----------
    const wc = cvs(512, 512, (c, w, h) => wallDraw(c, w, h, 0)), wg = cvs(512, 512, (c, w, h) => wallDraw(c, w, h, 1));
    const fc = cvs(512, 512, (c, w, h) => floorDraw(c, w, h, 0)), fg = cvs(512, 512, (c, w, h) => floorDraw(c, w, h, 1));
    const hull = (a, b, rx, ry, k, ei) => new T.MeshStandardMaterial({ map: tex(a, rx, ry), emissiveMap: tex(b, rx, ry), emissive: 0xffffff, emissiveIntensity: ei, color: k, roughness: .4, metalness: .35 });
    add(pl(2 * S, 2 * S), hull(fc, fg, 3.5, 3.5, 0xffffff, .9), 0, Y0, 0).rotation.x = -PI / 2;
    add(pl(2 * S, 2 * S), hull(wc, wg, 4.5, 4.5, 0x8d99b0, .55), 0, Y0 + H, 0).rotation.x = PI / 2;
    const wm = hull(wc, wg, 4.5, 2, 0xffffff, .9);
    // n = direção para dentro da sala, t = direção ao longo da parede
    const walls = [{ p: [0, -S], n: [0, 1], t: [1, 0], r: 0 }, { p: [0, S], n: [0, -1], t: [1, 0], r: PI }, { p: [-S, 0], n: [1, 0], t: [0, 1], r: PI / 2 }, { p: [S, 0], n: [-1, 0], t: [0, 1], r: -PI / 2 }];
    walls.forEach(w => { add(pl(2 * S, H), wm, w.p[0], Y0 + H / 2, w.p[1]).rotation.y = w.r; });

    // nervuras verticais pretas com fenda de luz azul
    const ribs = [], slits = [];
    walls.forEach(w => { for (let k = -6; k <= 6; k++) { const s = k * 16, x = w.p[0] + w.n[0] * 1.6 + w.t[0] * s, z = w.p[1] + w.n[1] * 1.6 + w.t[1] * s; ribs.push([x, Y0 + H / 2, z]); slits.push([x + w.n[0] * 1.6, Y0 + H / 2, z + w.n[1] * 1.6]); } });
    inst(new T.BoxGeometry(3, H, 3), M(0x0a0f1d, { metalness: .7, roughness: .3 }), ribs);
    inst(new T.BoxGeometry(.6, H - 26, .6), glowB, slits);

    // dutos de energia prateados com anéis de luz que pulsam
    const tubeG = new T.CylinderGeometry(1.3, 1.3, 2 * S - 4, 10), bandG = new T.CylinderGeometry(1.55, 1.55, 2.4, 10), bandM = B(0x3fb8ff);
    walls.forEach(w => [14, 86].forEach(hh => {
      const g = new T.Group(); g.position.set(w.p[0] + w.n[0] * 4.6, Y0 + hh, w.p[1] + w.n[1] * 4.6);
      if (w.t[0]) g.rotation.z = PI / 2; else g.rotation.x = PI / 2;
      g.add(new T.Mesh(tubeG, silver));
      const im = new T.InstancedMesh(bandG, bandM, 13);
      for (let i = 0; i < 13; i++) { dum.position.set(0, -96 + i * 16, 0); dum.rotation.set(0, 0, 0); dum.updateMatrix(); im.setMatrixAt(i, dum.matrix); }
      im.frustumCulled = false; g.add(im); G.add(g);
    }));
    upd.push(t => bandM.color.setRGB(.18 + .1 * Math.sin(t * 3), .6 + .15 * Math.sin(t * 3), 1));

    // ---------- reator central: plataforma, coluna de energia e núcleo ----------
    add(new T.CylinderGeometry(26, 28, 3, 48), black, cx, Y0 + 1.5, cz);
    add(new T.CylinderGeometry(21, 25, 1.6, 48), silver, cx, Y0 + 3.8, cz);
    const rg = (a, b) => new T.RingGeometry(a, b, 72).rotateX(-PI / 2);
    for (const [a, b] of [[9, 9.7], [14, 14.6], [19, 19.5]]) add(rg(a, b), glowB, cx, Y0 + 4.7, cz);
    for (const [a, b] of [[34, 34.7], [52, 52.5]]) add(rg(a, b), glowB, cx, Y0 + .1, cz);
    add(new T.TorusGeometry(27, .8, 10, 72), silver, cx, Y0 + 3, cz).rotation.x = PI / 2;
    add(new T.CylinderGeometry(3.4, 3.4, H - 8, 24, 1, true), AD(0x3aa8ff, .14), cx, Y0 + H / 2, cz);   // coluna de energia
    add(new T.CylinderGeometry(1.2, 1.2, H - 8, 12, 1, true), AD(0x9fe0ff, .4), cx, Y0 + H / 2, cz);
    add(new T.CylinderGeometry(10, 4, 9, 24), silver, cx, Y0 + H - 4.5, cz);                             // emissor no teto
    add(new T.TorusGeometry(14, .9, 8, 64), glowB, cx, Y0 + H - 9, cz).rotation.x = PI / 2;

    const core = new T.Mesh(new T.SphereGeometry(7, 24, 18), B(0x6fd2ff)); core.position.set(cx, cy, cz); G.add(core); // alvo do jogo
    core.add(new T.Mesh(new T.SphereGeometry(4.4, 16, 12), glowW));
    core.add(new T.Mesh(new T.SphereGeometry(9.4, 24, 18), AD(0x2f8cff, .2)));
    const gy = new T.Group(); gy.position.copy(core.position); G.add(gy);                                // anéis giroscópicos de prata
    const piv = [13, 16.5, 20].map(r => {
      const p = new T.Group(); p.add(new T.Mesh(new T.TorusGeometry(r, .55, 10, 80), silver));
      const n = new T.Mesh(new T.SphereGeometry(1.1, 10, 8), glowW); n.position.set(r, 0, 0); p.add(n); gy.add(p); return p;
    });
    upd.push(t => { piv[0].rotation.set(t * .6, .3, 0); piv[1].rotation.set(.9, t * .5, 0); piv[2].rotation.set(0, .4, t * .4); });
    const beamMs = [];                                                                                     // pilares que alimentam o núcleo
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * 6.283, px = cx + Math.cos(a) * 18, pz = cz + Math.sin(a) * 18, a0 = V(px, Y0 + 16.5, pz), d = V(cx, cy, cz).sub(a0), L = d.length();
      add(new T.CylinderGeometry(.8, 1.6, 12, 8), silver, px, Y0 + 10, pz);
      add(new T.SphereGeometry(1.3, 10, 8), glowW, px, Y0 + 16.5, pz);
      const bm = AD(0x4db8ff, .35); beamMs.push(bm);
      const bg = add(new T.CylinderGeometry(.35, .35, L, 6), bm, 0, 0, 0);
      bg.position.copy(a0).addScaledVector(d, .5); bg.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    }
    upd.push(t => beamMs.forEach((m, i) => { m.opacity = .25 + .2 * Math.sin(t * 6 + i * 1.3); }));

    // ---------- 4 colunas hexagonais (preto + prata + frestas de luz) ----------
    const pillars = [], halos = [], slitG = new T.BoxGeometry(.5, H - 16, .14);
    for (const [px, pz] of [[-70, -70], [70, -70], [-70, 70], [70, 70]]) {
      pillars.push({ x: px, z: pz, r: 8 });
      add(new T.CylinderGeometry(5, 5, H, 6), black, px, Y0 + H / 2, pz);
      add(new T.CylinderGeometry(8.5, 9.5, 3.4, 6), silver, px, Y0 + 1.7, pz);
      add(new T.CylinderGeometry(9.5, 8.5, 3.4, 6), silver, px, Y0 + H - 1.7, pz);
      for (const yy of [26, 50, 74]) add(new T.CylinderGeometry(5.7, 5.7, 1.6, 6), silver, px, Y0 + yy, pz);
      for (let i = 0; i < 6; i++) { const a = (i + .5) * PI / 3; add(slitG, glowB, px + Math.sin(a) * 4.45, Y0 + H / 2, pz + Math.cos(a) * 4.45).rotation.y = a; }
      for (const yy of [38, 62]) { const h = add(new T.TorusGeometry(9, .3, 8, 48), glowB, px, Y0 + yy, pz); h.rotation.x = PI / 2; halos.push({ m: h, y: Y0 + yy, p: rnd() * 6 }); }
      const dx = cx - px, dz = cz - pz, L = Math.hypot(dx, dz), sx = px + dx / L * 10, sz = pz + dz / L * 10, ex = cx - dx / L * 30, ez = cz - dz / L * 30;
      add(new T.BoxGeometry(.9, .1, Math.hypot(ex - sx, ez - sz)), glowB, (sx + ex) / 2, Y0 + .08, (sz + ez) / 2).rotation.y = Math.atan2(ex - sx, ez - sz); // trilho de luz até o reator
    }
    upd.push(t => halos.forEach(h => { h.m.position.y = h.y + Math.sin(t * .8 + h.p) * 7; }));

    // ---------- telas holográficas e consoles alienígenas ----------
    const holoM = [0, 1, 2].map(v => new T.MeshBasicMaterial({ map: tex(cvs(256, 160, (c, w, h) => holoDraw(c, w, h, v)), 1, 1), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    upd.push(t => holoM.forEach((m, i) => { m.opacity = .82 + .15 * Math.sin(t * 5 + i * 2); }));
    const frame = (w, h, x, y, z, ry) => {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry;
      add(new T.BoxGeometry(w + 2, h + 2, 1), black, 0, 0, 0, g);
      for (const [bw, bh, bx, by] of [[w + 3, .8, 0, h / 2 + 1], [w + 3, .8, 0, -h / 2 - 1], [.8, h + 3, w / 2 + 1, 0], [.8, h + 3, -w / 2 - 1, 0]]) add(new T.BoxGeometry(bw, bh, 1.2), silver, bx, by, .1, g);
      G.add(g);
    };
    [-46, 0, 46].forEach((x, i) => { frame(40, 24, x, Y0 + 54, -S + 4, 0); add(pl(40, 24), holoM[i], x, Y0 + 54, -S + 4.8); }); // painel do fundo
    for (const sd of [-1, 1]) [-70, -30, 10, 50].forEach((z, i) => {
      const g = new T.Group(); g.position.set(sd * (S - 10), Y0, z); g.rotation.y = sd < 0 ? PI / 2 : -PI / 2; // de frente para o centro
      add(new T.BoxGeometry(18, 7, 10), black, 0, 3.5, 0, g);
      add(new T.BoxGeometry(18.6, .6, 10.6), silver, 0, 7.2, 0, g);
      add(pl(16, 6.4), holoM[i % 3], 0, 8.3, 1.2, g).rotation.x = -PI / 2 + .55;
      add(pl(16, 9), holoM[(i + 1) % 3], 0, 16, -2.5, g);
      add(new T.BoxGeometry(1.2, 12, 1.2), silver, -8, 13, -2.6, g); add(new T.BoxGeometry(1.2, 12, 1.2), silver, 8, 13, -2.6, g);
      add(new T.BoxGeometry(17, .4, .4), glowB, 0, 1.2, 5.1, g);
      G.add(g);
    });

    // ---------- torres de dados com luzes piscando ----------
    const lA = [], lB = [], lamA = B(0x55c8ff), lamB = B(0x1c4f9c);
    for (const [tx, tz] of [[-102, -100], [102, -100], [-102, 100], [102, 100]]) {
      add(new T.BoxGeometry(10, H - 8, 10), black, tx, Y0 + (H - 8) / 2, tz);
      for (const yy of [12, 36, 60, 84]) add(new T.BoxGeometry(10.6, 1.2, 10.6), silver, tx, Y0 + yy, tz);
      const nx = tx < 0 ? 1 : -1;
      for (let r = 0; r < 14; r++) for (let k = -1; k <= 1; k++) (rnd() < .5 ? lA : lB).push([tx + nx * 5.15, Y0 + 7 + r * 6, tz + k * 3]);
    }
    inst(new T.BoxGeometry(.3, 1.6, 1.8), lamA, lA); inst(new T.BoxGeometry(.3, 1.6, 1.8), lamB, lB);
    upd.push(t => { const a = .5 + .5 * Math.sin(t * 4); lamA.color.setRGB(.15 + .25 * a, .5 + .4 * a, 1); lamB.color.setRGB(.1 + .2 * (1 - a), .3 + .3 * (1 - a), .7 + .3 * (1 - a)); });

    // ---------- turbinas giratórias nas paredes laterais ----------
    const fans = [];
    for (const sd of [-1, 1]) for (const z of [-40, 40]) {
      const g = new T.Group(); g.position.set(sd * (S - 5), Y0 + 56, z); g.rotation.y = sd < 0 ? PI / 2 : -PI / 2;
      add(new T.CircleGeometry(16, 36), black, 0, 0, 0, g);
      add(new T.TorusGeometry(16, 1.3, 10, 48), silver, 0, 0, 0, g);
      add(new T.TorusGeometry(13.5, .25, 6, 48), glowB, 0, 0, .5, g);
      const bl = new T.Group(); bl.position.z = 1;
      for (let i = 0; i < 4; i++) add(new T.BoxGeometry(1.4, 25, .4), silver, 0, 0, 0, bl).rotation.z = i * PI / 4;
      add(new T.CylinderGeometry(2.4, 2.4, 1.2, 14), glowB, 0, 0, 0, bl).rotation.x = PI / 2;
      g.add(bl); fans.push({ bl, s: (z < 0 ? 1 : -1) * 2.2 }); G.add(g);
    }
    upd.push((t, dt) => fans.forEach(f => { f.bl.rotation.z += f.s * dt; }));

    // ---------- teto: barras de luz e anel ao redor do emissor ----------
    const lb = B(0xcfeaff);
    for (const x of [-85, -55, -28, 28, 55, 85]) add(new T.BoxGeometry(1.6, .5, 2 * S - 30), lb, x, Y0 + H - .3, 0);
    for (const z of [-90, 20, 70, 100]) add(new T.BoxGeometry(2 * S - 30, .5, 1.2), lb, 0, Y0 + H - .3, z);
    add(new T.TorusGeometry(36, 1.1, 8, 96), glowW, cx, Y0 + H - 1.4, cz).rotation.x = PI / 2;

    // ---------- hologramas giratórios flutuando no salão ----------
    const holo = [];
    for (const sx of [-1, 1]) {
      const g = new T.Group(); g.position.set(sx * 50, Y0 + 62, 10);
      g.add(new T.Mesh(new T.IcosahedronGeometry(7, 1), new T.MeshBasicMaterial({ color: 0x6fd2ff, wireframe: true, transparent: true, opacity: .85 })));
      g.add(new T.Mesh(new T.OctahedronGeometry(3.4), AD(0xbfeaff, .5)));
      const r = new T.Mesh(new T.TorusGeometry(10, .22, 6, 48), glowB); r.rotation.x = PI / 2; g.add(r);
      G.add(g); holo.push(g);
    }
    upd.push(t => holo.forEach((g, i) => { g.rotation.y = t * (i ? -.5 : .5); g.children[0].rotation.x = t * .3; }));

    // ---------- partículas de energia subindo ----------
    const N = 360, pp = new Float32Array(N * 3), pv = new Float32Array(N);
    for (let i = 0; i < N; i++) { pp[i * 3] = (rnd() - .5) * 2 * (S - 8); pp[i * 3 + 1] = Y0 + rnd() * H; pp[i * 3 + 2] = (rnd() - .5) * 2 * (S - 8); pv[i] = 1 + rnd() * 3; }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3));
    const pts = new T.Points(pg, new T.PointsMaterial({ color: 0x8fd8ff, size: 1.3, transparent: true, opacity: .7, blending: T.AdditiveBlending, depthWrite: false }));
    pts.frustumCulled = false; G.add(pts);
    upd.push((t, dt) => { for (let i = 0; i < N; i++) { pp[i * 3 + 1] += pv[i] * dt; if (pp[i * 3 + 1] > Y0 + H) pp[i * 3 + 1] = Y0; } pg.attributes.position.needsUpdate = true; });

    // ---------- iluminação azul-prateada ----------
    const L = (c, i, d, x, y, z) => { const l = new T.PointLight(c, i, d); l.position.set(x, y, z); G.add(l); };
    L(0x4fb4ff, 2.1, 330, cx, cy, cz);
    for (const [x, z] of [[-65, -65], [65, -65], [-65, 65], [65, 65]]) L(0x9bbcff, .9, 230, x, Y0 + 85, z);
    L(0x5a7cc0, .7, 220, 0, Y0 + 55, 95);

    return { group: G, core, pillars, update(t, dt) { upd.forEach(f => f(t, dt)); } };
  };
})();
