'use strict';
// 🦴 El Valle de los Fósiles (mapa m_dino): se llega en avión y se recorre a pie. En cada zona hay montones de tierra con huesos de dos dinosaurios.
// Se excava con el dedo: la pala quita la tierra dura y el pincel limpia la arena sin dañar el hueso. Cada hueso se arma en el museo.
// Cuando un esqueleto queda completo, ese dinosaurio sale a pasear por el valle con los colores que se le pusieron en la sala de colorear (colorear.js).
// Los datos y las formas de los dinosaurios están en dinos.js. Lo que se gana queda en guardado.fosiles: { h: { id: [0, 1, 1, 0] }, n, listos: [id], todo }.
const Fosiles = (() => {
  const ID = 'm_dino', X90 = Math.PI / 2, HAY = 3, NUEVO = .75, VUELVE = 18, LISTO = .92, MUSEO = { x: 0, z: -34, R: 25 }, SALA = { x: 52, z: 84, L: 11.5 }, PLAZA = [0, 12], VOLCAN = { x: 0, z: -132, R: 50, h: 34 }, CHARCO = 15;
  const PREMIO_DINO = [60, 5], PREMIO_VALLE = [300, 20]; // se dan una sola vez: completar un dinosaurio y completar el museo
  const suaveF = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), cosaF = (t, c = '', x = '') => { const e = document.createElement(t); if (c) e.className = c; e.textContent = x; return e; };
  let J, sitios = [], partes3 = {}, paseo = [], guia = null, humo = 0, cuadros = [], cola = [];
  const aqui = () => Ciudad.id === ID;
  const datos = () => { const g = J.guardado; let d = g.fosiles; if (!d || typeof d !== 'object' || Array.isArray(d)) d = g.fosiles = {}; if (!d.h || typeof d.h !== 'object' || Array.isArray(d.h)) d.h = {}; if (!Array.isArray(d.listos)) d.listos = []; d.n = Math.max(0, Math.floor(+d.n) || 0); return d; };
  const tengo = (id, k) => !!(Array.isArray(datos().h[id]) && datos().h[id][k] > 0), van = id => [0, 1, 2, 3].filter(k => tengo(id, k)).length, total = () => DINOS.reduce((s, d) => s + van(d.id), 0);

  // ---------- El valle ----------
  const lejos = (x, z, a, b) => { const u = b[0] - a[0], v = b[1] - a[1], t = lim(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v), 0, 1); return Math.hypot(x - a[0] - u * t, z - a[1] - v * t); };
  const CAMINOS = [[[0, 130], [0, -8]], ...ZONAS_F.map(q => [PLAZA, [q.x * .82, q.z * .82 + 2]]), [[0, 84], [SALA.x - 12, 84]], [[0, 92], [-34, 92]]], enCamino = (x, z, g = 3.6) => CAMINOS.some(([a, b]) => lejos(x, z, a, b) < g);
  const zonaDe = (x, z) => ZONAS_F.findIndex(q => Math.hypot(x - q.x, z - q.z) < q.R);
  function altura(x, z) {
    const o = Math.pow(Math.pow(Math.abs(x), 6) + Math.pow(Math.abs(z), 6), 1 / 6), norte = 1 - suaveF((z - 62) / 46), L = ZONAS_F[3], l = Math.hypot(x - L.x, z - L.z); let h = .6;
    if (l < CHARCO + 6) h = -1 + 1.6 * suaveF((l - CHARCO + 2) / 7);
    const D = ZONAS_F[1], d = Math.hypot(x - D.x, z - D.z); if (d < D.R) h += (Math.sin(x * .16 + z * .05) * .5 + .5) * 1.1 * suaveF((D.R - d) / 12);
    const t = suaveF((o - 141) / 30) * 23 * norte / 4, i = Math.floor(t); h += (i + suaveF((t - i - .35) / .4)) * 4; // las paredes del cañón, en escalones
    const v = Math.hypot(x - VOLCAN.x, z - VOLCAN.z); if (v < VOLCAN.R) h = Math.max(h, v < 9 ? VOLCAN.h - 9 + v * .6 : VOLCAN.h * Math.pow(1 - (v - 9) / (VOLCAN.R - 9), 1.35) + .6);
    return norte < 1 && o > 166 ? h - 7 * suaveF((o - 166) / 20) * (1 - norte) : h;
  }
  const RAYAS = [0xe39a6b, 0xc9603f, 0xf0c08a, 0xb04a33, 0xe8ae7a, 0xd17750];
  function color(x, z, h) {
    const v = Math.hypot(x - VOLCAN.x, z - VOLCAN.z); if (v < VOLCAN.R - 4 && h > 1.6) return v < 10 ? 0xff6a2a : (Math.atan2(x - VOLCAN.x, z - VOLCAN.z) * 3 + 9) % 2 < .34 && v < 34 ? 0xff8438 : h > 22 ? 0x5a3f3f : 0x7a5148;
    if (h > 2.4) return RAYAS[Math.floor(h * .8) % 6]; if (h < -.1) return Math.hypot(x - ZONAS_F[3].x, z - ZONAS_F[3].z) < 30 ? 0x8fd8c8 : 0xf3dfae; if (h < .5) return 0xf3dfae;
    if (Math.hypot(x - MUSEO.x, z - MUSEO.z) < 36) return 0xe9dcc4; if (enCamino(x, z)) return (Math.floor(x / 4) + Math.floor(z / 4)) % 2 ? 0xf0dcae : 0xe6cd98; const k = zonaDe(x, z), m = (x * 7 + z * 5) % 9 > 4;
    return k === 0 ? (m ? 0xc9694a : 0xbd5c40) : k === 1 ? (m ? 0xf2cd78 : 0xeac067) : k === 2 ? (m ? 0x6fae4e : 0x63a045) : k === 3 ? (m ? 0xb9cf9a : 0xaac58c) : m ? 0xb8c46a : 0xaaba60;
  }
  const libre = (x, z, g = 6) => !enCamino(x, z, g) && Math.hypot(x - MUSEO.x, z - MUSEO.z) > 42 && !(Math.abs(x - SALA.x) < 18 && Math.abs(z - SALA.z) < 18) && !(Math.abs(x) < 50 && z > 104) && !(Math.abs(x + 44) < 16 && Math.abs(z - 92) < 16) && Math.max(Math.abs(x), Math.abs(z)) < 138 && Math.hypot(x - VOLCAN.x, z - VOLCAN.z) > VOLCAN.R + 3;
  // Los lugares donde puede salir un montón de tierra: dos vueltas en cada zona, lejos del camino y del agua
  const SITIOS = ZONAS_F.flatMap((q, k) => Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283 + k * .7, R = q.R * (i % 2 ? .84 : k === 3 ? .7 : .46); return [k, Math.round(q.x + Math.cos(a) * R), Math.round(q.z + Math.sin(a) * R)]; }));

  function crear(H, A) {
    const { g, malla, copias, cil, rotulo, rnd } = H, mar = G.mar(-60), { esf, par } = Estadio.piezas; mar.position.y = -2; g.add(mar); sitios = []; partes3 = {}; paseo = []; cuadros = []; cola = []; soltarFotos();
    A.terreno(altura, color, 4, -5); { const q = ZONAS_F[3], a = new THREE.Mesh(new THREE.CircleGeometry(CHARCO + 3.5, 40).rotateX(-X90), new THREE.MeshLambertMaterial({ color: 0x4fbfe0, transparent: true, opacity: .82 })); a.position.set(q.x, .1, q.z); g.add(a); }
    { const l = new THREE.Mesh(new THREE.CircleGeometry(9.5, 26).rotateX(-X90), new THREE.MeshBasicMaterial({ color: 0xff7a2a })); l.position.set(VOLCAN.x, VOLCAN.h - 5.4, VOLCAN.z); g.add(l); }

    // El museo: un patio redondo con columnas y un esqueleto en cada tarima
    { const { x, z, R } = MUSEO, y = .6, p = [cil(35, 35, .12, 0, .03, 0, 0xf3ead6, 56), cil(16, 16, .06, 0, .1, 0, 0xd9b878, 40), cil(9, 9, .06, 0, .13, 0, 0xf7f0de, 32)]; malla(p, x, y, z);
      const cl = []; for (let k = 0; k < 13; k++) { const a = -2.5 + k * .4167; cl.push({ x: x + Math.sin(a) * 34, y, z: z - Math.cos(a) * 34, c: 0xffffff }); Ciudad.arboles.push({ x: x + Math.sin(a) * 34, z: z - Math.cos(a) * 34, r: 1.1 }); } copias(juntar([cil(.8, .9, 9, 0, 4.5, 0, 0xfffaf0, 16), caja(2.3, .5, 2.3, 0, .25, 0, 0xe2d0a8, null, .1), caja(2.4, .6, 2.4, 0, 9.2, 0, 0xe2d0a8, null, .1)]), matMate, cl);
      malla([{ g: new THREE.TorusGeometry(34, .7, 6, 60, 5).rotateZ(X90 - 2.5).rotateX(-X90), p: [0, 0, 0], c: 0xd17750 }], x, y + 9.9, z);
      for (const s of [1, -1]) { malla([caja(3, 11, 3, 0, 5.5, 0, 0xd17750, null, .2), caja(3.6, .8, 3.6, 0, 11.2, 0, 0xf3ead6, null, .1)], x + s * 9.6, y, z + 33); Ciudad.edificios.push({ x0: x + s * 9.6 - 1.5, x1: x + s * 9.6 + 1.5, z0: z + 31.5, z1: z + 34.5, alto: 12 }); } rotulo('🏛️ MUSEO DE LOS DINOSAURIOS', '#8c3f2c', x, y + 10.4, z + 33.4, 0, 19);
      const falta = new THREE.MeshLambertMaterial({ color: 0x6f86a8, transparent: true, opacity: .2, depthWrite: false });
      DINOS.forEach((d, k) => { const a = -2.06 + k * .589, u = x + Math.sin(a) * R, w = z - Math.cos(a) * R, gira = Math.atan2(x - u, z - w), G2 = new THREE.Group(), E = (d.talla || 1) * (d.id === 'braqui' ? 1.05 : 1.2); malla([cil(5, 5.3, .9, 0, .45, 0, 0x8c5a3c, 28), cil(5.05, 5.05, .14, 0, .92, 0, 0xf0d9a4, 28)], u, y, w);
        G2.position.set(u, y + 1, w); G2.rotation.y = gira + (k < 4 ? .8 : -.8); G2.scale.setScalar(E); g.add(G2); partes3[d.id] = Dinos.huesos(d).map(l => { const m = new THREE.Mesh(juntar(l), falta); m.userData.falta = falta; G2.add(m); return m; }); Ciudad.arboles.push({ x: u, z: w, r: 5.2 });
        const n = Math.sin(gira), c = Math.cos(gira); rotulo(d.nombre.toUpperCase(), css(ZonaColor[d.zona]), u + n * 5.6, y + 1.05, w + c * 5.6, gira, 7); A.local({ tipo: 'museo', nombre: d.nombre, ico: '🦴', boton: 'VER', x: u + n * 7.6, z: w + c * 7.6, r: 3, pie: true, usar: () => museo(d.id) }); });
      malla([esf(1.5, 2.1, 1.5, 0, 2.6, 0, 0xfff1d6, null, 20), ...[[.8, 3.2, 1], [-.9, 2.2, 1], [.3, 1.6, 1.35], [-.4, 3.8, .85], [1.3, 2.2, -.5], [-1.2, 3, -.6]].map(([a, b, c], i) => esf(.34, .3, .2, a, b, c, i % 2 ? 0x8fd0ff : 0xffa9c6)), cil(2.4, 2.7, .7, 0, .35, 0, 0xd17750, 24)], x, y, z); Ciudad.arboles.push({ x, z, r: 2.6 }); A.local({ tipo: 'museo', nombre: 'Museo de los dinosaurios', ico: '🏛️', boton: 'VER', x, z: z + 4, r: 4.5, pie: true, marca: 'social', usar: () => museo() }); }

    // La sala de colorear: tres paredes con los 12 dibujos, crayones gigantes y una mesa
    { const { x, z, L } = SALA, y = .6, pared = 0xfff4dc; malla([caja(L * 2 + 2, .12, L * 2 + 2, 0, .03, 0, 0xffe2b8, null, -1), ...[0, 1, 2, 3, 4, 5].flatMap(i => [caja(L * 2 / 6, .04, L * 2, -L + (i + .5) * L / 3, .11, 0, i % 2 ? 0xffd9e6 : 0xd9f0ff, null, -1)]), caja(.8, 6.4, L * 2 + 2, L + .6, 3.2, 0, pared, null, .1), ...par(s => [caja(L * 2 + 2, 6.4, .8, 0, 3.2, s * (L + .6), pared, null, .1)]), ...[0, 1, 2, 3, 4].map(i => caja(.5, .5, L * 2 + 3, -L + i * L / 2, 6.8, 0, [0xff5a78, 0xff9a3d, 0xffd23f, 0x3ddc84, 0x4fb0ff][i], null, .1))], x, y, z);
      Ciudad.edificios.push({ x0: x + L, x1: x + L + 1.2, z0: z - L - 1, z1: z + L + 1, alto: 7 }, { x0: x - L - 1, x1: x + L + 1, z0: z - L - 1.1, z1: z - L, alto: 7 }, { x0: x - L - 1, x1: x + L + 1, z0: z + L, z1: z + L + 1.1, alto: 7 });
      const crayon = c => [cil(1, 1, 7, 0, 3.5, 0, c, 18), cil(1.03, 1.03, .5, 0, 1.2, 0, 0x22304f, 18), cil(1.03, 1.03, .5, 0, 6, 0, 0x22304f, 18), { g: new THREE.ConeGeometry(1, 1.9, 18), p: [0, 7.95, 0], c }]; for (const [a, b, c] of [[-1, -1, 0xff5a78], [-1, 1, 0x4fb0ff], [1, -1, 0x3ddc84], [1, 1, 0xffc21a]]) { const u = x + a * (L + 1), w = z + b * (L + 1); malla(crayon(c), u, y, w); Ciudad.arboles.push({ x: u, z: w, r: 1.2 }); }
      malla([cil(2.6, 2.6, .24, 0, 1.1, 0, 0xffffff, 28), cil(.4, .8, 1.1, 0, .55, 0, 0xb07a4a, 14), caja(1.7, .03, 1.25, -.2, 1.24, .3, 0xfffdf6, [0, .3, 0], -1), ...[0xff5a78, 0x4fb0ff, 0x3ddc84, 0xffc21a, 0x9b5de5].map((c, i) => cil(.07, .07, .9, 1.1 - i * .16, 1.3, -1 + i * .42, c, 8, [X90, 0, i * .7])), ...[0, 1, 2, 3].map(i => cil(.62, .5, .7, Math.cos(i * 1.57 + .78) * 3.7, .35, Math.sin(i * 1.57 + .78) * 3.7, [0xff5a78, 0x4fb0ff, 0x3ddc84, 0xffc21a][i], 16))], x, y, z); Ciudad.arboles.push({ x, z, r: 2.6 }); rotulo('🎨 SALA DE COLOREAR', '#9b3fb0', x - L - 1.2, y + 7.9, z, -X90, 15);
      Dinos.DIBUJOS.forEach((D, i) => { const w = Math.floor(i / 4), t = (i % 4 - 1.5) * 5.3, [a, b, r] = w === 0 ? [t, -L + .1, 0] : w === 1 ? [L - .1, t, -X90] : [-t, L - .1, Math.PI], m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.3), new THREE.MeshBasicMaterial({ color: 0xffffff })); malla([caja(4.8, 3.7, .16, 0, 0, 0, [0xff5a78, 0x4fb0ff, 0xffc21a, 0x3ddc84][i % 4], null, .05)], x + a, y + 3.6, z + b, r); m.position.set(x + a + Math.sin(r) * .1, y + 3.6, z + b + Math.cos(r) * .1); m.rotation.y = r; g.add(m); cuadros.push({ id: D.id, m }); cola.push(D.id); });
      A.local({ tipo: 'colorear', nombre: 'Sala de colorear', ico: '🎨', boton: 'COLOREAR', x: x - 3.4, z, r: 6.4, pie: true, marca: 'social', usar: () => Colorear.abrir() }); }

    // Las cuatro zonas: su letrero, los montones de tierra y las plantas o rocas de cada una
    ZONAS_F.forEach((q, k) => { const u = q.x * .7, w = q.z * .7 + 3, m = DINOS.filter(d => d.zona === k).map(d => d.nombre).join(' y '); H.poste(`${q.nombre.toUpperCase()}`, css(ZonaColor[k]), u, w - 5, u < 0 ? .7 : -.7, 11, 4.6); A.local({ tipo: 'zona', nombre: q.nombre, ico: q.ico, boton: '¿QUÉ HAY?', x: u, z: w - 2, r: 3.4, marca: 'social', usar: () => J.aviso(`${q.ico} Aquí hay huesos de ${m}`) }); });
    const barro = k => [{ g: new THREE.SphereGeometry(1.9, 14, 7, 0, 6.283, 0, X90).scale(1, .5, 1), p: [0, -.08, 0], c: parseInt(ZONAS_F[k].tierra.slice(1), 16) }, ...[0, 1, 2, 3, 4].map(i => bola(.3 + i % 2 * .16, Math.cos(i * 1.3) * 1.8, .1, Math.sin(i * 1.3) * 1.8, parseInt(ZONAS_F[k].arena.slice(1), 16))), cil(.12, .12, 1.3, .3, .95, .2, 0xf6ead0, 8, [0, 0, .9]), bola(.2, .84, 1.36, .28, 0xf6ead0), bola(.2, .82, 1.26, .08, 0xf6ead0), cil(.05, .05, 2.6, -.9, 1.3, -.5, 0xffffff, 6), caja(.9, .55, .04, -.45, 2.3, -.5, 0xee4266, null, -1)];
    SITIOS.forEach(([k, x, z], i) => { const y = altura(x, z), m = malla(barro(k), x, Ciudad.suelo(x, z), z, i); m.visible = false; const s = { k, x, z, y, m, on: false, t: 0 }; sitios.push(s); A.local({ tipo: 'fosil', nombre: 'Montón de tierra', ico: '⛏️', boton: 'EXCAVAR', x, z, r: 3.6, pie: true, listo: () => s.on, usar: () => cavar(s) }); }); ZONAS_F.forEach((q, k) => { for (let i = 0; i < HAY; i++) brota(k); });
    const hel = [], ara = [], roc = [], pil = []; for (let k = 0; k < 1500 && hel.length < 150; k++) { const x = (rnd() - .5) * 276, z = (rnd() - .5) * 262, n = zonaDe(x, z); if (!libre(x, z, 5) || SITIOS.some(q => Math.hypot(q[1] - x, q[2] - z) < 5) || altura(x, z) < .5 || (n < 2 && rnd() < .85)) continue; hel.push({ x, y: Ciudad.suelo(x, z), z, r: rnd() * 6, s: .7 + rnd() * .9, c: [0x4f9d45, 0x66b552, 0x3f8a4a][Math.floor(rnd() * 3)] }); }
    for (let k = 0; k < 1500 && ara.length < 44; k++) { const x = (rnd() - .5) * 270, z = (rnd() - .5) * 250, n = zonaDe(x, z); if (!libre(x, z) || SITIOS.some(q => Math.hypot(q[1] - x, q[2] - z) < 6) || altura(x, z) < .5 || n === 0 || n === 1 || ara.some(q => Math.hypot(q.x - x, q.z - z) < 8)) continue; ara.push({ x, y: Ciudad.suelo(x, z), z, r: rnd() * 6, s: .8 + rnd() * .6, c: 0xffffff }); Ciudad.arboles.push({ x, z, r: .6 }); }
    for (let k = 0; k < 900 && roc.length < 46; k++) { const x = (rnd() - .5) * 270, z = (rnd() - .5) * 250, s = .6 + rnd() * 1.1; if (!libre(x, z) || SITIOS.some(q => Math.hypot(q[1] - x, q[2] - z) < 6) || altura(x, z) < .5 || ara.some(q => Math.hypot(q.x - x, q.z - z) < 4)) continue; roc.push({ x, y: Ciudad.suelo(x, z) + .2, z, r: rnd() * 6, s, c: RAYAS[Math.floor(rnd() * 6)] }); Ciudad.arboles.push({ x, z, r: s * 1.1 }); }
    for (const [x, z, h] of [[-128, -42, 13], [-70, -96, 10], [-126, -88, 17], [-98, -28, 8]]) { for (let i = 0; i < h; i += 2) pil.push({ x, z, y: .6 + i + 1, sx: 3.6 - i * .11 + (i / 2 % 2) * .5, sy: 1, sz: 3.6 - i * .11 + (i / 2 % 2) * .5, r: i, c: RAYAS[i / 2 % 6] }); pil.push({ x, z, y: .6 + h + 1.2, sx: 4.4, sy: .8, sz: 4.2, c: 0xb04a33 }); Ciudad.arboles.push({ x, z, r: 4 }); }
    copias(juntar([0, 1, 2, 3, 4, 5, 6].map(k => ({ g: new THREE.ConeGeometry(.24, 2.1, 4).scale(1, 1, .25).translate(0, 1, 0).rotateX(.95).rotateY(k * .8976), p: [0, .05, 0], c: 0xffffff }))), matMate, hel, false); copias(juntar([cil(.2, .46, 9, 0, 4.5, 0, 0x8a5a3c, 9), ...[[0, 6.4, 0, 1.7], [1.9, 7.5, .5, 1.6], [-1.7, 7.9, .9, 1.7], [.2, 7.7, -1.9, 1.5], [0, 9.1, 0, 2.5], [0, 9.9, 0, 1.5]].map(([a, b, c, R], k) => esf(R, R * .3, R, a, b, c, k % 2 ? 0x57a355 : 0x3f8a4a, null, 9)), cil(.09, .14, 2.2, .9, 6.9, .2, 0x8a5a3c, 6, [0, 0, -1]), cil(.09, .14, 2.2, -.8, 7.2, .4, 0x8a5a3c, 6, [0, 0, 1])]), matMate, ara); copias(new THREE.DodecahedronGeometry(1, 0).scale(1.2, .8, 1), matMate2(), roc); copias(new THREE.CylinderGeometry(1, 1.06, 2, 14), matMate2(), pil);
    for (const [x, z] of [[84, 36], [128, 66], [92, 72], [132, 34], [-126, 74], [-84, 70], [-134, 36]]) if (!SITIOS.some(q => Math.hypot(q[1] - x, q[2] - z) < 4)) A.palma(x, z, 1.1);
    // Huellas de dinosaurio que llevan a cada zona
    const hue = []; for (const [a, b] of CAMINOS.slice(1, 5)) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), r = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let d = 12, i = 0; d < L; d += 4.2, i++) { const s = i % 2 ? 1 : -1, x = a[0] + (b[0] - a[0]) * d / L + Math.cos(r) * s * 1.1, z = a[1] + (b[1] - a[1]) * d / L - Math.sin(r) * s * 1.1; hue.push({ x, y: Ciudad.suelo(x, z) + .05, z, r, c: 0xffffff }); } } copias(juntar([esf(.52, .03, .5, 0, 0, -.25, 0xb48a52), ...[-1, 0, 1].map(k => esf(.2, .03, .36, k * .4, 0, .4 - Math.abs(k) * .12, 0xb48a52, [0, k * .45, 0]))]), matMate, hue, false);
    // El campamento: carpas, mapa, cajas y la profesora
    for (const [x, z, a, c] of [[-46, 84, 1.2, 0xe0893f], [-52, 98, 1.7, 0x3f8fb0]]) { malla([{ g: new THREE.CylinderGeometry(3.4, 3.4, 6, 3, 1).rotateY(X90 / 3 * 0).rotateX(X90).scale(1, .82, 1), p: [0, 1.4, 0], c }, caja(1.5, 2.2, .1, 0, 1.05, 3, 0x3b3228, null, -1)], x, .6, z, a); Ciudad.arboles.push({ x, z, r: 3.4 }); }
    malla([caja(3, .16, 1.7, 0, 1.1, 0, 0xb07a4a, null, .04), ...par(s => [caja(.16, 1.1, 1.5, s * 1.3, .55, 0, 0x8a5a3c, null, -1)]), caja(1.7, .04, 1.1, -.4, 1.2, 0, 0xfff3d6, [0, .2, 0], -1), cil(.06, .06, .9, .8, 1.25, .2, 0x8a5a3c, 8, [X90, 0, .6]), caja(1.4, 1, 1, 3.4, .5, .3, 0xc98a4b, null, .06), caja(1, .8, .9, 3.2, 1.4, .3, 0xd9a05f, null, .06)], -38, .6, 88, .4); Ciudad.arboles.push({ x: -38, z: 88, r: 1.9 }, { x: -35, z: 87, r: 1.2 }); H.poste('⛺ CAMPAMENTO', '#a85a2a', -34, 97, .5, 8, 4);
    guia = Ropa.crear({ ...Ropa.base(), cabeza: 'explorador', camisa: 'naranja', peinado: 'largo', pelo: 'cafe', piel: 'c' }); guia.position.set(-6.4, .6, 116); guia.rotation.y = 1.1; g.add(guia); A.local({ tipo: 'sitio', nombre: 'Profesora Ámbar', ico: '🧭', boton: 'HABLAR', x: -6.4, z: 117.6, r: 3.6, pie: true, marca: 'sitio', usar: consejo });
    A.kiosco(24, 118, Math.PI, 'Jugos del valle', '🥤', 'mar', 0x2f9e6e); A.local(caricia()); A.cofre('volcan', 34, -88, 15, 'Cofre del volcán'); A.cofre('canon', -138, -62, 15, 'Cofre del cañón'); A.cofre('helecho', -134, 84, 15, 'Cofre de los helechos');
    if (J) { verHuesos(); poblar(); }
  }
  let mate2 = null; const matMate2 = () => mate2 = mate2 || new THREE.MeshLambertMaterial({ flatShading: true }), ZonaColor = [0xa8432c, 0xb07414, 0x3c7a3a, 0x2a6a94];
  const CONSEJOS = ['Primero la pala, después el pincel. ¡Así no se raya el hueso!', 'Cada zona tiene huesos de dos animales distintos', 'Junta los cuatro huesos y el dinosaurio saldrá a pasear', 'Colorea un dinosaurio y paseará con tus colores', 'Lee bien la pista: te dice de quién es el hueso']; let turnoC = 0;
  function consejo() { Sonido.campana(2); J.aviso(`🧭 ${CONSEJOS[turnoC++ % CONSEJOS.length]}`); }
  function brota(k) { const l = sitios.filter(s => s.k === k && !s.on && !s.t), s = l[Math.floor(Math.random() * l.length)]; if (s) { s.on = true; s.m.visible = true; } }

  // ---------- Los esqueletos del museo y los dinosaurios que pasean ----------
  function verHuesos() { for (const d of DINOS) (partes3[d.id] || []).forEach((m, k) => { m.material = tengo(d.id, k) ? matMate : m.userData.falta; }); }
  function poblar() {
    for (const q of paseo) liberar(q.g); paseo = []; if (!aqui()) return;
    for (const id of datos().listos) { const d = Dinos.de(id); if (!d) continue; const z = ZONAS_F[d.zona], g = Dinos.vivo(d, Colorear.colores(d)), a = Math.random() * 6.28; Ciudad.grupo.add(g); paseo.push({ d, g, z, x: z.x + Math.cos(a) * 24, y: 0, zz: z.z + Math.sin(a) * 24, a, ir: null, quieto: 1, fase: 0, feliz: 0 }); }
  }
  // Un solo lugar «ACARICIAR» que siempre está donde el dinosaurio más cercano
  const amigoD = () => { let m = null, D = 7; if (!J) return m; for (const q of paseo) if (!q.d.vuela) { const e = Math.hypot(q.x - J.jugador.x, q.zz - J.jugador.z); if (e < D) { D = e; m = q; } } return m; };
  const caricia = () => ({ tipo: 'dino', ico: '💚', boton: 'ACARICIAR', r: 7, pie: true, listo: () => !!amigoD(), get nombre() { const q = amigoD(); return q ? q.d.nombre : ''; }, get x() { const q = amigoD(); return q ? q.x : 9e5; }, get z() { const q = amigoD(); return q ? q.zz : 9e5; }, get y() { return J ? J.jugador.y : 0; }, usar() { const q = amigoD(); if (!q) return; q.feliz = 2.4; q.quieto = 4; Sonido.tono(4); setTimeout(() => Sonido.tono(7), 160); J.estallido(q.x, q.y + 3, q.zz, [0xff6a9a, 0xffffff, 0x7dffb0], 16, 4); J.aviso(`💚 ${q.d.nombre}: ${q.d.dato}`); } });
  function pasear(dt, t) {
    const j = J.jugador; for (const q of paseo) {
      const { d, g, z } = q; if (d.vuela) { const a = t * .16; q.x = z.x + Math.cos(a) * 34; q.zz = z.z + Math.sin(a) * 34; g.position.set(q.x, 17 + Math.sin(t * .7) * 2, q.zz); g.rotation.set(0, -a, 0); g.rotation.z = -.22; g.userData.alas.forEach((m, i) => { m.rotation.z = (i ? -1 : 1) * Math.sin(t * 3.4) * .38; }); g.scale.setScalar(1.3); continue; }
      const cerca = Math.hypot(j.x - q.x, j.z - q.zz), u = g.userData; let v = 0; q.feliz = Math.max(0, q.feliz - dt);
      if (cerca < 5.2 || q.feliz) q.quieto = Math.max(q.quieto, 1.2); if (q.quieto > 0) { q.quieto -= dt; if (cerca < 9) q.a += difAng(Math.atan2(j.x - q.x, j.z - q.zz), q.a) * suave(1.2, dt); }
      else { if (!q.ir || Math.hypot(q.ir[0] - q.x, q.ir[1] - q.zz) < 2.5) { if (q.ir && Math.random() < .5) q.quieto = al(1.5, 4); const a = Math.random() * 6.28, R = d.zona === 3 ? al(24, 33) : al(6, 31); q.ir = [z.x + Math.cos(a) * R, z.z + Math.sin(a) * R]; if (d.zona === 3) { const b = Math.atan2(q.zz - z.z, q.x - z.x) + al(.4, 1) * (Math.random() < .5 ? 1 : -1); q.ir = [z.x + Math.cos(b) * R, z.z + Math.sin(b) * R]; } } v = d.paso; q.a += difAng(Math.atan2(q.ir[0] - q.x, q.ir[1] - q.zz), q.a) * suave(1.6, dt); q.x += Math.sin(q.a) * v * dt; q.zz += Math.cos(q.a) * v * dt; }
      q.y = Ciudad.suelo(q.x, q.zz); q.fase += v * dt * 2.1; const s = Math.sin(q.fase) * (v ? .42 : 0); u.patas.forEach(([m, k]) => { m.rotation.x = mezcla(m.rotation.x, s * k, .3); }); g.position.set(q.x, q.y + (q.feliz ? Math.abs(Math.sin(q.feliz * 7)) * .5 : Math.abs(Math.cos(q.fase)) * (v ? .07 : 0)), q.zz); g.rotation.set(0, q.a, q.feliz ? Math.sin(q.feliz * 9) * .06 : 0); g.visible = cerca < 150;
    }
  }
  function paso(dt, t) {
    if (guia) animarPersona(guia, 0, dt, false); for (const s of sitios) if (s.t > 0 && (s.t -= dt) <= 0) { s.t = 0; brota(s.k); } pasear(dt, t);
    if ((humo -= dt) <= 0) { humo = .22; J.Particulas.lanzar(VOLCAN.x + al(-4, 4), VOLCAN.h - 3, VOLCAN.z + al(-4, 4), al(-.6, .6), al(4, 6), al(-.6, .6), Math.random() < .3 ? 0xff9a4a : 0xcfc4c4, al(1.4, 2.6), 3.2, -.4); }
    if (cola.length) { const id = cola.shift(), q = cuadros.find(c => c.id === id); if (q) colgar(q); } // un cuadro por vez, para que no se trabe
  }
  function colgar(q) { const c = Colorear.imagen(q.id, 256), m = q.m.material; if (m.map) m.map.dispose(); m.map = Object.assign(new THREE.CanvasTexture(c), { encoding: THREE.sRGBEncoding }); m.needsUpdate = true; }
  // Lo llama la sala cuando un dibujo cambia: cuelga el cuadro nuevo y le cambia el color al que pasea
  function repinta(id) { if (!aqui()) return; if (!cola.includes(id)) cola.push(id); if (datos().listos.includes(id)) poblar(); }

  // ---------- Fotos de los huesos ----------
  // Se dibujan con el mismo motor del juego, de lado, sobre fondo transparente. partes: qué huesos salen; los demás se ven como una sombra
  const fotos = new Map(); let objetivo = null, estudio = null;
  function soltarFotos() { fotos.clear(); if (objetivo) { objetivo.dispose(); objetivo = null; } }
  function foto(d, partes, W, A, sombra = false) {
    const k = [d.id, partes, W, sombra].join(); if (fotos.has(k)) return fotos.get(k); const c = document.createElement('canvas'); c.width = W; c.height = A; fotos.set(k, c);
    if (!estudio) { estudio = new THREE.Scene(); const s = new THREE.DirectionalLight(0xfff4e0, 1.15); s.position.set(-6, 9, 4); estudio.add(new THREE.HemisphereLight(0xffffff, 0x9a8468, .8), s); }
    const g = new THREE.Group(), oscuro = new THREE.MeshBasicMaterial({ color: 0x27314a, transparent: true, opacity: .38 }); Dinos.huesos(d).forEach((l, i) => { const si = partes.includes(i); if (si || sombra) g.add(new THREE.Mesh(juntar(l), si ? matMate : oscuro)); }); estudio.add(g); g.updateMatrixWorld(true);
    const B = new THREE.Box3().setFromObject(g), m = B.getCenter(new THREE.Vector3()), t = B.getSize(new THREE.Vector3()), e = Math.max(t.z / W, t.y / A) * 1.1 * .5, cm = new THREE.OrthographicCamera(-W * e, W * e, A * e, -A * e, .1, 100); cm.position.set(m.x - 30, m.y + 3, m.z + 5); cm.lookAt(m); cm.updateMatrixWorld();
    if (!objetivo || objetivo.width !== W || objetivo.height !== A) { if (objetivo) objetivo.dispose(); objetivo = new THREE.WebGLRenderTarget(W, A); } const antes = render.getRenderTarget(), fondo = render.getClearColor(new THREE.Color()), alfa = render.getClearAlpha(), px = new Uint8Array(W * A * 4);
    try { render.setRenderTarget(objetivo); render.setClearColor(0, 0); render.clear(); render.render(estudio, cm); render.readRenderTargetPixels(objetivo, 0, 0, W, A, px); } finally { render.setRenderTarget(antes); render.setClearColor(fondo, alfa); liberar(g); oscuro.dispose(); }
    const x = c.getContext('2d'), I = x.createImageData(W, A), luz = foto.luz = foto.luz || Uint8Array.from({ length: 256 }, (_, i) => Math.round(255 * Math.pow(i / 255, 1 / 2.2))); for (let i = 0; i < A; i++) for (let u = 0; u < W; u++) { const a = ((A - 1 - i) * W + u) * 4, b = (i * W + u) * 4; I.data[b] = luz[px[a]]; I.data[b + 1] = luz[px[a + 1]]; I.data[b + 2] = luz[px[a + 2]]; I.data[b + 3] = px[a + 3]; } x.putImageData(I, 0, 0); return c;
  }

  // ---------- Excavar ----------
  const C6 = 6, PALA = 31, PINCEL = 21; let X = null;
  // Qué hueso sale: casi siempre uno que falta de los dos dinosaurios de esa zona
  function sortea(k, suerte = Math.random) { const l = DINOS.filter(d => d.zona === k).flatMap(d => [0, 1, 2, 3].map(p => [d, p])), f = l.filter(([d, p]) => !tengo(d.id, p)), de = f.length && suerte() < NUEVO ? f : l; return de[Math.floor(suerte() * de.length)]; }
  function cavar(s) {
    if (X) return; J.soltar(); const [d, p] = sortea(s.k), Z = ZONAS_F[s.k], alto = innerHeight > innerWidth, W = alto ? 330 : 480, A = alto ? 390 : 290, E = 2, lz = $('ca-lienzo'); lz.width = W * E; lz.height = A * E;
    const capa = () => { const c = document.createElement('canvas'); c.width = W * E; c.height = A * E; const x = c.getContext('2d'); x.scale(E, E); return [c, x]; }, [fondo, xf] = capa(), [arena, xa] = capa(), [tierra, xt] = capa(), r = Math.random, manchas = (x, c, n, a, b) => { x.fillStyle = c; for (let i = 0; i < n; i++) { x.globalAlpha = .1 + r() * .35; x.beginPath(); x.ellipse(r() * W, r() * A, a + r() * b, (a + r() * b) * .7, r() * 3, 0, 7); x.fill(); } x.globalAlpha = 1; };
    xf.fillStyle = Z.arena; xf.fillRect(0, 0, W, A); xf.fillStyle = 'rgba(70,40,20,.34)'; xf.fillRect(0, 0, W, A); manchas(xf, '#4a2e1c', 60, 4, 16);
    // El hueso, un poco girado
    const f = foto(d, [p], 420, 280), gi = (r() - .5) * (alto ? .5 : .3), k = Math.min(W * .84 / 420, A * .84 / 280) * (alto ? 1.04 : 1), kx = r() < .5 ? k : -k; xf.save(); xf.translate(W / 2, A / 2); xf.rotate(gi); xf.scale(kx, k); xf.shadowColor = 'rgba(40,20,8,.6)'; xf.shadowBlur = 14; xf.shadowOffsetY = 7; xf.drawImage(f, -210, -140); xf.restore();
    const cw = Math.ceil(W / C6), ch = Math.ceil(A / C6), hueso = mascara(f, W, A, gi, kx, k, cw, ch);
    X = { s, d, p, Z, W, A, E, fondo, arena, xa, tierra, xt, cw, ch, hueso, t: new Uint8Array(cw * ch).fill(1), a: new Float32Array(cw * ch).fill(1), mal: 0, util: 'pala', dedo: null, granos: [], n: 0, va: 0, fin: false, aviso: 0, joya: null, x: lz.getContext('2d') };
    X.n = X.hueso.reduce((q, v) => q + v, 0) || 1;
    if (r() < .55) { const u = 26 + r() * (W - 52), v = r() < .5 ? 26 + r() * 14 : A - 26 - r() * 14, ico = ['🐚', '🍃', '💎', '🪙', '🌀'][Math.floor(r() * 5)]; X.joya = { x: u, y: v, ico }; xf.font = '26px sans-serif'; xf.textAlign = 'center'; xf.textBaseline = 'middle'; xf.fillText(ico, u, v); }
    xa.fillStyle = Z.arena; xa.fillRect(0, 0, W, A); manchas(xa, '#ffffff', 90, 1, 5); manchas(xa, Z.tierra, 120, 1, 3); xt.fillStyle = Z.tierra; xt.fillRect(0, 0, W, A); manchas(xt, '#2a1a10', 70, 6, 20); manchas(xt, '#ffe9c8', 40, 3, 12); for (let i = 0; i < 26; i++) { const u = r() * W, v = r() * A, R = 4 + r() * 8; xt.fillStyle = 'rgba(30,16,8,.35)'; xt.beginPath(); xt.ellipse(u + 2, v + 3, R, R * .75, 0, 0, 7); xt.fill(); xt.fillStyle = r() < .5 ? '#cdbfae' : '#9c8b7a'; xt.beginPath(); xt.ellipse(u, v, R, R * .75, r(), 0, 7); xt.fill(); }
    $('ca-zona').textContent = `${Z.ico} ${Z.nombre}`; ver('ca-fin', false); ver('cava', true); util('pala'); decir(datos().n < 2 ? '⛏️ Toca la tierra con la pala' : '⛏️ ¡A excavar!'); estrellas(); Sonido.llave(); requestAnimationFrame(cuadro);
  }
  // Dónde hay hueso, en cuadritos de 6 puntos
  function mascara(f, W, A, gi, kx, k, cw, ch) { const c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d', { willReadFrequently: true }); x.scale(1 / C6, 1 / C6); x.translate(W / 2, A / 2); x.rotate(gi); x.scale(kx, k); x.drawImage(f, -210, -140); const D = x.getImageData(0, 0, cw, ch).data; return Uint8Array.from({ length: cw * ch }, (_, i) => D[i * 4 + 3] > 110 ? 1 : 0); }
  const estrellasDe = m => m < 2 ? 3 : m < 5 ? 2 : 1, estrellas = () => { const n = estrellasDe(X.mal); $('ca-estrellas').textContent = '⭐'.repeat(n) + '☆'.repeat(3 - n); }, decir = t => { $('ca-dice').textContent = t; };
  function util(u) { if (!X) return; X.util = u; for (const k of ['pala', 'pincel']) $('ca-' + k).classList.toggle('activa', k === u); $('ca-pala').classList.remove('llama'); $('ca-pincel').classList.remove('llama'); }
  const enCeldas = (x, y, R, f) => { for (let j = Math.max(0, Math.floor((y - R) / C6)); j <= Math.min(X.ch - 1, Math.floor((y + R) / C6)); j++) for (let i = Math.max(0, Math.floor((x - R) / C6)); i <= Math.min(X.cw - 1, Math.floor((x + R) / C6)); i++) if (Math.hypot((i + .5) * C6 - x, (j + .5) * C6 - y) < R) f(j * X.cw + i); };
  function granos(x, y, c, n, v) { for (let i = 0; i < n && X.granos.length < 90; i++) X.granos.push({ x, y, u: al(-v, v), v: al(-v * 1.3, v * .2), t: al(.3, .6), c, r: al(1.5, 4) }); }
  function palada(x, y) {
    let duro = 0, limpio = 0, tot = 0; enCeldas(x, y, PALA * .7, i => { tot++; if (X.t[i]) duro++; else if (X.hueso[i] && X.a[i] < .6) limpio++; });
    if (limpio > tot * .3) { X.mal++; estrellas(); Sonido.no(); decir('😮 ¡Con cuidado! Cerca del hueso usa el pincel'); $('ca-pincel').classList.add('llama'); return; } if (duro < tot * .12) { decir('🖌️ Aquí ya no hay tierra dura. Usa el pincel'); $('ca-pincel').classList.add('llama'); return; }
    const q = X.xt; q.globalCompositeOperation = 'destination-out'; q.beginPath(); for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283, R = PALA * al(.86, 1.12); q[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * R, y + Math.sin(a) * R); } q.closePath(); q.fill(); q.globalCompositeOperation = 'source-over'; enCeldas(x, y, PALA, i => { X.t[i] = 0; }); granos(x, y, X.Z.tierra, 14, 150); Sonido.llave();
  }
  function barrer(x, y) {
    const i0 = Math.floor(lim(y, 0, X.A - 1) / C6) * X.cw + Math.floor(lim(x, 0, X.W - 1) / C6); if (X.t[i0]) { if (tiempoDice()) { decir('⛏️ Ahí la tierra está dura. Usa la pala'); $('ca-pala').classList.add('llama'); } return; }
    const q = X.xa, g = q.createRadialGradient(x, y, PINCEL * .3, x, y, PINCEL * 1.1); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.globalCompositeOperation = 'destination-out'; q.fillStyle = g; q.fillRect(x - PINCEL * 1.2, y - PINCEL * 1.2, PINCEL * 2.4, PINCEL * 2.4); q.globalCompositeOperation = 'source-over'; enCeldas(x, y, PINCEL, i => { X.a[i] = Math.max(0, X.a[i] - .3); }); if (Math.random() < .5) granos(x, y, X.Z.arena, 2, 60);
    if (performance.now() - (X.son || 0) > 170) { X.son = performance.now(); Sonido.gesto(''); }
  }
  const tiempoDice = () => { const t = performance.now(); if (t - X.aviso < 1400) return false; X.aviso = t; return true; };
  function tocar(e, empieza) {
    if (!X || X.fin) return; const r = $('ca-lienzo').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * X.W, y = (e.clientY - r.top) / r.height * X.A; if (empieza) X.dedo = { x, y, ux: x, uy: y }; const D = X.dedo; if (!D) return; const d = Math.hypot(x - D.ux, y - D.uy), P = X.util === 'pala' ? PALA * 1.05 : PINCEL * .45; D.x = x; D.y = y;
    if (empieza) { X.util === 'pala' ? palada(x, y) : barrer(x, y); } else if (d >= P) { const n = Math.min(24, Math.floor(d / P)), a = D.ux, b = D.uy; for (let i = 1; i <= n; i++) { const u = a + (x - a) * i / n, v = b + (y - b) * i / n; X.util === 'pala' ? palada(u, v) : barrer(u, v); } D.ux = x; D.uy = y; } medir();
  }
  function medir() {
    let ok = 0, duro = 0; for (let i = 0; i < X.hueso.length; i++) if (X.hueso[i]) { if (X.t[i]) duro++; else if (X.a[i] < .45) ok++; } X.va = ok / X.n; $('ca-barra').style.width = Math.min(100, X.va / LISTO * 100) + '%';
    if (X.joya && !X.joya.ya) { const i = Math.floor(X.joya.y / C6) * X.cw + Math.floor(X.joya.x / C6); if (!X.t[i] && X.a[i] < .45) { X.joya.ya = true; Sonido.moneda(); decir(`${X.joya.ico} ¡Una sorpresa! +4 🪙`); } }
    if (duro < X.n * .08 && !X.pasa && X.util === 'pala') { X.pasa = true; decir('🖌️ ¡Ya casi! Ahora barre la arena con el pincel'); $('ca-pincel').classList.add('llama'); } if (X.va >= LISTO) sacar();
  }
  let antesC = 0;
  function cuadro(t) {
    if (!X || $('cava').classList.contains('oculto')) return; const dt = Math.min(.05, (t - antesC) / 1000 || 0), q = X.x, { W, A, E } = X; antesC = t; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.drawImage(X.fondo, 0, 0); const o = X.fin ? Math.max(0, 1 - (X.tf += dt) * 1.6) : 1; q.globalAlpha = o; q.drawImage(X.arena, 0, 0); q.drawImage(X.tierra, 0, 0); q.globalAlpha = 1; q.setTransform(E, 0, 0, E, 0, 0);
    X.granos = X.granos.filter(g => (g.t -= dt) > 0); for (const g of X.granos) { g.v += 420 * dt; g.x += g.u * dt; g.y += g.v * dt; q.fillStyle = g.c; q.globalAlpha = Math.min(1, g.t * 4); q.beginPath(); q.arc(g.x, g.y, g.r, 0, 7); q.fill(); } q.globalAlpha = 1;
    if (X.dedo && !X.fin) { q.strokeStyle = '#fff'; q.lineWidth = 2.5; q.setLineDash([5, 5]); q.beginPath(); q.arc(X.dedo.x, X.dedo.y, X.util === 'pala' ? PALA : PINCEL, 0, 7); q.stroke(); q.setLineDash([]); q.font = '34px sans-serif'; q.textAlign = 'left'; q.textBaseline = 'bottom'; q.fillText(X.util === 'pala' ? '⛏️' : '🖌️', X.dedo.x + 8, X.dedo.y - 8); }
    requestAnimationFrame(cuadro);
  }
  // ---------- Se sacó el hueso: ¿de quién es? ----------
  function sacar() {
    if (X.fin) return; X.fin = true; X.tf = 0; X.dedo = null; const { d, p, s } = X, g = datos(), nuevo = !tengo(d.id, p); decir('✨ ¡Lo sacaste!'); Sonido.fanfarria(); s.on = false; s.m.visible = false; s.t = VUELVE; const h = g.h[d.id] = Array.isArray(g.h[d.id]) ? g.h[d.id] : [0, 0, 0, 0]; h[p] = (h[p] || 0) + 1; g.n++; X.nuevo = nuevo;
    const plata = X.plata = Economia.cobra(J.guardado, 'fosiles', 11 + estrellasDe(X.mal) * 4 + (X.joya && X.joya.ya ? 4 : 0), 4); J.ganar(plata); Niveles.sumar('fosil', nuevo ? 16 : 8); X.regalo = premiar(d); verHuesos(); J.guardar(); const yo = X; setTimeout(() => { if (X === yo) preguntar(); }, 1100);
  }
  function premiar(d) {
    const g = datos(); let t = ''; if (van(d.id) === 4 && !g.listos.includes(d.id)) { g.listos.push(d.id); J.ganar(PREMIO_DINO[0]); J.guardado.diamantes = (J.guardado.diamantes || 0) + PREMIO_DINO[1]; t = `🎉 ¡Armaste el ${d.nombre}! +${PREMIO_DINO[0]} 🪙 +${PREMIO_DINO[1]} 💎. Ahora pasea por el valle`; poblar(); }
    if (!g.todo && DINOS.every(q => g.listos.includes(q.id))) { g.todo = 1; J.ganar(PREMIO_VALLE[0]); J.guardado.diamantes = (J.guardado.diamantes || 0) + PREMIO_VALLE[1]; J.guardado.ropa = J.guardado.ropa || []; if (!J.guardado.ropa.includes('cabeza:explorador')) J.guardado.ropa.push('cabeza:explorador'); t += ` · 🏆 ¡Museo completo! +${PREMIO_VALLE[0]} 🪙 +${PREMIO_VALLE[1]} 💎 y el Sombrero de explorador`; } pintarBolsa(); return t;
  }
  const sinXp = () => $('nv-asoma').classList.remove('ver'); // el globo de experiencia taparía el título
  const revuelve = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  function preguntar() {
    const { d, p } = X, c = $('ca-foto').getContext('2d'); c.clearRect(0, 0, 300, 190); c.drawImage(foto(d, [p], 420, 280), 8, 0, 285, 190); $('ca-titulo').textContent = '🤔 ¿De quién es este hueso?'; $('ca-pista').textContent = `🔎 ${d.pistas[p]}`; ver('ca-botones', false);
    $('ca-opciones').replaceChildren(...revuelve([d, ...revuelve(DINOS.filter(q => q !== d)).slice(0, 2)]).map(q => { const b = cosaF('button', 'ca-op'); b.append(Dinos.muestra(q.id, 160), cosaF('b', '', q.nombre)); b.dataset.id = q.id; b.onclick = () => responder(q, b); return b; })); ver('ca-fin', true); sinXp();
  }
  function responder(q, b) {
    if (!X || X.dicho) return; X.dicho = true; const { d, p } = X, bien = q === d, extra = bien ? 6 : 0; b.classList.add(bien ? 'bien' : 'casi'); for (const o of $('ca-opciones').children) if (o.dataset.id === d.id) o.classList.add('bien'); else o.classList.add('fuera'); if (extra) { J.ganar(extra); Sonido.fanfarria(); } else Sonido.tono(3);
    const parte = Dinos.parte(d, p); $('ca-titulo').textContent = `${bien ? '🎉 ¡Sí!' : '👏 ¡Casi!'} ${/^l[ao]s/.test(parte) ? 'Son' : 'Es'} ${parte} del ${d.nombre}`; $('ca-pista').textContent = `${X.regalo ? X.regalo + '. ' : X.nuevo ? `✨ ¡Hueso nuevo! Van ${van(d.id)} de 4. ` : '🏛️ Ya lo tenías: se lo prestas a otro museo. '}+${X.plata + extra} 🪙. ${d.dato}`; ver('ca-botones', true); J.guardar(); sinXp();
  }
  // Salir a la mitad: el montón se queda para volver
  function cerrarCava() { X = null; ver('cava', false); ver('ca-fin', false); J.botones(); }

  // ---------- El museo ----------
  let filaF = [];
  function museo(id) {
    J.soltar(); const n = total(), L = $('mu-lista'); $('mu-texto').textContent = n === DINOS.length * 4 ? '🏆 ¡Lo completaste! Todos pasean por el valle' : `Tienes ${n} de ${DINOS.length * 4} huesos. ${n ? 'Los que faltan se ven como sombras' : 'Busca los montones de tierra con bandera roja'}`; filaF = [];
    L.replaceChildren(...DINOS.map(d => { const c = cosaF('div', 'mu-ficha' + (van(d.id) === 4 ? ' llena' : '')), f = cosaF('canvas'), t = cosaF('div', 'mu-datos'), k = cosaF('div', 'mu-huesos'); f.width = 240; f.height = 160; c.dataset.id = d.id; k.append(...[0, 1, 2, 3].map(i => cosaF('span', tengo(d.id, i) ? 'si' : '', `${tengo(d.id, i) ? '✅' : '⬜'} ${Dinos.parte(d, i).replace(/^\S+ /, '')}`))); t.append(cosaF('b', '', d.nombre), k, cosaF('small', '', van(d.id) === 4 ? `${d.come}. ${d.dato}` : `${ZONAS_F[d.zona].ico} Búscalo en ${ZONAS_F[d.zona].nombre}`)); c.append(f, t); filaF.push([d, f]); return c; }));
    ver('museo', true); const q = id && [...L.children].find(e => e.dataset.id === id); L.scrollTop = 0; if (q) { q.classList.add('mira'); q.scrollIntoView({ block: 'center' }); filaF.sort((a, b) => (b[0].id === id) - (a[0].id === id)); } requestAnimationFrame(retratos);
  }
  function retratos() { const q = filaF.shift(); if (!q || $('museo').classList.contains('oculto')) return; q[1].getContext('2d').drawImage(foto(q[0], [0, 1, 2, 3].filter(k => tengo(q[0].id, k)), 240, 160, true), 0, 0); requestAnimationFrame(retratos); }

  function llegar() { setTimeout(() => aqui() && !vuelo && J.aviso(datos().n ? '🦕 ¡Bienvenido! Busca las banderas rojas' : '🦕 Sigue el camino. Las banderas rojas marcan dónde excavar'), 6500); }
  function pintar(x, q, E) {
    const disco = (a, b, R, c) => { x.fillStyle = c; x.beginPath(); x.arc(q(a), q(b), R * E, 0, 7); x.fill(); }; ZONAS_F.forEach((z, k) => { x.globalAlpha = .8; disco(z.x, z.z, z.R, ['#c9694a', '#f2cd78', '#6fae4e', '#b9cf9a'][k]); x.globalAlpha = 1; }); disco(ZONAS_F[3].x, ZONAS_F[3].z, CHARCO + 2, '#4fbfe0'); x.strokeStyle = '#f7e6bd'; x.lineWidth = 7 * E; x.lineCap = 'round'; for (const [a, b] of CAMINOS) { x.beginPath(); x.moveTo(q(a[0]), q(a[1])); x.lineTo(q(b[0]), q(b[1])); x.stroke(); }
    disco(MUSEO.x, MUSEO.z, 35, '#f3ead6'); disco(MUSEO.x, MUSEO.z, 16, '#d9b878'); x.fillStyle = '#ffd9e6'; x.fillRect(q(SALA.x - 12), q(SALA.z - 12), 24 * E, 24 * E); disco(VOLCAN.x, VOLCAN.z, 34, '#7a5148'); disco(VOLCAN.x, VOLCAN.z, 10, '#ff6a2a');
  }
  function monedas(pon, fila, anillo) { fila(0, 40, 0, 1, 18); anillo(MUSEO.x, MUSEO.z, 14, 14); for (const z of ZONAS_F) anillo(z.x, z.z, z.R * .62, 10); }
  function fin() { sitios = []; partes3 = {}; paseo = []; cuadros = []; cola = []; guia = null; soltarFotos(); }
  // El premio de completar el museo
  { const { FORMAS } = Ropa.piezas; ROPA.cabeza.cosas.push(['explorador', 'Sombrero de explorador', PREMIO, '🤠']); FORMAS.cabeza.explorador = () => [{ g: new THREE.CylinderGeometry(.6, .62, .05, 22), p: [0, 1.95, 0], c: 0xc9a366 }, { g: new THREE.SphereGeometry(.37, 18, 10, 0, 6.2832, 0, 1.6).scale(1, 1, 1.05), p: [0, 1.93, 0], c: 0xd9b678 }, { g: new THREE.CylinderGeometry(.385, .39, .1, 20), p: [0, 2, 0], c: 0x6b4226 }, bola(.07, 0, 2.02, .4, 0xffb52e)]; }

  return {
    ID, SITIOS, MUSEO, SALA, altura, libre, crear, paso, llegar, pintar, monedas, fin, aqui, museo, foto, cavar, sortea, premiar, repinta, datos, tengo, get sitios() { return sitios; }, get estado() { return X; }, get paseo() { return paseo; }, poblar, palada, barrer, medir, sacar,
    preparar(j) {
      J = j; if (aqui()) { verHuesos(); poblar(); } const L = $('ca-lienzo'); L.onpointerdown = e => { e.preventDefault(); try { L.setPointerCapture(e.pointerId); } catch (x) { /* ya se levantó */ } if (X && !X.dedo) { X.pid = e.pointerId; tocar(e, true); } }; L.onpointermove = e => { if (X && X.dedo && e.pointerId === X.pid) for (const q of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) { if (!X || X.fin) break; tocar(q, false); } }; L.onpointerup = L.onpointercancel = L.onlostpointercapture = e => { if (X && e.pointerId === X.pid) X.dedo = null; };
      for (const k of ['pala', 'pincel']) $('ca-' + k).onclick = () => { if (X && !X.fin) { Sonido.aro(); util(k); decir(k === 'pala' ? '⛏️ Toca o arrastra para quitar la tierra dura' : '🖌️ Pasa el dedo para limpiar la arena'); } };
      $('ca-salir').onclick = () => { Sonido.aro(); cerrarCava(); }; $('ca-listo').onclick = () => { Sonido.aro(); cerrarCava(); }; $('ca-museo').onclick = () => { const id = X && X.d.id; Sonido.aro(); cerrarCava(); museo(id); }; $('mu-cerrar').onclick = () => { Sonido.aro(); ver('museo', false); J.botones(); }; Paneles.alCerrar('cava', () => { X = null; ver('ca-fin', false); });
    }
  };
})();
