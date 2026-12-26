'use strict';
// 🎄 Aldea Navideña: el mapa de Navidad. Se llega por el aeropuerto, como a todos. Lo arma Mapas (mapas.js), que le presta sus ayudas.
// Hay un árbol gigante, la casa de Papá Noel, una montaña de nieve, un lago congelado, muñecos de nieve y diez bolas perdidas para adornar el árbol cada día.
// Aquí todos van a pie. Lo que se hace entre amigos (fogata, cena, tobogán, campanas, fotos, regalos…) está en aldea.js.
// Las canciones son villancicos muy antiguos, de los que son de todos. Se escriben como en musica.js.
const VILLANCICOS = [
  { nombre: 'Cascabel', ico: '🔔', bpm: 104, tono: 60, escala: 'mayor', estilo: 'patio', forma: 'iABAB',
    A: { acordes: [1, 1, 1, 4, 4, 5, 5, 1], mel: ['-2 . 3 . 2 . 1 .', '-2 . . . . . -2 -2', '-2 . 3 . 2 . 1 .', '-1 . . . . . - -', '-1 . 4 . 3 . 2 .', '0 . . . . . - -', '5 . 5 . 4 . 2 .', '3 . . . . . - -'] },
    B: { acordes: [1, 1, 1, 1, 4, 1, 2, 5, 1, 1, 1, 1, 4, 1, 5, 1], coro: true, mel: ['3 . 3 . 3 . . .', '3 . 3 . 3 . . .', '3 . 5 . 1 . . 2', '3 . . . . . - -', '4 . 4 . 4 . . 4', '4 . 3 . 3 . 3 3', '3 . 2 . 2 . 3 .', '2 . . . 5 . . .', '3 . 3 . 3 . . .', '3 . 3 . 3 . . .', '3 . 5 . 1 . . 2', '3 . . . . . - -', '4 . 4 . 4 . . 4', '4 . 3 . 3 . 3 3', '5 . 5 . 4 . 2 .', '1 . . . . . - -'] } },
  { nombre: 'Adornen el portal', ico: '🎄', bpm: 100, tono: 60, escala: 'mayor', estilo: 'pop', forma: 'iABAB',
    A: { acordes: [1, 1, 5, 1, 1, 1, 5, 1], coro: true, mel: ['5 . . 4 3 . 2 .', '1 . 2 . 3 . 1 .', '2 3 4 2 3 . . 2', '1 . 0 . 1 . . .', '5 . . 4 3 . 2 .', '1 . 2 . 3 . 1 .', '2 3 4 2 3 . . 2', '1 . 0 . 1 . - -'] },
    B: { acordes: [5, 1, 1, 5, 1, 1, 4, 1], mel: ['2 . . 3 4 . 2 .', '3 . . 4 5 . 2 .', '3 4 5 . 6 7 8 .', '7 . 6 . 5 . . .', '5 . . 4 3 . 2 .', '1 . 2 . 3 . 1 .', '6 6 6 6 5 . . 4', '3 . 2 . 1 . - -'] } }
];
const Navidad = (() => {
  const ID = 'm_navidad', X90 = Math.PI / 2, LUCES = [0xff4d5e, 0xffd23f, 0x3ddc84, 0x4aa8ff, 0xff7ad0], P = [0, 50], LAGO = [-112, 62, 36], MONTE = [88, -92, 84, 32], TREN = 70;
  // Las bolas de Navidad perdidas: [x, z, color]
  const BOLAS = [[-140, 128], [-112, 62], [-150, -20], [-96, -120], [-20, -160], [88, -92], [160, -150], [165, 20], [128, 120], [46, -30]];
  const CASAS = [[-46, 82, 2.2, 0xd9735b], [-58, 46, 1.5, 0xe8a765], [-44, 8, .75, 0x7fb4d6], [46, 82, -2.2, 0xb58ad0], [58, 46, -1.5, 0x7cc48d], [44, 8, -.75, 0xf0c060]];
  const suaveE = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), hoy = () => new Date().toLocaleDateString('sv');
  let J, sitios = [], adornos = [], perdidas = [], munecos = [], patinan = [], vagones = [], estrella = null, dormido = 0;
  const aqui = () => Ciudad.id === ID, musica = crearMusica(VILLANCICOS);
  const datos = () => { const m = J.guardado.mapas = J.guardado.mapas || {}, n = m.navidad = m.navidad || {}; if (n.dia !== hoy()) { n.dia = hoy(); n.bolas = []; } n.bolas = n.bolas || []; m.veces = m.veces || {}; return n; };

  // Montañas alrededor, un cerro para el tobogán y partes planas para la aldea, el aeropuerto y el lago
  function altura(x, z) {
    const lomas = (1 + Math.sin(x * .05 + Math.sin(z * .03))) * 1.5 + (1 + Math.sin(z * .06 + 1)) * 1.1; let k = 1; for (const [a, b, R] of [[P[0], P[1], 78], [0, 186, 46], [0, 130, 40], LAGO]) k = Math.min(k, suaveE((Math.hypot(x - a, z - b) - R) / 26));
    let h = .1 + lomas * k; const d = Math.hypot(x - MONTE[0], z - MONTE[1]); if (d < MONTE[2]) h = Math.max(h, d < 9 ? MONTE[3] : MONTE[3] * Math.pow(1 - suaveE((d - 9) / (MONTE[2] - 9)), 1.15));
    const o = Math.max(Math.abs(x), Math.abs(z)); if (o > 206) h += suaveE((o - 206) / 70) * (30 + 12 * Math.sin(x * .05) * Math.cos(z * .045)); const l = Math.hypot(x - LAGO[0], z - LAGO[1]); if (l < LAGO[2] + 4) h = Math.min(h, .04); return h;
  }
  const libre = (x, z, m = 0) => Math.hypot(x - P[0], z - P[1]) > 78 + m && !(Math.abs(x) < 46 && z > 100) && Math.hypot(x - LAGO[0], z - LAGO[1]) > LAGO[2] + 8 + m && !(Math.hypot(x - MONTE[0], z - MONTE[1]) < 22) && !BOLAS.some(q => Math.hypot(q[0] - x, q[1] - z) < 7) && Aldea.libre(x, z);

  function crear(H, A) {
    const { g, malla, cil, copias, rnd } = H, blanco = 0xffffff, brillo = new THREE.MeshBasicMaterial({ vertexColors: true }), piso = (x, z) => Ciudad.suelo(x, z), focos = []; Aldea.planear(altura, MONTE); sitios.length = 0; adornos = []; perdidas = []; munecos = []; patinan = []; vagones = []; dormido = 0;
    A.terreno(altura, (x, z, h) => { const d = Math.hypot(x - P[0], z - P[1]); if (Math.abs(x) < 7 && z > 60 && z < 166) return 0xcdb9a0; if (d > 23 && d < 29) return 0xcdb9a0; return h > 26 ? 0xffffff : h > 9 ? 0xe6f0fb : ((x * 7 + z * 3) % 6 > 3 ? 0xeef5fd : 0xe4eefa); }, 4, -9);
    // Lago congelado
    { const m = new THREE.Mesh(new THREE.CircleGeometry(LAGO[2], 48).rotateX(-X90), new THREE.MeshPhongMaterial({ color: 0x9fdcf5, shininess: 120, specular: 0xffffff, map: G.tex(256, 256, (x, w) => { x.fillStyle = '#dff4ff'; x.fillRect(0, 0, w, w); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 2; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(rnd() * w, rnd() * w, 14 + rnd() * 50, rnd() * 6, rnd() * 6 + 1.4); x.stroke(); } }) })); m.position.set(LAGO[0], .16, LAGO[1]); m.receiveShadow = true; g.add(m); const p = []; for (let k = 0; k < 40; k++) { const a = k * .157; p.push(bola(1 + (k * 7 % 5) * .18, Math.cos(a) * (LAGO[2] + .6), .1, Math.sin(a) * (LAGO[2] + .6), blanco, 1)); } malla(p, LAGO[0], 0, LAGO[1]); }
    H.poste('⛸️ LAGO PARA PATINAR', '#2f7bff', -72, 74, X90 - .25, 11, 4.6);
    // Patinadores que dan vueltas
    [[0xee4266, 22, .5], [0x2fbf71, 22, .5], [0xffd23f, 13, -.7], [0x9b5de5, 28, .35]].forEach(([c, R, v], i) => { const q = A.persona(LAGO[0], LAGO[1], c); Cuerpo.poner(q, [{ g: new THREE.SphereGeometry(.36, 14, 8, 0, 6.2832, 0, 1.6), p: [0, 1.86, 0], c }, bola(.11, 0, 2.26, 0, blanco)]); patinan.push({ g: q, R, v, f: i * 1.9 }); });

    // El árbol gigante
    const pisosA = [[11, 11, 6], [9, 9.5, 12], [7, 8, 17.4], [4.9, 6.6, 22], [2.9, 5, 26]], arb = [cil(1.3, 1.7, 4, 0, 2, 0, 0x7a4a2a, 14)]; for (const [R, h, y] of pisosA) { arb.push({ g: new THREE.ConeGeometry(R, h, 26), p: [0, y, 0], c: 0x1f7a45 }); for (let k = 0; k < 18; k++) { const a = k * .349; arb.push({ g: new THREE.ConeGeometry(R * .2, R * .24, 6), p: [Math.cos(a) * R * .93, y - h / 2, Math.sin(a) * R * .93], c: k % 3 ? 0x24894f : 0xf2f8ff, r: [Math.PI, 0, 0] }); } }
    malla(arb, P[0], 0, P[1]); Ciudad.arboles.push({ x: P[0], z: P[1], r: 6 }); const cad = [], punta = [];
    for (const [R, h, y] of pisosA) { const n = Math.round(R * 4.2); for (let k = 0; k < n; k++) { const a = k / n * 6.283, u = .2 + .1 * Math.sin(k / n * 6.283 * 6), r = R * (1 - u) + .12; cad.push(bola(.2, Math.cos(a) * r, y - h / 2 + h * u, Math.sin(a) * r, LUCES[k % 5], 1)); } } malla(cad, P[0], 0, P[1], 0, brillo).castShadow = false;
    { const s = new THREE.Shape(); for (let q = 0; q < 10; q++) { const R = q % 2 ? 1 : 2.3; s[q ? 'lineTo' : 'moveTo'](Math.sin(q * .628) * R, Math.cos(q * .628) * R); } const geo = new THREE.ExtrudeGeometry(s, { depth: .6, bevelEnabled: false }); geo.translate(0, 0, -.3); estrella = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x8a7a50 })); estrella.position.set(P[0], 30, P[1]); g.add(estrella); }
    BOLAS.forEach((q, i) => { const c = LUCES[i % 5], [R, h, y] = pisosA[i % 4], a = i * 2.4, u = .42, r = R * (1 - u) + .5, geo = new THREE.SphereGeometry(1.05, 18, 12); const m = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ color: c, emissive: c, emissiveIntensity: .45, shininess: 90 })); m.position.set(P[0] + Math.cos(a) * r, y - h / 2 + h * u, P[1] + Math.sin(a) * r); m.visible = false; g.add(m); adornos.push(m);
      const b = new THREE.Group(), e = new THREE.Mesh(geo, m.material); e.scale.setScalar(.95); b.add(e, new THREE.Mesh(juntar([cil(.25, .25, .3, 0, 1.1, 0, 0xffd23f, 10), { g: new THREE.TorusGeometry(.2, .05, 6, 12), p: [0, 1.4, 0], c: 0xffd23f }]), matMate)); b.position.set(q[0], piso(q[0], q[1]) + 1.7, q[1]); g.add(b); perdidas.push({ m: b, x: q[0], z: q[1], y: b.position.y, i }); });
    const reg = []; for (let k = 0; k < 16; k++) { const a = k * .393 + .1, d = 7.4 + (k % 3) * 1.1, s = .7 + (k * 5 % 4) * .22, c = LUCES[k % 5], x = Math.cos(a) * d, z = Math.sin(a) * d; reg.push(caja(s * 1.5, s * 1.2, s * 1.5, x, s * .6, z, c, [0, 0, 0], .06), caja(s * 1.54, s * 1.24, s * .28, x, s * .6, z, blanco, null, -1), caja(s * .28, s * 1.24, s * 1.54, x, s * .6, z, blanco, null, -1), bola(s * .22, x - s * .18, s * 1.3, z, blanco, 1), bola(s * .22, x + s * .18, s * 1.3, z, blanco, 1)); } malla(reg, P[0], 0, P[1]);
    A.local({ tipo: 'adorno', nombre: 'Árbol gigante', ico: '🎄', boton: 'ÁRBOL', x: P[0], z: P[1] + 12.5, r: 5, marca: 'social', usar: verArbol });
    // Cuántos días faltan
    H.poste(cuantoFalta(), '#c0263c', 0, 108, 0, 18, 6.4);

    // Cabañas con techo de nieve, luces y chimenea
    const casa = (x, z, a, c, s = 1) => {
      const y = piso(x, z), p = [caja(9, 5.4, 7.5, 0, 2.7, 0, c, null, .1), { ...perfil([[-3.75, 5.3], [3.75, 5.3], [0, 8.9]], 8.9, c, 0), p: [0, 0, 0] }, ...[-1, 1].map(q => caja(10.2, .7, 5.7, 0, 7.2, q * 2.15, blanco, [q * .765, 0, 0], .2)), caja(1.5, 3, 1.5, 2.6, 8.3, -1.4, 0xa3553f, null, .08), caja(1.8, .4, 1.8, 2.6, 9.9, -1.4, blanco, null, .1), caja(2, 3.4, .25, 0, 1.7, 3.8, 0x7a4326, null, .06), bola(.13, .65, 1.7, 4, 0xffd23f), { g: new THREE.TorusGeometry(.55, .17, 8, 18), p: [0, 2.6, 3.98], c: 0x2a9d56 }, bola(.16, 0, 2.05, 4.1, 0xee4266), ...[-1, 1].flatMap(q => [caja(1.9, 1.7, .16, q * 2.9, 2.7, 3.76, 0x6b3a22, null, -1), caja(2.3, .3, .5, q * 2.9, 1.75, 3.9, blanco, null, .1), cil(.22, .22, 2.5, q * 1.55, 1.25, 4.3, blanco, 10), cil(.235, .235, .4, q * 1.55, .6, 4.3, 0xee4266, 10), cil(.235, .235, .4, q * 1.55, 1.4, 4.3, 0xee4266, 10), cil(.235, .235, .4, q * 1.55, 2.2, 4.3, 0xee4266, 10), bola(.34, q * 1.55, 2.7, 4.3, 0xee4266, 2)])], luz = [];
      for (const q of [-1, 1]) luz.push(caja(1.6, 1.4, .18, q * 2.9, 2.7, 3.8, 0xffe08a, null, -1)); for (const q of [-2, 2]) luz.push(caja(1.7, 1.5, .14, q, 2.9, -3.78, 0xffe08a, null, -1)); for (const q of [-1, 1]) luz.push(caja(.14, 1.5, 1.9, q * 4.52, 2.9, 0, 0xffe08a, null, -1)); for (let k = 0; k <= 12; k++) for (const q of [-1, 1]) luz.push(bola(.17, -4.9 + k * .82, 5.15 + (k % 2) * .16, q * 4.3, LUCES[(k + (q > 0 ? 2 : 0)) % 5], 1)); for (let k = 1; k < 6; k++) for (const q of [-1, 1]) luz.push(bola(.17, 5.15, 5.2 + k * .62, q * (4.1 - k * .68), LUCES[k % 5], 1), bola(.17, -5.15, 5.2 + k * .62, q * (4.1 - k * .68), LUCES[k % 5], 1));
      malla(p, x, y, z, a).scale.setScalar(s); const m = malla(luz, x, y, z, a, brillo); m.scale.setScalar(s); m.castShadow = false; Ciudad.arboles.push({ x, z, r: 4.9 * s }); return y;
    };
    for (const [x, z, a, c] of CASAS) casa(x, z, a, c); casa(0, -14, 0, 0xc0392b, 1.7); H.rotulo('🎅 CASA DE PAPÁ NOEL', '#c0263c', 0, 8.2, -7.1, 0, 10);
    // Mamá Noel cuida la casa mientras Papá Noel vuela en su trineo (aldea.js), con sus ayudantes
    const R = 0xd7263d, noel = crearPersona({ camisa: R, pantalon: R, piel: 0xffd9b8, pelo: 0xffffff, largo: true, manga: true, zapato: 0x23242e, bota: true }); noel.position.set(6.4, piso(6.4, 2), 2); noel.rotation.y = -.1; g.add(noel); noel.scale.setScalar(1.35); noel.add(malla([caja(.82, .5, .66, 0, 1.0, .04, R, null, .2), caja(.86, .12, .7, 0, .93, .04, 0x23242e, null, .04), caja(.18, .16, .06, 0, .93, .41, 0xffd23f), { g: new THREE.ConeGeometry(.62, .7, 18, 1, true), p: [0, .62, 0], c: R }, { g: new THREE.TorusGeometry(.6, .07, 6, 20).rotateX(X90), p: [0, .3, 0], c: 0xffffff }, ...gorro()])); Ciudad.arboles.push({ x: 6.4, z: 2, r: .8 });
    for (const [x, z, a, c] of [[-6, 2, .4, 0x2a9d56], [11, 78, -2.6, 0x2a9d56], [-13, 26, .5, 0xee4266]]) { const d = A.persona(x, z, c, a); d.scale.setScalar(.72); d.add(malla([{ g: new THREE.ConeGeometry(.34, .75, 12), p: [0, 2.25, 0], c }, bola(.1, 0, 2.64, 0, 0xffd23f), ...[-1, 1].map(s => ({ g: new THREE.ConeGeometry(.08, .28, 6), r: [0, 0, -s * 1.3], p: [s * .4, 1.74, 0], c: 0xffd9b8 }))])); }
    A.local({ tipo: 'noel', nombre: 'Mamá Noel', ico: '🤶', boton: 'SALUDAR', x: 5.4, z: 5.6, r: 4.5, pie: true, marca: 'social', usar: saludar });

    // Muñecos de nieve para armar
    H.poste('⛄ MUÑECOS DE NIEVE', '#3a86ff', 104, 74, -X90 + .3, 13, 4.6); [[98, 60], [110, 52], [104, 88], [120, 66], [118, 84]].forEach(([x, z], i) => { const c = { x, z, y: piso(x, z), n: 0, g: new THREE.Group() }; c.g.position.set(x, c.y, z); g.add(c.g); munecos.push(c); malla([cil(2.1, 2.4, .3, 0, .1, 0, 0xffffff, 20)], x, c.y, z); A.local({ tipo: 'muneco', nombre: 'Muñecos de nieve', ico: '⛄', get boton() { return c.n >= 5 ? 'OTRO' : 'ARMAR'; }, x, z: z + 2.4, r: 3.2, pie: true, marca: i ? null : 'social', usar: () => armar(c) }); });

    // Tren de juguete alrededor de la aldea. Es de adorno: no golpea a nadie
    { const rieles = []; for (let k = 0; k < 110; k++) { const a = k / 110 * 6.283; rieles.push(caja(3, .12, .5, Math.cos(a) * TREN, .14, Math.sin(a) * TREN, 0x7a4a2a, [0, -a, 0], -1)); } const m = malla([...rieles, ...[-1, 1].map(s => ({ g: new THREE.TorusGeometry(TREN + s, .09, 5, 110).rotateX(X90), p: [0, .24, 0], c: 0x9aa3b5 }))], P[0], 0, P[1]); m.castShadow = false; }
    const ruedas = l => [-1, 1].flatMap(s => l.map(z => cil(.45, .45, .2, s * 1.05, .5, z, 0x2b2e3a, 14, [0, 0, X90])));
    vagones.push(malla([caja(2, .4, 5, 0, .8, 0, 0x2b2e3a, null, .08), cil(.95, .95, 3, 0, 1.9, .8, 0xd7263d, 18, [X90, 0, 0]), caja(2.1, 2.3, 1.7, 0, 2.1, -1.5, 0x2a9d56, null, .1), caja(2.5, .3, 2.1, 0, 3.4, -1.5, blanco, null, .12), cil(.4, .26, 1.1, 0, 3.1, 1.7, 0xffd23f, 12), bola(.3, 0, 1.9, 2.4, 0xfff3a0, 2), ...ruedas([-1.6, 0, 1.6])])); [0x3a86ff, 0xffc21a, 0x9b5de5].forEach((c, i) => vagones.push(malla([caja(2, 1.1, 3.4, 0, 1.2, 0, c, null, .1), caja(2.2, .18, 3.6, 0, 1.8, 0, blanco, null, .05), ...ruedas([-1, 1]), ...[0, 1, 2, 3].map(k => caja(.8, .8, .8, (k % 2 - .5) * .95, 2.2, (k > 1 ? .7 : -.7), LUCES[(k + i) % 5], [0, k * .4, 0], .06))])));

    // Bastones de dulce en el camino, faroles con bombillos y pinos nevados
    const bas = []; for (let z = 104; z <= 160; z += 14) for (const s of [-1, 1]) { bas.push({ x: s * 10, z, y: piso(s * 10, z), r: s > 0 ? Math.PI : 0 }); Ciudad.arboles.push({ x: s * 10, z, r: .4 }); } const dulce = [{ g: new THREE.TorusGeometry(.8, .24, 8, 14, Math.PI), p: [.8, 4, 0], c: 0xee4266 }]; for (let k = 0; k < 8; k++) dulce.push(cil(.24, .24, .5, 0, .25 + k * .5, 0, k % 2 ? 0xee4266 : blanco, 10)); copias(juntar(dulce), matMate, bas);
    const guir = [], palos = []; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + .22, b = (k + 1) / 14 * 6.283 + .22, R2 = 33, x = Math.cos(a) * R2, z = Math.sin(a) * R2; if (k !== 3) { palos.push(cil(.13, .17, 6, x, 3, z, 0x3b4157, 8), bola(.3, x, 6.1, z, blanco, 1)); Ciudad.arboles.push({ x: P[0] + x, z: P[1] + z, r: .35 }); } /* el camino queda libre */ for (let i = 1; i < 8; i++) { const u = i / 8, c = Math.cos(a) * (1 - u) + Math.cos(b) * u, s = Math.sin(a) * (1 - u) + Math.sin(b) * u; guir.push(bola(.21, c * R2, 6 - Math.sin(u * Math.PI) * 1.2, s * R2, LUCES[(i + k) % 5], 1)); } } malla(palos, P[0], 0, P[1]); malla(guir, P[0], 0, P[1], 0, brillo).castShadow = false;
    const pinos = []; for (let k = 0; k < 1500 && pinos.length < 190; k++) { const x = (rnd() - .5) * 460, z = (rnd() - .5) * 460, s = .8 + rnd() * .9; if (!libre(x, z) || Math.hypot(x - 110, z - 70) < 28 || Math.hypot(x + 72, z - 74) < 9 || pinos.some(q => Math.hypot(q.x - x, q.z - z) < 6)) continue; pinos.push({ x, z, y: piso(x, z) - .2, s, r: rnd() * 6 }); Ciudad.arboles.push({ x, z, r: .8 * s }); }
    copias(juntar([cil(.35, .45, 1.6, 0, .8, 0, 0x7a4a2a, 8), ...[[2.5, 3, 2.7], [2, 2.6, 4.3], [1.4, 2.2, 5.8]].flatMap(([a, h, y]) => [{ g: new THREE.ConeGeometry(a, h, 9), p: [0, y, 0], c: 0x2c7d50 }, { g: new THREE.ConeGeometry(a * .72, h * .72, 9), p: [0, y + h * .17, 0], c: 0xf6fbff }])]), matMate, pinos);

    A.kiosco(-19, 74, 2.4, 'Dulces de Navidad', '🍪', 'navidad', 0xd7263d);
    A.cofre('monte', MONTE[0] - 5, MONTE[1] - 5, 25, 'Regalo de la montaña'); A.cofre('lago', LAGO[0] - 30, LAGO[1] + 40, 15, 'Regalo del lago'); A.cofre('bosque', -176, -170, 20, 'Regalo del bosque'); A.cofre('taller', -14, -26, 15, 'Regalo de Papá Noel'); A.cofre('este', 180, 90, 15, 'Regalo escondido');
    Aldea.crear(H, A, api); if (J) colgar();
  }
  const barba = () => [caja(.52, .26, .14, 0, 1.56, .25, 0xffffff, null, .06), { g: new THREE.ConeGeometry(.25, .5, 12), r: [Math.PI, 0, 0], p: [0, 1.32, .26], c: 0xffffff }, bola(.09, .09, 1.65, .31, 0xffffff, 2), bola(.09, -.09, 1.65, .31, 0xffffff, 2)];
  const gorro = () => [{ g: new THREE.CylinderGeometry(.36, .36, .16, 18), p: [0, 1.99, 0], c: 0xffffff }, { g: new THREE.ConeGeometry(.33, .7, 16), r: [0, 0, -.22], p: [.05, 2.36, 0], c: 0xd7263d }, bola(.12, .17, 2.68, 0, 0xffffff, 2)];
  // Del 26 de diciembre al 6 de enero siguen las fiestas; después empieza otra vez la cuenta
  function diasFaltan(f = new Date()) { const y = f.getFullYear(), d = new Date(y, f.getMonth(), f.getDate()); if (f.getMonth() === 11 && f.getDate() === 25) return 0; if ((f.getMonth() === 11 && f.getDate() > 25) || (f.getMonth() === 0 && f.getDate() < 7)) return -1; return Math.round((new Date(y, 11, 25) - d) / 864e5); }
  function cuantoFalta(f) { const n = diasFaltan(f); return n === 0 ? '🎄 ¡FELIZ NAVIDAD! 🎄' : n < 0 ? '✨ ¡FELICES FIESTAS! ✨' : n === 1 ? '🎄 ¡MAÑANA ES NAVIDAD!' : `🎄 FALTAN ${n} DÍAS PARA NAVIDAD`; }

  // ---------- Qué se puede hacer ----------
  function colgar() { const l = datos().bolas; adornos.forEach((m, i) => { m.visible = l.includes(i); }); perdidas.forEach(q => { q.m.visible = !l.includes(q.i); }); if (estrella) estrella.material.color.set(l.length >= BOLAS.length ? 0xffe14a : 0x8a7a50); }
  function verArbol() { const n = datos().bolas.length; Sonido.aro(); J.aviso(n >= BOLAS.length ? '🌟 ¡El árbol está completo! Mañana habrá más bolas' : `🎄 ${n} de ${BOLAS.length} bolas. Búscalas por la aldea y el árbol se adorna`); }
  function encontrar(q) {
    const n = datos(); n.bolas.push(q.i); colgar(); J.ganar(4); Sonido.tono(3 + n.bolas.length); J.estallido(q.x, q.y, q.z, [LUCES[q.i % 5], 0xffffff], 22, 6);
    if (n.bolas.length >= BOLAS.length) { const g = Retos.gemas('acrobacias', 2); J.ganar(60); Sonido.fanfarria(); J.estallido(P[0], 30, P[1], J.FIESTA, 40); J.aviso(`🌟 ¡Adornaste todo el árbol! +60 🪙 +${g} 💎`); } else J.aviso(`🎄 ¡Una bola para el árbol! ${n.bolas.length} de ${BOLAS.length} · +4 🪙`); J.guardar();
  }
  function saludar() {
    const n = datos(), f = new Date(), g = J.guardado, fiesta = f.getMonth() === 11 && f.getDate() >= 24, y = f.getFullYear(); Sonido.fanfarria(); J.estallido(6.4, 4, 2, J.FIESTA, 26);
    if (!n.gorro) { n.gorro = 1; if (!g.ropa.includes('cabeza:noel')) g.ropa.push('cabeza:noel'); g.look.cabeza = 'noel'; J.vestir(); J.aviso('🤶 ¡Hola! Te regalo un gorro como el mío'); }
    else if (fiesta && n.ano !== y) { n.ano = y; g.diamantes = (g.diamantes || 0) + 5; J.ganar(200); J.aviso('🎁 ¡Feliz Navidad! Papá Noel te dejó 200 🪙 y 5 💎'); }
    else if (n.saludo !== hoy()) { n.saludo = hoy(); J.ganar(25); J.aviso('🤶 ¡Qué bueno verte! Toma 25 🪙'); }
    else J.aviso(uno(['🤶 ¿Ya adornaste el árbol?', '🤶 ¡Sube en la telesilla y baja por el tobogán!', '🤶 Ayudar a otros es el mejor regalo', '🤶 ¡Mira al cielo! Papá Noel anda volando', '🤶 Papá Noel deja caer regalos cerca del árbol', '🤶 Siéntate en la fogata: hay cuentos'])); J.guardar();
  }
  // Cada toque pone una parte y el quinto lo termina. Los amigos que estén en la aldea lo ven crecer y también pueden poner partes
  function armar(c) { const n = c.n >= 5 ? 0 : c.n + 1, t = Math.floor(Math.random() * 5); if (n) c.mias = (c.mias || 0) + 1; Red.enviar({ t: 'mapa', q: 'muneco', i: munecos.indexOf(c), n, c: t }); parte(munecos.indexOf(c), n, t, true); }
  function parte(i, n, color, mia) {
    const c = munecos[i], B = 0xffffff, t = LUCES[color] || LUCES[0]; if (!c || !Number.isInteger(n) || n < 0 || n > 5) return; if (!n) { c.n = 0; c.mias = 0; c.g.clear(); return mia && Sonido.puerta(); } while (c.n < n - 1) poner(c, c.n + 1, t, B); poner(c, n, t, B); // si se perdió un mensaje, se completa
    J.estallido(c.x, c.y + n, c.z, [0xffffff, 0xbfe6ff], 12, 3); const cerca = Math.hypot(jugador.x - c.x, jugador.z - c.z) < 30; if (mia || cerca) Sonido.tono(n * 2); if (n < 5) return mia && J.aviso(['', '⛄ ¡Buena bola! Falta el cuerpo', '⛄ Ahora la cabeza', '🥕 ¡Ya te mira! Falta la bufanda', '🧣 ¡Qué elegante! Falta el sombrero'][n]);
    J.estallido(c.x, c.y + 6, c.z, J.FIESTA, 24); const puso = c.mias; c.mias = 0; if (!puso) return; const juntos = puso < 5;
    datos(); const V = J.guardado.mapas.veces, v = V.muneco && V.muneco[0] === hoy() ? V.muneco[1] : 0, plata = ([10, 8, 6, 4][v] || 2) + (juntos ? 4 : 0); V.muneco = [hoy(), v + 1]; J.ganar(plata); Sonido.fanfarria(); J.aviso(`⛄ ¡Qué muñeco tan bonito${juntos ? ', y entre amigos' : ''}! +${plata} 🪙`); J.guardar();
  }
  function poner(c, n, t, B) {
    c.n = n;
    const p = n === 1 ? [bola(1.5, 0, 1.3, 0, B, 3)] : n === 2 ? [bola(1.1, 0, 3.2, 0, B, 3), ...[0, 1, 2].map(k => bola(.13, 0, 2.7 + k * .42, 1.02 + (k === 1 ? .08 : 0), 0x2b2e3a, 1))] : n === 3 ? [bola(.8, 0, 4.7, 0, B, 3), ...[-1, 1].map(s => bola(.11, s * .28, 4.9, .7, 0x2b2e3a, 1)), { g: new THREE.ConeGeometry(.15, .9, 10), r: [X90, 0, 0], p: [0, 4.66, 1.15], c: 0xff8c2a }, ...[-2, -1, 0, 1, 2].map(k => bola(.06, k * .14, 4.38 + Math.abs(k) * .06, .74, 0x2b2e3a, 1))] : n === 4 ? [{ g: new THREE.TorusGeometry(.72, .2, 8, 20).rotateX(X90), p: [0, 4.05, 0], c: t }, caja(.35, 1.3, .16, .4, 3.4, 1, t, [-.1, 0, 0], .06), ...[-1, 1].map(s => ({ g: new THREE.CylinderGeometry(.06, .09, 1.9, 6), r: [0, 0, -s * 1.05], p: [s * 1.7, 3.8, 0], c: 0x7a4a2a }))] : [{ g: new THREE.CylinderGeometry(1, 1, .12, 20), p: [0, 5.35, 0], c: 0x23242e }, { g: new THREE.CylinderGeometry(.6, .6, 1, 20), p: [0, 5.9, 0], c: 0x23242e }, { g: new THREE.CylinderGeometry(.63, .63, .2, 20), p: [0, 5.55, 0], c: t }];
    const m = new THREE.Mesh(juntar(p), matMate); m.castShadow = true; c.g.add(m);
  }

  function paso(dt, t) {
    Aldea.paso(dt, t); const o = vehiculo() || jugador; if (estrella) { estrella.rotation.y = t * .8; }
    for (const q of perdidas) { if (!q.m.visible) continue; q.m.position.y = q.y + Math.sin(t * 2 + q.i) * .25; q.m.rotation.y = t + q.i; if (Math.hypot(q.x - o.x, q.z - o.z) < 3.2 && Math.abs(q.y - o.y - 1) < 4) encontrar(q); }
    for (const q of patinan) { const a = t * q.v + q.f; q.g.position.set(LAGO[0] + Math.cos(a) * q.R, .16, LAGO[1] + Math.sin(a) * q.R); q.g.rotation.set(0, q.v > 0 ? -a : Math.PI - a, Math.sin(t * 2 + q.f) * .08); const u = q.g.userData, k = Math.sin(t * 3.4 + q.f) * .5; u.pi.rotation.x = k; u.pd.rotation.x = -k; u.bi.rotation.z = .9; u.bd.rotation.z = -.9; }
    vagones.forEach((m, i) => { const a = t * .14 - i * .066; m.position.set(P[0] + Math.cos(a) * TREN, .1, P[1] + Math.sin(a) * TREN); m.rotation.y = -a; });
    if ((dormido -= dt) <= 0) { dormido = .25; const d = Math.hypot(o.x - P[0], o.z - P[1]), radio = J.carro && Radio.mia(); musica.volumen(J.jugando && !radio && !Tienda.abierta() ? lim(1 - (d - 30) / 90, 0, 1) * .55 : 0); }
  }
  const callar = () => { if (musica.sonando) musica.volumen(0); };
  function pintar(x, q, E) { const aro = (a, b, R, c) => { x.fillStyle = c; x.beginPath(); x.arc(q(a), q(b), R * E, 0, 7); x.fill(); }; aro(...LAGO, '#8fd6f2'); x.strokeStyle = '#a06c40'; x.lineWidth = 2; x.beginPath(); x.arc(q(P[0]), q(P[1]), TREN * E, 0, 7); x.stroke(); x.fillStyle = '#cdb9a0'; x.fillRect(q(-6), q(60), 12 * E, 106 * E); for (const [a, b, , c] of [...CASAS, [0, -14, 0, 0xc0392b]]) { x.fillStyle = css(c); x.fillRect(q(a - 6), q(b - 6), 12 * E, 12 * E); } aro(P[0], P[1], 11, '#1f7a45'); aro(P[0], P[1], 4, '#ffd23f'); }
  const marcas = () => [{ tipo: 'truco', ico: '🏔️', nombre: 'Montaña de nieve', x: MONTE[0], z: MONTE[1] + 50 }, { tipo: 'sitio', ico: '⛸️', nombre: 'Lago para patinar', x: LAGO[0] + 30, z: LAGO[1] }, ...sitios];
  function monedas(pon, fila, aro) { aro(P[0], P[1], 26, 14); aro(LAGO[0], LAGO[1], 17, 12); fila(0, 110, 0, 1, 12); for (let k = 0; k < 10; k++) pon(MONTE[0] - k * 5.6 - 8, MONTE[1] + k * 4.4 + 6); for (let k = 0; k < 10; k++) pon(MONTE[0] + 2, MONTE[1] + 14 + k * 6); aro(110, 70, 15, 8); aro(-150, -90, 10, 6); aro(150, -20, 10, 6); }
  const api = { ID, BOLAS, P, LAGO, MONTE, altura, sitios, datos, barba, parte, crear, paso, pintar, marcas, monedas, callar, aqui, diasFaltan, cuantoFalta, gorro, musica, colgar, preparar(j) { J = j; } }; return api;
})();
