// Las ciudades: cada una es una isla con 8 x 8 calles, edificios, parques y una plaza de rampas.
const PASO = 70, NODOS = 8, MITAD = (NODOS - 1) * PASO / 2, ANCHO = 18, BORDE = MITAD + 31;
const nodo = i => (i - (NODOS - 1) / 2) * PASO;
// Cuadras especiales, en el mismo sitio en todas las ciudades. Las demás (parques, plaza, refugios) las pone cada ciudad.
const AEROPUERTO = '6,6';
// Para agregar una ciudad basta con agregarla aquí. "pasaje" es lo que cuesta volar hasta ella y "premio" multiplica lo que pagan sus carreras.
const VERDES = [0x4cb84a, 0x6ccb45, 0x37a35f, 0x8fd44a, 0xffa94d];
// Las que dicen `oculta: true` ya no se visitan (tenían las mismas calles): solo prestan sus colores a los circuitos. Los mapas distintos están en mapas.js.
const CIUDADES = {
  dilania: { nombre: 'Dylandia', ico: '🏙️', que: 'Tu casa', vive: true, pasaje: 0, premio: 1, semilla: 8, parques: ['3,3', '1,4', '5,2', '4,5'], plaza: '2,3', refugios: ['3,4', '5,1'],
    cielo: [0xcdeefc, 0x66c2fa, 0x2175e0], mar: [0x5ce0db, 0x0f85cc], niebla: 0xcdeefc, sol: [0xffe9c2, 1.75], ambiente: [0xcfe6ff, 0xb59f7c, .72], arena: 0xffe3a3, pasto: 0x6fc94a, parque: 0x74d64f, techo: 0xd8d3ca, calle: 0x5f6575, avion: 0xee4266,
    arbol: 'hojas', hojas: VERDES, palmas: .65, flores: true, agarre: 1, alturas: [10, 14, 18, 26, 34], tonos: [0xffa08a, 0xffcf94, 0x9adcf7, 0xd2b8ff, 0xb4ecae, 0xffe992, 0xfff8ea, 0xff8f66, 0x8cc0ff, 0xffb3cf] },
  nieve: { oculta: true, nombre: 'Villa Nieve', ico: '❄️', que: 'Nieva y el carro resbala', pasaje: 40, premio: 1.15, semilla: 21, parques: ['2,2', '4,3', '1,5', '3,1'], plaza: '3,3', refugios: ['4,1', '2,4'],
    cielo: [0xe9f3fb, 0xb4d5f0, 0x6fa4d8], mar: [0xb8ecf4, 0x4b9fc9], niebla: 0xe4f0fa, sol: [0xfff3df, 1.35], ambiente: [0xe2efff, 0xb9cbe0, .8], arena: 0xf4f8fd, pasto: 0xf1f7fd, parque: 0xf3f8fe, techo: 0xffffff, calle: 0x7a8496, avion: 0x3a86ff,
    arbol: 'pino', hojas: [0xffffff, 0xe4f2ea, 0xd6ebdf], palmas: 0, flores: false, agarre: .5, nieve: true, alturas: [10, 10, 14, 14, 18], tonos: [0xd9735b, 0xe8a765, 0x7fb4d6, 0xf3e3c8, 0xb9d3c0, 0xc98a6b, 0xfff8ea] },
  dunas: { oculta: true, nombre: 'Dunas', ico: '🏜️', que: 'Desierto con cactus', pasaje: 60, premio: 1.25, semilla: 33, parques: ['2,1', '3,3', '4,4'], plaza: '1,2', refugios: ['3,5', '5,3'],
    cielo: [0xffe2b4, 0xffc27d, 0x5aa6dc], mar: [0x74e0cf, 0x1f93b8], niebla: 0xffdfb0, sol: [0xffd394, 2], ambiente: [0xffe9cc, 0xc99a62, .7], arena: 0xf4cb82, pasto: 0xeec07a, parque: 0xf2ca88, techo: 0xe6c79a, calle: 0x7d7268, avion: 0xff8c42,
    arbol: 'cactus', hojas: VERDES, palmas: .95, flores: false, agarre: .85, alturas: [10, 10, 10, 14, 14], tonos: [0xf0c48c, 0xe3a672, 0xf7dcae, 0xd98f63, 0xfff0d2, 0xe9b98f] },
  neon: { oculta: true, nombre: 'Ciudad Neón', ico: '🌃', que: 'Siempre es de noche', pasaje: 80, premio: 1.35, semilla: 57, parques: ['3,2', '1,1', '4,4'], plaza: '3,4', refugios: ['2,3', '5,2'],
    cielo: [0x3a2a6e, 0x1b1a4e, 0x080a24], mar: [0x2b4fa0, 0x0d1c50], niebla: 0x33265f, sol: [0xaab8ff, .5], ambiente: [0x8f9cff, 0x55407f, .75], arena: 0x8b7fae, pasto: 0x3f7f63, parque: 0x3f8f66, techo: 0x5a5f7a, calle: 0x4a4d63, avion: 0x9b5de5, noche: true,
    arbol: 'hojas', hojas: [0x3fa87a, 0x4b8fd0, 0xa45fd0, 0xd0559a], palmas: .7, flores: true, agarre: 1, alturas: [18, 26, 26, 34, 42], tonos: [0x8a90c8, 0x7a6fb8, 0x6f9fc8, 0xa880c8, 0x9aa4c0] }
};
let PARQUES, PLAZA_RAMPAS, REFUGIOS;

function azar(semilla) {
  return () => { semilla |= 0; semilla = semilla + 0x6D2B79F5 | 0; let t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

const Ciudad = { edificios: [], arboles: [], faroles: [], rampas: [], refugios: [], sectores: [], pisos: [], relieves: [], borde: BORDE, playas: [] };

// ¿Se puede pasear libre? Sí en la ciudad y en los mapas del aeropuerto; no en circuitos ni en la Megapista
Ciudad.libre = () => !Ciudad.circuito || !!Ciudad.circuito.mapa;
Ciudad.enCuadra = (x, z) => {
  if (Ciudad.circuito) return false; // los circuitos son planos
  if (Math.abs(x) >= MITAD || Math.abs(z) >= MITAD) return false;
  const a = (x + MITAD) % PASO, b = (z + MITAD) % PASO, m = ANCHO / 2;
  return a > m && a < PASO - m && b > m && b < PASO - m;
};
Ciudad.suelo = (x, z) => {
  let h = Ciudad.enCuadra(x, z) ? 0.2 : 0;
  for (const r of Ciudad.rampas) {
    const dx = x - r.x, dz = z - r.z, u = dx * r.dx + dz * r.dz, w = dx * r.dz - dz * r.dx;
    if (Math.abs(w) < r.ancho / 2 && Math.abs(u) < r.largo / 2) h = Math.max(h, 0.2 + r.alto * (u / r.largo + 0.5));
  }
  for (const p of Ciudad.pisos) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) h = Math.max(h, p.alto); // techos y plataformas
  for (const q of Ciudad.relieves) if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) h = Math.max(h, q.h(x, z)); // colinas (Megapista)
  return h;
};
// En la orilla no salen árboles donde está la playa o hay acrobacias. l: 0 sur, 1 norte, 2 este, 3 oeste
Ciudad.libreOrilla = (l, a) => l === 0 ? Math.abs(a) > PLAYA.x + 6 : l === 1 ? a < -20 || a > 110 : l === 2 ? !Barrio.abierta(a) : true;

// Quita la ciudad de antes y libera su memoria
Ciudad.quitar = () => {
  Ciudad.vivo = null;
  const g = Ciudad.grupo; if (!g) return; g.parent.remove(g); Ciudad.grupo = null; for (const k of ['edificios', 'arboles', 'rampas', 'refugios', 'sectores', 'pisos', 'relieves']) Ciudad[k].length = 0;
  g.traverse(o => { if (!o.geometry) return; o.geometry.dispose(); if (o.dispose) o.dispose(); for (const m of [].concat(o.material)) if (m !== matMate && m !== matCarro) { for (const t of ['map', 'specularMap', 'emissiveMap']) if (m[t]) m[t].dispose(); m.dispose(); } });
};
// Aeropuerto: así se llega y se sale de TODOS los mapas. y es la altura del piso
Ciudad.ponerAeropuerto = (escena, T, x, z, y = .2) => {
    const col = T.avion, p = [caja(44, .1, 18, 2, .06, -1, 0x4a5163, null, -1), caja(28, 6, 9, -9, 3, 17, 0xf4f6fb, null, -1), caja(29, .7, 10, -9, 6.3, 17, col, null, -1), caja(26, 2.6, .2, -9, 2.6, 12.42, 0x3d6ea8, null, -1), caja(3.6, 3.2, .3, -15, 1.6, 12.35, 0x24406b, null, -1),
      { g: new THREE.CylinderGeometry(1.3, 1.7, 12, 14), p: [17, 6, 18], c: 0xe8ecf4 }, { g: new THREE.CylinderGeometry(2.9, 2.2, 2.4, 14), p: [17, 13.2, 18], c: 0x3d6ea8 }, { g: new THREE.CylinderGeometry(3.1, 3.1, .5, 14), p: [17, 14.6, 18], c: col }, caja(.14, 3, .14, 17, 16.2, 18, 0x4a5162), bola(.25, 17, 17.8, 18, 0xff3b4a)];
    for (let k = -8; k <= 2; k++) p.push(caja(.16, 2.6, .1, k * 2.3 - 2, 2.6, 12.3, 0xf4f6fb, null, -1));
    for (let k = 0; k < 8; k++) p.push(caja(2.6, .06, .4, -17 + k * 5.3, .12, -1, 0xffffff, null, -1));
    for (const s of [-1, 1]) p.push(caja(43, .06, .25, 2, .12, -1 + s * 8.4, 0xffd23f, null, -1));
    const m = new THREE.Mesh(juntar(p), matMate); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; escena.add(m);
    const l = new THREE.Mesh(new THREE.PlaneGeometry(13, 1.7), new THREE.MeshBasicMaterial({ map: G.tex(512, 68, (q, w, h) => { q.fillStyle = '#22304f'; q.fillRect(0, 0, w, h); q.fillStyle = '#ffd23f'; q.font = 'bold 40px "Trebuchet MS",sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('✈ AEROPUERTO ✈', w / 2, h / 2 + 2); }) })); l.position.set(x - 7, y + 5, z + 12.2); l.rotation.y = Math.PI; escena.add(l);
    const v = Ciudad.avion = crearAvion(col); v.position.set(x + 4, y + 2.42, z - 1); v.rotation.order = 'YXZ'; v.rotation.y = Math.PI / 2; escena.add(v);
    for (const [a, b, c, d, alto] of [[-23, 5, 12.4, 21.6, 7], [15.2, 18.8, 16.2, 19.8, 15], [-5, 11, -2.6, .6, 4]]) Ciudad.edificios.push({ x0: x + a, x1: x + b, z0: z + c, z1: z + d, alto: alto + y - .2 });
    Ciudad.aeropuerto = { x: x - 17, z: z - 16, avion: { x: x + 4, y: y + 2.42, z: z - 1 } };
};
Ciudad.crear = (raiz, id) => {
  Ciudad.quitar(); if (!Object.prototype.hasOwnProperty.call(CIUDADES, id)) id = 'dilania';
  Ciudad.circuito = null; const T = Ciudad.tema = { ...CIUDADES[id] }; Ciudad.id = id; const vivo = Ciudad.vivo = T.vive ? { copas: [], arbustos: [], flores: [], matas: [], pasto: [], parque: [], acera: [], techo: [], luces: [] } : null; // lo que cambia con la hora y las estaciones (clima.js)
  const cambia = (k, m) => { if (vivo) vivo[k].push(m); return m; }; PARQUES = T.parques; PLAZA_RAMPAS = T.plaza; REFUGIOS = T.refugios;
  const escena = Ciudad.grupo = new THREE.Group(); raiz.add(escena);
  const rnd = azar(T.semilla), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
  const lambert = c => new THREE.MeshLambertMaterial({ color: c });
  const matriz = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx) => M.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, ry, 0)), S.set(sx, sy, sz));
  // Muchas copias de una figura dibujadas de una sola vez.
  // Las listas grandes se parten en sectores del mapa: los que no se ven no se dibujan (pasoSectores, en escena.js).
  function copias(geo, mat, lista, sombra, lejos = 9999, clase) {
    const N = geo.attributes.position.count / (geo.index ? 1.5 : 1) * lista.length, trozos = new Map();
    if (N < 6000) trozos.set(0, lista); else for (const o of lista) { const k = Math.floor((o.x + 360) / 150) * 10 + Math.floor((o.z + 360) / 150); if (!trozos.has(k)) trozos.set(k, []); trozos.get(k).push(o); }
    let m; for (const l of trozos.values()) {
      m = new THREE.InstancedMesh(geo, mat, Math.max(1, l.length)); m.count = l.length; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      l.forEach((o, i) => { m.setMatrixAt(i, matriz(o.x, o.y || 0, o.z, o.r, o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1, o.sz ?? o.s ?? 1)); if (o.c !== undefined) m.setColorAt(i, C.set(o.c)); x0 = Math.min(x0, o.x); x1 = Math.max(x1, o.x); z0 = Math.min(z0, o.z); z1 = Math.max(z1, o.z); });
      m.frustumCulled = false; m.castShadow = !!sombra; m.receiveShadow = !sombra; escena.add(m); if (vivo && clase) { m.userData.total = l.length; (Array.isArray(clase) ? clase : vivo[clase]).push(m); }
      if (trozos.size > 1) Ciudad.sectores.push({ m, x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.hypot(x1 - x0, z1 - z0) / 2 + 26, lejos });
    }
    return m;
  }
  const lamb = (color, map) => new THREE.MeshLambertMaterial({ color, map });
  const mar = G.mar(BORDE + 12, Barrio.TIERRA); mar.position.y = -1.2; escena.add(mar);
  const isla = (w, h, mat, y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat); b.position.y = y - h / 2; b.receiveShadow = true; escena.add(b); };
  Ciudad.borde = BORDE; isla(BORDE * 2 + 24, 2, lamb(T.arena, G.grano(.16, 30, 44)), -0.35); isla(BORDE * 2 - 8, 2, cambia('pasto', lamb(T.pasto, G.grano(T.nieve ? .07 : .2, 60, 34))), -0.12);
  const calle = new THREE.Mesh(new THREE.PlaneGeometry(MITAD * 2 + ANCHO, MITAD * 2 + ANCHO), lamb(T.calle, G.grano(.22, 40, 26)));
  calle.rotation.x = -Math.PI / 2; calle.receiveShadow = true; escena.add(calle);

  // Cuadras
  const aceras = [], pastos = [], casas = {}, bases = [], toldos = [], troncos = [], copas = [], palmas = [], flores = [], matas = [], arbustos = [], apoyos = [], techos = [], locales = [[], [], [], []], postes = [], bancas = [];
  const tonos = T.tonos, cactus = [];
  const fuertes = [0xee4266, 0x3a86ff, 0x2fbf71, 0xff8c42, 0x9b5de5, 0xffd23f];
  const elige = l => l[Math.floor(rnd() * l.length)];
  const arbol = (x, z, s, palma) => {
    if (palma) { palmas.push({ x, z, y: -.12, s, r: rnd() * 6.28 }); Ciudad.arboles.push({ x, z, r: .4 }); return; }
    if (T.arbol === 'cactus') { cactus.push({ x, z, y: .1, s: s * .95, r: rnd() * 6.28 }); Ciudad.arboles.push({ x, z, r: .5 * s }); return; }
    troncos.push({ x, z, y: 0.2 + s, s }); copas.push({ x, z, y: 0.2 + s * 3.1, s, r: rnd() * 6, c: elige(T.hojas) });
    Ciudad.arboles.push({ x, z, r: 0.55 * s });
  };
  const alturas = T.alturas;
  for (let i = 0; i < NODOS - 1; i++) for (let j = 0; j < NODOS - 1; j++) {
    const cx = nodo(i) + PASO / 2, cz = nodo(j) + PASO / 2, clave = i + ',' + j;
    aceras.push({ x: cx, z: cz });
    if (clave === PLAZA_RAMPAS) {
      [[0, -14, 0, 1], [0, 14, 0, -1], [-14, 0, 1, 0], [14, 0, -1, 0]].forEach(([x, z, dx, dz]) => Ciudad.rampas.push({ x: cx + x, z: cz + z, dx, dz, largo: 11, ancho: 8, alto: 2.8 }));
    } else if (REFUGIOS.includes(clave)) {
      // Refugio de animales: casita al fondo y dos corrales
      pastos.push({ x: cx, z: cz }); refugio(cx, cz);
      for (const [x, z, s] of [[-19, 19, 1.2], [19, 19, 1.3], [-10, 20, 1], [11, 20, .9]]) arbol(cx + x, cz + z, s);
    } else if (clave === AEROPUERTO) { Ciudad.ponerAeropuerto(escena, T, cx, cz);
    } else if (clave === '6,3' || Object.values(LUGARES).some(l => l.cuadra === clave)) { // las arman lugares.js y acrobacias.js, más abajo
    } else if (PARQUES.includes(clave)) {
      pastos.push({ x: cx, z: cz });
      for (let k = 0; k < 13; k++) { const a = k / 13 * 6.283 + rnd() * .3, d = 13 + rnd() * 7; arbol(cx + Math.cos(a) * d, cz + Math.sin(a) * d, 0.9 + rnd() * 0.6); }
      for (let k = 0; k < 4; k++) bancas.push({ x: cx + Math.cos(k * 1.571 + .78) * 8.5, z: cz + Math.sin(k * 1.571 + .78) * 8.5, y: .2, r: -k * 1.571 - .78 + Math.PI / 2 + Math.PI });
      for (let k = 0; k < 70; k++) { const x = cx + (rnd() - .5) * 42, z = cz + (rnd() - .5) * 42; if (!T.flores || Math.hypot(x - cx, z - cz) < 5) continue; if (k % 2) flores.push({ x, z, y: .22, s: .7 + rnd() * .5, r: rnd() * 6, c: elige([0xff5d8f, 0xffd23f, 0xffffff, 0xb06bff, 0xff7a3d]) }); for (let q = 0; q < 3; q++) matas.push({ x: x + rnd() * 3 - 1.5, z: z + rnd() * 3 - 1.5, y: .21, s: .7 + rnd() * .7, r: rnd() * 6 }); }
      for (let k = 0; k < 16; k++) { const lado = k % 4, u = (Math.floor(k / 4) - 1.5) * 9 + (k % 3); arbustos.push({ x: cx + (lado < 2 ? u : lado === 2 ? 20.6 : -20.6), z: cz + (lado === 0 ? 20.6 : lado === 1 ? -20.6 : u), y: .2, s: .8 + rnd() * .4, r: rnd() * 6, c: T.nieve ? 0xffffff : T.arbol === 'cactus' ? 0xb9a25a : elige([0x4cb84a, 0x37a35f, 0x6ccb45]) }); }
      Ciudad.edificios.push({ x0: cx - 3.4, x1: cx + 3.4, z0: cz - 3.4, z1: cz + 3.4, alto: 1.2 });
      fuente(cx, cz);
    } else {
      const centro = 1 - Math.hypot(i - 3, j - 3) / 3;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const h = alturas[Math.min(4, Math.max(0, Math.floor(centro * 3 + rnd() * 2.4)))], x = cx + sx * 11.5, z = cz + sz * 11.5;
        const est = Math.floor(rnd() * 3), kc = h + '_' + est; (casas[kc] = casas[kc] || []).push({ x, z, y: .2 + h / 2, c: elige(tonos) });
        locales[Math.floor(rnd() * 4)].push({ x, z, y: 1.8, r: Math.floor(rnd() * 4) * Math.PI / 2 }); apoyos.push({ x, z, y: .225, sx: 23, sz: 23 }); techos.push({ x, z, y: .2 + h, r: Math.floor(rnd() * 4) * Math.PI / 2 });
        toldos.push({ x, z, y: 3.15, c: elige(fuertes) });
        Ciudad.edificios.push({ x0: x - 9.2, x1: x + 9.2, z0: z - 9.2, z1: z + 9.2, alto: h });
      }
    }
    for (const t of [-13, 13]) for (const s of [-1, 1]) {
      postes.push({ x: cx + t, z: cz + s * 25.2, r: s > 0 ? 0 : Math.PI }, { x: cx + s * 25.2, z: cz + t, r: s * Math.PI / 2 });
    }
  }
  const ayudas = { g: escena, T, rnd, elige, arbol, copias, cambia, flores }; Lugares.construir(ayudas); Acrobacias.construir(ayudas);
  // Palmeras y árboles de la orilla
  for (let k = 0; k < 150; k++) { const t = rnd() * 2 - 1, l = Math.floor(rnd() * 4), d = BORDE - (l < 2 ? 13 : 4) + rnd() * (l < 2 ? 9 : 2), a = t * (BORDE - 11); if (Ciudad.libreOrilla && !Ciudad.libreOrilla(l, a)) continue; arbol(l < 2 ? a : l === 2 ? d : -d, l === 0 ? d : l === 1 ? -d : a, 0.9 + rnd() * .7, rnd() < T.palmas); }

  const losetas = G.tex(128, 128, (x, w) => { x.fillStyle = '#e6e0d6'; x.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) { x.fillStyle = ['#efe9df', '#e2dbcf', '#e9e2d6', '#dcd5c9'][i]; x.fillRect((i % 2) * 64 + 1.5, (i >> 1) * 64 + 1.5, 61, 61); } }, 9);
  copias(new THREE.BoxGeometry(52.5, .32, 52.5), lambert(0xb9bcc4), aceras);
  copias(new THREE.BoxGeometry(51.6, .4, 51.6), cambia('acera', lamb(T.nieve ? 0xe6edf6 : 0xd9ccb8, losetas)), aceras);
  copias(new THREE.BoxGeometry(44.6, .43, 44.6), lambert(0xcfc6b6), pastos);
  copias(new THREE.BoxGeometry(44, .45, 44), cambia('parque', lamb(T.parque, G.grano(T.nieve ? .07 : .2, 40, 4))), pastos);

  // Pintura de la calle
  const rayas = [], blancas = [];
  for (let i = 0; i < NODOS; i++) for (let j = 0; j < NODOS; j++) {
    const x = nodo(i), z = nodo(j);
    if (i < NODOS - 1) for (let k = 0; k < 8; k++) rayas.push({ x: x + 15 + k * 5.7, z, y: .03, sx: 2.8, sz: .3 });
    if (j < NODOS - 1) for (let k = 0; k < 8; k++) rayas.push({ x, z: z + 15 + k * 5.7, y: .03, sx: .3, sz: 2.8 });
    for (let k = -3; k <= 3; k++) {
      if (i < NODOS - 1) blancas.push({ x: x + 10.8, z: z + k * 2.3, y: .03, sx: 2.6, sz: 1.1 });
      if (i > 0) blancas.push({ x: x - 10.8, z: z + k * 2.3, y: .03, sx: 2.6, sz: 1.1 });
      if (j < NODOS - 1) blancas.push({ x: x + k * 2.3, z: z + 10.8, y: .03, sx: 1.1, sz: 2.6 });
      if (j > 0) blancas.push({ x: x + k * 2.3, z: z - 10.8, y: .03, sx: 1.1, sz: 2.6 });
    }
  }
  const losa = new THREE.PlaneGeometry(1, 1); losa.rotateX(-Math.PI / 2);
  const bordes = [], tapas = [];
  for (let i = 0; i < NODOS; i++) for (let j = 0; j < NODOS - 1; j++) for (const s of [-1, 1]) { bordes.push({ x: nodo(i) + s * 8.2, z: nodo(j) + 35, y: .025, sx: .18, sz: 51 }, { x: nodo(j) + 35, z: nodo(i) + s * 8.2, y: .025, sx: 51, sz: .18 }); }
  for (let k = 0; k < 70; k++) { const i = Math.floor(rnd() * NODOS), v = (rnd() - .5) * (MITAD * 2 - 20); tapas.push(k % 2 ? { x: nodo(i) + 2.2, z: v, y: .02 } : { x: v, z: nodo(i) - 2.2, y: .02 }); }
  const pintura = c => new THREE.MeshLambertMaterial({ color: c, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  copias(losa, pintura(0xffc928), rayas); copias(losa, pintura(0xffffff), blancas); copias(losa, pintura(0xe9ecf2), bordes);
  const disco = new THREE.CircleGeometry(.75, 18); disco.rotateX(-Math.PI / 2); copias(disco, pintura(0x3e4350), tapas);
  copias(losa, new THREE.MeshBasicMaterial({ map: G.manchaSombra(.2), color: 0x141a2c, transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), apoyos);

  // Edificios: tres estilos de fachada. La máscara dice qué parte es vidrio y refleja el cielo.
  const fachada = (est, mascara) => (x, w) => {
    const luz = mascara === 'luz';
    x.fillStyle = mascara ? '#000' : '#fff'; x.fillRect(0, 0, w, w);
    if (!mascara) {
      if (est === 0) for (let f = 0; f < 32; f++) for (let c = -1; c < 9; c++) { const k = 232 + Math.random() * 20; x.fillStyle = `rgb(${k},${k - 5},${k - 9})`; x.fillRect(c * 32 + (f % 2) * 16 + 1, f * 8 + 1, 30, 6.5); }
      if (est === 2) for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(90,70,60,${Math.random() * .06})`; x.fillRect(Math.random() * w, Math.random() * w, 5, 3); }
    }
    const vidrio = (a, b, l, h) => {
      if (mascara) { if (luz && Math.random() < .35) return; x.fillStyle = luz ? ['#ffd98a', '#ffe9b8', '#8fe0ff', '#ff9de0'][Math.random() * 4 | 0] : '#fff'; x.fillRect(a, b, l, h); return; }
      const g = x.createLinearGradient(0, b, 0, b + h); g.addColorStop(0, '#20406e'); g.addColorStop(1, '#5d9ed0'); x.fillStyle = g; x.fillRect(a, b, l, h);
      x.save(); x.beginPath(); x.rect(a, b, l, h); x.clip(); x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.moveTo(a + l * .15, b + h); x.lineTo(a + l * .55, b); x.lineTo(a + l * .8, b); x.lineTo(a + l * .4, b + h); x.fill(); x.fillStyle = 'rgba(8,16,40,.35)'; x.fillRect(a, b, l, 5); x.restore();
    };
    for (let f = 0; f < 2; f++) {
      const y = f * 128;
      if (est === 1) {
        if (!mascara) { x.fillStyle = '#dfe3ea'; x.fillRect(0, y + 100, w, 28); x.fillStyle = '#c3c9d4'; x.fillRect(0, y + 100, w, 5); }
        for (let c = 0; c < 4; c++) vidrio(c * 64 + 4, y + 14, 56, 84);
        continue;
      }
      for (let c = 0; c < 2; c++) {
        const a = c * 128 + 34, b = y + 24;
        if (!mascara) {
          x.fillStyle = 'rgba(40,30,50,.22)'; x.fillRect(a - 5, b - 3, 74, 88); x.fillStyle = '#fffdf8'; x.fillRect(a - 6, b - 8, 72, 88);
          if (est === 2) { x.fillStyle = '#5f7f86'; x.fillRect(a - 25, b - 4, 18, 80); x.fillRect(a + 67, b - 4, 18, 80); x.fillStyle = 'rgba(0,0,0,.2)'; for (let q = 0; q < 10; q++) { x.fillRect(a - 23, b + q * 8, 14, 2); x.fillRect(a + 69, b + q * 8, 14, 2); } }
        }
        vidrio(a, b, 28, 32); vidrio(a + 32, b, 28, 32); vidrio(a, b + 36, 28, 38); vidrio(a + 32, b + 36, 28, 38);
        if (!mascara) {
          if ((c + f) % 2) { x.fillStyle = 'rgba(255,244,214,.75)'; x.fillRect(a, b, 9, 74); x.fillRect(a + 51, b, 9, 74); }
          x.fillStyle = '#fffdf8'; x.fillRect(a - 10, b + 78, 80, 8); x.fillStyle = 'rgba(40,30,50,.3)'; x.fillRect(a - 10, b + 86, 80, 4);
          if (est === 2 && c === f) { x.fillStyle = '#9b5b3a'; x.fillRect(a - 4, b + 68, 68, 12); for (let q = 0; q < 9; q++) { x.fillStyle = q % 2 ? '#ff4d6d' : '#3fae4a'; x.beginPath(); x.arc(a + q * 7.5, b + 66, 5.5, 0, 7); x.fill(); } }
        }
      }
    }
  };
  const techo = cambia('techo', lamb(T.techo, G.grano(.15, 20, 3))), todos = [];
  for (const k of Object.keys(casas)) {
    const [h, est] = k.split('_').map(Number), pisos = Math.round(h / 3.5) / 2, m = [false, true].map(q => G.tex(256, 256, fachada(est, q), 3, pisos, !q));
    const pared = new THREE.MeshLambertMaterial({ map: m[0], specularMap: m[1], envMap: G.cubo, combine: THREE.MixOperation, reflectivity: T.noche ? .08 : .5, ...(T.noche || vivo ? { emissive: 0xffffff, emissiveMap: G.tex(256, 256, fachada(est, 'luz'), 3, pisos) } : {}) });
    if (vivo) vivo.luces.push({ m: pared, r: .5 }); copias(new THREE.BoxGeometry(17.6, h, 17.6), [pared, pared, techo, techo, pared, pared], casas[k], true);
    casas[k].forEach(o => todos.push({ x: o.x, z: o.z, y: h + .2 }));
  }
  // Borde del techo, tanques, antenas y aires
  copias(juntar([caja(18.5, .5, 18.5, 0, 0, 0, 0xfffaf0, null, -1), caja(18, .9, .5, 0, .6, 8.8, 0xf1eadf, null, -1), caja(18, .9, .5, 0, .6, -8.8, 0xf1eadf, null, -1), caja(.5, .9, 18, 8.8, .6, 0, 0xf1eadf, null, -1), caja(.5, .9, 18, -8.8, .6, 0, 0xf1eadf, null, -1)]), matMate, todos, true);
  copias(juntar([caja(3, 1.6, 2.2, -4, 1, 3.5, 0xc9d0dc, null, -1), { g: new THREE.CylinderGeometry(.7, .7, .1, 14), p: [-4, 1.85, 3.5], c: 0x4a5162 }, { g: new THREE.CylinderGeometry(1.5, 1.5, 2.6, 14), p: [4, 3, -3.5], c: 0xb0703f }, { g: new THREE.ConeGeometry(1.75, 1.1, 14), p: [4, 4.8, -3.5], c: 0x8a4a35 }, caja(.2, 1.8, .2, 5, 1, -2.5, 0x4a5162, null, -1), caja(.2, 1.8, .2, 3, 1, -2.5, 0x4a5162, null, -1), caja(.2, 1.8, .2, 5, 1, -4.5, 0x4a5162, null, -1), caja(.2, 1.8, .2, 3, 1, -4.5, 0x4a5162, null, -1), caja(.1, 5, .1, -5, 2.5, -5, 0x4a5162, null, -1), caja(1.6, .08, .08, -5, 4.4, -5, 0x4a5162, null, -1), caja(1.1, .08, .08, -5, 3.8, -5, 0x4a5162, null, -1), bola(.16, -5, 5.1, -5, 0xff3b4a)]), matMate, techos, true);
  // Locales con letrero en cada lado
  [['PANADERÍA', '#c8553d', '🥐'], ['JUGUETES', '#2f6fdb', '🧸'], ['PIZZA', '#2a9d58', '🍕'], ['HELADOS', '#d6498f', '🍦']].forEach(([nombre, color, emo], i) => {
    const pinta = mascara => (x, w, h) => {
      x.fillStyle = mascara ? '#000' : color; x.fillRect(0, 0, w, h);
      if (!mascara) { x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, 0, w, 5); x.fillStyle = '#fffaf0'; x.fillRect(118, 28, 276, 33); x.fillStyle = color; x.font = 'bold 27px "Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(nombre, 256, 46); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, h - 8, w, 8); }
      for (const [a, l] of [[16, 180], [316, 180]]) {
        if (!mascara) { x.fillStyle = '#fffaf0'; x.fillRect(a - 5, 64, l + 10, 54); }
        const g = x.createLinearGradient(0, 68, 0, 114); g.addColorStop(0, mascara ? '#999' : '#27466f'); g.addColorStop(1, mascara ? '#999' : '#f3cf8e'); x.fillStyle = g; x.fillRect(a, 68, l, 46);
        if (!mascara) { x.font = '26px sans-serif'; x.textAlign = 'center'; for (let q = 0; q < 4; q++) x.fillText(emo, a + 24 + q * 44, 99); }
      }
      if (!mascara) { x.fillStyle = '#fffaf0'; x.fillRect(214, 64, 84, 64); x.fillStyle = '#6b3f2a'; x.fillRect(220, 68, 34, 60); x.fillRect(258, 68, 34, 60); x.fillStyle = '#9fd0ee'; x.fillRect(225, 73, 24, 32); x.fillRect(263, 73, 24, 32); }
    };
    const tienda = new THREE.MeshLambertMaterial({ map: G.tex(512, 128, pinta(false)), specularMap: G.tex(512, 128, pinta(true), 1, 1, false), envMap: G.cubo, combine: THREE.MixOperation, reflectivity: T.noche ? .05 : .35, ...(T.noche || vivo ? { emissive: 0x9a9a9a, emissiveMap: G.tex(512, 128, pinta(false)) } : {}) }); if (vivo) vivo.luces.push({ m: tienda, r: .35 }); copias(new THREE.BoxGeometry(18, 3.4, 18), tienda, locales[i]);
  });
  const geoToldo = new THREE.CylinderGeometry(12.75, 14.3, .75, 4, 1, true).toNonIndexed(); geoToldo.rotateY(Math.PI / 4); geoToldo.computeVertexNormals();
  copias(geoToldo, new THREE[T.noche ? 'MeshBasicMaterial' : 'MeshLambertMaterial']({ side: THREE.DoubleSide, map: G.tex(64, 8, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 8); x.fillStyle = '#b9b9b9'; x.fillRect(0, 0, 32, 8); }, 44, 1) }), toldos.map(o => ({ ...o, y: 3.75 })), true);

  // Árboles, faroles y bancas
  const hojas = () => G.viento(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  copias(juntar([{ g: new THREE.CylinderGeometry(.2, .38, 2.6, 9), c: 0x9a6540 }, { g: new THREE.CylinderGeometry(.09, .14, 1.3, 6), r: [0, 0, .7], p: [-.5, 1.2, 0], c: 0x9a6540 }]), matMate, troncos, true);
  if (T.noche) {
    // Tubos de neón en los techos, bombillos y charcos de luz en la calle
    copias(new THREE.BoxGeometry(18.9, .35, 18.9), new THREE.MeshBasicMaterial({ toneMapped: false }), todos.map((o, i) => ({ ...o, y: o.y - .5, c: [0xff3fa4, 0x26e0ff, 0xb06bff, 0xffd23f, 0x3dffa0][i % 5] })));
    const luces = postes.map(o => ({ x: o.x + Math.sin(o.r) * 1.6, z: o.z + Math.cos(o.r) * 1.6 }));
    copias(losa, new THREE.MeshBasicMaterial({ map: G.brillo(), color: 0xffc070, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), luces.map(o => ({ ...o, y: .26, sx: 13, sz: 13 })));
  }
  if (vivo) { // la luz de los faroles, que se prende al anochecer
    const m = new THREE.MeshBasicMaterial({ map: G.brillo(), color: 0xffc070, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), malla = []; copias(losa, m, postes.map(o => ({ x: o.x + Math.sin(o.r) * 1.6, z: o.z + Math.cos(o.r) * 1.6, y: .26, sx: 13, sz: 13 })), false, 9999, malla); vivo.luces.push({ m, o: .55, malla });
  }
  if (cactus.length) copias(juntar([{ g: new THREE.CylinderGeometry(.42, .48, 3.6, 10), p: [0, 1.8, 0], c: 0x3f9a52 }, bola(.42, 0, 3.6, 0, 0x4fb062), ...[1, -1].flatMap(s => [{ g: new THREE.CylinderGeometry(.25, .25, 1, 8), r: [0, 0, Math.PI / 2], p: [s * .75, 1.5 + s * .35, 0], c: 0x3f9a52 }, { g: new THREE.CylinderGeometry(.25, .28, 1.3, 8), p: [s * 1.2, 2.1 + s * .35, 0], c: 0x3f9a52 }, bola(.25, s * 1.2, 2.75 + s * .35, 0, 0x4fb062), bola(.26, s * 1.2, 1.5 + s * .35, 0, 0x3f9a52)]), bola(.18, 0, 4.05, 0, 0xff5d8f)]), matMate, cactus, true);
  const pino = () => juntar([[1.75, 2.1, -.7], [1.35, 1.9, .5], [.92, 1.7, 1.6]].flatMap(([R, h, y]) => [{ g: new THREE.ConeGeometry(R, h, 10), p: [0, y, 0], c: 0x2f8058 }, { g: new THREE.ConeGeometry(R * .66, h * .62, 10), p: [0, y + h * .235, 0], c: 0xffffff }]));
  copias(T.arbol === 'pino' ? pino() : G.degradar(juntar([bola(1.45, 0, 0, 0, 0xffffff), bola(1.05, 1.05, -.25, .3, 0xffffff), bola(1.0, -1.0, -.3, .35, 0xffffff), bola(1.0, .1, -.3, -1.05, 0xffffff), bola(1.0, -.1, .95, .1, 0xffffff)]), .45, 1.12), hojas(), copas, true, 9999, 'copas');
  copias(G.degradar(juntar([bola(.8, 0, .4, 0, 0xffffff), bola(.6, .7, .3, .2, 0xffffff), bola(.6, -.65, .3, -.1, 0xffffff)]), .5, 1.1), hojas(), arbustos, true, 170, 'arbustos');
  // Palmera: tronco curvo y hojas caídas
  const pal = []; for (let k = 0; k < 7; k++) pal.push({ g: new THREE.CylinderGeometry(.2 - k * .01, .27 - k * .012, .85, 8), r: [0, 0, -k * .045], p: [k * k * .028, .4 + k * .78, 0], c: k % 2 ? 0xb07a4a : 0xa06c40 });
  for (let k = 0; k < 9; k++) {
    const h = new THREE.PlaneGeometry(.95, 3.3, 2, 5), P = h.attributes.position;
    for (let i = 0; i < P.count; i++) { const u = (P.getY(i) + 1.65) / 3.3, an = Math.sin(Math.PI * Math.min(1, u * .9 + .1)) * P.getX(i); P.setXYZ(i, an, .55 * Math.sin(u * 2.3) - u * u * 1.5 - Math.abs(an) * .5, u * 3); }
    h.computeVertexNormals(); pal.push({ g: h, r: [0, k * .698, 0], p: [1.05, 5.4, 0], c: k % 2 ? 0x4fbf4a : 0x37a350 });
  }
  for (let k = 0; k < 3; k++) pal.push(bola(.2, 1.05 + Math.cos(k * 2.1) * .25, 5.2, Math.sin(k * 2.1) * .25, 0x7a4a2c));
  copias(juntar(pal), hojas(), palmas, true);
  // Flores y pasto
  const petalos = [caja(.05, .45, .05, 0, .2, 0, 0x3fae4a)]; for (let k = 0; k < 5; k++) petalos.push({ g: new THREE.OctahedronGeometry(.11), p: [Math.cos(k * 1.257) * .13, .48, Math.sin(k * 1.257) * .13], c: 0xffffff });
  petalos.push({ g: new THREE.OctahedronGeometry(.09), p: [0, .52, 0], c: 0xfff0a0 }); copias(juntar(petalos), hojas(), flores, false, 110, 'flores');
  const briznas = []; for (let k = 0; k < 4; k++) briznas.push({ g: new THREE.ConeGeometry(.07, .55, 3, 1, true), r: [Math.sin(k * 1.6) * .3, k, Math.cos(k * 1.6) * .3], p: [Math.cos(k * 1.6) * .1, .22, Math.sin(k * 1.6) * .1], c: k % 2 ? 0x5cc441 : 0x86e05c });
  copias(juntar(briznas), hojas(), matas, false, 90, 'matas');
  copias(juntar([caja(2.4, .15, .7, 0, .55, 0, 0xc98850), caja(2.4, .6, .12, 0, .95, -.35, 0xc98850), caja(.15, .5, .6, .9, .25, 0, 0x3b4157), caja(.15, .5, .6, -.9, .25, 0, 0x3b4157)]), matMate, bancas, true);
  const geoFarol = juntar([caja(.4, .3, .4, 0, .15, 0, 0x3b4157, null, -1), { g: new THREE.CylinderGeometry(.09, .12, 5.4, 6), p: [0, 2.7, 0], c: 0x3b4157 }, caja(.12, .12, 1.8, 0, 5.4, .8, 0x3b4157, null, -1), caja(.46, .2, .8, 0, 5.36, 1.6, 0x3b4157, null, -1), caja(.36, .08, .66, 0, 5.24, 1.6, 0xfff6c8, null, -1), { g: new THREE.CylinderGeometry(.2, .26, .5, 8), p: [0, .4, 0], c: 0x2c3143 }]);
  Ciudad.mallaFaroles = copias(geoFarol, matMate, postes.map(o => ({ ...o, y: .2 })), true);
  Ciudad.faroles = postes.map(o => ({ x: o.x, z: o.z, r: o.r, caida: 0, dir: 0, t: 0 }));

  // Rampas
  const geoRampa = juntar([perfil([[-5.5, 0], [5.5, 0], [5.5, 2.8]], 8, 0xff8c42, 0), caja(.5, .06, 10.9, 3.4, 1.45, 0, 0xffffff, [-Math.atan(2.8 / 11), 0, 0]), caja(.5, .06, 10.9, -3.4, 1.45, 0, 0xffffff, [-Math.atan(2.8 / 11), 0, 0])]);
  Ciudad.geoRampa = geoRampa;
  for (const r of Ciudad.rampas) { const m = new THREE.Mesh(geoRampa, matMate); m.position.set(r.x, .2, r.z); m.rotation.y = Math.atan2(r.dx, r.dz); m.castShadow = m.receiveShadow = true; escena.add(m); }

  function refugio(x, z) {
    const piezas = [caja(16, 4.6, 10, 0, 2.3, 8, 0xfff1d6, null, -1), caja(16.3, .6, 10.3, 0, .3, 8, 0xc98a5a, null, -1), { ...perfil([[-6.2, 4.5], [6.2, 4.5], [0, 8]], 17.6, 0xee5a4a, 0), p: [0, 0, 8] }, caja(2.6, 3.2, .2, 0, 1.6, 2.95, 0x7a4a32), caja(2.1, 1.1, .1, 0, 2.3, 2.82, 0x9fd0ee), caja(5, .12, 3, 0, .06, 1.4, 0xe0c9a0)];
    for (const s of [-1, 1]) piezas.push(caja(3.2, 1.9, .16, s * 5, 2.4, 2.95, 0xffffff), caja(2.8, 1.5, .1, s * 5, 2.4, 2.85, 0x5d9ed0), caja(3.2, .4, .5, s * 5, 1.25, 2.8, 0x3fae4a));
    for (const s of [-1, 1]) {
      const px = s * 14, pz = -5, W = 7, H = 6.5;
      for (let i = 0; i <= 7; i++) for (const q of [-1, 1]) piezas.push(caja(.18, 1.1, .18, px - W + i * 2, .55, pz + q * H, 0xffffff)); for (let i = 1; i < 7; i++) for (const q of [-1, 1]) piezas.push(caja(.18, 1.1, .18, px + q * W, .55, pz - H + i * 1.86, 0xffffff));
      for (const y of [.45, .85]) for (const q of [-1, 1]) piezas.push(caja(W * 2, .12, .08, px, y, pz + q * H, 0xffffff), caja(.08, .12, H * 2, px + q * W, y, pz, 0xffffff));
      piezas.push(caja(2, 1.3, 2, px + s * 4.6, .65, pz + 4, 0xee8a4a), { ...perfil([[-1.3, 1.25], [1.3, 1.25], [0, 2.2]], 2.4, 0x3a86ff, 0), p: [px + s * 4.6, 0, pz + 4] }, caja(.9, .9, .1, px + s * 4.6, .5, pz + 2.98, 0x2b2e3a), { g: new THREE.CylinderGeometry(.45, .35, .25, 12), p: [px, .12, pz + 4.5], c: 0xee4266 });
      for (const [x0, x1, z0, z1] of [[-W, W, -H - .1, -H + .1], [-W, W, H - .1, H + .1], [-W - .1, -W + .1, -H, H], [W - .1, W + .1, -H, H]]) Ciudad.edificios.push({ x0: x + px + x0, x1: x + px + x1, z0: z + pz + z0, z1: z + pz + z1, alto: 1.1 });
    }
    const m = new THREE.Mesh(juntar(piezas), matMate); m.position.set(x, .22, z); m.castShadow = m.receiveShadow = true; escena.add(m);
    const l = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.5), new THREE.MeshLambertMaterial({ map: G.tex(512, 70, (q, w, h) => { q.fillStyle = '#ee5a4a'; q.fillRect(0, 0, w, h); q.fillStyle = '#fff'; q.font = 'bold 36px "Trebuchet MS",sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('🐾 REFUGIO DE ANIMALES 🐾', w / 2, h / 2 + 2); }) })); l.position.set(x, 5.1, z + 1.9); l.rotation.y = Math.PI; escena.add(l);
    Ciudad.edificios.push({ x0: x - 8.1, x1: x + 8.1, z0: z + 2.9, z1: z + 13.1, alto: 8 }); Ciudad.refugios.push({ x, z: z - 14, corrales: [[x - 14, z - 5], [x + 14, z - 5]] });
  }
  function fuente(x, z) {
    const g = new THREE.Mesh(juntar([{ g: new THREE.CylinderGeometry(3.4, 3.6, .9, 16), p: [0, .45, 0], c: 0xe8e4dc }, { g: new THREE.CylinderGeometry(3, 3, .1, 16), p: [0, .9, 0], c: 0x4cc4f0 }, { g: new THREE.CylinderGeometry(.35, .5, 2.4, 8), p: [0, 1.2, 0], c: 0xe8e4dc }, { g: new THREE.CylinderGeometry(1.3, .5, .4, 12), p: [0, 2.4, 0], c: 0xe8e4dc }, { g: new THREE.CylinderGeometry(1.1, 1.1, .1, 12), p: [0, 2.6, 0], c: 0x4cc4f0 }]), matMate);
    g.position.set(x, .2, z); g.castShadow = true; escena.add(g);
  }

  // Farol tumbado o de pie
  Ciudad.moverFarol = i => {
    const f = Ciudad.faroles[i], eje = new THREE.Vector3(Math.cos(f.dir), 0, -Math.sin(f.dir));
    const q1 = new THREE.Quaternion().setFromAxisAngle(eje, f.caida), q2 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, f.r, 0));
    M.compose(V.set(f.x, .2, f.z), q1.multiply(q2), S.set(1, 1, 1));
    Ciudad.mallaFaroles.setMatrixAt(i, M); Ciudad.mallaFaroles.instanceMatrix.needsUpdate = true;
  };
};
