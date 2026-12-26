'use strict';
// 🏎️ Los monoplazas de la Fórmula Dylandia: diseños propios, sin marcas ni equipos de verdad.
// No se venden: el equipo los presta para las carreras profesionales. Para agregar uno: una fila en EQUIPOS y su id en Manejo.QUIEN (monoplaza).
const Monoplazas = (() => {
  // pinta: color principal, segundo y tercero · nariz, ponton y ala: la forma · gana: carreras que hay que ganar para abrirlo · campeon: solo para campeones
  const EQUIPOS = {
    mpcondor:  { nombre: 'Cóndor',   ico: '🦅', corto: 'CON', dice: 'El más rápido en las rectas',     pinta: [0x6b3df0, 0xb6f01e, 0xffffff], nariz: 'fina',   ponton: 'cuna',  ala: 'recta', max: 75,   acel: 33, giro: 2.34, agarre: 10.4, cuida: 1 },
    mptigre:   { nombre: 'Tigre',    ico: '🐯', corto: 'TIG', dice: 'Sale disparado de las curvas',    pinta: [0xffab2e, 0x23252f, 0xffffff], nariz: 'ancha',  ponton: 'alto',  ala: 'curva', max: 72.5, acel: 39, giro: 2.36, agarre: 10.6, cuida: .95, rayas: true },
    mplobo:    { nombre: 'Lobo',     ico: '🐺', corto: 'LOB', dice: 'Parejo: bueno en todo',           pinta: [0x8fa6bd, 0x22304f, 0x26e0ff], nariz: 'ancha',  ponton: 'cuna',  ala: 'recta', max: 73.2, acel: 35, giro: 2.42, agarre: 11,   cuida: 1.1 },
    mpzorro:   { nombre: 'Zorro',    ico: '🦊', corto: 'ZOR', dice: 'Ágil en las curvas lentas',       pinta: [0xf0592a, 0xfff0d2, 0x3a2a2a], nariz: 'gancho', ponton: 'bajo',  ala: 'curva', max: 72,   acel: 36, giro: 2.56, agarre: 11.4, cuida: 1 },
    mpdelfin:  { nombre: 'Delfín',   ico: '🐬', corto: 'DEL', dice: 'Suave: cuida mucho las llantas',  pinta: [0x35c9f0, 0xffffff, 0xff5fa8], nariz: 'fina',   ponton: 'bajo',  ala: 'curva', max: 72.6, acel: 34, giro: 2.42, agarre: 11,   cuida: 1.45, aleta: true },
    mpcolibri: { nombre: 'Colibrí',  ico: '🐦', corto: 'COL', dice: 'El que mejor dobla',              pinta: [0xff5fa8, 0x2ee6c5, 0xffffff], nariz: 'fina',   ponton: 'bajo',  ala: 'recta', max: 71.4, acel: 35, giro: 2.62, agarre: 12,   cuida: 1 },
    mplince:   { nombre: 'Lince',    ico: '🐈', corto: 'LIN', dice: 'Arranca como un resorte',         pinta: [0xffdf3d, 0x5b2a86, 0xffffff], nariz: 'gancho', ponton: 'alto',  ala: 'recta', max: 72.4, acel: 38, giro: 2.4,  agarre: 10.8, cuida: 1.05 },
    mpbuho:    { nombre: 'Búho',     ico: '🦉', corto: 'BUH', dice: 'El rey de la lluvia',             pinta: [0x2a2f6b, 0xffc94d, 0xffffff], nariz: 'ancha',  ponton: 'bajo',  ala: 'curva', max: 72.6, acel: 34, giro: 2.44, agarre: 11.2, cuida: 1.1, agua: .5, aleta: true },
    mpquetzal: { nombre: 'Quetzal',  ico: '🦜', corto: 'QUE', dice: 'Veloz y con buen agarre',         pinta: [0x0fa37f, 0xe5313f, 0xffffff], nariz: 'fina',   ponton: 'cuna',  ala: 'curva', max: 74,   acel: 33, giro: 2.44, agarre: 11.2, cuida: .9, aleta: true },
    mppanda:   { nombre: 'Panda',    ico: '🐼', corto: 'PAN', dice: 'Tranquilo: fácil de manejar',     pinta: [0xf7f8fc, 0x23252f, 0x8fe39a], nariz: 'gancho', ponton: 'alto',  ala: 'recta', max: 71.8, acel: 35, giro: 2.5,  agarre: 12,   cuida: 1.25 },
    mpdragon:  { nombre: 'Dragón',   ico: '🐲', corto: 'DRA', dice: 'Premio por ganar 1 carrera',      pinta: [0x1c7c54, 0xffd23f, 0xff6a3d], nariz: 'gancho', ponton: 'cuna',  ala: 'curva', max: 74,   acel: 37, giro: 2.48, agarre: 11.4, cuida: 1.1, aleta: true, rayas: true, gana: 1 },
    mpcorona:  { nombre: 'Corona',   ico: '👑', corto: 'COR', dice: 'Solo para campeones',             pinta: [0xffc83a, 0x2b2350, 0xffffff], nariz: 'fina',   ponton: 'cuna',  ala: 'curva', max: 75,   acel: 38, giro: 2.56, agarre: 12,   cuida: 1.2, aleta: true, campeon: true }
  };
  // Llantas. agarre: cuánto se pegan · vida: metros que duran bien · agua: agarre que les queda cuando llueve
  const GOMAS = {
    blanda: { ico: '🔴', nombre: 'Blandas', dice: 'Se pegan más, duran poco', color: 0xff3b4a, agarre: 1.08, vida: 4600, agua: .58 },
    media:  { ico: '🟡', nombre: 'Medias',  dice: 'Un poco de todo',          color: 0xffd23f, agarre: 1.02, vida: 7200, agua: .58 },
    dura:   { ico: '⚪', nombre: 'Duras',   dice: 'Duran mucho',              color: 0xffffff, agarre: .97,  vida: 12000, agua: .56 },
    lluvia: { ico: '🔵', nombre: 'Lluvia',  dice: 'Para el piso mojado',      color: 0x2f9bff, agarre: .84,  vida: 9000, agua: 1.02 }
  };
  const negro = 0x1b1d25, gris = 0x3a3f4d, PI = Math.PI;
  function forma(E) {
    const [A, B, C] = E.pinta, par = f => [-1, 1].flatMap(f), p = [];
    // Piso, cuerpo y nariz
    p.push(caja(1.62, .07, 3.5, 0, .2, -.35, negro, null, -1), perfil([[-2.0, .28], [1.9, .28], [2.0, .5], [1.2, .74], [.62, .84], [.5, .76], [-.25, .76], [-.4, .86], [-2.0, .6]], .66, A, .07));
    const punta = { fina: [.34, 3.05], ancha: [.5, 2.92], gancho: [.42, 3.0] }[E.nariz], [w, z] = punta;
    p.push(perfil([[1.1, .32], [z - .2, .3], [z, .36], [z - .02, .46], [1.9, .62], [1.1, .74]], w, A, .06), caja(w * .5, .03, 1.5, 0, .665, 1.85, B, [.115, 0, 0], -1));
    if (E.nariz === 'gancho') p.push(...par(s => [caja(.07, .2, .34, s * .15, .32, z - .16, C, null, -1)]));
    // Toma de aire, tapa del motor y aleta
    p.push(perfil([[-2.1, .5], [-.38, .6], [-.4, 1.3], [-.56, 1.36], [-.95, 1.24], [-2.1, .74]], .36, A, .06), caja(.24, .2, .05, 0, 1.17, -.4, negro, null, -1), caja(.1, .05, .5, 0, 1.4, -.62, C, null, -1));
    if (E.aleta) p.push(perfil([[-2.2, .7], [-.8, 1.2], [-1.5, 1.34], [-2.2, 1.28]], .05, B, 0));
    // Pontones de los lados
    const lado = { cuna: [[-1.7, .24], [.42, .24], [.5, .62], [.1, .72], [-1.7, .34]], alto: [[-1.6, .24], [.4, .24], [.42, .74], [-.3, .78], [-1.6, .46]], bajo: [[-1.8, .24], [.36, .24], [.4, .54], [-.1, .6], [-1.8, .42]] }[E.ponton];
    for (const s of [-1, 1]) { p.push({ ...perfil(lado, .5, A, .07), p: [s * .56, 0, 0] }, { ...perfil(lado.map(([a, b]) => [a * .96 - .02, b * .55 + .12]), .06, B, 0), p: [s * .82, 0, 0] }, caja(.36, .2, .04, s * .56, .5, .47, negro, null, -1)); if (E.rayas) for (let k = 0; k < 3; k++) p.push(caja(.52, .035, .1, s * .56, .66 - k * .09, -.25 - k * .42, B, [0, s * .35, 0], -1)); }
    // Puesto, casco y arco de seguridad
    p.push(caja(.5, .06, .72, 0, .8, .12, negro, null, -1), bola(.23, 0, .98, .02, C, 2), caja(.3, .1, .12, 0, 1.0, .19, 0x22304f, null, .04), caja(.47, .05, .1, 0, 1.06, .02, B, null, -1));
    p.push({ g: new THREE.TorusGeometry(.34, .04, 8, 20, PI), r: [PI / 2, 0, 0], p: [0, 1.14, .1], c: gris }, caja(.06, .42, .07, 0, .97, .5, gris, [.35, 0, 0], -1), ...par(s => [caja(.06, .06, .5, s * .34, 1.12, -.12, gris, null, -1), caja(.2, .1, .08, s * .56, .92, .52, B, null, .03)]));
    // Ala de adelante: tres láminas y sus tapas
    for (let k = 0; k < 3; k++) p.push(...par(s => [caja(.92, .035, .2, s * .58, .19 + k * .07 + (E.ala === 'curva' ? .03 : 0), z - .06 - k * .16, [B, A, C][k], [-.16 - k * .08, 0, E.ala === 'curva' ? s * .06 : 0], -1)]));
    p.push(...par(s => [caja(.04, .26, .6, s * 1.05, .28, z - .2, B, null, -1)]));
    // Ala de atrás
    p.push(...(E.ala === 'curva' ? [-1, 0, 1].map(k => caja(.62, .05, .34, k * .58, 1.2 + Math.abs(k) * .05, -2.42, A, [-.14, 0, k * .12], -1)) : [caja(1.74, .05, .34, 0, 1.22, -2.42, A, [-.14, 0, 0], -1)]), caja(1.72, .04, .2, 0, 1.36, -2.6, B, [-.5, 0, 0], -1), ...par(s => [caja(.05, .74, .66, s * .88, 1.05, -2.46, A, null, -1), caja(.055, .16, .66, s * .885, 1.26, -2.46, C, null, -1)]), caja(.1, .6, .16, 0, .92, -2.36, gris, null, -1), caja(1.5, .04, .2, 0, .56, -2.4, gris, null, -1), caja(.16, .2, .06, 0, .5, -2.46, 0xff2e3f, null, -1));
    // Suspensión
    for (const zz of [1.72, -1.72]) p.push(...par(s => [caja(.66, .04, .07, s * .62, .56, zz + .16, gris, [0, 0, s * -.06], -1), caja(.66, .04, .07, s * .62, .42, zz - .16, gris, null, -1)]));
    return p;
  }
  for (const [t, E] of Object.entries(EQUIPOS)) {
    TIPOS[t] = { nombre: E.nombre, max: E.max, acel: E.acel, giro: E.giro, agarre: E.agarre, radio: 1.12, largo: 1.6, nitro: 2, nitroK: 1.1, kmh: 4.3, pro: true, freno: 38 };
    CHASIS[t] = { r: .5, a: .5, x: .98, z: 1.72, lado: null, cola: null, arcos: false, puertas: false }; PUESTOS[t] = 1; COLOR_FIJO[t] = E.pinta[0]; FORMAS[t] = () => forma(E);
  }
  const ids = Object.keys(EQUIPOS), libres = ids.filter(t => !EQUIPOS[t].gana && !EQUIPOS[t].campeon);
  // ¿Se puede usar? Casi todos sí, desde el primer día
  const abierto = (t, g) => { const E = EQUIPOS[t], q = (g && g.pro) || {}; return E.campeon ? (q.copas || 0) > 0 : (q.ganadas || 0) >= (E.gana || 0); };
  const barras = T => ({ velocidad: (T.max - 68) / 7.6, arranque: (T.acel - 28) / 12, manejo: (T.agarre * T.giro - 21) / 11 });
  // Pone llantas con la raya del color que toca
  function calzar(v, goma) { const H = CHASIS[v.tipo], g = geoRueda(H.r, H.a, GOMAS[goma].color); for (const r of v.g.userData.ruedas) r.w.geometry = g; }
  return { EQUIPOS, GOMAS, ids, libres, abierto, barras, calzar, es: t => Object.prototype.hasOwnProperty.call(EQUIPOS, t) };
})();
