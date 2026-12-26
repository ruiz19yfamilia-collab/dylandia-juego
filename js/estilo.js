'use strict';
// 👗 El ropero grande: vestidos, faldas, blusas, peinados, accesorios, zapatos, bolsos y conjuntos. Se carga después de moda.js.
// Todo se vende y se guarda igual que el resto de la ropa (ROPA) y es diseño propio: nada de marcas ni de personajes de películas.
// Un vestido: una línea en la lista de vestidos y su fila en VESTIDOS { c color, m mangas, f falda, cinta, d dibujo del pecho, x piezas, p pantalón si es enterizo }.
// Una falda: una línea en `pantalon` y su fila en FALDAS. Lo que puede llevar una falda está en cuerpo.js («Faldas»). Mangas: 0 corta, 1 larga, 2 abullonada, 3 sin mangas, 4 de campana.
(() => {
  const { FORMAS, CAMISAS, PANTALON, VESTIDOS, FALDAS, CALZADO, ZAPATO, casco, cil, aro, cono } = Ropa.piezas, { casquete, ladera, mechon, huevo, hebras, frente, tubo } = Cuerpo;
  const A = Math.PI / 2, dos = f => [1, -1].flatMap(f), vuelta = (n, f) => [...Array(n)].flatMap((_, i) => f(i / n * Math.PI * 2, i)), S = Math.sin, C = Math.cos;
  const vende = (g, l, tabla) => { for (const [id, nombre, precio, ico, fila] of l) { ROPA[g].cosas.push([id, nombre, precio, ico]); if (tabla) tabla[id] = fila; } };

  // ---------- Adornos del pecho: sirven para blusas y vestidos ----------
  const moño = (x, y, z, c, k = 1) => [...dos(s => ({ g: new THREE.ConeGeometry(.045 * k, .085 * k, 8).scale(1, 1, .5), p: [x + s * .042 * k, y, z], c, r: [0, 0, s * A] })), huevo(.02 * k, .022 * k, .02 * k, x, y, z + .008 * k, c, null, 7)];
  const X = {
    lazo: (c, y = 1.33) => [...moño(0, y, frente(0, y) + .022, c), ...dos(s => caja(.026, .1, .012, s * .024, y - .06, frente(0, y - .06) + .014, c, [0, 0, s * .22], .004))],
    bebe: c => dos(s => [huevo(.082, .05, .018, s * .075, 1.395, frente(.07, 1.38) + .008, c, [-.42, s * .3, -s * .35], 12)]),
    volante: c => vuelta(20, (a, i) => [huevo(.036, .03, .02, S(a) * .155, 1.41 + (i % 2) * .008 - Math.max(0, C(a)) * .02, C(a) * .135 - .004, c, [-.5, a, 0], 6)]),
    botones: (c, n = 4) => [...Array(n)].map((_, i) => huevo(.014, .014, .008, 0, 1.34 - i * .085, frente(0, 1.34 - i * .085) + .006, c, null, 7)),
    solapa: c => dos(s => [caja(.055, .2, .014, s * .06, 1.33, frente(.06, 1.33) + .008, c, [-.1, s * .2, -s * .42], .005)]),
    banda: c => [...Array(9)].map((_, i) => { const u = i / 8, x = .2 - u * .4, y = 1.38 - u * .36; return huevo(.045, .045, .012, x, y, frente(x, y) + .004, c, [0, x, .8], 7); }),
    broche: (c, y = 1.3) => [{ g: new THREE.OctahedronGeometry(.032).scale(1, 1.2, .5), p: [0, y, frente(0, y) + .012], c }, aro(.034, .007, 0, y, frente(0, y) + .008, 0xffd23f)],
    flor: (c, x = .11, y = 1.31) => [...vuelta(6, a => [huevo(.022, .022, .012, x + S(a) * .03, y + C(a) * .03, frente(x, y) + .012, c, null, 6)]), huevo(.018, .018, .014, x, y, frente(x, y) + .02, 0xffd23f, null, 6)],
    collar: (c, k = 11) => [...Array(k)].map((_, i) => { const a = (i - (k - 1) / 2) * .24; return huevo(.016, .016, .016, S(a) * .15, 1.4 - C(a) * .045, .02 + C(a) * .135, Array.isArray(c) ? c[i % c.length] : c, null, 7); }),
    tiras: c => dos(s => [caja(.05, .27, .014, s * .12, 1.29, frente(.12, 1.29) + .006, c, [-.1, 0, 0], .005), huevo(.018, .018, .01, s * .12, 1.175, frente(.12, 1.175) + .014, 0xffd23f, null, 7), caja(.05, .3, .014, s * .12, 1.27, -frente(.12, 1.27) - .006, c, null, .005)]),
    peto: c => [caja(.27, .2, .014, 0, 1.12, frente(0, 1.12) + .004, c, null, .005), caja(.13, .075, .012, 0, 1.1, frente(0, 1.1) + .014, new THREE.Color(c).multiplyScalar(.82).getHex(), null, .004)],
    faja: (c, y = .985) => [{ g: new THREE.TorusGeometry(.215, .026, 6, 24).scale(1.13, .86, 1.5), p: [0, y, 0], c, r: [A, 0, 0] }],
    lazoatras: c => [...moño(0, 1.0, -.205, c, 2.1), ...dos(s => caja(.06, .3, .014, s * .05, .82, -.24, c, [.16, 0, s * .16], .005))],
    hombros: c => dos(s => [huevo(.075, .03, .085, s * .255, 1.4, -.004, c, [0, 0, -s * .3], 10)]),
    linea: c => dos(s => [caja(.028, .4, .012, s * .185, 1.15, frente(.185, 1.15) + .003, c, [0, s * .5, 0], .004)]),
    gemas: l => [...Array(9)].map((_, i) => { const x = [-.12, 0, .12, -.07, .07, -.14, 0, .14, 0][i], y = [1.32, 1.35, 1.32, 1.25, 1.25, 1.17, 1.17, 1.17, 1.08][i]; return { g: new THREE.OctahedronGeometry(.016).scale(1, 1.2, .5), p: [x, y, frente(x, y) + .006], c: l[i % l.length] }; })
  };
  const con = (...l) => () => l.flatMap(([k, ...a]) => X[k](...a));

  // ---------- 👗 Vestidos ----------
  vende('vestido', [
    // De todos los días
    ['sol', 'Vestido de sol', 0, '🌻', { c: 0xffd23f, m: 3, cinta: 0xffffff, f: { c: 0xffd23f, l: .48, v: .16, dibujo: 'flores', dc: [0xffffff] } }],
    ['lunares', 'De lunares', 30, '🔴', { c: 0xee4266, m: 2, cinta: 0xffffff, x: con(['bebe', 0xffffff]), f: { c: 0xee4266, l: .46, v: .18, dibujo: 'lunares', dc: [0xffffff], enagua: 0xffffff } }],
    ['flores', 'De flores', 40, '🌸', { c: 0xffb3d1, m: 0, cinta: 0xe0578f, f: { c: 0xffb3d1, l: .52, v: .15, dibujo: 'flores', dc: [0xffffff, 0xe0578f, 0x9b5de5] } }],
    ['fresa', 'De fresitas', 45, '🍓', { c: 0xffe3ea, m: 2, cinta: 0xd7263d, x: con(['lazo', 0xd7263d]), f: { c: 0xffe3ea, l: .46, v: .17, dibujo: 'frutas', dc: [0xe0273c], borde: 0xd7263d } }],
    ['limon', 'Limonada', 45, '🍋', { c: 0xf6ffd9, m: 3, cinta: 0x7bc043, f: { c: 0xf6ffd9, l: .5, v: .15, dibujo: 'lunares', dc: [0xffd400, 0xa6dd3c], borde: 0xffd400 } }],
    ['jean', 'Jardinera de jean', 50, '👖', { c: 0xffffff, m: 0, cinta: 0x3a62a8, x: con(['tiras', 0x4a78c4], ['peto', 0x4a78c4]), f: { c: 0x4a78c4, l: .44, v: .09, borde: 0x3a62a8 } }],
    ['marinera', 'Marinerita', 55, '⚓', { c: 0xffffff, m: 0, cinta: 0x23305c, x: con(['solapa', 0x23305c], ['lazo', 0xee4266]), f: { c: 0x23305c, l: .44, v: .14, tablas: 18, borde: 0xffffff } }],
    ['colegio', 'De cuadritos', 55, '🏫', { c: 0xffffff, m: 0, cinta: 0x2f7d5b, x: con(['bebe', 0xffffff], ['lazo', 0x2f7d5b], ['tiras', 0x2f7d5b]), f: { c: 0x2f7d5b, l: .46, v: .13, tablas: 16, rayas: [0x24634a, .055] } }],
    ['lana', 'Tejido calientito', 60, '🧶', { c: 0xc97a4a, m: 1, cinta: 0x8a4a2a, x: con(['volante', 0xf5e6d0]), f: { c: 0xc97a4a, l: .5, v: .08, rayas: [0xf5e6d0, .07], medias: 1 }, p: [0x5a3b2a, 0] }],
    ['safari', 'Exploradora', 60, '🧭', { c: 0xb99a63, m: 0, cinta: 0x5a3b24, x: con(['botones', 0x5a3b24], ['solapa', 0xa3854f]), f: { c: 0xb99a63, l: .46, v: .1 } }],
    // Largos y frescos
    ['playero', 'Playero largo', 70, '🏝️', { c: 0x24c3d3, m: 3, cinta: 0xffffff, f: { c: 0x24c3d3, l: .9, v: .15, degrada: 0xfff3c4, dibujo: 'flores', dc: [0xffffff, 0xff8c42] } }],
    ['campo', 'Campesino', 80, '🌾', { c: 0xfff6e6, m: 2, cinta: 0xc0553a, x: con(['volante', 0xfff6e6]), f: { c: 0xc0553a, l: .86, v: .17, capas: [0xc0553a, 0xd9784a, 0xf0a35e] } }],
    ['hippie', 'Paz y flores', 85, '☮️', { c: 0xff9f43, m: 4, cinta: 0x7a3fd0, x: con(['collar', [0xffffff, 0x24c3a5, 0xffd23f]]), f: { c: 0xff9f43, l: .82, v: .13, rayas: [0xffc46b, .09], dibujo: 'flores', dc: [0x7a3fd0, 0xffffff, 0x24c3a5] } }],
    ['cumbia', 'De cumbia', 160, '🪘', { c: 0xffffff, m: 2, cinta: 0xd7263d, x: con(['volante', 0xd7263d]), f: { c: 0xffffff, l: .9, v: .34, capas: [0xffffff, 0xd7263d, 0xffffff, 0xffd23f] } }],
    ['flamenco', 'De flamenco', 180, '💃', { c: 0xd7263d, m: 4, cinta: 0x1d1a22, x: con(['flor', 0xffffff]), f: { c: 0xd7263d, l: .92, v: .26, forma: 'sirena', capas: [0xd7263d, 0xd7263d, 0x1d1a22, 0xd7263d], dibujo: 'lunares', dc: [0xffffff] } }],
    ['oriente', 'Flor de cerezo', 170, '🌸', { c: 0xf6b6cb, m: 4, cinta: 0x7a2f55, x: con(['solapa', 0xffffff], ['faja', 0x7a2f55], ['lazoatras', 0x7a2f55]), f: { c: 0xf6b6cb, l: .93, v: .05, forma: 'recta', dibujo: 'flores', dc: [0xffffff, 0xe0578f] } }],
    // Deporte y baile
    ['tenis', 'De tenis', 60, '🎾', { c: 0xffffff, m: 3, cinta: 0x2fbf71, x: con(['linea', 0x2fbf71]), f: { c: 0xffffff, l: .36, v: .14, tablas: 18, borde: 0x2fbf71 } }],
    ['patinadora', 'Patinadora', 140, '⛸️', { c: 0x6a4fe0, m: 1, cinta: 0x9fe4ff, x: con(['gemas', [0xffffff, 0x9fe4ff]]), f: { c: 0x6a4fe0, l: .34, v: .19, degrada: 0x9fe4ff, dibujo: 'brillos', dc: [0xffffff] } }],
    ['ballet', 'Bailarina', 150, '🩰', { c: 0xff9ec4, m: 3, cinta: 0xffffff, x: con(['broche', 0xffffff]), f: { c: 0xffc4dc, l: .32, v: .36, forma: 'tutu', tules: [0xffd9e8, 0xffffff] } }],
    ['cisne', 'Cisne', 260, '🦢', { c: 0xffffff, m: 3, cinta: 0xd5dbe6, x: con(['gemas', [0xbfe9ff, 0xffffff]], ['hombros', 0xffffff]), f: { c: 0xffffff, l: .33, v: .38, forma: 'tutu', tules: [0xeaf6ff, 0xffffff], dibujo: 'brillos', dc: [0x9fd8ff] } }],
    // Enterizos
    ['overol', 'Overol de jean', 60, '🛠️', { c: 0xffd23f, m: 0, cinta: 0x3a62a8, x: con(['tiras', 0x4a78c4], ['peto', 0x4a78c4]), p: [0x4a78c4, 0] }],
    ['overolrosa', 'Overol rosado', 60, '🍬', { c: 0xffffff, m: 0, cinta: 0xe87aa5, x: con(['tiras', 0xff9ec4], ['peto', 0xff9ec4]), p: [0xff9ec4, 1] }],
    ['enterizo', 'Enterizo elegante', 110, '✨', { c: 0x1f6f6b, m: 3, cinta: 0xffd23f, x: con(['collar', 0xffd23f]), p: [0x1f6f6b, 3] }],
    ['pijama', 'Pijama de nubes', 40, '☁️', { c: 0xa9d4ff, m: 1, cinta: 0xa9d4ff, d: '☁️', x: con(['bebe', 0xffffff]), p: [0xa9d4ff, 0] }],
    ['gimnasia', 'De gimnasia', 90, '🤸', { c: 0xe0278a, m: 1, cinta: 0xe0278a, x: con(['gemas', [0xffffff, 0xffd23f]], ['linea', 0xffffff]), p: [0x2b1f5c, 0] }],
    // De fiesta
    ['fiesta', 'De fiesta', 160, '🎉', { c: 0xff4f9a, m: 3, cinta: 0xffd23f, x: con(['lazoatras', 0xffd23f]), f: { c: 0xff4f9a, l: .5, v: .24, enagua: 0xffd0e4, dibujo: 'brillos', dc: [0xffffff, 0xffe48a] } }],
    ['cumple', 'Cumpleañera', 180, '🎂', { c: 0xfff0f6, m: 2, cinta: 0xff70a6, x: con(['lazo', 0xff70a6]), f: { c: 0xfff0f6, l: .5, v: .26, capas: [0xffc4dc, 0xfff3b0, 0xbfeadd, 0xc9d8ff] } }],
    ['noche', 'Noche de estrellas', 300, '🌃', { c: 0x1b2255, m: 3, cinta: 0xc8d2e0, x: con(['collar', 0xe9f1ff]), f: { c: 0x1b2255, l: .92, v: .2, degrada: 0x5a4bd0, dibujo: 'estrellas', dc: [0xffe48a, 0xffffff] } }],
    ['rojogala', 'Gala roja', 350, '🌹', { c: 0xc3172f, m: 3, cinta: 0x8a0f20, x: con(['flor', 0xff6b81, .12, 1.36]), f: { c: 0xc3172f, l: .95, v: .22, forma: 'sirena' } }],
    ['esmeralda', 'Esmeralda', 380, '💚', { c: 0x0f8a5f, m: 4, cinta: 0xffd23f, x: con(['broche', 0xbfffe0]), f: { c: 0x0f8a5f, l: .95, v: .2, degrada: 0x35c98d, borde: 0xffd23f } }],
    ['quince', 'De quince', 500, '👑', { c: 0xb79cff, m: 2, cinta: 0xffffff, x: con(['gemas', [0xffffff, 0xffe48a]], ['collar', 0xffffff]), f: { c: 0xb79cff, l: .96, v: .42, capas: [0xb79cff, 0xc9b5ff, 0xdccfff, 0xefe8ff], dibujo: 'brillos', dc: [0xffffff] } }],
    // De cuento
    ['princesa', 'De princesa', 450, '👸', { c: 0xff8fc4, m: 2, cinta: 0xffd23f, x: con(['broche', 0xffffff]), f: { c: 0xff8fc4, l: .96, v: .38, borde: 0xffd23f, dibujo: 'corazones', dc: [0xffffff] } }],
    ['reinahielo', 'Reina del hielo', 520, '❄️', { c: 0x8fd8ff, m: 4, cinta: 0xffffff, x: con(['gemas', [0xffffff]], ['hombros', 0xe6f8ff]), f: { c: 0x8fd8ff, l: .96, v: .24, degrada: 0xffffff, dibujo: 'brillos', dc: [0xffffff, 0x4ab8ff] } }],
    ['hada', 'Hada del bosque', 400, '🧚', { c: 0x4fbf5f, m: 3, cinta: 0xff8fc4, x: con(['flor', 0xff8fc4]), f: { c: 0x4fbf5f, l: .44, v: .26, capas: [0x4fbf5f, 0x7ad66a, 0xb3ec8a], dibujo: 'flores', dc: [0xff8fc4, 0xffffff] } }],
    ['sirena', 'Sirenita del coral', 480, '🧜‍♀️', { c: 0xff8a7a, m: 3, cinta: 0x7be0d0, x: con(['broche', 0xffffff], ['collar', 0xffffff]), f: { c: 0x1fb5a5, l: .95, v: .26, forma: 'sirena', capas: [0x1fb5a5, 0x24c3b0, 0x35d3bd, 0x7be0d0, 0xb8f5e6] } }],
    ['arcoiris', 'Vestido arcoíris', 420, '🌈', { c: 0xffffff, m: 2, cinta: 0xff70a6, f: { c: 0xffffff, l: .6, v: .28, capas: [0xff5a6e, 0xffa43c, 0xffe14d, 0x4fd68a, 0x4ab8ff, 0x9d6bff] } }],
    ['mariposa', 'De mariposas', 460, '🦋', { c: 0x7a5cf0, m: 3, cinta: 0x26e0ff, x: con(['broche', 0x26e0ff]), f: { c: 0x7a5cf0, l: .7, v: .27, degrada: 0xff8fd0, borde: 0x26e0ff, dibujo: 'corazones', dc: [0xffe48a, 0x26e0ff] } }],
    ['oro', 'Vestido de oro', 900, '🏆', { c: 0xffc21a, m: 2, cinta: 0xffffff, x: con(['gemas', [0xffffff, 0xfff0a0]], ['hombros', 0xffe48a]), f: { c: 0xffc21a, l: .96, v: .34, degrada: 0xfff0b0, dibujo: 'brillos', dc: [0xffffff] } }],
    ['diamante', 'De mil diamantes', 1500, '💎', { c: 0xd9f6ff, m: 3, cinta: 0x7fdcff, x: con(['gemas', [0x7fdcff, 0xb28bff, 0xffffff]], ['collar', 0x7fdcff]), f: { c: 0xd9f6ff, l: .96, v: .4, degrada: 0x9fd8ff, enagua: 0xffffff, dibujo: 'brillos', dc: [0x5ab8ff, 0xb28bff, 0xffffff] } }]
  ], VESTIDOS);

  // ---------- 🩱 Faldas y pantalones ----------
  vende('pantalon', [
    ['f-rosa', 'Falda rosada', 0, 0xff8fb8, { c: 0xff8fb8, l: .42, v: .15 }],
    ['f-negra', 'Falda negra', 20, 0x2b2e3a, { c: 0x2b2e3a, l: .42, v: .12 }],
    ['f-jean', 'Falda de jean', 30, '👖', { c: 0x4a78c4, l: .4, v: .06, forma: 'recta', borde: 0x3a62a8, cinta: 0x2f4f8a }],
    ['f-tablas', 'Falda de tablas', 35, '🏫', { c: 0x23305c, l: .44, v: .14, tablas: 18, borde: 0xffffff }],
    ['f-cuadros', 'Falda de cuadros', 40, '🟥', { c: 0xc93756, l: .43, v: .13, tablas: 16, rayas: [0x8a1f3d, .055], cinta: 0x5a1428 }],
    ['f-lunares', 'Falda de lunares', 35, '⚪', { c: 0x2b2e3a, l: .46, v: .17, dibujo: 'lunares', dc: [0xffffff] }],
    ['f-flores', 'Falda de flores', 40, '🌼', { c: 0x8fd8ff, l: .48, v: .15, dibujo: 'flores', dc: [0xffffff, 0xff70a6] }],
    ['f-corazon', 'Falda de corazones', 45, '💕', { c: 0xffffff, l: .46, v: .17, dibujo: 'corazones', dc: [0xff2e6f, 0xff8fb8], borde: 0xff2e6f }],
    ['f-estrella', 'Falda estrellada', 50, '⭐', { c: 0x2b1f5c, l: .46, v: .17, dibujo: 'estrellas', dc: [0xffd23f, 0xffffff] }],
    ['f-tenis', 'Falda de tenis', 45, '🎾', { c: 0xffffff, l: .34, v: .13, tablas: 20, borde: 0x3a86ff, debajo: 0x3a86ff }],
    ['f-globo', 'Falda globo', 60, '🎈', { c: 0x24d3c3, l: .4, v: .17, forma: 'globo' }],
    ['f-tul', 'Falda de tul', 90, '🩰', { c: 0xffc4dc, l: .38, v: .32, forma: 'tutu', tules: [0xffe3ee, 0xffffff] }],
    ['f-tulmorado', 'Tul morado', 90, '💜', { c: 0xa98bff, l: .38, v: .32, forma: 'tutu', tules: [0xc9b5ff, 0xff9ede] }],
    ['f-volantes', 'Falda de volantes', 80, '🌊', { c: 0xff8c42, l: .5, v: .2, capas: [0xff6b4a, 0xff8c42, 0xffb84d] }],
    ['f-arcoiris', 'Falda arcoíris', 110, '🌈', { c: 0xffffff, l: .48, v: .22, capas: [0xff5a6e, 0xffa43c, 0xffe14d, 0x4fd68a, 0x4ab8ff, 0x9d6bff] }],
    ['f-larga', 'Falda larga', 60, '🌿', { c: 0x5a8f5a, l: .9, v: .13, borde: 0xe9dcb0 }],
    ['f-gitana', 'Falda de feria', 120, '🎪', { c: 0xd7263d, l: .9, v: .28, capas: [0xd7263d, 0xff8c42, 0xffd23f, 0x24c3a5], dibujo: 'lunares', dc: [0xffffff] }],
    ['f-galaxia', 'Falda galaxia', 140, '🪐', { c: 0x2b1f5c, l: .55, v: .2, degrada: 0xd04fc0, dibujo: 'brillos', dc: [0xffffff, 0x7fdcff] }],
    ['f-invierno', 'Falda con medias', 70, '❄️', { c: 0x8a3b52, l: .42, v: .11, medias: 1, debajo: 0x3a3442, borde: 0xf5e6d0 }],
    ['f-cuero', 'Falda rockera', 80, '🎸', { c: 0x1b1b22, l: .38, v: .1, medias: 1, debajo: 0x4a2f6b, cinta: 0xc8d2e0, tablas: 14 }],
    ['f-oro', 'Falda dorada', 260, '👑', { c: 0xffc21a, l: .5, v: .22, degrada: 0xfff0a0, dibujo: 'brillos', dc: [0xffffff] }]
  ], FALDAS);
  vende('pantalon', [
    ['campana', 'Jean de campana', 40, '👖', [0x3f66b0, 3]], ['campana-blanco', 'Campana blanco', 40, 0xf6f3ea, [0xf6f3ea, 3]], ['campana-flor', 'Campana violeta', 45, 0x8a5cd6, [0x8a5cd6, 3]],
    ['leggins', 'Leggins negros', 20, 0x23242e, [0x23242e, 0]], ['leggins-rosa', 'Leggins fucsia', 20, 0xe0278a, [0xe0278a, 0]], ['leggins-mar', 'Leggins aguamarina', 20, 0x1fb5a5, [0x1fb5a5, 0]],
    ['corto-rosa', 'Corto rosado', 15, '🩳', [0xff8fb8, 1]], ['corto-jean', 'Corto de jean', 25, '🩳', [0x4a78c4, 1]], ['corto-lila', 'Corto lila', 15, '🩳', [0xb79cff, 1]]
  ], PANTALON);

  // ---------- 👚 Blusas ----------
  vende('camisa', [
    ['b-blanca', 'Blusa blanca', 0, '🤍', [0xffffff, 2]], ['b-lazo', 'Blusa con lazo', 30, '🎀', [0xffd0e0, 2]], ['b-bebe', 'Cuello redondo', 30, '🌷', [0x8fc7ff, 0]], ['b-volante', 'Blusa de volantes', 40, '🌸', [0xfff3d6, 3]],
    ['b-campana', 'Mangas de campana', 45, '🔔', [0xc9a7ff, 4]], ['b-campesina', 'Blusa campesina', 50, '🌻', [0xfffaf0, 2]], ['b-lila', 'Lila sin mangas', 20, 0xb79cff, [0xb79cff, 3]], ['b-coral', 'Coral sin mangas', 20, 0xff7f6b, [0xff7f6b, 3]], ['b-menta', 'Menta sin mangas', 20, 0x9ff0cf, [0x9ff0cf, 3]],
    ['b-mariposa', 'De mariposa', 35, '🦋', [0xd9f0ff, 2, '🦋']], ['b-cereza', 'De cerezas', 35, '🍒', [0xffffff, 3, '🍒']], ['b-flor', 'De girasol', 35, '🌻', [0x8fd8ff, 0, '🌻']], ['b-conejo', 'De conejita', 35, '🐰', [0xffc4dc, 1, '🐰']], ['b-corona', 'De coronita', 40, '👑', [0xb79cff, 2, '👑']], ['b-sandia', 'De sandía', 35, '🍉', [0xbfffd0, 3, '🍉']],
    ['b-puntos', 'De botones', 40, '⚪', [0x2f9e8f, 1]], ['b-saco', 'Saquito de lana', 55, '🧶', [0xf0a3b8, 1]], ['b-chaqueta', 'Chaqueta de jean', 80, '🧥', [0x5a86cc, 1]], ['b-rosachic', 'Chaqueta elegante', 120, '👩‍💼', [0xe87aa5, 1]],
    ['b-deporte', 'Deportiva fucsia', 40, '🏃‍♀️', [0xe0278a, 3]], ['b-yoga', 'Deportiva morada', 40, '🧘‍♀️', [0x6a4fe0, 3]], ['b-gol', 'Fútbol 7', 45, '⚽', [0xffd23f, 0, '7', '#d7263d']], ['b-brillo', 'Blusa de brillos', 150, '✨', [0x3a2f7a, 3]], ['b-perlas', 'Blusa de perlas', 220, '🦪', [0xfdf6ee, 4]]
  ], CAMISAS);
  Object.assign(FORMAS.camisa, {
    'b-lazo': con(['lazo', 0xe0578f], ['bebe', 0xffffff]), 'b-bebe': con(['bebe', 0xffffff], ['botones', 0xffffff, 3]), 'b-volante': con(['volante', 0xffb3c8]), 'b-campana': con(['collar', 0xffffff]), 'b-campesina': con(['volante', 0xd7263d], ['faja', 0xd7263d, .955]),
    'b-coral': con(['flor', 0xffffff]), 'b-menta': con(['lazo', 0xffffff]), 'b-puntos': con(['botones', 0xffd23f], ['bebe', 0xe9fffa]), 'b-saco': con(['botones', 0xffffff], ['solapa', 0xffd9e3]), 'b-chaqueta': con(['solapa', 0x3f66a8], ['botones', 0xffd23f], ['linea', 0x3f66a8]),
    'b-rosachic': con(['solapa', 0xffffff], ['botones', 0xffd23f, 3], ['flor', 0xffffff, .13, 1.34]), 'b-deporte': con(['linea', 0xffffff]), 'b-yoga': con(['linea', 0x26e0ff]), 'b-brillo': con(['gemas', [0xffffff, 0x7fdcff, 0xff8fd0]]), 'b-perlas': con(['collar', 0xffffff, 13], ['lazo', 0x23242e, 1.25])
  });

  // ---------- 💇‍♀️ Peinados ----------
  const gorro = c => casquete(c, ladera(1.92, 1.72, 1.56), .034, .01), atras = c => [-.12, -.04, .05, .13].map(x => mechon(c, [[x, 1.97, .2], [x * 1.05, 2.045, .06], [x * .7, 2.0, -.16], [x * .3, 1.93, -.27]], .055)), rizo = (R, x, y, z, c) => ({ ...huevo(R, R, R, x, y, z, c, null, 9), pinta: hebras });
  const raya = (c, k = .055) => dos(s => [mechon(c, [[0, 2.02, .1], [s * .13, 1.985, .22], [s * .245, 1.89, .21], [s * .295, 1.76, .13]], k)]), liga = (x, y, z, c, r = .05) => huevo(r, r * .8, r, x, y, z, c, null, 8);
  const trenza = (c, l, n, R, cinta) => { const K = new THREE.CatmullRomCurve3(l.map(q => new THREE.Vector3(...q))), o = []; for (let i = 0; i < n; i++) { const p = K.getPointAt(i / (n - 1)), r = R * (1 - i / n * .4); o.push(...dos(s => ({ ...huevo(r * .8, r * 1.05, r * .85, p.x + s * r * .42, p.y + (s > 0 ? r * .4 : 0), p.z, c, [0, 0, s * .6], 8), pinta: hebras }))); } const f = K.getPointAt(1); if (cinta) o.push(liga(f.x, f.y - R * .5, f.z, cinta, R * .55), mechon(c, [[f.x, f.y - R * .6, f.z], [f.x, f.y - R * 1.6, f.z], [f.x, f.y - R * 2.6, f.z]], R * .6, 5)); return o; };
  const largo = (c, y, R = .11, ola = 0) => [-.25, -.15, -.05, .05, .15, .25].map((x, i) => mechon(c, [[x * .8, 1.96, -.12], [x * 1.12, 1.76, -.25 + Math.abs(x) * .3], [x * 1.12 + ola * (i % 2 ? 1 : -1), 1.52, -.28 + Math.abs(x) * .3], [x * 1.05 - ola * (i % 2 ? 1 : -1), y + .16, -.27 + Math.abs(x) * .3], [x * 1.02, y, -.25 + Math.abs(x) * .3]], R, 11));
  vende('peinado', [['mediacola', 'Media cola con lazo', 0, '🎀'], ['bob', 'Corte recto', 0, '💁‍♀️'], ['colaalta', 'Cola alta ondulada', 15, '🐎'], ['espiga', 'Trenza de lado', 20, '🌾'], ['corona-trenza', 'Corona de trenza', 25, '👑'], ['trenzalarga', 'Trenza larguísima', 30, '🪢'], ['rizoslargos', 'Rizos largos', 25, '🌀'], ['princesa', 'Recogido de gala', 40, '👸'], ['burbujas', 'Cola de burbujas', 30, '🫧'], ['colitasrizo', 'Colitas rizadas', 25, '🍭'], ['pixie', 'Cortico moderno', 15, '✂️'], ['monobajo', 'Moño de bailarina', 20, '🩰'], ['lacioflor', 'Largo con flores', 35, '🌺'], ['dostrenzas', 'Trenzas con lazos', 25, '👧']]);
  Object.assign(FORMAS.peinado, {
    mediacola: c => [gorro(c), ...raya(c), ...largo(c, 1.12), ...atras(c), ...moño(0, 1.93, -.33, 0xff5fa2, 2)],
    bob: c => [casquete(c, ladera(1.88, 1.56, 1.5), .042, .01), ...[-.2, -.12, -.04, .04, .12, .2].map(x => mechon(c, [[x * .6, 2.02, .08], [x * .9, 1.99, .22], [x * 1.02, 1.92, .285 - x * x], [x * 1.05, 1.85, .285 - x * x * 1.4]], .052)), ...[1.35, 1.75, 2.15, 2.55, 2.95].flatMap(a => dos(s => mechon(c, [[s * S(a) * .22, 1.95, C(a) * .2], [s * S(a) * .335, 1.76, C(a) * .31], [s * S(a) * .345, 1.56, C(a) * .32], [s * S(a) * .315, 1.47, C(a) * .28]], .085)))],
    colaalta: c => [gorro(c), ...atras(c), liga(0, 2.1, -.2, 0xffd23f, .075), mechon(c, [[0, 2.1, -.2], [0, 2.16, -.38], [.05, 1.9, -.5], [-.05, 1.6, -.46], [.05, 1.28, -.42]], .14, 12), mechon(c, [[.03, 2.1, -.22], [.09, 2.08, -.4], [.11, 1.78, -.47], [.04, 1.45, -.44]], .1, 10), mechon(c, [[-.03, 2.1, -.22], [-.1, 2.08, -.4], [-.1, 1.78, -.45], [-.04, 1.4, -.44]], .1, 10)],
    espiga: c => [gorro(c), ...raya(c), ...atras(c), mechon(c, [[-.1, 1.9, -.26], [.12, 1.78, -.3], [.28, 1.62, -.16]], .13), ...trenza(c, [[.3, 1.6, -.1], [.33, 1.45, .04], [.26, 1.28, .16], [.23, 1.1, .2]], 7, .07, 0x24c3a5)],
    'corona-trenza': c => [gorro(c), ...raya(c, .04), ...largo(c, 1.2, .1), ...vuelta(18, (a, i) => [{ ...huevo(.058, .05, .05, S(a) * .3, 2.0 + C(a) * -.03, C(a) * .285 - .01, c, [0, a, i % 2 ? .6 : -.6], 8), pinta: hebras }]), ...[-.7, 0, .7].map(a => liga(S(a) * .33, 2.03, C(a) * .32, [0xffffff, 0xffb3d1, 0xffffff][Math.round(a) + 1], .032))],
    trenzalarga: c => [gorro(c), ...raya(c), ...atras(c), mechon(c, [[0, 1.96, -.24], [0, 1.82, -.33], [0, 1.68, -.34]], .15), ...trenza(c, [[0, 1.68, -.36], [0, 1.4, -.37], [0, 1.1, -.4], [.02, .72, -.4]], 12, .088, 0xff5fa2)],
    rizoslargos: c => [gorro(c), ...raya(c), ...[1.15, 1.6, 2.05, 2.5, 2.95].flatMap((a, k) => dos(s => [...Array(7)].map((_, i) => rizo(.088 - i * .003, s * (S(a) * (.31 + .03 * S(i * 2 + k)) ), 1.86 - i * .105, C(a) * .3 + .018 * C(i * 2.2), c)))) ],
    princesa: c => [gorro(c), ...atras(c), rizo(.16, 0, 2.06, -.24, c), rizo(.1, .13, 2.0, -.26, c), rizo(.1, -.13, 2.0, -.26, c), rizo(.09, 0, 1.9, -.33, c), ...dos(s => mechon(c, [[s * .24, 1.9, .16], [s * .31, 1.74, .15], [s * .27, 1.6, .16], [s * .32, 1.46, .14]], .028, 10)), ...vuelta(7, a => [liga(S(a) * .15, 2.1 + C(a) * .1, -.3 - .06 * C(a), 0xffffff, .02)])],
    burbujas: c => [gorro(c), ...atras(c), liga(0, 2.02, -.28, 0xff5fa2, .06), ...[0, 1, 2, 3, 4].flatMap(i => [rizo(.105 - i * .008, 0, 1.96 - i * .17, -.4 - S(i * .8) * .05, c), liga(0, 1.87 - i * .17, -.4 - S(i * .8) * .05, [0x26e0ff, 0xffd23f, 0xff5fa2][i % 3], .045)])],
    colitasrizo: c => [gorro(c), ...raya(c), ...dos(s => [...moño(s * .31, 1.97, -.04, 0xff5fa2, 1.1), ...[0, 1, 2, 3, 4].map(i => rizo(.105 - i * .011, s * (.42 + S(i * 1.7) * .035), 1.9 - i * .125, -.05 + C(i * 1.7) * .03, c))])],
    pixie: c => [casquete(c, ladera(1.9, 1.74, 1.55), .036, .014), ...[0, 1, 2, 3, 4].map(i => mechon(c, [[-.12 + i * .01, 2.02, .18 - i * .08], [0, 2.075, .2 - i * .08], [.14, 2.03, .22 - i * .08], [.26 - i * .004, 1.88 + i * .008, .2 - i * .07]], .06)), ...dos(s => mechon(c, [[s * .285, 1.86, .08], [s * .305, 1.76, .09], [s * .285, 1.65, .11]], .03))],
    monobajo: c => [gorro(c), ...raya(c, .045), ...atras(c), rizo(.14, 0, 1.76, -.36, c), { g: new THREE.TorusGeometry(.125, .035, 8, 18), p: [0, 1.76, -.33], c, pinta: hebras }, ...vuelta(8, a => [liga(S(a) * .16, 1.76 + C(a) * .16, -.36, 0xffffff, .024)])],
    lacioflor: c => [gorro(c), ...raya(c), ...dos(s => mechon(c, [[s * .24, 1.9, .1], [s * .32, 1.7, .08], [s * .31, 1.4, .1], [s * .28, 1.14, .12]], .07)), ...largo(c, 1.02), ...[[.3, 1.9, .12, 0xff5fa2], [.32, 1.78, .1, 0xffffff], [-.02, 1.7, -.36, 0xffffff], [.1, 1.45, -.36, 0xff5fa2], [-.12, 1.35, -.35, 0xffd23f]].flatMap(([x, y, z, q]) => vuelta(5, a => [huevo(.024, .024, .02, x + S(a) * .032, y + C(a) * .032, z, q, null, 6)]).concat(huevo(.02, .02, .026, x, y, z, 0xffc21a, null, 6)))],
    dostrenzas: c => [gorro(c), ...raya(c), ...dos(s => [...trenza(c, [[s * .31, 1.68, -.02], [s * .34, 1.5, .04], [s * .29, 1.3, .12], [s * .25, 1.12, .16]], 7, .062, 0), ...moño(s * .25, 1.08, .18, 0xee4266, 1)])]
  });

  // ---------- 🎀 Para la cabeza ----------
  const diadema = (c, k = .024) => ({ g: new THREE.TorusGeometry(.345, k, 7, 22, Math.PI), p: [0, 1.75, .03], c, r: [-.12, 0, 0] }), rosa = (x, y, z, c, r = .045) => [...vuelta(5, a => [huevo(r * .75, r * .75, r * .5, x + S(a) * r, y + C(a) * r, z, c, null, 7)]), huevo(r * .55, r * .55, r * .7, x, y, z + r * .2, 0xffd23f, null, 6)];
  vende('cabeza', [['balaca', 'Balaca rosada', 0, '🌸'], ['balaca-lazo', 'Balaca con moño', 20, '🎀'], ['balaca-perla', 'Balaca de perlas', 45, '⚪'], ['mono-gigante', 'Moño gigante', 40, '🎁'], ['flor-pelo', 'Flor en el pelo', 20, '🌺'], ['ganchos', 'Ganchitos de colores', 15, '🌈'], ['mariposas', 'Ganchos mariposa', 35, '🦋'], ['panoleta', 'Pañoleta', 30, '🧣'], ['boina', 'Boina', 40, '🎨'], ['pamela', 'Pamela de playa', 60, '👒'], ['campanita', 'Sombrero con flor', 55, '🌷'], ['tiara', 'Tiara de princesa', 180, '👸'], ['tiara-hielo', 'Tiara de hielo', 240, '❄️'], ['velo', 'Velo de hada', 160, '🧚'], ['visera', 'Visera deportiva', 25, '🎾'], ['osita', 'Orejitas de osita', 35, '🧸'], ['conchas', 'Corona de conchas', 90, '🐚'], ['girasoles', 'Corona de girasoles', 50, '🌻']]);
  Object.assign(FORMAS.cabeza, {
    balaca: () => [diadema(0xff8fb8, .032)], 'balaca-lazo': () => [diadema(0xffffff), ...moño(.17, 2.08, .06, 0xee4266, 1.9)], 'balaca-perla': () => [diadema(0xffe9c4, .018), ...[...Array(13)].map((_, i) => { const a = (i - 6) * .22; return huevo(.03, .03, .03, S(a) * .355, 1.75 + C(a) * .355, .0, 0xffffff, null, 8); })],
    'mono-gigante': () => [diadema(0xff5fa2), ...moño(0, 2.2, -.02, 0xff5fa2, 4)], 'flor-pelo': () => rosa(.28, 1.94, .15, 0xff4f7a, .062), ganchos: () => dos(s => [0, 1, 2].map(i => caja(.1, .03, .03, s * (.235 + i * .035), 2.01 - i * .06, .262 - i * .03, [0xff5fa2, 0xffd23f, 0x26c6da][i], [0, s * .7, -s * .55], .008))),
    mariposas: () => [[.25, 1.98, .14, 0x9b5de5], [-.26, 1.96, .13, 0x26c6da], [.1, 2.09, .12, 0xff70a6]].flatMap(([x, y, z, c]) => [...dos(s => [huevo(.042, .034, .01, x + s * .034, y + .016, z, c, [-.5, 0, s * .5], 8), huevo(.026, .024, .01, x + s * .026, y - .022, z + .01, c, [-.5, 0, 0], 7)]), huevo(.008, .036, .012, x, y, z + .008, 0x2b2e3a, [-.5, 0, 0], 6)]),
    'panoleta': () => [casco(.352, 1.87, -.02, 0xd7263d, .9, 1.45), ...[0, 1, 2, 3, 4, 5, 6].map(i => { const a = -1.1 + i * .37; return huevo(.022, .022, .022, S(a) * .325, 2.0, C(a) * .325 - .02, 0xffffff, null, 6); }), ...moño(0, 1.76, -.35, 0xd7263d, 1.6)],
    boina: () => [{ g: new THREE.SphereGeometry(.42, 20, 10).scale(1.05, .33, 1), p: [.08, 2.03, -.02], c: 0x8a1f3d, r: [0, 0, -.14] }, aro(.325, .03, 0, 1.94, -.01, 0x6e1530, [A, 0, 0]), cil(.014, .018, .07, .1, 2.18, -.02, 0x6e1530, null, 6)],
    pamela: () => [{ g: new THREE.CylinderGeometry(.78, .82, .035, 28).scale(1, 1, 1), p: [0, 1.96, 0], c: 0xfff0cf, r: [.06, 0, 0] }, casco(.33, 1.94, 0, 0xfff0cf, .95), cil(.342, .35, .08, 0, 2.02, 0, 0x24c3d3, null, 24), ...moño(.0, 2.02, -.37, 0x24c3d3, 1.8)],
    campanita: () => [casco(.37, 1.88, -.01, 0xd9a7c7, .98, 1.65), { g: new THREE.CylinderGeometry(.4, .47, .1, 24), p: [0, 1.87, 0], c: 0xd9a7c7 }, cil(.383, .39, .06, 0, 1.95, 0, 0x7a3f63, null, 24), ...rosa(.27, 1.98, .29, 0xffffff, .05)],
    tiara: () => [aro(.325, .02, 0, 1.98, 0, 0xffd23f, [A - .12, 0, 0]), ...[-2, -1, 0, 1, 2].flatMap(i => [cono(.045, .2 - Math.abs(i) * .035, S(i * .34) * .325, 2.09 - Math.abs(i) * .018, C(i * .34) * .325 - .02, 0xffd23f, [-.12, 0, 0], 5), huevo(.024, .024, .024, S(i * .34) * .325, 2.2 - Math.abs(i) * .036, C(i * .34) * .325 - .03, i % 2 ? 0x7fdcff : 0xff5fa2, null, 7)])],
    'tiara-hielo': () => [aro(.325, .018, 0, 1.98, 0, 0xe6f8ff, [A - .12, 0, 0]), ...[-3, -2, -1, 0, 1, 2, 3].map(i => ({ g: new THREE.OctahedronGeometry(.07).scale(.6, 2.3 - Math.abs(i) * .4, .5), p: [S(i * .3) * .325, 2.12 - Math.abs(i) * .022, C(i * .3) * .325 - .02], c: i % 2 ? 0xffffff : 0x7fd0ff }))],
    velo: () => [...FORMAS.cabeza.flores().map((q, i) => ({ ...q, c: [0xffffff, 0xb3ec8a, 0xffb3d1][i % 3] })), { ...caja(.56, .95, .02, 0, 1.5, -.4, 0xe9fff0, [.12, 0, 0], .008) }], visera: () => [aro(.335, .04, 0, 1.95, -.01, 0xffffff, [A, 0, 0]), caja(.5, .035, .3, 0, 1.94, .4, 0xff5fa2, [.1, 0, 0], .015)],
    osita: () => [diadema(0x8a5a34), ...dos(s => [bola(.105, s * .23, 2.1, 0, 0xb98350, 2), bola(.062, s * .23, 2.1, .066, 0xffc4dc, 2)])], conchas: () => [aro(.33, .018, 0, 1.98, 0, 0xffe9c4, [A - .1, 0, 0]), ...[-2, -1, 0, 1, 2].map(i => ({ g: new THREE.ConeGeometry(.07, .12, 9).scale(1, 1, .4).rotateX(Math.PI), p: [S(i * .42) * .335, 2.05, C(i * .42) * .335], c: [0xff9e8a, 0xffffff, 0xffc4a8][Math.abs(i)] })), ...[-1.5, -.5, .5, 1.5].map(i => huevo(.028, .028, .028, S(i * .42) * .345, 2.0, C(i * .42) * .345, 0xffffff, null, 8))],
    girasoles: () => vuelta(8, a => [...vuelta(7, b => [huevo(.03, .03, .018, S(a) * .34 + S(b) * .045 * C(a), 2.0 + C(b) * .045, C(a) * .34 - S(b) * .045 * S(a), 0xffc21a, null, 5)]), huevo(.032, .032, .032, S(a) * .355, 2.0, C(a) * .355, 0x6b3f1f, null, 7)])
  });
  Ropa.sueltos.push('balaca', 'balaca-lazo', 'balaca-perla', 'mono-gigante', 'flor-pelo', 'ganchos', 'mariposas', 'tiara', 'tiara-hielo', 'velo', 'visera', 'osita', 'conchas', 'girasoles');

  // ---------- 👓 Gafas y pintura de fiesta ----------
  vende('lentes', [['gatuna', 'Gafas de gatita', 35, '🐈'], ['rosadas', 'Gafas rosadas', 25, '🌸'], ['flor', 'Gafas de flor', 45, '🌼'], ['grandes', 'Gafas grandes de sol', 40, '🌞']]);
  Object.assign(FORMAS.lentes, {
    gatuna: () => [...dos(s => [aro(.098, .02, s * .14, 1.765, .31, 0x8a1f5a), cono(.03, .1, s * .245, 1.845, .295, 0x8a1f5a, [0, 0, -s * .9], 5), caja(.02, .02, .3, s * .31, 1.79, .14, 0x8a1f5a)]), caja(.07, .02, .02, 0, 1.785, .32, 0x8a1f5a)],
    rosadas: () => [...dos(s => [cil(.098, .098, .02, s * .14, 1.765, .305, 0xffb3d1, [A, 0, 0], 18), aro(.1, .016, s * .14, 1.765, .312, 0xff5fa2), caja(.02, .02, .3, s * .31, 1.79, .14, 0xff5fa2)]), caja(.07, .02, .02, 0, 1.785, .32, 0xff5fa2)],
    flor: () => [...dos(s => [...vuelta(6, a => [huevo(.05, .05, .018, s * .145 + S(a) * .07, 1.77 + C(a) * .07, .3, 0xffffff, null, 8)]), cil(.055, .055, .03, s * .145, 1.77, .312, 0xffb52e, [A, 0, 0], 14)]), caja(.62, .022, .03, 0, 1.79, .28, 0xffffff)],
    grandes: () => [...dos(s => [huevo(.125, .11, .03, s * .145, 1.765, .3, 0x3a2438, null, 12), caja(.025, .025, .3, s * .315, 1.79, .14, 0x3a2438)]), caja(.08, .025, .025, 0, 1.79, .315, 0x3a2438)]
  });
  vende('pintura', [['brillitos', 'Brillitos', 20, '✨'], ['florecitas', 'Florecitas', 20, '🌼'], ['hada', 'Carita de hada', 35, '🧚'], ['sirena', 'Escamas de sirena', 35, '🧜‍♀️']]);
  const peca = (x, y, r, c) => huevo(r, r, .006, x, y, .272 - Math.max(0, Math.abs(x) - .1) ** 2 * 2.6, c, [0, x * 2.2, 0], 7);
  Object.assign(FORMAS.pintura, {
    brillitos: () => dos(s => [[.14, 1.675, 0xffe48a], [.18, 1.69, 0xffffff], [.215, 1.67, 0xffb3e0], [.165, 1.65, 0xbfe9ff], [.2, 1.645, 0xffe48a]].map(([x, y, c]) => peca(s * x, y, .013, c))), florecitas: () => dos(s => [...vuelta(5, a => [peca(s * .185 + S(a) * .025, 1.655 + C(a) * .025, .017, 0xff70a6)]), peca(s * .185, 1.655, .016, 0xffe14d)]),
    hada: () => dos(s => [0, 1, 2, 3, 4].map(i => peca(s * (.23 + S(i * .7) * .012), 1.84 - i * .042, .016 - Math.abs(i - 2) * .002, [0xb28bff, 0xff8fd0, 0x7be0d0][i % 3]))), sirena: () => dos(s => [[.16, 1.685], [.2, 1.69], [.18, 1.66], [.22, 1.665], [.2, 1.635]].map(([x, y], i) => peca(s * x, y, .021, [0x24c3b0, 0x5a8fe8, 0x9d6bff][i % 3])))
  });

  // ---------- 👠 Zapatos: [forma, [adorno, color]] ----------
  vende('zapato', [
    ['bal-rosa', 'Baletas rosadas', 0, 0xff8fb8, ['baleta', ['lazo', 0xffffff]]], ['bal-negra', 'Baletas negras', 20, 0x23242e, ['baleta', ['lazo', 0xffffff]]], ['bal-roja', 'Zapatitos rojos', 30, '👠', ['baleta', ['corazon', 0xffffff]]], ['bal-lila', 'Baletas lila', 25, 0xb79cff, ['baleta', ['flor', 0xffffff]]], ['bal-plata', 'Zapatos de plata', 70, '🪩', ['baleta', ['gema', 0x7fdcff]]], ['bal-cristal', 'Zapatos de cristal', 260, '🥿', ['baleta', ['gema', 0xffffff]]], ['bal-ballet', 'Zapatillas de ballet', 50, '🩰', ['baleta', ['lazo', 0xffd9e8]]],
    ['san-cafe', 'Sandalias', 20, '👡', ['sandalia', ['nada', 0x8a5230]]], ['san-flor', 'Sandalias de flor', 35, '🌼', ['sandalia', ['flor', 0xffffff]]], ['san-mar', 'Sandalias de playa', 25, '🏖️', ['sandalia', ['corazon', 0xffd23f]]], ['san-oro', 'Sandalias doradas', 90, '✨', ['sandalia', ['gema', 0xffd23f]]],
    ['bot-cafe', 'Botas altas café', 60, '👢', ['alta', ['nada', 0x5a321c]]], ['bot-negra', 'Botas altas negras', 60, 0x1d1f28, ['alta', ['nada', 0x3a3c4a]]], ['bot-rosa', 'Botas rosadas', 70, '🌷', ['alta', ['lazo', 0xffffff]]], ['bot-nieve', 'Botas de peluche', 75, '🐑', ['alta', ['pompon', 0xffffff]]], ['bot-blanca', 'Botas de patinadora', 80, '⛸️', ['alta', ['nada', 0x9fe4ff]]],
    ['ten-rosa', 'Tenis de caña rosados', 40, '👟', ['cana', ['nada', 0xffffff]]], ['ten-negro', 'Tenis de caña negros', 40, 0x2b2e3a, ['cana', ['nada', 0xffffff]]], ['ten-arco', 'Tenis arcoíris', 65, '🌈', ['cana', ['corazon', 0xff5fa2]]], ['ten-lila', 'Tenis de estrella', 50, '⭐', ['cana', ['nada', 0xffd23f]]]
  ], CALZADO);
  Object.assign(ZAPATO, { 'bal-roja': 0xd7263d, 'bal-plata': 0xd5dfec, 'bal-cristal': 0xbfeaff, 'bal-ballet': 0xffc4d6, 'san-cafe': 0xb98350, 'san-flor': 0x24c3a5, 'san-mar': 0xff7f6b, 'san-oro': 0xffc21a, 'bot-cafe': 0x8a5230, 'bot-rosa': 0xff8fb8, 'bot-nieve': 0xe9d3b8, 'bot-blanca': 0xffffff, 'ten-rosa': 0xff70a6, 'ten-arco': 0x6fb4ff, 'ten-lila': 0xa98bff });

  // ---------- 👜 Bolsos, alas y más ----------
  const correa = c => [tubo([[-.2, 1.42, .02], [-.08, 1.3, frente(.08, 1.3) + .014], [.12, 1.08, frente(.12, 1.08) + .016], [.27, .93, .13]], .013, c, 14, 5), tubo([[-.2, 1.42, .0], [-.08, 1.3, -.2], [.12, 1.08, -.2], [.28, .93, -.08]], .013, c, 12, 5)];
  vende('espalda', [['bolso-rojo', 'Bolso rojo', 30, '👜'], ['bolso-corazon', 'Bolsito corazón', 50, '💗'], ['bolso-gato', 'Bolsito gatito', 55, '🐱'], ['bolso-playa', 'Bolso de playa', 45, '🧺'], ['bolso-gala', 'Bolsito de gala', 120, '👛'], ['mochila-flor', 'Mochila de flores', 40, '🌸'], ['mochila-uni', 'Mochila unicornio', 80, '🦄'], ['lazo-gigante', 'Lazo gigante', 70, '🎀'], ['alas-hada', 'Alas de hada', 200, '🧚'], ['capa-rosa', 'Capa de reina', 260, '👑']]);
  const mochila = (c, d, f) => () => [caja(.42, .46, .2, 0, 1.16, -.27, c, null, .09), caja(.3, .18, .09, 0, 1.05, -.38, d, null, .04), ...dos(s => caja(.065, .46, .045, s * .17, 1.2, .175, d, null, .015)), ...f()];
  Object.assign(FORMAS.espalda, {
    'bolso-rojo': () => [...correa(0x8a0f20), caja(.1, .2, .26, .335, .86, .02, 0xd7263d, null, .035), caja(.11, .09, .27, .336, .925, .02, 0xb01c30, null, .03), huevo(.02, .02, .02, .395, .89, .02, 0xffd23f, null, 7)],
    'bolso-corazon': () => [...correa(0xffffff), ...[-1, 1].map(s => huevo(.05, .075, .075, .335, .9, .02 + s * .058, 0xff4f7a, null, 10)), caja(.09, .15, .15, .335, .855, .02, 0xff4f7a, [A / 2, 0, 0], .03)],
    'bolso-gato': () => [...correa(0x23242e), huevo(.055, .11, .125, .34, .87, .02, 0x3a3442, null, 12), ...[-1, 1].flatMap(s => [cono(.04, .08, .34, .98, .02 + s * .07, 0x3a3442, null, 4), huevo(.012, .02, .016, .39, .89, .02 + s * .045, 0xffe14d, null, 6)]), huevo(.012, .01, .012, .398, .86, .02, 0xff8fb8, null, 6)],
    'bolso-playa': () => [...correa(0xffffff), cil(.13, .1, .24, .36, .83, .02, 0xe0b46a, null, 14), aro(.13, .018, .36, .95, .02, 0xffffff, [A, 0, 0]), huevo(.05, .05, .05, .36, .98, .06, 0xff8c42, null, 8), caja(.06, .16, .06, .34, 1.0, -.03, 0x24c3d3, null, .02)],
    'bolso-gala': () => [...correa(0xffd23f), caja(.075, .13, .22, .33, .88, .02, 0xffc21a, null, .03), { g: new THREE.OctahedronGeometry(.032), p: [.372, .89, .02], c: 0xffffff }],
    'mochila-flor': mochila(0xffb3d1, 0xff70a6, () => [...vuelta(6, a => [huevo(.05, .05, .02, S(a) * .07, 1.25 + C(a) * .07, -.38, 0xffffff, null, 8)]), huevo(.045, .045, .03, 0, 1.25, -.385, 0xffd23f, null, 8)]), 'mochila-uni': mochila(0xffffff, 0xe6d9ff, () => [cono(.045, .2, 0, 1.5, -.28, 0xffc21a), ...dos(s => [cono(.05, .11, s * .13, 1.44, -.27, 0xffffff, [0, 0, -s * .2], 4), huevo(.02, .028, .012, s * .09, 1.24, -.372, 0x23242e, null, 7)]), ...[0xff5fa2, 0xffe14d, 0x4ab8ff, 0x9d6bff].map((c, i) => bola(.05, .19, 1.38 - i * .08, -.33, c, 1))]),
    'lazo-gigante': () => [...moño(0, 1.12, -.26, 0xff5fa2, 3.6), ...dos(s => caja(.1, .5, .025, s * .09, .8, -.32, 0xff5fa2, [.14, 0, s * .2], .01))],
    'alas-hada': () => dos(s => [{ g: new THREE.SphereGeometry(.34, 14, 8).scale(.8, 1.35, .05).rotateZ(-s * .75), p: [s * .45, 1.62, -.31], c: 0xbff5e6 }, { g: new THREE.SphereGeometry(.24, 14, 8).scale(.75, 1.3, .06).rotateZ(-s * 2.2), p: [s * .36, 1.02, -.31], c: 0xffd0ee }, ...[0, 1, 2].map(i => ({ g: new THREE.OctahedronGeometry(.03), p: [s * (.36 + i * .17), 1.52 + i * .16, -.335], c: 0xffffff }))]),
    'capa-rosa': () => [caja(.78, 1.15, .05, 0, .88, -.33, 0xd04f90, [.16, 0, 0], .024), caja(.8, .13, .1, 0, .34, -.43, 0xffffff, null, .04), caja(.6, .15, .48, 0, 1.42, 0, 0xffffff, null, .07), ...[-.25, 0, .25].map(x => ({ g: new THREE.OctahedronGeometry(.03), p: [x, .95, -.36], c: 0xffd23f }))]
  });

  // ---------- 🎁 Conjuntos ----------
  CONJUNTOS.push(
    ['ch-verano', 'Día de sol', '🌻', { vestido: 'sol', peinado: 'mediacola', cabeza: 'pamela', lentes: 'grandes', zapato: 'san-flor', espalda: 'bolso-playa' }], ['ch-picnic', 'Picnic de fresas', '🍓', { vestido: 'fresa', cabeza: 'balaca-lazo', lentes: 'nada', zapato: 'bal-roja', espalda: 'bolso-rojo' }],
    ['ch-colegio', 'Primer día de clase', '🏫', { camisa: 'b-lazo', pantalon: 'f-tablas', cabeza: 'balaca', lentes: 'redondas', zapato: 'bal-negra', espalda: 'mochila-flor' }], ['ch-paseo', 'Paseo en la ciudad', '🛍️', { camisa: 'b-chaqueta', pantalon: 'campana', cabeza: 'boina', lentes: 'nada', zapato: 'ten-lila', espalda: 'bolso-corazon' }],
    ['ch-rock', 'Estrella de rock', '🎸', { camisa: 'rock', pantalon: 'f-cuero', cabeza: 'mariposas', lentes: 'gatuna', zapato: 'bot-negra', espalda: 'guitarra' }], ['ch-tenista', 'Tenista', '🎾', { vestido: 'tenis', cabeza: 'visera', peinado: 'colaalta', lentes: 'nada', zapato: 'ten-rosa', espalda: 'nada' }],
    ['ch-atleta', 'Atleta veloz', '🏃‍♀️', { camisa: 'b-deporte', pantalon: 'leggins', cabeza: 'banda', lentes: 'nada', zapato: 'verdes', espalda: 'nada' }], ['ch-goleadora', 'Goleadora', '⚽', { camisa: 'b-gol', pantalon: 'corto-rojo', peinado: 'colaalta', cabeza: 'nada', lentes: 'nada', zapato: 'verdes', espalda: 'balon' }],
    ['ch-gimnasta', 'Gimnasta', '🤸', { vestido: 'gimnasia', peinado: 'monobajo', cabeza: 'nada', lentes: 'nada', zapato: 'blancos', espalda: 'nada' }], ['ch-bailarina', 'Gran bailarina', '🩰', { vestido: 'ballet', peinado: 'monobajo', cabeza: 'nada', lentes: 'nada', zapato: 'bal-ballet', espalda: 'nada' }],
    ['ch-patin', 'Patinaje sobre hielo', '⛸️', { vestido: 'patinadora', peinado: 'princesa', cabeza: 'nada', lentes: 'nada', zapato: 'bot-blanca', espalda: 'nada' }], ['ch-cumbia', 'Reina de la cumbia', '🪘', { vestido: 'cumbia', peinado: 'monobajo', cabeza: 'flor-pelo', lentes: 'nada', zapato: 'san-cafe', espalda: 'nada' }],
    ['ch-cumple', 'Mi cumpleaños', '🎂', { vestido: 'cumple', cabeza: 'mono-gigante', lentes: 'nada', zapato: 'bal-lila', espalda: 'globos' }], ['ch-gala', 'Alfombra roja', '🌹', { vestido: 'rojogala', peinado: 'princesa', cabeza: 'nada', lentes: 'nada', zapato: 'san-oro', espalda: 'bolso-gala' }],
    ['ch-hada', 'Hada del bosque', '🧚', { vestido: 'hada', pintura: 'hada', cabeza: 'velo', lentes: 'nada', zapato: 'san-flor', espalda: 'alas-hada' }], ['ch-sirena', 'Tesoro del mar', '🧜‍♀️', { vestido: 'sirena', pintura: 'sirena', peinado: 'rizoslargos', cabeza: 'conchas', lentes: 'nada', zapato: 'san-mar', espalda: 'nada' }],
    ['ch-princesa', 'Princesa', '👸', { vestido: 'princesa', cabeza: 'tiara', lentes: 'nada', zapato: 'bal-cristal', espalda: 'nada' }], ['ch-hielo', 'Reina del hielo', '❄️', { vestido: 'reinahielo', peinado: 'espiga', cabeza: 'tiara-hielo', lentes: 'nada', zapato: 'bal-cristal', espalda: 'nada' }],
    ['ch-reina', 'Reina de Dylandia', '👑', { vestido: 'oro', cabeza: 'corona', lentes: 'nada', zapato: 'san-oro', espalda: 'capa-rosa' }]
  );
})();
