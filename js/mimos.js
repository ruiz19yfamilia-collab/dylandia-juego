'use strict';
// Mimos para la mascota: acariciarla, darle premios, enseñarle trucos y vestirla.
// Para agregar un truco: una línea en TRUCOS_M y su movimiento en MOVER. Para agregar ropa: una línea en ROPA_M y su forma en FORMA_M.
const TRUCOS_M = { // [dibujo, nombre, precio, segundos]
  sienta: ['🐾', 'Sentarse', 0, 2.6], salta: ['⬆️', 'Saltar', 15, 2], vuelta: ['🌀', 'Dar vueltas', 25, 2], rueda: ['🛞', 'Rodar', 45, 2.2], duerme: ['😴', 'Dormirse', 40, 3.6], baila: ['🕺', 'Bailar', 70, 4], voltereta: ['🤸', 'Voltereta', 100, 1.8], volar: ['🦸', 'Súper vuelo', 180, 3.6]
};
const ROPA_M = { // [dónde va, dibujo, nombre, precio]
  gorro: ['cabeza', '🥳', 'Gorro de fiesta', 25], mono: ['cabeza', '🎀', 'Moño', 20], vaquero: ['cabeza', '🤠', 'Sombrero vaquero', 45], mago: ['cabeza', '🧙', 'Gorro de mago', 60], corona: ['cabeza', '👑', 'Corona', 150], flor: ['cabeza', '🌼', 'Flor', 20], gorra: ['cabeza', '🧢', 'Gorra', 35], chef: ['cabeza', '👨‍🍳', 'Gorro de chef', 45], reno: ['cabeza', '🦌', 'Cuernos de reno', 70], astro: ['cabeza', '👨‍🚀', 'Casco espacial', 220],
  gafas: ['ojos', '😎', 'Gafas de sol', 35], corazones: ['ojos', '😍', 'Gafas de corazón', 50], antifaz: ['ojos', '🦸', 'Antifaz de héroe', 45],
  bufanda: ['cuello', '🧣', 'Bufanda', 25], corbatin: ['cuello', '🤵', 'Corbatín', 30], cascabel: ['cuello', '🔔', 'Cascabel', 20], collar: ['cuello', '🌺', 'Collar de flores', 40], medalla: ['cuello', '🥇', 'Medalla de oro', 120],
  capa: ['espalda', '🦸', 'Capa de héroe', 60], mochila: ['espalda', '🎒', 'Mochila', 50], alas: ['espalda', '🦋', 'Alas de mariposa', 120], concha: ['espalda', '🐢', 'Caparazón', 80], jet: ['espalda', '🚀', 'Mochila cohete', 260], arcoiris: ['espalda', '🌈', 'Alas arcoíris', 380]
};
// Dónde va cada cosa según el animal: [altura, adelante, tamaño]
const ANCLAS = (() => {
  const p = { cabeza: [.96, .36, .17], ojos: [.85, .57, .12], cuello: [.62, .27, .21], espalda: [.58, -.02, .17] };
  return { perro: p, gato: p, zorro: p, panda: { cabeza: [1.06, .36, .17], ojos: [.87, .6, .13], cuello: [.66, .27, .23], espalda: [.66, -.05, .18] }, leon: { cabeza: [1.1, .38, .17], ojos: [.89, .61, .13], cuello: [.6, .4, .22], espalda: [.66, -.08, .18] }, rana: { cabeza: [.62, .06, .13], ojos: [.58, .27, .13], cuello: [.3, .12, .26], espalda: [.48, -.12, .15] }, pinguino: { cabeza: [1.02, .03, .14], ojos: [.9, .22, .1], cuello: [.7, .03, .2], espalda: [.55, -.24, .15] }, conejo: { cabeza: [.79, .24, .12], ojos: [.67, .37, .1], cuello: [.45, .13, .19], espalda: [.52, -.12, .16] }, pollito: { cabeza: [.81, .06, .11], ojos: [.69, .21, .09], cuello: [.5, .04, .17], espalda: [.45, -.16, .14] }, tortuga: { cabeza: [.47, .52, .1], ojos: [.4, .66, .08], cuello: [.27, .46, .11], espalda: [.5, -.05, .2] }, cerdito: { cabeza: [.77, .33, .14], ojos: [.65, .55, .1], cuello: [.48, .2, .24], espalda: [.68, -.1, .18] }, loro: { cabeza: [.83, .04, .11], ojos: [.73, .2, .09], cuello: [.53, .02, .15], espalda: [.45, -.16, .12] }, dino: { cabeza: [1.07, .27, .15], ojos: [1.0, .46, .14], cuello: [.72, .13, .2], espalda: [.62, -.25, .15] }, unicornio: { cabeza: [1.32, .44, .12], ojos: [1.25, .7, .13], cuello: [.92, .36, .18], espalda: [.8, -.1, .18] } };
})();
const FORMA_M = (() => {
  const cil = (a, b, h, x, y, z, c, r, n = 16) => ({ g: new THREE.CylinderGeometry(a, b, h, n), p: [x, y, z], c, r }), cono = (R, h, x, y, z, c, r, n = 14) => ({ g: new THREE.ConeGeometry(R, h, n), p: [x, y, z], c, r }), aro = (R, t, x, y, z, c, r) => ({ g: new THREE.TorusGeometry(R, t, 8, 20), p: [x, y, z], c, r });
  return { // (y, z, s): altura, adelante y tamaño
    gorro: (y, z, s) => [cono(s, s * 2.3, 0, y + s * 1.05, z, 0xff4fa0), aro(s * .78, s * .13, 0, y + s * .5, z, 0xffd23f, [Math.PI / 2, 0, 0]), aro(s * .45, s * .1, 0, y + s * 1.25, z, 0x5ac8ff, [Math.PI / 2, 0, 0]), bola(s * .3, 0, y + s * 2.25, z, 0xffffff, 1)],
    mono: (y, z, s) => [cono(s * .55, s * .9, s * .5, y + s * .25, z, 0xff4fa0, [0, 0, Math.PI / 2], 8), cono(s * .55, s * .9, -s * .5, y + s * .25, z, 0xff4fa0, [0, 0, -Math.PI / 2], 8), bola(s * .28, 0, y + s * .25, z, 0xffd23f, 1)],
    vaquero: (y, z, s) => [cil(s * 1.75, s * 1.75, s * .14, 0, y + s * .1, z, 0x9a5b2e), cil(s * .75, s * .95, s * .95, 0, y + s * .55, z, 0xb06a35), cil(s * .97, s * .97, s * .2, 0, y + s * .25, z, 0xee4266)],
    mago: (y, z, s) => [cil(s * 1.5, s * 1.5, s * .12, 0, y + s * .08, z, 0x4b2fa0), cono(s * .95, s * 2.7, 0, y + s * 1.4, z, 0x5b3cc4), ...[[.5, .7, .62], [-.35, 1.2, .52], [.15, 1.75, .35]].map(([a, b, c]) => bola(s * .13, a * s, y + b * s, z + c * s, 0xffd23f))],
    corona: (y, z, s) => [cil(s * .95, s * .85, s * .5, 0, y + s * .25, z, 0xffc21a), ...[0, 1, 2, 3, 4, 5].flatMap(k => { const a = k * 1.0472, X = Math.sin(a) * s * .82, Z = Math.cos(a) * s * .82; return [cono(s * .24, s * .55, X, y + s * .72, z + Z, 0xffc21a, null, 5), bola(s * .13, X, y + s * 1.02, z + Z, k % 2 ? 0xee4266 : 0x3a86ff)]; })],
    flor: (y, z, s) => [...[0, 1, 2, 3, 4].map(k => bola(s * .32, s * .5 + Math.sin(k * 1.257) * s * .36, y + s * .3 + Math.cos(k * 1.257) * s * .36, z + s * .3, 0xff70a6)), bola(s * .24, s * .5, y + s * .3, z + s * .48, 0xffd23f)],
    gorra: (y, z, s) => [{ g: new THREE.SphereGeometry(s * 1.02, 14, 8, 0, 6.2832, 0, 1.6).scale(1, .8, 1), p: [0, y - s * .1, z], c: 0x3a86ff }, caja(s * 1.4, s * .14, s * 1.1, 0, y, z + s * 1.2, 0x2463c9), bola(s * .15, 0, y + s * .75, z, 0xffffff)],
    chef: (y, z, s) => [cil(s * .85, s * .8, s * .7, 0, y + s * .35, z, 0xffffff), bola(s * .6, s * .4, y + s, z, 0xffffff), bola(s * .6, -s * .4, y + s, z, 0xffffff), bola(s * .6, 0, y + s * 1.1, z - s * .3, 0xffffff)],
    reno: (y, z, s) => [1, -1].flatMap(q => [cil(s * .1, s * .13, s * 1.5, q * s * .75, y + s * .7, z, 0x8a5a34, [0, 0, -q * .45], 7), cil(s * .08, s * .1, s * .7, q * s * 1.2, y + s * .9, z, 0x8a5a34, [0, 0, -q * 1.2], 7), cil(s * .08, s * .1, s * .6, q * s * .75, y + s * 1.2, z, 0x8a5a34, [0, 0, q * .5], 7)]),
    astro: (y, z, s) => [aro(s * 1.25, s * .22, 0, y - s * 1.6, z, 0xe9edf5, [Math.PI / 2, 0, 0]), { g: new THREE.SphereGeometry(s * 1.75, 16, 10, 0, 6.2832, 0, 1.25), p: [0, y - s * .9, z - s * .1], c: 0xf4f6fb }, bola(s * .3, s * 1.65, y - s * .7, z, 0xee4266), bola(s * .3, -s * 1.65, y - s * .7, z, 0xee4266)],
    antifaz: (y, z, s) => [1, -1].flatMap(q => [caja(s * 1.15, s * .85, s * .2, q * s * .66, y, z + s * .3, 0xc02440, null, s * .09), bola(s * .24, q * s * .72, y, z + s * .42, 0xffffff)]),
    collar: (y, z, s) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => bola(s * .32, Math.sin(k * .698) * s, y - Math.cos(k * .698) * s * .12, z + Math.cos(k * .698) * s, [0xff70a6, 0xffd23f, 0x26c6da][k % 3])),
    medalla: (y, z, s) => [aro(s * .98, s * .12, 0, y, z, 0xee4266, [Math.PI / 2, 0, 0]), cil(s * .5, s * .5, s * .16, 0, y - s * .5, z + s * 1.08, 0xffc21a, [Math.PI / 2, 0, 0]), cil(s * .28, s * .28, s * .2, 0, y - s * .5, z + s * 1.1, 0xfff0a8, [Math.PI / 2, 0, 0])],
    concha: (y, z, s) => [{ g: new THREE.SphereGeometry(s * 1.6, 14, 8, 0, 6.2832, 0, 1.6).scale(1, .85, 1.15), p: [0, y + s * .3, z], c: 0x3a9b4a }, aro(s * 1.6, s * .2, 0, y + s * .35, z, 0xffe9a8, [Math.PI / 2, 0, 0]), ...[[0, 1.7, 0], [.8, 1.3, .5], [-.8, 1.3, .5], [.8, 1.3, -.6], [-.8, 1.3, -.6]].map(([a, b, c]) => bola(s * .36, a * s, y + b * s * .95, z + c * s, 0x7fc95a))],
    jet: (y, z, s) => [1, -1].flatMap(q => [cil(s * .5, s * .5, s * 2.2, q * s * .6, y + s * .9, z - s * .2, 0xd5dbe6, [Math.PI / 2, 0, 0]), cono(s * .5, s * .8, q * s * .6, y + s * .9, z + s * 1.3, 0xee4266, [Math.PI / 2, 0, 0]), cono(s * .4, s * 1.1, q * s * .6, y + s * .9, z - s * 1.8, 0xff9a2e, [-Math.PI / 2, 0, 0])]),
    arcoiris: (y, z, s) => [1, -1].flatMap(q => [0xff4d6d, 0xffc21a, 0x2fbf71, 0x3a86ff].map((c, k) => ({ g: new THREE.SphereGeometry(s, 10, 8).scale(1.5 - k * .22, .12, .4), p: [q * s * (1.5 - k * .12), y + s * (2 - k * .4), z - s * k * .25], c, r: [0, 0, q * (.8 - k * .22)] }))),
    gafas: (y, z, s) => [1, -1].map(q => caja(s * 1.05, s * .78, s * .28, q * s * .72, y, z + s * .35, 0x17213a, null, s * .1)).concat(caja(s * .7, s * .16, s * .2, 0, y + s * .18, z + s * .38, 0x17213a), ...[1, -1].map(q => caja(s * .3, s * .12, s * .06, q * s * .72 - s * .15, y + s * .18, z + s * .5, 0xffffff))),
    corazones: (y, z, s) => [1, -1].flatMap(q => [cil(s * .33, s * .33, s * .24, q * s * .72 - s * .22, y + s * .14, z + s * .35, 0xee4266, [Math.PI / 2, 0, 0]), cil(s * .33, s * .33, s * .24, q * s * .72 + s * .22, y + s * .14, z + s * .35, 0xee4266, [Math.PI / 2, 0, 0]), caja(s * .62, s * .62, s * .22, q * s * .72, y - s * .05, z + s * .35, 0xee4266, [0, 0, Math.PI / 4])]).concat(caja(s * .5, s * .14, s * .18, 0, y + s * .12, z + s * .36, 0xffffff)),
    bufanda: (y, z, s) => [aro(s * .95, s * .32, 0, y, z, 0xee4266, [Math.PI / 2, 0, 0]), caja(s * .5, s * 1.3, s * .22, s * .5, y - s * .75, z + s * .95, 0xee4266), caja(s * .52, s * .22, s * .24, s * .5, y - s * .9, z + s * .95, 0xffffff)],
    corbatin: (y, z, s) => [aro(s * .98, s * .12, 0, y, z, 0xffffff, [Math.PI / 2, 0, 0]), cono(s * .38, s * .6, s * .32, y - s * .05, z + s * 1.1, 0x3a86ff, [0, 0, Math.PI / 2], 8), cono(s * .38, s * .6, -s * .32, y - s * .05, z + s * 1.1, 0x3a86ff, [0, 0, -Math.PI / 2], 8), bola(s * .17, 0, y - s * .05, z + s * 1.15, 0xffd23f)],
    cascabel: (y, z, s) => [aro(s * .98, s * .15, 0, y, z, 0x2fbf71, [Math.PI / 2, 0, 0]), bola(s * .36, 0, y - s * .32, z + s * 1.02, 0xffc21a, 1), caja(s * .4, s * .06, s * .1, 0, y - s * .4, z + s * 1.34, 0x5b3a10)],
    capa: (y, z, s) => [caja(s * 2.6, s * .14, s * 3.4, 0, y + s * .75, z - s * .9, 0xee4266, [.22, 0, 0]), caja(s * 2.7, s * .2, s * .3, 0, y + s * 1.05, z + s * .75, 0xffd23f), caja(s * .8, s * .17, s * .8, 0, y + s * .79, z - s * .8, 0xffd23f, [.22, .78, 0])],
    mochila: (y, z, s) => [caja(s * 1.7, s * 1.4, s * 1.7, 0, y + s * 1.2, z, 0x3a86ff, null, s * .3), caja(s * 1.2, s * .6, s * .3, 0, y + s * 1.05, z - s * .9, 0xffd23f, null, s * .1), caja(s * .5, s * .3, s * .2, 0, y + s * 2, z, 0x22304f)],
    alas: (y, z, s) => [1, -1].flatMap(q => [{ g: new THREE.SphereGeometry(s * 1.1, 12, 8).scale(1.1, .09, .85), p: [q * s * 1.6, y + s * 1.5, z + s * .4], c: 0xff8c42, r: [0, 0, q * .65] }, { g: new THREE.SphereGeometry(s * .8, 12, 8).scale(1.1, .1, .8), p: [q * s * 1.3, y + s * 1.2, z - s * .7], c: 0xff4fa0, r: [0, 0, q * .5] }, bola(s * .25, q * s * 1.9, y + s * 1.85, z + s * .4, 0xffe9a8)])
  };
})();
function vestirMascota(g, especie, ropa) { // la llama crearMascota; también para las mascotas de los amigos
  const A = ANCLAS[especie], t = []; for (const id of Object.values(ropa || {})) if (Object.prototype.hasOwnProperty.call(ROPA_M, id)) t.push(...FORMA_M[id](...A[ROPA_M[id][0]])); if (!t.length) return;
  const m = new THREE.Mesh(juntar(t), matMate); m.castShadow = true; g.add(m);
}

const Mimos = (() => {
  const $ = id => document.getElementById(id), NIVELES = [0, 6, 18, 40, 80], PREMIO = 2, flotan = [], mapas = {}; let J, hoja = 'trucos', dir = 0, tCaricia = -99, manoT = 0;
  const quien = () => ANIMALES.find(q => q.id === J.guardado.mascota), puesto = id => (id && (guardado.petRopa || {})[id]) || {};
  const carino = () => (J.guardado.carino = J.guardado.carino || {})[J.guardado.mascota] || 0, nivel = n => NIVELES.filter(q => n >= q).length;
  const sabe = id => !TRUCOS_M[id][2] || (J.guardado.petTrucos || []).includes(id), tengo = id => (J.guardado.petCosas || []).includes(id), abierto = () => !$('mimos').classList.contains('oculto');

  // Dibujitos que suben flotando: corazones, estrellas, zzz
  function flotar(ico, x, y, z, n = 1) {
    const m = mapas[ico] = mapas[ico] || new THREE.SpriteMaterial({ map: G.tex(96, 96, c => { c.clearRect(0, 0, 96, 96); c.font = '70px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ico, 48, 54); }), toneMapped: false, depthWrite: false });
    for (let k = 0; k < n; k++) { const s = new THREE.Sprite(m); J.escena.add(s); flotan.push({ s, x: x + al(-.5, .5), y: y + al(0, .4), z: z + al(-.5, .5), t: -k * .12, f: Math.random() * 6 }); }
  }
  // ---------- Animaciones: q = mascota, g = su cuerpo, t = segundos, k = 0 a 1 (entra y sale suave), h = altura del centro ----------
  const MOVER = {
    caricia: (q, g, t, k) => { g.rotation.z = Math.sin(t * 5) * .16 * k; g.rotation.x = -.12 * k; g.scale.set(1.15 * (1 + .05 * k), 1.15 * (1 - .07 * k * Math.abs(Math.sin(t * 5))), 1.15); if (g.userData.co) g.userData.co.rotation.z = Math.sin(t * 24) * .8; },
    premio: (q, g, t, k) => { if (t < 1.3) g.rotation.x = (.16 + Math.sin(t * 20) * .13) * k; else { g.position.y += Math.abs(Math.sin((t - 1.3) * 6.5)) * .5; g.rotation.x = 0; } if (g.userData.co) g.userData.co.rotation.z = Math.sin(t * 26) * .8; },
    sienta: (q, g, t, k) => { g.rotation.x = -.5 * k; g.position.y -= .03 * k; g.userData.patas.slice(2).forEach(p => { p.rotation.x = -1 * k; }); if (g.userData.patas[0]) g.userData.patas[0].rotation.x = t > .7 && t < 2.1 ? -1.3 + Math.sin(t * 12) * .35 : .5 * k; },
    salta: (q, g, t) => { const s = Math.abs(Math.sin(t * Math.PI * 1.5)); g.position.y += s * 1.1; g.scale.set(1.15 * (1.1 - s * .14), 1.15 * (.88 + s * .2), 1.15); },
    vuelta: (q, g, t) => { g.rotation.y += t / 2 * 6.2832 * 3; g.position.y += Math.abs(Math.sin(t * 9)) * .1; },
    rueda: (q, g, t, k, h) => { const u = Math.min(1, t / 2), a = u * u * (3 - 2 * u) * 6.2832 * 2; g.rotation.z = a; g.position.y += h * (1 - Math.cos(a)); g.position.x += h * Math.sin(a) * Math.cos(q.a); g.position.z -= h * Math.sin(a) * Math.sin(q.a); },
    duerme: (q, g, t, k, h) => { g.rotation.z = 1.35 * k; g.position.y += h * .45 * k; g.scale.setScalar(1.15 * (1 + Math.sin(t * 3) * .025)); if (Math.floor(t * 1.4) !== q.truco.z) { q.truco.z = Math.floor(t * 1.4); flotar('💤', q.x, q.y + 1.1, q.z); } },
    baila: (q, g, t, k) => { const b = Musica.sonando ? Musica.golpe() : t * 2; g.position.y += Math.abs(Math.sin(b * Math.PI)) * .28 * k; g.rotation.y += Math.sin(b * Math.PI / 2) * .8 * k; g.rotation.z = Math.sin(b * Math.PI) * .22 * k; },
    voltereta: (q, g, t, k, h) => { const u = lim((t - .25) / 1.1, 0, 1), a = -u * 6.2832; g.rotation.x = a; g.position.y += Math.sin(u * Math.PI) * 1.5 + h * (1 - Math.cos(a)); const e = h * Math.sin(a); g.position.x -= e * Math.sin(q.a); g.position.z -= e * Math.cos(q.a); },
    volar: (q, g, t, k) => { const u = lim(t / 3.4, 0, 1), a = u * 6.2832 * 2, R = 1.5 * Math.sin(u * Math.PI); g.position.x += Math.sin(a) * R; g.position.z += (Math.cos(a) - 1) * R * .6; g.position.y += Math.sin(u * Math.PI) * 1.9; g.rotation.y = q.a + a; g.rotation.x = .3 * k; g.rotation.z = -.35 * k; if (Math.random() < .5) J.Particulas.lanzar(g.position.x, g.position.y + .4, g.position.z, al(-.4, .4), al(-.5, .3), al(-.4, .4), uno([0xffd23f, 0xff4fa0, 0x5ac8ff]), .16, .7, 0); }
  };
  const DURA = id => id === 'caricia' ? 1.8 : id === 'premio' ? 2.5 : TRUCOS_M[id][3];
  function truco(q, id) { if (!Object.prototype.hasOwnProperty.call(MOVER, id)) return; soltar(q); q.truco = { id, t: 0 }; if (id === 'caricia') flotar('❤️', q.x, q.y + .9, q.z, 4); }
  function soltar(q) { if (!q.truco) return; q.truco = null; q.g.rotation.x = q.g.rotation.z = 0; q.g.scale.setScalar(1.15); q.g.userData.so.visible = true; }
  // La llama seguirMascota después de poner a la mascota en su sitio
  function mover(q, dt) {
    const a = q.truco, d = DURA(a.id); a.t += dt; if (a.t >= d) return soltar(q); const g = q.g, k = Math.min(1, a.t * 5, (d - a.t) * 5);
    g.userData.so.visible = a.id === 'caricia' || a.id === 'sienta' || a.id === 'vuelta'; MOVER[a.id](q, g, a.t, k, .45);
  }

  // ---------- Panel ----------
  const boton = () => { const q = quien(), si = !!q && !!mascota && !carro && !vuelo && !pasajero && !carrera && !jugador.sentado && !Lugares.montado() && !Policia.estrellas() && Ciudad.libre(); $('b-mimos').classList.toggle('oculto', !si); if (si && $('b-mimos').dataset.q !== q.id) { $('b-mimos').dataset.q = q.id; $('b-mimos').textContent = `${q.ico} ${q.nombre}`; } };
  function abrir() {
    if (!mascota || carro) return; soltarTodo(); Disco.parar(); const p = J.camara.position, j = J.jugador;
    dir = Math.atan2(p.x - j.x, p.z - j.z); // la mascota se pone entre su dueño y la cámara
    Object.assign(mascota, { x: j.x + Math.sin(dir) * 1.5, z: j.z + Math.cos(dir) * 1.5, a: dir }); mascota.y = Ciudad.suelo(mascota.x, mascota.z); j.a = dir; hoja = 'trucos'; $('hud').classList.add('oculto'); $('mimos').classList.remove('oculto'); decir(`¿Qué hacemos con ${quien().nombre}?`); pintar(); Sonido.animal(quien().especie);
  }
  function cerrar() { $('mimos').classList.add('oculto'); $('hud').classList.remove('oculto'); J.cam.giro = dir + Math.PI; J.cam.salta = true; J.botones(); }
  const decir = t => { $('mi-texto').textContent = t; };
  function boton2(ico, nombre, abajo, clase, f) { const b = document.createElement('button'); b.className = clase; b.innerHTML = `<em>${ico}</em><b>${nombre}</b><small>${abajo}</small>`; b.onclick = f; return b; }
  function pintar() {
    const q = quien(), n = nivel(carino()), g = J.guardado; $('mi-nombre').textContent = `${q.ico} ${q.nombre}`; $('mi-amor').textContent = '❤️'.repeat(n) + '🤍'.repeat(NIVELES.length - n); $('mi-monedas').textContent = g.monedas;
    for (const h of ['trucos', 'ropa']) $('mi-' + h).classList.toggle('activa', hoja === h); const y = $('mi-lista').scrollTop, r = puesto(q.id);
    $('mi-lista').replaceChildren(...(hoja === 'trucos'
      ? [boton2('🤚', 'Acariciar', '¡Gratis!', 'mimo', acariciar), boton2('🦴', 'Dar un premio', PREMIO + ' 🪙', 'mimo', darPremio), ...Object.entries(TRUCOS_M).map(([id, [ico, nom, p]]) => boton2(ico, nom, sabe(id) ? 'Lo sabe' : 'Enseñar ' + p + ' 🪙', sabe(id) ? '' : 'candado' + (p > g.monedas ? ' falta' : ''), () => pedir(id)))]
      : Object.entries(ROPA_M).map(([id, [donde, ico, nom, p]]) => boton2(ico, nom, r[donde] === id ? '✅ Puesto' : tengo(id) ? 'Tuyo' : p + ' 🪙', r[donde] === id ? 'activa' : tengo(id) ? '' : 'candado' + (p > g.monedas ? ' falta' : ''), () => poner(id))))); $('mi-lista').scrollTop = y;
  }
  function pagar(p) { if (J.guardado.monedas < p) { Sonido.no(); decir(`Te faltan ${p - J.guardado.monedas} 🪙`); return false; } J.ganar(-p); Sonido.compra(); return true; }
  function hacer(id) { mascota.a = dir; truco(mascota, id); Red.enviar({ t: 'g', g: 'm:' + id }); }
  function querer(n) { const antes = nivel(carino()); J.guardado.carino[J.guardado.mascota] = Math.min(999, carino() + n); const d = nivel(carino()); if (d > antes) { J.ganar(10); Sonido.fanfarria(); flotar('💖', mascota.x, mascota.y + 1, mascota.z, 8); decir(`💖 ¡${quien().nombre} te quiere más que antes! +10 🪙`); } J.guardar(); }
  function acariciar() { manoT = 1.8; hacer('caricia'); Sonido.animal(quien().especie); decir(uno([`A ${quien().nombre} le encanta 💕`, '¡Qué suavecito!', 'Mira cómo mueve la cola'])); if (J.tiempo - tCaricia > 8) { tCaricia = J.tiempo; querer(1); } pintar(); }
  function darPremio() { if (!pagar(PREMIO)) return; hacer('premio'); flotar('🦴', mascota.x, mascota.y + .9, mascota.z); setTimeout(() => { if (mascota && quien()) { flotar('❤️', mascota.x, mascota.y + 1, mascota.z, 3); Sonido.animal(quien().especie); } }, 1300); decir(`¡Ñam! ${quien().nombre} está feliz 😋`); querer(3); pintar(); }
  function pedir(id) {
    const [ico, nom, p] = TRUCOS_M[id]; if (!sabe(id)) { if (!pagar(p)) return; (J.guardado.petTrucos = J.guardado.petTrucos || []).push(id); J.guardar(); decir(`🎓 ¡Aprendió «${nom}»! Tus otras mascotas también lo saben`); } else { Sonido.salto(); decir(`${ico} ¡${nom}!`); }
    hacer(id); pintar();
  }
  function poner(id) {
    const g = J.guardado, [donde, ico, nom, p] = ROPA_M[id], m = g.mascota; if (!tengo(id)) { if (!pagar(p)) return; (g.petCosas = g.petCosas || []).push(id); }
    g.petRopa = g.petRopa || {}; const r = { ...puesto(m) }; if (r[donde] === id) { delete r[donde]; decir('Guardado para después'); } else { r[donde] = id; decir(`${ico} ¡Qué elegancia!`); } g.petRopa[m] = r; J.guardar();
    const { x, y, z, a } = mascota; liberar(mascota.g); mascota = { g: crearMascota(m, r), x, y, z, a }; J.escena.add(mascota.g); Sonido.puerta(); hacer('vuelta'); pintar();
  }
  // Cámara cerca de la mascota, corrida para que el panel no la tape
  function camara(dt) {
    const c = J.camara, v = innerHeight > innerWidth, q = mascota; if (!q) return cerrar(); const D = v ? 4.2 : 3.6, lx = Math.cos(dir), lz = -Math.sin(dir), s = v ? 0 : 1.75 * Math.min(1, J.camara.aspect / 2.1); // s: hacia el lado del panel
    c.position.set(q.x + Math.sin(dir) * D + lx * s, q.y + 1.7, q.z + Math.cos(dir) * D + lz * s); c.lookAt(q.x + lx * s, q.y + (v ? -.35 : .75), q.z + lz * s); if (Math.abs(c.fov - 52) > .1) { c.fov = 52; c.updateProjectionMatrix(); }
  }
  function paso(dt) {
    for (let i = flotan.length - 1; i >= 0; i--) { const f = flotan[i]; f.t += dt; f.s.visible = f.t > 0; if (f.t > 1.5) { J.escena.remove(f.s); flotan.splice(i, 1); continue; } const k = Math.max(0, Math.sin(Math.max(0, f.t) / 1.5 * Math.PI)); f.s.scale.setScalar(.42 * k + .001); f.s.position.set(f.x + Math.sin(f.t * 4 + f.f) * .12, f.y + Math.max(0, f.t) * .9, f.z); }
    if (!mascota) return; if (abierto()) { if (carro || !quien()) return cerrar(); const j = J.jugador; mascota.queda = true; j.g.rotation.y = j.a = dir; if (manoT > 0) { manoT -= dt; j.g.userData.bd.rotation.x = -.95 + Math.sin(manoT * 9) * .22; j.g.rotation.x = .28; } else j.g.rotation.x = 0; } else if (mascota.queda && !Vestier.abierto()) { mascota.queda = false; J.jugador.g.rotation.x = 0; }
    if (Disco.miPaso() && !mascota.truco) { mascota.truco = { id: 'baila', t: 0 }; }
  }
  return { puesto, truco, mover, flotar, boton, abrir, cerrar, abierto, camara, paso, sabe, preparar(j) { J = j; $('b-mimos').onclick = abrir; $('mi-cerrar').onclick = cerrar; $('mi-trucos').onclick = () => { hoja = 'trucos'; Sonido.aro(); pintar(); $('mi-lista').scrollTop = 0; }; $('mi-ropa').onclick = () => { hoja = 'ropa'; Sonido.aro(); pintar(); $('mi-lista').scrollTop = 0; }; } };
})();
