'use strict';
// Los premios únicos de los Desafíos: no se venden ni salen en los retos, solo se ganan con medallas.
// PREMIO_D: por cada desafío, `medalla` se gana con la primera medalla (cualquiera) y `oro` con la primera de oro. `todo` se gana con una de oro en cada desafío.
// Un premio es [clase, qué, nombre, dibujo], como en premios.js. Clases: ropa ('grupo:id') y mascota (id).
const PREMIO_D = {
  d_fisica: { medalla: ['ropa', 'cabeza:laurel', 'Corona de laurel', '🌿'], oro: ['ropa', 'espalda:antorcha', 'Antorcha de campeón', '🔥'] },
  d_mente: { medalla: ['ropa', 'lentes:inventor', 'Gafas de inventor', '🔬'], oro: ['mascota', 'sabia', 'Tortuga Sabia', '🐢'] },
  d_reflejos: { medalla: ['ropa', 'zapato:rayo', 'Zapatos de rayo', '⚡'], oro: ['ropa', 'espalda:rayo', 'Alas de rayo', '🌩️'] },
  d_mascotas: { medalla: ['ropa', 'cabeza:orejitas', 'Gorra con orejitas', '🐾'], oro: ['mascota', 'capitan', 'Capitán, el perro campeón', '🐕'] },
  d_espacio: { medalla: ['ropa', 'cabeza:antenas', 'Antenas de marciano', '👽'], oro: ['ropa', 'cabeza:saturno', 'Planeta con anillo', '🪐'] },
  d_marcial: { medalla: ['ropa', 'cabeza:cinta', 'Cinta de maestro', '🥋'], oro: ['mascota', 'maestro', 'Maestro Panda', '🐼'] },
  d_sorpresa: { medalla: ['ropa', 'cabeza:dado', 'Sombrero de dado', '🎲'], oro: ['ropa', 'espalda:regalo', 'Regalo con estrellas', '🎁'] },
  todo: ['ropa', 'cabeza:campeones', 'Corona de campeones', '👑']
};
(() => {
  const { FORMAS, ZAPATO, casco, cil, aro, cono } = Ropa.piezas, A = Math.PI / 2, mas = (g, l) => ROPA[g].cosas.push(...l.map(([id, n, ico]) => [id, n, PREMIO, ico])), par = f => [1, -1].flatMap(f), gira = (n, f) => [...Array(n)].map((_, i) => f(i, Math.sin(i * 2 * Math.PI / n), Math.cos(i * 2 * Math.PI / n)));
  const hoja = (x, y, z, r, c) => ({ g: new THREE.SphereGeometry(.1, 8, 6).scale(.55, 1.35, .3), p: [x, y, z], c, r }), rayo = (s, x, y, z, k) => [caja(.12 * k, .42 * k, .05, x, y + .2 * k, z, 0xffd23f, [0, 0, -s * .5], .015), caja(.3 * k, .09 * k, .05, x, y, z, 0xffe67a, null, .015), caja(.1 * k, .42 * k, .05, x + s * .06 * k, y - .2 * k, z, 0xffb400, [0, 0, -s * .5], .015)];
  mas('cabeza', [['laurel', 'Corona de laurel', '🌿'], ['orejitas', 'Gorra con orejitas', '🐾'], ['antenas', 'Antenas de marciano', '👽'], ['saturno', 'Planeta con anillo', '🪐'], ['campeones', 'Corona de campeones', '👑'], ['cinta', 'Cinta de maestro', '🥋'], ['dado', 'Sombrero de dado', '🎲']]);
  mas('lentes', [['inventor', 'Gafas de inventor', '🔬']]); mas('zapato', [['rayo', 'De rayo', '⚡']]); ZAPATO.rayo = 0xffd800; mas('espalda', [['antorcha', 'Antorcha de campeón', '🔥'], ['rayo', 'Alas de rayo', '🌩️'], ['regalo', 'Regalo con estrellas', '🎁']]);
  Object.assign(FORMAS.cabeza, {
    laurel: () => [aro(.35, .025, 0, 1.97, 0, 0xc79a2a, [A, 0, 0]), ...par(s => [0, 1, 2, 3, 4, 5].map(i => { const a = .35 + i * .42; return hoja(Math.sin(a) * .37 * s, 2.02 + (5 - i) * .025, Math.cos(a) * .37, [.3, a * s, -s * .6], i % 2 ? 0xffc83a : 0xe0a51f); })), bola(.07, 0, 2.04, .38, 0xee4266, 2)],
    orejitas: () => [casco(.36, 1.88, -.01, 0x3ddc84, .88), caja(.52, .06, .34, 0, 1.9, .38, 0x2aa866, null, .028), ...par(s => [bola(.13, s * .24, 2.2, 0, 0x3ddc84, 2), bola(.08, s * .24, 2.2, .08, 0xff9ec4, 2)]), bola(.06, 0, 2.04, .34, 0xffffff, 2), ...[-1, 0, 1].map(k => bola(.032, k * .075, 2.13 - Math.abs(k) * .02, .31, 0xffffff, 1))],
    antenas: () => [aro(.35, .03, 0, 1.95, 0, 0x7be06a, [A, 0, 0]), ...par(s => [cil(.02, .025, .5, s * .24, 2.26, 0, 0x7be06a, [0, 0, -s * .3], 7), bola(.11, s * .32, 2.54, 0, 0xffe14d, 2), bola(.05, s * .32, 2.54, .09, 0x22304f, 1)])],
    saturno: () => [aro(.35, .03, 0, 1.95, 0, 0x5b3cc4, [A, 0, 0]), cil(.05, .1, .14, 0, 2.05, 0, 0x5b3cc4), bola(.3, 0, 2.42, 0, 0xffa95a, 3), { g: new THREE.TorusGeometry(.48, .05, 6, 30).scale(1, 1, .35), p: [0, 2.42, 0], c: 0xffe3a3, r: [A - .35, .2, 0] }, ...gira(4, (i, a, b) => bola(.035, a * .56, 2.5 + (i % 2) * .18, b * .4, 0xffffff, 1))],
    campeones: () => [cil(.35, .32, .22, 0, 2.03, 0, 0xffc21a, null, 24), aro(.35, .03, 0, 1.94, 0, 0xffffff, [A, 0, 0]), aro(.355, .025, 0, 2.13, 0, 0xffe67a, [A, 0, 0]), ...gira(5, (i, a, b) => cono(.1, .34, a * .3, 2.3, b * .3, 0xffc21a, null, 4)), ...gira(5, (i, a, b) => ({ g: new THREE.OctahedronGeometry(.085).scale(.85, 1.3, .85), p: [a * .3, 2.54, b * .3], c: [0xffb02e, 0xa66bff, 0x3aa0ff, 0x3ddc84, 0xff5a8a][i] })), bola(.12, 0, 2.3, 0, 0xffffff, 2)]
  });
  FORMAS.cabeza.cinta = () => [cil(.352, .345, .1, 0, 1.96, 0, 0xee2f45, null, 26), cil(.075, .075, .03, 0, 1.96, .345, 0xffd23f, [A, 0, 0], 16), bola(.07, 0, 1.96, -.37, 0xc81f35, 2), ...par(s => [caja(.09, .42, .03, s * .1, 1.76, -.4, 0xee2f45, [.15, 0, s * .28], .012)])];
  FORMAS.cabeza.dado = () => { const p = (x, y, z) => bola(.05, x, y, z, 0xee4266, 1), y = 2.26; return [cil(.36, .36, .05, 0, 1.97, 0, 0xee4266, null, 26), caja(.56, .56, .56, 0, y, 0, 0xffffff, null, .08), p(0, y, .28), ...[-1, 1].flatMap(s => [p(s * .14, y + s * .14, -.28), p(.28, y + s * .14, s * .14), p(-.28, y + s * .14, s * .14), p(-.28, y - s * .14, s * .14), p(s * .14, y + .28, s * .14), p(s * .14, y + .28, -s * .14)]), p(.28, y, 0), p(0, y + .28, 0)]; };
  Ropa.sueltos.push('antenas', 'saturno', 'campeones', 'cinta', 'dado');
  FORMAS.lentes.inventor = () => [caja(.66, .07, .05, 0, 1.79, .27, 0x7a4a2a, null, .02), ...par(s => [cil(.13, .13, .1, s * .145, 1.78, .33, 0xc98a3a, [A, 0, 0], 18), cil(.095, .095, .12, s * .145, 1.78, .335, 0x8fe8ff, [A, 0, 0], 18)]), cil(.05, .05, .08, .26, 1.9, .35, 0xa66bff, [A, 0, 0], 12)];
  Object.assign(FORMAS.espalda, {
    antorcha: () => [caja(.07, .78, .04, 0, 1.15, .195, 0xffffff, [0, 0, .6]), cil(.07, .05, .9, 0, 1.35, -.33, 0xd9a520), cil(.16, .08, .2, 0, 1.86, -.33, 0xffc83a), cono(.15, .46, 0, 2.18, -.33, 0xff7a1a, null, 9), cono(.09, .3, .03, 2.12, -.27, 0xffd83d, null, 8), aro(.075, .02, 0, 1.2, -.33, 0xffffff, [A, 0, 0])],
    regalo: () => [caja(.6, .56, .4, 0, 1.36, -.42, 0xa66bff, null, .04), caja(.12, .58, .42, 0, 1.36, -.42, 0xffd23f, null, .01), caja(.66, .12, .46, 0, 1.68, -.42, 0xff5a8a, null, .03), ...par(s => [bola(.11, s * .12, 1.82, -.42, 0xffd23f, 2), cil(.015, .015, .42, s * .24, 1.94, -.42, 0xffffff, [0, 0, -s * .3], 6), { g: new THREE.OctahedronGeometry(.11), p: [s * .3, 2.2, -.42], c: s > 0 ? 0x3aa0ff : 0x3ddc84 }])],
    rayo: () => [caja(.6, .09, .44, 0, 1.4, 0, 0x3aa0ff, null, .038), ...par(s => [...rayo(s, s * .42, 1.62, -.3, 1.15), ...rayo(s, s * .74, 1.86, -.34, .85), ...rayo(s, s * .62, 1.22, -.34, .75)])]
  });
  ANIMALES.push({ id: 'sabia', nombre: 'Sabia', especie: 'tortuga', c1: 0xb39bff, c2: 0xffc83a, precio: PREMIO, ico: '🐢', desafio: true }, { id: 'capitan', nombre: 'Capitán', especie: 'perro', c1: 0xffd98a, c2: 0x2f6bff, precio: PREMIO, ico: '🐕', desafio: true }, { id: 'maestro', nombre: 'Maestro', especie: 'panda', c1: 0xfff4dc, c2: 0xb3202f, precio: PREMIO, ico: '🐼', desafio: true });
})();
