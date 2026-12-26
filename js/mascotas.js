'use strict';
// Animales de Dylandia. Para agregar uno: una línea aquí (y su forma en FORMA si es nueva).
const ANIMALES = [
  // id, nombre, especie, color, segundo color, precio, dibujo
  ['canelo', 'Canelo', 'perro', 0xc98a4b, 0xfff1dc, 40, '🐶'], ['michi', 'Michi', 'gato', 0xff9a3d, 0xfff1dc, 40, '🐱'], ['copo', 'Copo', 'conejo', 0xffffff, 0xffb8cf, 50, '🐰'], ['pio', 'Pío', 'pollito', 0xffd83d, 0xff8c1f, 50, '🐥'],
  ['pecas', 'Pecas', 'perro', 0xffffff, 0x23252f, 60, '🐾'], ['sombra', 'Sombra', 'gato', 0x2b2d3a, 0x8fe06a, 60, '🐈'], ['lola', 'Lola', 'tortuga', 0x7fc95a, 0x3a8a45, 70, '🐢'], ['rosita', 'Rosita', 'cerdito', 0xffa9c0, 0xff7f9f, 80, '🐷'],
  ['paco', 'Paco', 'loro', 0xe8313f, 0x2f7bff, 120, '🦜'], ['zorri', 'Zorri', 'zorro', 0xf0702a, 0xffffff, 150, '🦊'], ['dinito', 'Dinito', 'dino', 0x54cc6a, 0xff8c42, 300, '🦖'], ['estrella', 'Estrella', 'unicornio', 0xffffff, 0xff70c8, 400, '🦄'],
  ['salti', 'Salti', 'rana', 0x57c75a, 0xe6f7a8, 90, '🐸'], ['nieve', 'Nieve', 'gato', 0xf4f6fb, 0xffd9e8, 100, '🤍'], ['tito', 'Tito', 'pinguino', 0x2b3350, 0xffffff, 180, '🐧'], ['menta', 'Menta', 'loro', 0x2fd6a0, 0xffd23f, 190, '🦚'], ['bambu', 'Bambú', 'panda', 0xffffff, 0x23252f, 280, '🐼'], ['trueno', 'Trueno', 'dino', 0x3a86ff, 0xffd23f, 450, '🦕'], ['simba', 'Rey', 'leon', 0xe8a53a, 0x9a5423, 600, '🦁'], ['noche', 'Noche', 'unicornio', 0x2b2d4a, 0x9d6bff, 900, '🌙'], ['draco', 'Draco', 'dino', 0xe0384a, 0xffc21a, 1500, '🐉'],
  // precio -1: no se adoptan, se ganan con los retos (hay más en premios.js)
  ['dorado', 'Tesoro', 'perro', 0xffc21a, 0xfff3b0, -1, '🐕'], ['fenix', 'Fénix', 'loro', 0xff6a1f, 0xffd23f, -1, '🔥'], ['cosmo', 'Cosmo', 'unicornio', 0x4b2fa0, 0x26e0ff, -1, '🌌']
].map(([id, nombre, especie, c1, c2, precio, ico]) => ({ id, nombre, especie, c1, c2, precio, ico }));

function crearMascota(id, ropa = null) { // `ropa`: lo que lleva puesto (mimos.js)
  const A = ANIMALES.find(q => q.id === id) || ANIMALES[0], e = A.especie, c = A.c1, d = A.c2, n = 0x1d1f28, t = [], g = new THREE.Group();
  const cono = (r, h, x, y, z, col, rot, k = 6) => ({ g: new THREE.ConeGeometry(r, h, k), p: [x, y, z], c: col, r: rot }), par = f => [1, -1].flatMap(f);
  const ojos = (x, y, z, r = .045) => t.push(...par(s => [bola(r, s * x, y, z, n), bola(r * .4, s * x + .012, y + r * .45, z + r * .8, 0xffffff)]));
  let pata = null, alto = .28, cola = null, vuela = false, brinca = false;
  if (e === 'perro' || e === 'gato' || e === 'zorro') {
    const f = e !== 'perro'; alto = .3;
    t.push(caja(f ? .28 : .34, .3, .68, 0, .43, 0, c, null, .13), caja(.4, .36, .36, 0, .78, .38, c, null, .15), bola(.045, 0, .8, f ? .6 : .7, n));
    if (f) t.push(caja(.2, .13, .12, 0, .71, .55, d === 0x8fe06a ? c : d, null, .05), ...par(s => [cono(.1, .22, s * .13, 1.02, .36, c, null, 4), cono(.055, .13, s * .13, 1.0, .4, e === 'zorro' ? n : 0xff9ec4, null, 4)]));
    else t.push(caja(.22, .17, .22, 0, .72, .6, d === 0x23252f ? 0xffffff : d, null, .07), ...par(s => [caja(.09, .28, .17, s * .22, .78, .34, d === 0x23252f ? n : 0x8a5a2e, null, .04)]));
    if (d === 0x23252f) for (const [x, y, z] of [[.15, .5, .1], [-.15, .45, -.15], [.1, .56, -.22], [-.08, .57, .15], [.12, .93, .42]]) t.push(bola(.06, x, y, z, n));
    if (e !== 'gato') t.push(caja(.24, .22, .1, 0, .42, .3, d === 0x23252f ? c : d, null, .045)); if (e === 'perro') t.push(caja(.36, .07, .3, 0, .61, .26, 0xee4266, null, .03), bola(.05, 0, .55, .42, 0xffc21a));
    ojos(.1, .84, .56); pata = () => [caja(.11, .3, .12, 0, -.14, 0, e === 'zorro' ? n : c, null, .045)];
    cola = e === 'perro' ? [caja(.08, .32, .09, 0, .14, 0, c, null, .035)] : e === 'gato' ? [caja(.07, .5, .07, 0, .24, 0, c, null, .03)] : [{ g: new THREE.SphereGeometry(.13, 10, 8).scale(1, 2, 1), p: [0, .2, 0], c }, bola(.09, 0, .42, 0, d)];
  } else if (e === 'conejo') {
    brinca = true; alto = .12; t.push({ g: new THREE.SphereGeometry(.25, 14, 10).scale(.9, .95, 1.2), p: [0, .3, -.05], c }, bola(.2, 0, .6, .2, c, 2), bola(.1, 0, .32, -.36, 0xffffff), bola(.03, 0, .6, .4, d), ...par(s => [caja(.1, .4, .06, s * .09, .92, .14, c, null, .028), caja(.05, .3, .03, s * .09, .92, .175, d)]));
    ojos(.09, .66, .36); pata = () => [caja(.11, .1, .2, 0, -.06, .04, c, null, .04)];
  } else if (e === 'pollito') {
    brinca = true; alto = .16; t.push(bola(.24, 0, .34, 0, c, 2), bola(.18, 0, .64, .06, c, 2), cono(.06, .13, 0, .62, .28, d, [Math.PI / 2, 0, 0], 4), cono(.04, .12, 0, .85, .05, c), ...par(s => [{ g: new THREE.SphereGeometry(.13, 8, 6).scale(.4, .8, 1.1), p: [s * .23, .35, -.02], c: 0xf2bd1f }]));
    ojos(.08, .68, .2, .035); pata = i => i > 1 ? [] : [caja(.04, .16, .04, 0, -.08, 0, d), caja(.1, .03, .13, 0, -.15, .04, d)];
  } else if (e === 'tortuga') {
    alto = .14; t.push({ g: new THREE.SphereGeometry(.38, 14, 8, 0, 6.2832, 0, 1.6).scale(1, .85, 1.15), p: [0, .2, 0], c: d }, { g: new THREE.CylinderGeometry(.39, .36, .08, 14).scale(1, 1, 1.15), p: [0, .19, 0], c: 0xffe9a8 }, bola(.15, 0, .34, .54, c, 2), ...[[0, .52, 0], [.2, .43, .12], [-.2, .43, .12], [.17, .43, -.2], [-.17, .43, -.2]].map(q => bola(.07, ...q, 0x7fc95a)));
    ojos(.07, .39, .65, .032); pata = () => [caja(.13, .15, .15, 0, -.07, 0, c, null, .05)];
  } else if (e === 'cerdito') {
    alto = .2; t.push({ g: new THREE.SphereGeometry(.3, 14, 10).scale(.95, .9, 1.25), p: [0, .42, 0], c }, bola(.22, 0, .56, .36, c, 2), { g: new THREE.CylinderGeometry(.09, .1, .09, 12), r: [Math.PI / 2, 0, 0], p: [0, .53, .58], c: d }, ...par(s => [cono(.08, .15, s * .13, .78, .33, d, [.4, 0, 0], 4), bola(.018, s * .035, .53, .63, n)]));
    ojos(.09, .64, .53); pata = () => [caja(.12, .22, .12, 0, -.1, 0, d, null, .04)]; cola = [{ g: new THREE.TorusGeometry(.05, .018, 6, 12), p: [0, .05, 0], c: d }];
  } else if (e === 'loro') {
    vuela = true; alto = .1; t.push({ g: new THREE.SphereGeometry(.18, 12, 10).scale(1, 1.4, 1), p: [0, .35, 0], c }, bola(.16, 0, .68, .05, c, 2), bola(.09, .07, .69, .13, 0xffffff), bola(.09, -.07, .69, .13, 0xffffff), cono(.06, .15, 0, .65, .24, n, [Math.PI / 2 + .5, 0, 0], 5), caja(.14, .06, .42, 0, .12, -.25, d, [-.5, 0, 0]));
    ojos(.09, .72, .19, .03); pata = i => [caja(i > 1 ? .01 : .4, .03, i > 1 ? .01 : .2, i > 1 ? 0 : (i ? -.2 : .2), .3, 0, i % 2 ? d : 0xffc21a)];
  } else if (e === 'rana') {
    brinca = true; alto = .12; t.push({ g: new THREE.SphereGeometry(.3, 14, 10).scale(1, .75, 1.1), p: [0, .3, 0], c }, { g: new THREE.SphereGeometry(.24, 12, 8).scale(1, .7, .8), p: [0, .24, .16], c: d }, ...par(s => [bola(.12, s * .15, .56, .16, c, 2), bola(.085, s * .16, .58, .22, 0xffffff, 2), bola(.045, s * .16, .58, .29, n)]), caja(.26, .025, .02, 0, .36, .33, 0x2f7a35)); pata = i => [caja(.13, .08, .24, 0, -.08, i > 1 ? 0 : .08, c, null, .035)];
  } else if (e === 'pinguino') {
    brinca = true; alto = .12; t.push({ g: new THREE.SphereGeometry(.27, 14, 12).scale(1, 1.35, .95), p: [0, .44, 0], c }, { g: new THREE.SphereGeometry(.22, 12, 10).scale(.95, 1.25, .6), p: [0, .4, .14], c: d }, bola(.2, 0, .86, .03, c, 2), ...par(s => [bola(.09, s * .08, .87, .13, 0xffffff, 1), { g: new THREE.SphereGeometry(.13, 8, 6).scale(.35, 1.6, .8), p: [s * .28, .45, 0], c }]), { g: new THREE.ConeGeometry(.06, .16, 6), r: [Math.PI / 2, 0, 0], p: [0, .81, .26], c: 0xff9a2e }); ojos(.08, .9, .2, .035); pata = i => i > 1 ? [] : [caja(.14, .06, .22, 0, -.08, .06, 0xff9a2e, null, .025)];
  } else if (e === 'panda' || e === 'leon') {
    const P = e === 'panda'; alto = .28; t.push(caja(.4, .38, .68, 0, .48, 0, c, null, .16), bola(.27, 0, .84, .36, c, 2), caja(.18, .13, .14, 0, .75, .6, P ? 0xffffff : 0xfff1dc, null, .05), bola(.045, 0, .79, .68, n)); if (P) t.push(caja(.42, .4, .2, 0, .49, .2, d, null, .09), ...par(s => [bola(.1, s * .2, 1.07, .32, d, 2), bola(.085, s * .11, .86, .56, d, 1)])); else { for (let k = 0; k < 11; k++) t.push(bola(.13, Math.sin(k * .571) * .29, .86 + Math.cos(k * .571) * .29, .24, d, 1)); t.push(...par(s => [bola(.08, s * .19, 1.08, .36, c, 1)])); cola = [caja(.06, .42, .06, 0, .2, 0, c, null, .025), bola(.09, 0, .44, 0, d)]; }
    ojos(.11, .88, .59, P ? .038 : .045); pata = () => [caja(.14, .28, .15, 0, -.13, 0, P ? d : c, null, .05)];
  } else if (e === 'dino') {
    alto = .3; t.push(caja(.36, .42, .5, 0, .5, 0, c, null, .16), caja(.38, .32, .46, 0, .92, .24, c, null, .14), caja(.24, .3, .06, 0, .48, .24, 0xf7f0c0, null, .025), ...[0, 1, 2, 3].map(i => cono(.07, .17, 0, 1.12 - i * .17, .08 - i * .13, d, [-.4 - i * .25, 0, 0], 4)), ...par(s => [bola(.02, s * .06, .95, .48, n), caja(.08, .16, .08, s * .2, .56, .2, c, [-.7, 0, 0])]));
    if (id === 'draco' || id === 'cristal') t.push(...par(s => [caja(.62, .04, .34, s * .46, .95, -.12, d, [0, s * .3, s * .5], .015), caja(.34, .04, .26, s * .82, 1.02, -.2, c, [0, s * .5, -s * .2], .012), cono(.045, .2, s * .12, 1.16, .16, 0xfff1d6, [-.5, 0, 0], 6)])); ojos(.13, 1.0, .42, .05); pata = i => i > 1 ? [] : [caja(.15, .3, .2, 0, -.14, .03, c, null, .06)]; cola = [cono(.14, .55, 0, .02, -.2, c, [-1.7, 0, 0], 8)];
  } else {
    alto = .42; t.push(caja(.34, .36, .8, 0, .62, 0, c, null, .15), caja(.22, .5, .26, 0, .95, .38, c, [.35, 0, 0], .1), caja(.26, .27, .44, 0, 1.2, .56, c, null, .11), cono(.05, .32, 0, 1.48, .6, 0xffc21a, [.2, 0, 0], 8), ...par(s => [cono(.05, .14, s * .09, 1.38, .42, c, null, 4)]));
    [0xff70c8, 0x9d6bff, 0x4ab8ff, 0xffd23f].forEach((q, i) => t.push(bola(.12, 0, 1.36 - i * .15, .34 - i * .07, q))); ojos(.12, 1.24, .68); pata = () => [caja(.12, .42, .13, 0, -.2, 0, c, null, .05), caja(.13, .08, .14, 0, -.4, 0, 0xffc21a)];
    cola = [bola(.1, 0, 0, -.05, 0xff70c8), bola(.1, 0, -.12, -.1, 0x9d6bff), bola(.08, 0, -.25, -.12, 0x4ab8ff)];
  }
  const m = new THREE.Mesh(juntar(t), matMate); m.castShadow = true; g.add(m);
  const patas = [], ancho = e === 'tortuga' ? .28 : .11, fondo = e === 'unicornio' ? .28 : e === 'loro' || e === 'pollito' || e === 'pinguino' || e === 'dino' ? 0 : .22;
  for (let i = 0; i < 4; i++) { const q = pata(i); if (!q.length) continue; const p = new THREE.Mesh(juntar(q), matMate); p.position.set(e === 'loro' ? 0 : (i % 2 ? -ancho : ancho), e === 'loro' ? .1 : alto, i > 1 ? -fondo : fondo); g.add(p); patas.push(p); }
  let co = null; if (cola) { co = new THREE.Mesh(juntar(cola), matMate); co.position.set(0, e === 'unicornio' ? .75 : e === 'dino' ? .38 : e === 'cerdito' ? .46 : .5, e === 'dino' ? -.2 : e === 'unicornio' ? -.4 : -.33); co.rotation.x = e === 'dino' || e === 'unicornio' ? 0 : -.5; g.add(co); }
  const so = new THREE.Mesh(geoMancha, matMancha); so.scale.set(.9, 1, 1.1); so.position.y = .03; g.add(so);
  if (ropa) vestirMascota(g, e, ropa);
  g.scale.setScalar(1.15); g.userData = { m, patas, co, so, vuela, brinca, fase: Math.random() * 6, alto: 0 };
  return g;
}
function animarMascota(g, vel, dt) {
  const u = g.userData; u.fase += dt * (2 + vel * 2.2); const s = Math.sin(u.fase), k = Math.min(1, vel / 4);
  if (u.vuela) { u.patas.slice(0, 2).forEach((p, i) => { p.rotation.z = Math.sin(u.fase * 3) * (i ? -.8 : .8); }); u.alto = 1.25 + Math.sin(u.fase * .7) * .12; u.so.position.y = .03 - u.alto / 1.15; }
  else { u.patas.forEach((p, i) => { p.rotation.x = (i === 0 || i === 3 ? s : -s) * .75 * k; }); u.alto = u.brinca ? Math.abs(Math.sin(u.fase * .5)) * .32 * k : Math.abs(s) * .05 * k; }
  if (u.co) u.co.rotation.z = Math.sin(u.fase * (vel > .5 ? 1.2 : 2.5)) * .45;
}
// Sigue a su dueño: q = {x, y, z, a, g}
function seguirMascota(q, x, y, z, a, dt, lejos = 1.7) {
  const tx = x - Math.sin(a) * lejos + Math.cos(a) * .7, tz = z - Math.cos(a) * lejos - Math.sin(a) * .7, dx = tx - q.x, dz = tz - q.z, d = Math.hypot(dx, dz);
  const quieta = q.queda || (q.truco && d < 7); let v = 0; if (quieta) ; else if (d > 18) { q.x = tx; q.z = tz; } else if (d > .35) { v = Math.min(12, d * 3.2); q.x += dx / d * v * dt; q.z += dz / d * v * dt; }
  const meta = quieta ? q.a : v > .8 ? Math.atan2(dx, dz) : Math.atan2(x - q.x, z - q.z); q.a += Math.atan2(Math.sin(meta - q.a), Math.cos(meta - q.a)) * (1 - Math.exp(-8 * dt));
  animarMascota(q.g, v, dt); q.y += (Math.max(Ciudad.suelo(q.x, q.z), 0) - q.y) * (1 - Math.exp(-14 * dt));
  q.g.position.set(q.x, q.y + q.g.userData.alto, q.z); q.g.rotation.y = q.a; if (q.truco) Mimos.mover(q, dt);
}
