'use strict';
// 🏛️ Los edificios que se exploran por dentro: el motor de los interiores. Cada uno es un mapa aparte (id «m_e_» + su nombre), así la ciudad no carga nada de adentro.
// Son lugares públicos: quien entra ve ahí a sus amigos. En cada salón hay una gran pieza, cosas para tocar, libros, dos personas que ayudan, seis luciérnagas, un balcón y un misterio:
//   tres pistas → la clave del candado → el cuarto secreto → la reliquia → una luz en la Esfera del Saber de la plaza (barrio.js).
// Los textos están en salas.js y las figuras en salas3d.js. Se guarda en guardado.sabios = { id: { l: libros leídos, p: pistas, c: luciérnagas, m: 0, 1 (puerta abierta) o 2 (reliquia) } }.
const Edificios = (() => {
  const PRE = 'm_e_', GR = Math.PI / 180, X90 = Math.PI / 2, ALTO = 10, SUBE = 3.2, ANCHO_B = 6, LUCES = 6, LUGAR = ['de primero', 'en la mitad', 'de último'];
  const SITIOS_L = [[50, 9], [-48, 10], [96, 9], [-138, 9], [88, 0], [-105, 0]], NOTAS = [[180, 7], [150, 0], [-34, 16]], LIBROS_S = [[-90, 14], [152, 12], [-150, 0]], PERSONAS = [[24, 15], [-152, 12]]; // [ángulo desde la entrada, distancia al centro]; con 0 queda en el balcón
  const PUERTAS_E = {}; let J = null, E = null, auto = null, entrando = false, mostroCielo = 0;
  const de = id => String(id || '').startsWith(PRE) ? id.slice(PRE.length) : '', aqui = () => !!Ciudad.circuito && !!Ciudad.circuito.sala, cual = () => aqui() ? Ciudad.circuito.sala : '';
  const TODOS = Object.keys(SALAS), numeros = (l, n) => Array.isArray(l) ? [...new Set(l.filter(v => Number.isInteger(v) && v >= 0 && v < n))] : [];
  function datos(id) { const g = J.guardado; if (!g.sabios || typeof g.sabios !== 'object' || Array.isArray(g.sabios)) g.sabios = {}; const d = g.sabios[id] && typeof g.sabios[id] === 'object' ? g.sabios[id] : g.sabios[id] = {}; d.l = numeros(d.l, 3); d.p = numeros(d.p, 3); d.c = numeros(d.c, LUCES); d.m = [0, 1, 2].includes(d.m) ? d.m : 0; return d; }
  const resuelto = id => !!J && datos(id).m === 2, cuantos = () => TODOS.filter(resuelto).length;
  // Lo que dice cada pista, y si una clave la cumple. revisar.js usa `cumple` para saber que hay una sola respuesta
  const dice = ([t, a, b, c]) => t === 'son' ? `En la clave están ${a}, ${b} y ${c}.` : t === 'en' ? `${a} va ${LUGAR[b]}.` : t === 'no' ? `${a} no va ${LUGAR[b]}.` : t === 'tras' ? `${b} va justo después de ${a}.` : `${a} va antes que ${b}.`;
  const cumple = (clave, [t, a, b, c]) => { const i = q => clave.indexOf(q); return t === 'son' ? [a, b, c].every(q => i(q) >= 0) : t === 'en' ? i(a) === b : t === 'no' ? i(a) >= 0 && i(a) !== b : t === 'tras' ? i(a) >= 0 && i(b) === i(a) + 1 : i(a) >= 0 && i(b) > i(a); };
  const claves = id => { const { s, p } = SALAS[id].clave, l = []; for (const a of s) for (const b of s) for (const c of s) if (a !== b && b !== c && a !== c && p.every(q => cumple([a, b, c], q))) l.push([a, b, c]); return l; };

  // ---------- El mapa de cada uno (lo usa mapas.js) ----------
  const mapaDe = (id, mapa, tema) => { const S = SALAS[id]; return mapa({ id: PRE + id, sala: id, nombre: S.nombre, ico: S.ico, que: S.que, pasaje: 0, oculta: true, sinAvion: true, aPie: true, aero: [0, S.R - 5], inicio: { x: 0, z: S.R - 5, a: Math.PI }, borde: 60, tema: tema({ noche: !!S.noche, cielo: S.cielo, niebla: S.cielo[0], sol: [0xfff2dc, S.noche ? .75 : 1.05], ambiente: [0xffffff, S.noche ? 0x8f8fd0 : 0xd8c8b8, S.noche ? .95 : .85], paracaidas: 30 }), crear: H => crear(H, id) }); };
  // Altura del balcón: sube pegado a la pared por los dos lados hasta el fondo
  const alto = f => { const a = Math.abs(f) / GR; return a < 38 ? 0 : a < 122 ? SUBE * (a - 38) / 84 : SUBE; };
  const punto = (R, a, r) => { const q = r || R - ANCHO_B / 2; return [Math.sin(a * GR) * q, Math.cos(a * GR) * q]; };

  function crear(H, id) {
    const S = SALAS[id], F = SALAS_3D[id], { R, lados: N, tono: C } = S, { g, cil } = H, d = datos(id), Ri = R - ANCHO_B, RX = R / Math.cos(Math.PI / N), W = 2 * R * Math.tan(Math.PI / N), { caj, red, dona, esf, veces, dos } = Barrio.FIG;
    E = { id, R, N, abierta: d.m > 0 ? 1 : 0, muros: [], mueve: [], cosas: [], luces: [], notas: [], secreto: [], tocar: new Map(), cielo: null, dibujos: [] };
    const luz = () => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), grupo = (x, y, z, a = 0) => { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = a; g.add(q); return q; };
    const malla = (p, padre = g, mat = matMate, sombra = true) => { const m = new THREE.Mesh(juntar(p), mat); m.castShadow = sombra; m.receiveShadow = true; padre.add(m); return m; }, letra = (t, n, x, y, z, padre = g) => { const c = cartel(t, n); c.position.set(x, y, z); padre.add(c); return c; };
    const local = o => Mapas.local({ tipo: 'reto', pie: true, r: 2.6, ...o });
    Ciudad.relieves.push({ x0: -RX - 1, x1: RX + 1, z0: -R - 15, z1: RX + 1, h: (x, z) => { if (z < -R + 1 && Math.abs(x) < 7) return SUBE; const r = Math.hypot(x, z); return r < Ri ? 0 : alto(Math.atan2(x, z)); } });

    // Piso con un dibujo redondo, y lo de afuera
    const hex = c => '#' + c.toString(16).padStart(6, '0'), mezcla2 = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex(), claro = mezcla2(C.piso, 0xffffff, .3), oscuro = mezcla2(C.piso, C.muro, .45);
    const piso = G.tex(1024, 1024, (x, w) => { const c = w / 2, aro = (r, k) => { x.fillStyle = hex(k); x.beginPath(); x.arc(c, c, c * r, 0, 7); x.fill(); }; aro(1, C.piso); for (let k = 0; k < N * 2; k += 2) { x.fillStyle = hex(claro); x.beginPath(); x.moveTo(c, c); x.arc(c, c, c * .97, (k - .5) * Math.PI / N, (k + .5) * Math.PI / N); x.fill(); } aro(.74, C.borde); aro(.725, C.piso); for (let k = 0; k < 24; k++) { x.fillStyle = hex(k % 2 ? oscuro : claro); x.beginPath(); x.moveTo(c, c); x.arc(c, c, c * .72, k * Math.PI / 12, (k + 1) * Math.PI / 12); x.fill(); } aro(.42, C.borde); aro(.4, claro); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, L = k % 2 ? .3 : .39; x.fillStyle = hex(k % 2 ? oscuro : C.borde); x.beginPath(); x.moveTo(c + Math.cos(a + .16) * c * .16, c + Math.sin(a + .16) * c * .16); x.lineTo(c + Math.cos(a) * c * L, c + Math.sin(a) * c * L); x.lineTo(c + Math.cos(a - .16) * c * .16, c + Math.sin(a - .16) * c * .16); x.fill(); } });
    const suelo = new THREE.Mesh(new THREE.CircleGeometry(RX + .3, 48).rotateX(-X90), new THREE.MeshLambertMaterial({ map: piso })); suelo.receiveShadow = true; g.add(suelo); const fuera = new THREE.Mesh(new THREE.CircleGeometry(160, 40).rotateX(-X90), new THREE.MeshLambertMaterial({ color: C.afuera })); fuera.position.y = -.06; g.add(fuera);

    // Paredes: una por lado. La que tapa la cámara se baja (paso)
    const dibujos = [...Array(Math.min(8, N))].map((_, k) => new THREE.MeshLambertMaterial({ map: G.tex(384, 384, (x, w, h) => F.muro(x, w, h, k)), side: THREE.DoubleSide }));
    const tela = (w, h, x, y) => { const q = new THREE.PlaneGeometry(w, h), n = Math.max(1, Math.round(W / 9)), U = q.attributes.uv, P = q.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, ((P.getX(i) + x) / W + .5) * n, (P.getY(i) + y) / ALTO); return q.translate(x, y, 0); };
    for (let k = 0; k < N; k++) {
      const a = k * 2 * Math.PI / N, m = grupo(Math.sin(a) * R, 0, Math.cos(a) * R, a + Math.PI), fondo = k === N / 2, l = fondo ? [[W / 2 - 2, ALTO, -W / 4 - 1, ALTO / 2], [W / 2 - 2, ALTO, W / 4 + 1, ALTO / 2], [4, ALTO - SUBE - 4.6, 0, (ALTO + SUBE + 4.6) / 2]] : [[W, ALTO, 0, ALTO / 2]];
      for (const q of l) { const t = new THREE.Mesh(tela(...q), dibujos[k % dibujos.length]); t.receiveShadow = true; m.add(t); }
      malla([caj(W + .3, .5, .5, 0, ALTO + .1, 0, C.borde), caj(W + .2, .4, .3, 0, .2, .05, C.borde), caj(.5, ALTO, .5, W / 2, ALTO / 2, 0, C.borde)], m, matMate, false);
      if (!k) { malla([red(6.6, 6.4, .5, 0, 3.2, .1, C.borde), caj(.16, 5, .2, 0, 2.7, .5, C.borde)], m, matMate, false); malla([caj(5.2, 5.2, .2, 0, 2.7, .4, C.luz)], m, luz(), false); }
      E.muros.push({ m, x: Math.sin(a), z: Math.cos(a), k: 1 });
    }
    H.rotulo('🚪 SALIDA', '#22304f', 0, 7.2, R - .4, Math.PI, 5);

    local({ nombre: 'Salir a la ciudad', ico: '🚪', boton: 'SALIR', x: 0, z: R - 1.5, r: 2.8, marca: 'sitio', usar: () => salir() });

    // El balcón que sube pegado a la pared
    { const P = [], K = [], c1 = new THREE.Color(claro), c2 = new THREE.Color(mezcla2(C.muro, 0x000000, .22)), c3 = new THREE.Color(C.borde), tri = (c, ...v) => { for (const q of v) { P.push(...q); K.push(c.r, c.g, c.b); } }, paso5 = 4; for (let a = 38; a < 322; a += paso5) { const f = a * GR, f2 = Math.min(322, a + paso5) * GR, h = alto(f > Math.PI ? 2 * Math.PI - f : f), h2 = alto(f2 > Math.PI ? 2 * Math.PI - f2 : f2), en = (r, q, y) => [Math.sin(q) * r, y, Math.cos(q) * r]; tri(c1, en(Ri, f, h), en(RX, f, h), en(RX, f2, h2), en(Ri, f, h), en(RX, f2, h2), en(Ri, f2, h2)); tri(c2, en(Ri, f, 0), en(Ri, f, h), en(Ri, f2, h2), en(Ri, f, 0), en(Ri, f2, h2), en(Ri, f2, 0)); tri(c3, en(Ri + .3, f, h + .02), en(Ri, f, h + .02), en(Ri, f2, h2 + .02), en(Ri + .3, f, h + .02), en(Ri, f2, h2 + .02), en(Ri + .3, f2, h2 + .02)); }
      const G3 = new THREE.BufferGeometry(); G3.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G3.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); G3.computeVertexNormals(); const m = new THREE.Mesh(G3, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.receiveShadow = true; g.add(m);
      const b = []; for (let a = 62; a <= 298; a += 7.6) { const f = a > 180 ? a - 360 : a, y = alto(f * GR), [x, z] = punto(R, a, Ri + .12); b.push(cil(.07, .07, 1, x, y + .5, z, C.borde, 6), esf(.14, x, y + 1.05, z, C.borde)); } malla(b); }

    // Lámpara y lo que flota
    malla([dona(9, .16, 0, 9.6, 0, C.luz, [X90, 0, 0], 48), ...veces(12, k => [esf(.34, Math.sin(k * .5236) * 9, 9.3, Math.cos(k * .5236) * 9, C.luz)])], g, luz(), false);
    const mover = (l, padre, cosa) => { for (const [p, q, f, brilla] of l) { const m = malla(p, padre, brilla ? luz() : matMate, !brilla); m.position.set(...q); E.mueve.push({ m, f, cosa }); } };
    mover(F.aire, g, { on: 0 });

    // La gran pieza y las cosas que se tocan
    const poner = (q, x, z, a, r) => { const G4 = grupo(x, 0, z, a), c = { q, on: 0, t: 0, x, z }; if (q.p.length) malla(q.p, G4); if (q.l && q.l.length) malla(q.l, G4, luz(), false); mover(q.mueve, G4, c); E.cosas.push(c); return c; };
    const usar = c => { c.t = 6; const s = c.q.sonido; if (s === 'golpe' || s === 'latido') for (let k = 0; k < 4; k++) setTimeout(() => Sonido.tambor(), k * 420); else if (s === 'campana') Sonido.campana(); else if (s === 'fiesta') Sonido.bocina('fiesta'); else if (s) Sonido.gesto('cara'); else Sonido.aro(); if (c.q.cielo) mostroCielo = 24; Dialogo.breve(`${c.q.ico} ${c.q.di}`); };
    { const q = F.centro, c = poner(q, 0, 0, 0); Ciudad.arboles.push({ x: 0, z: 0, r: q.r, alto: 12 }); local({ nombre: q.n, ico: q.ico, boton: q.boton, x: 0, z: q.r + 2.6, r: 3.4, marca: 'saber', usar: () => usar(c) }); }
    for (const q of F.cosas) { const [x, z] = punto(R, q.a, q.r), c = poner(q, x, z, Math.atan2(-x, -z)), k = 1 - 3 / q.r; Ciudad.arboles.push({ x, z, r: 1.7, alto: 5 }); local({ nombre: q.n, ico: q.ico, boton: q.boton, x: x * k, z: z * k, usar: () => usar(c) }); }

    // Las personas que ayudan
    S.gente.forEach(([nombre, ico, camisa, dichos], i) => {
      const [x, z] = punto(R, ...PERSONAS[i]), a = Math.atan2(-x, -z); let v = null, n = 0; if (ico === '🤖' || ico === '🦉') malla(ico === '🤖' ? [red(.9, .9, .7, 0, .95, 0, camisa, null, .15), red(.75, .6, .6, 0, 1.75, 0, 0xdfe6f2, null, .15), esf(.1, .17, 1.8, .3, 0x26e0ff), esf(.1, -.17, 1.8, .3, 0x26e0ff), cil(.03, .03, .3, 0, 2.2, 0, 0x5a6f8c, 6), esf(.09, 0, 2.4, 0, 0xff5d5d), ...dos(s => [cil(.12, .12, .5, s * .24, .25, 0, 0x5a6f8c, 8), cil(.09, .09, .8, s * .58, .95, 0, 0x5a6f8c, 8)])] : [esf(.6, 0, .85, 0, camisa, 1.3), esf(.42, 0, .8, .28, 0xf3dcae, 1.2), esf(.5, 0, 1.75, 0, camisa), ...dos(s => [cil(.2, .2, .08, s * .2, 1.82, .42, 0xfff4d8, 16, [X90, 0, 0]), cil(.1, .1, .1, s * .2, 1.82, .45, 0x22304f, 12, [X90, 0, 0])]), Barrio.FIG.cono(.08, .2, 0, 1.68, .52, 0xff8c42, 6, [X90, 0, 0])], grupo(x, 0, z, a));
      else { v = crearPersona({ camisa, pantalon: 0x35507a, piel: [0xffd9b8, 0xe8b48a, 0xb97a50, 0x7c4c30][(TODOS.indexOf(id) + i * 2) % 4], pelo: ['🧓', '👵'].includes(ico) ? 0xd9d9d9 : [0x2e221e, 0x6b3f22, 0xe3b04b][(TODOS.indexOf(id) + i) % 3], largo: /👩|🕵/u.test(ico) }); v.position.set(x, 0, z); v.rotation.y = a; g.add(v); E.gente = (E.gente || []).concat(v); }
      Ciudad.arboles.push({ x, z, r: .6, alto: 3 }); const k = 1 - 1.9 / Math.hypot(x, z); local({ nombre, ico, boton: 'HABLAR', x: x * k, z: z * k, r: 2.4, usar: () => { const D = datos(id), pista = ayuda(id), l = [...dichos, pista, `${D.l.length < 3 ? `Aquí hay 3 libros. Has leído ${D.l.length}.` : '¡Ya leíste los tres libros! Qué maravilla.'} ${D.c.length < LUCES ? `Y te faltan ${LUCES - D.c.length} luciérnagas.` : 'Y tienes todas las luciérnagas.'}`]; Sonido.aro(); Dialogo.mostrar({ ico, nombre, texto: l[n++ % l.length], ops: [['Gracias'], ['¿Y qué más?', () => { const t = l[n++ % l.length]; Dialogo.mostrar({ ico, nombre, texto: t, ops: [['¡Listo!']] }); }]] }); } });
    });

    // Los tres libros en sus atriles
    S.libros.forEach(([titulo, ico], i) => { const [x, z] = punto(R, ...LIBROS_S[i]), y = Ciudad.suelo(x, z), G4 = grupo(x, y, z, Math.atan2(-x, -z)); malla([cil(.5, .6, .14, 0, .07, 0, C.borde, 16), cil(.1, .14, 1.1, 0, .6, 0, C.borde, 8), red(1.3, .1, .9, 0, 1.25, 0, 0x7a4a2c, [.45, 0, 0], .03), ...dos(s => [red(.56, .1, .74, s * .3, 1.34, .02, 0xfffaf0, [.45, 0, 0], .03)])], G4); const c = letra(ico, 1, 0, 2.3, 0, G4); E.dibujos.push([c, 2.3, i]); Ciudad.arboles.push({ x, z, r: .5, alto: y + 1.4 }); local({ nombre: 'Libro: ' + titulo, ico: '📖', boton: 'LEER', x, z, y, r: 2.6, usar: () => leer(id, i) }); });

    // El puesto de trabajo: lleva a la Academia
    if (S.pro) { const [x, z] = punto(R, 90, 14.4), s = SABERES[S.pro], G4 = grupo(x, 0, z, -X90), h = id === 'hospital'; malla([red(3.6, .16, 1.6, 0, 1.05, 0, 0xffffff, null, .05), red(3.3, 1, .2, 0, .5, -.6, C.borde, null, .05), ...dos(q => [caj(.2, 1, 1.4, q * 1.6, .5, 0, C.borde)]), red(1.9, 1.2, .1, 0, 1.95, -.3, 0x22304f, null, .04), cil(.08, .08, .4, 0, 1.3, -.3, 0x22304f, 8), red(1.1, .05, .4, 0, 1.15, .4, 0xdfe3ef, null, .02), cil(.4, .4, .1, 0, .55, 1.5, C.borde), cil(.07, .07, .5, 0, .3, 1.5, 0x5a6f8c, 8)], G4); malla([caj(1.7, 1, .04, 0, 1.95, -.23, 0x9fe8ff)], G4, luz(), false); letra(s.ico, 1.5, 0, 3.6, -.3, G4); Ciudad.arboles.push({ x: x + .4, z, r: 1.5, alto: 3 });
      local({ nombre: h ? 'Recepción: turnos y clases' : 'Puesto de ' + s.nombre, ico: s.ico, boton: h ? 'TRABAJAR' : 'APRENDER', x: x - 2.6, z, r: 2.6, marca: 'saber', usar: () => h ? Dialogo.mostrar({ ico: '🏥', nombre: 'Recepción', texto: '¿Qué quieres hacer hoy?', ops: [['🩺 Un turno en el hospital', () => { salir(() => Trabajos.abrir('hospital')); }], ['📖 Aprender a ser doctor', () => Academia.camino(S.pro)], ['Seguir explorando']] }) : Academia.camino(S.pro) }); }

    // Las vitrinas de las reliquias (solo en el Salón de la Academia)
    if (F.vitrinas) TODOS.forEach((k, i) => { const a = 45 + i * 24.6, [x, z] = punto(R, a, 15.6), q = SALAS[k], ya = resuelto(k), G4 = grupo(x, 0, z, Math.atan2(-x, -z)); malla([cil(.8, .95, 1.1, 0, .55, 0, ya ? new THREE.Color(q.color).getHex() : 0x8b93a5, 16), dona(.8, .07, 0, 1.12, 0, 0xffc21a, [X90, 0, 0], 24)], G4); if (ya) E.dibujos.push([letra(q.reliquia[0], 1.5, 0, 2.2, 0, G4), 2.2, i]); else letra('❔', 1, 0, 1.9, 0, G4); Ciudad.arboles.push({ x, z, r: 1, alto: 3 }); local({ nombre: ya ? q.reliquia[1] : 'Vitrina vacía', ico: ya ? q.reliquia[0] : '❔', boton: 'VER', x: x * .85, z: z * .85, r: 2.1, usar: () => { Sonido.aro(); Dialogo.mostrar(ya ? { ico: q.reliquia[0], nombre: q.reliquia[1], texto: `${q.reliquia[2]}. La encontraste en: ${q.nombre}.` } : { ico: '❔', nombre: 'Vitrina vacía', texto: `Aquí va la reliquia de: ${q.ico} ${q.nombre}. Está en su cuarto secreto.` }); } }); });

    // Las tres notas con pistas
    NOTAS.forEach((q, i) => { const [x, z] = punto(R, ...q), y = Ciudad.suelo(x, z), G4 = grupo(x, y, z, Math.atan2(-x, -z)), m = malla([red(.6, .8, .05, 0, 0, 0, 0xfff4c8, null, .02), caj(.4, .05, .07, 0, .18, 0, 0x8a5230), caj(.4, .05, .07, 0, .03, 0, 0x8a5230), caj(.24, .05, .07, -.08, -.12, 0, 0x8a5230)], G4, luz(), false), s = new THREE.Mesh(new THREE.PlaneGeometry(3, 3).rotateX(-X90), new THREE.MeshBasicMaterial({ map: G.brillo(), color: 0xffe27a, transparent: true, opacity: .7, depthWrite: false, toneMapped: false })); s.position.y = .06; G4.add(s); E.notas.push({ m, s, i }); local({ nombre: 'Nota misteriosa', ico: '📜', boton: datos(id).p.includes(i) ? 'RELEER' : 'MIRAR', x, z, y, r: 2.2, usar: () => nota(id, i) }); });

    // La puerta secreta, el candado y el cuarto
    { const y = SUBE, z = -R + .1, P = grupo(0, y, z), hoja2 = malla([red(4.1, 4.7, .5, 0, 2.3, 0, mezcla2(C.borde, 0x000000, .35), null, .12), dona(1.2, .14, 0, 2.5, .28, C.luz, null, 30), ...veces(3, k => [caj(.7, .7, .16, (k - 1) * .95, 2.5, .32, 0x22304f)])], P); P.position.y = y - E.abierta * 4.8; E.puerta = P; hoja2.castShadow = false; malla([red(.5, 5, .7, -2.3, y + 2.4, z + .1, C.borde), red(.5, 5, .7, 2.3, y + 2.4, z + .1, C.borde), red(5.2, .6, .8, 0, y + 5, z + .1, C.borde)], g, matMate, false);
      local({ nombre: 'Puerta secreta', ico: '🔒', boton: 'ABRIR', x: 0, z: -R + 2.4, y, r: 3, marca: 'saber', listo: () => datos(id).m === 0, usar: () => candado(id) });
      const S2 = E.cuarto = grupo(0, y, -R - 7.4); S2.visible = d.m > 0; const osc = mezcla2(C.muro, 0x101030, .55); malla([caj(13, .4, 14, 0, -.2, 0, oscuro), caj(4, .4, 3, 0, -.2, 7, oscuro), dona(3.4, .12, 0, .03, -1, C.borde, [X90, 0, 0], 40), cil(1, 1.3, 1, 0, .5, -1, C.borde, 20), cil(1.6, 1.8, .3, 0, .15, -1, claro, 24)], S2, matMate, false); for (const [w, x, z2, a] of [[13, 0, -6.6, 0], [13.4, -6.4, 0, X90], [13.4, 6.4, 0, -X90]]) { const m = grupo(x, 0, z2, a); S2.add(m); malla([caj(w, 7, .3, 0, 3.5, 0, osc), ...veces(6, k => [esf(.12, (k - 2.5) * w / 6.4, 5.4 - (k % 2) * 1.4, .2, C.luz)])], m, matMate, false); E.muros.push({ m, x: a ? Math.sign(x) : 0, z: a ? 0 : -1, k: 1, D: a ? 6.4 : R + 14, sec: true }); } malla(veces(8, k => [esf(.2, Math.sin(k * .785) * 3.4, .25, Math.cos(k * .785) * 3.4 - 1, C.luz)]), S2, luz(), false);
      const [ri, rn] = S.reliquia; E.reliquia = letra(ri, 2, 0, 2.2, -1, S2); E.reliquia.material.depthWrite = false; E.reliquia.renderOrder = 3; E.reliquia.material.opacity = d.m === 2 ? .45 : 1; { const rayo = new THREE.Mesh(new THREE.ConeGeometry(2.4, 7, 24, 1, true), new THREE.MeshBasicMaterial({ color: C.luz, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); rayo.position.set(0, 3.5, -1); S2.add(rayo); }
      Ciudad.arboles.push({ x: 0, z: -R - 8.4, r: 1.3, alto: 6 }); local({ nombre: rn, ico: ri, boton: d.m === 2 ? 'ADMIRAR' : 'TOMAR', x: 0, z: -R - 6, y, r: 3, listo: () => datos(id).m > 0, usar: () => tomar(id) }); }

    // Luciérnagas
    SITIOS_L.forEach((q, i) => { if (d.c.includes(i)) return; const [x, z] = punto(R, ...q), y = Ciudad.suelo(x, z) + 1.3, m = malla([esf(.2, 0, 0, 0, 0xf4ff8a)], g, luz(), false), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.brillo(), color: 0xe8ff6a, transparent: true, opacity: .8, depthWrite: false, toneMapped: false })); s.scale.setScalar(1.8); m.add(s); m.position.set(x, y, z); E.luces.push({ m, x, y, z, i }); });
    if (id === 'astro') ponerCielo(g); if (d.m > 0) abrirCuarto(true); mostroCielo = 0;
  }

  // El planetario: cuatro figuras que se prenden una por una. Los puntos van en un cuadro de 10 x 10
  const FIGURAS_C = [['La Osa Mayor parece una olla con mango', [[0, 6], [2, 6.6], [3.8, 6], [5.4, 5], [5.8, 2.8], [9, 2.6], [9.4, 5.2]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]]], ['Orión es un cazador: mira las tres estrellas del cinturón', [[2, 9], [7, 8.6], [3.8, 5], [4.7, 5.2], [5.6, 5.4], [2.6, 1], [7.6, 1.4]], [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]]], ['Casiopea tiene forma de W', [[0, 7], [2.4, 3], [5, 5.6], [7.4, 2.4], [10, 6.4]], [[0, 1], [1, 2], [2, 3], [3, 4]]], ['La Cruz del Sur ayudaba a los marineros a encontrar el sur', [[5, 9.6], [5, 1], [1.6, 5.4], [8.2, 6.2]], [[0, 1], [2, 3]]]];
  function ponerCielo(g) {
    const l = []; FIGURAS_C.forEach(([, p, u], k) => { const q = new THREE.Group(), a = [180, 80, -80, 0][k] * GR; q.position.set(Math.sin(a) * 46, 30, Math.cos(a) * 46); q.lookAt(0, 4, 0); const v = p.map(([x, y]) => [(x - 5) * -2.6, (y - 5) * 2.2, 0]), mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .3, fog: false, toneMapped: false }), m = new THREE.Mesh(juntar(v.map(w => ({ g: new THREE.IcosahedronGeometry(.62, 1), p: w, c: 0xffffff }))), mat), r = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(u.flat().map(i => new THREE.Vector3(...v[i]))), new THREE.LineBasicMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0, fog: false })); q.add(m, r); g.add(q); l.push([m, r]); });
    const z = azar(5), P = []; for (let k = 0; k < 420; k++) { const a = z() * 6.283, h = z() * 1.4 + .12; P.push(Math.cos(a) * Math.cos(h) * 70, Math.sin(h) * 70, Math.sin(a) * Math.cos(h) * 70); } const G3 = new THREE.BufferGeometry(); G3.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.add(new THREE.Points(G3, new THREE.PointsMaterial({ color: 0xffffff, size: .55, fog: false }))); E.cielo = { l, va: -1 };
  }

  // ---------- Los límites del salón (lo pregunta fisica.js) ----------
  function pared(prueba, x, z, r) {
    if (!E) return; const { R, N } = E, abre = E.abierta > .8;
    if (abre && z < -R + r + .1 && Math.abs(x) < 6.6) { const cuarto = z < -R - .9; if (!cuarto || z > -R - .9 - r) { if (Math.abs(x) < 2) { if (x > 1.9 - r) prueba(-1, 0, x - 1.9 + r); if (x < -1.9 + r) prueba(1, 0, -1.9 + r - x); return; } if (!cuarto) return prueba(0, 1, -R + r - z); return prueba(0, -1, z + R + .9 + r); } if (x > 6.1 - r) prueba(-1, 0, x - 6.1 + r); if (x < -6.1 + r) prueba(1, 0, -6.1 + r - x); if (z < -R - 13.7 + r) prueba(0, 1, -R - 13.7 + r - z); return; }
    for (let k = 0; k < N; k++) { const a = k * 2 * Math.PI / N, nx = Math.sin(a), nz = Math.cos(a); prueba(-nx, -nz, x * nx + z * nz - R + r); }
  }

  // ---------- En cada cuadro ----------
  function paso(dt, t) {
    if (!E) return; const c = J.camara.position, j = J.jugador, { R } = E;
    for (const q of E.muros) { const D = q.D || R, tapa = c.x * q.x + c.z * q.z > D - .4 && (q.sec ? j.z < -R : true); q.k += ((tapa ? .04 : 1) - q.k) * Math.min(1, dt * 9); q.m.scale.y = q.k; }
    { const f = E.muros[E.N / 2]; if (j.z < -R + .5) f.k += (.04 - f.k) * Math.min(1, dt * 9), f.m.scale.y = f.k; } // al entrar al cuarto, la pared del fondo se baja
    for (const q of E.cosas) { q.t = Math.max(0, q.t - dt); q.on += ((q.t > 0 ? 1 : 0) - q.on) * Math.min(1, dt * 3); if (q.on < .005) q.on = 0; } for (const q of E.mueve) q.f(q.m, q.cosa.on, t, dt);
    for (const v of E.gente || []) animarPersona(v, 0, dt, false); for (const [m, y, i] of E.dibujos) m.position.y = y + Math.sin(t * 2 + i) * .1; const D = datos(E.id);
    for (const q of E.notas) { q.m.position.y = 1.3 + Math.sin(t * 2.2 + q.i) * .14; q.m.rotation.y = Math.sin(t * 1.3) * .6; q.s.visible = !D.p.includes(q.i); }
    if (E.reliquia) E.reliquia.position.y = 2.2 + Math.sin(t * 1.7) * .15; if (D.m > 0 && E.abierta < 1) { E.abierta = Math.min(1, E.abierta + dt * .6); E.puerta.position.y = SUBE - E.abierta * 4.8; }
    E.luces = E.luces.filter(q => { q.m.position.set(q.x + Math.sin(t * 1.1 + q.i * 2) * .5, q.y + Math.sin(t * 2.3 + q.i) * .25, q.z + Math.cos(t * .9 + q.i) * .5); if (Math.hypot(q.x - j.x, q.z - j.z) > 1.5 || Math.abs(q.y - 1.3 - j.y) > 2.2) return true; q.m.visible = false; atrapar(q); return false; });
    if (E.cielo) { mostroCielo = Math.max(0, mostroCielo - dt); const k = mostroCielo > 0 ? Math.min(3, Math.floor((24 - mostroCielo) / 6)) : -1; if (k !== E.cielo.va) { E.cielo.va = k; if (k >= 0) { Dialogo.breve('✨ ' + FIGURAS_C[k][0], 5.6); Sonido.tono(k * 2); } } E.cielo.l.forEach(([m, r], i) => { m.material.opacity += ((i === k ? 1 : .3) - m.material.opacity) * Math.min(1, dt * 3); r.material.opacity += ((i === k ? 1 : 0) - r.material.opacity) * Math.min(1, dt * 3); }); }
  }
  function atrapar(q) {
    const d = datos(E.id); if (d.c.includes(q.i)) return; d.c.push(q.i); J.estallido(q.x, q.y, q.z, [0xf4ff8a, 0xffffff], 16, 4); Sonido.tono(d.c.length + 2); J.ganar(3);
    if (d.c.length >= LUCES) { J.guardado.diamantes = (J.guardado.diamantes || 0) + Economia.LOGRO.chico; J.ganar(Economia.premio(J.guardado, { que: 'luciernagas', tipo: 'paseo', minutos: 2 })); Sonido.fanfarria(); J.aviso(`✨ ¡Las ${LUCES} luciérnagas! +${Economia.LOGRO.chico} 💎`); } else J.aviso(`✨ Luciérnaga ${d.c.length} de ${LUCES}`); J.guardar();
  }

  // ---------- Pistas, candado y reliquia ----------
  const SITIO_N = ['detrás de la gran pieza del centro', 'arriba, en el balcón', 'a la izquierda de la entrada'], cosa = (e, c, t = '') => { const n = document.createElement(e); n.className = c; n.textContent = t; return n; }, boton = (t, c, f) => { const b = cosa('button', c, t); b.onclick = f; return b; };
  function ayuda(id) { const d = datos(id), i = [0, 1, 2].find(k => !d.p.includes(k)); return d.m === 2 ? `¡Ya encontraste: ${SALAS[id].reliquia[1]}! La gente habla de ti.` : d.m === 1 ? 'La puerta del balcón está abierta. ¡Entra a mirar!' : i === undefined ? 'Ya tienes las tres pistas. Sube al balcón y abre el candado.' : `Hay una nota ${SITIO_N[i]}. ¡Brilla!`; }
  function nota(id, i) {
    const d = datos(id), nueva = !d.p.includes(i), t = dice(SALAS[id].clave.p[i]); if (nueva) { d.p.push(i); J.guardar(); Sonido.estrella ? Sonido.estrella() : Sonido.aro(); J.estallido(J.jugador.x, J.jugador.y + 1.5, J.jugador.z, [0xffe27a, 0xffffff], 14, 3); } else Sonido.aro();
    Dialogo.mostrar({ ico: '📜', nombre: `Pista ${d.p.length} de 3`, texto: `«${t}»`, ops: [[d.p.length < 3 ? '¡A buscar más!' : '¡Al candado!', () => { if (d.p.length === 3 && d.m === 0) J.aviso('🔒 Sube al balcón: el candado está al fondo'); }]] });
  }
  function candado(id) {
    J.soltar(); const S = SALAS[id], d = datos(id), z = Academia.hoja.pantalla('🔒 La puerta secreta', null, S.color), puestos = [], casillas = cosa('div', 'ed-casillas'), botones2 = cosa('div', 'ed-dibujos'), pistas = cosa('div', 'ed-pistas');
    const pintar = () => { casillas.replaceChildren(...[0, 1, 2].map(k => { const b = boton(puestos[k] || '', 'ed-casilla', () => { if (puestos[k]) { puestos.splice(k, 1); Sonido.aro(); pintar(); } }); b.setAttribute('aria-label', puestos[k] ? `Lugar ${k + 1}: ${puestos[k]}. Toca para quitarlo` : `Lugar ${k + 1}, vacío`); return b; })); [...botones2.children].forEach(b => { b.disabled = puestos.includes(b.textContent); }); };
    for (const s of S.clave.s) botones2.append(boton(s, 'ed-dibujo', () => { if (puestos.length > 2) return; puestos.push(s); Sonido.tono(puestos.length * 2); pintar(); if (puestos.length === 3) setTimeout(probar, 350); }));
    function probar() {
      if (puestos.length < 3) return; const falla = S.clave.p.findIndex(p => !cumple(puestos, p)); if (falla < 0) { d.m = 1; J.guardar(); Academia.hoja.cerrar(); Sonido.fanfarria(); abrirCuarto(); J.sacudir(.35); J.aviso('🔓 ¡Se abrió! Entra a ver qué hay'); return; }
      Sonido.no(); Academia.hoja.di(d.p.includes(falla) ? `Casi. Mira otra vez esta pista: ${dice(S.clave.p[falla])}` : 'Así no abre. ¿Ya tienes las tres pistas?', 'mal'); puestos.length = 0; pintar();
    }
    S.clave.p.forEach((p, i) => pistas.append(cosa('p', d.p.includes(i) ? '' : 'falta', d.p.includes(i) ? `📜 ${dice(p)}` : `❔ Falta una nota: está ${SITIO_N[i]}`))); pintar(); z.append(cosa('p', 'ac-idea', 'Pon los tres dibujos en orden'), casillas, botones2, pistas);
  }
  function abrirCuarto(ya) { if (!E) return; E.cuarto.visible = true; if (ya) { E.abierta = 1; E.puerta.position.y = SUBE - 4.8; } }
  function tomar(id) {
    const S = SALAS[id], d = datos(id), [ico, nombre, que] = S.reliquia; if (d.m === 2) { Sonido.aro(); return Dialogo.mostrar({ ico, nombre, texto: `${que}. Está guardada en el Salón de la Academia.` }); } if (d.m !== 1) return;
    d.m = 2; const n = cuantos(), todas = n === TODOS.length, gemas = Economia.LOGRO.medio + (todas ? Economia.LOGRO.enorme : 0), plata = Economia.premio(J.guardado, { que: 'misterio', tipo: 'pensar', minutos: 4, dificultad: 1 }); J.guardado.diamantes = (J.guardado.diamantes || 0) + gemas; J.ganar(plata); Niveles.sumar('academia', 60); J.guardar(); if (E && E.reliquia) E.reliquia.material.opacity = .45;
    J.estallido(0, SUBE + 2.4, -E.R - 8.4, J.FIESTA, 60, 6); Sonido.fanfarria(); Dialogo.mostrar({ ico, nombre: `¡Encontraste: ${nombre}!`, texto: `${que}. +${plata} 🪙 y +${gemas} 💎. ${todas ? '¡Tienes las doce! La Esfera del Saber brilla entera.' : `Se encendió una luz en la Esfera de la plaza: ${n} de ${TODOS.length}.`}`, ops: [['¡Qué maravilla!']] });
  }
  function esfera() { const l = TODOS.filter(k => !resuelto(k)), n = cuantos(); J.soltar(); Sonido.aro(); Dialogo.mostrar({ ico: '🔮', nombre: 'La Esfera del Saber', texto: l.length ? `Tiene ${n} de ${TODOS.length} luces. Se prende una por cada misterio resuelto dentro de un edificio. Prueba en: ${SALAS[l[0]].ico} ${SALAS[l[0]].nombre}.` : '¡Las doce luces están encendidas! Eres sabio de verdad: de los que preguntan.', ops: l.length ? [['🧭 Llévame', () => ir(l[0])], ['Ahora no']] : [['¡Gracias!']] }); }
  const ir = id => { const P = PUERTAS_E[id] || Barrio.puerta(id); irHacia({ x: P.x, z: P.z, ico: SALAS[id].ico, nombre: SALAS[id].nombre }); };

  // ---------- Leer un libro ----------
  function leer(id, i, hoja = 0) {
    if (!hoja) J.soltar(); const S = SALAS[id], [titulo, ico, paginas, [pregunta, ops, bien]] = S.libros[i], d = datos(id), H = Academia.hoja, volver = hoja ? () => leer(id, i, hoja - 1) : null;
    if (hoja < paginas.length) { const z = H.pantalla(`📖 ${titulo}`, volver, S.color, paginas[hoja]), c = cosa('div', 'ed-libro'); c.append(cosa('em', '', ico), cosa('p', '', paginas[hoja]), cosa('small', '', `${hoja + 1} de ${paginas.length}`)); z.append(c, boton(hoja < paginas.length - 1 ? 'PASAR LA HOJA ▶' : '🦉 UNA PREGUNTA', 'grande', () => { Sonido.puerta(); leer(id, i, hoja + 1); })); return; }
    const z = H.pantalla('🦉 ¿Qué descubriste?', volver, S.color, `${pregunta} ${ops.join('. ')}`), l = cosa('div', 'ac-ops'); z.append(cosa('p', 'ac-pregunta', pregunta), l);
    ops.map((t, k) => [t, k]).sort((a, b) => (a[0].length * 7 + a[1] * 3 + i) % 5 - (b[0].length * 7 + b[1] * 3 + i) % 5).forEach(([t, k]) => { const b = boton(t, 'si-opcion', () => {
      if (k !== bien) { b.classList.add('mal'); b.disabled = true; Sonido.no(); return H.di('Esa no era. Puedes volver a la hoja o probar otra.', 'mal'); }
      [...l.children].forEach(q => { q.disabled = true; }); b.classList.add('bien'); const nuevo = !d.l.includes(i); let t2 = '¡Eso es! Leíste muy bien.'; if (nuevo) { d.l.push(i); const n = Economia.premio(J.guardado, { que: 'libros', tipo: 'pensar', minutos: 1, dificultad: 0 }); J.guardado.diamantes = (J.guardado.diamantes || 0) + 1; J.ganar(n); Niveles.sumar('academia', 12); J.guardar(); t2 += ` +${n} 🪙 y +1 💎`; } Sonido.fanfarria(); H.di(t2, 'bien'); z.append(boton('✅ LISTO', 'grande', () => { H.cerrar(); Sonido.aro(); }));
    }); l.append(b); });
  }

  // ---------- Entrar y salir ----------
  const puedo = () => { const m = J.carrera ? 'Termina la carrera primero' : Trabajos.activo ? 'Primero termina tu turno de trabajo' : Familia.estado || Policia.preso() || J.volando() || Lugares.montado() || !Ciudad.libre() ? 'Ahora no se puede. Inténtalo en un momento' : Policia.estrellas() ? '🚓 ¡Primero piérdele el rastro a la policía!' : ''; if (m) { Sonido.no(); J.aviso(m); } return !m; };
  // Una cortina con el dibujo del edificio mientras se arma. `f` hace el cambio de mapa
  function cortina(ico, texto, f) { if (entrando) return; entrando = true; J.soltar(); $('cortina-ico').textContent = ico; $('cortina-texto').textContent = texto; ver('cortina', true); setTimeout(() => { Motor.cuidar('entrar a un edificio', f); setTimeout(() => { ver('cortina', false); entrando = false; }, 450); }, 120); }
  function entrar(id) {
    if (!SALAS[id] || !puedo()) return; const S = SALAS[id], v = J.autos.find(q => q.propio); auto = v && !Ciudad.circuito ? { x: v.x, z: v.z, a: v.a, tipo: v.tipo } : null; Sonido.puerta();
    cortina(S.ico, S.nombre, () => { if (J.carro) { J.carro.vx = J.carro.vz = 0; J.bajar(); } if (pasajero) bajarDeAmigo(); J.jugador.sentado = null; cambiarCiudad(PRE + id); colocar({ x: 0, z: S.R - 5, a: Math.PI }); const d = datos(id); J.aviso(`${S.ico} ${S.nombre}`); if (!d.v) { d.v = 1; J.guardar(); setTimeout(() => cual() === id && Dialogo.breve(`${S.gente[0][1]} ¡Qué alegría verte! Toca todo lo que quieras. Aquí se esconde un misterio…`), 1600); } });
  }
  function colocar({ x, z, a }) { const j = J.jugador; Object.assign(j, { x, z, a, vy: 0, piso: true }); const c = J.chocarCirculo(null, x, z, .45, Ciudad.suelo(x, z)); if (c) { j.x += c[0] * c[2]; j.z += c[1] * c[2]; } j.y = Ciudad.suelo(j.x, j.z); J.cam.giro = a; J.cam.lib = 0; J.cam.salta = true; if (mascota) { mascota.x = j.x + 1; mascota.z = j.z + .6; } }
  function salir(luego) {
    const id = cual(); if (!id) return; Sonido.puerta(); cortina('🏙️', 'De vuelta a la ciudad', () => { const P = PUERTAS_E[id] || { x: nodo(3) + 15, z: nodo(4) - 12, a: X90 }; cambiarCiudad('dilania'); const Q = PUERTAS_E[id] || P; { const k = Barrio.esta(Q.x, Q.z) ? 8 : 5; colocar({ x: Q.x + Math.sin(Q.a) * k, z: Q.z + Math.cos(Q.a) * k, a: Q.a }); } const v = J.autos.find(q => q.propio); if (v && auto && v.tipo === auto.tipo && !J.autos.some(q => q !== v && Math.hypot(q.x - auto.x, q.z - auto.z) < 5)) { Object.assign(v, { x: auto.x, z: auto.z, a: auto.a, y: Ciudad.suelo(auto.x, auto.z), vx: 0, vz: 0 }); if (Math.hypot(v.x - J.jugador.x, v.z - J.jugador.z) < 3) v.x += 4; } auto = null; J.botones(); if (typeof luego === 'function') luego(); });
  }
  function pintar(x, q, EM) { // en el mapa
    const S = SALAS[cual()], css2 = c => '#' + c.toString(16).padStart(6, '0'), aro = (r, c) => { x.fillStyle = c; x.beginPath(); for (let k = 0; k < S.lados; k++) { const a = (k + .5) * 2 * Math.PI / S.lados, R = r / Math.cos(Math.PI / S.lados); x[k ? 'lineTo' : 'moveTo'](q(Math.sin(a) * R), q(Math.cos(a) * R)); } x.fill(); }; x.fillStyle = css2(S.tono.afuera); x.fillRect(0, 0, 9999, 9999); aro(S.R + 1, css2(S.tono.borde)); aro(S.R, css2(S.tono.muro)); aro(S.R - ANCHO_B, css2(S.tono.piso)); aro(5, css2(S.tono.borde));
  }
  return { PRE, SITIOS_L, mapaDe, crear, paso, pared, pintar, entrar, salir, esfera, resuelto, cuantos, datos, dice, cumple, claves, ir, aqui, cual, de, puerta: (id, p) => { PUERTAS_E[id] = p; }, puertas: PUERTAS_E, quitar() { E = null; }, get E() { return E; }, preparar(j) { J = j; Barrio.encender(); Motor.en('ciudad', () => { if (!aqui()) E = null; else Dialogo.callar(); }); } };
})();
