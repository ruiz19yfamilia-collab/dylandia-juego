'use strict';
// Ruedalandia (mapa m_ruedas): solo bicis y patinetas. Hay una tienda y el aeropuerto; todo lo demás son pistas y rampas.
// Para agregar algo: una fila en RAMPAS (rampas rectas), RIELES (barandas para deslizarse), ONDAS (lomitas en fila) o TRUCOS. Los vehículos están en bicis.js.
// Se salta con el botón SALTAR. En el aire: palanca a un lado = giro completo; FRENO = voltereta. En el tubo y la piscina uno sale volando y vuelve a caer adentro.
const Ruedas = (() => {
  const ID = 'm_ruedas', B = 150, X90 = Math.PI / 2, AR = [0xff4d6d, 0xff9a3d, 0xffd83d, 0x3ddc84, 0x3aa0ff, 0xa66bff], ALTO = 4.6, SALTO = 7.6, G2 = 20;
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), difAng = (a, b) => { const d = a - b; return Math.atan2(Math.sin(d), Math.cos(d)); }; // aquí también: las revisiones usan estas alturas sin cargar el resto del juego
  const css = c => '#' + c.toString(16).padStart(6, '0'), pared = (d, L) => d < 0 ? 0 : d < L ? ALTO * (d / L) ** 2 : d < L + 3 ? ALTO : ALTO * Math.max(0, 1 - (d - L - 3) / 7), borde = (v, a, b, m) => { const k = lim(Math.min(v - a, b - v) / m, 0, 1); return k * k * (3 - 2 * k); };
  // Medio tubo: plano 7, pared 9, borde a 16 · Piscina: plano 12, pared 10, borde a 22, con una entrada hacia la plaza
  const TUBO = { x: -95, z0: -24, z1: 74, llano: 7, L: 9 }, PISCINA = { x: 92, z: 28, llano: 12, L: 10, boca: Math.PI, abre: .3 }, LOMA = { x: -58, z: -64, R: 29, H: 8 };
  const abierta = (x, z) => { const q = PISCINA, d = Math.abs(difAng(Math.atan2(z - q.z, x - q.x), q.boca)); return lim((d - q.abre) / .3, 0, 1); };
  const ONDAS = [ // fila de lomitas: centro, a lo largo de z (0) o de x (1), largo, ancho, alto y cuántas
    { x: 62, z: -62, eje: 1, l: 96, w: 14, h: 1.8, n: 6 }, { x: 134, z: 2, eje: 0, l: 48, w: 12, h: 1, n: 3 }, { x: 10, z: -134, eje: 1, l: 48, w: 12, h: 1, n: 3 }, { x: -134, z: -8, eje: 0, l: 48, w: 12, h: 1, n: 3 }
  ];
  const CONOS = [[62, -87, 11, 3, 0], [-15, -87, 10, 2.6, 4], [44, -32, 12, 3.2, 1], [-46, -22, 10, 2.6, 3], [102, -88, 10, 2.8, 5]]; // volcancitos: x, z, radio, alto, color
  const RELIEVES = [
    ...CONOS.map(([x, z, R, A, c]) => ({ id: 'cono', c, x0: x - R, x1: x + R, z0: z - R, z1: z + R, h: (a, b) => { const k = lim((R - Math.hypot(a - x, b - z)) / (R - 2.5), 0, 1); return A * k * (.6 + .4 * k); } })),
    { id: 'tubo', x0: TUBO.x - 27, x1: TUBO.x + 27, z0: TUBO.z0, z1: TUBO.z1, h: (x, z) => pared(Math.abs(x - TUBO.x) - TUBO.llano, TUBO.L) * borde(z, TUBO.z0, TUBO.z1, 13) },
    { id: 'piscina', x0: PISCINA.x - 33, x1: PISCINA.x + 33, z0: PISCINA.z - 33, z1: PISCINA.z + 33, h: (x, z) => pared(Math.hypot(x - PISCINA.x, z - PISCINA.z) - PISCINA.llano, PISCINA.L) * abierta(x, z) },
    { id: 'loma', x0: LOMA.x - LOMA.R, x1: LOMA.x + LOMA.R, z0: LOMA.z - LOMA.R, z1: LOMA.z + LOMA.R, h: (x, z) => { const d = Math.hypot(x - LOMA.x, z - LOMA.z) / LOMA.R; return d >= 1 ? 0 : Math.min(6.4, LOMA.H * Math.cos(d * X90) ** 2); } },
    ...ONDAS.map(q => { const a = q.eje ? q.l : q.w, b = q.eje ? q.w : q.l; return { id: 'ondas', q, x0: q.x - a / 2, x1: q.x + a / 2, z0: q.z - b / 2, z1: q.z + b / 2, h: (x, z) => { const u = q.eje ? x - q.x : z - q.z, w = q.eje ? z - q.z : x - q.x; return q.h / 2 * (1 - Math.cos((u / q.l + .5) * q.n * 6.2832)) * borde(w, -q.w / 2, q.w / 2, 2.5); } }; })
  ];
  const POR = Object.fromEntries(RELIEVES.map(q => [q.id, q]));
  const PIR = { x: 0, z: 30, D: 5, L: 10, A: 2.8 };
  // Rampas: dónde empiezan, hacia dónde van, largo, alto, ancho y color
  const RAMPAS = [
    { id: 'mega', x: -92, z: -108, dx: 1, dz: 0, L: 22, H: 9, W: 10, vel: 27, aros: 5 },
    { x: 58, z: -108, dx: 1, dz: 0, L: 9, H: 2.2, W: 9, c: 4 }, { x: -24, z: 4, dx: 0, dz: 1, L: 6, H: 1.6, W: 5, c: 1 }, { x: 24, z: 56, dx: 0, dz: -1, L: 6, H: 1.6, W: 5, c: 3 }, { x: 134, z: -56, dx: 0, dz: -1, L: 8, H: 1.8, W: 12.4, c: 2 }, { x: -134, z: -70, dx: 0, dz: 1, L: 8, H: 1.8, W: 12.4, c: 5 }, { x: -60, z: -134, dx: -1, dz: 0, L: 8, H: 1.8, W: 12.4, c: 0 }
  ];
  // Barandas: centro, a lo largo de z (0) o de x (1), largo y altura. Cada punta tiene su rampita
  const RIELES = [{ x: 0, z: -30, eje: 1, l: 44, y: 1.1, c: 0xffd83d, nombre: 'Baranda gigante' }, { x: -15, z: 60, eje: 1, l: 14, y: .95, c: 0xff4d6d }, { x: 15, z: 1, eje: 1, l: 14, y: .95, c: 0x3aa0ff }, { x: -30, z: 32, eje: 0, l: 16, y: .95, c: 0x3ddc84 }, { x: 30, z: 28, eje: 0, l: 16, y: .95, c: 0xa66bff }, { x: 20, z: -108, eje: 1, l: 22, y: 1.1, c: 0xff9a3d }].map(q => ({ ...q, dx: q.eje, dz: 1 - q.eje }));
  const PRESTADAS = [['patineta', 4, 0xee4266], ['bici', 10, 0x3a86ff], ['bmx', 16, 0x2fbf71], ['patineta', 22, 0x9b5de5], ['tandem', 28, 0xff8c42]];
  const RUTA = { nombre: 'Gran vuelta', ico: '🚴', de: 'rueda', ritmo: [21, 15, 11], arranca: [36, 92], p: [[82, 92], [124, 82], [134, 48], [134, 2], [134, -48], [125, -124], [80, -134], [10, -134], [-46, -134], [-124, -125], [-134, -78], [-134, -8], [-134, 46], [-124, 82], [-74, 92], [-4, 92]] };
  // id: [dibujo, nombre, puntos, cómo se hace]
  const TRUCOS = {
    salto: ['⬆️', 'Salto', 15, 'Toca SALTAR'], giro: ['🌀', 'Giro completo', 100, 'En el aire, palanca a un lado'], voltereta: ['🤸', 'Voltereta', 150, 'En el aire, mantén el FRENO'], riel: ['🛤️', 'Baranda', 80, 'Cae sobre una baranda y deslízate'], gigante: ['✨', 'Baranda gigante', 200, 'Recorre toda la baranda amarilla'],
    tubo: ['🛹', 'Vuelo del tubo', 90, 'Sube rápido por la pared del Medio Tubo'], piscina: ['🏊', 'Vuelo de la piscina', 90, 'Sube rápido por la pared de la Piscina'], volcan: ['🌋', 'Salto del volcancito', 60, 'Sube a un volcancito y sal volando'], loma: ['⛰️', 'Salto de la loma', 80, 'Pasa volando por la cima'], caja: ['🔺', 'Salto de la pirámide', 80, 'Sube a la pirámide y sal volando'],
    mega: ['🚀', 'Mega Rampa', 200, 'Toma la flecha turbo y vuela'], aro: ['⭕', 'Aro', 40, 'Pasa por un aro volando'], todos: ['🎯', 'Todos los aros', 250, 'Pasa por los 5 aros de la Mega Rampa']
  };
  const METAS = [[1500, '🥉'], [4000, '🥈'], [8000, '🥇']], DURA = 90;
  const $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v), aqui = () => Ciudad.id === ID, sirve = t => RUEDITAS.includes(t);
  let J, aros = [], V = null, riel = null, combo = null, total = 0, reto = 0, pagos = [], suelo = 0, ultimoS = -1, dicho = 0, conRuta = false;
  const datos = () => { const m = J.guardado.mapas = J.guardado.mapas || {}; m.ruedas = m.ruedas || {}; m.ruedas.record = m.ruedas.record || 0; m.ruedas.hechos = m.ruedas.hechos || []; return m.ruedas; };

  // ---------- El piso pintado: sirve para el suelo y para el mapa ----------
  function dibujar(x, q, e, verdes = []) { // q pasa de metros a puntos; e son los puntos por metro
    const caj = (a, b, w, l, c) => { x.fillStyle = c; x.fillRect(q(a - w / 2), q(b - l / 2), w * e, l * e); }, circ = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(q(a), q(b), r * e, 0, 7); x.fill(); };
    const via = (w, c, raya) => { x.strokeStyle = c; x.lineWidth = w * e; x.setLineDash(raya ? [3 * e, 3 * e] : []); x.lineJoin = 'round'; x.beginPath(); const R = 134, K = 26, N = 92; x.moveTo(q(0), q(N)); for (const [a, b, m, n] of [[R, N, R, 0], [R, -R, 0, -R], [-R, -R, -R, 0], [-R, N, 0, N]]) x.arcTo(q(a), q(b), q(m), q(n), K * e); x.closePath(); x.stroke(); x.setLineDash([]); };
    caj(0, 0, B * 2 + 40, B * 2 + 40, '#5fbf4a'); x.fillStyle = '#56b342'; for (let k = -8; k <= 8; k++) x.fillRect(q(k * 20), q(-B - 20), 10 * e, (B * 2 + 40) * e);
    caj(0, -21, 262, 220, '#8d9ad2'); // todo lo de adentro es piso liso, con dibujos grandes
    x.save(); x.beginPath(); x.rect(q(-131), q(-131), 262 * e, 220 * e); x.clip(); for (const [a, b, r, c] of [[-131, 95, 60, 0], [131, -20, 46, 4], [-20, -70, 52, 5], [131, -131, 55, 1], [-131, -80, 48, 3], [40, -8, 40, 2]]) for (let k = 5; k >= 0; k--) circ(a, b, r * (.45 + k * .11), k % 2 ? '#8d9ad2' : css(AR[(c + k) % 6]) + '88'); x.restore();
    for (const o of verdes) circ(o.x, o.z, 3.6, '#ffffff'); for (const o of verdes) circ(o.x, o.z, 3.2, '#5fbf4a');
    // Caminos entre zonas
    for (const [a, b, w, l] of [[0, 84, 14, 34], [-52, 30, 40, 12], [50, 30, 40, 12], [0, -30, 62, 16], [0, -18, 14, 40], [0, -70, 14, 90], [-20, -64, 40, 12], [62, -62, 104, 18], [116, -62, 30, 12], [-20, -108, 230, 14], [60, -108, 130, 14], [-95, 80, 16, 26], [-95, -30, 14, 40]]) caj(a, b, w, l, '#c9d0ec');
    via(14, '#ffffff'); via(12.4, '#ff8f5a'); via(.5, '#ffe9c2', true);
    // Plaza de trucos: bloques de colores
    caj(0, 30, 80, 78, '#ffffff'); caj(0, 30, 78.6, 76.6, '#c3caea'); for (const [a, b, w, l, c] of [[-20, 48, 38, 38, '#ffd0de'], [20, 12, 38, 38, '#bfeadf'], [-20, 12, 38, 38, '#d8ccff'], [20, 48, 38, 38, '#ffe6ac']]) caj(a, b, w, l, c); circ(0, 30, 21, '#ffffff'); circ(0, 30, 20, '#8f9be0');
    caj(TUBO.x, 25, 54, 98, '#5b6bd0'); circ(PISCINA.x, PISCINA.z, 33, '#2f9fe0'); circ(PISCINA.x, PISCINA.z, 12, '#bff0ff'); circ(LOMA.x, LOMA.z, LOMA.R, '#e0a868');
    for (let k = 0; k < 6; k++) caj(-30 + k * 5, -108, 5, 11, css(AR[k])); // donde cae la Mega Rampa
    for (let i = 0; i < 2; i++) for (let j = 0; j < 8; j++) caj(37 + i * 1.5, 86.9 + j * 1.5, 1.5, 1.5, (i + j) % 2 ? '#22304f' : '#ffffff'); // salida
    caj(2, 118, 48, 26, '#8b93b5'); caj(16, 101, 38, 7, '#ffd23f'); caj(16, 101, 37, 6, '#4a5163'); caj(-50, 108, 36, 12, '#ffd23f'); caj(-50, 108, 35, 11, '#4a5163');
  }

  // ---------- Construir ----------
  function crear(H, { local }) {
    const { g, malla, copias, cil, rnd } = H, T = B * 2 + 20; aros = []; limpiar();
    // Árboles: solo donde no estorban
    const libre = (x, z) => { const m = Math.max(Math.abs(x), Math.abs(z)); return !(m > 122 && m < 145) && !(z > 80 && z < 128 && Math.abs(x) < 72) && !(z > 80 && z < 101) && !(Math.abs(x) < 58 && z > -44 && z < 82) && !RELIEVES.some(q => x > q.x0 - 4 && x < q.x1 + 4 && z > q.z0 - 6 && z < q.z1 + 6) && !RIELES.some(q => Math.abs(q.x - x) < q.dx * (q.l / 2 + 12) + 4 && Math.abs(q.z - z) < q.dz * (q.l / 2 + 12) + 4) && !(Math.abs(z + 108) < 11) && !(Math.abs(x) < 12 && z < 0) && !(Math.abs(z + 62) < 13) && !(Math.abs(z - 30) < 9 && Math.abs(x) < 70) && !(z > 112 && Math.abs(x) < 82); };
    const l = []; for (let k = 0; k < 2600 && l.length < 60; k++) { const x = (rnd() - .5) * 296, z = (rnd() - .5) * 296, s = .8 + rnd() * .6; if (!libre(x, z) || l.some(o => Math.hypot(o.x - x, o.z - z) < 8)) continue; l.push({ x, z, s, r: rnd() * 6, c: 0xffffff }); Ciudad.arboles.push({ x, z, r: .5 * s }); }
    { const mar = G.mar(B + 22); mar.position.y = -1.2; g.add(mar); const t = G.tex(2048, 2048, (x, w) => dibujar(x, v => (v + T / 2) / T * w, w / T, l)); t.anisotropy = 8; const isla = new THREE.Mesh(new THREE.BoxGeometry(T + 4, 2, T + 4), new THREE.MeshLambertMaterial({ color: 0xffe3a3 })); isla.position.y = -1.06; g.add(isla); const p = new THREE.Mesh(new THREE.PlaneGeometry(T, T).rotateX(-X90), new THREE.MeshLambertMaterial({ map: t })); p.position.y = -.03; p.receiveShadow = true; g.add(p); }
    // Paredes curvas, loma y lomitas
    const tinte = { cono: (x, z, h, q, r) => h > 2.3 ? 0xffffff : AR[(r.c + Math.floor(h * 1.6)) % 6], tubo: (x, z, h) => h < .15 ? 0x7f8cf0 : h > ALTO - .12 ? 0xffd83d : [0x4f63d8, 0x6f7ff0, 0xff70a6, 0xff9a3d][Math.min(3, Math.floor(h / 1.2))], piscina: (x, z, h) => h > ALTO - .12 ? 0xffffff : [0x9fe6ff, 0x5cc8f5, 0x2f9fe0, 0x1f7ed0][Math.min(3, Math.floor(h / 1.2))], loma: (x, z, h) => h > 6.3 ? 0xffe6b8 : [0xd9a066, 0xc98c50, 0xe0ac70, 0xb97c44][Math.floor(h * 1.3) % 4], ondas: (x, z, h, q) => h < .12 ? 0xff8f5a : AR[Math.floor(h / q.h * 2.9) + (q.n > 3 ? 3 : 0)] };
    for (const q of RELIEVES) {
      Ciudad.relieves.push(q); const w = q.x1 - q.x0, l = q.z1 - q.z0, paso = q.id === 'loma' ? 2 : 1, geo = new THREE.PlaneGeometry(w, l, Math.round(w / paso), Math.round(l / paso)).rotateX(-X90).translate((q.x0 + q.x1) / 2, 0, (q.z0 + q.z1) / 2), P = geo.attributes.position, C = [], I = [], c = new THREE.Color();
      for (let i = 0; i < P.count; i++) { const h = q.h(P.getX(i), P.getZ(i)); P.setY(i, h); c.set(tinte[q.id](P.getX(i), P.getZ(i), h, q.q, q)); C.push(c.r, c.g, c.b); } const ix = geo.index.array; for (let i = 0; i < ix.length; i += 3) if (Math.max(P.getY(ix[i]), P.getY(ix[i + 1]), P.getY(ix[i + 2])) > .02) I.push(ix[i], ix[i + 1], ix[i + 2]);
      geo.setIndex(I); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, matMate); m.position.y = .01; m.receiveShadow = true; g.add(m);
    }
    // Tubo metálico en los bordes: se ve por dónde se sale volando
    const filo = pts => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; if (a && b) filos.push(barra(a, b, .13, 0xffffff)); } }, barra = (a, b, r, c) => { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length(), q = new THREE.CylinderGeometry(r, r, L, 8); q.translate(0, L / 2, 0); q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize())); q.translate(...a); return { g: q, c }; }, filos = [];
    for (const s of [-1, 1]) filo([...Array(26)].map((_, i) => { const z = TUBO.z0 + 11 + i * 3.04, x = TUBO.x + s * (TUBO.llano + TUBO.L); return [x, POR.tubo.h(x, z) + .06, z]; })); filo([...Array(49)].map((_, i) => { const a = i / 48 * 6.2832, x = PISCINA.x + Math.cos(a) * 22, z = PISCINA.z + Math.sin(a) * 22, h = POR.piscina.h(x, z); return h > 3.4 ? [x, h + .06, z] : null; })); malla(filos);
    // Rampas rectas
    for (const q of RAMPAS) {
      const { L, H, W } = q, a = Math.atan2(q.dx, q.dz), pend = Math.atan(H / L), x = q.x + q.dx * L / 2, z = q.z + q.dz * L / 2, c = AR[q.c ?? 0], p = q.id ? AR.map((c, k) => perfilEn([[-L / 2, 0], [L / 2, 0], [L / 2, H]], W / 6, c, (k - 2.5) * W / 6)) : [perfilEn([[-L / 2, 0], [L / 2, 0], [L / 2, H]], W, c, 0)];
      for (const s of [-1, 1]) p.push(caja(.35, .3, Math.hypot(L, H), s * W / 2, H / 2 + .12, 0, 0xffffff, [-pend, 0, 0], -1)); for (let k = 1; k < L / 3; k++) for (const s of [-1, 1]) p.push(caja(1.7, .06, .45, s * .62, k * 3 * H / L + .06, -L / 2 + k * 3, 0xffffff, [-pend, s * .55, 0], -1)); malla(p, x, .02, z, a); Ciudad.rampas.push({ x, z, dx: q.dx, dz: q.dz, largo: L, ancho: W, alto: H - .2 });
    }
    { // Mega Rampa: flecha turbo y aros en el camino exacto del vuelo
      const q = RAMPAS[0], a = X90, vx = 25, vy = 9.7, tt = (vy + Math.sqrt(vy * vy + 2 * G2 * q.H)) / G2, p = [caja(8, .08, 9, 0, .05, 0, 0x26305c, null, -1)]; for (let k = 0; k < 3; k++) for (const s of [-1, 1]) p.push(caja(3.4, .1, .9, s * 1.2, .1, -2.6 + k * 2.6, k % 2 ? 0x26e0ff : 0x3dffa0, [0, s * .62, 0], -1)); malla(p, q.x - 10, 0, q.z, a, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x4a4a4a }));
      for (let k = 0; k < q.aros; k++) { const t = tt * (.1 + .78 * k / (q.aros - 1)); aro(q.x + q.L + vx * t, q.H + vy * t - G2 / 2 * t * t + .8, q.z, a, 3.4, k, true); }
      H.poste('🚀 MEGA RAMPA', '#ee4266', q.x - 6, q.z + 11, -X90, 11, 5);
    }
    function aro(x, y, z, a, r, k, mega) { const c = AR[k % 6], m = new THREE.Mesh(new THREE.TorusGeometry(r, .26, 10, 32), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .5 })); m.position.set(x, y, z); m.rotation.y = a; g.add(m); aros.push({ m, x, y, z, a, r, c, mega, brillo: 0 }); }
    // Pirámide de la plaza
    { const { x, z, D, L, A } = PIR; malla([caja(2 * D, A, 2 * D, 0, A / 2 - .02, 0, 0x9b5de5, null, -1), caja(2 * D - .8, .06, 2 * D - .8, 0, A - .02, 0, 0xffd23f, null, -1)], x, 0, z); Ciudad.pisos.push({ x0: x - D, x1: x + D, z0: z - D, z1: z + D, alto: A });
      [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dx, dz], k) => { const X = x - dx * (D + L / 2), Z = z - dz * (D + L / 2); Ciudad.rampas.push({ x: X, z: Z, dx, dz, largo: L, ancho: 2 * D, alto: A - .2 }); malla([perfil([[-L / 2, 0], [L / 2, 0], [L / 2, A]], 2 * D, AR[k + 1], 0), ...[-1, 1].map(s => caja(.3, .08, Math.hypot(L, A), s * (D - .4), A / 2 + .05, 0, 0xffffff, [-Math.atan(A / L), 0, 0], -1))], X, .02, Z, Math.atan2(dx, dz)); }); aro(x, 6.6, z, 0, 3, 2); aro(x, 6.6, z, X90, 3, 4); }
    // Barandas con una rampita en cada punta
    for (const q of RIELES) {
      const p = [cil(.13, .13, q.l, 0, q.y, 0, q.c, 10, [X90, 0, 0])], n = Math.round(q.l / 4); for (let k = 0; k <= n; k++) p.push(cil(.07, .07, q.y, 0, q.y / 2, -q.l / 2 + .2 + k * (q.l - .4) / n, 0xffffff, 8)); p.push(bola(.2, 0, q.y, q.l / 2, 0xffffff, 2), bola(.2, 0, q.y, -q.l / 2, 0xffffff, 2)); malla(p, q.x, 0, q.z, q.eje ? X90 : 0);
      for (const s of [-1, 1]) { const L = 5, H = q.y + .15, d = s * (q.l / 2 + 1.4 + L / 2), x = q.x + q.dx * d, z = q.z + q.dz * d, dx = -s * q.dx, dz = -s * q.dz; Ciudad.rampas.push({ x, z, dx, dz, largo: L, ancho: 3.4, alto: H - .2 }); malla([perfil([[-L / 2, 0], [L / 2, 0], [L / 2, H]], 3.4, q.c, 0), ...[-1.5, 1.5].map(w => caja(.2, .06, Math.hypot(L, H), w, H / 2 + .03, 0, 0xffffff, [-Math.atan(H / L), 0, 0], -1))], x, .02, z, Math.atan2(dx, dz)); }
    }
    tienda(H, local);
    // Letreros
    H.poste('🛹 MEDIO TUBO', '#5b6bd0', TUBO.x, 84, 0, 11, 5); H.poste('🏊 PISCINA', '#1f7ed0', 53, 41, -X90, 8, 4.6); H.poste('🌊 LOMITAS', '#ee4266', 8, -50, -X90, 8, 4.4); H.poste('⛰️ LA LOMA', '#a8662f', -30, -48, X90 / 2, 8, 4.4); H.poste('🔺 PLAZA DE TRUCOS', '#8f4fe8', 16, 74, 0, 12, 5);
    // Arco de la entrada: una patineta gigante sobre dos ruedas
    { const p = [...[-1, 1].flatMap(s => [cil(.7, .9, 8.4, s * 9, 4.2, 0, 0xffffff, 16), ...[0, 1, 2].map(k => cil(.92, .92, .7, s * 9, 1.4 + k * 2.4, 0, AR[k * 2], 16)), cil(1.7, 1.7, 1.4, s * 6.2, 8.4, 0, 0xffc21a, 22, [X90, 0, 0]), cil(.8, .8, 1.5, s * 6.2, 8.4, 0, 0xffffff, 18, [X90, 0, 0])])]; const m = perfil([[-11.5, 11.4], [-8.6, 10], [8.6, 10], [11.5, 11.4], [11.2, 12], [8.4, 10.8], [-8.4, 10.8], [-11.2, 12]], 3.6, 0xee4266, .12); malla(p, 0, 0, 78); malla([m], 0, 0, 78, X90); for (const s of [0, Math.PI]) H.rotulo('🛹 RUEDALANDIA 🚲', '#22304f', 0, 13.4, 78 + (s ? -.1 : .1), s, 17); for (const s of [-1, 1]) Ciudad.arboles.push({ x: s * 9, z: 78, r: 1 }); }
    // Gradas con público
    { const p = []; for (let k = 0; k < 4; k++) p.push(caja(1.6, .7 + k * .7, 22, -k * 1.6, (.7 + k * .7) / 2, 0, [0x3a86ff, 0xffffff][k % 2], null, -1)); malla(p, -47, 0, 0); Ciudad.edificios.push({ x0: -52.8, x1: -46, z0: -11, z1: 11, alto: 3 }); const l = [[-47, -8, 0], [-48.6, -4, 1], [-47, 1, 0], [-50.2, 3, 2], [-48.6, 7, 1]]; for (const [x, z, k] of l) { const v = crearPersona({ camisa: H.elige(AR), pantalon: 0x35507a, piel: H.elige([0xffd9b8, 0xe8b48a, 0xb97a50, 0x7c4c30]), pelo: H.elige([0x2e221e, 0x6b3f22, 0xe3b04b]), largo: rnd() < .5 }); v.position.set(x, .7 + k * .7, z); v.rotation.y = X90; v.userData.bi.rotation.z = 2.5; v.userData.bd.rotation.z = -2.5; g.add(v); } }
    copias(juntar([cil(.22, .32, 2.2, 0, 1.1, 0, 0x8a5a34, 8), bola(1.5, 0, 3.1, 0, 0x3fae4a, 2), bola(1.1, .8, 2.7, .4, 0x57c75a, 2), bola(1, -.7, 2.9, -.5, 0x4fb84f, 2), bola(.9, 0, 4.2, 0, 0x6fd660, 2)]), matMate, l);
    const ban = []; for (let k = 0; k < 26; k++) { const a = k / 26 * 6.2832, x = lim(Math.cos(a) * 200, -147, 147), z = lim(Math.sin(a) * 200, -147, 147); if (z > 100 && Math.abs(x) < 80) continue; ban.push({ x, z, c: AR[k % 6], r: 0 }); } copias(juntar([cil(.09, .11, 6.4, 0, 3.2, 0, 0xffffff, 8), perfil([[.1, 4.4], [2.2, 5.2], [.1, 6.2]], .06, 0xffffff, 0)]), matMate, ban);
    local({ tipo: 'reto', nombre: 'Reto de trucos', ico: '⏱️', boton: 'JUGAR', x: 16, z: 70, r: 6, marca: 'truco', listo: () => reto <= 0 && !Mapas.reto, usar: empezarReto }); malla([cil(4.4, 4.4, .08, 0, .05, 0, 0xffd83d, 32), cil(3.8, 3.8, .1, 0, .05, 0, 0x8f4fe8, 32)], 16, 0, 70).castShadow = false;
  }
  // La única tienda del mapa: a un lado se compra y al otro se pinta y se mejora
  function tienda(H, local) {
    const { malla, cil } = H, x = -50, z = 122, p = [caja(34, 7, 12, 0, 3.5, 0, 0xfffaf0, null, -1), caja(35, .8, 13, 0, 7.2, 0, 0xee4266, null, .2), caja(34.2, 1.1, 12.2, 0, .55, 0, 0x3a86ff, null, -1), caja(15, 4, .3, -8, 3.1, -6.05, 0x9fdcff, null, -1), caja(10, 5, .3, 10, 2.6, -6.05, 0x4a5163, null, -1), caja(15.4, .3, .6, -8, 5.2, -6.1, 0xffffff, null, -1), caja(10.6, .4, .6, 10, 5.3, -6.1, 0xffd23f, null, -1)];
    for (let k = 0; k < 8; k++) p.push(caja(1.95, .16, 2.4, -14.8 + k * 1.95, 5.3, -7.2, k % 2 ? 0xffffff : 0xee4266, [.3, 0, 0], -1)); // toldo
    ['patineta', 'tablon', 'patiburon'].forEach((t, i) => { const m = new THREE.Mesh(geoCuerpo(t, [0x2fbf71, 0xffc21a, 0x3a86ff][i]), matCarro); m.position.set(x - 13 + i * 5, 2.2, z - 6.5); m.rotation.set(-1.25, 0, 0); m.scale.setScalar(1.35); H.g.add(m); }); // en la vitrina
    malla(p, x, 0, z); const gran = new THREE.Mesh(geoCuerpo('patineta', 0xffc21a), matCarro); gran.scale.setScalar(7); gran.position.set(x, 7.5, z); gran.rotation.y = X90; gran.castShadow = true; H.g.add(gran);
    H.rotulo('🛹 TIENDA DE BICIS Y PATINETAS', '#22304f', x - 7.6, 6.3, z - 6.4, Math.PI, 17); H.rotulo('🔧 TALLER', '#e8650f', x + 10, 6.3, z - 6.4, Math.PI, 9); Ciudad.edificios.push({ x0: x - 17, x1: x + 17, z0: z - 6, z1: z + 6, alto: 7.6 });
    const v = crearPersona({ camisa: 0xee4266, pantalon: 0x35507a, piel: 0xb97a50, pelo: 0x2e221e, gorra: 0x3a86ff }); v.position.set(x + 1.6, 0, z - 8); v.rotation.y = Math.PI; H.g.add(v); Ciudad.arboles.push({ x: x + 1.6, z: z - 8, r: .5 });
    malla([-8, 10].map(a => cil(3.4, 3.4, .08, a, .05, -13, a < 0 ? 0xee4266 : 0xffb81f, 30)), x, 0, z).castShadow = false;
    local({ tipo: 'carros', vende: 'ruedas', nombre: 'Tienda de bicis y patinetas', ico: '🛹', boton: 'COMPRAR', x: x - 8, z: z - 13, r: 5, marca: 'auto' });
    local({ tipo: 'taller', nombre: 'Taller de bicis y patinetas', ico: '🔧', boton: 'TALLER', x: x + 10, z: z - 13, r: 5, marca: 'auto', usar() { const l = Tienda.mios(); if (!l.length) { Sonido.no(); return J.aviso('🛹 Primero compra una bici o una patineta'); } J.soltar(); const v = J.carro, g = J.guardado; if (v && v.propio && sirve(v.tipo)) g.rueda = v.tipo; else if (!g.rueda || !Tienda.tengo(g.rueda)) g.rueda = l[0].tipo; $('hud').classList.add('oculto'); Tienda.abrir('taller'); } });
  }

  // ---------- Trucos, combos y el reto ----------
  function truco(id, veces = 1) {
    const [ico, nombre, pts] = TRUCOS[id], m = datos(); if (!combo) combo = { suma: 0, mult: 0, l: [] }; combo.suma += pts * veces; if (!combo.l.includes(id) || id !== 'salto') combo.mult = Math.min(5, combo.mult + 1); combo.l.push(id); suelo = 0; Sonido.tono(2 + combo.mult * 2);
    if (!m.hechos.includes(id)) { m.hechos.push(id); const n = Object.keys(TRUCOS).length; J.ganar(8); Sonido.fanfarria(); J.aviso(`${ico} ¡Truco nuevo: ${nombre}! ${m.hechos.length} de ${n} · +8 🪙`); dicho = J.tiempo + 1.6; if (m.hechos.length === n) setTimeout(() => { J.ganar(120); J.aviso(`📖 ¡Ya sabes todos los trucos! +120 🪙 +${Retos.gemas('acrobacias', 5)} 💎`); Sonido.fanfarria(); }, 2300); J.guardar(); }
    else if (J.tiempo > dicho && id !== 'salto') J.aviso(`${ico} ${nombre}${veces > 1 ? ' ×' + veces : ''} · +${pts * veces}`);
    pintar();
  }
  function cerrarCombo() { // hasta 20 monedas por minuto, como en la Megapista
    if (!combo) return; const p = combo.suma * combo.mult, k = combo.mult; total += p; combo = null; pagos = pagos.filter(q => J.tiempo - q[0] < 60); const plata = Math.min(20 - pagos.reduce((s, q) => s + q[1], 0), Math.floor(p / 100)); if (plata > 0) { pagos.push([J.tiempo, plata]); J.ganar(plata); }
    if (k > 1) { J.aviso(`🔥 ¡Combo ×${k}! ${p} puntos${plata > 0 ? ` · +${plata} 🪙` : ''}`); Sonido.moneda(); const v = J.carro; if (v && k >= 3) J.estallido(v.x, v.y + 3, v.z, J.FIESTA, 22); } pintar();
  }
  function empezarReto() { if (!J.carro) { Sonido.no(); return J.aviso('🛹 Súbete primero a una bici o a una patineta'); } if (Mapas.reto) return J.aviso('🚴 Primero termina la Gran vuelta'); cerrarCombo(); total = 0; reto = DURA; J.aviso(`⏱️ ¡${DURA} segundos! Haz todos los trucos que puedas`); Sonido.fanfarria(); pintar(); }
  function finReto() {
    reto = 0; cerrarCombo(); const m = datos(), nuevo = total > m.record, cuantas = n => METAS.filter(q => n >= q[0]).length, antes = cuantas(m.record), ahora = cuantas(total); if (nuevo) m.record = total; const premio = ahora > antes ? Retos.gemas('acrobacias', (ahora - antes) * 3) : 0; J.guardar();
    libro(`${nuevo ? '⭐ ¡Nuevo récord!' : '👏 ¡Bien hecho!'} Hiciste ${total} puntos${nuevo ? '' : `. Tu récord es ${m.record}`}${premio ? ` · +${premio} 💎` : ''}`); Sonido.fanfarria(); pintar();
  }
  function pintar() {
    if (!aqui()) return; ver('mega', !Mapas.reto); $('mg-puntos').textContent = '⭐ ' + total; ver('mg-puntos', !combo); $('mg-combo').textContent = combo ? `+${combo.suma} ×${combo.mult}` : ''; const s = Math.max(0, Math.ceil(reto)); $('mg-reto').textContent = reto > 0 ? `⏱️ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '⏱️ Reto'; $('mg-reto').disabled = reto > 0; $('mg-libro').textContent = `📖 ${datos().hechos.length}/${Object.keys(TRUCOS).length}`;
  }
  function libro(fin = '') {
    J.soltar(); const m = datos(), nodo = (t, c, x) => Object.assign(document.createElement(t), { className: c || '', textContent: x }), sig = METAS.find(q => m.record < q[0]); $('mg-fin').textContent = fin; $('mg-sigue').textContent = fin ? sig ? `Con ${sig[0]} puntos ganas la medalla ${sig[1]}` : '¡Ya tienes todas las medallas!' : 'Haz varios trucos seguidos: el combo multiplica tus puntos hasta ×5';
    $('mg-lista').replaceChildren(...Object.entries(TRUCOS).map(([id, [ico, nombre, pts, como]]) => { const ya = m.hechos.includes(id), f = nodo('li', ya ? 'hecho' : '', ''), d = nodo('div', '', ''); d.append(nodo('b', '', nombre), nodo('small', '', como)); f.append(nodo('em', '', ico), d, nodo('strong', '', ya ? '✅' : '+' + pts)); return f; }));
    $('mg-marca').textContent = `${METAS.filter(q => m.record >= q[0]).map(q => q[1]).join('') || '🏅'} Récord: ${m.record}`; ver('libro', true);
  }

  // ---------- Paso a paso ----------
  function limpiar() { V = riel = combo = null; total = reto = suelo = 0; }
  // Aquí solo ruedan bicis y patinetas, vengan de donde vengan
  function soloRuedas() { for (const v of [...J.autos]) if (!v.quien && !sirve(v.tipo)) { if (J.carro === v) J.bajar(); J.quitarAuto(v); } }
  function paso(dt, t) {
    soloRuedas(); for (const a of aros) { a.brillo = Math.max(0, a.brillo - dt); a.m.scale.setScalar(1 + (a.brillo ? .3 * a.brillo : Math.sin(t * 3 + a.x) * .02)); a.m.material.emissiveIntensity = a.brillo ? 1.1 : .5; }
    if (reto > 0 && Mapas.reto) { reto = 0; cerrarCombo(); } if (reto > 0) { reto -= dt; const s = Math.ceil(reto); if (s !== ultimoS) { ultimoS = s; if (s <= 5 && s > 0) Sonido.bip(false); pintar(); } if (reto <= 0) return finReto(); }
    const v = J.carro; if ((V && V.v !== v) || (riel && riel.v !== v)) { const q = (V || riel).v; q.voltea = 0; q.salto = null; V = riel = null; } if (combo && !V && !riel && (suelo += dt) > 2.6) cerrarCombo(); if (!v) return;
    if (!!Mapas.reto !== conRuta) { conRuta = !!Mapas.reto; pintar(); } v.dano = 0; const quiere = J.ctl.salto > 0; J.ctl.salto -= dt; if (riel) return pasoRiel(v, dt, quiere);
    const rap = Math.hypot(v.vx, v.vz);
    if (v.piso !== false) {
      if (V) caer(v);
      { const q = RAMPAS[0], d = v.x - q.x, l = v.z - q.z; if (Math.abs(l) < q.W / 2 && Math.sin(v.a) > .75 && rap > 1 && d > -14.5 && d < q.L + 1) { if (d < -5.5 && !(v.empuje > 0)) { Sonido.pito('cohete'); J.sacudir(.3); v.empuje = 1; } if (v.empuje > 0) { v.empuje = Math.max(v.empuje, .2); v.empujeV = q.vel; v.a += difAng(X90, v.a) * suave(9, dt); v.z -= l * .06; } } }
      const e = .03, y = (k) => Ciudad.suelo(v.x + v.vx * k, v.z + v.vz * k), aqui0 = y(0), sube = Math.min(13, (aqui0 - y(-e)) / e), sigue = (y(e) - aqui0) / e; v.vy = Math.min(v.vy || 0, Math.max(0, sube) + 1);
      // Si la subida se acaba de golpe, sale volando con el impulso que traía (borde del tubo, volcancitos, lomas)
      if (!quiere && sube > 3 && sigue > -40 && (sube - sigue) / e > (sube > 6 ? 90 : 9)) { v.vy = sube; v.y += .05; v.piso = false; return empezar(v, false); }
      if (quiere) { J.ctl.salto = 0; v.y += .1; v.vy = SALTO + lim(v.vy || 0, 0, 5) * .5; v.piso = false; Sonido.salto(); empezar(v, true); }
    } else { if (!V) empezar(v, false); volar(v, dt); }
  }
  // ¿Está saliendo por el borde de una pared curva? Devuelve hacia dónde es «afuera» y cuánto le falta o se pasó
  function filo(v) {
    if (v.z > TUBO.z0 + 11 && v.z < TUBO.z1 - 11) { const d = v.x - TUBO.x, s = Math.sign(d), f = Math.abs(d) - TUBO.llano - TUBO.L; if (Math.abs(f) < 2.6) return { id: 'tubo', nx: s, nz: 0, f }; }
    const dx = v.x - PISCINA.x, dz = v.z - PISCINA.z, r = Math.hypot(dx, dz), f = r - PISCINA.llano - PISCINA.L; return Math.abs(f) < 2.6 && abierta(v.x, v.z) > .9 ? { id: 'piscina', nx: dx / r, nz: dz / r, f } : null;
  }
  function empezar(v, salto) {
    V = { v, t: 0, px: v.x, py: v.y, pz: v.z, a0: Math.atan2(v.vx, v.vz), a1: null, giro: 0, vol: 0, ido: 0, alto: 0, aros: [], salto, de: null }; if (Math.hypot(v.vx, v.vz) < 1 || Math.cos(difAng(V.a0, v.a)) < 0) V.a0 = v.a; const e = filo(v), fuera = e ? v.vx * e.nx + v.vz * e.nz : 0;
    if (e && fuera > 5 && v.vy > 4) { // sube, gira en el aire y vuelve a caer en la misma pared
      const lado = v.vx * -e.nz + v.vz * e.nx, T = (v.vy + Math.sqrt(v.vy ** 2 + 2 * G2 * Math.max(0, v.y - 2.6))) / G2, en = -(e.f + 2.3) / T, l = lado * .7; V.de = e.id; V.T = T; V.vuelve = { nx: e.nx, nz: e.nz, vel: Math.max(9, fuera * .92), l }; v.vx = e.nx * en - e.nz * l; v.vz = e.nz * en + e.nx * l; V.a1 = Math.atan2(-e.nx * V.vuelve.vel - e.nz * l, -e.nz * V.vuelve.vel + e.nx * l); V.gira = difAng(V.a1, V.a0);
    } else if (!salto || v.vy > SALTO + 1) { const d = Math.hypot(v.x - LOMA.x, v.z - LOMA.z), q = RAMPAS[0]; V.de = d < 16 ? 'loma' : CONOS.some(o => Math.hypot(v.x - o[0], v.z - o[1]) < 7) ? 'volcan' : Math.abs(v.x - PIR.x) < PIR.D + 2 && Math.abs(v.z - PIR.z) < PIR.D + 2 ? 'caja' : Math.abs(v.z - q.z) < q.W / 2 + 1 && Math.abs(v.x - q.x - q.L) < 4 ? 'mega' : null; }
  }
  function volar(v, dt) {
    const c = J.ctl, h = v.y - Ciudad.suelo(v.x, v.z), baja = v.vy < 0 ? h / -v.vy : 9, cerca = baja < .22, mas = n => Math.round(n / 6.2832) * 6.2832; V.t += dt; V.alto = Math.max(V.alto, h); v.empuje = 0; if (V.t > .25) v.salto = V;
    if (!cerca && V.t > .08 && Math.abs(c.x) > .35) V.giro -= c.x * 8.2 * dt; else V.giro = mezcla(V.giro, mas(V.giro), suave(cerca ? 18 : 6, dt));
    if (!cerca && V.t > .08 && (c.freno || c.teclas.ArrowDown || c.teclas.Space && !V.salto)) V.vol -= 9 * dt; else V.vol = mezcla(V.vol, mas(V.vol), suave(cerca ? 18 : 6, dt));
    const k = V.vuelve ? lim(V.t / V.T, 0, 1) : 0, s = k * k * (3 - 2 * k); v.a = V.a0 + (V.gira || 0) * s + V.giro; v.voltea = V.vol + (V.vuelve ? mezcla(-.75, .75, s) : 0); if (Math.abs(V.giro) > .3) cam.lib = Math.max(cam.lib, .25); // la cámara no da vueltas con el truco
    for (const a of aros) { if (V.aros.includes(a)) continue; const nx = Math.sin(a.a), nz = Math.cos(a.a), d0 = (V.px - a.x) * nx + (V.pz - a.z) * nz, d1 = (v.x - a.x) * nx + (v.z - a.z) * nz; if (d0 * d1 > 0 || d0 === d1) continue; const e = d0 / (d0 - d1); if (Math.hypot(mezcla(V.px, v.x, e) - a.x, mezcla(V.py, v.y, e) + .8 - a.y, mezcla(V.pz, v.z, e) - a.z) < a.r) { V.aros.push(a); a.brillo = 1; J.estallido(a.x, a.y, a.z, [a.c, 0xffffff], 14, 6); truco('aro'); if (a.mega && V.aros.filter(o => o.mega).length === RAMPAS[0].aros) truco('todos'); } }
    V.px = v.x; V.py = v.y; V.pz = v.z;
    if (V.t > .1 && v.vy < 3) for (const q of RIELES) { // ¿cae sobre una baranda?
      const u = (v.x - q.x) * q.dx + (v.z - q.z) * q.dz, w = (v.x - q.x) * q.dz - (v.z - q.z) * q.dx, vu = v.vx * q.dx + v.vz * q.dz; if (Math.abs(u) > q.l / 2 - .3 || Math.abs(w) > 1.1 || v.y < q.y - .35 || v.y > q.y + .45 || Math.abs(vu) < 4 || Math.abs(vu) < Math.hypot(v.vx, v.vz) * .7) continue;
      const g = V; contar(g); riel = { v, q, u, s: Math.sign(vu), vel: Math.max(11, Math.abs(vu)), desde: u, w, t: 0 }; V = null; v.salto = null; v.voltea = 0; Sonido.llave(); return;
    }
  }
  const vueltas = n => Math.floor(Math.abs(n) / 6.2832 + .3);
  function contar(q) { const g = vueltas(q.giro), f = vueltas(q.vol); if (g) truco('giro', g); if (f) truco('voltereta', f); if (q.de && (q.alto > .4 || q.vuelve)) truco(q.de); else if (q.salto && !g && !f && q.t > .3) truco('salto'); }
  function caer(v) {
    const q = V; V = null; v.salto = null; v.voltea = 0; if (q.vuelve) { const { nx, nz, vel, l } = q.vuelve; v.vx = -nx * vel - nz * l; v.vz = -nz * vel + nx * l; v.a = q.a1; v.cab = .75; } else if (q.t > .12 && Math.hypot(v.vx, v.vz) > 2) v.a = q.a0; if (Math.abs(q.giro) > .3) cam.lib = 0;
    if (q.t > .2) contar(q); if (q.alto > 2) J.estallido(v.x, v.y + .3, v.z, [0xffffff, 0xffe27a], 10, 4);
  }
  // Deslizarse por una baranda: va pegado hasta la punta, o hasta que salte
  function pasoRiel(v, dt, salta) {
    const R = riel, q = R.q, a = Math.atan2(q.dx * R.s, q.dz * R.s); R.t += dt; R.u += R.s * R.vel * dt; R.w = mezcla(R.w, 0, suave(16, dt)); const fin = R.u * R.s > q.l / 2; v.x = q.x + q.dx * R.u + q.dz * R.w; v.z = q.z + q.dz * R.u - q.dx * R.w; v.y = q.y + .08; v.vx = q.dx * R.s * R.vel; v.vz = q.dz * R.s * R.vel; v.vy = 0; v.piso = false; v.giroV = 0; v.empuje = 0;
    const cruz = (CHASIS[v.tipo].parado ? 1.35 : .35) * lim(R.t * 6, 0, 1); v.a = a + cruz; cam.lib = Math.max(cam.lib, .2); for (let k = 0; k < 2; k++) Particulas.lanzar(v.x, v.y + .05, v.z, -v.vx * .2 + al(-2, 2), al(1, 3.5), -v.vz * .2 + al(-2, 2), uno([0xffd23f, 0xffffff, q.c]), .13, .4, 8);
    if (fin || salta) { v.a = a; v.vy = salta ? SALTO : 4.6; v.y += .1; riel = null; if (salta) { J.ctl.salto = 0; Sonido.salto(); } if (Math.abs(R.u - R.desde) > 3) truco(q.nombre && Math.abs(R.u - R.desde) > q.l * .8 ? 'gigante' : 'riel'); empezar(v, false); V.de = null; }
  }
  function llegar() {
    const g = J.guardado, [x, z] = Mapas.LISTA[ID].aero; if (g.rueda && Tienda.tengo(g.rueda)) autoPropio(g.rueda, x - 8, z - 17, Math.PI); pintar(); ver('mega', true); if (combo) combo = null;
    setTimeout(() => aqui() && !vuelo && J.aviso(g.rueda ? '🛹 ¡Tu favorita te espera! Toca SALTAR y haz trucos' : '🛹 Súbete a una de las prestadas. ¡La tienda está al lado!'), 6500);
  }
  const sitio = (ico, nombre, x, z) => ({ tipo: 'truco', ico, nombre, x, z });
  return {
    ID, TRUCOS, RAMPAS, RIELES, RELIEVES, PRESTADAS, RUTA, METAS, TUBO, PISCINA, aqui, sirve, crear, paso, llegar, pintar: dibujar, get estado() { return { V, riel, combo, total, reto }; },
    marcas: () => [sitio('🛹', 'Medio Tubo', TUBO.x, 76), sitio('🏊', 'Piscina', 58, PISCINA.z), sitio('🚀', 'Mega Rampa', -108, -108), sitio('🔺', 'Plaza de trucos', 0, 52), sitio('🌊', 'Lomitas', 14, -62), sitio('⛰️', 'La Loma', -30, -64)],
    monedas(pon, fila, aro) { for (let k = 0; k < 9; k++) pon(TUBO.x + (k % 2 ? 5 : -5), -8 + k * 8); aro(PISCINA.x, PISCINA.z, 9, 10); aro(LOMA.x, LOMA.z, 15, 10); for (const q of RIELES) for (let k = 0; k < q.l / 4; k++) pon(q.x + q.dx * (k * 4 - q.l / 2 + 2), q.z + q.dz * (k * 4 - q.l / 2 + 2), q.y + .9); for (let k = 0; k < 6; k++) pon(22 + k * 16, -62, 2.6); const q = RAMPAS[0]; for (let k = 0; k < 4; k++) pon(q.x + q.L + 8 + k * 7, q.z, 12.4 - Math.abs(k - 1) * .8); for (const [x, z] of [[-14, 30], [14, 30], [0, 16], [0, 44]]) pon(x, z, 2.2); },
    preparar(j) { J = j; for (const [b, f] of [['mg-reto', empezarReto], ['mg-libro', () => libro()]]) { const antes = $(b).onclick; $(b).onclick = e => aqui() ? f() : antes(e); } Motor.en('ciudad', () => { $('hud').classList.toggle('en-ruedas', aqui()); if (aqui()) ver('mega', true); else limpiar(); }); }
  };
})();
