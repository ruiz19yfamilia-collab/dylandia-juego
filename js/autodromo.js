'use strict';
// 🏁 El Autódromo (mapa m_motor): el salón de las marcas y cuatro juegos de carros. Se llega en avión y aquí nada se daña.
//  · Recta de aceleración: se arranca con la luz verde y se cambia de marcha a tiempo, contra un rival con un carro parecido al de uno.
//  · Pista de velocidad: se pasa por las flechas turbo y un radar dice a cuánto se llegó.
//  · Escuela de parqueo: niveles con carros prestados, del más chiquito al bus. Los niveles son filas de NIVELES_P.
//  · Exhibición de carros: está en exhibicion.js.
// Lo que se gana queda en guardado.motor: { rec: { drag: { tipo: s }, radar: { tipo: km/h } }, gano: [0, 0, 0], est: [estrellas de cada nivel], exp, pq }.
const Arranque = (() => { // las cuentas de la carrera de aceleración, sin dibujos: así se pueden revisar solas
  const TOPES = [.34, .58, .82, 1.04], LARGO = 280, FUERZA = .38, VERDE = [.68, .74, .8]; // dónde empieza lo verde de la aguja en fácil, normal y difícil
  const nuevo = () => ({ f: 0, d: 0, m: 0, rpm: 0, k: 1, kt: 0, tope: 0, listo: false });
  function paso(c, T, dt) { // c: el carro · T: sus datos. Avanza un momento
    const max = T.max * TOPES[c.m], tope = Math.min(max, T.max); c.kt = Math.max(0, c.kt - dt); if (!c.kt) c.k = 1;
    c.f = Math.min(tope, c.f + T.acel * FUERZA * (1 - .7 * Math.min(1, c.f / T.max)) * c.k * dt); c.rpm = c.f / max; c.d += c.f * dt; c.tope = c.rpm >= .995 ? c.tope + dt : 0;
    if (c.m < 3 && c.tope > 1.3) cambio(c, 0); // si nadie cambia, el carro cambia solito, tarde
  }
  function cambio(c, dif) { // devuelve cómo salió: 'justo', 'pronto', 'tarde' o null si ya no hay más marchas
    if (c.m >= 3) return null; const como = c.rpm < VERDE[dif] ? 'pronto' : c.tope > .45 ? 'tarde' : 'justo'; c.m++; c.tope = 0; [c.k, c.kt] = { justo: [1.32, .8], pronto: [.45, .55], tarde: [.8, .4] }[como]; return como;
  }
  const RIVAL = [[.92, .62, .3], [.97, .4, .65], [.95, .28, .9]]; // qué tan bueno es el rival: parte de tu motor, cuánto se demora en arrancar y cuántos cambios hace justos
  function robot(c, dif, z = Math.random) { if (c.m < 3) { if (c.va === undefined || c.vaM !== c.m) { c.vaM = c.m; c.va = z() < RIVAL[dif][2] ? .9 : .6 + z() * .2; } if (c.rpm >= c.va) { const como = c.rpm < .86 ? 0 : 1; c.m++; c.tope = 0; [c.k, c.kt] = como ? [1.32, .8] : [.6, .5]; } } }
  return { TOPES, LARGO, VERDE, RIVAL, nuevo, paso, cambio, robot };
})();
// Los niveles de parqueo. Todo se mide desde el centro del lote; a: hacia dónde mira (0 = hacia abajo del mapa, PI = hacia arriba). meta: [x, z, a, ancho, largo].
// fija: el carro debe quedar mirando hacia donde dice la flecha. autos: [x, z, a, tipo, color] · conos: [x, z] · muros: [x, z, ancho, largo]
const NIVELES_P = (() => {
  const P = Math.PI, H = P / 2, C = [0xee4266, 0x3a86ff, 0x2fbf71, 0xff8c42, 0x9b5de5, 0xffd23f, 0x26c6da], fila = (x0, z, a, n, salta, paso = 4.4, tipos = ['sedan', 'yarumo', 'cacharrin', 'vocho']) => Array.from({ length: n }, (_, i) => i).filter(i => !salta.includes(i)).map(i => [x0 + i * paso, z, a, tipos[i % tipos.length], C[i % 7]]);
  const linea = (x0, z0, x1, z1, n) => Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * i / (n - 1), z0 + (z1 - z0) * i / (n - 1)]);
  return [
    { nombre: 'Derechito', ico: '🟩', carro: 'pulgamini', c: 0xffd23f, ini: [0, 24, P], meta: [0, -8, P, 4.4, 6.4], conos: [...linea(-4.5, 14, -4.5, -10, 5), ...linea(4.5, 14, 4.5, -10, 5)], dice: 'Avanza despacio y para en el cuadro' },
    { nombre: 'Entre dos carros', ico: '🚗', carro: 'pulgamini', c: 0xff70a6, ini: [6, 24, P], meta: [0, -12, P, 3.9, 6], autos: fila(-8.8, -12, P, 5, [2]), dice: 'Ponte derecho antes de entrar' },
    { nombre: 'Vuelta y entra', ico: '↪️', carro: 'cacharrin', c: 0x7fb069, ini: [-24, 14, H], meta: [6.6, -10, P, 4, 6.4], autos: fila(-6.6, -10, P, 7, [3]), conos: linea(-14, 24, 18, 24, 5), dice: 'Gira cuando estés cerca del hueco' },
    { nombre: 'De reversa', ico: '⏪', carro: 'pulgamini', c: 0x26c6da, ini: [0, -10, P], meta: [0, 14, P, 4.2, 6.2], fija: true, conos: [...linea(-4, 2, -4, 18, 4), ...linea(4, 2, 4, 18, 4)], dice: 'Mantén REVERSA para ir hacia atrás' },
    { nombre: 'En diagonal', ico: '↗️', carro: 'yarumo', c: 0x2f8f6f, ini: [-22, 16, H], meta: [4, -6, H + .8, 4.6, 6.8], autos: [[-8, -6, H + .8, 'vocho', C[0]], [-2, -6, H + .8, 'sedan', C[1]], [10, -6, H + .8, 'taxi', 0], [16, -6, H + .8, 'cacharrin', C[4]]], dice: 'Sigue la dirección de las rayas' },
    { nombre: 'Al garaje', ico: '🏠', carro: 'yarumosol', c: 0xf4f7fb, ini: [20, 22, P], meta: [-4, -14, P, 4.4, 7.4], muros: [[-7, -14, .8, 10], [-1, -14, .8, 10], [-4, -19, 6.8, .8]], conos: [[4, 8], [8, 4], [-12, 4]], dice: 'Entra derecho y para antes de la pared' },
    { nombre: 'En fila', ico: '📏', carro: 'pulgamini', c: 0xffd23f, ini: [4, 24, P], meta: [10, -2, P, 3.6, 8.4], autos: [[10, 9.5, P, 'sedan', C[1]], [10, -13, P, 'yarumo', C[3]], [10, -20, P, 'vocho', C[2]], [10, 17, P, 'taxi', 0]], muros: [[13, 0, .6, 46]], dice: 'Pasa de largo y entra de reversa' },
    { nombre: 'Reversa entre dos', ico: '🔄', carro: 'paramodoble', c: 0x2f5fb8, ini: [-20, 0, H], meta: [2.2, 13, P, 4.4, 8.4], fija: true, autos: [[-2.6, 13, P, 'sedan', C[0]], [7, 13, P, 'cacharrote', C[3]], [-7.2, 13, P, 'vocho', C[2]], [11.6, 13, P, 'taxi', 0]], dice: 'Pasa el hueco, gira y echa para atrás' },
    { nombre: 'Camino de conos', ico: '🚧', carro: 'van', c: 0xff8c42, ini: [-18, 25, P], meta: [18, -16, P, 4.8, 7.4], conos: [...linea(-22, 20, -22, -2, 6), ...linea(-13.5, 20, -13.5, 8, 4), ...linea(-22, -6, -6, -6, 5), ...linea(-13.5, 4, 4, 4, 5), ...linea(-2, -8, 10, -20, 4), ...linea(8, 4, 22, -7, 4)], dice: 'Sigue el camino sin tumbar conos' },
    { nombre: 'Salir y entrar', ico: '🔀', carro: 'zumbo', c: 0xffc21a, ini: [-13.2, -12, P], meta: [13.2, 14, P, 4, 6.8], fija: true, autos: [...fila(-17.6, -12, P, 5, [1]), ...fila(4.4, 14, P, 5, [2])], dice: 'Sal de reversa y busca el otro hueco' },
    { nombre: '¡La limusina!', ico: '🎩', carro: 'limusina', c: 0x23252f, ini: [-22, 18, H], meta: [12, -10, P, 4.8, 9.4], autos: [[6.4, -10, P, 'faraon', C[5]], [17.6, -10, P, 'orovia', C[4]], [1.6, -10, P, 'sedan', C[0]]], conos: linea(-10, 6, 0, 6, 3), dice: 'Es larguísima: abre bien la curva' },
    { nombre: '¡El bus!', ico: '🚌', carro: 'bus', c: 0xffb81f, ini: [-20, 24, P], meta: [12, 4, P, 5, 9], autos: [[17.6, 4, P, 'bus', 0], [6.4, 4, P, 'doble', C[0]]], conos: linea(-12, 14, -12, -4, 4), dice: 'Gira con tiempo y entra despacio' }
  ];
})();
const Autodromo = (() => {
  const ID = 'm_motor', PI = Math.PI, X90 = PI / 2, B = 262, DRAG = { x: -94, x2: -82, z0: 112, ancho: 12 }, RADAR = { x: 112, z0: 176, z1: -196, w: 18 }, LOTE = { x: 8, z: 22, L: 34 }, EXPO = { x: 8, z: -122 }, NIV = ['Fácil', 'Normal', 'Difícil'], MED = ['🥉', '🥈', '🥇'];
  const PRESTADOS = [['pulgamini', 34, 172, PI, 0xffd23f], ['yarumo', 41, 172, PI, 0x2f8f6f], ['paramo', 48, 172, PI, 0xe0b04a], ['zumbo', 55, 172, PI, 0xffc21a], ['tizon', 62, 172, PI, 0xd6201f]];
  const TRIBUNA = [[-70, -40], [-70, 20], [88, -100], [88, 0], [88, 100]], css3 = c => '#' + c.toString(16).padStart(6, '0');
  const PUESTO = MARCAS.map((m, i) => ({ m, x: EXPO.x + [-46, -30, 30, 46][i % 4], z: [-56, -84][i < 4 ? 0 : 1] })); // las tarimas de las marcas
  let J, E = null, H = null, giran = [], humo = 0, cerco = null, publico = [];
  const aqui = () => Ciudad.id === ID;
  const datos = () => { const g = J.guardado, d = g.motor = g.motor && typeof g.motor === 'object' && !Array.isArray(g.motor) ? g.motor : {}; d.rec = d.rec && typeof d.rec === 'object' ? d.rec : {}; for (const k of ['drag', 'radar']) d.rec[k] = d.rec[k] && typeof d.rec[k] === 'object' ? d.rec[k] : {}; if (!Array.isArray(d.gano)) d.gano = [0, 0, 0]; if (!Array.isArray(d.est)) d.est = []; return d; };
  const cosa = (t, c = '', x = '') => { const e = document.createElement(t); if (c) e.className = c; e.textContent = x; return e; }, gema = n => { J.guardado.diamantes = (J.guardado.diamantes || 0) + n; return n; };

  // ---------- El piso pintado: sirve para el suelo y para el mapa ----------
  function dibujar(x, q, e) {
    const caj = (a, b, w, l, c) => { x.fillStyle = c; x.fillRect(q(a - w / 2), q(b - l / 2), w * e, l * e); }, circ = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(q(a), q(b), r * e, 0, 7); x.fill(); };
    caj(0, 0, B * 2 + 40, B * 2 + 40, '#67c04f'); x.fillStyle = '#5db546'; for (let k = -14; k <= 14; k++) x.fillRect(q(k * 20), q(-B - 20), 10 * e, (B * 2 + 40) * e);
    // Vías: del aeropuerto a todo lo demás
    const via = (a, b, w, l) => { caj(a, b, w + 1.4, l + 1.4, '#e9edf5'); caj(a, b, w, l, '#5b6478'); };
    via(8, 156, 178, 14); via(8, 70, 16, 170); via(8, -98, 16, 50); via(-70, 130, 16, 52); via(88, 166, 30, 16); via(8, -70, 118, 12); via(8, 82, 60, 12); caj(48, 172, 44, 12, '#ffd23f'); caj(48, 172, 42.6, 10.6, '#4a5163');
    for (let k = -8; k < 9; k++) caj(8 + k * 10, 156, 4, .6, '#ffe9a8'); for (let k = 0; k < 16; k++) caj(8, 146 - k * 10, .6, 4, '#ffe9a8');
    // Recta de aceleración
    caj(-88, -72, 30, 392, '#ffffff'); caj(-88, -72, 28, 390, '#3b414f'); caj(-88, -72, .8, 390, '#ffd23f'); for (let k = 0; k < 7; k++) { caj(DRAG.x - 6.2, DRAG.z0 - 40 * (k + 1), 1.4, 1, '#ffffff'); caj(DRAG.x2 + 6.2, DRAG.z0 - 40 * (k + 1), 1.4, 1, '#ffffff'); }
    for (const z of [DRAG.z0 - 3, DRAG.z0 - Arranque.LARGO - 3]) for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) caj(-101 + i * 2, z + j * 2, 2, 2, (i + j) % 2 ? '#ffffff' : '#14161d');
    // Pista de velocidad
    caj(RADAR.x, -30, 24, 440, '#ffffff'); caj(RADAR.x, -30, 22, 438, '#2f3a5c'); for (const s of [-1, 1]) for (let k = 0; k < 44; k++) caj(RADAR.x + s * 10.2, 180 - k * 10, 1, 5, k % 2 ? '#ff4d6d' : '#ffffff'); for (let k = 0; k < 36; k++) caj(RADAR.x, 170 - k * 11, .5, 5, '#8fb4ff'); caj(RADAR.x, RADAR.z1, 22, 3, '#ffd23f');
    // Lote de parqueo
    const L = LOTE.L; caj(LOTE.x, LOTE.z, L * 2 + 3, L * 2 + 3, '#ffffff'); caj(LOTE.x, LOTE.z, L * 2, L * 2, '#565e70');
    // Salón de las marcas y exhibición
    for (const p of PUESTO) { circ(p.x, p.z, 8.6, '#ffffff'); circ(p.x, p.z, 7.8, css3(p.m.color)); } caj(EXPO.x, EXPO.z + 15, 62, 14, '#d94a6a'); caj(EXPO.x, EXPO.z, 62, 30, '#8f9ab5');
    caj(3, 214, 60, 36, '#8b93b5');
  }

  // ---------- Construir ----------
  function crear(Hm, { local, kiosco, cofre, palma }) {
    H = Hm; const { g, malla, copias, cil, rnd, rotulo, poste } = H, T = B * 2 + 40; giran = []; publico = []; E = null;
    { const mar = G.mar(B + 26); mar.position.y = -1.2; g.add(mar); const isla = new THREE.Mesh(new THREE.BoxGeometry(T + 6, 2, T + 6), new THREE.MeshLambertMaterial({ color: 0xffe3a3 })); isla.position.y = -1.06; g.add(isla); const t = G.tex(2048, 2048, (x, w) => dibujar(x, v => (v + T / 2) / T * w, w / T)); t.anisotropy = 8; const p = new THREE.Mesh(new THREE.PlaneGeometry(T, T).rotateX(-X90), new THREE.MeshLambertMaterial({ map: t })); p.position.y = -.03; p.receiveShadow = true; g.add(p); }
    const muro = (x, z, w, l, alto = 1.1) => Ciudad.edificios.push({ x0: x - w / 2, x1: x + w / 2, z0: z - l / 2, z1: z + l / 2, alto });
    // Barreras de colores a los lados de las dos rectas
    const barra = (x, z0, z1, a, b) => { const l = []; for (let z = z0; z < z1; z += 5) l.push({ x, z: z + 2.5, y: .5, c: Math.round(z / 5) % 2 ? a : b }); copias(caja(.7, 1, 4.9, 0, 0, 0, 0xffffff, null, .08).g, new THREE.MeshLambertMaterial(), l); muro(x, (z0 + z1) / 2, .8, z1 - z0); };
    barra(-103.4, -266, 122, 0xffffff, 0xe5302a); barra(-72.6, -266, 96, 0xffffff, 0xe5302a); barra(RADAR.x - 12.6, -250, 150, 0xffffff, 0x2f7bff); barra(RADAR.x + 12.6, -250, 190, 0xffffff, 0x2f7bff);
    // Colchones al final, por si acaso
    copias(caja(5, 1.8, 2.4, 0, .9, 0, 0xffffff, null, .5).g, new THREE.MeshLambertMaterial(), [...Array(6)].map((_, i) => ({ x: -100.5 + i * 5, z: -258, c: i % 2 ? 0xff5d8f : 0xffd23f })).concat([...Array(5)].map((_, i) => ({ x: RADAR.x - 10 + i * 5, z: -249, c: i % 2 ? 0x2f7bff : 0xffd23f })))); muro(-88, -258, 31, 2.6, 1.9); muro(RADAR.x, -249, 25, 2.6, 1.9);
    // Arcos de salida y de llegada
    const arco = (x, z, w, texto, c, y = 8) => { malla([cil(.35, .45, y, -w / 2, y / 2, 0, 0xffffff), cil(.35, .45, y, w / 2, y / 2, 0, 0xffffff), caja(w + 1.4, 1.9, .5, 0, y, 0, c, null, .1)], x, 0, z); for (const a of [0, PI]) rotulo(texto, css3(c), x, y, z + (a ? -.3 : .3), a, Math.min(w - 1, 15)); for (const s of [-1, 1]) Ciudad.arboles.push({ x: x + s * w / 2, z, r: .5 }); };
    arco(-88, DRAG.z0 - Arranque.LARGO, 29, '🏁 META', 0xe5302a); arco(-88, DRAG.z0 + 26, 29, '🚦 ACELERACIÓN', 0xe5302a); arco(RADAR.x, RADAR.z0 + 20, 23, '⚡ VELOCIDAD', 0x2f5fd8); arco(RADAR.x, RADAR.z1, 23, '📡 RADAR', 0x2f5fd8);
    // El semáforo de la salida
    { const p = [cil(.2, .3, 5, 0, 2.5, 0, 0x3b4157), caja(1.7, 5, .7, 0, 6.4, 0, 0x1d1f28, null, .15)]; malla(p, -88, 0, DRAG.z0 - 9); Ciudad.arboles.push({ x: -88, z: DRAG.z0 - 9, r: .6 }); H.focos = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(.46, 14, 10), new THREE.MeshBasicMaterial({ color: 0x3a3f4d, toneMapped: false })); m.position.set(-88, 8.2 - i * 1.18, DRAG.z0 - 8.55); g.add(m); return m; }); }
    // El tablero del radar
    { const t = G.tex(256, 128, () => {}); H.radar = { x: t.image.getContext('2d'), t }; const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(RADAR.x, 12.4, RADAR.z1 + .4); g.add(m); malla([caja(9.8, 5.2, .5, 0, 12.4, 0, 0x1d1f28, null, .15), cil(.2, .2, 2.4, -3, 9.4, 0, 0xffffff), cil(.2, .2, 2.4, 3, 9.4, 0, 0xffffff)], RADAR.x, 0, RADAR.z1); pintarRadar('---'); }
    // Tribunas con público
    const gradas = [], caras = []; for (const [x, z] of TRIBUNA) { const s = x < 0 ? -1 : 1; for (let k = 0; k < 4; k++) gradas.push({ x: x - s * k * 1.7, z, y: .5 + k * .75, sx: 1.7, sy: 1 + k * 1.5, sz: 30, c: k % 2 ? 0xe9edf5 : 0xffd23f }); for (let i = 0; i < 44; i++) { const k = i % 4; caras.push({ x: x - s * k * 1.7, z: z - 14 + (i * 7.3 % 28), y: 1.35 + k * 1.5, c: [0xee4266, 0x3a86ff, 0x2fbf71, 0xffd23f, 0x9b5de5, 0xff8c42][i % 6], f: i }); } muro(x - s * 2.6, z, 7.4, 30.6, 4); }
    copias(new THREE.BoxGeometry(1, 1, 1).translate(0, 0, 0), new THREE.MeshLambertMaterial(), gradas.map(q => ({ ...q, y: q.sy / 2 }))); { const cu = new THREE.CylinderGeometry(.3, .38, .9, 8), ca = new THREE.SphereGeometry(.28, 10, 8), piel = [0xffd9b8, 0xe8b48a, 0xb97a50, 0x7c4c30]; publico = [[copias(cu, new THREE.MeshLambertMaterial(), caras), caras, 0], [copias(ca, new THREE.MeshLambertMaterial(), caras.map((q, i) => ({ ...q, y: q.y + .7, c: piel[i % 4] }))), caras, .7]]; }
    // Salón de las marcas: una tarima por marca, con su mejor carro
    PUESTO.forEach(({ m, x, z }, i) => {
      malla([cil(4.6, 4.9, .5, 0, .25, 0, 0xffffff, 40), cil(4.2, 4.2, .1, 0, .53, 0, m.color, 40), caja(.5, 7.4, .5, 0, 3.7, -5.6, 0xffffff, null, .1), cil(2.1, 2.1, .4, 0, 7.6, -5.6, 0xffffff, 32, [X90, 0, 0])], x, 0, z); Ciudad.arboles.push({ x, z, r: 4.9, alto: 3 }, { x, z: z - 5.6, r: .6 });
      const t = G.tex(256, 256, (q, w) => Marcas.pintarLogo(q, m.id, w)), l = new THREE.Mesh(new THREE.CircleGeometry(2, 32), new THREE.MeshBasicMaterial({ map: t })); l.position.set(x, 7.6, z - 5.38); g.add(l); rotulo(m.nombre.toUpperCase(), css3(m.color === 0xffc21a ? 0xb57a00 : m.color), x, 5, z - 5.3, 0, 7.4);
      const tipo = [...m.modelos].filter(k => NUEVOS[k]).pop(), q = crearCarro(tipo, Tienda.CATALOGO.find(c => c.tipo === tipo).color); q.position.set(x, .58, z); q.rotation.y = i; g.add(q); giran.push(q);
      local({ tipo: 'carros', marca: i ? null : 'auto', vende: 'carros', nombre: i ? 'Salón ' + m.nombre : 'Salón de las marcas', ico: '🏷️', get boton() { return m.nombre.toUpperCase(); }, x, z: z + 7, r: 4.6, listo: () => !E, usar() { J.soltar(); $('hud').classList.add('oculto'); Tienda.abrir('carros', false, null, null, { marca: m.id, ico: Marcas.gama(m)[2], nombre: 'Salón ' + m.nombre }); } });
    });
    GAMAS.forEach((q, i) => poste(`${q[2]} ${q[1].toUpperCase()}`, ['#2f9e52', '#2f6fd8', '#d96a14', '#6b2fb0'][i], EXPO.x + [-38, 38][i % 2], [-63, -91][i > 1 ? 1 : 0], 0, 11, 11.6));
    // Edificio de la exhibición
    { const x = EXPO.x, z = EXPO.z, C = 0xd94a6a; malla([caja(56, 9, 22, 0, 4.5, -2, 0xf6f3ff, null, -1), caja(58, 1.2, 24, 0, 9.4, -2, C, null, .2), caja(16, 6.4, .5, 0, 3.2, 9.1, 0x35203f, null, -1), ...[-1, 1].flatMap(s => [caja(3.6, 6.6, .5, s * 9.6, 3.3, 9.3, C, null, .3), caja(13, 4.6, .3, s * 19, 4, 9.1, 0x9fd4ff, null, -1), cil(.7, .8, 9, s * 27, 4.5, 10, 0xffffff), { g: new THREE.SphereGeometry(1.2, 16, 12), p: [s * 27, 9.8, 10], c: 0xffd23f }]), caja(18, .14, 8, 0, .07, 13, C, null, -1)], x, 0, z); rotulo('✨ EXHIBICIÓN DE CARROS', '#7a1f4a', x, 11.4, z + 10.2, 0, 26); muro(x, z - 2, 56, 22, 10); for (const s of [-1, 1]) Ciudad.arboles.push({ x: x + s * 27, z: z + 10, r: 1 }); }
    // El lote: líneas, faroles y la caseta
    cerco = new THREE.Group(); g.add(cerco);
    malla([caja(5, 3.4, 4, 0, 1.7, 0, 0xffffff, null, .1), caja(5.6, .5, 4.6, 0, 3.6, 0, 0x2f7bff, null, .15), caja(3.4, 1.4, .1, 0, 2.2, -2.05, 0x9fd4ff, null, -1)], LOTE.x + 26, 0, LOTE.z + LOTE.L + 6); muro(LOTE.x + 26, LOTE.z + LOTE.L + 6, 5.2, 4.2, 4); rotulo('🅿️ ESCUELA DE PARQUEO', '#2f5fd8', LOTE.x + 26, 5.2, LOTE.z + LOTE.L + 6, 0, 13);
    // Entradas de los juegos
    const zona = (x, z, c, ico) => { malla([cil(4.4, 4.4, .08, 0, .05, 0, c, 32), cil(3.7, 3.7, .1, 0, .06, 0, 0xffffff, 32), cil(3.2, 3.2, .12, 0, .07, 0, c, 32)], x, 0, z); };
    const juego = (nombre, ico, x, z, c, usar, boton = 'JUGAR') => { zona(x, z, c, ico); local({ tipo: 'reto', nombre, ico, boton, x, z, r: 5.4, marca: 'carrera', listo: () => !E && !Mapas.reto, usar }); };
    juego('Recta de aceleración', '🚦', -66, 118, 0xe5302a, menuDrag); juego('Pista de velocidad', '⚡', 92, 168, 0x2f7bff, menuRadar); juego('Escuela de parqueo', '🅿️', LOTE.x + 14, LOTE.z + LOTE.L + 9, 0x2fbf71, menuParqueo); juego('Exhibición de carros', '✨', EXPO.x, EXPO.z + 17, 0xffd23f, () => Exhibicion.abrir(), 'EXHIBIR');
    poste('🚦 ACELERACIÓN', '#e5302a', -52, 139, 0, 11, 4.6); poste('⚡ VELOCIDAD', '#2f5fd8', 70, 142, 0, 10, 4.6); poste('🅿️ PARQUEO', '#1f8f55', -8, 128, 0, 9, 4.6); poste('🏷️ MARCAS Y EXHIBICIÓN', '#7a1f4a', 24, 128, 0, 13, 4.6);
    kiosco(-34, 176, PI, 'Pits de comida', '🌭', 'fiesta', 0xe5302a); cofre('meta', -60, -200, 20, 'Cofre de la meta'); cofre('radar', 146, -210, 20, 'Cofre del radar'); cofre('atras', EXPO.x, -160, 15, 'Cofre escondido');
    // Banderines y árboles donde no estorban
    { const p = []; for (const x of [-34, 50]) for (let k = 0; k < 4; k++) { const c = [0xee4266, 0xffd23f, 0x3a86ff, 0x2fbf71][k]; p.push(cil(.09, .11, 7, x + k * 3, 3.5, 146, 0xffffff, 8), caja(.06, 1.2, 2, x + k * 3, 6.2, 147, c, null, -1)); } malla(p); }
    const libre = (x, z) => !(x < -58) && !(x > 82 && x < 134) && !(Math.abs(x - 8) < 64 && z > -146 && z < 70) && !(z > 118) || (x > 142 || x < -114 || z < -150 && x > -56 && x < 82) && Math.max(Math.abs(x), Math.abs(z)) < B, l = []; for (let k = 0; k < 2200 && l.length < 95; k++) { const x = (rnd() - .5) * B * 1.94, z = (rnd() - .5) * B * 1.94; if (!libre(x, z) || Math.hypot(x - 146, z + 210) < 9 || Math.hypot(x - EXPO.x, z + 160) < 9 || Math.hypot(x + 60, z + 200) < 9 || l.some(q => Math.hypot(q.x - x, q.z - z) < 8)) continue; const s = .8 + rnd() * .7; l.push({ x, z, s, r: rnd() * 6, c: [0xffffff, 0xe6ffd8, 0xd2f5c4][k % 3] }); Ciudad.arboles.push({ x, z, r: .6 * s }); }
    copias(juntar([cil(.3, .42, 2.4, 0, 1.2, 0, 0x9a6a3c, 8), bola(1.7, 0, 3.6, 0, 0x3fae4a, 2), bola(1.2, 1, 3, .4, 0x57c75a, 2), bola(1.1, -.9, 3.1, -.4, 0x349c42, 2)]), new THREE.MeshLambertMaterial({ vertexColors: true }), l);
  }
  function pintarRadar(t, c = '#ffb01f') { if (!H || !H.radar) return; const { x, t: tex } = H.radar; x.fillStyle = '#0c0f1a'; x.fillRect(0, 0, 256, 128); x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 84px "Trebuchet MS",sans-serif'; x.fillText(t, 128, 54); x.font = 'bold 26px "Trebuchet MS",sans-serif'; x.fillStyle = '#ffffff'; x.fillText('km/h', 128, 110); tex.needsUpdate = true; }

  // ---------- La hoja de los menús y los resultados ----------
  function hoja(titulo, partes, botones) {
    J.soltar(); $('au-titulo').textContent = titulo; $('au-medio').replaceChildren(...partes); $('au-medio').scrollTop = 0;
    $('au-pie').replaceChildren(...botones.map(([t, f, claro]) => { const b = cosa('button', claro ? 'ficha boton' : 'grande', t); b.onclick = () => { Sonido.aro(); ver('autodromo', false); f(); }; return b; })); ver('autodromo', true);
  }
  const foto = (tipo, c = 'au-foto') => { const im = new Image(); im.src = GranPremio.foto(tipo); im.alt = ''; im.draggable = false; im.className = c; return im; }, dilo = (t, c = '') => cosa('p', c, t), nada = () => {};
  function miCarro() { const v = J.carro; if (!v || v.t.barco || v.t.avion || v.alado) { Sonido.no(); J.aviso('🚗 Ven en un carro. Junto al aeropuerto hay prestados'); return null; } return v; }
  const ficha = (ico, t, v) => { const d = cosa('div', 'au-dato'); d.append(cosa('em', '', ico), cosa('b', '', v), cosa('small', '', t)); return d; };

  // ---------- 🚦 Recta de aceleración ----------
  function rivalDe(tipo) { // un carro de la misma gama, para que gane quien arranca mejor y no el más caro
    const p = k => (Tienda.CATALOGO.find(q => q.tipo === k) || { precio: 0 }).precio, G1 = GAMAS.find(q => p(tipo) <= q[5]) || GAMAS[3], l = MARCAS.filter(m => m.gama === G1[0]).flatMap(m => m.modelos).filter(k => k !== tipo && !CHASIS[k].abierto); return l[Math.floor(Math.random() * l.length)];
  }
  function menuDrag() {
    const v = miCarro(); if (!v) return; const d = datos(), rec = d.rec.drag[v.tipo], l = cosa('div', 'au-tres');
    NIV.forEach((n, i) => { const b = cosa('button', 'au-op'); b.append(cosa('em', '', d.gano[i] ? MED[i] : ['🙂', '😎', '🔥'][i]), cosa('b', '', n), cosa('small', '', d.gano[i] ? 'Ya le ganaste' : '¿Le ganas?')); b.onclick = () => { ver('autodromo', false); empezarDrag(i); }; l.append(b); });
    const c = cosa('div', 'au-fila'); const t = cosa('div', 'au-texto'); t.append(dilo('1. Toca ACELERA cuando salga la luz verde.'), dilo('2. Toca CAMBIO cuando la aguja llegue a lo verde.'), dilo(rec ? `⏱️ Tu mejor tiempo con este carro: ${rec.toFixed(2)} s` : '⏱️ Tu rival usa un carro parecido al tuyo.', 'au-ojo')); c.append(foto(v.tipo), t); hoja('🚦 Recta de aceleración', [c, l], [['✖️ Volver', nada, true]]);
  }
  function quieto(v) { v.vx = v.vz = v.vy = v.giroV = v.vol = v.dir = 0; v.empuje = 0; v.y = 0; v.piso = true; v.rolido = v.voltea = 0; }
  function empezarDrag(dif) {
    const v = miCarro(); if (!v) return; limpiarZona(-104, -72, -266, 124, v); quieto(v); v.x = DRAG.x; v.z = DRAG.z0; v.a = PI; const tipo = rivalDe(v.tipo), k = Arranque.RIVAL[dif], r = J.nuevoAuto(tipo, [0x3a86ff, 0xff70a6, 0x2fbf71, 0x9b5de5][Math.floor(Math.random() * 4)], DRAG.x2, DRAG.z0, PI, 'rival');
    E = { tipo: 'drag', dif, v, r, T: { max: v.t.max, acel: v.t.acel }, R: { max: v.t.max * k[0], acel: v.t.acel * k[0] }, yo: Arranque.nuevo(), el: Arranque.nuevo(), fase: 'luces', t: -1.2, verde: 2.3 + Math.random() * 1.1, justos: 0, sale: null, saleR: null }; r.tieso = true; J.cam.salta = true; entrar(); boton('ESPERA', ''); focos(-1); Sonido.publico(.6); dice('🚦 Espera la luz verde…');
  }
  const focos = n => { if (H && H.focos) H.focos.forEach((m, i) => m.material.color.set(n === 3 ? i === 3 ? 0x3dff7a : 0x3a3f4d : i <= n ? 0xffb01f : 0x3a3f4d)); };
  function tocar() { // el botón grande: arrancar y cambiar de marcha
    if (!E || E.tipo !== 'drag') return;
    if (E.fase === 'luces') { if (E.t < E.verde) { if (E.t > 0) { E.t = -1; E.verde = 2.3 + Math.random() * 1.1; E.foco = -1; focos(-1); Sonido.no(); dice('😅 ¡Casi! Se arranca con la verde'); } return; } }
    if (E.fase !== 'corre') return; if (E.sale === null) { E.sale = E.t; Sonido.tono(6); dice(E.sale < .35 ? '⚡ ¡Qué reflejos!' : E.sale < .8 ? '👍 ¡Buena salida!' : '🚗 ¡Vamos!'); return; }
    const q = Arranque.cambio(E.yo, E.dif); if (!q) return; if (q === 'justo') { E.justos++; Sonido.tono(5 + E.yo.m * 2); dice('🔥 ¡Cambio perfecto!'); J.estallido(E.v.x, .8, E.v.z + 2.6, [0xffd23f, 0xff8c42, 0xffffff], 10, 4); } else { Sonido.llave(); dice(q === 'pronto' ? '🐢 Muy pronto: espera lo verde' : '⏰ Un poquito tarde'); }
  }
  function pasoDrag(dt) {
    const { v, r, yo, el } = E; E.t += dt;
    if (E.fase === 'luces') { const n = Math.floor(E.t / .7); if (E.t < E.verde) { if (E.t > 0 && n !== E.foco && n < 3) { E.foco = n; focos(n); Sonido.bip(false); } } else { E.fase = 'corre'; E.t = 0; focos(3); Sonido.bip(true); boton('ACELERA', 'verde'); } return; }
    if (E.fase === 'corre') {
      if (E.saleR === null && E.t > Arranque.RIVAL[E.dif][1]) E.saleR = E.t;
      if (E.sale !== null && !yo.fin) { Arranque.paso(yo, E.T, dt); if (yo.d >= Arranque.LARGO) { yo.fin = E.t; yo.v = yo.f; Sonido.final(); J.estallido(v.x, 4, v.z, J.FIESTA, 34); } } if (E.saleR !== null && !el.fin) { Arranque.robot(el, E.dif); Arranque.paso(el, E.R, dt); if (el.d >= Arranque.LARGO) el.fin = E.t; }
      if (E.sale !== null) { const verde = yo.rpm >= Arranque.VERDE[E.dif] && yo.m < 3; if (E.pinta !== yo.m + ':' + verde) { E.pinta = yo.m + ':' + verde; boton(yo.m > 2 ? '¡A FONDO!' : 'CAMBIO', verde ? 'verde' : ''); } }
      if (E.t > 25 && E.sale === null) { parar(); return J.aviso('👋 Vuelve cuando quieras'); } if (yo.fin) { E.fase = 'fin'; E.t = 0; E.gano = !el.fin || yo.fin < el.fin; boton('', 'nada'); dice(E.gano ? '🏆 ¡Ganaste!' : '🏁 ¡Llegaste!'); }
    } else { for (const c of [yo, el]) if (c.fin || c === yo) { c.f *= Math.exp(-1.25 * dt); c.d += c.f * dt; } else { Arranque.robot(c, E.dif); Arranque.paso(c, E.R, dt); if (c.d >= Arranque.LARGO) c.fin = yo.fin + E.t; } if (E.t > 2.4) return finDrag(); }
    r.z = DRAG.z0 - el.d; r.vx = 0; r.vz = -el.f; r.x = DRAG.x2; r.a = PI; r.y = 0;
    if ((humo -= dt) <= 0) { humo = .05; for (const [c, q] of [[yo, v], [el, r]]) if (c.f > 1 && c.d < 22) Humo.lanzar(q.x + al(-1, 1), .4, q.z + 2, al(-1, 1), al(.6, 1.4), al(1, 3), 0xe9edf5, 1, 1.1, 2.6, .4); }
  }
  function finDrag() {
    const { yo, v, dif, gano, sale, justos } = E, d = datos(), s = Math.round(yo.fin * 100) / 100, antes = d.rec.drag[v.tipo], nuevo = !antes || s < antes, plata = Economia.premio(J.guardado, { que: 'aceleracion', tipo: 'carrera', minutos: .6, dificultad: dif, gano }); if (nuevo) d.rec.drag[v.tipo] = s;
    let gem = 0; if (gano && !d.gano[dif]) { d.gano[dif] = 1; gem = gema([Economia.LOGRO.chico, Economia.LOGRO.medio, Economia.LOGRO.grande][dif]); } J.ganar(plata); Niveles.sumar('carrera', 18 + (gano ? 10 : 0)); J.guardar(); parar(true, 'drag');
    const f = cosa('div', 'au-datos'); f.append(ficha('⏱️', nuevo ? '¡Tu mejor tiempo!' : `Tu mejor: ${antes.toFixed(2)} s`, s.toFixed(2) + ' s'), ficha('⚡', 'Reflejos al salir', sale.toFixed(2) + ' s'), ficha('🔥', 'Cambios perfectos', `${justos} de 3`), ficha('🏎️', 'En la meta ibas a', Math.round(yo.v * 3.6) + ' km/h'));
    hoja(gano ? '🏆 ¡Ganaste la carrera!' : '🏁 ¡Qué buena carrera!', [f, dilo(gano ? justos === 3 ? '¡Todos los cambios perfectos! Eres un crack.' : 'Con más cambios en lo verde vas aún más rápido.' : 'Consejo: cambia cuando la aguja entre a lo verde.'), dilo(`+${plata} 🪙${gem ? ` +${gem} 💎` : ''}`, 'au-premio')], [['🔁 Otra vez', () => empezarDrag(dif)], ['Cambiar rival', menuDrag, true], ['✖️ Salir', nada, true]]); if (gano) Sonido.fanfarria();
  }

  // ---------- ⚡ Pista de velocidad ----------
  // Carros más rápidos tienen menos flechas y más separadas: hay el mismo tiempo para moverse
  const flechas = (max, z = Math.random) => { const paso = Math.max(34, max * .95), n = Math.min(9, Math.floor((RADAR.z0 - 46 - RADAR.z1 - 14) / paso)), l = []; let k = 1; for (let i = 0; i < n; i++) { const o = [0, 1, 2].filter(q => q !== k); k = o[Math.floor(z() * o.length)]; l.push({ x: RADAR.x + (k - 1) * 5.6, z: RADAR.z0 - 46 - i * paso }); } return l; };
  function menuRadar() {
    const v = miCarro(); if (!v) return; const d = datos(), rec = d.rec.radar[v.tipo], mejor = Object.entries(d.rec.radar).sort((a, b) => b[1] - a[1])[0], c = cosa('div', 'au-fila'), t = cosa('div', 'au-texto'); t.append(dilo('Mantén ACELERA y mueve la palanca a los lados.'), dilo('Pasa por las flechas verdes: cada una te da más velocidad.'), dilo(rec ? `📡 Tu mejor marca con este carro: ${rec} km/h` : '📡 Al final, un radar dice a cuánto ibas.', 'au-ojo')); if (mejor && mejor[0] !== v.tipo && TIPOS[mejor[0]]) t.append(dilo(`👑 Tu récord: ${mejor[1]} km/h con ${TIPOS[mejor[0]].nombre}`)); c.append(foto(v.tipo), t); hoja('⚡ Pista de velocidad', [c], [['🚀 ¡Vamos!', empezarRadar], ['✖️ Volver', nada, true]]);
  }
  function empezarRadar() {
    const v = miCarro(); if (!v) return; limpiarZona(RADAR.x - 12, RADAR.x + 12, -250, 190, v); quieto(v); v.x = RADAR.x; v.z = RADAR.z0; v.a = PI; const l = flechas(v.t.max), mat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), geo = juntar([caja(5, .06, 7, 0, .05, 0, 0x0f7a4c, null, -1), ...[-1, 1].flatMap(s => [caja(.35, 3.4, .35, s * 2.7, 1.7, 0, 0x3dffa0, null, -1), bola(.5, s * 2.7, 3.7, 0, 0xffffff, 1)]), ...[0, 1, 2].flatMap(k => [-1, 1].map(s => caja(2.5, .08, .8, s * .85, .1, -1.9 + k * 1.9, k % 2 ? 0xffffff : 0x8dffc8, [0, s * -.62, 0], -1)))]);
    for (const q of l) { q.m = new THREE.Mesh(geo, mat); q.m.position.set(q.x, 0, q.z); H.g.add(q.m); } E = { tipo: 'radar', v, l, i: 0, bien: 0, racha: 0, f: 0, extra: 0, t: 0, fase: 'corre', lado: 0 }; J.cam.salta = true; pintarRadar('---'); entrar(); dice('🚀 ¡Mantén ACELERA!'); Sonido.fanfarria();
  }
  function pasoRadar(dt, gas, dir) {
    const { v } = E, T = v.t; E.t += dt; E.gas = gas;
    if (E.fase === 'corre') {
      const meta = T.max * (1 + E.extra); if (gas) E.f = E.f < meta ? Math.min(meta, E.f + T.acel * .7 * Math.max(.22, 1 - E.f / meta * .85) * dt + (E.golpe > 0 ? 16 * dt : 0)) : meta; else E.f *= Math.exp(-.5 * dt); E.golpe = Math.max(0, (E.golpe || 0) - dt);
      E.lado = mezcla(E.lado, dir, suave(11, dt)); v.x = lim(v.x + E.lado * (E.f > 1 ? 13 : 0) * dt, RADAR.x - 9, RADAR.x + 9); const q = E.l[E.i];
      if (q && v.z <= q.z + 3) { E.i++; if (Math.abs(v.x - q.x) < 3.1) { E.bien++; E.racha++; E.extra += .42 / E.l.length; E.golpe = .5; Sonido.tono(3 + E.bien); J.estallido(v.x, 1, v.z, [0x3dffa0, 0x26e0ff, 0xffffff], 14, 7); dice(E.racha > 2 ? `⚡ ¡${E.racha} seguidas!` : '⚡ ¡Turbo!'); } else { E.racha = 0; dice('👉 ¡Busca la otra flecha!'); } q.m.visible = false; }
      if (v.z <= RADAR.z1) { E.fase = 'fin'; E.t = 0; E.kmh = Math.round(E.f * 3.6); pintarRadar(E.kmh, '#3dff7a'); Sonido.foto(); J.estallido(v.x, 5, v.z, J.FIESTA, 40); dice(`📡 ¡${E.kmh} km/h!`); }
      if (E.f < .5 && E.t > 25) { parar(); return J.aviso('👋 Vuelve cuando quieras'); }
    } else { E.f *= Math.exp(-2.6 * dt); E.lado = mezcla(E.lado, 0, suave(8, dt)); if (E.t > 2.3) return finRadar(); }
    v.dir = E.lado; v.a = PI - E.lado * .16; v.z -= E.f * dt; v.vx = 0; v.vz = -E.f; if (E.golpe > 0) J.Particulas.lanzar(v.x + al(-.5, .5), .6, v.z + 2.6, al(-1, 1), al(0, 1), 9, uno([0x26e0ff, 0x3dffa0, 0xffffff]), .35, .35, 0);
  }
  function finRadar() {
    const { v, kmh, bien, l } = E, d = datos(), antes = d.rec.radar[v.tipo], nuevo = !antes || kmh > antes, p = bien / l.length, est = p >= .85 ? 3 : p >= .5 ? 2 : 1, plata = Economia.premio(J.guardado, { que: 'radar', tipo: 'habilidad', minutos: .6, dificultad: est - 1, gano: est > 1 }); if (nuevo) d.rec.radar[v.tipo] = kmh; let gem = 0; if (est === 3 && !d.turbo) { d.turbo = 1; gem = gema(Economia.LOGRO.medio); } J.ganar(plata); Niveles.sumar('habilidad', 12 + est * 4); J.guardar(); parar(true, 'radar');
    const f = cosa('div', 'au-datos'); f.append(ficha('📡', nuevo ? '¡Tu mejor marca!' : `Tu mejor: ${antes} km/h`, kmh + ' km/h'), ficha('⚡', 'Flechas turbo', `${bien} de ${l.length}`), ficha('🏎️', 'Sin turbo llega a', Math.round(v.t.max * 3.6) + ' km/h')); hoja('⭐'.repeat(est) + ' ' + (est === 3 ? '¡Como un rayo!' : est === 2 ? '¡Muy rápido!' : '¡Buen intento!'), [f, dilo(est === 3 ? 'Pasaste por casi todas las flechas.' : 'Mira de lejos la próxima flecha y muévete con tiempo.'), dilo(`+${plata} 🪙${gem ? ` +${gem} 💎` : ''}`, 'au-premio')], [['🔁 Otra vez', empezarRadar], ['✖️ Salir', nada, true]]);
  }

  // ---------- 🅿️ Escuela de parqueo ----------
  // Lo que ocupa cada carro visto desde arriba: [mitad del ancho, mitad del largo]
  const cajas = {}; function caja2(tipo) { if (!cajas[tipo]) { const g = geoCuerpo(tipo, TIPOS[tipo].color || 0xffffff); if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, H2 = CHASIS[tipo]; cajas[tipo] = [Math.max(H2.x + H2.a / 2, Math.min(1.25, Math.max(b.max.x, -b.min.x))) * 1.12, Math.max(b.max.z, -b.min.z) * 1.12]; } return cajas[tipo]; }
  const esquinas = o => { const s = Math.sin(o.a), c = Math.cos(o.a); return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([u, w]) => [o.x + c * u * o.w + s * w * o.l, o.z - s * u * o.w + c * w * o.l]); };
  // ¿Se tocan dos cajas giradas? Devuelve hacia dónde y cuánto hay que separarlas
  function toca(A, B2) { const a = esquinas(A), b = esquinas(B2); let m = null; for (const g of [A.a, A.a + X90, B2.a, B2.a + X90]) { const nx = Math.sin(g), nz = Math.cos(g), p = l => { const q = l.map(([x, z]) => x * nx + z * nz); return [Math.min(...q), Math.max(...q)]; }, [a0, a1] = p(a), [b0, b1] = p(b), k = Math.min(a1 - b0, b1 - a0); if (k <= 0) return null; if (!m || k < m[2]) { const s = (a0 + a1) < (b0 + b1) ? -1 : 1; m = [nx * s, nz * s, k]; } } return m; }
  function dentro(v, M, fija) { // qué tan bien quedó: 0 afuera, 1 pisando, 2 adentro pero torcido o al revés, 3 perfecto
    const s = Math.sin(M.a), c = Math.cos(M.a), en = ([x, z]) => { const dx = x - M.x, dz = z - M.z; return Math.abs(dx * c - dz * s) <= M.w + .12 && Math.abs(dx * s + dz * c) <= M.l + .12; }, n = esquinas(v).filter(en).length; if (!n) return 0; if (n < 4) return 1; let d = Math.abs(Math.atan2(Math.sin(v.a - M.a), Math.cos(v.a - M.a))); if (!fija) d = Math.min(d, PI - d); return d < .22 ? 3 : 2;
  }
  function menuParqueo() {
    const d = datos(), l = cosa('div', 'au-niveles'); let abierto = 0; while (abierto < NIVELES_P.length - 1 && d.est[abierto]) abierto++;
    NIVELES_P.forEach((N, i) => { const b = cosa('button', 'au-nivel' + (i > abierto ? ' cerrado' : i === abierto && !d.est[i] ? ' toca' : '')), e = d.est[i] || 0; b.append(cosa('em', '', i > abierto ? '🔒' : N.ico), cosa('b', '', `${i + 1}. ${N.nombre}`), cosa('small', '', i > abierto ? 'Gana el anterior' : '★'.repeat(e) + '☆'.repeat(3 - e))); b.onclick = () => { if (i > abierto) { Sonido.no(); return; } ver('autodromo', false); empezarParqueo(i); }; l.append(b); });
    const n = NIVELES_P.reduce((s, _, i) => s + (d.est[i] || 0), 0); hoja('🅿️ Escuela de parqueo', [dilo(`⭐ ${n} de ${NIVELES_P.length * 3} · Los carros los presta la escuela`), l], [['✖️ Volver', nada, true]]);
  }
  function empezarParqueo(n) {
    const N = NIVELES_P[n], C = LOTE, previo = J.carro, donde = [J.jugador.x, J.jugador.z, J.jugador.a]; if (previo) J.bajar(); limpiarZona(C.x - C.L, C.x + C.L, C.z - C.L, C.z + C.L, previo, true); if (previo) { previo.modo = 'espera'; previo.guarda = previo.deMapa; previo.deMapa = null; } // así nadie lo usa ni lo quita mientras se juega
    const g = new THREE.Group(), obs = [], conos = [], m = N.meta, M = { x: C.x + m[0], z: C.z + m[1], a: m[2], w: m[3] / 2, l: m[4] / 2 }; H.g.add(g);
    for (const [x, z, a, tipo, color] of N.autos || []) { const q = crearCarro(tipo, color || Tienda.CATALOGO.find(k => k.tipo === tipo).color), [w, l] = caja2(tipo); q.position.set(C.x + x, 0, C.z + z); q.rotation.y = a; g.add(q); obs.push({ x: C.x + x, z: C.z + z, a, w: w * .96, l: l * .97, g: q, bam: 0 }); }
    for (const [x, z, w, l] of N.muros || []) { const q = new THREE.Mesh(juntar([caja(w, 2.4, l, 0, 1.2, 0, 0xe9d5c0, null, .1), caja(w + .2, .3, l + .2, 0, 2.5, 0, 0xc0503c, null, .08)]), matMate); q.position.set(C.x + x, 0, C.z + z); q.castShadow = true; g.add(q); obs.push({ x: C.x + x, z: C.z + z, a: 0, w: w / 2, l: l / 2 }); }
    const geoC = juntar([caja(.8, .08, .8, 0, .04, 0, 0xff7a1a, null, -1), { g: new THREE.ConeGeometry(.32, 1.1, 14), p: [0, .6, 0], c: 0xff7a1a }, H.cil(.2, .25, .2, 0, .55, 0, 0xffffff)]); for (const [x, z] of N.conos || []) { const q = new THREE.Mesh(geoC, matMate); q.position.set(C.x + x, 0, C.z + z); q.castShadow = true; g.add(q); conos.push({ x: C.x + x, z: C.z + z, g: q, cae: 0 }); }
    for (const [x, z, w, l] of [[0, -C.L, C.L, .4], [0, C.L, C.L, .4], [-C.L, 0, .4, C.L], [C.L, 0, .4, C.L]]) { const q = new THREE.Mesh(juntar([caja(w * 2, .7, l * 2, 0, .35, 0, 0xffd23f, null, .1)]), matMate); q.position.set(C.x + x, 0, C.z + z); g.add(q); obs.push({ x: C.x + x, z: C.z + z, a: 0, w, l }); }
    const piso = new THREE.Mesh(new THREE.PlaneGeometry(M.w * 2, M.l * 2).rotateX(-X90), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .6, depthWrite: false, toneMapped: false })); piso.position.set(M.x, .04, M.z); piso.rotation.y = M.a; g.add(piso);
    const raya = new THREE.Mesh(juntar([...[-1, 1].map(s => caja(.22, .05, M.l * 2, s * M.w, .06, 0, 0xffffff, null, -1)), caja(M.w * 2, .05, .22, 0, .06, M.l, 0xffffff, null, -1), caja(M.w * 2, .05, .22, 0, .06, -M.l, 0xffffff, null, -1), ...(N.fija ? [caja(.4, .05, 2.2, 0, .07, -.4, 0xffffff, null, -1), ...[-1, 1].map(s => caja(.4, .05, 1.3, s * .42, .07, .75, 0xffffff, [0, s * -.75, 0], -1))] : [])]), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); raya.position.set(M.x, 0, M.z); raya.rotation.y = M.a; g.add(raya);
    const faro = new THREE.Mesh(new THREE.ConeGeometry(.9, 1.8, 4).rotateX(PI), new THREE.MeshBasicMaterial({ color: 0x3dff7a, toneMapped: false })); faro.position.set(M.x, 6, M.z); g.add(faro);
    const v = J.nuevoAuto(N.carro, N.c, C.x + N.ini[0], C.z + N.ini[1], N.ini[2]); v.escuela = true; J.subir(v, true); v.t = { ...v.t, max: 8, acel: 8, nitro: 0, freno: 22 }; v.y = 0; const [w, l] = caja2(N.carro); cuerdas(); E = { tipo: 'parqueo', n, N, v, g, obs, conos, M, w: w * .95, l: l * .97, piso, faro, toques: 0, seco: 0, bien: 0, t: 0, fase: 'corre', previo, donde, cg: N.ini[2] }; J.cam.salta = true; E.salta = true; entrar(); dice(`${N.ico} ${N.dice}`, 4);
  }
  const cuerdas = () => J.soltar();
  function pasoParqueo(dt) {
    const { v, M, obs, conos } = E; E.t += dt; E.seco = Math.max(0, E.seco - dt); E.faro.position.y = 6 + Math.sin(E.t * 3) * .5; E.faro.rotation.y = E.t * 1.5;
    if (E.fase === 'fin') { v.vx *= Math.exp(-6 * dt); v.vz *= Math.exp(-6 * dt); if (E.t > 1.5) finParqueo(); return; }
    const te = J.ctl.teclas; if (!(J.ctl.gas || J.ctl.freno || te.ArrowUp || te.KeyW || te.ArrowDown || te.KeyS || te.Space)) { const q = Math.exp(-5 * dt); v.vx *= q; v.vz *= q; } // al soltar, el carro para pronto: así es fácil quedar en el cuadro
    const s = Math.hypot(v.vx, v.vz), top = 7; if (s > top) { v.vx *= top / s; v.vz *= top / s; }
    const yo = { x: v.x, z: v.z, a: v.a, w: E.w, l: E.l };
    for (const o of obs) { if (Math.hypot(o.x - v.x, o.z - v.z) > Math.hypot(o.w, o.l) + E.l + 1.5) continue; const q = toca(yo, o); if (o.bam > 0) { o.bam = Math.max(0, o.bam - dt * 2); if (o.g) o.g.rotation.z = Math.sin(o.bam * 22) * o.bam * .05; } if (!q) continue; v.x = yo.x += q[0] * q[2]; v.z = yo.z += q[1] * q[2]; const vn = v.vx * q[0] + v.vz * q[1]; if (vn < 0) { v.vx -= q[0] * vn * 1.3; v.vz -= q[1] * vn * 1.3; } if (E.seco <= 0 && vn < -.25) { golpecito(); if (o.g) o.bam = 1; } }
    for (const c of conos) { if (c.cae) { c.cae = Math.min(1, c.cae + dt * 4); c.g.rotation.set(Math.cos(c.r) * c.cae * 1.45, 0, -Math.sin(c.r) * c.cae * 1.45); continue; } const dx = c.x - v.x, dz = c.z - v.z, sa = Math.sin(v.a), co = Math.cos(v.a), u = dx * co - dz * sa, w = dx * sa + dz * co; if (Math.abs(u) < E.w + .22 && Math.abs(w) < E.l + .22) { c.cae = .01; c.r = Math.atan2(v.vx, v.vz) + PI / 2; golpecito('🚧 ¡Uy, un cono!'); } }
    const k = dentro(yo, M, E.N.fija), col = [0xffd23f, 0xff9a3d, 0x3aa0ff, 0x3dff7a][k]; if (k !== E.k) { E.k = k; E.piso.material.color.set(col); if (k === 2) dice(E.N.fija && Math.cos(v.a - M.a) < 0 ? '🔄 Al revés: mira la flecha' : '📐 ¡Casi! Enderézalo un poco'); if (k === 3) dice('✋ ¡Perfecto! Quédate quieto'); }
    if (k === 3 && s < .7) { E.bien += dt; escribe('pi-dato', '✅ ' + '●'.repeat(Math.min(3, 1 + Math.floor(E.bien * 3))) + '○'.repeat(Math.max(0, 2 - Math.floor(E.bien * 3)))); if (E.bien > 1) { E.fase = 'fin'; E.t0 = E.t; E.t = 0; Sonido.fanfarria(); J.estallido(M.x, 3, M.z, J.FIESTA, 40); dice('🎉 ¡Bien parqueado!'); } } else { E.bien = 0; const q = Math.max(0, 3 - Math.ceil(E.toques / 2)); escribe('pi-dato', `${'⭐'.repeat(Math.max(1, q))}${E.toques ? ` · Toques: ${E.toques}` : ''}`); }
  }
  function golpecito(t = '🫧 ¡Uy! Despacito') { E.toques++; E.seco = 1; E.v.bam = Math.min(.5, (E.v.bam || 0) + .4); Sonido.boing(.7); dice(t); }
  function finParqueo() {
    const { n, N, toques, t0 } = E, d = datos(), est = toques ? toques < 3 ? 2 : 1 : 3, antes = d.est[n] || 0, plata = Economia.premio(J.guardado, { que: 'parqueo', tipo: 'habilidad', minutos: 1, dificultad: Math.min(3, Math.floor(n / 3)) }); d.est[n] = Math.max(antes, est); for (let i = 0; i < n; i++) d.est[i] = d.est[i] || 0; let gem = 0; if (est === 3 && antes < 3) gem = gema(Economia.LOGRO.chico); if (!d.todoP && NIVELES_P.every((_, i) => d.est[i] === 3)) { d.todoP = 1; gem += gema(Economia.LOGRO.enorme); }
    J.ganar(plata); Niveles.sumar('habilidad', 14 + est * 4); J.guardar(); parar(true); const ult = n === NIVELES_P.length - 1; hoja('⭐'.repeat(est) + '☆'.repeat(3 - est) + ' ' + (est === 3 ? '¡Parqueo perfecto!' : '¡Lo lograste!'), [dilo(`${N.ico} ${N.nombre} · ${Math.round(t0)} segundos`), dilo(est === 3 ? '¡No tocaste nada! Manejas con mucho cuidado.' : `Tocaste ${toques} ${toques === 1 ? 'vez' : 'veces'}. Sin tocar nada ganas las 3 estrellas.`), dilo(`+${plata} 🪙${gem ? ` +${gem} 💎` : ''}`, 'au-premio')], [ult ? ['🅿️ Niveles', menuParqueo] : ['▶️ Siguiente', () => empezarParqueo(n + 1)], ['🔁 Repetir', () => empezarParqueo(n), true], ...(ult ? [] : [['🅿️ Niveles', menuParqueo, true]]), ['✖️ Salir', nada, true]]);
  }

  // ---------- Entrar, salir y lo que se ve mientras tanto ----------
  function limpiarZona(x0, x1, z0, z1, menos, saca) { for (const v of [...J.autos]) if (v !== J.carro && v.modo !== 'remoto' && v.x > x0 && v.x < x1 && v.z > z0 && v.z < z1) { if (v === menos && saca) { v.x = LOTE.x + 14; v.z = LOTE.z + LOTE.L + 9; v.a = PI; quieto(v); } else if (v.propio) { v.x = 48; v.z = 184; quieto(v); } else J.quitarAuto(v); } }
  const boton = (t, c) => { const b = $('pi-boton'); b.className = c || ''; b.textContent = t; }, dice = (t, s = 1.8) => { escribe('pi-dice', t); $('pi-dice').classList.add('ve'); E && (E.habla = s); };
  function entrar() { if (destino && !destino.mision) destino = null; Mapas.parar(true); $('hud').classList.add('en-pista'); $('hud').dataset.pista = E.tipo; ver('pi-tablero', true); escribe('pi-dato', ''); ver('pi-boton', E.tipo === 'drag'); ver('pi-aguja', E.tipo === 'drag'); $('b-freno').lastChild.textContent = E.tipo === 'parqueo' ? 'REVERSA' : 'FRENO'; J.soltar(); J.botones(); if (E.tipo === 'drag') marcaVerde(); }
  function parar(sigue, donde) {
    if (!E) return; const e = E; E = null; $('hud').classList.remove('en-pista'); delete $('hud').dataset.pista; ver('pi-tablero', false); $('b-freno').lastChild.textContent = 'FRENO'; J.soltar(); focos(-1);
    if (e.r) J.quitarAuto(e.r); if (e.l && e.tipo === 'radar') { for (const q of e.l) H && H.g.remove(q.m); if (e.l[0]) { e.l[0].m.geometry.dispose(); e.l[0].m.material.dispose(); } }
    if (e.tipo === 'parqueo') { liberar(e.g); if (J.carro === e.v) J.bajar(); J.quitarAuto(e.v); const j = J.jugador; if (e.previo) { e.previo.modo = 'libre'; e.previo.deMapa = e.previo.guarda; } if (e.previo && J.autos.includes(e.previo) && aqui()) { quieto(e.previo); e.previo.x = LOTE.x + 14; e.previo.z = LOTE.z + LOTE.L + 9; e.previo.a = PI; J.subir(e.previo, true); } else if (aqui()) { [j.x, j.z, j.a] = e.donde; j.y = 0; j.vy = 0; } }
    else if (aqui() && J.autos.includes(e.v)) { quieto(e.v); [e.v.x, e.v.z] = e.tipo === 'drag' ? [-66, 118] : [92, 168]; e.v.a = e.tipo === 'drag' ? X90 : -X90; J.cam.giro = e.v.a; }
    J.cam.salta = true; J.cam.lib = 0; J.botones(); if (!sigue) J.aviso('👋 ¡Otra vez será!');
  }
  // El carro va solo en las dos rectas: aquí se pone en su sitio y la física normal descansa. Lo llama pasoMiCarro (juego.js)
  function lleva(v, dt) {
    if (!E || v !== E.v || E.tipo === 'parqueo') return false; const t = J.ctl.teclas;
    if (E.tipo === 'drag') { const c = E.yo; v.x = DRAG.x; v.z = DRAG.z0 - c.d; v.a = PI; v.vx = 0; v.vz = -c.f; v.dir = 0; } else pasoRadar(dt, !!(J.ctl.gas || t.ArrowUp || t.KeyW), J.ctl.x);
    v.y = 0; v.piso = true; Sonido.motor(!J.menuAbierto(), E && E.tipo === 'drag' ? E.fase === 'luces' ? .2 : Math.min(1, E.yo.rpm) : E ? lim(E.f / v.t.max, 0, 1) * .9 + .1 : 0, 0, false); return true;
  }
  const marcaVerde = () => { const a = Arranque.VERDE[E.dif]; $('pi-aguja').style.setProperty('--v', (a * 180) + 'deg'); };
  function paso(dt, t) {
    giran.forEach((q, i) => { q.rotation.y += dt * .45; q.visible = Math.hypot(q.position.x - J.camara.position.x, q.position.z - J.camara.position.z) < 170; });
    if (E && (J.carrera || !J.carro || J.carro !== E.v)) return parar(); if (!E) return; if (E.habla > 0 && (E.habla -= dt) <= 0) $('pi-dice').classList.remove('ve');
    if (E.tipo === 'drag') { pasoDrag(dt); if (!E) return; $('pi-aguja').style.setProperty('--a', (Math.min(1, E.yo.rpm) * 180 - 90) + 'deg'); escribe('pi-marcha', E.yo.m + 1); escribe('pi-dato', E.fase === 'corre' ? `⏱️ ${E.t.toFixed(1)} s · ${Math.round(E.yo.f * 3.6)} km/h` : E.fase === 'luces' ? '🚦' : `⏱️ ${E.yo.fin.toFixed(2)} s`); }
    else if (E.tipo === 'radar') escribe('pi-dato', `${Math.round(E.f * 3.6)} km/h · ⚡ ${E.bien}/${E.l.length}`); else pasoParqueo(dt);
    if (publico.length && !poco && (E.tipo !== 'parqueo')) { const o = new THREE.Object3D(); for (const [m, l, y] of publico) { l.forEach((q, i) => { o.position.set(q.x, q.y + y + Math.abs(Math.sin(t * 6 + q.f * 1.7)) * .28, q.z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; } }
  }
  // Cámaras propias: detrás de los dos carros, detrás del que corre, y desde arriba para parquear
  let cx = 0, cy = 0, cz = 0;
  function camara3(dt) {
    const v = E.v, c = J.camara, alto = c.aspect < 1, salta = J.cam.salta || E.salta; J.cam.salta = false; E.salta = false; let px, py, pz, mx, my, mz;
    if (E.tipo === 'parqueo') { E.cg += difAng(v.a, E.cg) * suave(1.8, dt); const s = Math.sin(E.cg), k = Math.cos(E.cg), dx = E.M.x - v.x, dz = E.M.z - v.z, lejos = Math.hypot(dx, dz), ve = lim(lejos * .47, 0, 19) / Math.max(.1, lejos), fx = v.x + dx * ve, fz = v.z + dz * ve, A = (alto ? 17 : 12) + E.l * 1.5 + lejos * (alto ? .95 : .72), D = A * .42; px = fx - s * D; pz = fz - k * D; py = A; mx = fx + s * .5; mz = fz + k * .5; my = 0; }
    else if (E.tipo === 'drag') { const z = Math.min(v.z, v.z * .5 + E.r.z * .5 + 4); px = alto ? -87.6 : -84.5; py = alto ? 11 : 4.6; pz = v.z + (alto ? 21 : 11.5); mx = -88.4; my = alto ? -5 : 1.2; mz = z - 16; }
    else { px = v.x * .5 + RADAR.x * .5; py = alto ? 7.4 : 5.2; pz = v.z + (alto ? 14 : 11); mx = v.x * .35 + RADAR.x * .65; my = .8; mz = v.z - 20; }
    const k = salta ? 1 : suave(E.tipo === 'parqueo' ? 7 : 26, dt); cx = mezcla(cx, px, k); cy = mezcla(cy, py, salta ? 1 : suave(7, dt)); cz = E.tipo === 'parqueo' ? mezcla(cz, pz, k) : pz; c.position.set(cx, cy, cz); c.lookAt(mx, my, mz); const f = E.tipo === 'parqueo' ? alto ? 62 : 52 : (alto ? 74 : 58) + Math.min(24, Math.abs(v.vz) * .25); if (Math.abs(c.fov - f) > .1 || c.near !== .4) { c.fov = salta ? f : mezcla(c.fov, f, suave(4, dt)); c.near = .4; c.updateProjectionMatrix(); } J.cam.giro = v.a; J.cam.x = cx; J.cam.y = cy; J.cam.z = cz; seguirSol(v.x, v.z - (E.tipo === 'parqueo' ? 0 : 14));
  }
  function llegar() { setTimeout(() => aqui() && !J.volando() && J.aviso('🏁 Hay carros prestados al lado del aeropuerto. ¡Pruébalos!'), 6500); }
  const pintar = (x, q, e) => dibujar(x, q, e);
  function monedas(pon, fila, aro) { aro(8, -70, 12, 10); fila(8, 140, 0, -1, 4); fila(-50, 156, 1, 0, 6); fila(40, 156, 1, 0, 6); aro(EXPO.x, -160, 7, 6); for (const p of PUESTO) fila(p.x - 3.5, p.z + 10, 1, 0, 3); aro(-60, -200, 6, 6); aro(146, -210, 6, 6); }
  return {
    ID, PRESTADOS, LOTE, DRAG, RADAR, PUESTO, crear, paso, llegar, pintar, monedas, lleva, parar, camara: camara3, datos, hoja, cosa, dilo, foto, ficha, gema, caja2, toca, dentro, esquinas, flechas, rivalDe, empezarDrag, empezarRadar, empezarParqueo, tocar, get E() { return E; }, fin() { parar(true); H = null; giran = []; publico = []; },
    preparar(j) { J = j; $('pi-boton').addEventListener('pointerdown', e => { e.preventDefault(); tocar(); }); $('pi-salir').onclick = () => parar(); addEventListener('keydown', e => { if (E && E.tipo === 'drag' && !e.repeat && (e.code === 'Space' || e.code === 'ArrowUp')) tocar(); }); Motor.en('ciudad', () => { if (Ciudad.id !== ID && (E || H)) { parar(true); H = null; giran = []; publico = []; } }); }
  };
})();
