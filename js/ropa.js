'use strict';
// La ropa de Dylandia. Para agregar una prenda: una línea en ROPA y, si tiene forma nueva, sus piezas en FORMAS.
const PREMIO = -1; // en vez de precio: no se vende, se gana con los retos (premios.js)
const ROPA = {
  disfraz: { icono: '🦸', nombre: 'Disfraces', base: 'nada', cosas: [['nada', 'Sin disfraz', 0, '🚫']] }, // moda.js
  vestido: { icono: '👗', nombre: 'Vestidos', base: 'nada', cosas: [['nada', 'Sin vestido', 0, '🚫']] }, // estilo.js. Con vestido no se ven la camisa ni el pantalón
  pintura: { icono: '🖌️', nombre: 'Pintura de cara', base: 'nada', cosas: [['nada', 'Sin nada', 0, '🚫']] }, // moda.js
  cabeza: { icono: '🧢', nombre: 'Cabeza', base: 'gorra-roja', cosas: [
    ['nada', 'Sin nada', 0, '🚫'], ['gorra-roja', 'Gorra roja', 0, '🧢'], ['gorra-azul', 'Gorra azul', 15, '🧢'], ['gorra-atras', 'Gorra al revés', 20, '🔄'], ['lana', 'Gorro de lana', 20, '🧶'],
    ['audifonos', 'Audífonos', 30, '🎧'], ['gato', 'Orejas de gato', 35, '🐱'], ['vaquero', 'Vaquero', 45, '🤠'], ['chef', 'Chef', 45, '👨‍🍳'], ['pirata', 'Pirata', 60, '🏴‍☠️'],
    ['piloto', 'Casco de piloto', 80, '🏎️'], ['dino', 'Cresta de dino', 90, '🦖'], ['mago', 'Mago', 120, '🧙'], ['astro', 'Casco espacial', 200, '👨‍🚀'], ['corona', 'Corona de rey', 400, '👑'],
    ['paja', 'Sombrero de paja', 30, '👒'], ['flores', 'Corona de flores', 40, '🌸'], ['helice', 'Gorra con hélice', 55, '🚁'], ['vikingo', 'Casco vikingo', 70, '🐂'], ['pulpo', 'Pulpo', 95, '🐙'], ['cuerno', 'Cuerno de unicornio', 110, '🦄'], ['tiburon', 'Tiburón', 140, '🦈'], ['tele', 'Cabeza de tele', 260, '📺'],
    ['noel', 'Gorro de Papá Noel', 60, '🎅'], ['reno', 'Cuernos de reno', 75, '🦌'],
    ['sabio', 'Birrete de sabio', PREMIO, '🎓'], ['diadema', 'Corona de diamantes', PREMIO, '💠'] ] },
  peinado: { icono: '💇', nombre: 'Pelo', base: 'corto', cosas: [['corto', 'Corto', 0, '🙂'], ['largo', 'Largo', 0, '💁'], ['crespo', 'Crespo', 0, '🦱'], ['cresta', 'Cresta', 0, '🎸'], ['coletas', 'Coletas', 0, '👧'], ['lacio', 'Lacio largo', 0, '💆'], ['flequillo', 'Capul', 0, '👩'], ['melena', 'Melena corta', 0, '👱‍♀️'], ['lado', 'De lado', 0, '👱'], ['despeinado', 'Despeinado', 0, '🌪️'], ['calvo', 'Calvo', 0, '🥚']] },
  pelo: { icono: '🎨', nombre: 'Color de pelo', base: 'cafe', cosas: [['cafe', 'Café', 0, 0x4a2e1f], ['negro', 'Negro', 0, 0x1d1a1e], ['rubio', 'Rubio', 0, 0xe8b84c], ['rojizo', 'Rojizo', 0, 0xc4552d], ['azul', 'Azul', 0, 0x2f7bff], ['verde', 'Verde', 0, 0x3ac45a], ['rosa', 'Rosa', 0, 0xff6fb0], ['morado', 'Morado', 0, 0x8f4fe8]] },
  piel: { icono: '😊', nombre: 'Piel', base: 'c', cosas: [['a', 'Tono 1', 0, 0xffdfc4], ['c', 'Tono 2', 0, 0xf2c39b], ['d', 'Tono 3', 0, 0xd99e6c], ['e', 'Tono 4', 0, 0xb0713f], ['f', 'Tono 5', 0, 0x7c4a2b], ['g', 'Tono 6', 0, 0x54311f], ['v', 'Extraterrestre', 60, 0x7ddb6a], ['z', 'Robot', 80, 0xb4c3d6]] },
  lentes: { icono: '😎', nombre: 'Cara', base: 'nada', cosas: [['nada', 'Sin nada', 0, '🚫'], ['sol', 'Gafas de sol', 20, '🕶️'], ['redondas', 'Gafas redondas', 20, '👓'], ['bigote', 'Bigote', 25, '🥸'], ['parche', 'Parche pirata', 30, '🏴‍☠️'], ['antifaz', 'Antifaz', 40, '🦸'], ['payaso', 'Nariz de payaso', 25, '🤡'], ['visor', 'Visor del futuro', 100, '🤖'], ['tresd', 'Gafas 3D', 30, '🎬'], ['corazon', 'Gafas de corazón', 40, '😍'], ['barba', 'Barba larga', 45, '🧔'], ['buceo', 'Careta de buceo', 60, '🤿']] },
  camisa: { icono: '👕', nombre: 'Camisas y blusas', base: 'amarilla', cosas: [
    ['amarilla', 'Amarilla', 0, 0xffd23f], ['roja', 'Roja', 10, 0xee4266], ['azul', 'Azul', 10, 0x3a86ff], ['verde', 'Verde', 10, 0x2fbf71], ['negra', 'Negra', 10, 0x2b2e3a], ['diez', 'Fútbol 10', 25, '⚽'], ['rayas', 'De rayas', 25, '🦓'], ['estrella', 'Estrella', 30, '⭐'],
    ['dino', 'Dinosaurio', 35, '🦖'], ['pizza', 'Pizza', 35, '🍕'], ['cohete', 'Cohete', 40, '🚀'], ['fuego', 'Fuego', 50, '🔥'], ['piloto', 'Piloto', 80, '🏁'], ['heroe', 'Superhéroe', 100, '⚡'], ['traje', 'Elegante', 120, '🤵'], ['astro', 'Astronauta', 150, '🧑‍🚀'], ['oro', 'De oro', 300, 0xd99a00],
    ['morada', 'Morada', 10, 0x8f4fe8], ['naranja', 'Naranja', 10, 0xff8c42], ['corazon', 'Corazón', 25, '❤️'], ['gatito', 'Gatito', 30, '🐱'], ['panda', 'Panda', 30, '🐼'], ['musica', 'Música', 35, '🎵'], ['arcoiris', 'Arcoíris', 40, '🌈'], ['unicornio', 'Unicornio', 45, '🦄'], ['marinero', 'Marinero', 60, '⚓'], ['galaxia', 'Galaxia', 90, '🪐'], ['ninja', 'Ninja', 130, '🥷'], ['campeon', 'Campeón', 180, '🥇'], ['diamante', 'De diamante', 600, '💎'], ['genio', 'De genio', PREMIO, '🧠'], ['leyenda', 'De leyenda', PREMIO, '🏆'] ] },
  pantalon: { icono: '👖', nombre: 'Pantalones y faldas', base: 'azul', cosas: [['azul', 'Azul', 0, 0x3a5fa8], ['negro', 'Negro', 10, 0x2b2e3a], ['rojo', 'Rojo', 10, 0xc93756], ['cafe', 'Café', 10, 0x8a5f3c], ['corto-verde', 'Corto verde', 15, '🩳'], ['corto-playa', 'De playa', 20, '🏖️'], ['piloto', 'Piloto', 50, '🏁'], ['astro', 'Astronauta', 80, '🧑‍🚀'], ['oro', 'De oro', 200, 0xd99a00], ['blanco', 'Blanco', 10, 0xf4f1e8], ['morado', 'Morado', 10, 0x7a3fd0], ['corto-rojo', 'Corto rojo', 15, '🩳'], ['marinero', 'Marinero', 40, '⚓'], ['ninja', 'Ninja', 70, '🥷'], ['galaxia', 'Galaxia', 90, '🪐'], ['diamante', 'De diamante', 400, '💎']] },
  zapato: { icono: '👟', nombre: 'Zapatos', base: 'blancos', cosas: [['blancos', 'Blancos', 0, 0xffffff], ['rojos', 'Rojos', 10, 0xee4266], ['negros', 'Negros', 10, 0x2b2e3a], ['verdes', 'Neón', 20, 0x7dff4a], ['botas', 'Botas', 35, '🥾'], ['patas', 'Patas de dino', 60, '🦖'], ['luna', 'Botas lunares', 80, '🌙'], ['oro', 'De oro', 150, 0xd99a00], ['azules', 'Azules', 10, 0x3a86ff], ['rosados', 'Rosados', 10, 0xff70a6], ['lluvia', 'Botas de lluvia', 40, '☔'], ['fuego', 'De fuego', 70, '🔥'], ['ninja', 'Ninja', 70, '🥷'], ['diamante', 'De diamante', 300, '💎']] },
  espalda: { icono: '🎒', nombre: 'Espalda', base: 'azul', cosas: [['nada', 'Sin nada', 0, '🚫'], ['azul', 'Mochila azul', 0, '🎒'], ['roja', 'Mochila roja', 15, '🎒'], ['capa', 'Capa roja', 60, '🦸'], ['capa-mago', 'Capa de mago', 80, '🧙'], ['guitarra', 'Guitarra', 90, '🎸'], ['tortuga', 'Caparazón', 100, '🐢'], ['cola', 'Cola de dino', 100, '🦖'], ['alas', 'Alas', 180, '🪽'], ['jet', 'Mochila cohete', 250, '🚀'], ['osito', 'Mochila osito', 70, '🧸'], ['globos', 'Globos', 120, '🎈'], ['abeja', 'Alas de abeja', 130, '🐝'], ['mariposa', 'Alas de mariposa', 220, '🦋'], ['capa-oro', 'Capa de oro', 400, '👑'], ['dragon', 'Alas de dragón', 700, '🐉'], ['arcoiris', 'Alas arcoíris', PREMIO, '🌈']] }
};

const Ropa = (() => {
  const { casquete, ladera, mechon, huevo } = Cuerpo, fino = () => typeof Calidad === 'undefined' || !!Calidad.hoy.fino; // en gráficos bajos, menos detalle
  const dato = (g, id) => ROPA[g].cosas.find(c => c[0] === id) || ROPA[g].cosas.find(c => c[0] === ROPA[g].base);
  const casco = (R, y, z, c, sy = 1, corte = 1.6) => ({ g: new THREE.SphereGeometry(R, 18, 10, 0, 6.2832, 0, corte).scale(1, sy, 1), p: [0, y, z], c });
  const cil = (a, b, h, x, y, z, c, r, n = 16) => ({ g: new THREE.CylinderGeometry(a, b, h, n), p: [x, y, z], c, r });
  const aro = (R, t, x, y, z, c, r) => ({ g: new THREE.TorusGeometry(R, t, 8, 18), p: [x, y, z], c, r });
  const cono = (r, h, x, y, z, c, rot, n = 10) => ({ g: new THREE.ConeGeometry(r, h, n), p: [x, y, z], c, r: rot });
  const gorra = (c, atras) => [casco(.345, 1.88, -.01, c, .85), caja(.5, .06, .34, 0, 1.9, atras ? -.4 : .38, c, null, .028), bola(.04, 0, 2.18, 0, 0xffffff)];

  const FORMAS = {
    cabeza: {
      'gorra-roja': () => gorra(0xee4266), 'gorra-azul': () => gorra(0x3a86ff), 'gorra-atras': () => gorra(0x9b5de5, true),
      lana: () => [casco(.36, 1.86, -.01, 0x2fbf71, 1), aro(.33, .06, 0, 1.88, -.01, 0xfffaf0, [Math.PI / 2, 0, 0]), bola(.11, 0, 2.26, 0, 0xfffaf0)],
      audifonos: () => [{ g: new THREE.TorusGeometry(.36, .035, 8, 18, Math.PI), p: [0, 1.76, 0], c: 0x2b2e3a }, cil(.12, .12, .1, .35, 1.72, 0, 0xee4266, [0, 0, Math.PI / 2]), cil(.12, .12, .1, -.35, 1.72, 0, 0xee4266, [0, 0, Math.PI / 2])],
      gato: () => [1, -1].flatMap(s => [cono(.13, .26, s * .2, 2.12, 0, 0x2b2e3a, [0, 0, -s * .2], 4), cono(.07, .17, s * .2, 2.1, .05, 0xff9ec4, [0, 0, -s * .2], 4)]),
      vaquero: () => [cil(.56, .58, .05, 0, 1.96, 0, 0xa8683a), cil(.24, .32, .32, 0, 2.12, 0, 0xa8683a), cil(.33, .33, .06, 0, 2.0, 0, 0x5a321c)],
      chef: () => [cil(.31, .3, .24, 0, 2.02, 0, 0xffffff), bola(.24, .13, 2.24, .05, 0xffffff), bola(.24, -.13, 2.24, .05, 0xffffff), bola(.24, 0, 2.26, -.12, 0xffffff)],
      pirata: () => [casco(.36, 1.88, 0, 0x23242e, .8), caja(1.0, .3, .1, 0, 2.06, .16, 0x23242e, [-.15, 0, 0], .045), caja(1.0, .04, .11, 0, 2.22, .14, 0xffd23f), bola(.08, 0, 2.06, .24, 0xffffff), caja(.24, .03, .03, 0, 1.98, .25, 0xffffff)],
      piloto: () => [casco(.42, 1.72, 0, 0xee4266, 1.02, 2.2), caja(.6, .2, .3, 0, 1.76, .27, 0x1c3355, null, .09), caja(.14, .1, .8, 0, 2.1, 0, 0xffffff, null, .04)],
      dino: () => [casco(.37, 1.84, -.02, 0x2fbf71, .95), ...[0, 1, 2, 3].map(i => cono(.09, .24, 0, 2.2 - i * i * .06, .18 - i * .18, 0xff8c42, [-i * .35, 0, 0], 4)), bola(.09, .18, 2.1, .2, 0xffffff), bola(.09, -.18, 2.1, .2, 0xffffff), bola(.045, .18, 2.11, .28, 0x22304f), bola(.045, -.18, 2.11, .28, 0x22304f)],
      mago: () => [cil(.54, .54, .05, 0, 1.96, 0, 0x5b3cc4), cono(.33, .85, 0, 2.38, 0, 0x5b3cc4), cil(.33, .34, .07, 0, 2.02, 0, 0xffd23f), bola(.07, .13, 2.32, .2, 0xffd23f), bola(.05, -.1, 2.5, .13, 0xffd23f), bola(.07, 0, 2.82, 0, 0xffd23f)],
      astro: () => [aro(.35, .07, 0, 1.43, 0, 0xe9edf5, [Math.PI / 2, 0, 0]), casco(.46, 1.76, -.05, 0xf4f6fb, 1, 1.35), { g: new THREE.SphereGeometry(.46, 18, 12, Math.PI * .98, Math.PI * 1.04 * 0 + Math.PI * 1.04, .9, 1.5), p: [0, 1.76, -.05], c: 0xf4f6fb }, bola(.1, .44, 1.75, -.05, 0xee4266), bola(.1, -.44, 1.75, -.05, 0xee4266)],
      noel: () => [cil(.365, .365, .15, 0, 1.97, 0, 0xffffff), cono(.34, .72, .05, 2.36, 0, 0xd7263d, [0, 0, -.22], 16), bola(.12, .2, 2.68, 0, 0xffffff, 2)],
      reno: () => [aro(.35, .035, 0, 1.95, 0, 0xee4266, [Math.PI / 2, 0, 0]), ...[1, -1].flatMap(s => [cil(.035, .05, .6, s * .26, 2.3, 0, 0x8a5a34, [0, 0, -s * .35], 7), cil(.025, .035, .3, s * .45, 2.42, 0, 0x8a5a34, [0, 0, -s * 1.1], 7), cil(.025, .035, .26, s * .27, 2.55, .06, 0x8a5a34, [.3, 0, s * .35], 7), cono(.08, .22, s * .38, 2.02, .02, 0xa8683a, [0, 0, -s * 1.2], 6)]), bola(.08, 0, 1.69, .33, 0xff2e3f, 2)],
      sabio: () => [cil(.33, .34, .2, 0, 1.98, 0, 0x23305c), caja(.95, .05, .95, 0, 2.12, 0, 0x23305c, [0, .78, 0]), bola(.05, 0, 2.17, 0, 0xffd23f), caja(.03, .34, .03, .5, 1.98, .02, 0xffd23f), bola(.06, .5, 1.8, .02, 0xffd23f)],
      diadema: () => [cil(.32, .3, .16, 0, 2.02, 0, 0xdfeaf5), ...[0, 1, 2, 3, 4, 5].map(i => ({ g: new THREE.OctahedronGeometry(.11).scale(.8, 1.5, .8), p: [Math.sin(i * 1.047) * .28, 2.2, Math.cos(i * 1.047) * .28], c: [0x7fdcff, 0xb28bff, 0xff8fd0][i % 3] }))],
      paja: () => [cil(.62, .64, .05, 0, 1.96, 0, 0xf0d080), cil(.27, .33, .27, 0, 2.1, 0, 0xf0d080), cil(.34, .34, .07, 0, 2.02, 0, 0xee4266)],
      flores: () => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => bola(.095, Math.sin(i * .698) * .33, 2.0, Math.cos(i * .698) * .33, [0xff70a6, 0xffd23f, 0xffffff][i % 3], 2)),
      helice: () => [...gorra(0xffd23f), cil(.02, .02, .2, 0, 2.27, 0, 0x3b4157), caja(.62, .03, .1, 0, 2.37, 0, 0xee4266, [0, .5, 0]), caja(.1, .03, .62, 0, 2.37, 0, 0x3a86ff, [0, .5, 0])],
      vikingo: () => [casco(.38, 1.86, 0, 0xaab3c2, .95), aro(.36, .04, 0, 1.9, 0, 0xffc21a, [Math.PI / 2, 0, 0]), ...[1, -1].flatMap(s => [cono(.1, .3, s * .46, 2.06, 0, 0xfff3d6, [0, 0, -s * 1.1]), cono(.07, .26, s * .58, 2.22, 0, 0xfff3d6, [0, 0, -s * .1])])],
      pulpo: () => [bola(.4, 0, 2.16, 0, 0xb06be8, 3), ...[0, 1, 2, 3, 4, 5, 6].map(i => bola(.12, Math.sin(i * .898 + .45) * .4, 1.92, Math.cos(i * .898 + .45) * .4, 0x9b5de5, 2)), ...[1, -1].flatMap(s => [bola(.1, s * .15, 2.24, .33, 0xffffff, 2), bola(.05, s * .15, 2.24, .41, 0x22304f)])],
      cuerno: () => [aro(.35, .03, 0, 1.95, .03, 0xff9ec4, [Math.PI / 2, 0, 0]), cono(.09, .5, 0, 2.38, .2, 0xffc21a, [.25, 0, 0]), ...[1, -1].map(s => cono(.08, .2, s * .22, 2.16, .08, 0xffffff, [0, 0, -s * .2], 4)), ...[0, 1, 2, 3].map(i => bola(.11, 0, 2.16 - i * .11, -.08 - i * .09, [0xff70c8, 0x9d6bff, 0x4ab8ff, 0xffd23f][i], 2))],
      tiburon: () => [casco(.4, 1.86, -.03, 0x5d8fb8, 1.05), cono(.15, .4, 0, 2.38, -.08, 0x4a7aa3, [-.35, 0, 0], 4), ...[0, 1, 2, 3, 4].map(i => cono(.05, .11, -.2 + i * .1, 1.88, .33 - Math.abs(i - 2) * .03, 0xffffff, [Math.PI, 0, 0], 4)), ...[1, -1].map(s => bola(.05, s * .24, 2.08, .26, 0x17181f))],
      tele: () => [caja(.86, .72, .6, 0, 1.82, .02, 0xff8c42, null, .08), caja(.6, .48, .04, -.07, 1.82, .33, 0x9ff5ea, null, .015), ...[-.2, .06].map(x => caja(.07, .14, .03, x, 1.88, .36, 0x22304f)), caja(.26, .05, .03, -.07, 1.7, .36, 0x22304f), bola(.045, .33, 1.92, .33, 0xffffff), bola(.045, .33, 1.78, .33, 0xffffff), ...[1, -1].map(s => cil(.015, .015, .4, s * .13, 2.36, 0, 0x3b4157, [0, 0, -s * .5], 6))],
      corona: () => [cil(.31, .29, .16, 0, 2.02, 0, 0xffc21a), ...[0, 1, 2, 3, 4, 5].map(i => cono(.08, .2, Math.sin(i * 1.047) * .26, 2.18, Math.cos(i * 1.047) * .26, 0xffc21a, null, 4)), ...[0, 1, 2].map(i => bola(.05, Math.sin(i * 1.047 - 1.047) * .31, 2.02, Math.cos(i * 1.047 - 1.047) * .31, [0xee4266, 0x3a86ff, 0x2fbf71][i]))]
    },
    peinado: {
      corto: c => [casquete(c, ladera(1.915, 1.75, 1.56), .034, .012), ...[-.17, -.1, -.03, .05, .12, .18].map((x, i) => mechon(c, [[x * .5 - .02, 2.01, -.02], [x * .85, 2.035, .13], [x, 1.985, .235], [x + .035, 1.915 + (i % 2) * .012, .268]], .042)), ...[1, -1].map(s => mechon(c, [[s * .285, 1.86, .1], [s * .3, 1.79, .1], [s * .292, 1.71, .1]], .024))],
      largo: c => [casquete(c, ladera(1.93, 1.66, 1.5), .036, .012), ...[1, -1].flatMap(s => [mechon(c, [[s * .02, 2.02, .06], [s * .17, 1.98, .2], [s * .285, 1.84, .16], [s * .32, 1.6, .1], [s * .3, 1.34, .09]], .075), mechon(c, [[s * .2, 1.98, -.02], [s * .33, 1.78, -.02], [s * .35, 1.5, -.05], [s * .3, 1.26, -.06]], .1)]), ...[-.21, -.105, 0, .105, .21].map(x => mechon(c, [[x * .7, 1.98, -.14], [x * 1.1, 1.8, -.27], [x * 1.2, 1.5, -.3], [x * 1.05, 1.22 + Math.abs(x) * .2, -.27]], .115))],
      crespo: c => [casquete(c, ladera(1.93, 1.72, 1.56), .05, .02), ...[...Array(34)].map((_, i) => { const u = (i + .5) / 34, h = 1 - u * 1.25, r = Math.sqrt(Math.max(0, 1 - h * h)), a = i * 2.4; return { x: Math.sin(a) * r, y: h, z: Math.cos(a) * r }; }).filter(q => q.z < .45 || q.y > .52).map((q, i) => ({ ...huevo(.105, .1, .105, q.x * .31, 1.86 + q.y * .24, q.z * .28 - .035, c, null, 7), pinta: Cuerpo.hebras }))],
      cresta: c => [casquete(c, ladera(1.95, 1.84, 1.66), .02), ...[0, 1, 2, 3, 4, 5].map(i => mechon(c, [[0, 1.94 - (i > 3 ? (i - 3) * .07 : 0), .2 - i * .085], [0, 2.14 - Math.abs(i - 1.6) * .035, .2 - i * .1], [0, 2.33 - Math.abs(i - 1.6) * .06, .15 - i * .125]], .085))],
      coletas: c => [casquete(c, ladera(1.92, 1.72, 1.58), .034, .01), ...[1, -1].flatMap(s => [mechon(c, [[0, 2.02, .08], [s * .13, 1.985, .22], [s * .24, 1.89, .215], [s * .29, 1.78, .14]], .055), huevo(.05, .05, .05, s * .335, 1.86, -.08, 0xff6fb0), mechon(c, [[s * .33, 1.88, -.08], [s * .47, 1.86, -.09], [s * .52, 1.66, -.09], [s * .47, 1.42, -.06]], .115)])],
      lacio: c => [casquete(c, ladera(1.93, 1.62, 1.46), .032, .008), ...[[.06, 1], [.06, -1]].map(([x, s]) => mechon(c, [[x, 2.02, .05], [x + s * .13, 1.99, .2], [s * .28, 1.86, .19], [s * .315, 1.6, .13], [s * .3, 1.2, .1]], .07)), ...[-.27, -.18, -.09, 0, .09, .18, .27].map(x => mechon(c, [[x * .8, 1.96, -.12], [x * 1.12, 1.76, -.25 + Math.abs(x) * .3], [x * 1.1, 1.4, -.27 + Math.abs(x) * .3], [x * 1.02, 1.04, -.25 + Math.abs(x) * .3]], .095))],
      flequillo: c => [casquete(c, ladera(1.9, 1.66, 1.5), .036, .01), ...[-.2, -.13, -.065, 0, .065, .13, .2].map(x => mechon(c, [[x * .6, 2.02, .08], [x * .9, 1.99, .22], [x * 1.02, 1.92, .285 - x * x], [x * 1.05, 1.845, .285 - x * x * 1.4]], .05)), ...[1, -1].map(s => mechon(c, [[s * .24, 1.95, .06], [s * .32, 1.8, .05], [s * .315, 1.6, .04], [s * .27, 1.46, .05]], .085)), ...[-.18, -.06, .06, .18].map(x => mechon(c, [[x, 1.95, -.17], [x * 1.25, 1.75, -.28], [x * 1.2, 1.5, -.25]], .12))],
      lado: c => [casquete(c, ladera(1.93, 1.75, 1.56), .032, .012), ...[0, 1, 2, 3, 4].map(i => mechon(c, [[.13 - i * .01, 2.0 - i * .004, .2 - i * .075], [.02, 2.085, .2 - i * .08], [-.15, 2.045, .19 - i * .08], [-.27, 1.92 - (i < 1 ? .02 : 0), .16 - i * .07]], .062)), mechon(c, [[.13, 1.99, .17], [.23, 1.95, .13], [.29, 1.84, .06]], .045)],
      despeinado: c => [casquete(c, ladera(1.92, 1.72, 1.54), .042, .02), ...[...Array(22)].map((_, i) => { const a = i * 2.4, r = .1 + (i % 5) * .05, x = Math.sin(a) * r, z = Math.cos(a) * r - .03, s = .8 + (i % 3) * .25; return mechon(c, [[x * .8, 1.99 - r * .15, z * .8], [x * 1.15, 2.07 - r * .25, z * 1.1], [x * 1.4 + .03 * s, 2.13 - r * .55, z * 1.35 + .02]], .05, 5); }), ...[-.13, -.02, .09].map((x, i) => mechon(c, [[x, 2.03, .12], [x + .02, 2.0, .24], [x + .05, 1.89 + i * .012, .28]], .04))],
      melena: c => [casquete(c, ladera(1.93, 1.6, 1.42), .04, .012), mechon(c, [[-.05, 2.025, .06], [.1, 2.0, .21], [.25, 1.89, .21], [.3, 1.74, .13]], .06), mechon(c, [[-.05, 2.02, .06], [-.17, 1.97, .19], [-.28, 1.83, .15]], .06), ...[-1.35, -1, -.6, -.2, .2, .6, 1, 1.35].map(k => { const a = Math.PI + k * 1.25, S = Math.sin(a), C = Math.cos(a); return mechon(c, [[S * .24, 1.94, C * .22], [S * .345, 1.74, C * .31], [S * .36, 1.54, C * .31], [S * .27, 1.425, C * .25]], .1); })],
      calvo: () => []
    },
    camisa: {}, // cuellos, lazos y volantes de las blusas (estilo.js)
    lentes: {
      sol: () => [caja(.24, .15, .05, .14, 1.77, .3, 0x17181f, null, .024), caja(.24, .15, .05, -.14, 1.77, .3, 0x17181f, null, .024), caja(.62, .03, .03, 0, 1.82, .29, 0x17181f), caja(.03, .03, .3, .31, 1.8, .14, 0x17181f), caja(.03, .03, .3, -.31, 1.8, .14, 0x17181f)],
      redondas: () => [aro(.11, .02, .14, 1.76, .31, 0x3b2a1f), aro(.11, .02, -.14, 1.76, .31, 0x3b2a1f), caja(.07, .02, .02, 0, 1.78, .32, 0x3b2a1f)],
      bigote: () => [1, -1].map(s => ({ g: new THREE.SphereGeometry(.09, 10, 8).scale(1.4, .55, .5), p: [s * .09, 1.65, .29], c: 0x3b2417, r: [0, 0, -s * .25] })).map(q => ({ ...q, r: null })),
      parche: () => [cil(.1, .1, .03, .13, 1.76, .3, 0x17181f, [Math.PI / 2, 0, 0]), caja(.66, .03, .6, 0, 1.86, 0, 0x17181f)],
      antifaz: () => [caja(.26, .17, .05, .14, 1.77, .27, 0xc02440, null, .024), caja(.26, .17, .05, -.14, 1.77, .27, 0xc02440, null, .024), caja(.62, .06, .56, 0, 1.77, 0, 0xc02440), ...[1, -1].map(s => ({ g: new THREE.SphereGeometry(.05, 8, 6).scale(1.2, 1, .5), p: [s * .13, 1.77, .3], c: 0xffffff }))],
      payaso: () => [bola(.09, 0, 1.69, .32, 0xff2e3f, 2)],
      tresd: () => [caja(.24, .15, .05, .14, 1.77, .3, 0xff3b4a, null, .01), caja(.24, .15, .05, -.14, 1.77, .3, 0x26a8ff, null, .01), caja(.62, .19, .03, 0, 1.77, .285, 0xffffff)],
      corazon: () => [1, -1].flatMap(s => [bola(.065, s * .14 - .05, 1.8, .3, 0xff3f7a, 2), bola(.065, s * .14 + .05, 1.8, .3, 0xff3f7a, 2), caja(.125, .125, .05, s * .14, 1.755, .3, 0xff3f7a, [0, 0, Math.PI / 4])]).concat(caja(.62, .025, .03, 0, 1.81, .28, 0xffffff)),
      barba: () => [caja(.5, .2, .12, 0, 1.58, .24, 0xe9edf5, null, .05), { g: new THREE.ConeGeometry(.23, .5, 10), p: [0, 1.36, .25], c: 0xe9edf5, r: [Math.PI, 0, 0] }, ...[1, -1].map(s => bola(.075, s * .08, 1.66, .3, 0xffffff, 2))],
      buceo: () => [caja(.54, .28, .1, 0, 1.78, .29, 0xffc21a, null, .045), caja(.44, .18, .05, 0, 1.78, .33, 0x8fd8ff, null, .02), caja(.66, .06, .6, 0, 1.8, 0, 0x2b2e3a), cil(.035, .035, .7, .4, 1.95, .05, 0xee4266, null, 8)],
      visor: () => [caja(.66, .15, .3, 0, 1.77, .2, 0x2b2e3a, null, .06), caja(.56, .06, .04, 0, 1.77, .35, 0x3af2ff)]
    },
    espalda: {
      azul: () => mochila(0x3a86ff, 0x2463c9), roja: () => mochila(0xee4266, 0xb02445),
      capa: () => [caja(.7, 1.05, .05, 0, .92, -.32, 0xe02a48, [.16, 0, 0], .024), caja(.6, .08, .44, 0, 1.4, 0, 0xffd23f, null, .035)],
      'capa-mago': () => [caja(.74, 1.15, .05, 0, .88, -.33, 0x5b3cc4, [.16, 0, 0], .024), caja(.6, .1, .44, 0, 1.4, 0, 0xffd23f, null, .04), bola(.07, .15, 1.0, -.34, 0xffd23f), bola(.05, -.15, .8, -.38, 0xffd23f), bola(.05, -.05, 1.2, -.3, 0xffd23f)],
      guitarra: () => [cil(.24, .24, .1, -.12, .92, -.28, 0xd9542b, [Math.PI / 2, 0, 0]), cil(.17, .17, .1, .02, 1.2, -.28, 0xd9542b, [Math.PI / 2, 0, 0]), cil(.07, .07, .12, -.06, 1.02, -.29, 0x2b1a12, [Math.PI / 2, 0, 0]), caja(.07, .75, .06, .22, 1.6, -.28, 0x6b3f2a, [0, 0, -.42]), caja(.14, .16, .07, .39, 1.98, -.28, 0x2b1a12, [0, 0, -.42])],
      tortuga: () => [{ g: new THREE.SphereGeometry(.42, 14, 10).scale(1, 1.15, .55), p: [0, 1.12, -.26], c: 0x3a9b4a }, aro(.4, .06, 0, 1.12, -.22, 0xffe9a8), ...[[0, 0], [.2, .15], [-.2, .15], [.2, -.17], [-.2, -.17]].map(([x, y]) => cil(.09, .09, .05, x, 1.12 + y, x ? -.42 : -.49, 0x226b35, [Math.PI / 2, 0, 0], 6))],
      cola: () => [cono(.24, 1.0, 0, .72, -.62, 0x2fbf71, [-Math.PI / 2 - .25, 0, 0]), ...[0, 1, 2].map(i => cono(.08, .2, 0, 1.3 - i * .24, -.26 - i * .12, 0xff8c42, [-.7, 0, 0], 4))],
      arcoiris: () => [1, -1].flatMap(s => [0, 1, 2, 3].map(i => ({ g: new THREE.SphereGeometry(.2, 10, 8).scale(2.2 - i * .35, .5, .22).rotateZ(s * (.8 - i * .45)), p: [s * (.5 - i * .04), 1.5 - i * .2, -.28], c: [0xee4266, 0xffc21a, 0x2fbf71, 0x3a86ff][i] }))),
      alas: () => [1, -1].flatMap(s => [0, 1, 2].map(i => ({ g: new THREE.SphereGeometry(.2, 10, 8).scale(1.9 - i * .35, .55, .22).rotateZ(s * (.65 - i * .5)), p: [s * (.45 - i * .04), 1.42 - i * .22, -.28], c: 0xffffff }))),
      osito: () => [bola(.3, 0, 1.12, -.36, 0xc68642, 2), bola(.21, 0, 1.46, -.34, 0xc68642, 2), ...[1, -1].map(s => bola(.08, s * .16, 1.62, -.34, 0xc68642, 2)), ...[1, -1].map(s => bola(.03, s * .07, 1.5, -.53, 0x17181f)), bola(.08, 0, 1.42, -.51, 0xf0d0a0, 2), ...[1, -1].map(s => caja(.08, .5, .06, s * .18, 1.2, .18, 0x8a5a34))],
      globos: () => [[-.3, 2.9, 0xee4266], [.3, 3.0, 0x3a86ff], [0, 3.35, 0xffd23f], [.05, 2.75, 0x2fbf71]].flatMap(([x, y, c], i) => [{ g: new THREE.SphereGeometry(.24, 12, 10).scale(1, 1.2, 1), p: [x, y, -.45 - i % 2 * .15], c }, cil(.008, .008, y - 1.5, x / 2, (y + 1.1) / 2, -.38, 0xffffff, [0, 0, -x * .36], 4)]).concat(caja(.2, .2, .12, 0, 1.15, -.27, 0xffffff)),
      abeja: () => [1, -1].flatMap(s => [{ g: new THREE.SphereGeometry(.3, 12, 8).scale(1.4, .8, .12).rotateZ(s * .6), p: [s * .45, 1.55, -.32], c: 0xdff5ff }, { g: new THREE.SphereGeometry(.22, 12, 8).scale(1.3, .8, .12).rotateZ(-s * .3), p: [s * .4, 1.18, -.32], c: 0xbfe9ff }]).concat([0, 1, 2].map(i => caja(.42, .12, .2, 0, 1.32 - i * .13, -.27, i % 2 ? 0x23252f : 0xffc91f, null, .04)), cono(.07, .2, 0, .92, -.3, 0x23252f, [Math.PI, 0, 0])),
      mariposa: () => [1, -1].flatMap(s => [{ g: new THREE.SphereGeometry(.42, 14, 8).scale(1.1, 1, .08).rotateZ(s * .5), p: [s * .55, 1.6, -.33], c: 0x9b5de5 }, { g: new THREE.SphereGeometry(.28, 14, 8).scale(1.1, 1, .1).rotateZ(s * .5), p: [s * .57, 1.62, -.335], c: 0x26e0ff }, { g: new THREE.SphereGeometry(.31, 14, 8).scale(.9, 1.1, .08), p: [s * .42, .98, -.33], c: 0xff70a6 }, bola(.09, s * .42, .98, -.36, 0xffd23f, 1)]),
      'capa-oro': () => [caja(.78, 1.2, .05, 0, .86, -.33, 0xffc21a, [.16, 0, 0], .024), caja(.8, .14, .1, 0, .3, -.43, 0xffffff, null, .04), caja(.62, .16, .5, 0, 1.42, 0, 0xffffff, null, .07), ...[-.25, 0, .25].map(x => bola(.03, x, 1.43, .25, 0x23252f))],
      dragon: () => [1, -1].flatMap(s => [{ ...perfil([[0, 0], [.35, .55], [1.25, .75], [1.0, .3], [1.05, -.05], [.7, .02], [.6, -.35], [.3, -.12]], .05, 0xc02440, 0), r: [0, s > 0 ? -Math.PI / 2 - .35 + Math.PI : -Math.PI / 2 + .35, 0], p: [s * .1, 1.35, -.3] }]).concat([0, 1, 2].map(i => cono(.07, .18, 0, 1.4 - i * .22, -.27, 0xffc21a, [-1.2, 0, 0], 4))),
      jet: () => [1, -1].flatMap(s => [cil(.14, .14, .5, s * .17, 1.15, -.32, 0xd5dbe6), casco(.14, 1.4, -.32, 0xee4266, 1.2), cono(.14, .2, s * .17, 1.5, -.32, 0xee4266), cil(.08, .15, .14, s * .17, .85, -.32, 0x3b4157), cono(.09, .28, s * .17, .66, -.32, 0xff9a2e, [Math.PI, 0, 0])]).filter(q => q.p[0] !== 0)
    }
  };
  function mochila(c, d) { return [caja(.46, .5, .22, 0, 1.16, -.27, c, null, .09), caja(.34, .2, .1, 0, 1.05, -.38, d, null, .04), caja(.08, .5, .06, .18, 1.2, .18, d), caja(.08, .5, .06, -.18, 1.2, .18, d)]; }

  // color, manga larga y dibujo del pecho
  const CAMISAS = { corazon: [0xffffff, 0, '❤️'], gatito: [0xff9ec4, 0, '🐱'], panda: [0x9ff0cf, 0, '🐼'], musica: [0x26c6da, 0, '🎵'], arcoiris: [0x8fd8ff, 0, '🌈'], unicornio: [0xc9b0ff, 0, '🦄'], marinero: [0xf4f6fb, 1, '⚓'], galaxia: [0x2b1f5c, 1, '🪐'], ninja: [0x1d1f28, 1, '🥷'], campeon: [0xe0273c, 1, '🥇'], diamante: [0x8fe9ff, 1, '💎'], diez: [0xffffff, 0, '10', '#2463c9'], rayas: [0xffffff, 0, 'rayas'], estrella: [0x2463c9, 0, '⭐'], dino: [0x8fdc6a, 0, '🦖'], pizza: [0xff8c42, 0, '🍕'], cohete: [0x23305c, 0, '🚀'], fuego: [0x23242e, 0, '🔥'], piloto: [0xee4266, 1, '🏁'], genio: [0x9b5de5, 0, '🧠'], leyenda: [0xffc21a, 1, '🏆'], heroe: [0x2450d8, 1, '⚡'], traje: [0x20222d, 1, 'traje'], astro: [0xf1f4fa, 1, '🚀'] };
  const PANTALON = { 'corto-rojo': [0xee4266, 1], marinero: [0x23305c, 0], ninja: [0x1d1f28, 0], galaxia: [0x2b1f5c, 0], diamante: [0x8fe9ff, 0], 'corto-verde': [0x2fbf71, 1], 'corto-playa': [0xff8c42, 1], piloto: [0xee4266, 0], astro: [0xf1f4fa, 0] };
  const ZAPATO = { lluvia: 0xffd23f, fuego: 0xff5a1f, ninja: 0x1d1f28, diamante: 0xbff2ff, botas: 0x7a4a2c, patas: 0x2fbf71, luna: 0xd9dfea };
  const VESTIDOS = {}, FALDAS = {}, CALZADO = {}, tiene = (o, k) => Object.prototype.hasOwnProperty.call(o, k); // se llenan en estilo.js
  const sueltos = ['nada', 'audifonos', 'gato', 'corona', 'flores', 'cuerno', 'reno'], altos = ['crespo', 'cresta', 'afro', 'puas', 'mono', 'monitos', 'copete', 'rapado']; // gorros que no aplastan el pelo, y peinados que no caben debajo de un gorro
  const texturas = {};
  function pecho(d, color) {
    if (!texturas[d]) texturas[d] = new THREE.MeshLambertMaterial({ transparent: true, polygonOffset: true, polygonOffsetFactor: -2, map: G.tex(128, 128, (x, w) => {
      x.clearRect(0, 0, w, w); x.textAlign = 'center'; x.textBaseline = 'middle';
      if (d === 'rayas') { x.fillStyle = '#ee4266'; for (let i = 0; i < 4; i++) x.fillRect(0, 10 + i * 32, w, 15); }
      else if (d === 'traje') { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(34, 0); x.lineTo(94, 0); x.lineTo(64, 100); x.fill(); x.fillStyle = '#ee4266'; x.beginPath(); x.moveTo(40, 8); x.lineTo(64, 20); x.lineTo(88, 8); x.lineTo(88, 34); x.lineTo(64, 22); x.lineTo(40, 34); x.fill(); }
      else { x.font = (color ? 'bold 84px "Trebuchet MS",' : '84px ') + 'sans-serif'; x.fillStyle = color || '#000'; x.fillText(d, 64, 70); }
    }) });
    return texturas[d];
  }

  return {
    piezas: { FORMAS, CAMISAS, PANTALON, ZAPATO, VESTIDOS, FALDAS, CALZADO, casco, cil, aro, cono, gorra }, sueltos,
    tiene: (g, id) => !!FORMAS[g][id],
    casco: c => FORMAS.cabeza.piloto().map((q, i) => i ? q : { ...q, c }),
    base: () => Object.fromEntries(Object.entries(ROPA).map(([k, g]) => [k, g.base])),
    // Ponerse algo: una camisa o un pantalón quitan el vestido, y al revés. Todo el que cambie una prenda pasa por aquí
    pon(look, g, id) { look[g] = id; if (g === 'camisa' || g === 'pantalon') look.vestido = 'nada'; return look; },
    ponSet(look, prendas) { return Object.assign(look, { disfraz: 'nada', vestido: 'nada' }, prendas); },
    lleva: (look, g) => (g === 'camisa' || g === 'pantalon') && (look.vestido || 'nada') !== 'nada' ? null : look[g] || ROPA[g].base, // lo que de verdad se le ve
    crear(look) {
      Cuerpo.detalle(fino());
      const D = Object.prototype.hasOwnProperty.call(DISFRACES, look.disfraz) && DISFRACES[look.disfraz];
      if (D) { const g = crearPersona({ camisa: D.camisa, pantalon: D.pantalon, zapato: D.zapato, piel: D.piel ?? Cuerpo.color(look.piel, dato('piel', look.piel)[3]), rasgos: { ...Cuerpo.leer(look), barba: 0, cuello: 0 }, fino: fino(), pelo: D.cejas, cinto: D.pantalon, manga: 1, extra: D.piezas(look) }); if (D.pecho) Cuerpo.pecho(g, pecho(D.pecho)); Lugares.vestir(g, look); return g; }
      const pelo = Cuerpo.color(look.pelo, dato('pelo', look.pelo)[3]), piel = Cuerpo.color(look.piel, dato('piel', look.piel)[3]), ci = dato('camisa', look.camisa), pa = dato('pantalon', look.pantalon), za = dato('zapato', look.zapato);
      const V = tiene(VESTIDOS, look.vestido) ? VESTIDOS[look.vestido] : null, C = V ? [V.c, V.m, V.d] : CAMISAS[ci[0]] || [ci[3], 0], F = V ? V.f : FALDAS[pa[0]], osc = c => new THREE.Color(c).multiplyScalar(.7).getHex(), P = V ? V.p || [osc(V.f.c), 2] : F ? [F.debajo ?? osc(F.c), F.medias ? 0 : 2] : PANTALON[pa[0]] || [pa[3], 0], Z = CALZADO[za[0]], cab = dato('cabeza', look.cabeza)[0], pei = dato('peinado', look.peinado)[0], extra = [];
      // Debajo de un gorro el pelo se aplasta; con casco cerrado no se ve
      const tapa = !sueltos.includes(cab);
      if (cab === 'piloto' || cab === 'astro' || cab === 'tele') { if (cab === 'astro') extra.push(...FORMAS.peinado.corto(pelo).map(q => ({ ...q, g: q.g.clone().scale(.98, .95, .98) }))); }
      else if (tapa && altos.includes(pei)) extra.push(casquete(pelo, ladera(1.95, 1.7, 1.52), .045), ...[1, -1].map(s => ({ ...huevo(.07, .1, .1, s * .3, 1.74, -.1, pelo), pinta: Cuerpo.hebras })));
      else if (tapa) extra.push(...FORMAS.peinado[pei](pelo).filter((q, i) => i || q.cabe).map(Cuerpo.aplasta)); else extra.push(...FORMAS.peinado[pei](pelo));
      for (const g of ['cabeza', 'pintura', 'lentes', 'espalda']) { const f = FORMAS[g][dato(g, look[g])[0]]; if (f) extra.push(...f()); }
      { const f = V ? V.x : FORMAS.camisa[ci[0]]; if (f) extra.push(...f()); }
      const bota = ['botas', 'luna', 'lluvia', 'ninja', 'nube', 'hielo', 'leyenda'].includes(za[0]);
      const g = crearPersona({ camisa: C[0], pantalon: P[0], piel, pelo, zapato: ZAPATO[za[0]] || za[3], manga: C[1], corto: P[1], cinto: V ? V.cinta ?? osc(V.c) : F ? F.cinta ?? osc(F.c) : undefined, falda: F, calzado: Z && Z[0], adorno: Z && Z[1], bota, extra, rasgos: Cuerpo.leer(look), fino: fino() });
      if (C[2]) Cuerpo.pecho(g, pecho(C[2], C[3])); Lugares.vestir(g, look); return g;
    }
  };
})();
