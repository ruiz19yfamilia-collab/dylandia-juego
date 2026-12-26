'use strict';
// La Disco: pista de baile con luces, tarima, limonadas y snacks. La música está en musica.js.
// Bailar es gratis: cada toque cambia de paso, y tocar justo con el golpe de la música suma ritmo.
const Disco = (() => {
  const $ = id => document.getElementById(id), LADO = 10, T1 = 1.7; let J, sitio = null, losas = null, bolaD = null, haces = [], parlantes = [], bailarines = [], dj = null, golpeAntes = -1, mio = 0, combo = 0, ultimo = -9, juntos = 0, anunciada = '';
  // Cada paso mueve el cuerpo según el golpe de la música (b). El número viaja por la red: no cambies el orden
  const PASOS = [
    (u, g, b) => { const s = Math.sin(b * Math.PI); g.position.y += Math.abs(s) * .16; g.rotation.y += Math.sin(b * Math.PI / 2) * .45; u.bi.rotation.x = -1.3 + s * 1.1; u.bd.rotation.x = -1.3 - s * 1.1; u.pi.rotation.x = s * .4; u.pd.rotation.x = -s * .4; },
    (u, g, b) => { g.position.y += Math.abs(Math.sin(b * Math.PI)) * .32; u.bi.rotation.x = u.bd.rotation.x = -2.8; u.bi.rotation.z = u.bd.rotation.z = Math.sin(b * Math.PI) * .4; },
    (u, g, b) => { const v = b % 4, k = v < 2 ? v / 2 : 0; g.rotation.y += (k * k * (3 - 2 * k)) * 6.2832; g.position.y += Math.abs(Math.sin(b * Math.PI)) * .12; u.bi.rotation.z = -1.35; u.bd.rotation.z = 1.35; },
    (u, g, b) => { const s = Math.sin(b * Math.PI); g.rotation.z = s * .13; u.bi.rotation.z = -.9 + s * .8; u.bd.rotation.z = .9 + s * .8; u.bi.rotation.x = u.bd.rotation.x = -.5; u.pi.rotation.z = u.pd.rotation.z = s * .12; },
    (u, g, b) => { const k = Math.sin(b * Math.PI), i = Math.floor(b) % 2; (i ? u.pi : u.pd).rotation.x = -Math.abs(k) * 1.1; g.position.y += Math.abs(k) * .14; (i ? u.bd : u.bi).rotation.x = -Math.abs(k) * 1.5; },
    (u, g, b) => { const q = Math.floor(b) % 4; g.rotation.y += [.5, .5, -.5, -.5][q]; u.bd.rotation.x = q % 2 ? -.6 : -2.6; u.bd.rotation.z = q % 2 ? .5 : -.5; u.bi.rotation.z = -.7; g.position.y += Math.abs(Math.sin(b * Math.PI)) * .1; }
  ];
  function quieto(g) { const u = g.userData; g.rotation.x = g.rotation.z = 0; for (const k of ['bi', 'bd', 'pi', 'pd']) u[k].rotation.z = 0; }
  function pose(g, n, b = Musica.golpe()) { const f = PASOS[n - 2]; if (!f) return; const u = g.userData; quieto(g); for (const k of ['bi', 'bd', 'pi', 'pd']) u[k].rotation.x = 0; f(u, g, b); }

  function construir({ H, x, z, malla, local, mesa, luces, cil, letrero }) { // la llama Lugares.construir
    const { g, T } = H, y = .2, P = LADO * T1 / 2, zc = z + 2; bailarines = []; haces = []; parlantes = []; mio = 0; sitio = { x, z: zc, y, r: P };
    const col = [0xff4fa0, 0x5ac8ff, 0xffd23f, 0x7dff9a, 0xa877ff, 0xff8c42];
    malla([caja(43, .08, 43, 0, .04, 0, 0x3a2f63), caja(P * 2 + 1.4, .1, P * 2 + 1.4, 0, .07, 2, 0xf4f1ff)], x, y, z);
    losas = new THREE.InstancedMesh(new THREE.BoxGeometry(T1 - .1, .08, T1 - .1), new THREE.MeshBasicMaterial(), LADO * LADO); { const m = new THREE.Matrix4(), c = new THREE.Color(); for (let i = 0; i < LADO * LADO; i++) { losas.setMatrixAt(i, m.makeTranslation(x + (i % LADO - LADO / 2 + .5) * T1, y + .12, zc + (Math.floor(i / LADO) - LADO / 2 + .5) * T1)); losas.setColorAt(i, c.setHex(col[i % 6])); } } losas.frustumCulled = false; g.add(losas);
    // Arcos con la bola de espejos en el centro
    const arco = []; for (const s of [-1, 1]) arco.push(cil(.22, .28, 9, s * (P + 1.2), 4.5, 0, 0xb9c0d8, 10)); arco.push(caja(P * 2 + 2.8, .35, .35, 0, 9, 0, 0xb9c0d8), cil(.04, .04, 1.4, 0, 8.2, 0, 0xffffff, 6)); malla(arco, x, y, zc);
    bolaD = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 2).toNonIndexed(), new THREE.MeshPhongMaterial({ color: 0xe8ecff, flatShading: true, shininess: 140, specular: 0xffffff, envMap: G.cubo, reflectivity: .6 })); bolaD.geometry.computeVertexNormals(); bolaD.position.set(x, y + 6.7, zc); g.add(bolaD);
    for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.ConeGeometry(1.3, 9, 14, 1, true).translate(0, -4.5, 0), new THREE.MeshBasicMaterial({ color: col[k], transparent: true, opacity: T.noche ? .26 : .17, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(x + (k % 3 - 1) * 5.6, y + 8.9, zc); g.add(m); haces.push(m); }
    // Tarima con el DJ
    malla([caja(15, 1, 5, 0, .5, 0, 0x22304f, null, .08), caja(15.1, .16, 5.1, 0, .98, 0, 0xff4fa0), caja(4.4, 1.2, 1.3, 0, 1.6, -1.2, 0x5b3cc4, null, .08), cil(.5, .5, .08, -1.1, 2.24, -1.2, 0x17213a, 20), cil(.5, .5, .08, 1.1, 2.24, -1.2, 0x17213a, 20), caja(.6, .1, .8, 0, 2.24, -1.2, 0x5ac8ff)], x, y, z + 17.5); Ciudad.edificios.push({ x0: x - 7.6, x1: x + 7.6, z0: z + 15, z1: z + 20, alto: y + 2.6 });
    const l = letrero('💃 LA DISCO 🕺', '#d6257e', 14, 2.4); l.position.set(x, y + 5.2, z + 19.8); l.rotation.y = Math.PI; g.add(l); malla([cil(.15, .15, 6, -6.6, 3, 0, 0xb9c0d8, 8), cil(.15, .15, 6, 6.6, 3, 0, 0xb9c0d8, 8)], x, y, z + 20); const l2 = letrero('💃 LA DISCO 🕺', '#d6257e', 11, 1.9); l2.position.set(x, y + 4.4, z - 21); l2.rotation.y = Math.PI; g.add(l2); malla([cil(.15, .15, 5.4, -5.2, 2.7, 0, 0xb9c0d8, 8), cil(.15, .15, 5.4, 5.2, 2.7, 0, 0xb9c0d8, 8)], x, y, z - 20.9);
    for (const s of [-1, 1]) { const m = malla([caja(2.4, 4, 2, 0, 2, 0, 0x17213a, null, .1), { g: new THREE.CylinderGeometry(.85, .85, .1, 22), r: [Math.PI / 2, 0, 0], p: [0, 1.3, -1.02], c: 0x5b6480 }, { g: new THREE.CylinderGeometry(.35, .35, .14, 18), r: [Math.PI / 2, 0, 0], p: [0, 1.3, -1.05], c: 0xffd23f }, { g: new THREE.CylinderGeometry(.5, .5, .1, 18), r: [Math.PI / 2, 0, 0], p: [0, 2.95, -1.02], c: 0x5b6480 }], x + s * 9.6, y, z + 17); parlantes.push(m); Ciudad.edificios.push({ x0: x + s * 9.6 - 1.2, x1: x + s * 9.6 + 1.2, z0: z + 16, z1: z + 18, alto: y + 4 }); }
    const persona = (px, py, pz, a, k) => { const v = crearPersona({ camisa: col[k % 6], pantalon: [0x35507a, 0x5b3cc4, 0x23252f][k % 3], piel: [0xffd9b8, 0xb97a50, 0xe8b48a, 0x7c4c30][k % 4], pelo: [0x2e221e, 0xe3b04b, 0x6b3f22][k % 3], largo: k % 2 === 1 }); v.position.set(px, py, pz); v.rotation.y = a; g.add(v); return { g: v, x: px, y: py, z: pz, a, n: 2 + k % PASOS.length, d: k * .13 }; };
    dj = persona(x, y + 1, z + 18, Math.PI, 4); dj.n = 3; [[-6.6, -4.5], [6.4, -5.5], [-6.8, 3.6], [6.7, 2.4], [-3.4, 6.6], [3.6, 6.7]].forEach(([a, b], k) => bailarines.push(persona(x + a, y + .1, zc + b, Math.atan2(-a, -b), k)));
    local(x - 13, z - 15, 1, y, { tipo: 'comida', carta: 'fiesta', nombre: 'Limonadas', ico: '🍋', color: 0x2fbf71 }); local(x + 13, z - 15, 1, y, { tipo: 'ropa', nombre: 'Brillo y Estilo', ico: '✨', color: 0x9b5de5, grupos: ['conjunto', 'vestido', 'cabeza', 'lentes', 'camisa', 'pantalon', 'zapato', 'espalda'] });
    mesa(x - 15.5, z - 3, y, 0x2fbf71); mesa(x - 15.5, z + 6, y, 0xffd23f); mesa(x + 15.5, z - 3, y, 0xff70a6); mesa(x + 15.5, z + 6, y, 0x3a86ff);
    // Cuerda alrededor: a pie se entra por el centro de cada lado; los carros se quedan afuera
    const c = []; for (const s of [-1, 1]) for (const m of [-1, 1]) { const u = m * 11.4; c.push(caja(20.6, .12, .12, u, .95, s * 21.7, 0xff4fa0), caja(.12, .12, 20.6, s * 21.7, .95, u, 0xff4fa0)); for (const q of [1.1, 8, 15, 21.7]) c.push(cil(.12, .16, 1.15, m * q, .57, s * 21.7, 0xffd23f, 8), cil(.12, .16, 1.15, s * 21.7, .57, m * q, 0xffd23f, 8)); Ciudad.edificios.push({ x0: x + u - 10.3, x1: x + u + 10.3, z0: z + s * 21.7 - .1, z1: z + s * 21.7 + .1, alto: y + 1 }, { x0: x + s * 21.7 - .1, x1: x + s * 21.7 + .1, z0: z + u - 10.3, z1: z + u + 10.3, alto: y + 1 }); }
    malla([...c, ...luces(-20, 20, -8, 0)], x, y, z);
  }

  const enPista = () => { const j = J.jugador; return !!sitio && !J.vehiculo && !J.carrera && !j.sentado && !Lugares.montado() && Math.max(Math.abs(j.x - sitio.x), Math.abs(j.z - sitio.z)) < sitio.r + .5 && j.y < 3; };
  function parar() { if (!mio) return; mio = combo = 0; quieto(J.jugador.g); $('ritmo').classList.add('oculto'); }
  // Cada toque cambia de paso. Si cae con el golpe de la música, suma
  function bailar() {
    if (!enPista()) return; const b = Musica.golpe(), seg = 60 / Musica.cancion.bpm, lejos = Math.abs(b - Math.round(b)) * seg, bien = lejos < .17 && b - ultimo > .6; ultimo = b;
    if (!mio) { mio = 2; J.cam.lib = 0; J.aviso('🕺 Toca BAILAR con el ritmo del tambor'); } else mio = 2 + (mio - 1) % PASOS.length;
    combo = bien ? combo + 1 : 0; const q = $('ritmo'); q.textContent = !bien ? '👂 Escucha el tambor' : combo > 1 ? `🔥 ${combo} con ritmo` : '✨ ¡Con ritmo!'; q.classList.remove('oculto');
    if (bien) { const j = J.jugador; J.estallido(j.x, j.y + 2.2, j.z, [0xff4fa0, 0x5ac8ff, 0xffd23f], 6, 3); if (combo % 12 === 0) premio(); }
  }
  function premio() { // hasta 40 monedas al día
    const g = J.guardado, hoy = new Date().toLocaleDateString('sv'); if (!g.baile || g.baile.dia !== hoy) g.baile = { dia: hoy, n: 0 }; const n = Math.min(5, 40 - g.baile.n); Sonido.moneda(); if (n > 0) { g.baile.n += n; J.ganar(n); J.aviso(`🕺 ¡Qué ritmo! +${n} 🪙`); } else J.aviso('🕺 ¡Eres una estrella del baile!');
  }
  function paso(dt, t) {
    if (!sitio) return; const o = J.vehiculo || J.jugador, d = Math.hypot(o.x - sitio.x, o.z - sitio.z), p = J.camara.position, cerca = Math.hypot(p.x - sitio.x, p.z - sitio.z) < 110; Musica.volumen(J.carrera || !J.jugando ? 0 : d > 88 ? 0 : Math.pow(Math.min(1, (88 - d) / 62), 1.6));
    losas.visible = bolaD.visible = cerca; haces.forEach(h => { h.visible = cerca; }); for (const v of [...bailarines, dj]) v.g.visible = cerca; if (!cerca) { parar(); return; }
    const b = Musica.golpe(), n = Math.floor(poco ? b / 4 : b), e = 1 - b % 1; bolaD.rotation.y = t * .5; haces.forEach((h, k) => { h.rotation.z = Math.sin(t * .7 + k * 1.3) * .5; h.rotation.x = Math.cos(t * .55 + k * 2.1) * .45; }); parlantes.forEach(q => q.scale.setScalar(1 + e * e * .035));
    if (n !== golpeAntes) { golpeAntes = n; const c = new THREE.Color(), col = [0xff4fa0, 0x5ac8ff, 0xffd23f, 0x7dff9a, 0xa877ff, 0xff8c42], f = Math.floor(n / 16) % 4; for (let i = 0; i < LADO * LADO; i++) { const a = i % LADO, q = Math.floor(i / LADO), k = f === 0 ? a + q + n : f === 1 ? Math.floor(Math.hypot(a - 4.5, q - 4.5)) - n + 600 : f === 2 ? (a >> 1) + (q >> 1) * 2 + n : a * 3 + q * 5 + n; losas.setColorAt(i, c.setHex(col[(k % 6 + 6) % 6]).multiplyScalar((a + q + n) % 2 ? .78 : 1)); } losas.instanceColor.needsUpdate = true; }
    for (const v of [...bailarines, dj]) { v.g.position.set(v.x, v.y, v.z); v.g.rotation.set(0, v.a, 0); pose(v.g, v === dj ? 3 : 2 + (v.n + Math.floor(b / 16)) % PASOS.length, b + v.d); }
    if (d < 40 && Musica.sonando && anunciada !== Musica.cancion.nombre) { anunciada = Musica.cancion.nombre; J.aviso(`🎵 Suena: ${Musica.cancion.nombre} ${Musica.cancion.ico}`); }
    const j = J.jugador; if (mio && (!enPista() || Math.hypot(J.ctl.x, J.ctl.y) > .4 || !j.piso)) parar();
    if (mio) { j.g.position.set(j.x, j.y + .1, j.z); j.g.rotation.set(0, j.a, 0); pose(j.g, mio, b); if (J.cam.lib <= 0) J.cam.giro += J.difAng(j.a + Math.PI + Math.sin(t * .35) * .6, J.cam.giro) * (1 - Math.exp(-1.6 * dt)); if (b - ultimo > 8) $('ritmo').classList.add('oculto');
      if (Lugares.amigoAlLado()) { juntos += dt; if (juntos > 20) { juntos = 0; J.ganar(ECONOMIA.paseo); Sonido.moneda(); J.aviso(`🤝 ¡Baile con amigos! +${ECONOMIA.paseo} 🪙`); } } }
    const bt = $('b-bailar'), si = enPista(); bt.classList.toggle('oculto', !si); if (si) bt.style.setProperty('--golpe', (1 + (poco ? 0 : e * e * e * .14)).toFixed(3));
  }
  return { PASOS, construir, paso, pose, quieto, bailar, parar, miPaso: () => mio, get sitio() { return sitio; }, get combo() { return combo; }, preparar(j) { J = j; Motor.en("ciudad", () => { parar(); $("b-bailar").classList.add("oculto"); if (Ciudad.circuito) { sitio = null; Musica.volumen(0); } }); $('b-bailar').addEventListener('pointerdown', e => { e.preventDefault(); bailar(); }); } };
})();
