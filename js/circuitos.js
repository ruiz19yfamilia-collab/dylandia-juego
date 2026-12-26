'use strict';
// Circuitos profesionales del Gran Premio: cada uno es un mapa aparte, con gradas, público y semáforo.
// Para agregar uno: una línea en LISTA. "puntos" es el recorrido (se une con curvas suaves y sale del primero hacia el segundo),
// "base" es la ciudad de la que toma cielo, luz y plantas, "pide" es la barra del carro que más ayuda ahí "saltos" cuántas rampas lleva
// "centro" es el adorno grande del medio (CENTROS, en epicas.js), "tema" los colores que cambian de la ciudad base
// y "reto" la habilidad del jugador que quedaría a mitad del grupo (más bajo = más difícil).
const BORDE_C = 206; // los circuitos son islas más pequeñas que la ciudad
const Circuitos = (() => {
  const ANCHO_C = 9; // mitad del ancho de la pista
  const LISTA = [
    { id: 'c_sol', nombre: 'Autódromo del Sol', ico: '☀️', nivel: 'Fácil 😀', base: 'dilania', vueltas: 2, reto: 0.99, vel: 29, premio: 40, pide: 'velocidad', pista: 'Rectas largas y curvas abiertas.',
      puntos: [[0, 150], [85, 150], [145, 120], [158, 45], [125, -20], [140, -90], [90, -148], [0, -150], [-95, -150], [-155, -100], [-145, 0], [-158, 90], [-95, 150]] },
    { id: 'c_nieve', nombre: 'Copa de Hielo', ico: '❄️', nivel: 'Media 😎', base: 'nieve', vueltas: 2, reto: 0.97, vel: 27, premio: 55, pide: 'manejo', pista: 'El hielo resbala: hay que doblar con cuidado.',
      puntos: [[-10, 158], [80, 158], [150, 140], [155, 70], [95, 40], [100, -30], [158, -80], [120, -150], [30, -150], [-10, -90], [-65, -60], [-100, -130], [-160, -110], [-150, -25], [-102, 8], [-102, 48], [-152, 80], [-140, 145], [-80, 158]] },
    { id: 'c_dunas', nombre: 'Trueno del Desierto', ico: '🏜️', nivel: 'Media 😎', base: 'dunas', vueltas: 2, reto: 0.97, vel: 30, premio: 60, pide: 'arranque', saltos: 3, pista: 'Con saltos: después de cada uno hay que volver a acelerar.',
      puntos: [[-30, -160], [70, -160], [145, -140], [160, -60], [110, 0], [155, 70], [140, 145], [60, 160], [10, 105], [20, 30], [-30, -30], [-85, 20], [-65, 105], [-105, 160], [-160, 120], [-160, 20], [-160, -90], [-115, -155]] },
    { id: 'c_neon', nombre: 'Noche de Neón', ico: '🌃', nivel: 'Difícil 🔥', base: 'neon', vueltas: 2, reto: 0.95, vel: 31, premio: 75, pide: 'manejo', pista: 'Muchas curvas cerradas, una detrás de otra.',
      puntos: [[0, 162], [90, 162], [155, 145], [160, 80], [105, 55], [55, 95], [10, 60], [25, -5], [90, -10], [155, -35], [155, -115], [95, -158], [25, -130], [-10, -70], [-60, -65], [-75, -130], [-130, -155], [-162, -100], [-140, -30], [-80, 0], [-75, 60], [-145, 75], [-155, 140], [-85, 162]] },
    { id: 'c_corona', nombre: 'Gran Premio Corona', ico: '👑', nivel: 'Experto 🤯', base: 'dilania', vueltas: 3, reto: 0.92, vel: 35, premio: 110, pide: 'velocidad', pista: 'La más larga y la más rápida: aquí corren los mejores.',
      puntos: [[0, 0], [62, 0], [106, 10], [116, 44], [82, 74], [80, 114], [130, 120], [165, 70], [165, -30], [150, -120], [80, -160], [20, -130], [60, -75], [15, -50], [-50, -70], [-45, -130], [-105, -162], [-162, -120], [-162, 0], [-162, 110], [-110, 160], [-50, 140], [-60, 85], [-110, 60], [-105, 10], [-60, 0]] },
    { id: 'c_playa', nombre: 'Vuelta a la Playa', ico: '🏖️', nivel: 'Fácil 😀', base: 'dilania', vueltas: 2, reto: 0.99, vel: 28, premio: 40, pide: 'arranque', centro: 'faro', pista: 'Curvas amplias alrededor del faro.',
      tema: { cielo: [0xd9f6ff, 0x5ccdf5, 0x1f86e0], pasto: 0xf7dc9a, arena: 0xfff0c4, hombro: 0xffffff, calle: 0x6b7184, hojas: [0x3fb56b, 0x62c96a, 0x2f9e6a] },
      puntos: [[0, 155], [96, 155], [152, 151], [158, 55], [118, -13], [138, -66], [99, -140], [48, -152], [-22, -119], [-58, -147], [-104, -155], [-151, -87], [-113, 11], [-157, 122], [-128, 155], [-95, 155]] },
    { id: 'c_flores', nombre: 'Circuito de las Flores', ico: '🌸', nivel: 'Fácil 😀', base: 'dilania', vueltas: 2, reto: 0.985, vel: 28, premio: 45, pide: 'manejo', centro: 'flor', pista: 'Tiene forma de flor: curvas a un lado y al otro.',
      tema: { cielo: [0xffeef6, 0xffc4dd, 0x7fb6f5], niebla: 0xffe6f0, pasto: 0x9bdc7a, hojas: [0xff9ec7, 0xffc4dd, 0xffffff, 0xff7fb2], hombro: 0xffd9e8 },
      puntos: [[0, 155], [95, 155], [141, 154], [158, 95], [79, 46], [77, -20], [153, -66], [162, -124], [74, -164], [29, -101], [-12, -88], [-74, -170], [-142, -141], [-168, -88], [-62, -37], [-80, 39], [-163, 51], [-164, 141], [-118, 155]] },
    { id: 'c_bosque', nombre: 'Montaña Verde', ico: '🏕️', nivel: 'Media 😎', base: 'dilania', vueltas: 2, reto: 0.975, vel: 29, premio: 55, pide: 'velocidad', centro: 'montana', pista: 'Un camino largo entre los árboles.',
      tema: { cielo: [0xdff3e4, 0x8fd0e8, 0x3b86c4], niebla: 0xd3ebdc, pasto: 0x4f9e48, arena: 0xb79a6a, hojas: [0x2f7d3f, 0x3f9448, 0x25663a, 0x5aa84e], hombro: 0x8a7a5c },
      puntos: [[-20, -158], [77, -158], [129, -157], [158, -70], [130, -16], [60, 30], [73, 78], [140, 110], [137, 146], [35, 160], [-3, 126], [2, 17], [-70, -10], [-107, 49], [-100, 136], [-145, 150], [-169, 62], [-169, -59], [-163, -153], [-103, -158]] },
    { id: 'c_otono', nombre: 'Hojas de Otoño', ico: '🍂', nivel: 'Media 😎', base: 'dilania', vueltas: 2, reto: 0.97, vel: 29, premio: 60, pide: 'manejo', centro: 'molino', pista: 'Da vueltas como un caracol hasta el molino.',
      tema: { cielo: [0xffe9cf, 0xf7c08a, 0x6f9fd0], niebla: 0xfbe0c0, pasto: 0xc9a95a, arena: 0xe0c08a, hojas: [0xe8622c, 0xf2a03a, 0xd13f2f, 0xf6c945], hombro: 0xa9824f },
      puntos: [[0, 158], [126, 158], [167, 135], [169, 20], [163, -125], [103, -164], [-7, -160], [-115, -167], [-147, -91], [-153, -9], [-118, 62], [-62, 38], [-71, -43], [-32, -92], [22, -85], [87, -19], [60, 51], [0, 88], [-31, 102], [-118, 107], [-124, 146], [-90, 158]] },
    { id: 'c_piramide', nombre: 'Rally de las Pirámides', ico: '🐫', nivel: 'Media 😎', base: 'dunas', vueltas: 2, reto: 0.97, vel: 30, premio: 65, pide: 'arranque', saltos: 3, centro: 'piramide', pista: 'Tres saltos sobre la arena.',
      tema: { cielo: [0xfff0c9, 0xffd08a, 0x3f9fd8], pasto: 0xe8b865, hombro: 0xf7dfa8 },
      puntos: [[0, -158], [87, -158], [139, -158], [159, -69], [74, -39], [78, 28], [128, 75], [157, 111], [121, 162], [44, 155], [-8, 111], [-51, 133], [-114, 168], [-158, 110], [-112, 53], [-61, -1], [-84, -46], [-155, -60], [-153, -150], [-101, -158]] },
    { id: 'c_feria', nombre: 'Gran Premio de la Feria', ico: '🎡', nivel: 'Media 😎', base: 'dilania', vueltas: 3, reto: 0.97, vel: 29, premio: 65, pide: 'arranque', saltos: 2, centro: 'rueda', pista: 'Corto, con saltos y tres vueltas a la rueda.',
      tema: { cielo: [0xffe6f4, 0xc7b3ff, 0x5a7af0], niebla: 0xf0e2ff, pasto: 0x7fd6a0, hojas: [0xffd23f, 0xff70a6, 0x7cc4ff, 0x8fe39a], hombro: 0xfff1c9 },
      puntos: [[0, 158], [108, 158], [151, 141], [135, 63], [136, -9], [125, -58], [155, -130], [102, -159], [17, -133], [-25, -151], [-88, -146], [-101, -116], [-67, -72], [-114, 2], [-154, 33], [-168, 153], [-97, 158]] },
    { id: 'c_glaciar', nombre: 'Glaciar Azul', ico: '🏔️', nivel: 'Difícil 🔥', base: 'nieve', vueltas: 2, reto: 0.955, vel: 29, premio: 80, pide: 'manejo', centro: 'hielo', pista: 'Hielo y muchas curvas cerradas: frena antes de doblar.',
      tema: { cielo: [0xd4f1ff, 0x7fc4f0, 0x2f6fc0], niebla: 0xcfeafa, pasto: 0xd6eefb, calle: 0x5f7fa6, hombro: 0xa9d6f0, hojas: [0xc9ecff, 0xa9dcf7, 0xe6f7ff] },
      puntos: [[0, -160], [52, -160], [145, -159], [163, -112], [86, -81], [27, -86], [7, -41], [45, -17], [147, -24], [165, 13], [88, 47], [17, 41], [-1, 89], [48, 124], [142, 113], [148, 153], [57, 168], [-30, 150], [-76, 125], [-106, 128], [-158, 94], [-141, 35], [-60, -14], [-81, -64], [-166, -97], [-153, -160], [-92, -160]] },
    { id: 'c_volcan', nombre: 'Volcán Rugiente', ico: '🌋', nivel: 'Difícil 🔥', base: 'dunas', vueltas: 3, reto: 0.95, vel: 31, premio: 85, pide: 'arranque', saltos: 2, centro: 'volcan', pista: 'Zigzag alrededor del volcán, con dos saltos.',
      tema: { cielo: [0xffc08a, 0xe8694a, 0x4a2a5e], mar: [0xffa53a, 0xd8361c], niebla: 0xe89a72, pasto: 0x7d5a54, arena: 0x5a4044, calle: 0x45404e, hombro: 0x9c5a44 },
      puntos: [[0, 160], [104, 160], [163, 156], [164, 69], [129, 5], [153, -44], [150, -115], [73, -155], [12, -131], [-51, -165], [-96, -125], [-128, -94], [-158, -56], [-146, 8], [-154, 56], [-154, 147], [-107, 160]] },
    { id: 'c_rayo', nombre: 'Circuito Relámpago', ico: '⚡', nivel: 'Experto 🤯', base: 'neon', vueltas: 2, reto: 0.935, vel: 34, premio: 100, pide: 'velocidad', centro: 'torre', pista: 'De noche y rapidísimo: acelera en cada recta.',
      tema: { cielo: [0x4a5fa8, 0x20306e, 0x0a1030], niebla: 0x33457f, pasto: 0x3f5f8f, hombro: 0x2f3f66, hojas: [0x5ff0ff, 0xffe94d, 0x7f8cff] },
      puntos: [[-20, 160], [120, 160], [152, 131], [104, 71], [38, 40], [52, -33], [154, -48], [155, -146], [36, -164], [24, -74], [-23, -46], [-66, -110], [-104, -147], [-162, -103], [-135, 4], [-84, 46], [-92, 84], [-146, 108], [-141, 155], [-93, 160]] },
    { id: 'c_leyenda', nombre: 'Copa Leyenda', ico: '🏆', nivel: 'Experto 🤯', base: 'dilania', vueltas: 3, reto: 0.92, vel: 35, premio: 120, pide: 'manejo', centro: 'copa', pista: 'La carrera más larga de todas. ¿Quién será leyenda?',
      tema: { cielo: [0xfff1c9, 0xffc06a, 0x5a62c8], niebla: 0xffe6b8, pasto: 0x5fae5a, hojas: [0xffd23f, 0x3f9e4c, 0xf2a03a, 0x2f8a4a], hombro: 0xf2d27a },
      puntos: [[0, 162], [123, 162], [157, 142], [136, 94], [38, 113], [6, 77], [54, 36], [144, 26], [149, -15], [99, -34], [25, -50], [36, -107], [154, -115], [152, -160], [80, -161], [-29, -158], [-48, -107], [-70, -44], [-44, 18], [-38, 101], [-79, 103], [-120, 30], [-116, -10], [-108, -86], [-139, -139], [-168, -116], [-167, 4], [-169, 131], [-132, 162]] }
  ];
  const PIDE = { velocidad: ['Velocidad', 'Mira la barra de Velocidad'], manejo: ['Manejo', 'Mira la barra de Manejo'], arranque: ['Arranque', 'Mira la barra de Arranque'] };

  const { trazar, repartir } = Trazo; // del dibujo a una curva cerrada con un punto cada 2 metros (trazo.js)
  for (const r of LISTA) { r.circuito = true; r.p = trazar(r.puntos); }
  for (const r of Fantasia.LISTA) { r.circuito = r.fantasia = true; r.p = repartir(Fantasia.trazar(r)); }
  for (const r of PistasPro.LISTA) r.p = trazar(r.puntos); // las de la Fórmula Dylandia (pistaspro.js)
  const TODOS = [...LISTA, ...Fantasia.LISTA, ...PistasPro.LISTA], MIAS = []; // MIAS: las que dibuja la familia (editor.js)

  const lado = (r, s, l) => { const p = r.en(s); return { x: p.x - p.dz * l, z: p.z + p.dx * l, a: Math.atan2(p.dx, p.dz) }; };
  const animo = { value: .35 }; let luces = [], dirigible = null, publico = 0;

  // ---------- Construir el mapa ----------
  function crear(raiz, r) {
    Ciudad.quitar(); const T0 = CIUDADES[r.base], T = Ciudad.tema = { ...T0, nombre: r.nombre, ico: r.ico, premio: 1, parques: [], refugios: [], plaza: '', agarre: T0.nieve ? .6 : 1, ...(r.tema || {}) }, tramos = r.fantasia ? Fantasia.tramos(r) : [[0, r.p.length]];
    const MEDIO = r.medio || ANCHO_C, BC = r.pro ? PistasPro.borde(r) : BORDE_C, FIN = BC - 10; if (r.pro) Ciudad.borde = BC; Ciudad.id = r.id; Ciudad.circuito = r; PARQUES = []; REFUGIOS = []; PLAZA_RAMPAS = ''; Ciudad.faroles = [];
    const g = Ciudad.grupo = new THREE.Group(), suerte = azar(r.p.length); raiz.add(g); luces = []; dirigible = null;
    const lamb = (color, map) => new THREE.MeshLambertMaterial({ color, map }), O = new THREE.Object3D(), C = new THREE.Color(), al = (a, b) => a + suerte() * (b - a), elige = l => l[Math.floor(suerte() * l.length)];
    const copias = (geo, mat, l, sombra) => { if (mat === matMate && l.some(o => o.c !== undefined)) mat = mat.clone(); /* three.js confunde copias con y sin color propio si comparten material */ const m = new THREE.InstancedMesh(geo, mat, Math.max(1, l.length)); m.count = l.length; l.forEach((o, i) => { O.position.set(o.x, o.y || 0, o.z); O.rotation.set(0, o.r || 0, 0); O.scale.set(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1, o.sz ?? o.s ?? 1); O.updateMatrix(); m.setMatrixAt(i, O.matrix); if (o.c !== undefined) m.setColorAt(i, C.set(o.c)); }); m.frustumCulled = false; m.castShadow = !!sombra; m.receiveShadow = !sombra; g.add(m); return m; };
    const mar = G.mar(BC + 12); mar.position.y = -1.2; g.add(mar);
    const isla = (w, mat, y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 2, w), mat); b.position.y = y - 1; b.receiveShadow = true; g.add(b); };
    isla(BC * 2 + 24, lamb(T.arena, G.grano(.16, 30, 44)), -.35); isla(BC * 2 - 8, lamb(T.pasto, G.grano(T.nieve ? .07 : .2, 60, 34)), -.06);

    // Cinta que sigue la pista entre dos distancias al centro
    const N = r.p.length;
    const cinta = (a, b, y, mat, desde = 0, hasta = N, rep = 8) => {
      const n = hasta - desde, P = new Float32Array((n + 1) * 6), U = new Float32Array((n + 1) * 4), I = [];
      for (let i = 0; i <= n; i++) { const s = (desde + i) * 2, A = lado(r, s, a), B = lado(r, s, b); P.set([A.x, y, A.z, B.x, y, B.z], i * 6); U.set([0, i * 2 / rep, (b - a) / rep, i * 2 / rep], i * 4); if (i < n) { const k = i * 2; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals(); if (q.attributes.normal.getY(0) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; q.setIndex(I); q.computeVertexNormals(); }
      const m = new THREE.Mesh(q, mat); m.receiveShadow = true; g.add(m); return m;
    };
    const pinta = c => new THREE.MeshLambertMaterial({ color: c, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const asfalto = lamb(T.calle, G.grano(.2, 40, 1)), sobre = r.fantasia || r.centro || r.pro ? { ocupado: null } : null; for (const [i0, i1] of tramos) {
    cinta(-MEDIO - 2.6, MEDIO + 2.6, -.03, lamb(T.hombro ?? (T.nieve ? 0xcfdbe8 : T.arbol === 'cactus' ? 0xe0b878 : 0x9aa58a), G.grano(.2, 30, 1)), i0, i1);
    if (r.carriles) r.carriles.forEach((c, k) => cinta(-MEDIO + k * 3, -MEDIO + k * 3 + 3, 0, lamb(c, G.grano(.1, 40, 1)), i0, i1)); else cinta(-MEDIO, MEDIO, 0, asfalto, i0, i1);
    for (const s of [-1, 1]) cinta(s * (MEDIO - .75), s * (MEDIO - .5), .02, pinta(0xffffff), i0, i1);
    }

    // Lo cerca que está un punto de la pista
    const lejos = (x, z) => { let m = 1e9; for (let i = 0; i < N; i += 2) { const d = Math.hypot(r.p[i][0] - x, r.p[i][1] - z); if (d < m) m = d; } return m; };
    // Mapa de 1 metro: ¿aquí hay pista o pasto?
    const MW = Ciudad.medioMapa = BC + 4, W = MW * 2, M = Ciudad.asfalto = new Uint8Array(W * W), R = MEDIO + 1.4, marcar = (l, R) => { for (const [x, z] of l) for (let a = Math.floor(-R); a <= R; a++) for (let b = Math.floor(-R); b <= R; b++) if (a * a + b * b <= R * R) { const X = Math.round(x) + a + MW, Z = Math.round(z) + b + MW; if (X >= 0 && Z >= 0 && X < W && Z < W) M[Z * W + X] = 1; } };
    for (let s = 0; s < r.L; s += 1) { const p = r.en(s); marcar([[p.x, p.z]], R); }

    // Pianos rojos y blancos, y muros de llantas por fuera de las curvas cerradas
    const pianos = [], llantas = [], flechas = [];
    for (let i = 0; i < N; i++) {
      const c = r.curva[i], f = Math.abs(c); if (f > .13) for (const l of [-1, 1]) { const q = lado(r, i * 2, l * (MEDIO + .2)); pianos.push({ x: q.x, z: q.z, r: q.a, y: .03, c: i % 2 ? 0xf4f4f4 : 0xe5313f }); }
      if (f > .24) { const q = lado(r, i * 2, -Math.sign(c) * (MEDIO + 5)); if (lejos(q.x, q.z) > MEDIO + 3.6 && !(r.pro && PistasPro.enPits(r, q.x, q.z, 1))) { llantas.push({ x: q.x, z: q.z, r: q.a, y: 0, c: Math.floor(i / 2) % 2 ? 0xffffff : 0xee4266 }); Ciudad.arboles.push({ x: q.x, z: q.z, r: 1.05 }); } }
      if (f > .2 && i % 5 === 0) { const q = lado(r, i * 2, -Math.sign(c) * (MEDIO + 6.6)); if (lejos(q.x, q.z) > MEDIO + 5) flechas.push({ ...q, d: Math.sign(c) }); }
    }
    copias(new THREE.BoxGeometry(1, .1, 2.05), lamb(0xffffff), pianos);
    { const t = []; for (const x of [-.5, .5]) for (let k = 0; k < 3; k++) t.push({ g: new THREE.CylinderGeometry(.52, .52, .36, 12), p: [0, .2 + k * .38, x], c: k === 1 ? 0xffffff : 0x2b2e3a }); copias(juntar(t), matMate, llantas, true); }
    // Tableros con flechas: avisan hacia dónde dobla
    for (const d of [1, -1]) copias(new THREE.PlaneGeometry(2.6, 1.7), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: G.tex(128, 84, (x, w, h) => { x.fillStyle = '#ffd23f'; x.fillRect(0, 0, w, h); x.fillStyle = '#17213a'; for (let k = 0; k < 2; k++) { x.beginPath(); const u = 22 + k * 44; const q = d > 0 ? v => v : v => w - v; x.moveTo(q(u), 10); x.lineTo(q(u + 18), 10); x.lineTo(q(u + 44), h / 2); x.lineTo(q(u + 18), h - 10); x.lineTo(q(u), h - 10); x.lineTo(q(u + 26), h / 2); x.fill(); } }) }), flechas.filter(f => f.d === d).map(f => ({ x: f.x, z: f.z, y: 2.1, r: f.a + Math.PI })), true);

    // Meta a cuadros, lugares de salida y pórtico con semáforo
    const meta = new THREE.Mesh(new THREE.PlaneGeometry(MEDIO * 2, 3), new THREE.MeshLambertMaterial({ map: G.tex(192, 32, (x, w, h) => { for (let a = 0; a < 24; a++) for (let b = 0; b < 4; b++) { x.fillStyle = (a + b) % 2 ? '#fff' : '#1b1e28'; x.fillRect(a * 8, b * 8, 8, 8); } }), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), m0 = r.en(0), a0 = Math.atan2(m0.dx, m0.dz);
    meta.rotation.set(-Math.PI / 2, 0, a0 + Math.PI, 'YXZ'); meta.rotation.set(-Math.PI / 2, a0, 0, 'YXZ'); meta.position.set(m0.x, .03, m0.z); g.add(meta);
    const cajas = []; for (const [s, l] of r.pro ? Formula.SALIDA : [-6, -13, -20, -27].flatMap(s => [[s, -3], [s, 3]])) { const q = lado(r, s + 2.8, l); cajas.push({ x: q.x, z: q.z, r: q.a, y: .025, sx: 2.6, sz: .3 }); for (const k of [-1.3, 1.3]) { const e = lado(r, s + 1.6, l + k); cajas.push({ x: e.x, z: e.z, r: e.a, y: .025, sx: .25, sz: 2.4 }); } }
    copias(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pinta(0xffffff), cajas);
    const arco = new THREE.Group(); arco.position.set(m0.x, 0, m0.z); arco.rotation.y = a0; g.add(arco);
    { const p = []; for (const s of [-1, 1]) { p.push(caja(1.1, 9, 1.1, s * 11.4, 4.5, 0, 0x2b3350, null, .08), caja(2.2, .7, 2.2, s * 11.4, .35, 0, 0xee4266, null, .1)); const q = lado(r, 0, s * 11.4); Ciudad.arboles.push({ x: q.x, z: q.z, r: 1 }); } p.push(caja(24, 2.6, 1, 0, 8.4, 0, 0x2b3350, null, .1), caja(6, 1.3, .7, 0, 6.6, -.1, 0x14161d, null, .1)); const m = new THREE.Mesh(juntar(p), matMate); m.castShadow = true; arco.add(m); }
    for (const s of [1, -1]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(21, 2.1), new THREE.MeshBasicMaterial({ map: G.tex(1024, 102, (x, w, h) => { x.fillStyle = '#22304f'; x.fillRect(0, 0, w, h); for (let k = 0; k < 8; k++) for (let q = 0; q < 6; q++) if ((k + q) % 2) { x.fillStyle = '#fff'; x.fillRect(q * 17, k * 13, 17, 13); x.fillRect(w - 17 - q * 17, k * 13, 17, 13); } x.fillStyle = '#ffd23f'; x.font = 'bold 66px "Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(r.mia ? r.nombre.toUpperCase() : r.fantasia ? 'CARRERA DE FANTASÍA' : r.pro ? 'FÓRMULA DYLANDIA' : 'GRAN PREMIO DYLANDIA', w / 2, h / 2 + 4, w - 230); }) })); l.position.set(0, 8.4, s * .56); if (s < 0) l.rotation.y = Math.PI; arco.add(l); }
    for (let k = 0; k < (r.pro ? 5 : 3); k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.45, 16, 12), new THREE.MeshBasicMaterial({ color: 0x3a1418, toneMapped: false })); m.position.set(r.pro ? 2.2 - k * 1.1 : 1.7 - k * 1.7, 6.6, -.5); arco.add(m); luces.push(m); }

    if (r.fantasia) Fantasia.construir(Object.assign(sobre, { g, r, T, lamb, copias, lejos, al, elige }));
    else if (r.pro) PistasPro.construir({ g, r, T, lamb, copias, lejos, al, elige, pinta, marcar, asfalto });
    else if (r.centro) sobre.ocupado = Epicas.centro({ g, r, lejos });
    if (r.mia) Editor.construir({ g, r, copias, T });
    // Gradas: donde haya campo junto a la pista. En la recta de salida van a los dos lados
    const tapado = (x, z) => r.mia && Editor.tapa(r, x, z) ? true : r.pro ? PistasPro.enPits(r, x, z, 2) || PistasPro.ocupado(x, z, 3) : !!sobre && !!sobre.ocupado && Math.hypot(x - sobre.ocupado[0], z - sobre.ocupado[1]) < sobre.ocupado[2] + 3, gradas = [], cabe = (s, l, hondo) => [-7, 0, 7].every(d => [0, hondo].every(h => { const q = lado(r, s, l), u = l < 0 ? -1 : 1, x = q.x + Math.sin(q.a) * d - Math.cos(q.a) * u * h, z = q.z + Math.cos(q.a) * d + Math.sin(q.a) * u * h; return Math.abs(x) < FIN && Math.abs(z) < FIN && lejos(x, z) > MEDIO + 5 && !tapado(x, z) && !gradas.some(o => Math.hypot(o.cx - x, o.cz - z) < 9); }));
    const poner = (s, l) => { if (gradas.length >= 30 || !cabe(s, l, 9)) return; const q = lado(r, s, l), u = l < 0 ? -1 : 1, giro = q.a - u * Math.PI / 2, c = lado(r, s, l + u * 4.5); gradas.push({ x: q.x, z: q.z, r: giro, cx: c.x, cz: c.z, c: [0xee4266, 0x3a86ff, 0xffd23f, 0x2fbf71][gradas.length % 4] }); for (let d = -6; d <= 6; d += 3) for (const h of [1.4, 5.5]) { const b = lado(r, s, l + u * h); Ciudad.arboles.push({ x: b.x + Math.sin(q.a) * d, z: b.z + Math.cos(q.a) * d, r: 1.6 }); } };
    for (let s = -52; s <= 52; s += 15) for (const l of [-1, 1]) poner(s, l * (MEDIO + 6));
    for (let s = 90; s < r.L - 80; s += 26) if (Math.abs(r.curva[Math.round(s / 2) % N]) < .1) poner(s, (Math.round(s / 26) % 2 ? 1 : -1) * (MEDIO + 7));
    { const p = [caja(14.6, 1.5, .3, 0, .75, -.1, 0xffffff, null, -1), caja(14.6, .25, 10, 0, 8.3, 4.6, 0xffffff, [-.1, 0, 0], -1)]; for (let k = 0; k < 6; k++) p.push(caja(14.4, .9 + k * .85, 1.45, 0, (.9 + k * .85) / 2, .9 + k * 1.45, k % 2 ? 0xe4e8f0 : 0xd2d8e4, null, -1)); for (const x of [-6.8, 0, 6.8]) p.push(caja(.3, 8, .3, x, 4, 9, 0x8c95a8, null, -1), caja(.22, 7.6, .22, x, 3.8, 1, 0x8c95a8, null, -1)); copias(juntar(p), matMate, gradas.map(o => ({ ...o, c: undefined })), true); copias(new THREE.BoxGeometry(14.8, .5, .5).translate(0, 7.8, -.4), lamb(0xffffff), gradas); }
    // Letreros al frente de las gradas
    [['¡VAMOS!', '#ee4266'], ['DYLANDIA', '#3a86ff'], ['¡TÚ PUEDES!', '#2fbf71'], ['¡A CORRER!', '#9b5de5']].forEach(([t, c], i) => copias(new THREE.PlaneGeometry(14.2, 1.3).rotateY(Math.PI).translate(0, .8, -.28), new THREE.MeshLambertMaterial({ map: G.tex(512, 48, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 34px "Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const u of [.25, .75]) x.fillText(t, w * u, h / 2 + 2); }), ...(T.noche ? { emissive: 0x777777 } : {}) }), gradas.filter((_, k) => k % 4 === i).map(o => ({ ...o, c: undefined }))));
    // Público que salta: el movimiento lo hace la tarjeta de video
    const gente = [], caras = []; for (const o of gradas) for (let f = 0; f < 6; f++) for (let k = 0; k < 11; k++) { if (suerte() < .16) continue; const u = -6.4 + k * 1.28 + al(-.15, .15), h = .9 + f * 1.45, cs = Math.cos(o.r), sn = Math.sin(o.r), q = { x: o.x + u * cs + h * sn, z: o.z - u * sn + h * cs, y: .9 + f * .85, r: o.r + Math.PI }; gente.push({ ...q, c: elige([0xee4266, 0x3a86ff, 0x2fbf71, 0xffd23f, 0xff8c42, 0x9b5de5, 0xffffff, 0xff70a6, 0x00bbc9]) }); caras.push({ ...q, c: elige([0xffd9b8, 0xe8b48a, 0xb97a50, 0x7c4c30]) }); }
    const salta = () => { const m = lamb(T.noche ? 0xffffff : 0xffffff); if (T.noche) m.emissive.set(0x2a2440); m.onBeforeCompile = q => { q.uniforms.uT = G.t; q.uniforms.uA = animo; q.vertexShader = 'uniform float uT; uniform float uA;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat fas = instanceMatrix[3].x * 3.7 + instanceMatrix[3].z * 5.1; transformed.y += abs(sin(uT * (4. + fract(fas) * 3.) + fas)) * uA;'); }; return m; };
    { const q = [new THREE.BoxGeometry(.62, .8, .42).translate(0, .45, 0), new THREE.BoxGeometry(.16, .62, .16).rotateZ(.5).translate(-.48, .95, 0), new THREE.BoxGeometry(.16, .62, .16).rotateZ(-.5).translate(.48, .95, 0)].map(x => ({ g: x, p: [0, 0, 0], c: 0xffffff })); const m = salta(); m.vertexColors = true; copias(juntar(q), m, gente); copias(new THREE.IcosahedronGeometry(.3, 0).translate(0, 1.1, 0), salta(), caras); }
    publico = gente.length;

    // Banderas, árboles y luces
    const banderas = [], libre = (x, z, d) => lejos(x, z) > MEDIO + d && !tapado(x, z) && !gradas.some(o => Math.hypot(o.cx - x, o.cz - z) < 11);
    for (let s = 10; s < r.L; s += 42) for (const l of [-1, 1]) { const q = lado(r, s, l * (MEDIO + 4.2)); if (libre(q.x, q.z, 3.6)) banderas.push({ ...q, r: q.a, y: 0, c: [0xffd23f, 0xee4266, 0x3a86ff, 0x2fbf71][(s / 42 | 0) % 4] }); }
    copias(new THREE.CylinderGeometry(.08, .1, 6, 6).translate(0, 3, 0), lamb(0xe9edf5), banderas.map(o => ({ ...o, c: undefined })), true);
    copias(new THREE.PlaneGeometry(.95, 3.2, 1, 6).translate(.55, 4.3, 0), (() => { const m = lamb(0xffffff); m.side = THREE.DoubleSide; return G.viento(m); })(), banderas);
    const troncos = [], copas = [];
    for (let k = 0; k < (r.pro ? 1500 : 900) && troncos.length < (r.pro ? 300 : 170); k++) { const x = al(-FIN, FIN), z = al(-FIN, FIN), s = al(.9, 1.7); if (!libre(x, z, 8) || troncos.some(o => Math.hypot(o.x - x, o.z - z) < 5)) continue; troncos.push({ x, z, s, y: .1 + s }); copas.push({ x, z, s, y: .1 + s * 3.1, r: al(0, 6), c: elige(T.hojas) }); Ciudad.arboles.push({ x, z, r: .55 * s }); }
    if (r.fantasia) Fantasia.plantas(r.adorno, copias, lamb, troncos, copas);
    else if (T.arbol === 'cactus') copias(juntar([{ g: new THREE.CylinderGeometry(.42, .48, 3.6, 10), p: [0, 1, 0], c: 0x3f9a52 }, bola(.42, 0, 2.8, 0, 0x4fb062), ...[1, -1].flatMap(s => [{ g: new THREE.CylinderGeometry(.25, .25, 1, 8), r: [0, 0, Math.PI / 2], p: [s * .75, .7 + s * .35, 0], c: 0x3f9a52 }, { g: new THREE.CylinderGeometry(.25, .28, 1.3, 8), p: [s * 1.2, 1.3 + s * .35, 0], c: 0x3f9a52 }]), bola(.18, 0, 3.25, 0, 0xff5d8f)]), matMate, troncos.map(o => ({ ...o, y: .7 * o.s })), true);
    else {
      copias(new THREE.CylinderGeometry(.2, .38, 2.6, 8), lamb(0x9a6540), troncos, true);
      copias((r.arbol || T.arbol) === 'pino' ? juntar([[1.75, 2.1, -.7], [1.35, 1.9, .5], [.92, 1.7, 1.6]].flatMap(([q, h, y]) => [{ g: new THREE.ConeGeometry(q, h, 9), p: [0, y, 0], c: 0x2f8058 }, { g: new THREE.ConeGeometry(q * .66, h * .62, 9), p: [0, y + h * .235, 0], c: 0xffffff }])) : G.degradar(juntar([bola(1.45, 0, 0, 0, 0xffffff), bola(1.05, 1.05, -.25, .3, 0xffffff), bola(1, -1, -.3, .35, 0xffffff), bola(1, -.1, .95, .1, 0xffffff)]), .45, 1.12), G.viento(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), copas, true);
    }
    if (T.noche) { // torres de luz y neón al borde de la pista
      const l = []; for (let s = 0; s < r.L; s += 34) { const q = lado(r, s, (s / 34 % 2 ? 1 : -1) * (MEDIO + 3.4)); if (lejos(q.x, q.z) > MEDIO + 2.6 && !(r.fantasia && Fantasia.enVuelo(r, s) >= 0)) l.push({ ...q, r: q.a + (s / 34 % 2 ? 1 : -1) * Math.PI / 2, s, }); }
      copias(new THREE.CylinderGeometry(.14, .2, 9, 6).translate(0, 4.5, 0), lamb(0x5a5f7a), l.map(o => ({ x: o.x, z: o.z }))); copias(new THREE.BoxGeometry(2.4, .8, .5).translate(0, 9, 0), new THREE.MeshBasicMaterial({ color: 0xfff3cc, toneMapped: false }), l.map(o => ({ x: o.x, z: o.z, r: o.r })));
      copias(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: G.brillo(), color: 0xffe0a8, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), l.map(o => { const p = r.en(o.s); return { x: p.x, z: p.z, y: .06, sx: 30, sz: 30 }; }));
      for (const [i0, i1] of tramos) { cinta(MEDIO + 1, MEDIO + 1.25, .1, new THREE.MeshBasicMaterial({ color: 0xff3fa4, toneMapped: false }), i0, i1); cinta(-MEDIO - 1.25, -MEDIO - 1, .1, new THREE.MeshBasicMaterial({ color: 0x26e0ff, toneMapped: false }), i0, i1); }
    }
    // Dirigible que da vueltas sobre el circuito
    dirigible = new THREE.Group(); { const m = new THREE.Mesh(juntar([{ g: new THREE.SphereGeometry(4, 24, 14).scale(1, 1, 2.6), p: [0, 0, 0], c: 0xffd23f }, { g: new THREE.SphereGeometry(4.05, 24, 14).scale(1, 1, .5), p: [0, 0, 0], c: 0xee4266 }, caja(1.8, 1.4, 4, 0, -4.4, 0, 0xffffff), caja(.3, 5, 3, 0, 0, -9.6, 0xee4266, null, -1), caja(5, .3, 3, 0, 0, -9.6, 0xee4266, null, -1)]), matMate); dirigible.add(m); } g.add(dirigible);
    Ciudad.geoRampa = juntar([perfil([[-5.5, 0], [5.5, 0], [5.5, 2.8]], 8, 0xff8c42, 0), caja(.5, .06, 10.9, 3.4, 1.45, 0, 0xffffff, [-Math.atan(2.8 / 11), 0, 0]), caja(.5, .06, 10.9, -3.4, 1.45, 0, 0xffffff, [-Math.atan(2.8 / 11), 0, 0])]);
  }
  // Los saltos van en los tramos más rectos, lejos de la salida y entre sí
  function saltos(r) {
    if (r.mia) return r.d.r.map(i => r.en(i * 2)); if (!r.saltos) return []; const N = r.p.length, l = []; const recto = i => { let m = 0; for (let k = -10; k <= 14; k++) m = Math.max(m, Math.abs(r.curva[(i + k + N) % N])); return m; };
    const orden = [...Array(N).keys()].filter(i => i > 40 && i < N - 40).map(i => [recto(i), i]).sort((a, b) => a[0] - b[0]);
    for (const [, i] of orden) if (l.length < r.saltos && !l.some(q => Math.abs(q - i) < 60)) l.push(i); return l.map(i => r.en(i * 2));
  }
  return {
    LISTA, PIDE, MEDIO: ANCHO_C, crear, trazar, MIAS, saltos, animo, TODOS, por: id => id === MegaPista.PISTA.id ? MegaPista.PISTA : Mapas.de(id) || TODOS.find(r => r.id === id) || MIAS.find(r => r.id === id),
    // ¿Se salió al pasto? Ahí el carro va más lento
    fuera: (x, z) => { if (!Ciudad.circuito || Ciudad.circuito.mega) return false; const m = Ciudad.medioMapa, X = Math.round(x) + m, Z = Math.round(z) + m; return !(X >= 0 && Z >= 0 && X < m * 2 && Z < m * 2 && Ciudad.asfalto[Z * m * 2 + X]); },
    luz: n => luces.forEach((m, k) => m.material.color.set(n <= 0 ? 0x3dff6a : n <= 3 - k ? 0xff2e3f : 0x3a1418)),
    semaforo: k => luces.forEach((m, i) => m.material.color.set(i < k ? 0xff2e3f : 0x3a1418)), // las 5 luces de la Fórmula: se prenden una a una y al apagarse ¡arrancan!
    paso(dt, t) { if (Ciudad.circuito && Ciudad.circuito.centro) Epicas.girar(dt); animo.value += (.35 - animo.value) * Math.min(1, dt * .5); if (dirigible) { const a = t * .03; dirigible.position.set(Math.cos(a) * 120, 52, Math.sin(a) * 120); dirigible.rotation.y = -a; } },
    aplausos(k = 1) { animo.value = .9; Sonido.publico(k); },
    // Paseo de la cámara por la recta de salida antes del semáforo (k de 0 a 1)
    paseo(cam, r, k) { const s = 62 - k * 74, q = lado(r, s, 6 - k * 6), m = r.en(s - 26); cam.position.set(q.x, 11 - k * 6.5, q.z); cam.lookAt(m.x, 3.2, m.z); },
    get publico() { return publico; }
  };
})();
