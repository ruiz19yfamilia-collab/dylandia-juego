'use strict';
// Carreras de fantasía: pistas en el cielo con rampas gigantes. En el aire se vuela, se pasa por aros y se hacen piruetas que llenan el nitro.
// Aquí los choques no dañan el carro.
// Para agregar una pista: una fila en LISTA. "esquinas" son [x, z, radio]; la primera es la salida (radio 0). En cada recta larga sale sola una rampa gigante.
// "g" es la gravedad (la ciudad usa 20: más bajo = más vuelo), "zig" cuánto se separan los aros hacia los lados y "tema" los colores que cambian de la ciudad base.
const Fantasia = (() => {
  const VEL = 40, SUBE = 10.5, LARGO = 34, ANCHO = 17.6, FIN = SUBE + LARGO, altura = r => r.alto || 9, sube = r => VEL * altura(r) / LARGO, TOPE = 7.4; // flechas turbo, luego la rampa; el vuelo empieza en FIN
  const LISTA = [
    { id: 'f_arco', nombre: 'Pista Arcoíris', ico: '🌈', nivel: 'Fácil 😀', base: 'dilania', vueltas: 2, reto: 1, vel: 25, premio: 45, pide: 'arranque', g: 12, zig: 0, adorno: 'arco', pista: 'Una pista de colores sobre las nubes.',
      esquinas: [[0, 155, 0], [155, 155, 48], [155, -155, 48], [-155, -155, 48], [-155, 155, 48]], carriles: [0xff7b8f, 0xffb36b, 0xffe27a, 0x8fe39a, 0x7cc4ff, 0xc09bff],
      tema: { cielo: [0xfff0fa, 0x9fd4ff, 0x4f86f0], mar: [0xffffff, 0xcfe4ff], niebla: 0xf6eefc, arena: 0xe9eefb, pasto: 0xe3ebfa, hombro: 0xffffff, hueco: ['#4aa3ff', '#a8dcff'], hojas: [0xffffff, 0xffe3f2, 0xe2f0ff] } },
    { id: 'f_dulce', nombre: 'Mundo de Dulces', ico: '🍭', nivel: 'Media 😎', base: 'dilania', vueltas: 1, reto: .985, vel: 27, premio: 55, pide: 'manejo', g: 12, zig: 4, adorno: 'dulce', pista: 'Vuela sobre los ríos de chocolate.',
      esquinas: [[0, 160, 0], [168, 160, 45], [168, 60, 45], [-95, 60, 45], [-95, -40, 45], [168, -40, 45], [168, -145, 45], [-165, -145, 45], [-165, 160, 45]],
      tema: { cielo: [0xffe6f2, 0xffb3d8, 0xa274e6], mar: [0xe0a56c, 0x7a4426], niebla: 0xffdcec, arena: 0xfff0cf, pasto: 0xffb0d2, hombro: 0xfff4e0, calle: 0x7d5140, hueco: ['#5a2f1c', '#8a4e2e'], hojas: [0xff5d8f, 0x7ce0c3, 0xffd23f, 0x9b5de5, 0xff8c42] } },
    { id: 'f_luna', nombre: 'Ruta de las Estrellas', ico: '🚀', nivel: 'Difícil 🔥', base: 'neon', vueltas: 2, reto: .97, vel: 28, premio: 70, pide: 'velocidad', g: 10, zig: 5, adorno: 'luna', pista: 'En el espacio pesas menos: ¡los saltos duran más!',
      esquinas: [[0, 160, 0], [160, 160, 45], [160, -165, 26], [105, -165, 28], [0, 78, 23], [-105, -165, 28], [-160, -165, 26], [-160, 160, 45]],
      tema: { cielo: [0x4a2f8c, 0x1d1450, 0x070420], mar: [0x3a2a86, 0x0b0828], niebla: 0x2f2066, sol: [0xd0d6ff, .8], ambiente: [0xb0aeff, 0x5f4a98, .85], arena: 0x5d5290, pasto: 0x7468a8, hombro: 0x4b4180, calle: 0x363a62, hueco: ['#0a0626', '#251a5c'], hojas: [0x5ff0ff, 0xff7be0, 0xa98bff] } }
  ];
  const COLORES = [0xff4d6d, 0xff9a3d, 0xffd83d, 0x3ddc84, 0x3aa0ff, 0xa66bff];
  let J, aros = [], flota = [], sembrado = null;

  // De las esquinas a una curva con rectas de verdad: las rampas las necesitan derechas
  function trazar(r) {
    const E = r.esquinas, n = E.length, fino = [[E[0][0], E[0][1]]], rectas = []; let x = E[0][0], z = E[0][1], d = 0;
    for (let i = 1; i <= n; i++) {
      const B = E[i % n], A = E[i - 1], ux = B[0] - A[0], uz = B[1] - A[1], u = Math.hypot(ux, uz), dx = ux / u, dz = uz / u; let t = 0, giro = 0, wx = dx, wz = dz;
      if (i < n) { const C = E[(i + 1) % n], w = Math.hypot(C[0] - B[0], C[1] - B[1]); wx = (C[0] - B[0]) / w; wz = (C[1] - B[1]) / w; giro = Math.atan2(dx * wz - dz * wx, dx * wx + dz * wz); t = B[2] * Math.tan(Math.abs(giro) / 2); }
      const px = B[0] - dx * t, pz = B[1] - dz * t, largo = Math.hypot(px - x, pz - z); rectas.push({ d, largo, x, z, dx, dz, salida: i === 1 || i === n }); fino.push([px, pz]); d += largo; x = px; z = pz;
      if (!t) continue; const s = Math.sign(giro), cx = px - dz * s * B[2], cz = pz + dx * s * B[2], k = Math.ceil(Math.abs(giro) * B[2]); // centro del arco
      for (let j = 1; j <= k; j++) { const a = giro * j / k, c = Math.cos(a), q = Math.sin(a), rx = px - cx, rz = pz - cz; fino.push([cx + rx * c - rz * q, cz + rx * q + rz * c]); } d += Math.abs(giro) * B[2]; [x, z] = fino[fino.length - 1];
    }
    const N = Math.round(d / 2), VY = sube(r), T = (VY + Math.sqrt(VY * VY + 2 * r.g * (altura(r) + .2))) / r.g; r.cae = FIN + VEL * T; r.tVuelo = T; r.tema.gravedad = r.g; r.tema.subida = Math.max(11, VY * 1.04);
    r.vuelos = rectas.filter(q => !q.salida && q.largo > r.cae + 22).flatMap(q => Array.from({ length: Math.floor((q.largo + 4) / (r.cae + 26)) || 1 }, (_, k) => { const m = 4 + k * (r.cae + 26); return { x: q.x + q.dx * m, z: q.z + q.dz * m, dx: q.dx, dz: q.dz, s: (q.d + m) * N * 2 / d }; })); // en una recta muy larga caben dos saltos
    return fino;
  }
  const enVuelo = (r, s) => { for (const q of r.vuelos || []) { const d = ((s - q.s) % r.L + r.L) % r.L; if (d < r.cae + 8) return d; } return -1; };
  // Altura de la rampa o del vuelo a una distancia de las flechas
  const alto = (r, d) => { if (d < SUBE || d > r.cae) return 0; if (d <= FIN) return .2 + altura(r) * (d - SUBE) / LARGO; const t = (d - FIN) / VEL; return Math.max(0, .2 + altura(r) + sube(r) * t - r.g / 2 * t * t); };
  const hueco = r => [FIN + .5, r.cae - 15]; // entre la rampa y la zona de caer no hay pista
  // Tramos de pista [desde, hasta] en pasos de 2 metros, sin los huecos
  function tramos(r) { const N = r.p.length, l = []; let i = 0; for (const q of r.vuelos) { l.push([i, Math.round((q.s + hueco(r)[0]) / 2)]); i = Math.round((q.s + hueco(r)[1]) / 2); } l.push([i, N]); return l; }

  // ---------- Construir ----------
  function construir(H) { // la llama Circuitos.crear
    const { g, r, T, lamb, copias, lejos, al, elige } = H, ALTO = altura(r), astros = r.adorno === 'luna' || T.estrellas; aros = []; flota = []; const [h0, h1] = hueco(r), largo = h1 - h0;
    const malla = (p, x, y, z, a = 0, mat = matMate) => { const m = new THREE.Mesh(juntar(p), mat); m.position.set(x, y, z); m.rotation.y = a; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    const texHueco = G.tex(128, 256, (x, w, h) => { const [a, b] = T.hueco, l = x.createLinearGradient(0, 0, w, 0); l.addColorStop(0, b); l.addColorStop(.2, a); l.addColorStop(.8, a); l.addColorStop(1, b); x.fillStyle = l; x.fillRect(0, 0, w, h); for (let k = 0; k < (astros ? 90 : 26); k++) { x.globalAlpha = astros ? .9 : .22; x.fillStyle = '#fff'; x.beginPath(); const X = Math.random() * w, Y = Math.random() * h; astros ? x.arc(X, Y, Math.random() * 1.3 + .3, 0, 7) : x.ellipse(X, Y, 8 + Math.random() * 14, 1.6, 0, 0, 7); x.fill(); } x.globalAlpha = 1; });
    const matHueco = new THREE.MeshBasicMaterial({ map: texHueco, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), matLuz = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x555555 });
    const tiras = r.tiras || r.carriles || (r.adorno === 'dulce' ? [0xff5d8f, 0xffffff, 0xff5d8f, 0xffffff, 0xff5d8f, 0xffffff] : [0x2c3fae, 0x3a52d8, 0x5a7bff, 0x5a7bff, 0x3a52d8, 0x2c3fae]), pend = Math.atan(ALTO / LARGO), bordes = [];
    const rampa = tiras.map((c, k) => perfilEn([[-LARGO / 2, 0], [LARGO / 2, 0], [LARGO / 2, ALTO]], ANCHO / 6, c, (k - 2.5) * ANCHO / 6));
    for (const s of [-1, 1]) rampa.push(caja(.6, .5, Math.hypot(LARGO, ALTO), s * (ANCHO / 2 - .1), ALTO / 2 + .2, 0, 0xffd83d, [-pend, 0, 0], -1)); for (let k = 1; k < 6; k++) for (const s of [-1, 1]) rampa.push(caja(3.4, .1, .9, s * 1.3, k * ALTO / 6 + .08, -LARGO / 2 + k * LARGO / 6, 0xffffff, [-pend, s * .55, 0], -1));
    const flechas = [caja(16, .08, 9, 0, .04, 0, 0x26305c, null, -1)]; for (let k = 0; k < 3; k++) for (const x of [-5, 0, 5]) for (const s of [-1, 1]) flechas.push(caja(2.6, .12, .8, x + s * .95, .07, -2.8 + k * 2.7, k % 2 ? 0x26e0ff : 0x3dffa0, [0, s * .62, 0], -1));
    r.vuelos.forEach((q, n) => {
      const a = Math.atan2(q.dx, q.dz), en = (d, l = 0) => [q.x + q.dx * d - q.dz * l, q.z + q.dz * d + q.dx * l]; let [x, z] = en(5); malla(flechas, x, 0, z, a, matLuz);
      [x, z] = en(SUBE + LARGO / 2); malla(rampa, x, .02, z, a); Ciudad.rampas.push({ x, z, dx: q.dx, dz: q.dz, largo: LARGO, ancho: ANCHO, alto: ALTO - .2 });
      [x, z] = en((h0 + h1) / 2); const m = new THREE.Mesh(new THREE.PlaneGeometry(24, largo).rotateX(-Math.PI / 2), matHueco); m.position.set(x, -.03, z); m.rotation.y = a; g.add(m);
      for (let d = h0; d < h1; d += 5) for (const s of [-1, 1]) { const [X, Z] = en(d + al(-1, 1), s * al(11.6, 13.4)); bordes.push({ x: X, z: Z, y: -.1, sx: al(1.8, 3), sy: al(.7, 1.3), sz: al(2, 3.4), r: a }); }
      const p = []; for (let k = 0; k < 5; k++) p.push(caja(15, .05, 2.2, 0, .03, -8 + k * 4, COLORES[(k + n) % 6], null, -1)); [x, z] = en(r.cae); malla(p, x, 0, z, a);
      // Aros en el camino exacto del vuelo
      const K = 5; for (let k = 0; k < K; k++) { const t = r.tVuelo * (.14 + k * .17), l = r.zig * [0, 1, 0, -1, 0][k] * (n % 2 ? -1 : 1), d = FIN + VEL * t, c = COLORES[k % 6], o = new THREE.Mesh(new THREE.TorusGeometry(4, .34, 10, 32), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .5 })); [x, z] = en(d, l); o.position.set(x, alto(r, d) + .8, z); o.rotation.y = a; g.add(o); aros.push({ m: o, q, d, l, y: alto(r, d), c, brillo: 0 }); }
    });
    copias(new THREE.IcosahedronGeometry(1, 1), lamb(r.adorno === 'arco' ? 0xffffff : T.hombro), bordes);
    Epicas.construir(H, r, (q, d) => [q.x + q.dx * d, q.z + q.dz * d], alto, FIN, VEL);
    // El adorno grande va donde haya más campo; los demás flotan alrededor de la isla
    let mejor = [0, 0, 0]; for (let x = -130; x <= 130; x += 10) for (let z = -130; z <= 130; z += 10) { const d = lejos(x, z); if (d > mejor[0]) mejor = [d, x, z]; } const [campo, cx, cz] = mejor, k = Math.min(1.5, (campo - 12) / 24);
    if (k > .35) { const m = malla(ADORNOS[r.adorno](), cx, 0, cz, al(0, 6)); m.scale.setScalar(k); Ciudad.arboles.push({ x: cx, z: cz, r: 13 * k }); H.ocupado = [cx, cz, 17 * k]; }
    const lejanos = FLOTAN[r.adorno]; for (let i = 0; i < 8; i++) { const an = i / 8 * 6.283 + .3, R = 262 + (i % 3) * 22, m = malla(lejanos[i % lejanos.length](i), Math.sin(an) * R, 26 + (i * 17) % 34, Math.cos(an) * R, an + Math.PI, astros ? matLuz : matMate); m.castShadow = false; flota.push({ m, y: m.position.y, k: i }); }
  }
  const cil = (a, b, h, x, y, z, c, r) => ({ g: new THREE.CylinderGeometry(a, b, h, 14), p: [x, y, z], c, r }), cono = (a, h, x, y, z, c) => ({ g: new THREE.ConeGeometry(a, h, 14), p: [x, y, z], c }), dona = (R, t, x, y, z, c, r, arco = 6.2832) => ({ g: new THREE.TorusGeometry(R, t, 10, 26, arco), p: [x, y, z], c, r });
  const ADORNOS = {
    arco: () => { const p = [caja(14, 9, 12, 0, 4.5, 0, 0xfff3fb, null, .3), caja(3.4, 5, .6, 0, 2.5, 6, 0x9b5de5, null, .2)]; for (const [x, z, h, c] of [[-8, 6, 13, 0xff70a6], [8, 6, 13, 0x7cc4ff], [-8, -6, 16, 0xffd23f], [8, -6, 16, 0x8fe39a], [0, 0, 22, 0xc09bff]]) p.push(cil(2.5, 2.7, h, x, h / 2, z, 0xffffff), cono(3.5, 6, x, h + 3, z, c), cil(.1, .1, 2, x, h + 7, z, 0xffffff), bola(.5, x, h + 8, z, 0xffd23f, 2)); for (let i = 0; i < 9; i++) p.push(bola(4.6, Math.cos(i * .7) * 13, .6, Math.sin(i * .7) * 13, 0xffffff, 2)); return p; },
    dulce: () => { const p = []; [[11, 5, 0xffe9c9], [8, 5, 0xff9ecb], [5, 4.5, 0xfff7ef]].reduce((y, [R, h, c]) => { p.push(cil(R, R, h, 0, y + h / 2, 0, c)); for (let i = 0; i < R * 2.4; i++) { const a = i / (R * 2.4) * 6.283; p.push(bola(1.15, Math.cos(a) * R, y + h, Math.sin(a) * R, 0xffffff, 1)); } return y + h; }, 0); for (let i = 0; i < 5; i++) { const a = i * 1.257, x = Math.cos(a) * 3, z = Math.sin(a) * 3; p.push(cil(.35, .35, 3, x, 16, z, COLORES[i]), bola(.6, x, 18, z, 0xffd23f, 1)); } p.push(bola(1.5, 0, 16, 0, 0xee2f4f, 2)); return p; },
    luna: () => [cil(3.2, 4, 16, 0, 12, 0, 0xf2f4ff), cono(3.2, 7, 0, 23.5, 0, 0xff4d6d), dona(1.6, .4, 0, 15, 3.4, 0xffd83d, [0, 0, 0]), { g: new THREE.SphereGeometry(1.5, 14, 10), p: [0, 15, 3], c: 0x5ff0ff }, ...[0, 1, 2, 3].map(i => caja(.7, 7, 4.6, Math.sin(i * 1.571) * 5, 5, Math.cos(i * 1.571) * 5, 0xff4d6d, [0, i * 1.571, 0], -1)), cil(3, 2, 2, 0, 3, 0, 0x4b4f73), cil(11, 12, .8, 0, .4, 0, 0x8f86c9), ...[0, 1, 2, 3, 4, 5].map(i => bola(.8, Math.cos(i * 1.047) * 10.5, 1.2, Math.sin(i * 1.047) * 10.5, i % 2 ? 0x5ff0ff : 0xff7be0, 2))]
  };
  const globo = i => { const p = [{ g: new THREE.SphereGeometry(8, 18, 14).scale(1, 1.15, 1), p: [0, 0, 0], c: COLORES[i % 6] }, dona(8.05, .6, 0, 0, 0, 0xffffff, [Math.PI / 2, 0, 0]), caja(3.4, 2.6, 3.4, 0, -14, 0, 0xb07840)]; for (const a of [-1, 1]) for (const b of [-1, 1]) p.push(caja(.18, 6, .18, a * 2, -10.4, b * 2, 0xffffff, null, -1)); return p; };
  const arcoiris = () => [...COLORES.map((c, k) => dona(34 - k * 2.6, 1.35, 0, -16, 0, c, [0, 0, 0], Math.PI)), ...[-1, 1].flatMap(s => [0, 1, 2].map(k => bola(7 - k, s * (27 + (k - 1) * 7), -16, (k - 1) * 3, 0xffffff, 2)))];
  const FLOTAN = {
    arco: [arcoiris, globo, globo, globo],
    dulce: [() => { const p = [dona(9, 4.4, 0, 0, 0, 0xe8b06f), dona(9, 4.1, 0, 0, .9, 0xff7db4)]; for (let i = 0; i < 26; i++) { const a = i * 2.4, R = 9 + Math.sin(i * 5) * 2.4; p.push(caja(.5, 1.7, .5, Math.cos(a) * R, Math.sin(a) * R, 4.7, COLORES[i % 6], [0, 0, i], -1)); } return p; }, i => [cil(9, 9, 2.6, 0, 6, 0, COLORES[(i + 2) % 6], [Math.PI / 2, 0, 0]), dona(6, .8, 0, 6, 1.4, 0xffffff), dona(2.6, .8, 0, 6, 1.4, 0xffffff), cil(.8, .8, 24, 0, -14, 0, 0xffffff)], i => [...globo(i + 1)]],
    luna: [() => [{ g: new THREE.SphereGeometry(13, 22, 16), p: [0, 0, 0], c: 0xffb36b }, { g: new THREE.TorusGeometry(20, 2.4, 2, 44).scale(1, 1, .3), p: [0, 0, 0], c: 0xffe6b0, r: [1.25, 0, .3] }], () => [{ g: new THREE.SphereGeometry(9, 20, 14), p: [0, 0, 0], c: 0x4fb7ff }, bola(4.4, 4, 4, 4.6, 0x3ddc84, 2), bola(3.6, -5, -2, 5, 0x3ddc84, 2)], () => [cil(9, 9, 1.8, 0, 0, 0, 0xb9c2e8), { g: new THREE.SphereGeometry(4.6, 16, 10), p: [0, 1.6, 0], c: 0x5ff0ff }, ...[0, 1, 2, 3, 4, 5].map(i => bola(.9, Math.cos(i * 1.047) * 7.4, -.9, Math.sin(i * 1.047) * 7.4, 0xffd83d, 1))], () => [{ g: new THREE.SphereGeometry(7, 18, 12), p: [0, 0, 0], c: 0xff7be0 }, dona(7.1, .8, 0, 0, 0, 0xffffff, [1.4, .3, 0])]]
  };
  // En lugar de árboles: nubes, chupetas o cristales
  function plantas(tipo, copias, lamb, troncos, copas) {
    if (Epicas.PLANTAS[tipo]) return Epicas.PLANTAS[tipo](copias, lamb, troncos, copas);
    if (tipo === 'arco') return copias(juntar([bola(1.7, 0, .2, 0, 0xffffff, 1), bola(1.3, 1.6, 0, .3, 0xffffff, 1), bola(1.2, -1.5, 0, -.2, 0xffffff, 1), bola(1, .2, 0, 1.4, 0xffffff, 1)]), matMate, copas.map(o => ({ ...o, y: .3 })), true);
    if (tipo === 'dulce') { copias(new THREE.CylinderGeometry(.16, .16, 3.4, 8), lamb(0xffffff), troncos, true); return copias(juntar([cil(1.5, 1.5, .5, 0, 0, 0, 0xffffff, [Math.PI / 2, 0, 0])]), matMate, copas, true); }
    copias(juntar([{ g: new THREE.ConeGeometry(.7, 3.4, 5), p: [0, 1.2, 0], c: 0xffffff }, { g: new THREE.ConeGeometry(.45, 2.2, 5), r: [0, 0, -.5], p: [.8, .6, .2], c: 0xffffff }, { g: new THREE.ConeGeometry(.4, 1.8, 5), r: [.4, 0, .5], p: [-.7, .4, 0], c: 0xffffff }]), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x4a2f7a }), copas.map(o => ({ ...o, y: 0 })), true);
  }

  // ---------- Volar ----------
  function volar(v, dt, r, c, mio) {
    let q = null, d = 0, l = 0; for (const o of r.vuelos) { d = (v.x - o.x) * o.dx + (v.z - o.z) * o.dz; l = (v.x - o.x) * -o.dz + (v.z - o.z) * o.dx; if (d > -1 && d < r.cae + 14 && Math.abs(l) < 15) { q = o; break; } }
    const w = v.salto; if (!q) { if (w && v.piso !== false) { v.salto = null; if (mio) caer(v, w, c); v.rolido = v.voltea = 0; } return; }
    const rumbo = Math.atan2(q.dx, q.dz), f = v.vx * q.dx + v.vz * q.dz, bien = Math.cos(difAng(rumbo, v.a)) > .5;
    const [h0, h1] = hueco(r);
    if (v.piso !== false && d < FIN) { // flechas y rampa: el turbo es igual para todos, así todos llegan al otro lado
      if (bien && f > 1 && Math.abs(l) < ANCHO / 2 && (d < SUBE || v.y > .3)) {
        if (!w || w.q !== q) { v.salto = { q, t: 0, aros: 0, d, l, y: v.y, truco: false, giro: mio ? 0 : Math.floor(Math.random() * 3), meta: (Math.random() - .5) * 10 }; if (mio) { Sonido.pito('cohete'); J.sacudir(.3); if (!volar.dicho) { volar.dicho = 1; J.aviso('🤸 ⬅️ ➡️ o FRENO: ¡piruetas!'); } } }
        v.empuje = .15; v.empujeV = VEL; v.giroV = 0; v.a += difAng(rumbo, v.a) * suave(9, dt);
      }
      return;
    }
    if (v.piso === false && w && w.q === q) {
      w.t += dt; v.empuje = 0; v.giroV = 0; v.a += difAng(rumbo, v.a) * suave(6, dt);
      // Se puede planear hacia los lados sin salirse de la pista
      const x = J.ctl.x, quiere = mio ? (Math.abs(x) > .15 ? x * 10 : 0) : lim((w.meta - l) * 2, -5, 5), lat = l > TOPE ? Math.min(quiere, (TOPE - l) * 3) : l < -TOPE ? Math.max(quiere, (-TOPE - l) * 3) : quiere; w.lat = mezcla(w.lat || 0, lat, suave(7, dt)); v.vx = q.dx * f - q.dz * w.lat; v.vz = q.dz * f + q.dx * w.lat;
      if (mio) { Acrobacias.girar(v, w, v.y - Ciudad.suelo(v.x, v.z), dt); for (const a of aros) if (a.q === q && w.d < a.d && d >= a.d && Math.hypot(l - a.l, v.y - a.y) < 4) { w.aros++; a.brillo = 1; Sonido.tono(3 + w.aros); const m = a.m.position; J.estallido(m.x, m.y, m.z, [a.c, 0xffffff], 14, 6); } }
      else { const k = lim(w.t / r.tVuelo * 1.12, 0, 1); v[w.meta > 0 ? 'rolido' : 'voltea'] = -6.2832 * w.giro * k * k * (3 - 2 * k); }
      if (Math.random() < .5) Particulas.lanzar(v.x - q.dx * 2, v.y + .5, v.z - q.dz * 2, 0, 0, 0, COLORES[Math.floor(w.t * 9) % 6], .4, .8, 0);
      w.d = d; w.l = l; return;
    }
    // Si alguien cae en el hueco, rebota como en un trampolín hasta el otro lado
    if (v.piso !== false && d > h0 && d < h1 && v.y < .3) { v.y += .1; v.vy = 9; v.piso = false; const F = Math.max(f, 26), L = lim(-l, -5, 5); v.vx = q.dx * F - q.dz * L; v.vz = q.dz * F + q.dx * L; v.salto = w && w.q === q ? w : { q, t: 0, aros: 0, d, l, giro: 0, meta: 0 }; if (mio) { Sonido.aro(); J.estallido(v.x, 1, v.z, [0xffffff, 0xbfe6ff], 16, 5); } return; }
    if (v.piso !== false && w) { v.salto = null; if (mio) caer(v, w, c); v.rolido = v.voltea = 0; if (!mio) return; v.empuje = 0; }
  }
  // Al caer: los aros y las piruetas llenan el nitro y dan monedas (hasta 20 por carrera)
  function caer(v, w, c) {
    const [tor, vol] = w.truco ? Acrobacias.contar(v) : [0, 0], partes = []; J.estallido(v.x, v.y + 1, v.z, [0xffffff, ...COLORES], 20, 6);
    if (w.aros) partes.push(w.aros >= 5 ? '🎯 ¡Todos los aros!' : `⭕ ${w.aros} aros`); if (tor) partes.push(tor > 1 ? `🌀 ${tor} tornillos` : '🌀 ¡Tornillo!'); if (vol) partes.push(vol > 1 ? `🤸 ${vol} volteretas` : '🤸 ¡Voltereta!');
    if (!partes.length) return; const p = Math.min(20 - (c.aire || 0), w.aros + (tor + vol) * 2); c.aire = (c.aire || 0) + p; if (p) { J.ganar(p); Sonido.moneda(); } const lleno = tor + vol > 0 || w.aros >= 3; if (lleno) v.carga = 1;
    J.aviso(partes.join(' · ') + (p ? ` · +${p} 🪙` : '') + (lleno ? ' · 🔥 ¡Nitro lleno!' : ''));
  }
  function paso(dt, t) {
    const r = Ciudad.circuito, c = J.carrera;
    for (const a of aros) { a.brillo = Math.max(0, a.brillo - dt); a.m.scale.setScalar(1 + (a.brillo ? .3 * a.brillo : Math.sin(t * 3 + a.d) * .025)); a.m.material.emissiveIntensity = a.brillo ? 1.1 : .5; }
    for (const o of flota) { o.m.position.y = o.y + Math.sin(t * .5 + o.k * 1.7) * 2.5; if (r.adorno !== 'arco') o.m.rotation.y += dt * .12; }
    Epicas.paso(dt, t, J.carro, J.estallido); if (!c) return; if (J.carro) volar(J.carro, dt, r, c, true); for (const v of c.rivales) if (v.modo === 'rival') volar(v, dt, r, c, false);
  }
  return { LISTA, ADORNOS, FLOTAN, piezas: { cil, cono, dona, globo }, altura, VEL, FIN, SUBE, trazar, enVuelo, alto, hueco, tramos, construir, plantas, paso, get aros() { return aros; }, preparar: j => { J = j; } };
})();
