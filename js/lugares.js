'use strict';
// Zonas sociales: la Plaza de Compras, la Playa, el Mirador (en la cima de un edificio) y la Feria.
// Aquí están los edificios, lo que vende cada local, las sillas, el ascensor, la noria y los trampolines.
// Para agregar un local: una línea en `local(...)` dentro de su zona. Para agregar algo que se vende: una línea en CARTA o en JUGUETES.
const LUGARES = {
  comercio: { cuadra: '4,2', ico: '🛍️', nombre: 'Plaza de Compras' }, mirador: { cuadra: '3,6', ico: '🏙️', nombre: 'Mirador del Cielo' },
  feria: { cuadra: '0,3', ico: '🎡', nombre: 'La Feria' }, playa: { ico: '🏖️', nombre: 'La Playa' }, disco: { cuadra: '2,5', ico: '💃', nombre: 'La Disco' },
  carros: { cuadra: '5,4', ico: '🚗', nombre: 'Concesionario' }, motos: { cuadra: '1,6', ico: '🏍️', nombre: 'Motos y Bicis' }, lujo: { cuadra: '5,6', ico: '🏎️', nombre: 'Súper Carros' },
  taller: { cuadra: '1,3', ico: '🔧', nombre: 'Taller del Centro' }, taller2: { cuadra: '4,0', ico: '🔧', nombre: 'Taller del Norte' },
  gas1: { cuadra: '0,2', ico: '⛽', nombre: 'Gasolinera El Colibrí' }, gas2: { cuadra: '6,1', ico: '⛽', nombre: 'Gasolinera El Delfín' }, gas3: { cuadra: '2,6', ico: '⛽', nombre: 'Gasolinera El Flamenco' },
  trabajos: { cuadra: '5,5', ico: '💼', nombre: 'Oficina de Trabajos' }, hospital: { cuadra: '3,0', ico: '🏥', nombre: 'Hospital' },
  gym: { cuadra: '6,4', ico: '🏋️', nombre: 'Gimnasio' }, academia: { cuadra: '4,6', ico: '🎓', nombre: 'Academia del Futuro' }
};
const PLAYA = { x: 66, z0: BORDE - 22, z1: BORDE + 54 }, ALTO_MIRADOR = 30;
// Lo que se come da un poder un rato. [id, dibujo, nombre, precio, poder]
const PODERES = { rapido: ['👟', 'Corres más rápido', 60], salto: ['🦘', 'Saltas más alto', 60], iman: ['🧲', 'Atraes las monedas', 45], doble: ['✨', 'Monedas dobles', 40] };
const CARTA = {
  helados: [['cono', '🍦', 'Cono de vainilla', 4, 'rapido'], ['paleta', '🍭', 'Paleta arcoíris', 5, 'salto'], ['copa', '🍨', 'Copa gigante', 10, 'iman'], ['granizado', '🍧', 'Granizado', 6, 'rapido'], ['dona', '🍩', 'Dona', 5, 'salto'], ['torta', '🍰', 'Torta de fiesta', 14, 'doble']],
  restaurante: [['pizza', '🍕', 'Pizza', 8, 'salto'], ['hamburguesa', '🍔', 'Hamburguesa', 9, 'rapido'], ['taco', '🌮', 'Taco', 7, 'rapido'], ['fruta', '🍉', 'Frutas', 5, 'salto'], ['jugo', '🧃', 'Jugo', 4, 'rapido'], ['banquete', '🍝', 'Plato del chef', 15, 'doble']],
  mar: [['coco', '🥥', 'Agua de coco', 5, 'rapido'], ['pescado', '🐟', 'Pescado frito', 9, 'salto'], ['pina', '🍍', 'Piña', 5, 'salto'], ['sandia', '🍉', 'Sandía', 5, 'rapido'], ['sopa', '🍲', 'Sopa de mar', 10, 'iman'], ['langosta', '🦞', 'Langosta', 16, 'doble']],
  fiesta: [['limonada', '🍋', 'Limonada', 4, 'rapido'], ['limofresa', '🍓', 'Limonada de fresa', 5, 'salto'], ['limococo', '🥥', 'Limonada de coco', 6, 'iman'], ['papitas', '🍟', 'Papitas', 6, 'rapido'], ['galletas', '🍪', 'Galletas', 5, 'salto'], ['nachos', '🧀', 'Nachos con queso', 13, 'doble']],
  navidad: [['chocolate', '☕', 'Chocolate caliente', 5, 'rapido'], ['jengibre', '🍪', 'Galleta de jengibre', 5, 'salto'], ['bunuelo', '🧆', 'Buñuelos', 6, 'rapido'], ['natilla', '🍮', 'Natilla', 7, 'iman'], ['baston', '🍬', 'Bastón de dulce', 4, 'salto'], ['cena', '🍗', 'Cena de Navidad', 16, 'doble']],
  feria: [['palomitas', '🍿', 'Palomitas', 4, 'rapido'], ['algodon', '🍭', 'Algodón de azúcar', 5, 'salto'], ['perro', '🌭', 'Perro caliente', 7, 'rapido'], ['manzana', '🍎', 'Manzana dulce', 5, 'salto'], ['churro', '🥨', 'Churros', 6, 'iman'], ['malteada', '🥤', 'Malteada', 12, 'doble']]
};
// Los juguetes son para siempre. [id, dibujo, nombre, precio, qué hace]
const JUGUETES = [['molinillo', '🎐', 'Molinillo', 25, 'Gira con el viento'], ['burbujas', '🫧', 'Burbujas', 35, 'Toca JUGAR para soplar'], ['globo', '🎈', 'Globo', 40, 'Caes flotando'], ['pelota', '⚽', 'Pelota', 50, 'Toca JUGAR y patéala'], ['cometa', '🪁', 'Cometa', 60, 'Vuela detrás de ti'], ['varita', '🪄', 'Varita de estrellas', 80, 'Toca JUGAR: ¡estrellas!'], ['patineta', '🛹', 'Patineta', 150, 'Vas mucho más rápido a pie'], ['trompeta', '🎺', 'Trompeta', 45, 'Toca JUGAR y suena'], ['paraguas', '☂️', 'Paraguas', 55, 'Caes flotando'], ['confeti', '🎊', 'Lanzaconfeti', 75, 'Toca JUGAR: ¡fiesta!'], ['saltarin', '🦘', 'Palo saltarín', 260, 'Saltas mucho más alto'], ['tabla', '🛸', 'Tabla voladora', 900, 'La más rápida a pie']];

const Lugares = (() => {
  const $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v);
  let J, locales = [], sillas = [], trampolines = [], noria = null, tenderos = [], abierto = null, montado = null, junto = 0, poder = null, bola3 = null;
  const letrero = (texto, color, w = 9, h = 1.5) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: G.tex(512, 86, (x, a, b) => { x.fillStyle = color; x.fillRect(0, 0, a, b); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, 0, a, 8); x.fillStyle = '#fffaf0'; x.font = 'bold 46px "Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(texto, a / 2, b / 2 + 3, a - 24); }) }));
  const css3 = c => '#' + c.toString(16).padStart(6, '0'), cil = (a, b, h, x, y, z, c, n = 14) => ({ g: new THREE.CylinderGeometry(a, b, h, n), p: [x, y, z], c });

  // ---------- Construir ----------
  function construir(H) { // la llama Ciudad.crear; H trae las ayudas de la ciudad (escena, arbol, tema…)
    locales = []; sillas = []; trampolines = []; tenderos = []; noria = null; montado = null; const { T, g } = H, centro = k => k.split(',').map(v => nodo(+v) + PASO / 2);
    const malla = (p, x, y, z) => { const m = new THREE.Mesh(juntar(p), matMate); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    // Un local: `mira` es hacia dónde da la puerta (1 = +z, -1 = -z). `y` es la altura del piso
    function local(x, z, mira, y, d) {
      const W = 9, F = 6, c = d.color, p = [caja(W, 4, F, 0, 2, 0, 0xfff6e6, null, .12), caja(W + .3, .5, F + .3, 0, .25, 0, c, null, .1), caja(W + .5, .45, F + .5, 0, 4.15, 0, c, null, .1), caja(4.6, 1.9, .2, -1.6, 2, mira * F / 2, 0x3d6ea8), caja(4.9, .3, .9, -1.6, 1, mira * (F / 2 + .3), 0xc98850), caja(1.7, 2.7, .2, 3, 1.35, mira * F / 2, 0x7a4a32), caja(1.2, 1, .1, 3, 1.9, mira * (F / 2 + .1), 0x9fd0ee)];
      for (let k = 0; k < 9; k++) p.push(caja(1, .14, 1.9, -4 + k, 3.35, mira * (F / 2 + .85), k % 2 ? 0xffffff : c, [mira * .28, 0, 0]));
      malla(p, x, y, z); const l = letrero(d.nombre.toUpperCase(), css3(c)); l.position.set(x, y + 5.1, z + mira * (F / 2 - .2)); if (mira < 0) l.rotation.y = Math.PI; g.add(l); const q = cartel(d.ico, 2.2); q.position.set(x, y + 7.2, z); g.add(q);
      Ciudad.edificios.push({ x0: x - W / 2, x1: x + W / 2, z0: z - F / 2, z1: z + F / 2, alto: y + 4.3 });
      const v = crearPersona({ camisa: c, pantalon: 0x35507a, piel: H.elige([0xffd9b8, 0xe8b48a, 0xb97a50, 0x7c4c30]), pelo: H.elige([0x2e221e, 0x6b3f22, 0xe3b04b]), largo: H.rnd() < .5 }); v.position.set(x + 5.4, y, z + mira * 3.4); v.rotation.y = mira > 0 ? 0 : Math.PI; g.add(v); tenderos.push(v);
      locales.push({ ...d, x: x + 1, z: z + mira * (F / 2 + 2.4), y });
    }
    // Mesa con sombrilla y cuatro sillas donde uno se puede sentar
    function mesa(x, z, y, c) {
      const p = [cil(1.15, 1.15, .12, 0, .95, 0, 0xfffaf0), cil(.1, .14, 3.6, 0, 1.8, 0, 0xe8e4dc), { g: new THREE.ConeGeometry(2.3, .9, 8), p: [0, 3.7, 0], c }];
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, s = Math.sin(a), q = Math.cos(a); p.push(caja(.75, .12, .75, s * 1.95, .5, q * 1.95, c), caja(s ? .12 : .75, .75, s ? .75 : .12, s * 2.3, .9, q * 2.3, c), cil(.09, .09, .5, s * 1.95, .25, q * 1.95, 0x4a5162, 6)); sillas.push({ x: x + s * 1.95, z: z + q * 1.95, y: y + .56, a: a + Math.PI }); }
      malla(p, x, y, z); Ciudad.arboles.push({ x, z, r: .9, alto: y + 3 });
    }
    const banca = (x, z, y, a) => { const m = malla([caja(2.4, .15, .7, 0, .55, 0, 0xc98850), caja(2.4, .6, .12, 0, .95, -.35, 0xc98850), caja(.15, .5, .6, .9, .25, 0, 0x3b4157), caja(.15, .5, .6, -.9, .25, 0, 0x3b4157)], x, y, z); m.rotation.y = a; for (const s of [-.6, .6]) sillas.push({ x: x + Math.cos(a) * s, z: z - Math.sin(a) * s, y: y + .63, a }); };
    const luces = (x0, x1, z, y) => { const p = [cil(.12, .16, 5, x0, 2.5, z, 0x3b4157, 8), cil(.12, .16, 5, x1, 2.5, z, 0x3b4157, 8)]; for (let k = 1; k < 12; k++) { const u = k / 12; p.push(bola(.17, x0 + (x1 - x0) * u, 4.9 - Math.sin(u * Math.PI) * 1.1, z, [0xffd23f, 0xff70a6, 0x3dffa0, 0x5ac8ff][k % 4])); } return p; };

    { // ---------- Plaza de Compras ----------
      const [x, z] = centro(LUGARES.comercio.cuadra), y = .2; LUGARES.comercio.x = x; LUGARES.comercio.z = z;
      malla([caja(43, .08, 43, 0, .04, 0, 0xf6e7cf), cil(8, 8, .1, 0, .08, 0, 0xffc9d6, 40), cil(6.6, 6.6, .12, 0, .09, 0, 0xfffaf0, 40), ...luces(-20, 20, -5, 0), ...luces(-20, 20, 5, 0)], x, y, z);
      local(x - 13, z - 15, 1, y, { tipo: 'ropa', nombre: 'Ropa', ico: '👕', color: 0x3a86ff, grupos: ['conjunto', 'vestido', 'camisa', 'pantalon', 'zapato', 'espalda'] }); local(x + 11, z - 15, 1, y, { tipo: 'ropa', nombre: 'Disfraces', ico: '🎭', color: 0x9b5de5, grupos: ['disfraz', 'cabeza', 'lentes', 'pintura'] });
      local(x - 13, z + 15, -1, y, { tipo: 'ropa', nombre: 'Peluquería', ico: '💇', color: 0xff70a6, grupos: ['peinado', 'pelo', 'cabeza', 'pintura', 'piel'] }); local(x + 11, z + 15, -1, y, { tipo: 'juguetes', nombre: 'Juguetería', ico: '🧸', color: 0xff8c42 });
      mesa(x - 9, z, y, 0xee4266); mesa(x + 9, z, y, 0x2fbf71); mesa(x, z - 5.5, y, 0xffd23f); mesa(x, z + 5.5, y, 0x3a86ff); for (const [a, b] of [[-21, 0], [21, 0], [-1, -21], [-1, 21]]) H.arbol(x + a, z + b, 1.1);
    }
    { // ---------- Mirador: un edificio con restaurante, ropa y trampolín en la cima ----------
      const [x, z] = centro(LUGARES.mirador.cuadra), R = 19, A = ALTO_MIRADOR; LUGARES.mirador.x = x; LUGARES.mirador.z = z;
      const vidrio = G.tex(256, 256, (q, w) => { q.fillStyle = '#e8edf5'; q.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const d = q.createLinearGradient(0, k * 64, 0, k * 64 + 60); d.addColorStop(0, T.noche ? '#ffd98a' : '#1f4a80'); d.addColorStop(1, T.noche ? '#ff9de0' : '#7cc4ee'); q.fillStyle = d; q.fillRect(i * 64 + 4, k * 64 + 5, 56, 50); } }, 5, 4);
      const m = new THREE.Mesh(new THREE.BoxGeometry(R * 2, A, R * 2), new THREE.MeshLambertMaterial({ map: vidrio, envMap: G.cubo, combine: THREE.MixOperation, reflectivity: .22, ...(T.noche || Ciudad.vivo ? { emissive: 0x888888, emissiveMap: vidrio } : {}) })); if (Ciudad.vivo) Ciudad.vivo.luces.push({ m: m.material, r: .22 }); m.position.set(x, A / 2, z); m.castShadow = m.receiveShadow = true; g.add(m);
      const B = [caja(R * 2 + 1, .5, R * 2 + 1, 0, -.21, 0, 0xd9b98a), cil(5, 5, .1, -9, .03, -1, 0xffffff, 36), cil(4.3, 4.3, .12, -9, .03, -1, 0x3a86ff, 36), caja(.7, .14, 4, -10.2, .04, -1, 0xffffff), caja(.7, .14, 4, -7.8, .04, -1, 0xffffff), caja(2, .14, .7, -9, .04, -1, 0xffffff)];
      // Baranda de vidrio, con un hueco para el trampolín que da a la playa
      const baranda = (x0, x1, z0, z1) => { B.push(caja(Math.max(.14, x1 - x0), 1.1, Math.max(.14, z1 - z0), (x0 + x1) / 2, .55, (z0 + z1) / 2, 0xbfe6fa)); Ciudad.edificios.push({ x0: x + x0 - .1, x1: x + x1 + .1, z0: z + z0 - .1, z1: z + z1 + .1, alto: A + 1.1 }); };
      baranda(-R, R, -R, -R); baranda(-R, -R, -R, R); baranda(R, R, -R, R); baranda(-R, -2, R, R); baranda(2, R, R, R); B.push(caja(3.4, .2, 5.5, 0, .02, R + 2.2, 0xffd23f), ...[-1, 0, 1].map(k => caja(1, .22, .5, k, .03, R + 4.4, 0xee4266)), ...luces(-17, 17, 8, 0));
      malla(B, x, A, z); Ciudad.edificios.push({ x0: x - R, x1: x + R, z0: z - R, z1: z + R, alto: A - .1 }); Ciudad.pisos.push({ x0: x - R, x1: x + R, z0: z - R, z1: z + R, alto: A }, { x0: x - 1.7, x1: x + 1.7, z0: z + R, z1: z + R + 5, alto: A });
      local(x - 12, z - 14, 1, A, { tipo: 'comida', carta: 'restaurante', nombre: 'Restaurante del Cielo', ico: '🍽️', color: 0xee4266 }); local(x + 10, z - 14, 1, A, { tipo: 'ropa', nombre: 'Boutique', ico: '👑', color: 0xd99a00, grupos: null });
      mesa(x + 3, z - 3, A, 0xee4266); mesa(x + 10, z - 3, A, 0xffd23f); mesa(x + 12, z + 5, A, 0x9b5de5); banca(x - 12, z + 16.6, A, 0); banca(x + 9, z + 16.6, A, 0);
      const e = letrero('⬆ MIRADOR DEL CIELO ⬆', '#22304f', 15, 2.2); e.position.set(x, 5.4, z - R - .1); e.rotation.y = Math.PI; g.add(e); malla([caja(4.4, 4, .3, 0, 2, 0, 0xd99a00), caja(3.6, 3.5, .34, 0, 1.75, 0, 0x4a5163), caja(.12, 3.5, .4, 0, 1.75, 0, 0xffd23f)], x, .2, z - R);
      malla([caja(4.2, 3.6, 2.4, 0, 1.8, 0, 0xd99a00, null, .1), caja(3, 3, .2, 0, 1.5, -1.2, 0x4a5163)], x - 14.5, A, z + 9); Ciudad.edificios.push({ x0: x - 16.6, x1: x - 12.4, z0: z + 7.8, z1: z + 10.2, alto: A + 3.6 });
      locales.push({ tipo: 'ascensor', nombre: 'Subir a la cima', ico: '🛗', x, z: z - R - 2.6, y: .2, va: [x - 11, A, z + 4, .7] }, { tipo: 'ascensor', nombre: 'Bajar a la calle', ico: '🛗', x: x - 14.5, z: z + 5.6, y: A, va: [x, .2, z - R - 3.4, Math.PI] });
    }
    { // ---------- Feria: noria, trampolines y puestos ----------
      const [x, z] = centro(LUGARES.feria.cuadra), y = .2, R = 13; LUGARES.feria.x = x; LUGARES.feria.z = z;
      malla([caja(43, .08, 43, 0, .04, 0, 0xbfe8a8), caja(7, .1, 43, 0, .06, 0, 0xffe3a3), ...luces(-20, 20, 0, 0)], x, y, z);
      const col = [0xee4266, 0xffd23f, 0x3a86ff, 0x2fbf71, 0x9b5de5, 0xff8c42, 0xff70a6, 0x00bbc9], q = new THREE.Group(), rueda = new THREE.Group(), p = [];
      for (const s of [-1.3, 1.3]) { p.push({ g: new THREE.TorusGeometry(R, .22, 8, 48), p: [0, 0, s], c: 0xffffff }, { g: new THREE.TorusGeometry(R * .55, .14, 6, 36), p: [0, 0, s], c: 0xff70a6 }); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; p.push({ g: new THREE.CylinderGeometry(.13, .13, R * 2, 6), r: [0, 0, a], p: [0, 0, s], c: col[k] }); } }
      p.push({ g: new THREE.CylinderGeometry(1, 1, 3.4, 16), r: [Math.PI / 2, 0, 0], p: [0, 0, 0], c: 0xffd23f }); const mr = new THREE.Mesh(juntar(p), matMate); mr.castShadow = true; rueda.add(mr); q.add(rueda); q.position.set(x - 11, y + R + 3, z - 11); q.rotation.y = Math.PI / 2; g.add(q);
      const cabinas = col.map(c => { const m = new THREE.Mesh(juntar([caja(2.2, 1, 2, 0, -1.9, 0, c, null, .15), caja(2.4, .2, 2.2, 0, .1, 0, c, null, .08), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => caja(.1, 1.6, .1, a, -.7, b * .9, 0xffffff))]), matMate); m.castShadow = true; q.add(m); return m; });
      malla([1, -1].flatMap(s => [{ g: new THREE.CylinderGeometry(.35, .45, R + 4.6, 8), r: [s * .32, 0, 0], p: [2.2, (R + 3) / 2, s * 2.6], c: 0x3a86ff }, { g: new THREE.CylinderGeometry(.35, .45, R + 4.6, 8), r: [s * .32, 0, 0], p: [-2.2, (R + 3) / 2, s * 2.6], c: 0x3a86ff }]).concat(caja(7, .5, 12, 0, .25, 0, 0xf4f1e8, null, .1)), x - 11, y, z - 11); Ciudad.edificios.push({ x0: x - 14.5, x1: x - 7.5, z0: z - 17, z1: z - 5, alto: 3 });
      noria = { q, rueda, cabinas, R, giro: 0 }; locales.push({ tipo: 'noria', nombre: 'Subir a la noria', ico: '🎡', x: x - 5, z: z - 11, y, precio: 5 });
      local(x + 13, z - 15, 1, y, { tipo: 'comida', carta: 'feria', nombre: 'Dulces', ico: '🍿', color: 0xee4266 }); local(x + 13, z + 15, -1, y, { tipo: 'juguetes', nombre: 'Juguetes', ico: '🎈', color: 0x9b5de5 });
      for (const [a, b, c] of [[-16, 9, 0x3a86ff], [-9, 15, 0xff70a6], [-17, 17, 0x2fbf71]]) { malla([{ g: new THREE.TorusGeometry(2.5, .35, 8, 28), r: [Math.PI / 2, 0, 0], p: [0, .55, 0], c }, cil(2.4, 2.4, .1, 0, .5, 0, 0x2b2e3a, 28)], x + a, y, z + b); trampolines.push({ x: x + a, z: z + b, r: 2.4 }); }
      const l = letrero('TRAMPOLINES: ¡SALTA!', '#3a86ff', 8, 1.3); l.position.set(x - 13, 3.4, z + 20.6); l.rotation.y = Math.PI; g.add(l); mesa(x + 8, z - 1.5, y, 0xff70a6); mesa(x + 16, z - 1.5, y, 0xffd23f); H.arbol(x + 3, z - 20, 1); H.arbol(x + 3, z + 20, 1);
    }
    { const [x, z] = centro(LUGARES.disco.cuadra); LUGARES.disco.x = x; LUGARES.disco.z = z; Disco.construir({ H, x, z, malla, local, mesa, luces, cil, letrero }); }
    Talleres.construir({ H, malla, letrero, locales, centro, cil }); Gasolina.construir({ H, malla, letrero, locales, centro, cil }); Trabajos.construir({ H, malla, letrero, locales, centro, cil }); Atleta.construir({ H, malla, letrero, locales, centro, cil }); Academia.construir({ H, malla, letrero, locales, centro, cil }); Barrio.construir({ ...H, locales, sillas }); tenderos.push(...locales.gente);
    { // ---------- Playa ----------
      const X = PLAYA.x, Z0 = PLAYA.z0, Z1 = PLAYA.z1, zc = (Z0 + Z1) / 2; LUGARES.playa.x = 0; LUGARES.playa.z = Z0 + 34;
      const arena = new THREE.Mesh(new THREE.BoxGeometry(X * 2 + 8, 2, Z1 - Z0 + 4), new THREE.MeshLambertMaterial({ color: T.arena, map: G.grano(.16, 30, 12) })); arena.position.set(0, -1.05, zc + 2); arena.receiveShadow = true; g.add(arena);
      const espuma = new THREE.Mesh(new THREE.PlaneGeometry(X * 2 + 20, Z1 - Z0 + 16), new THREE.MeshBasicMaterial({ color: T.noche ? 0x6d86d8 : 0xffffff, transparent: true, opacity: .45 })); espuma.rotation.x = -Math.PI / 2; espuma.position.set(0, -.95, zc + 2); g.add(espuma);
      const y = 0; local(-38, Z0 + 14, 1, y, { tipo: 'comida', carta: 'helados', nombre: 'Heladería', ico: '🍦', color: 0xff70a6 }); local(-14, Z0 + 14, 1, y, { tipo: 'comida', carta: 'mar', nombre: 'Sabor a Mar', ico: '🦞', color: 0x00a6b8 }); local(20, Z0 + 14, 1, y, { tipo: 'ropa', nombre: 'Moda de playa', ico: '🩳', color: 0xff8c42, grupos: ['vestido', 'pantalon', 'lentes', 'cabeza', 'camisa', 'zapato'] });
      mesa(-44, Z0 + 26, y, 0xff70a6); mesa(-34, Z0 + 26, y, 0xffffff); mesa(-18, Z0 + 26, y, 0x00bbc9); mesa(-8, Z0 + 26, y, 0xffd23f);
      // Toallas con sombrilla frente al mar
      for (let k = 0; k < 7; k++) { const x = -52 + k * 12, z = Z1 - 14 + (k % 2) * 4, c = [0xee4266, 0x3a86ff, 0xffd23f, 0x2fbf71][k % 4]; malla([caja(1.6, .06, 3, 0, .03, 0, c), caja(1.62, .07, .4, 0, .03, .9, 0xffffff), cil(.07, .09, 3, 1.4, 1.5, -.8, 0xffffff, 6), { g: new THREE.ConeGeometry(2, .8, 8), p: [1.4, 3.1, -.8], c }], x, y, z); sillas.push({ x, z: z - .5, y: y + .12, a: 0 }); }
      // Cancha de voleibol, faro y muelle
      const vp = [cil(.12, .12, 3, -5, 1.5, 0, 0x3a86ff, 8), cil(.12, .12, 3, 5, 1.5, 0, 0x3a86ff, 8)]; for (let k = 0; k < 4; k++) vp.push(caja(10, .05, .05, 0, 1.7 + k * .38, 0, 0xffffff)); for (let k = -5; k <= 5; k++) vp.push(caja(.05, 1.2, .05, k, 2.25, 0, 0xffffff)); malla(vp, 44, y, Z0 + 34);
      const fp = []; for (let k = 0; k < 5; k++) fp.push(cil(2.5 - k * .28, 2.78 - k * .28, 3, 0, 1.5 + k * 3, 0, k % 2 ? 0xee4266 : 0xffffff, 18)); fp.push(cil(2.1, 2.1, .3, 0, 15.1, 0, 0x3b4157, 18), cil(1, 1, 1.8, 0, 16.1, 0, 0xfff3a0), { g: new THREE.ConeGeometry(1.6, 1.4, 14), p: [0, 17.7, 0], c: 0xee4266 }); malla(fp, X - 7, y, Z1 - 7); Ciudad.arboles.push({ x: X - 7, z: Z1 - 7, r: 2.8 });
      for (const [a, b] of [[-60, 24], [-60, 40], [-58, 58], [-26, 40], [6, 10], [34, 18], [60, 22], [58, 44], [14, 46], [-52, 10]]) H.arbol(a, Z0 + b, 1 + H.rnd() * .5, !T.nieve);
      Ciudad.playas = [[-30, Z1 - 5], [30, Z1 - 5], [0, Z0 + 38], [-58, Z0 + 50], [52, Z0 + 12]];
    }
  }
  const marcas = () => ['comercio', 'mirador', 'feria', 'playa', 'disco'].map(k => ({ ...LUGARES[k], tipo: 'social' })).concat(Talleres.marcas(), Gasolina.marcas(), Trabajos.marcas(), Atleta.marcas(), Academia.marcas(), Barrio.marcas(), ['hospital', 'academia'].map(id => ({ tipo: 'saber', ico: SALAS[id].ico, nombre: SALAS[id].nombre, x: Edificios.puertas[id].x, z: Edificios.puertas[id].z })));

  // ---------- Paso a paso ----------
  const pos = () => J.vehiculo || J.jugador;
  const cerca = () => { if (J.carrera || montado || (Ciudad.circuito && !Mapas.aqui())) return null; if (Mapas.aqui()) return Mapas.cerca(); const o = pos(), R = J.carro ? 5.5 : 3; return locales.find(l => Math.abs(l.y - o.y) < 2 && Math.hypot(l.x - o.x, l.z - o.z) < (l.r || R) && !(J.carro && (l.tipo === 'ascensor' || l.tipo === 'noria'))) || null; };
  const sillaCerca = () => { const j = J.jugador; if (J.vehiculo || j.sentado || montado || J.carrera || Ciudad.circuito) return null; let m = null, d = 1.7; for (const s of sillas) { const q = Math.hypot(s.x - j.x, s.z - j.z); if (q < d && Math.abs(s.y - j.y) < 1.2) { d = q; m = s; } } return m; };
  const amigoAlLado = () => { const o = pos(); return [...Red.otros.values()].find(q => q.ciudad === Ciudad.id && Math.hypot(q.x - o.x, q.z - o.z) < 7 && Math.abs(q.y - o.y) < 3); };
  function paso(dt, t) {
    const p = J.camara.position; tenderos.forEach((v, i) => { v.visible = Math.hypot(v.position.x - p.x, v.position.z - p.z) < 75; if (!v.visible) return; animarPersona(v, 0, dt, false); v.userData.bd.rotation.x = -2.6; v.userData.bd.rotation.z = Math.sin(t * 5 + i) * .35; });
    if (noria) { noria.giro += dt * .22; noria.rueda.rotation.z = noria.giro; noria.cabinas.forEach((c, k) => { const a = noria.giro + k * Math.PI / 4; c.position.set(Math.cos(a) * noria.R, Math.sin(a) * noria.R, 0); }); }
    if (montado) { const c = noria.cabinas[montado.k], w = c.getWorldPosition(new THREE.Vector3()), j = J.jugador; montado.t += dt; Object.assign(j, { x: w.x, y: w.y - 2.2, z: w.z, vy: 0, piso: true }); j.g.position.set(j.x, j.y, j.z); if (montado.t > 28.5) bajarNoria(); }
    if (poder) { poder.t -= dt; if (poder.t <= 0) poder = null; pintarPoder(); }
    if (J.jugador.sentado) { const o = amigoAlLado(); if (o) { junto += dt; if (junto > 20) { junto = 0; J.ganar(ECONOMIA.paseo); Sonido.moneda(); J.aviso(`🤝 ¡Rato con amigos! +${ECONOMIA.paseo} 🪙`); } } }
    pasoPelota(dt);
  }
  function pintarPoder() { const q = $('poder'); ver('poder', !!poder); if (poder) { const [ico, n] = PODERES[poder.id]; q.textContent = `${ico} ${n} ${Math.ceil(poder.t)}`; } }
  // Camina más rápido, salta más alto… lo que diga lo que comiste o el juguete
  const a_pie = () => ({ vel: (poder && poder.id === 'rapido' ? 1.4 : 1) * ({ patineta: 1.5, tabla: 1.7 }[J.guardado.look.juguete] || 1), salto: Math.max(poder && poder.id === 'salto' ? 1.45 : 1, J.guardado.look.juguete === 'saltarin' ? 1.6 : 1), flota: ['globo', 'paraguas'].includes(J.guardado.look.juguete) });
  const darPoder = id => { poder = { id, t: PODERES[id][2] }; pintarPoder(); };
  const rebota = (x, z) => Mapas.aqui() ? Mapas.rebota(x, z) : Ciudad.circuito ? MegaPista.rebota(x, z) : trampolines.some(q => Math.hypot(q.x - x, q.z - z) < q.r);

  // ---------- Usar un local ----------
  function entrar() {
    const l = cerca(); if (!l) return; if (l.usar) return l.usar(); J.soltar();
    if (l.tipo === 'ropa') { $('hud').classList.add('oculto'); Tienda.abrir('ropa', false, null, l.grupos); }
    else if (l.tipo === 'carros') { $('hud').classList.add('oculto'); Tienda.abrir('carros', false, null, null, l); }
    else if (l.tipo === 'taller') { if (J.carro && J.carro.propio) J.guardado[J.carro.t.barco ? 'barco' : Mapas.ruedas() ? 'rueda' : 'actual'] = J.carro.tipo; $('hud').classList.add('oculto'); Tienda.abrir('taller'); }
    else if (l.tipo === 'trabajo') Trabajos.abrir(l.cuales);
    else if (l.tipo === 'gym') Atleta.abrir(true);
    else if (l.tipo === 'ascensor') { const [x, y, z, a] = l.va, j = J.jugador; Object.assign(j, { x, y, z, a, vy: 0, piso: true }); J.cam.giro = a; J.cam.salta = true; Sonido.aro(); J.aviso(y > 5 ? '🏙️ ¡Qué vista! Camina hasta la tabla amarilla y salta' : '🚶 De vuelta en la calle'); }
    else if (l.tipo === 'noria') { if (J.guardado.monedas < l.precio) { Sonido.no(); J.aviso(`La noria cuesta ${l.precio} 🪙`); return; } J.ganar(-l.precio); let k = 0, m = 9e9; noria.cabinas.forEach((c, i) => { if (c.position.y < m) { m = c.position.y; k = i; } }); montado = { k, t: 0 }; J.jugador.g.visible = true; Sonido.fanfarria(); J.aviso('🎡 ¡Disfruta la vista!'); J.botones(); }
    else abrirLocal(l);
  }
  function bajarNoria() { montado = null; const l = locales.find(q => q.tipo === 'noria'), j = J.jugador; Object.assign(j, { x: l.x + 1.5, z: l.z, y: l.y, vy: 0, piso: true }); J.cam.salta = true; J.botones(); }
  function camaraNoria() { const w = noria.cabinas[montado.k].getWorldPosition(new THREE.Vector3()), a = J.cam.giro = J.cam.lib > 0 ? J.cam.giro : Math.PI / 2 + Math.sin(montado.t * .16) * 1.1; J.cam.lib -= .016; J.camara.position.set(w.x - Math.sin(a) * 5.5, w.y + .8, w.z - Math.cos(a) * 5.5); J.camara.lookAt(w.x + Math.sin(a) * 12, w.y - 3.2, w.z + Math.cos(a) * 12); }
  function abrirLocal(l) { abierto = l; pintarLocal(); ver('local', true); }
  const tieneJuguete = id => (J.guardado.juguetes = J.guardado.juguetes || []).includes(id);
  function pintarLocal(deja) {
    const l = abierto, g = J.guardado; $('l-titulo').textContent = l.ico + ' ' + l.nombre; $('l-monedas').textContent = g.monedas;
    if (!deja) $('l-texto').textContent = l.tipo === 'juguetes' ? 'Los juguetes son tuyos para siempre' : amigoAlLado() ? '¡Hoy comes con amigos: todo a mitad de precio!' : 'La comida da energía ⚡ para correr más. Con un amigo al lado, todo vale la mitad';
    const l2 = l.tipo === 'juguetes' ? JUGUETES.map(([id, ico, n, p, que]) => ({ id, ico, n, p, que, mio: tieneJuguete(id), puesto: g.look.juguete === id })) : CARTA[l.carta].map(([id, ico, n, p, po]) => ({ id, ico, n, p: precio(p), po, que: `⚡ +${Energia.valor(p)} · ` + PODERES[po][0] + ' ' + PODERES[po][1] }));
    $('l-cosas').replaceChildren(...l2.map(o => { const b = document.createElement('button'); b.className = 'destino' + (o.puesto ? ' aqui' : !o.mio && o.p > g.monedas ? ' falta' : ''); b.innerHTML = `<em>${o.ico}</em><b>${o.n}</b><small>${o.que}</small><span>${o.puesto ? '✅ Lo llevas: guardar' : o.mio ? 'Es tuyo: ¡sácalo!' : o.p + ' 🪙'}</span>`; b.onclick = () => comprar(o); return b; }));
  }
  const precio = p => amigoAlLado() ? Math.ceil(p / 2) : p;
  function comprar(o) {
    const g = J.guardado, juguete = abierto.tipo === 'juguetes';
    if (juguete && o.mio) { g.look.juguete = o.puesto ? undefined : o.id; Sonido.puerta(); J.vestir(); J.guardar(); return pintarLocal(); }
    if (g.monedas < o.p) { Sonido.no(); $('l-texto').textContent = `Te faltan ${o.p - g.monedas} 🪙`; return; }
    if (!juguete && Energia.llena()) { Sonido.no(); $('l-texto').textContent = 'Tu bolsa está llena. ¡Primero come algo! 😋'; return; }
    J.ganar(-o.p); Sonido.compra();
    if (juguete) { g.juguetes.push(o.id); g.look.juguete = o.id; J.vestir(); J.guardar(); return pintarLocal(); }
    Energia.guardarComida(o.id); $('l-texto').textContent = `${o.ico} ¡A la bolsa! Afuera toca COMER 😋`; pintarLocal(true);
  }

  // ---------- Sentarse ----------
  function sentarse() { const s = sillaCerca(); if (!s) return; const j = J.jugador; j.sentado = s; Object.assign(j, { x: s.x, z: s.z, y: s.y - .56, a: s.a, vy: 0, piso: true }); Sonido.puerta(); J.botones(); }
  function levantarse() { const j = J.jugador, s = j.sentado; if (!s) return; j.sentado = null; const [x, z] = [s.x + Math.sin(s.a + Math.PI) * 1.5, s.z + Math.cos(s.a + Math.PI) * 1.5]; j.x = x; j.z = z; j.y = Ciudad.suelo(x, z); J.botones(); }
  const pose = g => { const u = g.userData; u.pi.rotation.x = u.pd.rotation.x = -1.45; u.bi.rotation.x = u.bd.rotation.x = -.7; u.talla.position.y = .78 - u.cad * u.alto; u.sombra.visible = false; }; // la cadera queda en la silla, sea alto o bajito

  // ---------- Cosas que se llevan en la mano ----------
  const DIBUJO = Object.fromEntries(Object.values(CARTA).flat().map(q => [q[0], q[1]])), mapas = {};
  function vestir(g, look) { // la llama Ropa.crear: así también lo ven los amigos
    if (look.mano && DIBUJO[look.mano]) { const m = mapas[look.mano] = mapas[look.mano] || G.tex(96, 96, x => { x.clearRect(0, 0, 96, 96); x.font = '72px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(DIBUJO[look.mano], 48, 54); }), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, toneMapped: false })); s.scale.setScalar(.85); s.position.set(0, -.78, .3); g.userData.bi.add(s); }
    const j = look.juguete, t = [], palo = (x, y, z, h, c = 0xc98850) => cil(.03, .03, h, x, y, z, c, 6);
    if (j === 'globo') t.push(palo(-.45, 1.9, .1, 1.7, 0xffffff), { g: new THREE.SphereGeometry(.5, 16, 12).scale(1, 1.2, 1), p: [-.45, 3.2, .1], c: 0xee4266 }, { g: new THREE.ConeGeometry(.12, .16, 8), p: [-.45, 2.58, .1], c: 0xee4266 });
    if (j === 'molinillo') t.push(palo(-.5, 1.3, .35, 1.3, 0xffffff), ...[0, 1, 2, 3].map(k => ({ g: new THREE.ConeGeometry(.17, .42, 3), r: [0, 0, k * Math.PI / 2 + .4], p: [-.5 + Math.sin(-k * Math.PI / 2) * .24, 1.95 + Math.cos(k * Math.PI / 2) * .24, .38], c: [0xee4266, 0xffd23f, 0x3a86ff, 0x2fbf71][k] })), bola(.07, -.5, 1.95, .46, 0xffffff));
    if (j === 'burbujas') t.push(cil(.13, .13, .32, -.5, .95, .35, 0x3a86ff, 10), { g: new THREE.TorusGeometry(.15, .03, 6, 14), p: [-.5, 1.42, .35], c: 0xff70a6 }, palo(-.5, 1.2, .35, .3, 0xff70a6));
    if (j === 'pelota') t.push(bola(.3, -.5, .95, .25, 0xffffff, 2), ...[[0, 0, .29], [.2, .2, .1], [-.2, .15, .15], [0, -.22, .18], [0, .28, 0]].map(([a, b, c]) => bola(.09, -.5 + a, .95 + b, .25 + c, 0x23252f)));
    if (j === 'cometa') t.push({ g: new THREE.CylinderGeometry(.015, .015, 5.6, 4), r: [-.75, 0, 0], p: [-.45, 2.9, -1.9], c: 0xffffff }, { g: new THREE.OctahedronGeometry(1).scale(.7, 1, .06), r: [-.5, 0, 0], p: [-.45, 5.1, -3.9], c: 0xff8c42 }, caja(.06, 2, .05, -.45, 5.1, -3.84, 0x3a86ff, [-.5, 0, 0]), ...[0, 1, 2].map(k => caja(.3, .12, .05, -.45 + (k % 2 ? .1 : -.1), 3.9 - k * .4, -3.5 - k * .1, [0xee4266, 0xffd23f, 0x2fbf71][k])));
    if (j === 'varita') t.push(palo(-.5, 1.15, .35, .8, 0x5b3cc4), { g: new THREE.OctahedronGeometry(.22), p: [-.5, 1.65, .35], c: 0xffd23f });
    if (j === 'trompeta') t.push({ g: new THREE.CylinderGeometry(.04, .04, .6, 8), r: [Math.PI / 2, 0, 0], p: [-.5, 1.25, .5], c: 0xffc21a }, { g: new THREE.ConeGeometry(.17, .3, 14), r: [-Math.PI / 2, 0, 0], p: [-.5, 1.25, .9], c: 0xffc21a });
    if (j === 'paraguas') { t.push(palo(-.5, 1.75, .2, 1.8, 0x8a5230)); for (let k = 0; k < 8; k++) t.push({ g: new THREE.ConeGeometry(1.05, .5, 3, 1, false, k * .7854, .7854), p: [-.5, 2.75, .2], c: k % 2 ? 0xffffff : 0xee4266 }); }
    if (j === 'confeti') t.push({ g: new THREE.CylinderGeometry(.15, .1, .6, 12), r: [.9, 0, 0], p: [-.5, 1.2, .5], c: 0x9b5de5 }, { g: new THREE.CylinderGeometry(.17, .17, .1, 12), r: [.9, 0, 0], p: [-.5, 1.4, .75], c: 0xffd23f });
    if (j === 'saltarin') t.push(palo(0, .85, .42, 1.6, 0xee4266), caja(.6, .07, .07, 0, 1.6, .42, 0x23252f), caja(.6, .07, .2, 0, .34, .42, 0xffd23f), ...[0, 1, 2].map(k => ({ g: new THREE.TorusGeometry(.08, .025, 6, 12), r: [Math.PI / 2, 0, 0], p: [0, .08 + k * .08, .42], c: 0x8b93a5 })));
    if (j === 'tabla') t.push(caja(.52, .09, 1.6, 0, .12, 0, 0x26e0ff, null, .04), caja(.3, .05, 1.2, 0, .18, 0, 0x2b2d4a, null, .02), ...[-.5, .5].map(z => ({ g: new THREE.CylinderGeometry(.16, .22, .08, 12), p: [0, .04, z], c: 0xff70a6 })));
    if (j === 'patineta') t.push(caja(.42, .07, 1.35, 0, .06, 0, 0xee4266, null, .03), ...[-.42, .42].flatMap(z => [-.17, .17].map(x => ({ g: new THREE.CylinderGeometry(.07, .07, .08, 8), r: [0, 0, Math.PI / 2], p: [x, 0, z], c: 0xffd23f }))));
    if (t.length) { const m = new THREE.Mesh(juntar(t), matMate); m.castShadow = true; g.userData.talla.add(m); g.userData.juguete = m; }
  }
  const conJuego = ['burbujas', 'pelota', 'varita', 'trompeta', 'confeti'];
  function jugar() {
    const j = J.jugador, id = J.guardado.look.juguete, fx = Math.sin(j.a), fz = Math.cos(j.a);
    if (id === 'burbujas') { for (let k = 0; k < 14; k++) J.Particulas.lanzar(j.x + fx, j.y + 1.5, j.z + fz, fx * al(1, 3) + al(-1, 1), al(.6, 2), fz * al(1, 3) + al(-1, 1), uno([0xbfeaff, 0xe6d0ff, 0xffffff]), al(.12, .3), al(1.6, 3), -.4); Sonido.gesto('cara'); }
    else if (id === 'trompeta') { Sonido.bocina(uno(['rey', 'cancion', 'fiesta'])); J.estallido(j.x + fx, j.y + 1.4, j.z + fz, [0xffd23f, 0xffffff], 8, 2); }
    else if (id === 'confeti') { J.estallido(j.x + fx * 1.5, j.y + 1.8, j.z + fz * 1.5, J.FIESTA, 60, 7); Sonido.fanfarria(); }
    else if (id === 'varita') { J.estallido(j.x + fx, j.y + 2, j.z + fz, [0xffd23f, 0xff70a6, 0x9b5de5, 0xffffff], 26, 5); Sonido.aro(); }
    else if (id === 'pelota') { if (!bola3) { bola3 = { m: new THREE.Mesh(juntar([bola(.45, 0, 0, 0, 0xffffff, 2), ...[[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]].map(q => bola(.16, ...q.map(v => v * .34), 0x23252f))]), matMate) }; bola3.m.castShadow = true; J.escena.add(bola3.m); } Object.assign(bola3, { x: j.x + fx * 1.2, y: j.y + 1, z: j.z + fz * 1.2, vx: fx * 11, vy: 5, vz: fz * 11, id: Ciudad.id }); Sonido.salto(); }
  }
  function pasoPelota(dt) {
    const b = bola3; if (!b) return; b.m.visible = b.id === Ciudad.id; if (!b.m.visible) return;
    b.vy -= 18 * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; const h = Ciudad.suelo(b.x, b.z) + .45;
    if (h - b.y > 1) { b.x -= b.vx * dt * 2; b.z -= b.vz * dt * 2; b.vx *= -.7; b.vz *= -.7; } else if (b.y < h) { b.y = h; b.vy = b.vy < -2 ? -b.vy * .62 : 0; b.vx *= Math.exp(-.8 * dt); b.vz *= Math.exp(-.8 * dt); }
    const c = chocarCirculo(null, b.x, b.z, .45, b.y); if (c) { b.x += c[0] * c[2]; b.z += c[1] * c[2]; const vn = b.vx * c[0] + b.vz * c[1]; if (vn < 0) { b.vx -= c[0] * vn * 1.7; b.vz -= c[1] * vn * 1.7; } }
    const o = pos(), d = Math.hypot(b.x - o.x, b.z - o.z), R = J.carro ? 2.4 : .95; if (d < R && Math.abs(b.y - o.y) < 2) { const v = J.carro ? Math.hypot(J.carro.vx, J.carro.vz) * 1.2 + 3 : 11; b.vx = (b.x - o.x) / (d || 1) * v; b.vz = (b.z - o.z) / (d || 1) * v; b.vy = 4.5; Sonido.gesto('cara'); }
    b.m.position.set(b.x, b.y, b.z); b.m.rotation.x += b.vz * dt * 2; b.m.rotation.z -= b.vx * dt * 2;
  }
  // Paracaídas: sale solo al caer desde muy alto
  let telaP = null;
  function paracaidas(g, si) {
    let p = g.userData.para; if (!si) { if (p) p.visible = false; return; }
    if (!p) { telaP = telaP || juntar([...[0, 1, 2, 3, 4, 5, 6, 7].map(k => ({ g: new THREE.SphereGeometry(2.3, 4, 6, k * Math.PI / 4, Math.PI / 4, 0, 1.35).scale(1, .75, 1), p: [0, 3.2, 0], c: k % 2 ? 0xffffff : 0xee4266 })), ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => ({ g: new THREE.CylinderGeometry(.02, .02, 2.9, 4), r: [b * .45, 0, -a * .45], p: [a * .75, 2.6, b * .75], c: 0xffffff }))]); p = g.userData.para = new THREE.Mesh(telaP, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); g.add(p); }
    p.visible = true;
  }

  return {
    construir, marcas, paso, darPoder, cerca, sillaCerca, entrar, sentarse, levantarse, pose, vestir, a_pie, rebota, paracaidas, camaraNoria, jugar, amigoAlLado, tieneJuguete,
    conJuego: () => !J.vehiculo && !montado && conJuego.includes(J.guardado.look.juguete), montado: () => !!montado, poder: () => poder && poder.id, get locales() { return locales; }, get sillas() { return sillas; }, get trampolines() { return trampolines; },
    preparar(j) {
      J = j;
      $('b-entrar').onclick = entrar; $('b-sentar').onclick = sentarse; $('b-jugar-j').onclick = jugar; $('l-cerrar').onclick = () => ver('local', false); $('b-noria').onclick = () => { if (montado) bajarNoria(); };
    },
    ciudadNueva() { montado = null; if (J) J.jugador.sentado = null; if (bola3) bola3.m.visible = false; }
  };
})();
