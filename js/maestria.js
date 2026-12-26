'use strict';
// Los premios más grandes de Dylandia: los de MAESTRÍA (ganar todos los retos en las cuatro dificultades) y los de RACHA (acertar varias veces seguidas).
// Se guardan en guardado.maestro = { reto: [veces ganado en fácil, medio, difícil, experto] } y guardado.racha = { n, max }.
// Ganar en una dificultad vale también para las más fáciles. Un premio es [clase, qué, nombre, dibujo], como en premios.js.
// OJO: lo recibido se guarda por su clave ('m0:10', 'c:5'…). No cambies los números que ya existen: se volverían a entregar.
const NIVELES_M = [['🙂', 'Fácil', '#2fbf71'], ['😎', 'Medio', '#3a86ff'], ['🔥', 'Difícil', '#ff8c2e'], ['🧠', 'Experto', '#9b5de5']], PIDE_M = [1, 2, 3, 3]; // PIDE_M: cuántas veces hay que ganar cada reto en esa dificultad
const PREMIO_M = [ // uno por dificultad: { cuántos retos dominados: premio }. 0 = todos
  { 10: ['monedas', 200, '200 monedas', '💰'], 20: ['ropa', 'lentes:sabio', 'Gafas de sabio', '🤓'], 0: ['mascota', 'lila', 'Coneja Lila', '🐇'] },
  { 10: ['ropa', 'camisa:maestro', 'Camisa de maestro', '🎓'], 20: ['adorno', 'dibujo:sabio', 'Dibujo de sabio', '📚'], 0: ['ropa', 'espalda:libros', 'Torre de libros', '📚'] },
  { 10: ['ropa', 'cabeza:globo', 'Globo terráqueo', '🌍'], 20: ['mascota', 'tinta', 'Pingüino Tinta', '🐧'], 0: ['ropa', 'disfraz:inventor', 'Inventor genial', '🧑‍🔬'] },
  { 10: ['ropa', 'espalda:luz', 'Alas de luz', '🌞'], 20: ['adorno', 'estela:saber', 'Estela del saber', '✨'], 0: ['ropa', 'disfraz:gransabio', 'Gran Sabio', '🧙'] }
];
const PREMIO_TODO = ['casa', 'nubes', 'Palacio de las Nubes', '☁️']; // el premio más grande del juego: todos los retos en todas las dificultades
const PREMIO_RACHA = { // aciertos seguidos: premio
  5: ['monedas', 60, '60 monedas', '🪙'], 10: ['ropa', 'camisa:punteria', 'Camisa de puntería', '🎯'], 20: ['adorno', 'dibujo:racha', 'Dibujo de racha', '🔥'], 35: ['mascota', 'cohetin', 'Zorro Cohetín', '🚀'], 50: ['ropa', 'cabeza:arcoiris', 'Corona arcoíris', '🌈'], 75: ['ropa', 'espalda:cometa', 'Alas de cometa', '☄️']
};

const Maestria = (() => {
  // La primera vez se cuenta lo que ya había logrado: si iba en Difícil es porque dominó Fácil y Medio
  function datos(g, retos) {
    if (!g.maestro || typeof g.maestro !== 'object' || Array.isArray(g.maestro)) { g.maestro = {}; for (const t of retos) { const n = g.mente && g.mente[t] && +g.mente[t].n || 1, gano = +(g.logros || {})[t] || 0; if (n > 1 || gano) g.maestro[t] = PIDE_M.map((p, k) => k < n - 1 ? p : k === 0 && gano ? 1 : 0); } } return g.maestro;
  }
  const lleva = (g, t, k) => { const l = (g.maestro || {})[t]; return Array.isArray(l) ? l.slice(k).reduce((s, v) => s + (+v || 0), 0) : 0; };
  const existe = (t, k) => t !== 'aventura' || k < 3; // las aventuras tienen tres niveles
  const domina = (g, t, k) => lleva(g, t, k) >= PIDE_M[k], pide = (retos, k) => retos.filter(t => existe(t, k)), hechos = (g, retos, k) => pide(retos, k).filter(t => domina(g, t, k)).length;
  function anota(g, retos, t, n) { const m = datos(g, retos), l = Array.isArray(m[t]) ? m[t] : m[t] = [0, 0, 0, 0], k = Math.max(0, Math.min(3, n - 1)), antes = existe(t, k) && domina(g, t, k); l[k] = (+l[k] || 0) + 1; return !antes && domina(g, t, k); } // true: acaba de dominarlo
  const racha = g => { if (!g.racha || typeof g.racha !== 'object') g.racha = { n: 0, max: 0 }; return g.racha; };
  function acierta(g) { const r = racha(g); r.n = (+r.n || 0) + 1; r.max = Math.max(+r.max || 0, r.n); return r.n; }
  function falla(g) { const r = racha(g); r.n = Math.floor((+r.n || 0) / 2); return r.n; } // un error no borra la racha: la deja en la mitad
  // Todos los premios con lo que piden y lo que lleva: [{ clave, premio, n, van, k }]
  function lista(g, retos) {
    datos(g, retos); const l = []; let suma = 0, total = 0;
    PREMIO_M.forEach((q, k) => { const N = pide(retos, k).length, h = hechos(g, retos, k); suma += h; total += N; for (const [c, p] of Object.entries(q).sort((a, b) => (+a[0] || 1e3) - (+b[0] || 1e3))) l.push({ clave: `m${k}:${c}`, premio: p, n: +c || N, van: h, k }); });
    l.push({ clave: 'm:todo', premio: PREMIO_TODO, n: total, van: suma, k: -1 }); return l;
  }
  const rachas = g => Object.entries(PREMIO_RACHA).map(([n, p]) => ({ clave: 'c:' + n, premio: p, n: +n, van: racha(g).max || 0 }));
  const falta = (g, retos, k) => k < 0 ? [] : pide(retos, k).filter(t => !domina(g, t, k));
  const siguiente = (g, retos) => PIDE_M.findIndex((_, k) => falta(g, retos, k).length); // la primera dificultad que no está completa, o -1
  return { datos, lleva, domina, existe, hechos, pide, anota, racha, acierta, falla, lista, rachas, falta, siguiente };
})();

(() => { // Las piezas de estos premios y las del final del camino de diamantes
  const { FORMAS, CAMISAS, casco, cil, aro, cono, gema, elipse, estrella, gira, dos, mas } = Ropa.piezas, A = Math.PI / 2, AR = [0xff4d6d, 0xff9a3d, 0xffd83d, 0x3ddc84, 0x3aa0ff, 0xa66bff];
  mas('cabeza', [['globo', 'Globo terráqueo', '🌍'], ['arcoiris', 'Corona arcoíris', '🌈'], ['galaxia', 'Corona de galaxia', '🌌']]);
  Object.assign(FORMAS.cabeza, {
    globo: () => [cil(.3, .38, .1, 0, 1.99, 0, 0x8a5a34), cil(.05, .07, .16, 0, 2.1, 0, 0xffc21a), bola(.33, 0, 2.5, 0, 0x2f8fe0, 3), ...[[.2, .16, .2], [-.24, .06, .18], [.05, -.18, .26], [-.1, .2, -.24], [.26, -.08, -.14], [-.2, -.16, -.18], [0, .3, .06]].map(([x, y, z]) => bola(.13, x, 2.5 + y, z, 0x3fbf5a, 1)), aro(.4, .025, 0, 2.5, 0, 0xffc21a, [0, 0, .4]), bola(.05, .16, 2.87, 0, 0xffc21a, 1), bola(.05, -.16, 2.13, 0, 0xffc21a, 1)],
    arcoiris: () => [aro(.36, .05, 0, 1.97, 0, 0xffc21a, [A, 0, 0]), ...AR.map((c, i) => ({ g: new THREE.TorusGeometry(.56 - i * .06, .034, 8, 22, Math.PI), p: [0, 2.0, 0], c })), ...dos(s => [bola(.13, s * .42, 2.0, .04, 0xffffff, 2), bola(.1, s * .53, 1.97, 0, 0xffffff, 2), bola(.1, s * .33, 1.97, .08, 0xffffff, 2)]), estrella(.11, 0, 2.66, 0, 0xffe14d, .05)],
    galaxia: () => [aro(.35, .045, 0, 1.97, 0, 0x4b2fa0, [A, 0, 0]), ...gira(8, (i, a, b) => gema(.06, a * .35, 2.06, b * .35, AR[i % 6])), bola(.17, 0, 2.5, 0, 0xffd83d, 3), aro(.42, .014, 0, 2.5, 0, 0x26e0ff, [A - .35, 0, 0]), aro(.6, .014, 0, 2.5, 0, 0xff8fd0, [A + .25, .2, 0]), ...[[.42, 2.5, 0, .07, 0x26e0ff], [-.3, 2.6, -.28, .055, 0xff6a4a], [-.56, 2.42, .16, .08, 0xa66bff], [.36, 2.4, .46, .06, 0x3ddc84]].map(([x, y, z, R, c]) => bola(R, x, y, z, c, 2)), ...[[.2, 2.86], [-.24, 2.82], [.46, 2.74]].map(([x, y]) => estrella(.05, x, y, 0, 0xffffff, .03))]
  });
  Ropa.sueltos.push('arcoiris', 'galaxia');
  mas('lentes', [['sabio', 'Gafas de sabio', '🤓'], ['prisma', 'Visor arcoíris', '🌈']]);
  Object.assign(FORMAS.lentes, {
    sabio: () => [...dos(s => [aro(.125, .022, s * .15, 1.78, .33, 0xffc21a), { ...cil(.11, .11, .015, s * .15, 1.78, .325, 0xdff4ff, [A, 0, 0]) }, caja(.03, .03, .32, s * .3, 1.8, .18, 0xffc21a)]), caja(.07, .025, .03, 0, 1.8, .34, 0xffc21a)],
    prisma: () => [caja(.66, .24, .08, 0, 1.78, .31, 0x23252f, null, .035), ...AR.map((c, i) => caja(.095, .17, .03, -.24 + i * .096, 1.78, .355, c, null, .01))]
  });
  mas('camisa', [['maestro', 'De maestro', '🎓'], ['punteria', 'De puntería', '🎯']]); Object.assign(CAMISAS, { maestro: [0x1f5fbf, 1, '🎓'], punteria: [0xfff3dc, 0, '🎯'] });
  const correas = c => dos(s => caja(.08, .5, .06, s * .18, 1.2, .18, c)), pluma = (s, ang, R, x, y, c) => ({ ...gema(R, s * x, y, -.3, c, 2.1, [0, 0, -s * ang]) });
  mas('espalda', [['libros', 'Torre de libros', '📚'], ['luz', 'Alas de luz', '🌞'], ['cometa', 'Alas de cometa', '☄️'], ['nebulosa', 'Capa de nebulosa', '🌌']]);
  Object.assign(FORMAS.espalda, {
    libros: () => [...correas(0x8a5a34), ...[[.62, 0xee4266, .06], [.54, 0x3a86ff, -.08], [.58, 0xffc21a, .04], [.48, 0x2fbf71, .12], [.52, 0x9b5de5, -.06], [.42, 0xff8c2e, .1]].flatMap(([w, c, g], i) => [caja(w, .17, .4, 0, .84 + i * .19, -.4, c, [0, g, 0], .02), caja(w - .05, .11, .41, .03, .84 + i * .19, -.4, 0xfffaf0, [0, g, 0], .01)]), estrella(.12, 0, 2.06, -.4, 0xffe14d, .05)],
    luz: () => [...dos(s => [[1.15, .26, .3, 1.9, 0xffffff], [.8, .3, .52, 1.86, 0xfff0a0], [.45, .3, .62, 1.66, 0xffd83d], [.1, .26, .58, 1.4, 0xffb01f], [-.3, .2, .44, 1.18, 0xff8c2e]].map(([ang, R, x, y, c]) => pluma(s, ang, R, x, y, c))), estrella(.2, 0, 1.45, -.32, 0xffffff, .06)],
    cometa: () => dos(s => [estrella(.22, s * .95, 2.05, -.3, 0xffffff, .08), ...AR.map((c, i) => elipse(.14, 3.4 - i * .3, .42, .4, s * (.55 - i * .035), 1.85 - i * .11, -.3, c, s * (.62 - i * .12))), bola(.06, s * 1.15, 1.75, -.3, 0xffe14d, 1), bola(.045, s * 1.05, 1.5, -.3, 0x7fdcff, 1)]),
    nebulosa: () => [caja(.8, 1.25, .05, 0, .84, -.34, 0x1b1650, [.16, 0, 0], .024), caja(.62, .1, .46, 0, 1.4, 0, 0x26e0ff, null, .038), ...[[-.2, 1.2, 0x7a3cff, .13], [.15, 1.0, 0xff70d8, .16], [-.12, .72, 0x26e0ff, .14], [.22, .52, 0x7a3cff, .12], [-.24, .42, 0xff70d8, .1]].map(([x, y, c, R]) => ({ g: new THREE.SphereGeometry(R, 12, 8).scale(1.3, 1, .16), p: [x, y, -.36 - (1.35 - y) * .14], c })), ...gira(9, (i, a, b) => bola(.022, a * .32, .84 + b * .48, -.42 - (.5 - b * .48) * .12, 0xffffff, 1)), caja(.82, .07, .07, 0, .24, -.45, 0xffc21a, null, .02)]
  });
  mas('disfraz', [['inventor', 'Inventor genial', '🧑‍🔬'], ['gransabio', 'Gran Sabio', '🧙'], ['paraiso', 'Ave del paraíso', '🦚']]);
  Object.assign(DISFRACES, {
    inventor: { camisa: 0xffffff, pantalon: 0x4a5163, zapato: 0x8a5a34, cejas: 0xf2f4fa, piezas: () => [...gira(11, (i, a, b) => i > 1 && i < 10 ? cono(.13, .42, a * .34, 2.06, b * .3 - .06, 0xf2f4fa, [b * .9, 0, -a * .9], 6) : bola(.1, a * .24, 2.1, b * .26, 0xf2f4fa, 1)), casco(.37, 1.88, -.03, 0xf2f4fa, .92), ...dos(s => [aro(.12, .035, s * .14, 2.0, .31, 0x8a5a34, [-.25, 0, 0]), cil(.1, .1, .03, s * .14, 2.0, .315, 0x7dff9a, [A - .25, 0, 0]), caja(.17, .62, .06, s * .19, .92, .19, 0xffffff, null, .025), bola(.1, s * .34, 1.42, 0, 0xffffff, 2)]), caja(.52, .5, .07, 0, .78, -.2, 0xffffff, null, .03), caja(.1, .2, .05, 0, 1.24, .2, 0xee4266, [0, 0, .1], .02), cil(.035, .035, .2, .17, 1.2, .23, 0x26e0ff), cil(.035, .035, .16, .1, 1.18, .23, 0xff70d8)] },
    gransabio: { camisa: 0x4b1f9e, pantalon: 0x35147a, zapato: 0xffc21a, cejas: 0xf4f1ff, piezas: () => [cil(.36, .36, .14, 0, 2.02, 0, 0x35147a), caja(.92, .06, .92, 0, 2.14, 0, 0x4b1f9e, [0, .785, 0], .015), caja(.98, .025, .98, 0, 2.115, 0, 0xffc21a, [0, .785, 0], .01), bola(.06, 0, 2.2, 0, 0xffc21a, 2), cil(.018, .018, .3, .46, 2.0, .3, 0xffc21a), cono(.06, .16, .46, 1.8, .3, 0xffc21a, null, 8), elipse(.2, .95, 1.5, .5, 0, 1.42, .27, 0xf4f1ff), ...dos(s => elipse(.09, 1.5, .55, .6, s * .1, 1.6, .34, 0xffffff, -s * .3)), caja(.8, 1.2, .05, 0, .86, -.33, 0x35147a, [.16, 0, 0], .024), caja(.82, .1, .08, 0, .27, -.44, 0xffc21a, null, .03), { ...estrella(.22, 0, 1.0, -.36, 0xffe14d, .05), r: [.16, 0, 0] }, ...dos(s => [bola(.14, s * .33, 1.42, 0, 0xffc21a, 2), caja(.07, .8, .05, s * .11, 1.0, .2, 0xffc21a, null, .02)]), ...gira(6, (i, a, b) => gema(.05, a * .62, 2.42 + (i % 2) * .1, b * .62, AR[i]))] },
    paraiso: { camisa: 0x12a5a0, pantalon: 0x0e7f8f, zapato: 0xffa51f, cejas: 0x0b4f66, piezas: () => [casco(.385, 1.86, -.04, 0x12a5a0, .98, 1.75), caja(.68, .6, .4, 0, 1.7, -.14, 0x12a5a0, null, .15), cono(.09, .24, 0, 1.96, .42, 0xffb01f, [A + .3, 0, 0], 6), ...dos(s => [bola(.09, s * .2, 2.04, .27, 0xffffff, 2), bola(.05, s * .21, 2.05, .34, 0x17181f, 1)]), ...[-.5, -.25, 0, .25, .5].flatMap((g, i) => [cil(.014, .014, .34, Math.sin(g) * .2, 2.38, -.08, 0xffd83d, [0, 0, -g]), bola(.06, Math.sin(g) * .42, 2.56 - Math.abs(g) * .14, -.08, AR[i], 2)]), elipse(.24, 1.1, 1.3, .4, 0, 1.08, .14, 0xffe27a), ...[-1.1, -.73, -.37, 0, .37, .73, 1.1].flatMap((g, i) => { const x = Math.sin(g) * .72, y = 1.05 + Math.cos(g) * .72; return [elipse(.13, .75, 3.6, .3, x * .62, 1.05 + Math.cos(g) * .46, -.36, [0x1fbf8f, 0x12a5a0][i % 2], -g), bola(.12, x * 1.12, y + .08, -.36, 0x2463c9, 2), bola(.07, x * 1.12, y + .08, -.29, 0xffd83d, 2)]; })] }
  });
  ANIMALES.push(...[['lila', 'Lila', 'conejo', 0xc9a6ff, 0xffffff, '🐇'], ['tinta', 'Tinta', 'pinguino', 0x4b2fa0, 0xffe27a, '🐧'], ['cohetin', 'Cohetín', 'zorro', 0xff3d55, 0xffe14d, '🚀'], ['perla', 'Perla', 'tortuga', 0xf4e9ff, 0x7fd6ff, '🐢'], ['eclipse', 'Eclipse', 'leon', 0x2a2550, 0xffb01f, '🌒'], ['infinito', 'Infinito', 'dino', 0xffd45a, 0x26e0ff, '♾️']].map(([id, nombre, especie, c1, c2, ico]) => ({ id, nombre, especie, c1, c2, precio: PREMIO, ico })));
  const adorno = (g, l) => Tienda.ASPECTO[g].cosas.push(...l.map(([id, nombre, ico]) => ({ id, nombre, ico, precio: 0, premio: true })));
  adorno('dibujo', [['sabio', 'De sabio', '📚'], ['racha', 'De racha', '🔥']]); adorno('estela', [['saber', 'Del saber', '✨'], ['nebulosa', 'Nebulosa', '🌠']]); adorno('bocina', [['orquesta', 'Orquesta', '🎻']]);
})();
