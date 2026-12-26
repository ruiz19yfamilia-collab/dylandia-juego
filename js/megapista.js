'use strict';
// La Megapista: una isla de 660 metros (más grande que la ciudad) solo para hacer trucos. No es una carrera: se entra, se juega y se sale cuando uno quiera.
// Los trucos seguidos hacen un combo: cada uno sube el multiplicador hasta ×5. El Reto de 2 minutos guarda el récord. Aquí el carro no se daña.
// Para agregar algo: una fila en RAMPAS, RIZOS, TORNILLOS, CAMAS o RELIEVES. (x, z) es donde empieza y (dx, dz) hacia dónde va.
const MegaPista = (() => {
  const BORDE_M = 330, GR = 12, PISTA = { id: 'f_mega', nombre: 'Megapista de trucos', ico: '🤸', mega: true, circuito: true, p: [], tema: {
    cielo: [0xffe9d6, 0xffa8c9, 0x6a5be2], mar: [0x8fe9ff, 0x2f7fe0], niebla: 0xffd9dc, arena: 0xffe9b8, pasto: 0xffffff, hojas: [0xff7bac, 0x7ce0c3, 0xffd23f, 0xa98bff, 0xff9a4d], gravedad: GR, subida: 32, parques: [], refugios: [], plaza: '', premio: 1, agarre: 1 } };
  const RAMPAS = [
    { id: 'infinito', nombre: 'Rampa Infinita', ico: '🚀', x: 0, z: 130, dx: 0, dz: -1, L: 46, H: 18, W: 18, vel: 46, aros: 7 },
    { id: 'dragon', nombre: 'Salto del Dragón', ico: '🐲', x: -150, z: -20, dx: 0, dz: 1, L: 34, H: 9, W: 16, vel: 42, aros: 5 }
  ];
  const RIZOS = [{ nombre: 'Rizo Gigante', x: 0, z: 225, dx: 0, dz: -1, R: 16 }, { nombre: 'Rizos Dobles', x: -150, z: -240, dx: 0, dz: 1, R: 11 }, { x: -150, z: -200, dx: 0, dz: 1, R: 11 }];
  const TORNILLOS = [{ nombre: 'Tirabuzón', x: -150, z: -145, dx: 0, dz: 1, R: 5.5, largo: 74 }];
  const TURBOS = [[0, 262, 0, -1, 38], [0, 146, 0, -1, 46], [-150, -272, 0, 1, 36], [-150, -166, 0, 1, 36], [-150, -36, 0, 1, 42], [150, -285, 0, 1, 32], [262, -270, 0, 1, 34], [0, -160, 0, -1, 32], [185, 110, .5, -.866, 38]];
  const CANON = { nombre: 'Cañón Volador', x: -270, z: -285, dx: 0, dz: 1, vel: 36, sube: 34, y: 5 };
  const CAMAS = [[100, 10], [132, 45], [96, 82], [134, 118], [70, -60]], RC = 6.5; // camas elásticas gigantes
  const onda = k => .5 + .5 * Math.cos(Math.PI * Math.min(1, k)), orilla = (v, a, b, m) => Math.max(0, Math.min(1, Math.min(v - a, b - v) / m));
  const RELIEVES = [ // colinas: h(x, z) es la altura
    { id: 'montana', nombre: 'Montaña Arcoíris', ico: '⛰️', cx: 235, cz: 40, x0: 183, x1: 287, z0: -12, z1: 92, h: (x, z) => 18 * Math.max(0, 1 - Math.hypot(x - 235, z - 40) / 51) },
    { id: 'volcan', nombre: 'Volcán', ico: '🌋', cx: -235, cz: 215, x0: -290, x1: -180, z0: 160, z1: 270, h: (x, z) => 8 * onda(Math.abs(Math.hypot(x + 235, z - 215) - 30) / 22) },
    { id: 'tubo', nombre: 'Medio Tubo', ico: '🛹', cx: 150, cz: -160, x0: 121, x1: 179, z0: -262, z1: -58, h: (x, z) => { const w = Math.abs(x - 150); return (w < 20 ? 9 * (w / 20) ** 2 : 9 * Math.max(0, 1 - (w - 20) / 9)) * onda(1 - orilla(z, -262, -58, 26)); } },
    { id: 'olas', nombre: 'Olas', ico: '🌊', cx: 262, cz: -160, x0: 246, x1: 278, z0: -252, z1: -68, h: (x, z) => 1.7 * (1 - Math.cos((z + 252) / 23 * 6.2832)) * orilla(x, 246, 278, 5) }
  ];
  const PIR = { nombre: 'Pirámide', x: 0, z: -212, D: 9, L: 22, A: 6 };
  const COLORES_M = [0xff4d6d, 0xff9a3d, 0xffd83d, 0x3ddc84, 0x3aa0ff, 0xa66bff];
  // id: [dibujo, nombre, puntos, cómo se hace]
  const TRUCOS = {
    tornillo: ['🌀', 'Tornillo', 100, 'En el aire, mantén la palanca a un lado'], voltereta: ['🤸', 'Voltereta', 150, 'En el aire, mantén el FRENO'], rizo: ['➰', 'Rizo', 200, 'Entra derecho y rápido a un rizo gigante'], tirabuzon: ['🌪️', 'Tirabuzón', 250, 'Entra por la cinta que da vueltas'],
    canon: ['💥', 'Bala de cañón', 200, 'Métete en el cañón del rincón'], cama: ['🟣', 'Rebote', 60, 'Cae en una cama elástica'], aro: ['⭕', 'Aro', 40, 'Pasa por un aro volando'], todos: ['🎯', 'Todos los aros', 300, 'Pasa por todos los aros de una rampa'],
    globo: ['🎈', 'Globo', 50, 'Revienta un globo de colores'], volar: ['🦅', 'Vuelo de águila', 150, 'Quédate en el aire 3 segundos o más'], tubo: ['🛹', 'Salto del tubo', 120, 'Sube por la pared del Medio Tubo y sal volando'], montana: ['⛰️', 'Rey de la montaña', 120, 'Salta desde lo alto de la montaña'],
    volcan: ['🌋', 'Salto del volcán', 120, 'Vuela desde el borde del volcán'], piramide: ['🔺', 'Salto de pirámide', 120, 'Sube a la pirámide y sal volando']
  };
  const $ = id => document.getElementById(id), aqui = () => Ciudad.circuito === PISTA;
  let J, aros = [], globos = [], camas = [], canon = null, V = null, riel = null, tiro = null, combo = null, total = 0, reto = 0, pagos = [], suelo = 0, ultimoS = -1, dicho = 0;
  const en = (q, d, l = 0) => [q.x + q.dx * d - q.dz * l, q.z + q.dz * d + q.dx * l];
  const datos = () => { const m = J.guardado.mega = J.guardado.mega || {}; m.record = m.record || 0; m.hechos = m.hechos || []; return m; };

  // ---------- Construir ----------
  function crear(raiz) {
    Ciudad.quitar(); const T = Ciudad.tema = { ...CIUDADES.dilania, ...PISTA.tema, nombre: PISTA.nombre, ico: PISTA.ico }; Ciudad.id = PISTA.id; Ciudad.circuito = PISTA; Ciudad.borde = BORDE_M; Ciudad.faroles = []; PARQUES = []; REFUGIOS = []; PLAZA_RAMPAS = '';
    const g = Ciudad.grupo = new THREE.Group(), rnd = azar(77), alz = (a, b) => a + rnd() * (b - a); raiz.add(g); aros = []; globos = []; camas = []; limpiar();
    const malla = (p, x = 0, y = 0, z = 0, a = 0, mat = matMate) => { const m = new THREE.Mesh(juntar(p), mat); m.position.set(x, y, z); m.rotation.y = a; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    const lamb = (color, map) => new THREE.MeshLambertMaterial({ color, map }), luz = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x4a4a4a, side: THREE.DoubleSide });
    const mar = G.mar(BORDE_M + 12); mar.position.y = -1.2; g.add(mar);
    const isla = (w, mat, y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 2, w), mat); b.position.y = y - 1; b.receiveShadow = true; g.add(b); };
    const cuadros = G.tex(256, 256, (x, w) => { const c = ['#8fe6cf', '#7fdcc4']; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { x.fillStyle = c[(a + b) % 2]; x.fillRect(a * w / 2, b * w / 2, w / 2, w / 2); } x.fillStyle = '#ffffff30'; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc((k % 2) * w / 2 + w / 4, (k >> 1) * w / 2 + w / 4, 16, 0, 7); x.fill(); } }); cuadros.wrapS = cuadros.wrapT = THREE.RepeatWrapping; cuadros.repeat.set(27, 27); cuadros.anisotropy = 4;
    isla(BORDE_M * 2 + 24, lamb(T.arena), -.35); isla(BORDE_M * 2 - 8, lamb(0xffffff, cuadros), -.04);
    // Caminos: avisan dónde empieza cada cosa
    const via = [], camino = (x, z, w, l, c, y = 0) => { via.push(caja(w, .1, l, x, y - .02, z, c, null, -1)); for (const s of [-1, 1]) via.push(w < l ? caja(.6, .1, l, x + s * w / 2, y + .02, z, 0xffffff, null, -1) : caja(w, .1, .6, x, y + .02, z + s * l / 2, 0xffffff, null, -1)); };
    camino(0, 0, 20, 630, 0x6f5bd8); camino(-150, -85, 18, 440, 0xff8a5c); camino(-270, -170, 16, 270, 0x3a9be8); camino(150, -30, 16, 520, 0x3dbf8a); camino(262, -30, 16, 520, 0xe86aa6); camino(0, 292, 560, 16, 0x5a6bd0, .05); camino(0, -296, 560, 16, 0x5a6bd0, .05); malla(via).castShadow = false;
    // Flechas turbo
    const fl = [caja(9, .08, 9, 0, .1, 0, 0x26305c, null, -1)]; for (let k = 0; k < 3; k++) for (const s of [-1, 1]) fl.push(caja(3.6, .12, .9, s * 1.25, .14, -2.6 + k * 2.6, k % 2 ? 0x26e0ff : 0x3dffa0, [0, s * .62, 0], -1));
    for (const [x, z, dx, dz] of TURBOS) malla(fl, x, Ciudad.suelo(x, z), z, Math.atan2(dx, dz), luz);
    const letrero = (texto, color, x, z, a, y = 9, w = 15) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .17), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: G.tex(512, 87, (q, A, B) => { q.fillStyle = color; q.fillRect(0, 0, A, B); q.strokeStyle = '#fff'; q.lineWidth = 6; q.strokeRect(5, 5, A - 10, B - 10); q.fillStyle = '#fff'; q.font = 'bold 44px "Trebuchet MS",sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(texto, A / 2, B / 2 + 3, A - 30); }) })); m.position.set(x, y, z); m.rotation.y = a; g.add(m); for (const s of [-1, 1]) malla([{ g: new THREE.CylinderGeometry(.16, .22, y + 1, 8), p: [0, (y + 1) / 2, 0], c: 0xffffff }], x + Math.cos(a) * s * w * .5, 0, z - Math.sin(a) * s * w * .5); };
    // Rampas gigantes, con los aros en el camino exacto del vuelo
    for (const q of RAMPAS) {
      const { L, H, W } = q, a = Math.atan2(q.dx, q.dz), pend = Math.atan(H / L), p = COLORES_M.map((c, k) => perfilEn([[-L / 2, 0], [L / 2, 0], [L / 2, H]], W / 6, c, (k - 2.5) * W / 6)); for (const s of [-1, 1]) p.push(caja(.7, .6, Math.hypot(L, H), s * W / 2, H / 2 + .25, 0, 0xffffff, [-pend, 0, 0], -1)); for (let k = 1; k < L / 5; k++) for (const s of [-1, 1]) p.push(caja(3.6, .1, .9, s * 1.35, k * 5 * H / L + .1, -L / 2 + k * 5, 0xffffff, [-pend, s * .55, 0], -1));
      const [x, z] = en(q, L / 2); malla(p, x, .02, z, a); Ciudad.rampas.push({ x, z, dx: q.dx, dz: q.dz, largo: L, ancho: W, alto: H - .2 });
      const vy = q.vel * H / L, tt = (vy + Math.sqrt(vy * vy + 2 * GR * H)) / GR; q.cae = L + q.vel * tt; q.total = q.aros;
      for (let k = 0; k < q.aros; k++) { const t = tt * (.1 + .8 * k / (q.aros - 1)), [X, Z] = en(q, L + q.vel * t); aro(q, X, H + vy * t - GR / 2 * t * t + .8, Z, a, 5, k); }
      const f = []; for (let k = -3; k <= 3; k++) f.push(caja(W, .06, 3, 0, .08, k * 5, COLORES_M[(k + 6) % 6], null, -1)); const [cx, cz] = en(q, q.cae); malla(f, cx, 0, cz, a).castShadow = false; const [lx, lz] = en(q, -6, W / 2 + 9); letrero(`${q.ico} ${q.nombre.toUpperCase()}`, '#ee4266', lx, lz, a + Math.PI);
    }
    function aro(q, x, y, z, a, r, k) { const c = COLORES_M[k % 6], m = new THREE.Mesh(new THREE.TorusGeometry(r, .38, 10, 34), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .5 })); m.position.set(x, y, z); m.rotation.y = a; g.add(m); aros.push({ m, q, x, y, z, a, r, c, brillo: 0 }); }
    // Cinta para los rizos y el tirabuzón: sigue los puntos [centro, hacia el lado]
    function cinta(f, n, w, largo) {
      const P = [], C = [], c = new THREE.Color(), pon = (v, col) => { P.push(...v); c.set(col); C.push(c.r, c.g, c.b); };
      for (let i = 0; i < n; i++) { const A = f(i / n), B = f((i + 1) / n), col = COLORES_M[Math.floor(i / n * largo / 5) % 6]; for (const [e0, e1, k] of [[-1, -.82, 0xffffff], [-.82, .82, col], [.82, 1, 0xffffff]]) { const v = (Q, e) => Q.c.map((u, j) => u + Q.l[j] * e * w / 2), a0 = v(A, e0), a1 = v(A, e1), b0 = v(B, e0), b1 = v(B, e1); for (const q of [a0, a1, b0, a1, b1, b0]) pon(q, k); } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, luz); m.castShadow = true; g.add(m);
    }
    for (const q of RIZOS) {
      cinta(k => { const t = k * 6.2832, [x, z] = en(q, q.R * Math.sin(t), -3.6 + 7.2 * k); return { c: [x, q.R * (1 - Math.cos(t)) + .12, z], l: [-q.dz, 0, q.dx] }; }, 60, 6.6, q.R * 6.28);
      const p = [], a = Math.atan2(q.dx, q.dz); for (const s of [-1, 1]) p.push({ g: new THREE.CylinderGeometry(.45, .6, q.R * 1.15, 10), p: [s * 8.5, q.R * .575, 0], c: 0xffffff }, bola(1, s * 8.5, q.R * 1.15 + .6, 0, 0xffd83d, 2)); malla(p, q.x, 0, q.z, a); for (const s of [-1, 1]) { const [x, z] = en(q, 0, s * 8.5); Ciudad.arboles.push({ x, z, r: .7 }); }
      if (q.nombre) { const [x, z] = en(q, -14, 17); letrero('➰ ' + q.nombre.toUpperCase(), '#3a86ff', x, z, a + Math.PI); }
    }
    for (const q of TORNILLOS) {
      cinta(k => { const t = giroT(k), [x, z] = en(q, q.largo * k, q.R * Math.sin(t)); return { c: [x, q.R * (1 - Math.cos(t)) + .12, z], l: [-q.dz * Math.cos(t), Math.sin(t), q.dx * Math.cos(t)] }; }, 70, 6.4, q.largo);
      const p = []; for (let k = 0; k < 6; k++) p.push({ g: new THREE.TorusGeometry(q.R + 1.6, .3, 8, 34), p: [0, q.R, q.largo * (k + .5) / 6], c: COLORES_M[k] }); malla(p, q.x, 0, q.z, Math.atan2(q.dx, q.dz), luz); const [x, z] = en(q, -8, 17); letrero('🌪️ ' + q.nombre.toUpperCase(), '#9b5de5', x, z, Math.atan2(q.dx, q.dz) + Math.PI);
    }
    // Colinas
    for (const q of RELIEVES) {
      const w = q.x1 - q.x0, l = q.z1 - q.z0, geo = new THREE.PlaneGeometry(w, l, Math.ceil(w / 2), Math.ceil(l / 2)).rotateX(-Math.PI / 2).translate(q.cx, 0, q.cz).toNonIndexed(), P = geo.attributes.position, C = [], c = new THREE.Color(); let i = 0;
      for (; i < P.count; i++) { const h = q.h(P.getX(i), P.getZ(i)); P.setY(i, h < .06 ? -.3 : h + .03); } for (i = 0; i < P.count; i += 3) { const h = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3; c.set(q.id === 'volcan' ? [0x7d5a8c, 0x9a5b86, 0xc7567a, 0xff7a4d, 0xffb53d][Math.min(4, Math.max(0, Math.floor(h / 1.7)))] : q.id === 'olas' ? [0x2f8fe8, 0x4fb4ff, 0x9fe0ff][Math.min(2, Math.max(0, Math.floor(h / 1.2)))] : COLORES_M[Math.max(0, Math.floor(h / (q.id === 'tubo' ? 1.6 : 2.9))) % 6]); for (let k = 0; k < 3; k++) C.push(c.r, c.g, c.b); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, matMate); m.receiveShadow = true; g.add(m); Ciudad.relieves.push(q);
    }
    letrero('🛹 MEDIO TUBO', '#2fbf71', 150, -48, Math.PI, 12, 18); letrero('⛰️ MONTAÑA ARCOÍRIS', '#ee4266', 180, 122, -.52 + Math.PI, 9, 18); letrero('🌋 VOLCÁN', '#e8650f', -170, 268, .6, 9); letrero('🌊 OLAS', '#3a86ff', 262, -58, 0, 9); letrero('🟣 CAMAS ELÁSTICAS', '#9b5de5', 74, 132, 0, 9, 18);
    // Lava de mentira en el volcán: solo brilla
    { const m = new THREE.Mesh(new THREE.CircleGeometry(9, 30).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff9a2e })); m.position.set(-235, .12, 215); g.add(m); }
    // Pirámide: cuatro rampas y una plataforma más baja que la punta
    { const { x, z, D, L, A } = PIR, p = [caja(2 * D, A - 1, 2 * D, 0, (A - 1) / 2, 0, 0x9b5de5, null, -1), caja(2 * D - 2, .1, 2 * D - 2, 0, A - .98, 0, 0xffd23f, null, -1)]; Ciudad.pisos.push({ x0: x - D, x1: x + D, z0: z - D, z1: z + D, alto: A - 1 }); malla(p, x, 0, z);
      [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dx, dz], k) => { const X = x - dx * (D + L / 2), Z = z - dz * (D + L / 2); Ciudad.rampas.push({ x: X, z: Z, dx, dz, largo: L, ancho: 16, alto: A - .2 }); malla([perfil([[-L / 2, 0], [L / 2, 0], [L / 2, A]], 16, COLORES_M[k], 0), ...[-7, 7].map(s => caja(.7, .08, Math.hypot(L, A), s, A / 2 + .05, 0, 0xffffff, [-Math.atan(A / L), 0, 0], -1))], X, .02, Z, Math.atan2(dx, dz)); }); aro(null, x, 12, z, 0, 5, 2); aro(null, x, 12, z, Math.PI / 2, 5, 4); }
    // Camas elásticas
    for (const [x, z] of CAMAS) { const p = [{ g: new THREE.TorusGeometry(RC, .55, 10, 36), r: [Math.PI / 2, 0, 0], p: [0, .5, 0], c: 0x3a86ff }]; const m = malla(p, x, 0, z), l = new THREE.Mesh(new THREE.CircleGeometry(RC - .2, 32).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: G.tex(128, 128, (q, w) => { for (let k = 6; k > 0; k--) { q.fillStyle = k % 2 ? '#8f4fe8' : '#ffffff'; q.beginPath(); q.arc(w / 2, w / 2, k * w / 12, 0, 7); q.fill(); } }) })); l.position.set(x, .4, z); g.add(l); camas.push({ x, z, l, b: 0 }); }
    // Cañón
    { const q = CANON, a = Math.atan2(q.dx, q.dz), t = new THREE.Mesh(juntar([{ g: new THREE.CylinderGeometry(2.7, 3.2, 11, 24, 1, true), p: [0, 2.5, 0], c: 0x3b4a7a }, { g: new THREE.TorusGeometry(2.8, .5, 10, 28), r: [Math.PI / 2, 0, 0], p: [0, 8, 0], c: 0xffd83d }, { g: new THREE.TorusGeometry(3.1, .35, 10, 28), r: [Math.PI / 2, 0, 0], p: [0, 2, 0], c: 0xff4d6d }, { g: new THREE.SphereGeometry(3.2, 20, 10, 0, 6.2832, X90, X90), p: [0, -3, 0], c: 0x3b4a7a }]), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); t.castShadow = true; t.rotation.set(.82, 0, 0); t.position.y = 4.6; const b = new THREE.Group(); b.add(t); b.position.set(q.x, 0, q.z); b.rotation.y = a; g.add(b);
      malla([...[-1, 1].flatMap(s => [{ g: new THREE.CylinderGeometry(2.6, 2.6, .8, 20), r: [0, 0, X90], p: [s * 4, 2.6, 0], c: 0xff9a3d }, { g: new THREE.CylinderGeometry(.8, .8, 1, 12), r: [0, 0, X90], p: [s * 4, 2.6, 0], c: 0xffd83d }]), caja(11, .1, 11, 0, .06, 0, 0xffd83d, null, -1), caja(9.6, .12, 9.6, 0, .08, 0, 0xee4266, null, -1)], q.x, 0, q.z, a); canon = { t, b: 0 }; letrero('💥 CAÑÓN VOLADOR', '#ee4266', q.x + 24, q.z + 12, -.6 + Math.PI, 9, 17);
      const tt = (q.sube + Math.sqrt(q.sube ** 2 + 2 * GR * q.y)) / GR, z1 = q.z + q.vel * tt, f = []; q.cae = q.vel * tt; for (let k = -3; k <= 3; k++) f.push(caja(14, .06, 4, 0, .08, k * 6, k % 2 ? 0xffd83d : 0xee4266, null, -1)); malla(f, q.x, 0, z1).castShadow = false; for (let k = 0; k < 5; k++) { const t2 = tt * (.16 + k * .17); aro(null, q.x, q.y + q.sube * t2 - GR / 2 * t2 * t2 + .8, q.z + q.vel * t2, 0, 5.5, k); } }
    // Globos para reventar: la mayoría a la altura de los saltos
    const geoG = juntar([{ g: new THREE.SphereGeometry(1.5, 16, 12).scale(1, 1.18, 1), p: [0, 0, 0], c: 0xffffff }, { g: new THREE.ConeGeometry(.3, .4, 8), p: [0, -1.9, 0], c: 0xffffff }, caja(.05, 2.4, .05, 0, -3.2, 0, 0xffffff, null, -1)]);
    const sitios = [...CAMAS.flatMap(([x, z]) => [[x, 11, z], [x + 5, 7, z - 4]]), [235, 25, 40], [222, 22, 28], [250, 21, 52], [150, 14, -110], [128, 13, -140], [172, 13, -180], [150, 12, -215], [-235, 12, 180], [-200, 12, 215], [-235, 13, 250], [-268, 12, 215], [262, 7, -100], [262, 7, -146], [262, 7, -192], [0, 13, -170], [30, 11, -212], [-30, 11, -212], [0, 13, -256]];
    sitios.forEach(([x, y, z], k) => { const m = new THREE.Mesh(geoG, new THREE.MeshLambertMaterial({ color: COLORES_M[k % 6], vertexColors: true, emissive: COLORES_M[k % 6], emissiveIntensity: .18 })); m.position.set(x, y, z); m.scale.setScalar(1.25); g.add(m); globos.push({ m, x, y, z, c: COLORES_M[k % 6], t: 0 }); });
    // Adornos y dulces entre las zonas
    [['dulce', -75, 40, 1.5], ['arco', 75, 215, 1.6], ['luna', 72, -215, 1.5], ['arco', -75, -150, 1.2], ['dulce', 215, 215, 1.7], ['luna', -215, 20, 1.3]].forEach(([k, x, z, s]) => { malla(Fantasia.ADORNOS[k](), x, 0, z, rnd() * 6).scale.setScalar(s); Ciudad.arboles.push({ x, z, r: 12.5 * s }); });
    const plantas = [], libre = (x, z) => Math.abs(x) > 26 && Math.abs(x + 150) > 24 && Math.abs(x + 270) > 20 && Math.abs(z) < 270 && !RELIEVES.some(q => x > q.x0 - 14 && x < q.x1 + 14 && z > q.z0 - 14 && z < q.z1 + 14) && !(x > 118 && x < 182) && !(x > 240) && ![...CAMAS, [-75, 40], [75, 215], [72, -215], [-75, -150], [215, 215], [-215, 20]].some(q => Math.hypot(q[0] - x, q[1] - z) < 30);
    for (let k = 0; k < 900 && plantas.length < 110; k++) { const x = alz(-315, 315), z = alz(-315, 315), s = alz(1, 1.8); if (!libre(x, z) || plantas.some(o => Math.hypot(o.x - x, o.z - z) < 9)) continue; plantas.push({ x, z, s, c: T.hojas[Math.floor(rnd() * 5)] }); Ciudad.arboles.push({ x, z, r: .5 * s }); }
    const copias = (geo, mat, f) => { const m = new THREE.InstancedMesh(geo, mat, plantas.length), o = new THREE.Object3D(), c = new THREE.Color(); plantas.forEach((q, i) => { f(o, q); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (mat.userData.tinte) m.setColorAt(i, c.set(q.c)); }); m.frustumCulled = false; m.castShadow = true; g.add(m); };
    copias(new THREE.CylinderGeometry(.18, .18, 3.6, 8), lamb(0xffffff), (o, q) => { o.position.set(q.x, 1.8 * q.s, q.z); o.rotation.set(0, q.x, 0); o.scale.setScalar(q.s); }); const mc = lamb(0xffffff, G.tex(64, 64, (x, w) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, w); x.fillStyle = '#ffffff'; x.strokeStyle = '#00000022'; x.lineWidth = 7; x.beginPath(); for (let a = 0; a < 19; a += .2) x.lineTo(32 + Math.cos(a) * a * 1.6, 32 + Math.sin(a) * a * 1.6); x.stroke(); })); mc.userData.tinte = true;
    copias(new THREE.CylinderGeometry(1.7, 1.7, .55, 22).rotateX(X90), mc, (o, q) => { o.position.set(q.x, 4.6 * q.s, q.z); o.rotation.set(0, q.x, 0); o.scale.setScalar(q.s); });
  }
  const X90 = Math.PI / 2, giroT = k => 6.2832 * k * k * (3 - 2 * k);

  // ---------- Trucos, combos y premios ----------
  function truco(id, veces = 1) {
    const [ico, nombre, pts] = TRUCOS[id], m = datos(); if (!combo) combo = { suma: 0, mult: 0 }; combo.suma += pts * veces; combo.mult = Math.min(5, combo.mult + 1); suelo = 0; Sonido.tono(2 + combo.mult * 2);
    if (!m.hechos.includes(id)) { m.hechos.push(id); J.ganar(8); Sonido.fanfarria(); J.aviso(`${ico} ¡Truco nuevo: ${nombre}! ${m.hechos.length} de ${Object.keys(TRUCOS).length} · +8 🪙`); dicho = J.tiempo + 1.6; if (m.hechos.length === Object.keys(TRUCOS).length) setTimeout(() => { J.ganar(100); J.aviso(`📖 ¡Llenaste el libro de trucos! +100 🪙 +${Retos.gemas('acrobacias', 5)} 💎`); Sonido.fanfarria(); }, 2300); J.guardar(); }
    else if (J.tiempo > dicho) J.aviso(`${ico} ${nombre}${veces > 1 ? ' ×' + veces : ''} · +${pts * veces}`);
    pintar();
  }
  // Al pasar 3 segundos en el piso sin trucos, el combo se guarda. Hasta 20 monedas por minuto, para que también convenga correr
  function cerrarCombo() {
    if (!combo) return; const p = combo.suma * combo.mult, x = combo.mult; total += p; combo = null; pagos = pagos.filter(q => J.tiempo - q[0] < 60); const libre = 20 - pagos.reduce((s, q) => s + q[1], 0), plata = Math.min(libre, Math.floor(p / 120)); if (plata > 0) { pagos.push([J.tiempo, plata]); J.ganar(plata); }
    if (x > 1) { J.aviso(`🔥 ¡Combo ×${x}! ${p} puntos${plata > 0 ? ` · +${plata} 🪙` : ''}`); Sonido.moneda(); const v = J.carro; if (v && x >= 3) J.estallido(v.x, v.y + 3, v.z, J.FIESTA, 22); } pintar();
  }
  const METAS = [[2000, '🥉'], [6000, '🥈'], [12000, '🥇']];
  function empezarReto() { cerrarCombo(); total = 0; reto = 120; J.aviso('⏱️ ¡2 minutos! Haz todos los trucos que puedas'); Sonido.fanfarria(); pintar(); }
  function finReto() {
    reto = 0; cerrarCombo(); const m = datos(), nuevo = total > m.record, antes = METAS.filter(q => m.record >= q[0]).length, ahora = METAS.filter(q => total >= q[0]).length; if (nuevo) m.record = total; let premio = 0; if (ahora > antes) premio = Retos.gemas('acrobacias', (ahora - antes) * 3); J.guardar();
    const sig = METAS.find(q => m.record < q[0]); $('mg-fin').textContent = `${nuevo ? '⭐ ¡Nuevo récord!' : '👏 ¡Bien hecho!'} Hiciste ${total} puntos${nuevo ? '' : `. Tu récord es ${m.record}`}${premio ? ` · +${premio} 💎` : ''}`; $('mg-sigue').textContent = sig ? `Con ${sig[0]} puntos ganas la medalla ${sig[1]}` : '¡Ya tienes todas las medallas!'; Sonido.fanfarria(); libro(); pintar();
  }
  function pintar() {
    if (!aqui()) return; $('mg-puntos').textContent = '⭐ ' + total; ver('mg-puntos', !combo); $('mg-combo').textContent = combo ? `+${combo.suma} ×${combo.mult}` : ''; $('mg-reto').textContent = reto > 0 ? `⏱️ ${Math.floor(Math.ceil(reto) / 60)}:${String(Math.ceil(reto) % 60).padStart(2, '0')}` : '⏱️ Reto'; $('mg-reto').disabled = reto > 0; $('mg-libro').textContent = `📖 ${datos().hechos.length}/${Object.keys(TRUCOS).length}`;
  }
  function libro() {
    J.soltar(); const m = datos(), nodo = (t, c, x) => Object.assign(document.createElement(t), { className: c || '', textContent: x });
    $('mg-lista').replaceChildren(...Object.entries(TRUCOS).map(([id, [ico, nombre, pts, como]]) => { const f = nodo('li', m.hechos.includes(id) ? 'hecho' : '', ''), d = nodo('div', '', ''); d.append(nodo('b', '', nombre), nodo('small', '', como)); f.append(nodo('em', '', ico), d, nodo('strong', '', m.hechos.includes(id) ? '✅' : '+' + pts)); return f; }));
    $('mg-marca').textContent = `${METAS.filter(q => m.record >= q[0]).map(q => q[1]).join('') || '🏅'} Récord: ${m.record}`; $('libro').classList.remove('oculto');
  }

  // ---------- Paso a paso ----------
  function limpiar() { V = riel = tiro = combo = null; total = reto = suelo = 0; }
  const soltarCarro = v => { v.rolido = v.voltea = 0; v.salto = null; v.giroV = 0; };
  function rebotar(v, vy) { v.y += .1; v.vy = vy; v.piso = false; }
  function paso(dt, t) {
    for (const a of aros) { a.brillo = Math.max(0, a.brillo - dt); a.m.scale.setScalar(1 + (a.brillo ? .3 * a.brillo : Math.sin(t * 3 + a.z) * .02)); a.m.material.emissiveIntensity = a.brillo ? 1.1 : .5; }
    for (const q of globos) { if (q.t > 0 && (q.t -= dt) <= 0) q.m.visible = true; q.m.position.y = q.y + Math.sin(t * 1.3 + q.x) * .5; }
    for (const c of camas) { c.b = Math.max(0, c.b - dt * 2.4); c.l.position.y = .4 - Math.sin(c.b * 9) * c.b * .5; }
    if (canon) { canon.b = Math.max(0, canon.b - dt * 2); canon.t.position.y = 4.6 - canon.b * .9; }
    if (reto > 0) { reto -= dt; const s = Math.ceil(reto); if (s !== ultimoS) { ultimoS = s; if (s <= 5 && s > 0) Sonido.bip(false); pintar(); } if (reto <= 0) return finReto(); }
    const v = J.carro, r = riel || tiro; if (r && r.v !== v) { soltarCarro(r.v); r.v.y = 0; r.v.vx = r.v.vz = r.v.vy = 0; r.v.piso = true; riel = tiro = V = null; } // se bajó o cambió de carro a la mitad
    if (!v) { if (V) V = null; riel = tiro = null; if (combo && (suelo += dt) > 3) cerrarCombo(); return; }
    if (riel) return pasoRiel(v, dt); if (tiro) return pasoTiro(v, dt);
    const f = v.vx * Math.sin(v.a) + v.vz * Math.cos(v.a), mira = q => Math.sin(v.a) * q.dx + Math.cos(v.a) * q.dz, lugar = q => [(v.x - q.x) * q.dx + (v.z - q.z) * q.dz, (v.x - q.x) * -q.dz + (v.z - q.z) * q.dx];
    if (v.piso !== false) {
      for (const [x, z, dx, dz, vel] of TURBOS) { const q = { x, z, dx, dz }, [d, l] = lugar(q); if (Math.abs(d) < 4.6 && Math.abs(l) < 5 && f > 1 && mira(q) > .75) { if (!(v.empuje > 0)) { Sonido.pito('cohete'); J.sacudir(.3); } v.empuje = 1.7; v.empujeV = vel; v.a += difAng(Math.atan2(dx, dz), v.a) * suave(12, dt); v.x += dz * l * .1; v.z -= dx * l * .1; } }
      // En la subida de una rampa el turbo sigue: así todos los vehículos llegan
      for (const q of RAMPAS) { const [d, l] = lugar(q); if (d > -10 && d < q.L + 1 && Math.abs(l) < q.W / 2 && mira(q) > .8 && v.empuje > 0) { v.empuje = .2; v.empujeV = q.vel; v.a += difAng(Math.atan2(q.dx, q.dz), v.a) * suave(9, dt); } }
      for (const [l0, clase] of [[RIZOS, 'rizo'], [TORNILLOS, 'tirabuzon']]) for (const q of l0) { const [d, l] = lugar(q); if (v.sinRiel === q) { if (Math.abs(d) > 5 + (q.largo || 0) || Math.abs(l) > 9) v.sinRiel = null; continue; } if (d > -1 && d < 3 && Math.abs(l) < 6 && f > 7 && mira(q) > .7) { riel = { v, q, clase, s: 0, lado: q.R * 1.5 + 3, mira: [q.x, q.R, q.z], l, vel: Math.max(f, 30) }; soltarCarro(v); Sonido.pito('cohete'); return; } }
      { const [d, l] = lugar(CANON); if (Math.abs(d) < 4 && Math.abs(l) < 4 && !v.sinCanon) { tiro = { v, t: 0, n: 4 }; soltarCarro(v); v.vx = v.vz = 0; Sonido.puerta(); return; } if (Math.hypot(d, l) > 9) v.sinCanon = false; }
      for (const c of camas) if (Math.hypot(v.x - c.x, v.z - c.z) < RC && v.y < 1) { rebotar(v, 18.5); c.b = 1; Sonido.salto(); J.estallido(v.x, 1, v.z, [0x8f4fe8, 0xffffff], 14, 5); truco('cama'); v.vx *= .82; v.vz *= .82; break; }
    }
    if (v.piso === false) {
      if (!V) V = { t: 0, x: v.x, z: v.z, px: v.x, py: v.y, pz: v.z, aros: [], de: zonaDe(v), alto: 0 }; V.t += dt; v.empuje = 0; const h = v.y - Ciudad.suelo(v.x, v.z); V.alto = Math.max(V.alto, h); if (V.t > .3) v.salto = V; Acrobacias.girar(v, V, h, dt);
      for (const a of aros) { if (V.aros.includes(a)) continue; const nx = Math.sin(a.a), nz = Math.cos(a.a), d0 = (V.px - a.x) * nx + (V.pz - a.z) * nz, d1 = (v.x - a.x) * nx + (v.z - a.z) * nz; if (d0 * d1 > 0 || d0 === d1) continue; const e = d0 / (d0 - d1); if (Math.hypot(mezcla(V.px, v.x, e) - a.x, mezcla(V.py, v.y, e) + .8 - a.y, mezcla(V.pz, v.z, e) - a.z) < a.r) { V.aros.push(a); a.brillo = 1; J.estallido(a.x, a.y, a.z, [a.c, 0xffffff], 14, 6); truco('aro'); if (a.q && V.aros.filter(o => o.q === a.q).length === a.q.total) truco('todos'); } }
      V.px = v.x; V.py = v.y; V.pz = v.z;
    } else {
      Acrobacias.enderezar(v, dt); v.salto = null;
      if (V) { const q = V, [tor, vol] = q.truco ? Acrobacias.contar(v) : [0, 0]; V = null; if (q.t > .5) { if (tor) truco('tornillo', tor); if (vol) truco('voltereta', vol); if (q.de && q.alto > 1.5) truco(q.de); if (q.t >= 3) truco('volar'); if (q.alto > 3) J.estallido(v.x, v.y + .6, v.z, [0xffffff, 0xffe27a], 14, 5); } }
      if (combo && (suelo += dt) > 3) cerrarCombo();
    }
    reventar(v);
  }
  function reventar(v) { for (const q of globos) if (q.t <= 0 && Math.hypot(v.x - q.x, v.y + .8 - q.y, v.z - q.z) < 3.6) { q.t = 20; q.m.visible = false; J.estallido(q.x, q.y, q.z, [q.c, 0xffffff], 20, 7); truco('globo'); } }
  const zonaDe = v => { if (Math.abs(v.x - PIR.x) < PIR.D + 3 && Math.abs(v.z - PIR.z) < PIR.D + 3) return 'piramide'; const q = RELIEVES.find(o => v.x > o.x0 && v.x < o.x1 && v.z > o.z0 && v.z < o.z1 && o.h(v.x, v.z) > (o.id === 'montana' ? 9 : 3)); return q && TRUCOS[q.id] ? q.id : null; };
  // Rizo y tirabuzón: el carro va pegado a la cinta
  function pasoRiel(v, dt) {
    const R = riel, q = R.q, rizo = R.clase === 'rizo', largo = rizo ? q.R * 6.2832 : q.largo, a = Math.atan2(q.dx, q.dz), r = q.R - 1; R.s += R.vel * dt * (rizo ? 1 : .85); const k = Math.min(1, R.s / largo), t = rizo ? k * 6.2832 : giroT(k), junta = 1 - Math.min(1, k * 6);
    const l = rizo ? mezcla(-3.6 + 7.2 * k, R.l, junta) : r * Math.sin(t) + R.l * junta, [x, z] = en(q, rizo ? r * Math.sin(t) : largo * k, l);
    if (!rizo) [R.mira[0], R.mira[2]] = en(q, largo * k);
    v.x = x; v.z = z; v.y = Math.max(0, q.R - r * Math.cos(t) - 1 + .2 * Math.min(1, k * 20, (1 - k) * 20)); v.a = a; v.vx = q.dx * R.vel; v.vz = q.dz * R.vel; v.vy = 0; v.giroV = 0; v.cab = 0; v.piso = false; v[rizo ? 'voltea' : 'rolido'] = -t; v.salto = R; v.empuje = 0;
    if (Math.random() < .7) Particulas.lanzar(v.x, v.y + .4, v.z, 0, 0, 0, COLORES_M[Math.floor(k * 18) % 6], .35, .7, 0);
    if (k >= 1) { soltarCarro(v); v.y = 0; v.piso = true; v.empuje = .5; v.empujeV = R.vel; const c = R.clase; v.sinRiel = q; riel = null; V = null; truco(c); }
  }
  function pasoTiro(v, dt) {
    const q = CANON; tiro.t += dt; const n = 3 - Math.floor(tiro.t / .5); v.x = mezcla(v.x, q.x, suave(8, dt)); v.z = mezcla(v.z, q.z, suave(8, dt)); v.y = mezcla(v.y, q.y, suave(6, dt)); v.a += difAng(Math.atan2(q.dx, q.dz), v.a) * suave(8, dt); v.vx = v.vz = v.vy = 0; v.piso = false; v.voltea = -.6 * Math.min(1, tiro.t * 2);
    if (n !== tiro.n && n > 0) { tiro.n = n; Sonido.bip(false); J.aviso(`💥 ${n}…`); }
    if (tiro.t < 1.5) return; tiro = null; v.sinCanon = true; v.x = q.x; v.z = q.z; v.y = q.y; v.vx = q.dx * q.vel; v.vz = q.dz * q.vel; v.vy = q.sube; v.voltea = 0; canon.b = 1; V = null; J.sacudir(1); Sonido.pito('cohete'); Sonido.choque(.5); J.estallido(q.x, 9, q.z + 5, [0xffffff, 0xffd83d, 0xff9a3d], 30, 9); truco('canon');
  }

  // ---------- Entrar, salir y mapa ----------
  function entrar() {
    if (carro && averiado(carro) || !carro && !Tienda.deSerie(J.guardado.actual) && (J.guardado.danos[J.guardado.actual] || 0) >= 1) return avisarRoto(); if (aqui()) return ver('menu-carreras', false);
    if (pasajero) bajarDeAmigo(); Policia.soltar(); if (jugador.sentado) Lugares.levantarse(); Lugares.ciudadNueva(); ver('menu-carreras', false); const c = carro && !carro.t.barco && !carro.t.avion ? { tipo: carro.tipo, color: carro.color, propio: carro.propio } : { tipo: J.guardado.actual, propio: true };
    entrarIsla(PISTA.id); RUTAS.forEach(q => q.marca.visible = false); subir(c.propio && Tienda.tengo(c.tipo) ? autoPropio(c.tipo, 0, 305, Math.PI) : nuevoAuto(c.tipo, c.color ?? 0xee4266, 0, 305, Math.PI), true); volverInicio(); ver('mega', true); J.botones(); pintar(); J.aviso('🤸 ¡Bienvenido a la Megapista! Sigue las flechas'); Sonido.fanfarria();
  }
  function volverInicio() { const o = J.carro || J.jugador; soltarCarro(o); riel = tiro = V = null; o.x = 0; o.z = 305; o.a = Math.PI; o.y = 0; o.vx = o.vz = o.vy = 0; o.piso = true; J.cam.giro = o.a; J.cam.lib = 0; J.cam.salta = true; }
  function salir() { cerrarCombo(); limpiar(); ver('libro', false); salirCircuito(); J.botones(); J.aviso('👋 ¡Vuelve pronto a la Megapista!'); }
  const sitio = (ico, nombre, x, z) => ({ tipo: 'truco', ico, nombre, x, z });
  return {
    PISTA, TRUCOS, RAMPAS, RIZOS, TORNILLOS, RELIEVES, CAMAS, aqui, crear, paso, entrar, salir, volverInicio, limpiar, get puntos() { return { total, combo, reto, V, riel, tiro }; },
    rebota: (x, z) => aqui() && CAMAS.some(q => Math.hypot(q[0] - x, q[1] - z) < RC),
    marcas: () => [sitio('🚀', 'Rampa Infinita', 0, 170), sitio('➰', 'Rizo Gigante', 0, 250), sitio('➿', 'Rizos Dobles', -150, -262), sitio('🌪️', 'Tirabuzón', -150, -155), sitio('🐲', 'Salto del Dragón', -150, -45), sitio('💥', CANON.nombre, CANON.x, CANON.z), sitio('🔺', PIR.nombre, PIR.x, PIR.z), ...RELIEVES.map(q => sitio(q.ico, q.nombre, q.cx, q.cz)), sitio('🟣', 'Camas elásticas', 114, 62)],
    monedas(pon) { for (const z of [285, 185, 60, 0, -120, -280]) for (let k = 0; k < 4; k++) pon((k - 1.5) * 2.6, z); for (const [x, z0] of [[-150, 60], [-150, 160], [-270, -240], [-270, -60], [150, 60], [262, 130], [262, -40]]) for (let k = 0; k < 4; k++) pon(x, z0 + k * 4); for (const [x, z] of CAMAS) for (let k = 0; k < 3; k++) pon(x, z, 5 + k * 3.2); for (let k = 0; k < 12; k++) { const a = k * .5236; pon(235 + Math.cos(a) * 14, 40 + Math.sin(a) * 14); pon(-235 + Math.cos(a) * 30, 215 + Math.sin(a) * 30); } for (let k = 0; k < 10; k++) pon(150 + (k % 2 ? 17 : -17), -230 + k * 15); },
    preparar(j) { J = j; $('b-mega').onclick = entrar; $('mg-reto').onclick = empezarReto; $('mg-libro').onclick = () => { $('mg-fin').textContent = ''; $('mg-sigue').textContent = 'Haz varios trucos seguidos: el combo multiplica tus puntos hasta ×5'; libro(); }; $('mg-cerrar').onclick = () => ver('libro', false); Motor.en('ciudad', () => { ver('mega', aqui()); if (!aqui()) limpiar(); }); }
  };
})();
