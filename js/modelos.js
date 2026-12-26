// Carros y personas, hechos con figuras simples. Estilo: ciudad de juguete, colores vivos.
// Todos miran hacia +Z cuando su giro es 0.

const TIPOS = {
  sedan:   { nombre: 'Carro',             max: 32, acel: 15, giro: 2.3, agarre: 7,  radio: 1.15, largo: 1.3 },
  taxi:    { nombre: 'Taxi',              max: 32, acel: 16, giro: 2.3, agarre: 7,  radio: 1.15, largo: 1.3 },
  policia: { nombre: 'Policía',           max: 37, acel: 19, giro: 2.4, agarre: 7,  radio: 1.15, largo: 1.3 },
  carreras:{ nombre: 'Carro de carreras', max: 42, acel: 23, giro: 2.5, agarre: 8,  radio: 1.15, largo: 1.35 },
  camioneta:{nombre: 'Camioneta',         max: 30, acel: 14, giro: 2.2, agarre: 6,  radio: 1.2,  largo: 1.4 },
  monstruo:{ nombre: 'Carro monstruo',    max: 34, acel: 20, giro: 2.4, agarre: 6,  radio: 1.6,  largo: 1.3 },
  // Estos solo se consiguen en la tienda
  buggy:   { nombre: 'Buggy playero',     max: 36, acel: 20, giro: 2.6, agarre: 6,  radio: 1.25, largo: 1.1 },
  helados: { nombre: 'Carro de helados',  max: 38, acel: 19, giro: 2.3, agarre: 7,  radio: 1.2,  largo: 1.4 },
  vocho:   { nombre: 'Vocho',             max: 34, acel: 17, giro: 2.5, agarre: 7,  radio: 1.15, largo: 1.2 },
  bus:     { nombre: 'Bus escolar',       max: 35, acel: 15, giro: 2.1, agarre: 7,  radio: 1.3,  largo: 2.2 },
  limusina:{ nombre: 'Limusina',          max: 41, acel: 20, giro: 2.1, agarre: 7,  radio: 1.2,  largo: 2.4 },
  bomberos:{ nombre: 'Camión de bomberos',max: 42, acel: 21, giro: 2.2, agarre: 8,  radio: 1.35, largo: 2.2 },
  tiburon: { nombre: 'Tiburón',           max: 46, acel: 25, giro: 2.6, agarre: 8,  radio: 1.15, largo: 1.4 },
  formula: { nombre: 'Fórmula 1',         max: 52, acel: 31, giro: 2.8, agarre: 10, radio: 1.2,  largo: 1.4 },
  ovni:    { nombre: 'Ovni',              max: 57, acel: 34, giro: 3.0, agarre: 9,  radio: 1.9,  largo: .4 },
  dino:    { nombre: 'Dinomóvil',         max: 43, acel: 23, giro: 2.5, agarre: 8,  radio: 1.15, largo: 1.4 },
  rayo:    { nombre: 'Rayo dorado',       max: 48, acel: 27, giro: 2.6, agarre: 9,  radio: 1.15, largo: 1.35 },
  cohete:  { nombre: 'Carro cohete',      max: 54, acel: 32, giro: 2.7, agarre: 10, radio: 1.15, largo: 1.35 },
  // Superdeportivos: también pasan por la calle
  flecha:  { nombre: 'Superdeportivo Flecha', max: 50, acel: 29, giro: 2.7, agarre: 9.5, radio: 1.15, largo: 1.4 },
  halcon:  { nombre: 'Superdeportivo Halcón', max: 51, acel: 28, giro: 2.7, agarre: 9.5, radio: 1.15, largo: 1.4 },
  ciclon:  { nombre: 'Superdeportivo Ciclón', max: 55, acel: 32, giro: 2.8, agarre: 10, radio: 1.15, largo: 1.4 },
  // De dos ruedas: se ve a quien maneja
  bici:    { nombre: 'Bicicleta',         max: 15, acel: 11, giro: 3.0, agarre: 10, radio: .55, largo: .7 },
  scooter: { nombre: 'Motoneta',          max: 27, acel: 15, giro: 2.9, agarre: 9,  radio: .6,  largo: .75 },
  cross:   { nombre: 'Motocross',         max: 39, acel: 25, giro: 2.9, agarre: 8,  radio: .6,  largo: .85 },
  moto:    { nombre: 'Moto veloz',        max: 48, acel: 29, giro: 2.7, agarre: 9.5, radio: .6, largo: .85 },
  // Para llevar amigos
  ambulancia: { nombre: 'Ambulancia',     max: 44, acel: 21, giro: 2.3, agarre: 8,  radio: 1.25, largo: 1.6 },
  van:     { nombre: 'Combi',             max: 34, acel: 16, giro: 2.2, agarre: 7,  radio: 1.25, largo: 1.5 },
  doble:   { nombre: 'Bus de dos pisos',  max: 36, acel: 16, giro: 2.1, agarre: 7,  radio: 1.35, largo: 2.2 },
  // Carros únicos: no se venden, se ganan con diamantes de los retos (ver UNICOS)
  dragon:  { nombre: 'Dragón de fuego',   max: 48, acel: 27, giro: 2.7, agarre: 9,  radio: 1.2,  largo: 1.4 },
  robot:   { nombre: 'Robotrón',          max: 50, acel: 29, giro: 2.7, agarre: 9,  radio: 1.2,  largo: 1.4 },
  pirata:  { nombre: 'Barco pirata',      max: 52, acel: 30, giro: 2.7, agarre: 9.5, radio: 1.2, largo: 1.4 },
  galaxia: { nombre: 'Galaxia',           max: 56, acel: 33, giro: 2.9, agarre: 10, radio: 1.15, largo: 1.4 },
  diamante:{ nombre: 'Rey Diamante',      max: 59, acel: 36, giro: 3.0, agarre: 10.5, radio: 1.15, largo: 1.4 }
};
const conTecho = t => !DOS_RUEDAS.includes(t) && !CHASIS[t].barco && !CHASIS[t].abierto; // los que pueden llevar adorno en el techo
const FORMAS = {}; // cuerpos hechos en creativos.js
const DOS_RUEDAS = ['bici', 'scooter', 'cross', 'moto'], RUEDITAS = ['bici']; // RUEDITAS: bicis y patinetas (bicis.js las completa), las que ruedan en Ruedalandia
const PUESTOS = { bici: 1, scooter: 2, cross: 2, moto: 2, formula: 1, buggy: 2, van: 8, ambulancia: 4, limusina: 10, bus: 20, doble: 30 }, puestos = t => PUESTOS[t] || 4;
const UNICOS = { dragon: 15, robot: 40, pirata: 80, galaxia: 130, diamante: 200, cometa: 360, nube: 495 }; // diamantes que hay que juntar
const SUPER = ['flecha', 'halcon', 'ciclon'], COLORES_SUPER = [0xb6f01e, 0xffc400, 0xff5a1f, 0xe5162c, 0x8a2be2, 0x14c8ff, 0xf7f8fc, 0x23252f];
// Medidas: rueda (r, a), dónde van (x, z), costado para dibujos [x, y], y dónde va el alerón [y, z]
const CHASIS = Object.fromEntries(Object.keys(TIPOS).map(t => [t, { r: .42, a: .32, x: .95, z: 1.4, lado: [1.045, .8], cola: [1.2, -2.05], arcos: true, puertas: true }]));
Object.assign(CHASIS.monstruo, { r: .85, a: .65, x: 1.2, lado: [1.04, 1.62], cola: [2.3, -2.05], arcos: false });
Object.assign(CHASIS.buggy, { r: .6, a: .5, x: 1.05, lado: [.79, .8], cola: [1.15, -1.75], arcos: false });
Object.assign(CHASIS.helados, { cola: [2.3, -2.0], lado: [1.075, .98], puertas: false }); Object.assign(CHASIS.camioneta, { cola: [1.45, -2.05] });
Object.assign(CHASIS.carreras, { lado: [1.09, .6], cola: [1.0, -2.0] }); Object.assign(CHASIS.rayo, CHASIS.carreras); Object.assign(CHASIS.cohete, CHASIS.carreras);
const BAJOS = [...SUPER, 'galaxia', 'diamante']; // los que usan la carrocería de superdeportivo
for (const t of BAJOS) Object.assign(CHASIS[t], { r: .46, a: .4, x: .96, z: 1.42, lado: [1.09, .66], cola: [SUPER.indexOf(t) < 2 && SUPER.includes(t) ? 1.02 : 1.25, -2.05], puertas: false });
Object.assign(CHASIS.dragon, { puertas: false, cola: [1.2, -2.1] }); Object.assign(CHASIS.robot, { puertas: false, lado: [1.08, .85], cola: [1.5, -2.05] }); Object.assign(CHASIS.pirata, { puertas: false, lado: [1.04, .85], cola: [2.05, -2.2] });
Object.assign(CHASIS.vocho, { z: 1.3, cola: [1.0, -1.85] }); Object.assign(CHASIS.tiburon, { cola: [1.1, -2.0] });
Object.assign(CHASIS.bus, { r: .5, z: 1.95, x: 1.0, lado: [1.12, 1.02], cola: [2.62, -2.6], puertas: false });
Object.assign(CHASIS.bomberos, { r: .52, z: 1.95, x: 1.02, lado: [1.12, .95], cola: [2.2, -2.8], puertas: false });
Object.assign(CHASIS.limusina, { z: 2.4, cola: [1.2, -3.15] });
Object.assign(CHASIS.formula, { r: .56, a: .55, x: 1.0, z: 1.55, lado: [.83, .62], cola: [1.25, -2.0], arcos: false, puertas: false });
Object.assign(CHASIS.ovni, { sinRuedas: true, arcos: false, puertas: false, z: 1 });
for (const t of DOS_RUEDAS) Object.assign(CHASIS[t], { r: t === 'scooter' ? .3 : .43, a: t === 'bici' ? .09 : t === 'cross' ? .17 : .24, x: 0, z: t === 'bici' ? .72 : t === 'scooter' ? .7 : .85, lado: null, cola: null, arcos: false, puertas: false, dos: true, asiento: { bici: .28, scooter: .08, cross: .32, moto: .16 }[t] });
Object.assign(CHASIS.ambulancia, { z: 1.5, cola: [2.5, -2.3], lado: [1.09, .85], puertas: false }); Object.assign(CHASIS.van, { cola: [2.2, -2.2], lado: [1.09, .85], puertas: false }); Object.assign(CHASIS.doble, CHASIS.bus, { cola: [4.1, -2.6] });
const COLOR_FIJO = { taxi: 0xffc91f, policia: 0xf6f7fb, ambulancia: 0xf6f7fb, bus: 0xffb81f, bomberos: 0xe0273c };
const COLORES = [0xee4266, 0x3a86ff, 0x2fbf71, 0xff8c42, 0x9b5de5, 0xf4f1e8, 0x00bbc9, 0xff70a6];

// Junta muchas piezas en una sola malla con colores (así el teléfono dibuja más rápido).
function juntar(piezas) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (const p of piezas) {
    const g = p.g.index ? p.g.toNonIndexed() : p.g.clone();
    if (p.r) { g.rotateX(p.r[0]); g.rotateY(p.r[1]); g.rotateZ(p.r[2]); }
    if (p.p) g.translate(...p.p);
    c.set(p.c);
    const P = g.attributes.position.array, N = g.attributes.normal.array;
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); }
    if (p.pinta) { const q = new THREE.Color(); for (let i = 0; i < P.length; i += 3) { q.copy(c); p.pinta(P[i], P[i + 1], P[i + 2], q); col.push(q.r, q.g, q.b); } } else for (let i = 0; i < P.length / 3; i++) col.push(c.r, c.g, c.b); // pinta: un color distinto en cada punto
  }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  r.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  r.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return r;
}
// Caja con bordes redondeados (las muy finas, o con radio -1, quedan rectas).
function caja(w, h, d, x, y, z, c, r, radio) {
  const m = Math.min(w, h, d);
  if (radio < 0 || (m < .2 && !radio)) return { g: new THREE.BoxGeometry(w, h, d), p: [x, y, z], c, r };
  const R = Math.min(radio || Math.min(.09, m * .3), m * .49), g = new THREE.BoxGeometry(w, h, d, 3, 3, 3), P = g.attributes.position, N = g.attributes.normal, H = [w / 2, h / 2, d / 2];
  for (let i = 0; i < P.count; i++) {
    const v = [P.getX(i), P.getY(i), P.getZ(i)], q = v.map((a, k) => Math.abs(a) > H[k] * .9 ? Math.sign(a) * H[k] : Math.sign(a) * (H[k] - R));
    const dentro = q.map((a, k) => Math.max(R - H[k], Math.min(H[k] - R, a))), e = q.map((a, k) => a - dentro[k]), L = Math.hypot(...e) || 1;
    P.setXYZ(i, ...dentro.map((a, k) => a + e[k] / L * R)); N.setXYZ(i, e[0] / L, e[1] / L, e[2] / L);
  }
  return { g, p: [x, y, z], c, r };
}
const bola = (R, x, y, z, c, det = 1) => ({ g: new THREE.IcosahedronGeometry(R, det), p: [x, y, z], c });

// Redondea las esquinas de un perfil y suaviza el brillo de las curvas.
function redondear(pts, R) {
  const s = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(R, la * .42, lc * .42);
    const p = [b[0] + (a[0] - b[0]) / la * q, b[1] + (a[1] - b[1]) / la * q], u = [b[0] + (c[0] - b[0]) / lc * q, b[1] + (c[1] - b[1]) / lc * q];
    for (let k = 0; k <= 3; k++) { const t = k / 3; s.push([0, 1].map(e => (1 - t) * (1 - t) * p[e] + 2 * t * (1 - t) * b[e] + t * t * u[e])); }
  }
  return s;
}
function suavizar(g) {
  const P = g.attributes.position.array, n = P.length / 9, F = [], M = new Map(), clave = i => Math.round(P[i] * 500) + ',' + Math.round(P[i + 1] * 500) + ',' + Math.round(P[i + 2] * 500);
  for (let f = 0; f < n; f++) {
    const o = f * 9, a = [P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]], b = [P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]];
    const v = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], L = Math.hypot(...v); F.push(L > 1e-9 ? [v[0] / L, v[1] / L, v[2] / L, L] : [0, 0, 0, 0]);
    for (let k = 0; k < 3; k++) { const c = clave(o + k * 3); M.has(c) ? M.get(c).push(f) : M.set(c, [f]); }
  }
  const N = g.attributes.normal.array;
  for (let f = 0; f < n; f++) for (let k = 0; k < 3; k++) {
    const o = f * 9 + k * 3, q = F[f], t = [0, 0, 0];
    for (const h of M.get(clave(o))) { const e = F[h]; if (e[0] * q[0] + e[1] * q[1] + e[2] * q[2] > .72) for (let j = 0; j < 3; j++) t[j] += e[j] * e[3]; }
    const L = Math.hypot(...t); if (L > 1e-9) for (let j = 0; j < 3; j++) N[o + j] = t[j] / L;
  }
  return g;
}

// Perfil lateral [z, y] estirado a lo ancho.
function perfil(puntos, ancho, c, bisel = 0.09) {
  if (bisel) puntos = redondear(puntos, .24);
  const s = new THREE.Shape(puntos.map(p => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(s, { depth: ancho - bisel * 2, bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 3 });
  g.translate(0, 0, -(ancho - bisel * 2) / 2);
  g.rotateY(-Math.PI / 2);
  return { g: bisel ? suavizar(g) : g, c };
}

const perfilEn = (pts, ancho, c, x) => ({ ...perfil(pts, ancho, c, 0), p: [x, 0, 0] });
const matCarro = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .3, roughness: .27, envMapIntensity: .72 });
const matOro = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .85, roughness: .25, emissive: 0x7a4a00, emissiveIntensity: .45 });
const matMancha = new THREE.MeshBasicMaterial({ map: G.manchaSombra(.42), color: 0x0a1020, transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const geoMancha = new THREE.PlaneGeometry(1, 1); geoMancha.rotateX(-Math.PI / 2);
const matMate = new THREE.MeshLambertMaterial({ vertexColors: true });
const cacheCuerpo = {}, cacheRueda = {};
// ---------- Memoria ----------
// `compartida` marca una forma que usan muchos a la vez. `liberar` saca algo de la escena y devuelve la memoria de todo lo suyo, menos lo compartido.
// Todo lo que se crea mientras se juega (carros, personas, mascotas, letreros) se quita con liberar(), nunca solo con remove().
const compartida = g => { g.userData.compartida = true; return g; };
function liberar(o) {
  if (!o) return; if (o.parent) o.parent.remove(o);
  o.traverse(q => { if (q.isSprite) { if (q.material.map) q.material.map.dispose(); q.material.dispose(); } else if (q.geometry && !q.geometry.userData.compartida) q.geometry.dispose(); });
}
compartida(geoMancha);
// Las carrocerías se guardan por tipo y color para no armarlas dos veces. Al cambiar de mapa se sueltan las que ya nadie usa
function podarCuerpos(escena, tope = 70) {
  const claves = Object.keys(cacheCuerpo); if (claves.length <= tope) return; const usadas = new Set(); escena.traverse(q => { if (q.geometry) usadas.add(q.geometry); });
  for (const k of claves) if (!usadas.has(cacheCuerpo[k])) { cacheCuerpo[k].dispose(); delete cacheCuerpo[k]; }
}

function geoRueda(r, a, rin = 0xe9edf5) {
  const k = r + '_' + a + '_' + rin;
  if (!cacheRueda[k]) {
    const lado = [0, 0, Math.PI / 2];
    const piezas = [
      { g: new THREE.CylinderGeometry(r, r, a * .72, 22), r: lado, c: 0x24262f },
      { g: new THREE.CylinderGeometry(r * .9, r * .9, a, 22), r: lado, c: 0x1b1d25 },
      { g: new THREE.CylinderGeometry(r * .66, r * .66, a + .02, 20), r: lado, c: rin },
      { g: new THREE.CylinderGeometry(r * .56, r * .56, a + .03, 20), r: lado, c: 0x3a3f4d },
      { g: new THREE.CylinderGeometry(r * .17, r * .17, a + .09, 10), r: lado, c: 0xffd23f }
    ];
    for (let i = 0; i < 5; i++) piezas.push({ g: new THREE.BoxGeometry(a + .06, r * .56, r * .17).translate(0, r * .3, 0), r: [i * 1.2566, 0, 0], c: rin });
    cacheRueda[k] = compartida(juntar(piezas));
  }
  return cacheRueda[k];
}

function geoCuerpo(tipo, color) {
  const k = tipo + color;
  if (cacheCuerpo[k]) return cacheCuerpo[k];
  const vidrio = 0x24395c, negro = 0x2b2e3a, luz = 0xfff6c2, rojo = 0xff2e3f;
  const oscuro = new THREE.Color(color).multiplyScalar(0.72).getHex();
  let p = [];
  const cono = (r, h, x, y, z, c, rot, lados = 8) => ({ g: new THREE.ConeGeometry(r, h, lados), p: [x, y, z], c, r: rot });
  // Tubo entre dos puntos [y, z] a lo largo del vehículo
  const tubo = (a, b, R, c, x = 0) => { const dy = b[0] - a[0], dz = b[1] - a[1]; return { g: new THREE.CylinderGeometry(R, R, Math.hypot(dy, dz), 8), r: [Math.atan2(dz, dy), 0, 0], p: [x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c }; };
  if (FORMAS[tipo]) p.push(...FORMAS[tipo]({ color, oscuro }));
  else if (tipo === 'bici') {
    p.push(tubo([.43, -.72], [.5, 0], .035, color), tubo([.5, 0], [1.0, -.22], .045, color), tubo([.43, -.72], [.95, -.22], .035, color), tubo([.5, 0], [.98, .45], .05, color), tubo([.95, -.2], [1.0, .45], .045, color), tubo([.43, .72], [1.2, .42], .045, 0xe9edf5));
    p.push(caja(.22, .09, .42, 0, 1.06, -.26, negro), { g: new THREE.CylinderGeometry(.03, .03, .8, 8), r: [0, 0, Math.PI / 2], p: [0, 1.24, .4], c: 0xe9edf5 }, caja(.05, .06, .16, .37, 1.24, .36, negro), caja(.05, .06, .16, -.37, 1.24, .36, negro), { g: new THREE.CylinderGeometry(.13, .13, .05, 16), r: [0, 0, Math.PI / 2], p: [.07, .5, 0], c: 0x9aa3b5 }, caja(.5, .05, .1, 0, .5, 0, negro), bola(.06, 0, 1.12, .55, luz), bola(.05, 0, .92, -.42, rojo));
    p.push(caja(.4, .26, .3, 0, 1.02, .72, 0xd9a55c), caja(.44, .05, .34, 0, 1.15, .72, 0x9a6a35));
  } else if (tipo === 'scooter') {
    p.push(perfil([[-.95, .4], [-.2, .35], [.35, .3], [.4, .38], [-.05, .45], [-.1, .85], [-.95, .8]], .5, color, .06), perfil([[.3, .35], [.5, .35], [.75, .95], [.45, 1.15], [.35, .95]], .52, color, .06), caja(.42, .14, .85, 0, .93, -.5, negro));
    p.push(tubo([.3, .7], [1.25, .48], .05, 0xe9edf5), { g: new THREE.CylinderGeometry(.03, .03, .8, 8), r: [0, 0, Math.PI / 2], p: [0, 1.28, .45], c: 0xe9edf5 }, { g: new THREE.SphereGeometry(.13, 12, 8), p: [0, 1.2, .58], c: luz }, caja(.24, .1, .06, 0, .75, -1.0, rojo), caja(.42, .12, .5, 0, .62, .72, color, null, .05), bola(.08, .4, 1.5, .42, 0xbfd4ff), bola(.08, -.4, 1.5, .42, 0xbfd4ff));
  } else if (tipo === 'cross' || tipo === 'moto') {
    const v = tipo === 'moto';
    p.push(caja(.34, .42, .55, 0, .62, 0, 0x5a6172, null, .08), tubo([.43, -.85], [.62, -.1], .06, 0x9aa3b5, .13), tubo([.43, -.85], [.62, -.1], .06, 0x9aa3b5, -.13), tubo([.43, .85], [1.15, .5], .05, 0xffc21a, .12), tubo([.43, .85], [1.15, .5], .05, 0xffc21a, -.12));
    if (v) p.push(perfil([[-.35, .75], [.75, .55], [1.0, .8], [.8, 1.2], [.35, 1.12], [-.3, 1.0]], .46, color, .08), perfil([[.62, 1.12], [.86, 1.02], [.62, 1.45], [.52, 1.4]], .34, 0x9fd4ff, .03), perfil([[-1.15, 1.2], [-.35, .85], [-.25, .98], [-.6, 1.1], [-1.1, 1.3]], .3, color, .05), caja(.3, .1, .55, 0, 1.03, -.45, negro));
    else p.push(perfil([[-.2, .9], [.45, .85], [.5, 1.1], [.1, 1.18], [-.25, 1.05]], .36, color, .06), caja(.24, .1, 1.0, 0, 1.12, -.5, negro), perfil([[.45, .98], [1.25, 1.02], [1.2, 1.09], [.5, 1.08]], .26, color, .03), perfil([[-1.3, 1.2], [-.7, 1.0], [-.7, 1.1], [-1.25, 1.28]], .24, color, .03), caja(.3, .3, .05, 0, 1.18, .72, 0xffffff));
    p.push({ g: new THREE.CylinderGeometry(.035, .035, v ? .7 : .9, 8), r: [0, 0, Math.PI / 2], p: [0, v ? 1.2 : 1.32, .45], c: negro }, caja(.2, .12, .06, 0, v ? .92 : 1.12, v ? 1.0 : .78, luz), caja(.18, .07, .05, 0, v ? 1.2 : 1.12, v ? -1.17 : -1.22, rojo), { g: new THREE.CylinderGeometry(.09, .07, .8, 10), r: [Math.PI / 2 + .15, 0, 0], p: [.24, .5, -.55], c: 0xc9d0dc });
  } else if (tipo === 'van') {
    p.push(perfil([[-2.3, .42], [2.2, .42], [2.35, 1.1], [2.1, 1.3], [1.75, 2.15], [1.4, 2.25], [-2.2, 2.25], [-2.35, 2.0]], 2.05, color, .12), perfil([[-2.32, .45], [2.24, .45], [2.36, 1.05], [2.2, 1.18], [-2.36, 1.18]], 2.1, 0xfffaf0, .05), caja(1.75, .68, .08, 0, 1.68, 1.98, vidrio, [-.4, 0, 0]));
    for (const s of [1, -1]) { for (let k = 0; k < 4; k++) p.push(caja(.06, .5, .72, s * 1.02, 1.72, 1.05 - k * .88, vidrio)); p.push({ g: new THREE.CylinderGeometry(.19, .19, .08, 16), r: [Math.PI / 2, 0, 0], p: [s * .7, .92, 2.36], c: luz }, caja(.24, .3, .06, s * .82, 1.0, -2.4, rojo), caja(.1, .06, 3, s * .75, 2.42, -.4, 0xe9edf5)); }
    for (let k = 0; k < 4; k++) p.push(caja(1.6, .05, .08, 0, 2.44, .9 - k * .85, 0xe9edf5)); p.push(caja(.5, .34, .9, .3, 2.62, -1.2, 0xee4266), caja(.6, .3, .6, -.35, 2.6, -.4, 0x3a86ff), caja(1.9, .18, .2, 0, .5, 2.35, 0xe9edf5), caja(1.9, .18, .2, 0, .5, -2.38, 0xe9edf5));
  } else if (tipo === 'ambulancia') {
    p.push(perfil([[-2.5, .42], [2.4, .42], [2.55, 1.05], [2.2, 1.25], [1.7, 2.05], [1.3, 2.15], [.6, 2.15], [.6, 2.55], [-2.5, 2.55]], 2.05, color, .1), caja(1.75, .7, .08, 0, 1.65, 2.05, vidrio, [-.5, 0, 0]), caja(2.2, .2, .2, 0, .5, 2.45, negro), caja(2.2, .2, .2, 0, .5, -2.5, negro), caja(1.5, .7, .06, 0, 1.85, -2.56, vidrio), caja(.05, 1.7, .08, 0, 1.6, -2.57, 0xb8c4d2));
    for (const s of [1, -1]) p.push(caja(.05, .2, 4.9, s * 1.03, 1.05, 0, 0xe5313f), caja(.05, .1, 4.6, s * 1.03, .84, 0, 0xffa62b), caja(.06, .55, .8, s * 1.02, 1.72, 1.1, vidrio), caja(.06, .8, .24, s * 1.03, 1.85, -1, 0xe5313f), caja(.06, .24, .8, s * 1.03, 1.85, -1, 0xe5313f), caja(.34, .2, .1, s * .74, .92, 2.5, luz), caja(.22, .4, .06, s * .88, 1, -2.56, rojo), caja(.22, .12, .06, s * .88, 2.35, -2.56, rojo));
    p.push(caja(1.7, .1, .5, 0, 2.22, 1, 0xe5313f));
  } else if (tipo === 'doble') {
    p.push(perfil([[-3.0, .5], [3.0, .5], [3.1, 1.3], [3.0, 4.1], [-3.0, 4.1]], 2.15, color, .12), caja(2.2, .14, 5.8, 0, 2.42, 0, 0xfffaf0), caja(1.85, .85, .08, 0, 1.9, 3.12, vidrio), caja(1.85, .8, .08, 0, 3.25, 3.1, vidrio), caja(1.3, .26, .06, 0, 2.6, 3.16, 0x14161d), caja(1.0, .1, .07, 0, 2.6, 3.17, 0xffb81f));
    for (const s of [1, -1]) { for (let k = 0; k < 7; k++) p.push(caja(.06, .75, .68, s * 1.07, 3.25, 2.45 - k * .8, vidrio)); for (let k = 0; k < 6; k++) p.push(caja(.06, .75, .68, s * 1.07, 1.85, 1.65 - k * .8, vidrio)); p.push(caja(.4, .25, .1, s * .75, .95, 3.1, luz), caja(.3, .3, .1, s * .85, 1.0, -3.05, rojo)); }
    p.push(caja(2.2, .2, .22, 0, .52, 3.08, negro), caja(2.2, .2, .22, 0, .52, -3.0, negro));
  } else if (tipo === 'buggy') {
    p.push(perfil([[-1.9, .55], [1.9, .55], [2.0, .8], [1.0, 1.05], [-1.7, 1.05], [-1.95, .85]], 1.5, color));
    p.push(caja(1.2, .1, 1.5, 0, 1.12, -.35, negro), caja(.5, .7, .15, .33, 1.45, -.8, 0xffd23f), caja(.5, .7, .15, -.33, 1.45, -.8, 0xffd23f), caja(.4, .3, .08, .33, 1.4, .3, negro));
    for (const x of [.7, -.7]) p.push(caja(.1, 1.1, .1, x, 1.6, -1.1, 0xffffff), caja(.1, 1.15, .1, x, 1.55, .45, 0xffffff, [-.35, 0, 0]), caja(.1, .1, 1.45, x, 2.1, -.45, 0xffffff));
    p.push(caja(1.5, .1, .1, 0, 2.12, -1.1, 0xffffff), caja(1.5, .1, .1, 0, 2.1, .24, 0xffffff));
    for (const x of [-.45, 0, .45]) p.push(caja(.28, .2, .14, x, 2.27, .24, luz));
    p.push(caja(2.3, .12, .14, 0, .6, 1.4, negro), caja(2.3, .12, .14, 0, .6, -1.4, negro), caja(.9, .4, .6, 0, 1.2, -1.6, 0xb8bfcc));
    p.push(caja(.35, .2, .1, .5, .85, 1.98, luz), caja(.35, .2, .1, -.5, .85, 1.98, luz), caja(1.1, .14, .1, 0, .85, -1.98, rojo));
  } else if (tipo === 'helados') {
    p.push(perfil([[-2.3, .42], [2.3, .42], [2.35, 1.2], [1.75, 1.35], [1.45, 2.3], [-2.3, 2.3]], 2.05, color));
    p.push(caja(2.12, .3, 4.5, 0, .72, 0, 0xffffff), caja(1.75, .75, .1, 0, 1.82, 1.66, vidrio, [-.31, 0, 0]));
    p.push(caja(.08, .6, .7, 1.03, 1.75, 1.05, vidrio), caja(.08, .6, .7, -1.03, 1.75, 1.05, vidrio));
    for (const s of [1, -1]) { p.push(caja(.08, .75, 1.7, s * 1.04, 1.65, -.9, 0x7a4a32)); for (let i = 0; i < 6; i++) p.push(caja(.6, .08, .32, s * 1.3, 2.12, -1.7 + i * .32, i % 2 ? 0xffffff : 0xee4266, [0, 0, -s * .35])); }
    p.push(cono(.42, 1.1, 0, 2.9, -.5, 0xe0a050, [Math.PI, 0, 0], 10));
    [[.55, 3.55, 0xfff3d6], [.42, 4.0, 0xff9ec4], [.28, 4.35, 0x8a5a3b]].forEach(([R, y, c]) => p.push({ g: new THREE.IcosahedronGeometry(R, 1), p: [0, y, -.5], c }));
    p.push(caja(.4, .25, .1, .72, .85, 2.38, luz), caja(.4, .25, .1, -.72, .85, 2.38, luz), caja(.35, .25, .1, .75, .9, -2.4, rojo), caja(.35, .25, .1, -.75, .9, -2.4, rojo));
  } else if (tipo === 'dino') {
    p.push(perfil([[-2.2, .42], [2.4, .42], [2.6, .75], [2.45, 1.15], [1.1, 1.3], [-2.0, 1.2], [-2.3, .85]], 2, color));
    p.push(perfil([[-1.7, 1.15], [.95, 1.2], [.35, 1.8], [-1.2, 1.8]], 1.7, vidrio), caja(1.7, .12, 1.6, 0, 1.86, -.42, color));
    for (const x of [.6, -.6]) p.push({ g: new THREE.IcosahedronGeometry(.36, 1), p: [x, 1.42, 1.65], c: 0xffffff }, caja(.2, .3, .1, x, 1.45, 1.98, 0x22304f));
    for (let i = 0; i < 7; i++) p.push(cono(.12, .28, -.78 + i * .26, .62, 2.6, 0xffffff, [Math.PI, 0, 0], 4));
    p.push(caja(1.9, .1, .1, 0, .8, 2.58, 0x1f7a4a));
    [[.7, 1.45, .5], [.2, 2.15, .55], [-.4, 2.2, .65], [-1.0, 2.15, .55], [-1.7, 1.5, .5]].forEach(([z, y, h]) => p.push(cono(.3, h, 0, y, z, 0xff8c42, null, 4)));
    p.push(cono(.5, 1.7, 0, 1.0, -3.0, color, [-Math.PI / 2, 0, 0], 7), caja(.4, .2, .1, .75, .9, -2.32, rojo), caja(.4, .2, .1, -.75, .9, -2.32, rojo));
  } else if (tipo === 'vocho') {
    p.push(perfil([[-1.95, .42], [1.95, .42], [2.05, .8], [1.5, 1.12], [.8, 1.2], [-1.3, 1.25], [-2.0, .9]], 1.7, color));
    p.push(perfil([[-1.45, 1.15], [.85, 1.15], [.42, 1.78], [-.55, 1.92], [-1.15, 1.65]], 1.55, vidrio), perfil([[-1.25, 1.66], [.4, 1.76], [.25, 1.88], [-.5, 2.0], [-1.1, 1.82]], 1.5, color, .06), caja(1.62, .5, .12, 0, 1.45, -.25, color));
    for (const z of [1.3, -1.3]) for (const s of [1, -1]) p.push({ g: new THREE.SphereGeometry(.66, 16, 10, 0, 6.2832, 0, 1.6).scale(.42, 1, 1.1), p: [s * .8, .42, z], c: oscuro });
    for (const s of [1, -1]) p.push({ g: new THREE.SphereGeometry(.2, 12, 10), p: [s * .72, .92, 1.78], c: luz }, bola(.13, s * .72, .85, -1.85, rojo), caja(.2, .08, 1.5, s * .92, .45, 0, 0x2b2e3a));
    p.push(caja(1.9, .14, .16, 0, .5, 2.06, 0xe9edf5), caja(1.9, .14, .16, 0, .5, -2.02, 0xe9edf5));
  } else if (tipo === 'bus') {
    p.push(perfil([[-3.0, .5], [3.1, .5], [3.15, 1.3], [2.2, 1.45], [1.95, 2.65], [-3.0, 2.65]], 2.15, color), caja(1.85, .85, .1, 0, 2.05, 2.1, vidrio, [-.2, 0, 0]));
    for (const s of [1, -1]) { for (let i = 0; i < 6; i++) p.push(caja(.06, .62, .58, s * 1.07, 1.95, -2.45 + i * .74, vidrio)); p.push(caja(.06, .07, 5.9, s * 1.08, 1.4, 0, negro), caja(.06, .07, 5.9, s * 1.08, .72, 0, negro)); p.push(caja(.4, .25, .12, s * .75, .95, 3.14, luz), caja(.32, .3, .1, s * .8, 1.0, -3.05, rojo), bola(.12, s * .7, 2.7, 1.8, 0xff8a1f), bola(.12, s * .7, 2.7, -2.8, 0xff8a1f)); }
    p.push({ g: new THREE.CylinderGeometry(.32, .32, .05, 8), r: [0, 0, Math.PI / 2], p: [-1.2, 1.45, 1.5], c: 0xd8242f }, caja(2.2, .2, .25, 0, .5, 3.15, negro), caja(2.2, .2, .25, 0, .5, -3.0, negro), caja(1.2, .4, .06, 0, 1.0, 3.17, negro));
  } else if (tipo === 'limusina') {
    p.push(perfil([[-3.3, .42], [3.3, .42], [3.38, .8], [3.2, 1.0], [2.0, 1.12], [-3.2, 1.12], [-3.38, .85]], 2, color), perfil([[-2.7, 1.08], [2.1, 1.08], [1.45, 1.7], [-2.2, 1.7]], 1.72, 0x3a5a86), caja(1.66, .1, 3.5, 0, 1.76, -.4, color));
    for (const z of [-1.4, -.4, .6]) p.push(caja(1.76, .56, .12, 0, 1.4, z, color));
    for (const s of [1, -1]) p.push(caja(.04, .07, 6, s * 1.01, .98, 0, 0xffc21a), caja(.42, .22, .12, s * .7, .8, 3.38, luz), caja(.42, .2, .12, s * .72, .85, -3.4, rojo));
    p.push(caja(.9, .3, .1, 0, .78, 3.4, 0xffc21a), caja(2.1, .16, .2, 0, .48, 3.35, 0xe9edf5), caja(2.1, .16, .2, 0, .48, -3.35, 0xe9edf5), bola(.07, 0, 1.15, 3.1, 0xffc21a));
  } else if (tipo === 'bomberos') {
    p.push(perfil([[.9, .5], [3.0, .5], [3.05, 1.3], [2.8, 2.3], [.9, 2.3]], 2.15, color), caja(1.9, .7, .1, 0, 1.85, 2.93, vidrio, [-.22, 0, 0]), caja(2.18, .55, .7, 0, 1.8, 2.0, vidrio));
    p.push(caja(2.15, 1.55, 3.9, 0, 1.3, -1.1, color, null, .1), caja(2.2, .22, 5.9, 0, 1.0, 0, 0xffffff));
    for (const s of [1, -1]) { for (let i = 0; i < 3; i++) p.push(caja(.05, .62, .95, s * 1.08, 1.55, -2.3 + i * 1.15, 0xd5dbe6)); p.push(caja(.09, .12, 4.6, s * .42, 2.42, -.6, 0xe9edf5), caja(.42, .26, .1, s * .75, .85, 3.05, luz), caja(.3, .3, .1, s * .85, .9, -3.05, rojo)); }
    for (let i = 0; i < 9; i++) p.push(caja(.84, .07, .09, 0, 2.42, -2.7 + i * .52, 0xe9edf5)); p.push(caja(2.25, .24, .3, 0, .52, 3.05, 0xe9edf5), { g: new THREE.TorusGeometry(.3, .1, 8, 16), p: [0, 1.5, -3.1], c: 0xffd23f });
  } else if (tipo === 'tiburon') {
    p.push(perfil([[-2.2, .5], [2.2, .55], [2.75, .85], [2.3, 1.1], [1.0, 1.28], [-2.0, 1.15], [-2.35, .85]], 2, color), perfil([[-2.1, .38], [2.0, .38], [2.45, .7], [-2.2, .7]], 2.02, 0xf4f7fb, .05), perfil([[-1.5, 1.12], [.9, 1.18], [.25, 1.65], [-.9, 1.66]], 1.6, vidrio), caja(1.5, .08, 1.0, 0, 1.68, -.35, color));
    p.push({ ...perfil([[-1.1, 1.6], [.1, 1.6], [-.7, 2.6], [-1.0, 2.5]], .2, color, .05) }, { ...perfil([[-2.0, .95], [-2.5, .95], [-3.2, 1.9], [-2.8, 1.8]], .2, color, .05) }, { ...perfil([[-2.0, .9], [-2.5, .9], [-2.95, .35], [-2.6, .4]], .18, color, .05) });
    for (const s of [1, -1]) { p.push({ ...caja(.9, .1, .6, s * 1.25, .75, .2, color, [0, -s * .35, 0], .045) }, { g: new THREE.SphereGeometry(.15, 12, 8), p: [s * .82, 1.12, 1.65], c: 0xffffff }, bola(.08, s * .9, 1.15, 1.75, 0x14161d)); for (let i = 0; i < 3; i++) p.push(caja(.03, .32, .06, s * 1.01, .95, -.9 - i * .2, oscuro)); }
    for (let i = 0; i < 7; i++) p.push(cono(.1, .24, -.66 + i * .22, .62, 2.35, 0xffffff, [Math.PI, 0, 0], 4)); p.push(caja(1.5, .06, .1, 0, .76, 2.55, 0xb02a3c));
  } else if (tipo === 'formula') {
    p.push(perfil([[-2.0, .35], [2.6, .35], [2.7, .5], [1.0, .85], [.3, .92], [-1.0, 1.1], [-2.0, .75]], .85, color), caja(1.6, .5, 1.8, 0, .6, -.5, color, null, .16), caja(1.66, .12, 1.5, 0, .55, -.5, 0xffffff));
    p.push(caja(.62, .1, .8, 0, .94, .05, negro), bola(.27, 0, 1.12, -.1, 0xffd23f, 2), caja(.36, .1, .2, 0, 1.13, .12, vidrio), perfil([[-1.6, .9], [-.4, .95], [-.5, 1.45], [-.8, 1.45]], .4, color, .05));
    p.push(caja(2.5, .07, .55, 0, .3, 2.5, 0xffffff), caja(.07, .3, .6, 1.22, .42, 2.5, color), caja(.07, .3, .6, -1.22, .42, 2.5, color), caja(2.1, .08, .5, 0, 1.3, -2.1, 0xffffff), caja(.07, .7, .6, 1.03, 1.05, -2.1, color), caja(.07, .7, .6, -1.03, 1.05, -2.1, color));
    for (const z of [1.55, -1.55]) p.push(caja(2, .06, .1, 0, .55, z + .15, negro), caja(2, .06, .1, 0, .5, z - .15, negro)); p.push(caja(.2, .15, .08, 0, .55, -2.05, rojo), caja(.2, .03, 2.4, 0, .86, 1.2, 0xffffff, [.16, 0, 0]));
  } else if (tipo === 'ovni') {
    const esf = (R, sy, y, c2) => ({ g: new THREE.SphereGeometry(R, 32, 14).scale(1, sy, 1), p: [0, y, 0], c: c2 });
    p.push(esf(2.3, .2, .55, color), esf(1.7, .28, .4, oscuro), { g: new THREE.TorusGeometry(2.2, .09, 8, 36), r: [Math.PI / 2, 0, 0], p: [0, .56, 0], c: 0xe9edf5 }, { g: new THREE.SphereGeometry(1.05, 24, 12, 0, 6.2832, 0, 1.6).scale(1, .95, 1), p: [0, .85, 0], c: 0x4ab8e8 });
    p.push(bola(.34, 0, 1.32, .55, 0x7ddb6a, 2), bola(.1, .14, 1.4, .82, 0x14161d), bola(.1, -.14, 1.4, .82, 0x14161d), { g: new THREE.CylinderGeometry(.02, .02, .5, 6), p: [0, 2.05, 0], c: 0xe9edf5 }, bola(.1, 0, 2.32, 0, 0xff2e3f));
    for (let i = 0; i < 12; i++) p.push(bola(.13, Math.sin(i * .5236) * 1.85, .84, Math.cos(i * .5236) * 1.85, [0xffd23f, 0xff3fa4, 0x3dff5a][i % 3]));
    for (let i = 0; i < 3; i++) p.push({ g: new THREE.CylinderGeometry(.3, .2, .25, 12), p: [Math.sin(i * 2.094) * 1.1, .0, Math.cos(i * 2.094) * 1.1], c: 0xffc21a });
  } else if (tipo === 'dragon') {
    const panza = 0xffc91f, hueso = 0xfff3d6;
    p.push(perfil([[-2.2, .42], [2.1, .42], [2.35, .8], [2.2, 1.15], [1.0, 1.28], [-2.0, 1.2], [-2.3, .85]], 2, color), caja(2.04, .16, 4.1, 0, .5, 0, panza));
    p.push(perfil([[-1.6, 1.15], [.8, 1.2], [.25, 1.78], [-1.1, 1.78]], 1.7, vidrio), caja(1.7, .12, 1.5, 0, 1.84, -.42, color));
    // Cabeza: hocico, ojos, cuernos y fuego
    p.push(perfil([[1.1, 1.05], [3.0, .95], [3.1, 1.3], [2.6, 1.5], [2.1, 1.95], [1.4, 1.95]], 1.3, color), perfil([[1.5, .68], [2.8, .72], [2.85, .88], [1.5, .95]], 1.1, panza, .04));
    for (const s of [1, -1]) {
      p.push(bola(.25, s * .56, 1.86, 2.02, 0xffffff, 2), bola(.12, s * .6, 1.88, 2.23, 0x14161d, 2), bola(.08, s * .3, 1.42, 3.06, 0x14161d), cono(.15, .9, s * .42, 2.3, 1.35, hueso, [-.6, 0, 0], 8));
      p.push({ ...perfil([[-.8, 0], [.9, 0], [.5, 1.9], [0, 1.25], [-.5, 1.75], [-.75, 1.0], [-1.25, 1.35]], .08, 0xff7a1a, 0), r: [0, 0, -s * .95], p: [s * .85, 1.15, -.55] }, caja(.12, 1.95, .14, s * 1.62, 1.72, .1, oscuro, [.12, 0, -s * .95]));
      for (let i = 0; i < 4; i++) p.push(cono(.08, .2, s * .46, .93, 2.0 + i * .24, 0xffffff, [Math.PI, 0, 0], 4));
      p.push(caja(.4, .2, .1, s * .75, .9, -2.32, rojo));
    }
    p.push(cono(.34, .95, 0, .98, 3.45, 0xff5a1a, [-Math.PI / 2, 0, 0], 9)); [[0, 1.0, 3.95, .3, 0xffe14a], [.24, 1.12, 3.8, .2, 0xff7a1a], [-.24, .9, 3.82, .2, 0xff7a1a], [.05, 1.28, 3.75, .17, 0xff2e3f], [-.02, .98, 4.3, .15, 0xffb01a]].forEach(([x, y, z, R, c]) => p.push(bola(R, x, y, z, c)));
    [[.3, 2.1, .5], [-.3, 2.15, .6], [-.9, 2.1, .5], [-1.6, 1.45, .5]].forEach(([z, y, h]) => p.push(cono(.24, h, 0, y, z, panza, null, 4)));
    p.push(cono(.48, 1.7, 0, 1.0, -3.0, color, [-Math.PI / 2, 0, 0], 8), cono(.34, .5, 0, 1.02, -3.95, 0xff7a1a, [-Math.PI / 2, 0, 0], 4));
  } else if (tipo === 'robot') {
    const metal = 0x5a6684, azul = 0x35e0ff;
    p.push(caja(2, .75, 4.4, 0, .82, 0, color, null, .16), caja(2.06, .16, 4.5, 0, .5, 0, metal), caja(1.7, .5, 1.5, 0, 1.4, -1.2, color, null, .12), caja(1.55, .12, 1.3, 0, 1.24, 1.4, metal));
    // Cabeza con visor, ojos y antenas
    p.push(caja(.7, .25, .7, 0, 1.4, .1, metal), caja(1.5, 1.0, 1.25, 0, 2.0, .1, color, null, .18), caja(1.22, .5, .1, 0, 2.08, .74, 0x14161d), caja(.7, .08, .06, 0, 1.68, .75, metal));
    for (const s of [1, -1]) {
      p.push(bola(.15, s * .3, 2.1, .78, azul, 2), { g: new THREE.CylinderGeometry(.24, .24, .16, 14), r: [0, 0, Math.PI / 2], p: [s * .82, 2.05, .1], c: metal }, caja(.05, .55, .05, s * .45, 2.7, .1, metal), bola(.12, s * .45, 3.02, .1, rojo, 2));
      p.push(bola(.3, s * 1.05, 1.4, .95, metal, 2), caja(.24, .24, 1.3, s * 1.2, 1.3, 1.6, metal), caja(.42, .4, .3, s * 1.2, 1.3, 2.35, color), caja(.1, .34, .42, s * 1.36, 1.3, 2.65, metal), caja(.1, .34, .42, s * 1.04, 1.3, 2.65, metal)); // brazos con pinzas
      p.push({ g: new THREE.CylinderGeometry(.2, .28, .5, 12), r: [Math.PI / 2, 0, 0], p: [s * .5, 1.35, -2.1], c: metal }, bola(.2, s * .5, 1.35, -2.36, 0xff8c42, 2), caja(.42, .2, .1, s * .72, .85, 2.2, luz), caja(.42, .2, .1, s * .72, .85, -2.22, rojo));
    }
    [0xff2e3f, 0xffd23f, 0x3dff5a].forEach((c, i) => p.push(bola(.1, -.3 + i * .3, 1.33, 1.75, c, 2)));
  } else if (tipo === 'pirata') {
    const oro = 0xffc21a, madera = 0x6b3f22;
    p.push(perfil([[-2.4, .42], [1.9, .42], [2.9, 1.45], [2.2, 1.35], [1.2, 1.2], [-1.2, 1.2], [-1.35, 1.85], [-2.55, 1.95]], 1.95, color, .06), caja(1.98, .1, 3.9, 0, .72, -.3, madera), caja(1.98, .1, 3.3, 0, 1.0, -.2, madera), caja(2.06, .12, 1.3, 0, 1.92, -1.95, oro));
    p.push(caja(.12, .12, 1.5, 0, 1.72, 3.1, madera, [-.35, 0, 0]), bola(.2, 0, 1.4, 2.95, oro, 2), caja(1.5, .4, .06, 0, 1.5, -2.52, 0xffe9a0), caja(1.7, .08, .08, 0, 1.24, -2.52, oro));
    // Mástil, vela con calavera y bandera
    p.push({ g: new THREE.CylinderGeometry(.09, .12, 2.9, 10), p: [0, 2.5, -.1], c: madera }, caja(1.9, .1, .1, 0, 3.4, 0, madera), caja(1.75, .7, .1, 0, 3.0, .08, 0xf7f2e4, [-.12, 0, 0], -1), caja(1.85, .75, .1, 0, 2.35, .08, 0xf7f2e4, [.12, 0, 0], -1));
    p.push(bola(.3, 0, 2.72, .24, 0x23252f, 2), caja(.3, .18, .2, 0, 2.42, .3, 0x23252f), bola(.08, .11, 2.75, .5, 0xffffff), bola(.08, -.11, 2.75, .5, 0xffffff), caja(.75, .4, .04, .42, 3.72, -.1, 0x23252f, null, -1), caja(.2, .16, .06, .4, 3.74, -.1, 0xffffff, null, -1));
    for (const s of [1, -1]) {
      for (const z of [-.7, 0, .7]) p.push({ g: new THREE.TorusGeometry(.15, .05, 8, 16), r: [0, Math.PI / 2, 0], p: [s * .98, .87, z], c: oro }, { g: new THREE.CylinderGeometry(.14, .14, .04, 14), r: [0, 0, Math.PI / 2], p: [s * .98, .87, z], c: 0x7dd3ff }); // ventanitas redondas
      p.push(caja(.08, .1, 2.4, s * .9, 1.3, 0, oro), caja(.38, .22, .12, s * .55, .95, 2.42, luz), caja(.34, .2, .1, s * .72, .85, -2.5, rojo), { g: new THREE.CylinderGeometry(.12, .16, .3, 8), p: [s * .8, 2.15, -2.4], c: oro });
    }
    p.push({ g: new THREE.TorusGeometry(.34, .06, 8, 18), p: [0, 1.75, -1.1], c: madera }, caja(.7, .55, .4, 0, 1.35, -.75, madera), bola(.24, .32, 1.55, .7, 0x35b06a, 2), bola(.1, .32, 1.6, .94, 0xffc21a)); // timón y loro
  } else if (BAJOS.includes(tipo)) {
    const cu = tipo === 'halcon', ci = !cu && tipo !== 'flecha', b = cu ? .15 : .04;
    // Cuña baja, cabina adelantada y motor atrás
    p.push(cu ? perfil([[-2.2, .34], [2.25, .34], [2.5, .5], [2.2, .74], [1.45, .94], [.4, .9], [-.7, .98], [-1.5, 1.12], [-2.2, 1.0], [-2.36, .65]], 2.08, color, b) : perfil([[-2.2, .34], [2.35, .34], [2.62, .44], [2.45, .58], [1.05, .95], [-.9, 1.1], [-2.2, 1.06], [-2.4, .7]], 2.1, color, b));
    p.push(perfil([[-1.15, .95], [1.2, .86], [.15, 1.42], [-.5, 1.44]], 1.56, 0x151b2b, b), caja(1.36, .06, .72, 0, 1.45, -.17, ci ? negro : color, null, -1), perfil([[-2.05, 1.02], [-.42, 1.02], [-.42, 1.44]], 1.22, oscuro, .03));
    for (let i = 0; i < 4; i++) p.push(caja(1.02, .05, .16, 0, 1.4 - i * .1, -.72 - i * .34, negro, [-.27, 0, 0], -1)); // rejillas del motor
    p.push(caja(2.16, .07, .5, 0, .33, 2.36, negro, null, -1), caja(1.5, .26, .12, 0, .5, -2.36, negro), caja(2.0, .06, .06, 0, .88, -2.36, 0x14161d, null, -1));
    for (const s of [1, -1]) {
      p.push({ ...perfil([[-1.0, .55], [.55, .5], [-.55, .92], [-1.0, .95]], .06, 0x14161d, 0), p: [s * 1.05, 0, 0] }, caja(.09, .12, 2.1, s * 1.06, .36, 0, negro, null, -1)); // toma de aire y estribo
      if (cu) p.push({ g: new THREE.SphereGeometry(.17, 14, 8).scale(1, .55, 1.3), p: [s * .74, .78, 1.98], c: luz }, bola(.13, s * .78, .82, -2.33, rojo), bola(.13, s * .48, .82, -2.33, rojo));
      else p.push(caja(.44, .05, .07, s * .76, .7, 2.12, luz, [0, 0, s * -.3], -1), caja(.05, .05, .5, s * .93, .75, 1.94, luz, [.33, 0, 0], -1), caja(.5, .06, .06, s * .7, .86, -2.38, rojo, null, -1), caja(.2, .05, .06, s * .86, .76, -2.39, rojo, [0, 0, s * .8], -1), caja(.2, .05, .06, s * .58, .76, -2.39, rojo, [0, 0, s * .8], -1));
      p.push(caja(.34, .05, .12, s * .98, 1.12, .62, negro, null, -1), caja(.2, .14, .12, s * 1.14, 1.14, .6, color), { g: new THREE.CylinderGeometry(.09, .09, .16, 12), r: [Math.PI / 2, 0, 0], p: [s * (cu ? .2 : .3), .52, -2.42], c: 0xc9d0dc });
    }
    if (ci) p.push(caja(2.1, .07, .46, 0, 1.38, -2.12, negro, null, -1), caja(.08, .36, .3, .7, 1.2, -2.08, negro, null, -1), caja(.08, .36, .3, -.7, 1.2, -2.08, negro, null, -1), { ...perfil([[-.5, 1.4], [-.2, 1.46], [-1.9, 1.62], [-2.0, 1.1]], .07, color, 0) }, caja(.34, .03, 1.5, 0, .82, 1.62, negro, [.26, 0, 0], -1));
    if (tipo === 'galaxia') { // estrellas pintadas, aros de planeta y puntas de luz
      const est = [[.5, .93, 1.3, .07], [-.35, .9, 1.55, .05], [.15, .97, .95, .05], [-.6, 1.0, 1.0, .07], [.75, .98, .7, .05], [-.2, .78, 2.0, .06], [.4, .73, 2.1, .05], [.3, 1.49, -.1, .06], [-.3, 1.49, -.35, .05], [.8, 1.12, -1.2, .06], [-.8, 1.12, -1.6, .06]];
      est.forEach(([x, y, z, R], i) => p.push(bola(R, x, y, z, [0xffffff, 0xffe680, 0xff9ae6][i % 3])));
      for (const s of [1, -1]) { for (let i = 0; i < 5; i++) p.push(bola(.045 + (i % 2) * .03, s * 1.08, .6 + (i * 7 % 4) * .11, .65 - i * .32, [0xffffff, 0x7de8ff, 0xff9ae6][i % 3])); p.push(perfilEn([[-2.6, 1.1], [-1.5, 1.1], [-2.3, 1.95], [-2.75, 2.0]], .07, 0xff3fa4, s * .98), caja(.05, .06, 2.4, s * 1.1, .46, 0, 0xff3fa4, null, -1)); }
      p.push(bola(.3, 0, 1.28, -1.45, 0xffb14a, 2), { g: new THREE.TorusGeometry(.46, .045, 8, 26), r: [Math.PI / 2 - .35, 0, .2], p: [0, 1.28, -1.45], c: 0xfff0b0 });
    }
    if (tipo === 'diamante') { // cristales en el lomo y corona dorada
      const gema = (R, x, y, z, c2, alto = 1.5) => ({ g: new THREE.OctahedronGeometry(R).scale(1, alto, 1), p: [x, y, z], c: c2 });
      p.push(gema(.42, 0, 1.55, -1.5, 0xffffff, 1.3), { g: new THREE.CylinderGeometry(.5, .42, .2, 10), p: [0, 1.2, -1.5], c: 0xffc21a });
      for (const s of [1, -1]) { [[.5, 1.3, -1.15, .2], [.62, 1.25, -1.75, .22], [.95, .98, .35, .13], [.98, 1.02, -.6, .16]].forEach(([x, y, z, R], i) => p.push(gema(R, s * x, y, z, i % 2 ? 0x4fd2ff : 0xd9f8ff))); p.push(caja(.05, .07, 2.6, s * 1.1, .46, 0, 0xffc21a, null, -1), gema(.17, s * .98, 1.6, -2.12, 0x4fd2ff, 1.8)); }
      for (let i = 0; i < 5; i++) p.push(cono(.09, .28, -.4 + i * .2, 1.6, -.05, 0xffc21a, null, 5)); p.push(caja(1.0, .1, .16, 0, 1.49, -.05, 0xffc21a), gema(.15, 0, .92, 1.6, 0xffffff, .8));
    }
    if (cu) p.push(caja(.16, .03, 1.0, .22, .87, 1.72, 0xffffff, [.25, 0, 0], -1), caja(.16, .03, 1.0, -.22, .87, 1.72, 0xffffff, [.25, 0, 0], -1));
  } else if (tipo === 'carreras' || tipo === 'rayo' || tipo === 'cohete') {
    p.push(perfil([[-2.3, .35], [2.4, .32], [2.45, .5], [1.0, .86], [-2.2, .98], [-2.35, .7]], 2.1, color));
    p.push(perfil([[-1.5, .9], [1.0, .84], [.15, 1.32], [-.8, 1.36]], 1.6, vidrio));
    p.push(caja(1.4, .07, .95, 0, 1.42, -.35, color));
    p.push(caja(.5, .03, 2.0, 0, .93, -1.1, 0xffffff), caja(.35, .04, .97, 0, 1.45, -.35, 0xffffff));
    p.push(caja(2.1, .1, .5, 0, 1.5, -2.15, oscuro), caja(.1, .5, .3, .7, 1.2, -2.1, negro), caja(.1, .5, .3, -.7, 1.2, -2.1, negro));
    p.push(caja(2.16, .12, .4, 0, .3, 2.3, negro));
    p.push(caja(.4, .12, .15, .7, .62, 2.12, luz), caja(.4, .12, .15, -.7, .62, 2.12, luz));
    p.push(caja(1.7, .12, .1, 0, .78, -2.38, rojo));
    if (tipo === 'rayo') {
      p.push(caja(2.5, .1, .6, 0, 1.75, -2.15, negro), caja(.1, .5, .6, 1.22, 1.75, -2.15, color), caja(.1, .5, .6, -1.22, 1.75, -2.15, color));
      for (const s of [1, -1]) p.push(caja(.04, .16, 1.1, s * 1.06, .72, .3, 0xffffff, [.35, 0, 0]), caja(.04, .16, 1.1, s * 1.06, .62, -.55, 0xffffff, [.35, 0, 0]), caja(.25, .25, 1.6, s * 1.08, .42, 0, negro));
    }
    if (tipo === 'cohete') {
      const eje = [Math.PI / 2, 0, 0];
      p.push({ g: new THREE.CylinderGeometry(.48, .48, 2.5, 12), r: eje, p: [0, 1.95, -.9], c: 0xf4f1e8 }, { g: new THREE.CylinderGeometry(.5, .5, .3, 12), r: eje, p: [0, 1.95, -.1], c: 0x3a86ff });
      p.push(cono(.48, .95, 0, 1.95, .82, 0xee4266, eje, 12), { g: new THREE.CylinderGeometry(.4, .56, .4, 12), r: eje, p: [0, 1.95, -2.3], c: 0x3b4157 }, { g: new THREE.CylinderGeometry(.3, .3, .06, 12), r: eje, p: [0, 1.95, -2.52], c: 0xff8c42 });
      p.push(caja(.08, .8, .7, 0, 2.7, -1.8, 0xee4266), caja(.8, .08, .7, .8, 1.95, -1.8, 0xee4266), caja(.8, .08, .7, -.8, 1.95, -1.8, 0xee4266));
    }
  } else {
    const camion = tipo === 'camioneta' || tipo === 'monstruo';
    p.push(perfil([[-2.2, .42], [2.2, .42], [2.28, .8], [2.1, 1.0], [.95, 1.12], [-2.15, 1.12], [-2.28, .85]], 2, color));
    if (camion) {
      p.push(perfil([[-.55, 1.1], [1.0, 1.1], [.45, 1.85], [-.45, 1.85]], 1.75, vidrio));
      p.push(caja(1.7, .1, 1.0, 0, 1.92, 0, color));
      p.push(caja(1.6, .05, 1.35, 0, 1.17, -1.4, negro));
      p.push(caja(.12, .3, 1.5, .92, 1.3, -1.4, color), caja(.12, .3, 1.5, -.92, 1.3, -1.4, color), caja(1.9, .3, .12, 0, 1.3, -2.12, color));
    } else {
      p.push(perfil([[-1.75, 1.08], [1.05, 1.08], [.35, 1.7], [-1.25, 1.7]], 1.72, vidrio));
      p.push(caja(1.66, .1, 1.5, 0, 1.77, -.45, color));
      p.push(caja(1.8, .55, .1, 0, 1.4, -.4, color));
    }
    p.push(caja(2.12, .2, .25, 0, .48, 2.25, negro), caja(2.12, .2, .25, 0, .48, -2.25, negro));
    p.push(caja(.42, .22, .12, .7, .8, 2.3, luz), caja(.42, .22, .12, -.7, .8, 2.3, luz));
    p.push(caja(.42, .2, .12, .72, .85, -2.32, rojo), caja(.42, .2, .12, -.72, .85, -2.32, rojo));
    p.push(caja(.2, .16, .12, 1.12, 1.15, .75, oscuro), caja(.2, .16, .12, -1.12, 1.15, .75, oscuro));
    if (tipo === 'taxi') {
      p.push(caja(.8, .26, .35, 0, 1.94, -.4, 0xfffdf6));
      for (let i = 0; i < 8; i++) for (const s of [1, -1]) p.push(caja(.03, .14, .22, s * 1.01, .92 - (i % 2) * .14, -1.2 + i * .3, negro));
    }
    if (tipo === 'policia') p.push(caja(2.03, .5, 1.5, 0, .85, -.35, negro), caja(1.2, .08, .35, 0, 1.86, -.4, negro));
    if (tipo === 'monstruo') {
      p.forEach(q => { q.p = [(q.p || [0, 0, 0])[0], (q.p || [0, 0, 0])[1] + .85, (q.p || [0, 0, 0])[2]]; });
      p.push(caja(.9, .4, 3.4, 0, 1.0, 0, negro), caja(2.4, .16, .16, 0, .85, 1.4, 0xd8dce6), caja(2.4, .16, .16, 0, .85, -1.4, 0xd8dce6));
      for (let i = 0; i < 4; i++) p.push(caja(.24, .18, .14, -.6 + i * .4, 2.9, .3, luz));
    }
  }
  const H = CHASIS[tipo];
  if (H.arcos) {
    const lado = [0, 0, Math.PI / 2], R = H.r + .13, X = tipo === 'bus' || tipo === 'bomberos' ? 1.08 : 1;
    // Los superdeportivos son tan bajos que llevan guardabarros a cada lado, no un hueco de lado a lado
    if (BAJOS.includes(tipo)) { for (const z of [H.z, -H.z]) for (const s of [1, -1]) p.push({ g: new THREE.CylinderGeometry(R + .03, R + .03, .46, 24), r: lado, p: [s * .82, H.r, z], c: color }, { g: new THREE.CylinderGeometry(R - .02, R - .02, .04, 24), r: lado, p: [s * 1.05, H.r, z], c: 0x14161d }); }
    else for (const z of [H.z, -H.z]) p.push({ g: new THREE.CylinderGeometry(R, R, 2.05 * X, 22), r: lado, p: [0, H.r + .02, z], c: 0x14161d });
    if (tipo !== 'vocho') for (const z of [H.z, -H.z]) for (const s of [1, -1]) p.push({ g: new THREE.TorusGeometry(R + .01, .055, 6, 18, Math.PI), r: [0, Math.PI / 2, 0], p: [s * 1.02 * X, H.r + .02, z], c: oscuro });
    p.push(caja(1.9, .1, 1.5 + H.z * 2, 0, .36, 0, 0x14161d));
    if (H.puertas) for (const s of [1, -1]) p.push(caja(.03, .5, .03, s * 1.005, .78, .72, oscuro), caja(.03, .5, .03, s * 1.005, .78, -.55, oscuro), caja(.05, .05, .22, s * 1.02, .9, -.3, 0xe9edf5));
  }
  if (tipo === 'sedan' || tipo === 'taxi' || tipo === 'policia' || tipo === 'camioneta') {
    p.push(caja(.9, .2, .06, 0, .78, 2.34, 0x14161d), caja(.86, .03, .08, 0, .82, 2.35, 0xe9edf5), caja(.86, .03, .08, 0, .74, 2.35, 0xe9edf5));
    p.push(caja(.55, .18, .04, 0, .62, -2.39, 0xfffdf6), caja(.55, .18, .04, 0, .5, 2.4, 0xfffdf6));
  }
  return cacheCuerpo[k] = compartida(juntar(p));
}

// Dibujos para los costados, de adelante (izquierda) hacia atrás
const cacheDibujo = {}, FILAS = { flores: ['🌸', '🌼'], corazones: ['❤️', '💛'], huellas: ['🐾'], caritas: ['😎', '😄'], notas: ['🎵', '🎶'], dinos: ['🦖', '🦕'], planetas: ['🪐', '⭐'], coronas: ['👑', '💎'], genio: ['🧠', '💡'], gemas: ['💎', '💠'], leyenda: ['🏆', '⭐'], sabio: ['🎓', '📚'], racha: ['🔥', '⚡'], remolinos: ['🌀'], figuras: ['🔺', '🔷', '🟡'], selva: ['🦁', '🐯', '🐵'], mar: ['🐙', '🐠', '🐬'], tiburones: ['🦈'], balones: ['⚽', '🏀'], frutas: ['🍓', '🍌', '🍉'], dulces: ['🍩', '🍦', '🍭'], mariposas: ['🦋'], espacio: ['🚀', '👽', '🛸'] }; // dibujos repetidos a lo largo
function matDibujo(id) {
  return cacheDibujo[id] = cacheDibujo[id] || new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, map: G.tex(512, 72, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    if (FILAS[id]) { x.font = '50px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 7; i++) x.fillText(FILAS[id][i % FILAS[id].length], 38 + i * 73, 38); }
    if (id === 'arco') ['#ff4d6d', '#ff9a3d', '#ffd83d', '#3ddc84', '#3aa0ff', '#a66bff'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, 6 + i * 10, w, 10); });
    if (id === 'llamas' || id === 'hielo') (id === 'hielo' ? [['#dff8ff', 1], ['#4fc3ff', .74], ['#2450d8', .46]] : [['#ffd23f', 1], ['#ff7a1a', .74], ['#ff2e3f', .46]]).forEach(([c, k]) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); x.lineTo(0, h * (1 - k) * .6); for (let i = 0; i < 5; i++) { const a = i * 88 * k, y = h * (.15 + i * .12); x.quadraticCurveTo(a + 60 * k, y - 8, a + 150 * k, y + 6 + i * 3); x.quadraticCurveTo(a + 80 * k, y + 14, a + 88 * k, y + 22); } x.lineTo(300 * k, h); x.fill(); });
    if (id === 'rayas') { x.fillStyle = '#fff'; x.fillRect(0, 14, w, 14); x.fillStyle = '#22304f'; x.fillRect(0, 36, w, 9); }
    if (id === 'rayo') { x.fillStyle = '#ffe14a'; x.strokeStyle = '#22304f'; x.lineWidth = 5; x.beginPath(); [[30, 34], [210, 6], [190, 28], [340, 10], [318, 32], [490, 30], [300, 66], [322, 44], [170, 66], [192, 44]].forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); x.fill(); x.stroke(); }
    if (id === 'estrellas') for (let i = 0; i < 9; i++) { const R = i % 2 ? 13 : 24, a = 35 + i * 55, b = i % 2 ? 50 : 32; x.fillStyle = ['#fff', '#ffd23f'][i % 2]; x.beginPath(); for (let q = 0; q < 10; q++) { const rr = q % 2 ? R * .45 : R; x.lineTo(a + Math.sin(q * .628) * rr, b - Math.cos(q * .628) * rr); } x.fill(); }
    if (id === 'puntos') for (let i = 0; i < 24; i++) { x.fillStyle = ['#fff', '#ffd23f', '#ff70a6'][i % 3]; x.beginPath(); x.arc(14 + i * 21, i % 2 ? 50 : 22, i % 3 ? 10 : 14, 0, 7); x.fill(); }
    if (id === 'zigzag') ['#ffd23f', '#fff', '#3aa0ff'].forEach((c, k) => { x.strokeStyle = c; x.lineWidth = 9; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i < 18; i++) x.lineTo(i * 31, (i % 2 ? 14 : 40) + k * 12); x.stroke(); });
    if (id === 'tigre') for (let i = 0; i < 13; i++) { const a = 12 + i * 40, s = i % 2; x.fillStyle = '#17181f'; x.beginPath(); x.moveTo(a, s ? h : 0); x.quadraticCurveTo(a + 18, h * .5, a + (s ? 24 : 4), s ? 8 : h - 8); x.quadraticCurveTo(a + 30, h * .5, a + 20, s ? h : 0); x.fill(); }
    if (id === 'cuadros') for (let i = 0; i < 32; i++) for (let j = 0; j < 3; j++) { x.fillStyle = (i + j) % 2 ? '#fff' : '#17181f'; x.fillRect(i * 16, 12 + j * 16, 16, 16); }
    if (id === 'ocho') { x.fillStyle = '#fff'; x.beginPath(); x.arc(256, 36, 34, 0, 7); x.fill(); x.fillStyle = '#17181f'; x.font = 'bold 54px "Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('8', 256, 39); }
  }) });
}
const texNeon = G.tex(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 6, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.55, '#999'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, w, w); });

// asp: pintura y adornos comprados en el taller
function crearCarro(tipo, color, asp) {
  if (!asp && COLOR_FIJO[tipo]) color = COLOR_FIJO[tipo];
  const H = CHASIS[tipo], g = new THREE.Group(), cuerpo = new THREE.Group(), m = new THREE.Mesh(geoCuerpo(tipo, color), matCarro);
  m.castShadow = true; cuerpo.add(m); g.add(cuerpo);
  const ruedas = [], largo = H.z * 2 + (H.dos ? .9 : 2.4);
  if (!H.sinRuedas) for (const [sx, sz] of H.dos ? [[0, 1], [0, -1]] : [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const eje = new THREE.Group(), w = new THREE.Mesh(geoRueda(H.r, H.a, (asp && asp.rines) || undefined), matMate);
    eje.position.set(sx * H.x, H.r, sz * H.z); eje.add(w); (H.dos ? cuerpo : g).add(eje); w.castShadow = !H.arcos;
    ruedas.push({ eje, w, del: sz > 0 });
  }
  const sombra = new THREE.Mesh(geoMancha, matMancha); sombra.scale.set(H.dos ? 1.1 : H.sinRuedas || tipo === 'monstruo' ? 4.4 : 3, 1, H.sinRuedas && !H.dos ? 4.4 : largo + .4); sombra.position.y = .05; g.add(sombra);
  let sirena = null;
  if (tipo === 'policia' || tipo === 'bomberos' || tipo === 'ambulancia') {
    const f = new THREE.BoxGeometry(.5, .2, .3), [y, z] = { policia: [1.99, -.4], bomberos: [2.42, 2.0], ambulancia: [2.36, 1] }[tipo];
    sirena = [0xff2e3f, tipo === 'policia' ? 0x2f6bff : 0xffb01f].map((c, i) => { const l = new THREE.Mesh(f, new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); l.position.set(i ? .33 : -.33, y, z); cuerpo.add(l); return l; });
  }
  if (asp) {
    if (asp.techo && TECHOS[asp.techo] && conTecho(tipo)) cuerpo.add(crearTecho(asp.techo, tipo, color));
    if (asp.dibujo && H.lado) for (const s of [1, -1]) { const q = new THREE.PlaneGeometry(largo - 1.1, .52); q.rotateY(s * Math.PI / 2); if (s < 0) { const u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); } const d = new THREE.Mesh(q, matDibujo(asp.dibujo)); d.position.set(s * H.lado[0], H.lado[1], 0); cuerpo.add(d); }
    if (asp.aleron && H.cola) { // alerones
      const [y, z] = H.cola, osc = new THREE.Color(color).multiplyScalar(.6).getHex(), A = { chico: [caja(1.9, .09, .42, 0, y + .32, z, osc, null, .04), caja(.09, .32, .2, .6, y + .15, z, 0x2b2e3a), caja(.09, .32, .2, -.6, y + .15, z, 0x2b2e3a)],
        grande: [caja(2.4, .1, .6, 0, y + .85, z, osc, null, .045), caja(2.2, .08, .4, 0, y + .5, z + .1, 0x2b2e3a), caja(.1, .9, .3, .75, y + .42, z, 0x2b2e3a), caja(.1, .9, .3, -.75, y + .42, z, 0x2b2e3a), caja(.08, .5, .8, 1.2, y + .8, z, osc), caja(.08, .5, .8, -1.2, y + .8, z, osc)],
        aletas: [1, -1].map(s => { const q = perfil([[z + 1.0, y - .1], [z - .1, y - .1], [z - .5, y + .8], [z - .15, y + .75]], .16, osc, .04); return { ...q, p: [s * .82, 0, 0] }; }),
        doble: [.5, 1.05].flatMap((a, i) => [caja(2.3 - i * .2, .09, .5, 0, y + a, z - i * .1, i ? color : osc, null, .04)]).concat([-.75, .75].map(s => caja(.1, 1.1, .3, s, y + .5, z, 0x2b2e3a))),
        alas: [1, -1].flatMap(s => [caja(1.7, .1, .9, s * 1.7, y - .1, z + 1.6, osc, [0, s * .25, s * .08], .04), caja(.1, .5, .8, s * 2.5, y + .15, z + 1.4, 0xffffff, null, .04)]).concat(caja(.1, .9, .8, 0, y + .4, z, osc, [-.3, 0, 0], .04)),
        motores: [1, -1].flatMap(s => [{ g: new THREE.CylinderGeometry(.26, .3, 1.3, 14), r: [Math.PI / 2, 0, 0], p: [s * .62, y + .28, z], c: 0xd5dbe6 }, { g: new THREE.ConeGeometry(.26, .4, 14), r: [Math.PI / 2, 0, 0], p: [s * .62, y + .28, z + .84], c: 0xee4266 }, { g: new THREE.ConeGeometry(.2, .7, 10), r: [-Math.PI / 2, 0, 0], p: [s * .62, y + .28, z - .98], c: 0xff9a2e }]) }[asp.aleron];
      const a = new THREE.Mesh(juntar(A), matCarro); a.castShadow = true; cuerpo.add(a);
    }
    if (asp.neon) { const q = new THREE.Mesh(geoMancha, new THREE.MeshBasicMaterial({ map: texNeon, color: asp.neon, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); q.scale.set(H.dos ? 2.6 : 4.6, 1, largo + 1.8); q.position.y = .07; g.add(q); }
  }
  g.scale.setScalar(1.12);
  g.userData = { cuerpo, ruedas, sirena, sombra, radioRueda: H.r, flota: !!H.sinRuedas && !H.barco && !H.fijas, pedal: !!H.pedal, parado: !!H.parado, barco: !!H.barco, dos: !!(H.dos || H.abierto), abierto: !!H.abierto }; // dos: se ve quién maneja
  return g;
}

// Sienta a una persona en una bici o moto (puesto 1 = pasajero, atrás)
function sentar(g, tipo, p, puesto = 0) {
  const u = p.userData; u.sombra.visible = false; p.scale.setScalar(.86); if (CHASIS[tipo].parado) { p.position.set(0, CHASIS[tipo].asiento, 0); p.rotation.set(0, 1.2, 0); posePatinar(p, 0, 0, 0); g.userData.cuerpo.add(p); g.userData.piloto = p; return p; } const k = 1 + (u.alto - 1) * .5; u.talla.scale.setScalar(k); p.position.set(0, CHASIS[tipo].asiento + .12 + (.78 - u.cad * k) * .86, puesto ? -.72 : -.28); p.rotation.set(tipo === 'moto' ? .3 : .06, 0, 0);
  u.pi.rotation.set(-1.05, 0, .16); u.pd.rotation.set(-1.05, 0, -.16); u.bi.rotation.set(-1.25, 0, 0); u.bd.rotation.set(-1.25, 0, 0); g.userData.cuerpo.add(p); if (!puesto) g.userData.piloto = p; return p;
}
// crearPersona está en cuerpo.js

// Deja a alguien derecho: quita lo que un baile, un gesto o una prueba le haya torcido. Va antes de animarPersona
function enderezar(g) { const u = g.userData; g.rotation.x = g.rotation.z = 0; g.scale.setScalar(1); if (u.talla) u.talla.position.y = 0; for (const k of ['bi', 'bd', 'pi', 'pd']) if (u[k]) u[k].rotation.y = u[k].rotation.z = 0; }
function animarPersona(g, vel, dt, aire) {
  const u = g.userData, c = u.cuerpo; if (u.t === undefined) { u.t = Math.random() * 9; u.cae = 0; u.lleva = 0; }
  u.fase += vel * dt * 1.9; u.t += dt; if (u.aire && !aire) u.cae = 1; u.aire = aire; u.cae = Math.max(0, u.cae - dt * 5); u.lleva += ((aire ? .4 : Math.min(1, vel / 9)) - u.lleva) * Math.min(1, dt * 9);
  const amp = aire ? 0.9 : Math.min(1, vel / 5) * 0.95, s = aire ? 1 : Math.sin(u.fase);
  u.pi.rotation.x = s * amp; u.pd.rotation.x = -s * amp;
  const alas = aire ? Math.sin(u.t * 16) * .22 : 0; u.bi.rotation.x = aire ? -2.6 + alas : -s * amp; u.bd.rotation.x = aire ? -2.6 - alas : s * amp;
  // El cuerpo respira quieto, rebota y se inclina al correr, y se agacha al caer
  const baja = Math.sin(u.cae * Math.PI) * .17, bota = aire ? 0 : Math.abs(Math.cos(u.fase)) * amp * .07 + (vel < .3 ? Math.sin(u.t * 2.2) * .012 : 0), dy = bota - baja;
  if (c) { c.position.y = dy; c.position.z = u.lleva * -.12; c.rotation.x = u.lleva * .15 + baja * .8; c.rotation.y = aire ? 0 : Math.sin(u.fase) * amp * -.09; c.rotation.z = aire ? 0 : Math.sin(u.fase) * amp * .03; }
  u.bi.position.y = u.bd.position.y = u.hom + dy; u.pi.scale.y = u.pd.scale.y = 1 - baja * 1.1; u.pi.position.y = u.pd.position.y = u.cad - baja * .85; if (u.parpados) u.parpados.visible = u.t % 3.9 < .13;
  u.sombra.visible = !aire;
}

// Cartel flotante con un emoji.
function cartel(texto, tam) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'); x.font = '96px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(texto, 64, 70);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: Object.assign(new THREE.CanvasTexture(c), { encoding: THREE.sRGBEncoding }), toneMapped: false, fog: false }));
  s.scale.setScalar(tam); return s;
}

// Avión del aeropuerto; mira hacia +z
function crearAvion(color) {
  const t = [{ g: new THREE.CylinderGeometry(1.5, 1.5, 10, 20), r: [Math.PI / 2, 0, 0], p: [0, 0, 0], c: 0xffffff }, { g: new THREE.SphereGeometry(1.5, 20, 12).scale(1, 1, 1.5), p: [0, 0, 5], c: 0xffffff }, { g: new THREE.CylinderGeometry(.45, 1.5, 4, 20), r: [-Math.PI / 2, 0, 0], p: [0, .3, -7], c: color },
    caja(17, .24, 2.6, 0, -.5, .4, 0xe4e9f2), caja(1.4, .28, 2.7, 7.9, -.48, .4, color), caja(1.4, .28, 2.7, -7.9, -.48, .4, color), caja(6, .2, 1.5, 0, .6, -8, 0xe4e9f2), { ...perfil([[-9.2, .5], [-6.4, .8], [-8.2, 4], [-9.5, 4]], .3, color, 0) }, caja(2.2, .75, .5, 0, .72, 6, 0x24406b), caja(3.06, .22, 9.6, 0, -.15, 0, color)];
  for (const s of [1, -1]) { for (let k = 0; k < 8; k++) t.push(caja(.12, .5, .5, s * 1.45, .48, 3.9 - k * 1.05, 0x3d6ea8)); t.push({ g: new THREE.CylinderGeometry(.62, .52, 2.2, 14), r: [Math.PI / 2, 0, 0], p: [s * 4, -1.05, .8], c: 0xc4ccd9 }, { g: new THREE.CylinderGeometry(.46, .46, .1, 14), r: [Math.PI / 2, 0, 0], p: [s * 4, -1.05, 1.92], c: 0x2b2e3a }, { g: new THREE.CylinderGeometry(.42, .42, .3, 12), r: [0, 0, Math.PI / 2], p: [s * 1, -1.95, -1], c: 0x2b2e3a }); }
  t.push({ g: new THREE.CylinderGeometry(.36, .36, .3, 12), r: [0, 0, Math.PI / 2], p: [0, -2, 4.2], c: 0x2b2e3a }, caja(.14, .7, .14, 0, -1.7, 4.2, 0x8b93a5), caja(.14, .7, .14, 1, -1.6, -1, 0x8b93a5), caja(.14, .7, .14, -1, -1.6, -1, 0x8b93a5));
  const m = new THREE.Mesh(juntar(t), matCarro); m.castShadow = true; return m;
}
