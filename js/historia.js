'use strict';
// 📖 La historia: «La Gran Estrella de Dylandia». El protagonista es quien juega: los personajes le hablan por su nombre.
// Un capítulo nuevo es una fila en CAPITULOS y sus pasos se escriben como en mision.js. No hay villanos: todo se resuelve ayudando, corriendo o pensando.
// Lo que lleva cada uno queda en guardado.historia = { c: capítulo, p: paso, on: si va andando, fin: si ya la terminó }.
const PREMIO_CAP = { monedas: 60, gemas: 2, xp: 80 }, PREMIO_FINAL = { monedas: 500, gemas: 20, xp: 300, ropa: ['cabeza:corona-estelar', 'espalda:capa-estelar'] };
const PERSONAJES = {
  lucero: ['Lucero', '🌟'], candil: ['Don Candil', '🧓', { camisa: 0x7a4bd0, pantalon: 0x3b4157, piel: 0xffd9b8, pelo: 0xf1f1f1, gorra: 0xffc91f }], coral: ['Capitana Coral', '👩‍✈️', { camisa: 0x1f7fd8, pantalon: 0xffffff, piel: 0xb97a50, pelo: 0xc4552d, largo: true, gorra: 0xffffff }],
  duna: ['Duna', '🧕', { camisa: 0xff9a3d, pantalon: 0xe8c07a, piel: 0xb97a50, pelo: 0x2e221e, largo: true }], pluma: ['Hada Pluma', '🧚', { camisa: 0xff8fd0, pantalon: 0xb28bff, piel: 0xffd9b8, pelo: 0xe3b04b, largo: true }], rulo: ['Rulo', '🛹', { camisa: 0x2fbf71, pantalon: 0x22304f, piel: 0xe8b48a, pelo: 0x6b3f22, gorra: 0xee4266 }],
  nieve: ['Abuela Nieve', '👵', { camisa: 0xd7263d, pantalon: 0x7a4a32, piel: 0xffd9b8, pelo: 0xffffff, largo: true }], copo: ['Copo', '⛄', { camisa: 0xffffff, pantalon: 0xffffff, piel: 0xffffff, pelo: 0x2b2e3a, gorra: 0x2b2e3a }], rebote: ['Rey Rebote', '🤴', { camisa: 0x8f4fe8, pantalon: 0xffd23f, piel: 0xe8b48a, pelo: 0x2e221e, gorra: 0xffd23f }],
  sofi: ['Sofi Pistas', '🕵️‍♀️', { camisa: 0xb98b52, pantalon: 0x4a3426, piel: 0x7c4c30, pelo: 0x2e221e, largo: true, gorra: 0xb98b52 }], bambu: ['Maestra Lin', '🥋', { camisa: 0xffffff, pantalon: 0xffffff, piel: 0xffd9b8, pelo: 0x2e221e, largo: true }], nube: ['Piloto Nube', '👨‍✈️', { camisa: 0x8a5a34, pantalon: 0x35507a, piel: 0xe8b48a, pelo: 0x6b3f22, gorra: 0x8a5a34 }], chispin: ['Chispín', '🤖']
};
const CAPITULOS = [
  { m: 'dilania', ico: '🌃', nombre: 'Se apagó la estrella', pasos: [
    { t: 'habla', q: 'candil', en: [4, 24], l: ['¡Hola, {n}! Soy Don Candil. Yo cuido la Gran Estrella de Dylandia.', 'Anoche la estrella se apagó… ¡y se partió en diez pedazos! Cayeron por todos los mapas.', 'Necesito a alguien valiente que los encuentre. ¿Me ayudas, {n}?'] },
    { t: 'junta', n: 8, ico: '✨', que: 'las chispas que dejó', en: [0, 30], r: 34 },
    { t: 'habla', q: 'candil', en: [4, 24], l: ['¡Mira, {n}! Las chispas se juntaron solas y… ¡están vivas!'], fin: 'lucero' },
    { t: 'ruta', como: 'carro', p: [[35, 10], [35, -20], [52, -35], [90, -35], [105, -18], [105, 18], [88, 35], [52, 35]] },
    { t: 'acertijo', q: 'candil', en: [44, 48], x: 'El primer pedazo está dentro de esta caja. Se abre con un acertijo: «Entre más grande es, menos se ve». ¿Qué es?', op: ['La oscuridad', 'Un elefante', 'La montaña'], ay: 'Piensa en lo que pasa cuando apagas la luz.' }] },
  { m: 'm_agua', ico: '⛵', nombre: 'Las perlas de la capitana', pasos: [
    { t: 'habla', q: 'coral', en: [4, 214], l: ['¡Ahoy, {n}! Soy la Capitana Coral. Anoche cayó una luz en mi mar.', 'Las olas la escondieron, pero dejó caracolas brillantes en la playa. ¡Júntalas!'] },
    { t: 'junta', n: 6, ico: '🐚', que: 'las caracolas brillantes', en: [8, 236], r: 30 },
    { t: 'ruta', como: 'barco', p: [[50, 140], [66, 105], [34, 84], [-4, 100], [-30, 130], [0, 158]] },
    { t: 'acertijo', q: 'coral', en: [4, 214], x: '¡El pedazo brilla debajo del mapa! Dime: «Tengo ríos sin agua y ciudades sin casas». ¿Qué soy?', op: ['Un mapa', 'Un barco', 'Una isla'], ay: 'Lo usas para no perderte.' }] },
  { m: 'm_arena', ico: '🏜️', nombre: 'El desierto que canta', pasos: [
    { t: 'habla', q: 'duna', en: [4, 206], l: ['Bienvenido al desierto, {n}. Soy Duna. De noche la arena canta… y anoche cantó muy fuerte.', 'Algo brillante se enterró cerca. Escucha a Lucero: te dirá si estás frío o caliente.'] },
    { t: 'busca', ico: '🔔', que: 'la campana de arena', en: [[30, 170], [-50, 180], [0, 140], [56, 210]] },
    { t: 'ruta', como: 'carro', p: [[34, 190], [58, 160], [80, 128], [48, 104], [8, 112], [-20, 140], [-2, 176]] },
    { t: 'orden', q: 'duna', en: [4, 206], x: 'La campana toca una canción. ¡Apréndete el orden!', l: ['🌙', '🔔', '⭐', '🐫'] },
    { t: 'acertijo', q: 'duna', en: [4, 206], x: 'La arena ya canta contigo. Última pregunta: ¿qué se moja mientras seca?', op: ['La toalla', 'El sol', 'La arena'], ay: 'La usas al salir del baño.' }] },
  { m: 'm_cuento', ico: '🐉', nombre: 'El dragón que no dormía', pasos: [
    { t: 'habla', q: 'pluma', en: [-4, 146], l: ['¡{n}! Soy el Hada Pluma. El dragón Pincel no puede dormir: ¡un pedazo de estrella brilla debajo de su cama!', 'Vamos a hacerle una almohada suavecita. Necesito plumas.'] },
    { t: 'junta', n: 7, ico: '🪶', que: 'plumas para la almohada', en: [0, 110], r: 30 },
    { t: 'orden', q: 'pluma', en: [-4, 60], x: 'Ahora una canción de cuna. Repite conmigo:', l: ['🎵', '🌙', '🎵', '💤'] },
    { t: 'quieto', en: [6, 34], seg: 6, x: '¡Shhh! Quédate quieto, se está durmiendo' },
    { t: 'habla', q: 'pluma', en: [-4, 60], l: ['¡Se durmió! Y mira lo que había debajo de la cama…', 'Qué raro, {n}. Al lado había una huella redonda, como de una rueda pequeña.'] }] },
  { m: 'm_ruedas', ico: '🛹', nombre: 'El reto de Rulo', pasos: [
    { t: 'habla', q: 'rulo', en: [0, 92], l: ['¿Qué más, {n}? Soy Rulo. Anoche vi pasar una lucecita rodando a toda velocidad.', 'Solo alguien rápido la alcanza. ¡Sigue mis aros sobre ruedas!'] },
    { t: 'ruta', como: 'ruedas', p: [[18, 84], [30, 64], [6, 58], [-22, 64], [-44, 84], [-20, 92]], x: 'Pasa por los aros, sobre ruedas o a pie' },
    { t: 'junta', n: 6, ico: '🔩', que: 'los tornillos del camino', en: [0, 74], r: 28 },
    { t: 'acertijo', q: 'rulo', en: [0, 92], x: 'Encontraste el pedazo y seis tornillos. ¿Quién va por ahí perdiendo tornillos?', op: ['Un robot', 'Un gato', 'Un pájaro'], ay: 'Está hecho de metal.' }], ropa: 'camisa:lucero' },
  { m: 'm_navidad', ico: '🎄', nombre: 'El pueblo sin luces', pasos: [
    { t: 'habla', q: 'nieve', en: [6, 140], l: ['¡Qué bueno que viniste, {n}! Soy la Abuela Nieve. Se apagaron las luces del pueblo.', 'Los bombillos se regaron por la nieve. ¿Me ayudas a juntarlos?'] },
    { t: 'junta', n: 9, ico: '💡', que: 'los bombillos', en: [0, 108], r: 34 },
    { t: 'acompana', q: 'copo', de: [-60, 104], a: [6, 140], l: ['¡Brrr! Soy Copo. Me perdí en la oscuridad y me dio susto.', '¿Vas conmigo hasta donde la Abuela Nieve?'], x: 'Lleva a Copo donde la Abuela Nieve' },
    { t: 'habla', q: 'nieve', en: [6, 140], l: ['¡Volvió la luz! Copo tenía un pedazo de estrella en la bufanda.', 'Él dice que un robot chiquito se lo regaló para que no tuviera miedo. ¡Qué robot tan amable!'] }] },
  { m: 'm_colchon', ico: '🤸', nombre: 'Salta hasta las nubes', pasos: [
    { t: 'habla', q: 'rebote', en: [2, 104], l: ['¡Boing, {n}! Soy el Rey Rebote. El pedazo se quedó pegado en una nube.', 'Aquí se llega saltando. Salta seguido y verás qué alto subes.'] },
    { t: 'altura', h: 8, en: [2, 90], x: 'Rebota hasta llegar a 8 metros' },
    { t: 'junta', n: 7, ico: '☁️', que: 'las nubecitas', en: [0, 84], r: 28 },
    { t: 'acertijo', q: 'rebote', en: [2, 104], x: 'Vuela sin alas y llora sin ojos. ¿Qué es?', op: ['La nube', 'El pájaro', 'El balón'], ay: 'Cuando llora, llueve.' }] },
  { m: 'm_misterio', ico: '🔍', nombre: 'La detective y las huellas', pasos: [
    { t: 'habla', q: 'sofi', en: [-2, 132], l: ['{n}, soy Sofi Pistas, detective. Alguien está juntando las luces, y ya sé cosas de él.', 'Busca la libreta que se le cayó. Está por aquí cerca.'] },
    { t: 'busca', ico: '📒', que: 'la libreta', en: [[24, 118], [-32, 110], [10, 92], [-14, 88]] },
    { t: 'acertijo', q: 'sofi', en: [-2, 132], x: 'La libreta dice: «No me gusta la noche. Con una lucecita duermo mejor. Bip bip». ¿Por qué guarda las luces?', op: ['Le da miedo la oscuridad', 'Quiere venderlas', 'Quiere ser famoso'], ay: 'Lee otra vez: ¿qué es lo que no le gusta?' },
    { t: 'orden', q: 'sofi', en: [-2, 132], x: 'Entonces no es malo: ¡está asustado! Aquí está la clave de su puerta:', l: ['🔴', '🔵', '🔴', '🟡', '🟢'] },
    { t: 'habla', q: 'sofi', en: [-2, 132], l: ['¡Se abrió! Aquí hay otro pedazo y una foto de una isla con aviones.', 'Allá debe vivir. Pero antes, busca a la Maestra Lin: te enseñará a hablar con alguien asustado.'] }] },
  { m: 'm_dojo', ico: '⛩️', nombre: 'La maestra del silencio', pasos: [
    { t: 'habla', q: 'bambu', en: [6, 116], l: ['Te esperaba, {n}. Soy la Maestra Lin.', 'Para ayudar a alguien con miedo hacen falta tres cosas: calma, paciencia y buenas palabras.'] },
    { t: 'quieto', en: [14, 96], seg: 8, x: 'Respira. Quieto como una montaña' },
    { t: 'ruta', como: 'pie', p: [[18, 82], [40, 74], [52, 56], [38, 40], [12, 44], [-10, 60]] },
    { t: 'acertijo', q: 'bambu', en: [6, 116], x: 'Un amigo tiene miedo. ¿Qué le dices?', op: ['Tranquilo, yo te acompaño', '¡Qué miedoso!', 'Ese no es mi problema'], ay: '¿Qué te gustaría que te dijeran a ti?' },
    { t: 'habla', q: 'bambu', en: [6, 116], l: ['Ya estás listo. Este pedazo de estrella es tuyo, {n}. Ve a la isla de los aviones.'] }] },
  { m: 'm_cielo', ico: '🛩️', nombre: 'El robot que temía la noche', pasos: [
    { t: 'habla', q: 'nube', en: [-60, 140], l: ['¡{n}! Soy el Piloto Nube. Tu robot vive detrás de mi hangar. Se llama Chispín.', 'Es muy tímido. Si vuelas por mis aros, dejarás un camino de luz y saldrá a mirar.'] },
    { t: 'ruta', como: 'avion', p: [[40, 40, 22], [0, -30, 30], [-70, -60, 34], [-140, 0, 32], [-150, 80, 26]] },
    { t: 'acertijo', q: 'chispin', en: [-60, 118], x: 'Bip… hola. Soy Chispín. Guardé las luces porque de noche me da miedo. ¿Estás bravo conmigo?', op: ['No. Ven, yo te acompaño', 'Sí, muy bravo', 'Devuélvelas ya'], ay: 'Acuérdate de lo que dijo la Maestra Lin.' },
    { t: 'habla', q: 'chispin', en: [-60, 118], l: ['¿De verdad? ¡Bip! Nadie me había dicho eso.', 'Toma, este es el último pedazo que yo tenía. Si la estrella vuelve a brillar… ¡ya nadie tendrá miedo de noche!'] }] },
  { m: 'dilania', ico: '🌟', nombre: 'El gran final', pasos: [
    { t: 'habla', q: 'candil', en: [4, 24], l: ['¡{n}, lo lograste! ¡Tienes todos los pedazos!', 'Ahora hay que despertar la ciudad: enciende los faroles del camino y llévanos a la playa.'] },
    { t: 'ruta', como: 'carro', p: [[35, 60], [35, 100], [35, 135], [35, 170], [35, 205], [35, 232]], x: 'Enciende los faroles hasta la playa' },
    { t: 'acompana', q: 'chispin', de: [30, 262], a: [0, 292], l: ['Bip… hay mucha gente, {n}. Me da pena.', '¿Me das la mano?'], x: 'Lleva a Chispín con sus nuevos amigos' },
    { t: 'orden', q: 'candil', en: [-6, 286], x: '¡Todos listos! Para encenderla hay que decir los colores de la estrella:', l: ['💛', '💙', '💚', '💜', '🧡'] }] }
];
// Una estrella de cinco puntas (R: tamaño, f: gordura) lista para juntar()
const formaEstrella = (R, x, y, z, c, f = .08, r) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? R * .48 : R; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: f, bevelEnabled: false }); g.translate(0, 0, -f / 2); return { g, p: [x, y, z], c, r }; };
(() => { // La ropa que se gana en la historia
  const { FORMAS, CAMISAS, cil, aro } = Ropa.piezas, A = Math.PI / 2, mas = (g, l) => ROPA[g].cosas.push(...l.map(([id, n, ico]) => [id, n, PREMIO, ico])), dos = f => [1, -1].flatMap(f);
  mas('camisa', [['lucero', 'De Lucero', '🌟']]); CAMISAS.lucero = [0x2b2f7a, 1, '🌟'];
  mas('cabeza', [['corona-estelar', 'Corona estelar', '🌟']]); FORMAS.cabeza['corona-estelar'] = () => [aro(.36, .05, 0, 2.02, 0, 0xffc91f, [A, 0, 0]), ...Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3; return formaEstrella(i ? .11 : .2, Math.sin(a) * .37, i ? 2.14 : 2.2, Math.cos(a) * .37, i % 2 ? 0x7fe3ff : 0xfff3a0, .06, [0, a, 0]); })];
  mas('espalda', [['capa-estelar', 'Capa estelar', '🌌']]); FORMAS.espalda['capa-estelar'] = () => [caja(.78, 1.2, .05, 0, .87, -.34, 0x2b2f7a, [.16, 0, 0], .024), caja(.62, .1, .44, 0, 1.41, 0, 0xffc91f, null, .04), ...[[.18, 1.22, .1], [-.2, 1.05, .08], [.06, .86, .13], [.24, .62, .07], [-.16, .6, .1]].map(([x, y, R]) => formaEstrella(R, x, y, -.4 - (1.3 - y) * .16, 0xfff3a0, .03, [.16, 0, 0])), ...dos(s => [cil(.03, .03, .3, s * .3, 1.4, .08, 0xffc91f, [A, 0, 0])])];
})();


const Historia = (() => {
  const TOTAL = CAPITULOS.length; let J, fin = null, viendo = 0;
  const datos = () => { const g = J.guardado; let d = g.historia; if (!d || typeof d !== 'object' || Array.isArray(d)) d = g.historia = { c: 0, p: 0 }; d.c = lim(Math.floor(+d.c) || 0, 0, TOTAL); d.p = Math.max(0, Math.floor(+d.p) || 0); return d; };
  const pedazos = () => { const d = datos(); return d.fin ? 10 : Math.min(10, d.c); };

  // ---------- Los que no son personas ----------
  const cuerpoE = (R, c, f) => { const q = formaEstrella(R, 0, 0, 0, c, f); return new THREE.Mesh(juntar([q]), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); };
  function lucero() { // una estrella con cara
    const g = new THREE.Group(), p = [formaEstrella(.42, 0, 0, 0, 0xffd23f, .16), formaEstrella(.3, 0, 0, .03, 0xfff3a0, .16), bola(.055, .1, .04, .13, 0x22304f, 1), bola(.055, -.1, .04, .13, 0x22304f, 1), bola(.02, .115, .06, .175, 0xffffff, 1), bola(.02, -.085, .06, .175, 0xffffff, 1), caja(.14, .03, .03, 0, -.08, .13, 0xc2410c, null, .01), bola(.04, .19, -.05, .1, 0xff8fa8, 1), bola(.04, -.19, -.05, .1, 0xff8fa8, 1)];
    const m = new THREE.Mesh(juntar(p), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })), h = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.brillo(), color: 0xffd76a, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })); h.scale.setScalar(2.1); g.add(m, h); return g;
  }
  function chispin(color = 0x5bc0eb) { // robot chiquito de una rueda, con una lucecita en la antena
    const g = new THREE.Group(), p = [{ g: new THREE.CylinderGeometry(.26, .26, .2, 18), r: [0, 0, Math.PI / 2], p: [0, .26, 0], c: 0x2b2e3a }, caja(.7, .62, .5, 0, .86, 0, color, null, .14), caja(.36, .24, .06, 0, .84, .26, 0xfff3a0, null, .03), caja(.8, .56, .56, 0, 1.52, 0, 0xe9edf5, null, .16), caja(.62, .36, .06, 0, 1.52, .28, 0x22304f, null, .08), bola(.075, .15, 1.55, .31, 0x7fffd4, 1), bola(.075, -.15, 1.55, .31, 0x7fffd4, 1), caja(.16, .03, .03, 0, 1.42, .32, 0x7fffd4, null, .01), { g: new THREE.CylinderGeometry(.02, .02, .34, 6), p: [0, 1.95, 0], c: 0x8c95a8 }, bola(.1, 0, 2.16, 0, 0xffd23f, 2), ...[1, -1].flatMap(s => [caja(.14, .5, .14, s * .44, .84, .04, 0x8c95a8, [.3, 0, 0], .05), bola(.1, s * .44, .58, .12, 0xff8c42, 1), bola(.07, s * .42, 1.52, 0, 0xff8c42, 1)])];
    const m = new THREE.Mesh(juntar(p), matMate); m.castShadow = true; g.add(m); g.userData.flota = false; return g;
  }
  const personas = Object.fromEntries(Object.entries(PERSONAJES).map(([k, [nombre, ico, look]]) => [k, { nombre, ico, alto: look ? 3 : 2.8, crea: () => { if (k === 'chispin') return chispin(); if (k === 'lucero') return lucero(); const g = crearPersona({ largo: false, ...look }); if (k === 'copo') g.scale.setScalar(.8); return g; } }]));

  // ---------- Escenas ----------
  // El pedazo sube del suelo, gira y se va con quien juega
  function escenaPedazo(n, fin) {
    const p = J.vehiculo || J.jugador, x = p.x, y = p.y, z = p.z, m = cuerpoE(1.1, 0xffd23f, .4), h = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.brillo(), color: 0xffd76a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })), g = new THREE.Group(); h.scale.setScalar(6); g.add(m, h, Mision.luz(0, -4, 0, 0xffe27a, 1.4)); J.escena.add(g); Sonido.fanfarria();
    Cine.empezar({ seg: 5.4, camara: Cine.vuelta(x, y + 2.6, z, 9.5, 1.6, p.a + .5, 1.5), textos: [[0, '🌟', `Pedazo ${n} de 10`, n < 10 ? `¡Lo encontraste! Ya van ${n}.` : '¡Los tienes todos!']],
      paso(dt, t) { const k = Math.min(1, t / 2.2); g.position.set(x, y + 1 + k * 3.4 + Math.sin(t * 3) * .1, z); m.rotation.y = t * 2.6; g.scale.setScalar(t > 4.4 ? Math.max(.01, (5.4 - t)) : Math.min(1, .2 + t)); if (Math.random() < .5) Particulas.lanzar(x + al(-1.5, 1.5), g.position.y + al(-1, 1), z + al(-1.5, 1.5), 0, .8, 0, uno([0xffd23f, 0xfff3a0, 0x7fe3ff]), .14, .9, 0, true); if (t > 4.3 && !g.userData.ya) { g.userData.ya = 1; estallido(x, y + 4, z, FIESTA, 30, 7); Sonido.estrella(); } }, fin() { Mision.quitar(g); fin(); } });
  }
  function escenaIntro(fin) {
    const p = J.jugador, x = p.x, z = p.z, cayo = []; for (let i = 0; i < 10; i++) { const m = cuerpoE(.9, i % 2 ? 0xffd23f : 0xfff3a0, .3); J.escena.add(m); cayo.push(m); } const grande = cuerpoE(7, 0xffd23f, 2); J.escena.add(grande);
    Cine.empezar({ seg: 13, fov: 62, camara(c, t) { const lejos = c.aspect < 1 ? 1.5 : 1; if (t < 6.2) { c.position.set(x + 26, 8 + t * .5, z + 40 * lejos); c.lookAt(x, 30 - Math.max(0, t - 4) * 5, z - 30); } else { c.position.set(x + 20 - (t - 6) * 2, 14, z + 34 * lejos); c.lookAt(x, 9 - (t - 6) * .8, z - 10); } seguirSol(x, z); },
      textos: [[0, '🌟', '', 'Cada noche, la Gran Estrella alumbraba todo Dylandia.'], [3.6, '💥', '', 'Pero una noche… ¡se apagó y se partió en diez pedazos!'], [7.6, '✈️', '', 'Cayeron en todos los mapas. Alguien tiene que encontrarlos…'], [10.6, '🫵', Mision.con('{n}'), '¡Ese alguien eres tú!']],
      paso(dt, t) { const roto = t > 4.2; grande.visible = !roto; grande.position.set(x, 32, z - 30); grande.rotation.y = Math.sin(t * .8) * .5; grande.scale.setScalar(t > 3.4 ? 1 + Math.sin(t * 40) * .05 : 1); if (roto && !grande.userData.ya) { grande.userData.ya = 1; Sonido.choque(.3, .5); Sonido.estrella(); estallido(x, 32, z - 30, [0xffd23f, 0xfff3a0, 0xffffff], 60, 18); } cayo.forEach((m, i) => { const a = i * .628, u = Math.max(0, t - 4.2); m.visible = roto; m.position.set(x + Math.sin(a) * u * 13, 32 + Math.cos(a) * 5 * Math.min(1, u) + u * 4 - u * u * 2.1, z - 30 + Math.cos(a) * u * 11); m.rotation.set(t * 3, t * 4, i); if (m.position.y < -3) m.visible = false; else if (roto && Math.random() < .4) Particulas.lanzar(m.position.x, m.position.y, m.position.z, 0, 0, 0, 0xffe27a, .3, .7, 0, true); }); }, fin() { [grande, ...cayo].forEach(liberar); fin(); } });
  }
  function escenaLucero(fin) {
    const p = J.jugador, x = p.x, y = p.y, z = p.z, g = lucero(); J.escena.add(g); Sonido.estrella();
    Cine.empezar({ seg: 8.4, camara: Cine.vuelta(x, y + 2.3, z, 5.6, .7, p.a - .4, .9), textos: [[0, '✨', '', '…'], [1.6, '🌟', 'Lucero', Mision.con('¡Hola, {n}! Soy Lucero, un rayito de la Gran Estrella.')], [5, '🌟', 'Lucero', 'Voy contigo. ¡Entre los dos la vamos a armar!']], paso(dt, t) { const k = Math.min(1, t / 1.6); g.position.set(x + Math.sin(t * 2) * .5 + .9, y + .4 + k * 2.1 + Math.sin(t * 3) * .1, z + Math.cos(t * 2) * .4); g.rotation.y = Math.atan2(camara.position.x - g.position.x, camara.position.z - g.position.z); g.scale.setScalar(k); if (Math.random() < .6) Particulas.lanzar(g.position.x, g.position.y, g.position.z, al(-1, 1), al(0, 1), al(-1, 1), 0xfff2a8, .1, .7, 0, true); }, fin() { liberar(g); fin(); } });
  }
  // El gran final: todos en la playa, la estrella se arma, sube al cielo y hay fuegos artificiales. Es de noche mientras dura
  function escenaFinal(alTerminar) {
    Sonido.fanfarria(); const X = 0, Z = 296, todos = Object.keys(PERSONAJES).filter(k => k !== 'lucero').map((k, i, l) => { const a = Math.PI * (.5 + (i + .5) / l.length) + Math.PI / 2, g = personas[k].crea(), x = X + Math.sin(a) * 9, z = Z + Math.cos(a) * 7; g.position.set(x, Ciudad.suelo(x, z), z); g.rotation.y = Math.atan2(X - x, Z + 14 - z); J.escena.add(g); return { g, y: g.position.y, i }; });
    const yo = J.jugador, pz = Array.from({ length: 10 }, (_, i) => { const m = cuerpoE(.7, i % 2 ? 0xffd23f : 0xfff3a0, .25); J.escena.add(m); return m; }), grande = cuerpoE(4.6, 0xffd23f, 1.3), brillo = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.brillo(), color: 0xffe08a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); brillo.scale.setScalar(34); grande.add(brillo); J.escena.add(grande); grande.visible = false;
    if (carro) bajar(); Object.assign(yo, { x: X, z: Z + 2, y: Ciudad.suelo(X, Z + 2), a: 0 }); Clima.fijar(22, 1); let cohete = 0, listo = false; const n = J.guardado.nombre || 'Campeón';
    Cine.empezar({ seg: 32, fov: 60, camara(c, t) { const v = c.aspect < 1 ? 1.5 : 1, a = .35 * Math.sin(t * .18), s = lim((t - 7) / 6, 0, 1), alto = mezcla(3.2, 24, s * s * (3 - 2 * s)); c.position.set(X + Math.sin(a) * 25 * v, 4.4 + s * 1.5, Z + Math.cos(a) * 25 * v); c.lookAt(X, mezcla(2.6, alto * .62, s), Z - s * 12); seguirSol(X, Z); },
      textos: [[0, '🧓', 'Don Candil', `¡Ahora, ${n}! ¡Todos juntos!`], [4, '🌟', 'Lucero', '¡Diez pedazos… una sola estrella!'], [8, '✨', '', '¡Y la Gran Estrella volvió a brillar!'], [12.5, '🤖', 'Chispín', '¡Bip! ¡Ya no me da miedo la noche!'], [16.5, '🧓', 'Don Candil', `Gracias, ${n}. Eres el héroe de Dylandia.`], [21, '🌟', 'LA GRAN ESTRELLA DE DYLANDIA', `Con ${n} como protagonista`], [25, '🎬', 'DYLANDIA', 'Un juego hecho con las ideas de un niño'], [28.6, '💛', 'FIN', '¡Gracias por jugar! Pero en Dylandia siempre hay algo más…']],
      paso(dt, t) {
        for (const q of todos) { animarPersonaje(q.g, dt, t, q.i); q.g.position.y = q.y + (t > 7 ? Math.abs(Math.sin(t * 5 + q.i * 1.3)) * .5 : 0); } if (yo.g.userData.bd) { yo.g.position.set(yo.x, yo.y + (t > 7 ? Math.abs(Math.sin(t * 5)) * .5 : 0), yo.z); yo.g.rotation.y = Math.PI; yo.g.visible = true; yo.g.userData.bd.rotation.x = yo.g.userData.bi.rotation.x = -2.8 + Math.sin(t * 9) * .2; }
        const k = lim((t - .5) / 5.5, 0, 1); pz.forEach((m, i) => { const a = i * .628 + t * (1 + k * 3), r = 6.5 * (1 - k); m.visible = t < 6.2; m.position.set(X + Math.sin(a) * r, 2 + k * 5.5 + Math.sin(t * 3 + i) * .2, Z - 4 + Math.cos(a) * r); m.rotation.y = t * 4 + i; if (m.visible && Math.random() < .25) Particulas.lanzar(m.position.x, m.position.y, m.position.z, 0, .2, 0, 0xffe27a, .16, .7, 0, true); });
        if (t > 6 && !listo) { listo = true; Sonido.estrella(); Sonido.fanfarria(); Sonido.publico(1); estallido(X, 7.6, Z - 4, [0xffd23f, 0xffffff, 0xfff3a0], 70, 16); } if (t > 6) { grande.visible = true; const s = lim((t - 6) / 6, 0, 1), w = s * s * (3 - 2 * s); grande.position.set(X, 7.5 + w * 17, Z - 4 - w * 14); grande.scale.setScalar(Math.min(1, .25 + (t - 6) * .5)); grande.rotation.y = Math.sin(t * .7) * .45; brillo.material.opacity = .65 + Math.sin(t * 3) * .15; }
        if (t > 9 && (cohete -= dt) < 0) { cohete = .55; const x = X + al(-26, 26), y = al(15, 30), z = Z - 22 + al(-8, 8), c = uno([[0xff4d6d, 0xffc2d1], [0x3aa0ff, 0xbfe3ff], [0x3ddc84, 0xd8ffe6], [0xffd23f, 0xfff3a0], [0xa66bff, 0xe6d4ff]]); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, b = al(-1, 1), v = al(9, 12); Particulas.lanzar(x, y, z, Math.sin(a) * Math.cos(b) * v, Math.sin(b) * v + 2, Math.cos(a) * Math.cos(b) * v, uno(c), .5, al(.9, 1.5), -5, true); } Sonido.tono(Math.floor(Math.random() * 11)); }
      }, fin() { todos.forEach(q => liberar(q.g)); pz.forEach(liberar); liberar(grande); Clima.fijar(); alTerminar(); } });
  }
  const animarPersonaje = (g, dt, t, i) => { const u = g.userData; if (u.bd) { animarPersona(g, 0, dt, false); if (t > 6) u.bd.rotation.x = u.bi.rotation.x = -2.7 + Math.sin(t * 8 + i) * .3; } else g.rotation.y += Math.sin(t * 6) * .02; };

  // ---------- Avance ----------
  function lanzar() {
    const d = datos(); if (d.c >= TOTAL) { d.on = 0; return; } const C = CAPITULOS[d.c]; if (d.p >= C.pasos.length) d.p = 0; const conAmiga = d.c > 0 || d.p > 2;
    Mision.empezar({ id: 'historia', ico: C.ico, titulo: `${d.c + 1}. ${C.nombre}`, personas, i: d.p, amiga: conAmiga ? lucero : null, pasos: C.pasos.map(p => ({ m: C.m, ...p })), alTocar: abrir,
      alPaso(i) { const p = C.pasos[i - 1]; if (i < C.pasos.length) { d.p = i; Sonido.aro(); } J.guardar(); if (p.fin === 'lucero') { const M = Mision.activa; escenaLucero(() => { if (Mision.activa === M) M.amiga = lucero; }); } }, alFin: terminarCapitulo, alSalir() { d.on = 0; J.guardar(); J.aviso('📖 Historia en pausa. Sigue cuando quieras en Menú → Historia'); } });
  }
  const entregar = l => l.forEach(k => { const g = J.guardado; g.ropa = g.ropa || []; if (!g.ropa.includes(k)) g.ropa.push(k); });
  function terminarCapitulo() {
    const d = datos(), n = d.c, C = CAPITULOS[n], ultimo = n === TOTAL - 1; Mision.parar(); d.p = 0; d.c = n + 1;
    const premio = () => { J.ganar(PREMIO_CAP.monedas); J.guardado.diamantes = (J.guardado.diamantes || 0) + PREMIO_CAP.gemas; Niveles.sumar('historia', PREMIO_CAP.xp); if (C.ropa) entregar([C.ropa]); pintarBolsa(); J.guardar(); };
    if (ultimo) { d.on = 0; const primera = !d.fin; d.fin = 1; if (primera) { J.ganar(PREMIO_FINAL.monedas); J.guardado.diamantes = (J.guardado.diamantes || 0) + PREMIO_FINAL.gemas; Niveles.sumar('historia', PREMIO_FINAL.xp); entregar(PREMIO_FINAL.ropa); } premio(); return escenaFinal(() => Dialogo.mostrar({ ico: '🌟', nombre: '¡Terminaste la historia!', texto: primera ? `Ganaste ${PREMIO_FINAL.monedas} 🪙, ${PREMIO_FINAL.gemas} 💎, la Corona estelar y la Capa estelar.` : '¡Qué bonito fue verla otra vez!', ops: primera ? [['👑 ¡Ponérmelas!', () => { const l = J.guardado.look; l.disfraz = 'nada'; for (const k of PREMIO_FINAL.ropa) { const [a, b] = k.split(':'); l[a] = b; } J.vestir(); J.guardar(); }, 'activa'], ['Después']] : [['¡Genial!', null, 'activa']] })); }
    premio(); escenaPedazo(n + 1, () => { const s = CAPITULOS[n + 1], N = Mapas.de(s.m) || CIUDADES[s.m]; Dialogo.mostrar({ ico: '🌟', nombre: `¡Capítulo ${n + 1} completo!`, texto: `+${PREMIO_CAP.monedas} 🪙 +${PREMIO_CAP.gemas} 💎${C.ropa ? ' y la Camisa de Lucero 👕' : ''}. Sigue: «${s.nombre}», en ${N.nombre}.`, ops: [['✈️ ¡Vamos!', () => { if (datos().on) { lanzar(); Mision.viajar(); } }, 'activa'], ['Después', () => { datos().on = 0; J.guardar(); }]] }); });
  }
  function seguir() {
    const d = datos(); ver('historia', false); ver('menu', false); ver('hud', true); if (d.c >= TOTAL) return; const va = () => { d.on = 1; J.guardar(); lanzar(); J.botones(); if (CAPITULOS[d.c].m !== Ciudad.id) Mision.viajar(); }; if (!d.c && !d.p && !d.vio && Ciudad.id === 'dilania' && !J.vehiculo) { d.vio = 1; escenaIntro(va); } else va();
  }
  // Volver a empezar: lo ganado se queda
  const otraVez = () => Dialogo.mostrar({ ico: '📖', nombre: '¿Empezar otra vez?', texto: 'Vuelves al capítulo 1. Lo que ganaste se queda contigo.', ops: [['Sí, otra vez', () => { const d = datos(); Object.assign(d, { c: 0, p: 0, vio: 0, on: 0 }); J.guardar(); abrir(); }, 'activa'], ['No', abrir]] });
  function abrir() {
    const d = datos(); J.soltar(); ver('menu', false); viendo = Math.min(d.c, TOTAL - 1); $('hi-estrella').replaceChildren(...Array.from({ length: 10 }, (_, i) => Object.assign(document.createElement('i'), { className: i < pedazos() ? 'si' : '', textContent: '★' })));
    $('hi-lista').replaceChildren(...CAPITULOS.map((C, i) => { const b = document.createElement('div'), hecho = i < d.c, ahora = i === d.c; b.className = 'capitulo' + (hecho ? ' ya' : ahora ? ' ahora' : ' falta'); const q = (e, t) => Object.assign(document.createElement(e), { textContent: t }); b.append(q('em', hecho || ahora ? C.ico : '🔒'), q('b', `${i + 1}. ${hecho || ahora ? C.nombre : '¿…?'}`), q('small', hecho ? '⭐ ¡Listo!' : ahora ? `${(Mapas.de(C.m) || CIUDADES[C.m]).nombre} · ${d.p}/${C.pasos.length}` : 'Todavía no')); return b; }));
    const acabo = d.c >= TOTAL; $('hi-texto').textContent = acabo ? '¡La Gran Estrella brilla gracias a ti!' : d.c || d.p ? `Ya tienes ${pedazos()} de 10 pedazos de la estrella` : 'La Gran Estrella se partió en diez pedazos. ¡Ayuda a armarla!'; $('hi-seguir').textContent = acabo ? '🔁 Jugarla otra vez' : d.c || d.p ? '▶ Seguir la historia' : '▶ ¡Empezar!'; $('hi-seguir').onclick = () => { Sonido.aro(); if (acabo) { ver('historia', false); otraVez(); } else seguir(); };
    ver('historia', true); const a = $('hi-lista').querySelector('.ahora'); if (a) a.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  return {
    TOTAL, abrir, seguir, lanzar, pedazos, personas, lucero, chispin, escenaFinal, datos,
    paso() { if (!J.jugando) return; const d = datos(); if (d.on && !Mision.activa && !Cine.activo && !J.menuAbierto()) lanzar(); }, // si la interrumpió otra misión, sigue después
    preparar(j) { J = j; $('b-historia').onclick = abrir; $('hi-cerrar').onclick = () => { ver('historia', false); J.botones(); }; }
  };
})();
