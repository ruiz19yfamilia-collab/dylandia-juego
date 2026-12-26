'use strict';
// ✈️ Isla de los Aviones (mapa m_cielo): se maneja por la pista y se vuela. Los aviones están en aviones.js y son prestados.
// Hay una carrera de aros en el cielo, un correo aéreo, globos para tocar y cofres a los que se llega volando.
// Para agregar algo: una fila en ISLAS, AROS, BUZONES o GLOBOS. En BUZONES el nombre debe ser corto: se lee en el aire.
const Cielo = (() => {
  const ID = 'm_cielo', $ = id => document.getElementById(id), X90 = Math.PI / 2, AR = [0xff4d6d, 0xff9a3d, 0xffd83d, 0x3ddc84, 0x3aa0ff, 0xa66bff], suaveE = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  const PISTA = { x: 0, z0: -14, z1: 176, ancho: 16 }, PICO = { x: 178, z: -150, R: 56, h: 52 }, MESA = { x: -205, z: -125, R: 40, h: 26 };
  const ISLAS = [[-8, 92, 118, 2], [70, 60, 60, 2], [178, -150, 74, 2], [-205, -125, 54, 2], [220, 128, 32, 1.8], [-236, 112, 32, 1.8], [36, -250, 34, 1.8], [-90, -262, 22, 1.6], [262, 10, 20, 1.6]]; // x, z, radio, alto
  const altura = (x, z) => { let h = -3; for (const [a, b, R, Y] of ISLAS) { const t = R - Math.hypot(x - a, z - b); if (t < -14) continue; h = Math.max(h, t < 0 ? t * .24 : Y * suaveE(t / 9)); } const p = Math.hypot(x - PICO.x, z - PICO.z); if (p < PICO.R) h = Math.max(h, 2 + PICO.h * Math.pow(1 - p / PICO.R, 1.35)); const m = Math.hypot(x - MESA.x, z - MESA.z); if (m < MESA.R) h = Math.max(h, 2 + MESA.h * suaveE((MESA.R - m) / 9)); return h; };
  const PRESTADOS = [['aeroplano', 24, 128, 0xee4266], ['biplano', 35, 128, 0x2f7bff], ['hidroavion', 46.5, 128, 0x2fbf71], ['jet', 58, 128, 0x7a3cff], ['papel', 68, 128, 0x3aa0ff]].map(([k, x, z, c]) => [k, x, z, Math.PI, c]);
  // La carrera: aros [x, alto, z]. El primero es la salida y queda siempre a la vista, al final de la pista
  const AROS = [[0, 16, -78], [58, 26, -138], [118, 34, -205], [205, 44, -222], [262, 38, -140], [250, 26, -40], [190, 20, 50], [118, 30, -20], [30, 40, -60], [-60, 34, -120], [-130, 44, -185], [-230, 48, -200], [-268, 34, -90], [-222, 22, 10], [-150, 16, 40]], RADIO = 9;
  const BUZONES = [['Isla Coco', 220, 128], ['Isla Tortuga', -236, 112], ['Isla Cangrejo', 36, -250], ['La Meseta', -205, -125], ['Isla Estrella', 262, 10]];
  const GLOBOS = [[-60, 14, 20], [70, 18, -10], [150, 24, 80], [240, 30, 90], [200, 62, -150], [100, 40, -110], [-20, 34, -170], [60, 22, -240], [-90, 20, -250], [-160, 50, -150], [-205, 44, -90], [-250, 18, 60], [-170, 26, 110], [-120, 36, -30], [0, 55, 40], [260, 20, -20]];
  let J, H = null, aros = [], globos = [], buzones = [], cajas = [], reto = null, turno = 0, seguidas = 0, ultima = 0, conAvion = null, seco = null, aire = 0; const TALLER = [-34, 70];
  const aqui = () => Ciudad.id === ID && !!H, volando = () => { const v = J.carro; return !!v && !!(v.t.avion || v.alado); }, reloj = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const largo = AROS.slice(1).reduce((n, p, i) => n + Math.hypot(...p.map((q, k) => q - AROS[i][k])), 0), METAS = [25, 18, 12].map(v => Math.round(largo / v)); // segundos para oro, plata y bronce

  function crear(h, A) {
    H = h; const { g, malla, cil, copias, rnd } = H, y = (x, z) => Ciudad.suelo(x, z), mar = G.mar(-60); mar.position.y = -.1; mar.scale.setScalar(1.7); g.add(mar); reto = null; cajas = []; conAvion = null;
    const enPista = (x, z, m = 0) => Math.abs(x - PISTA.x) < PISTA.ancho / 2 + m && z > PISTA.z0 - m && z < PISTA.z1 + m;
    A.terreno(altura, (x, z, q) => { if (q < 1) return 0xffe6ac; if (q < 1.4) return 0xf6dc96; if (q > 38) return 0xffffff; if (q > 24 && Math.hypot(x - PICO.x, z - PICO.z) < PICO.R) return 0x9aa3b5; if (q > 5 && q < 24.5) return 0xa87b55; return (x * 7 + z * 3) % 5 > 2 ? 0x76cf55 : 0x6cc44c; });
    // La pista: derechita hacia el cielo, con flechas y luces
    const L = PISTA.z1 - PISTA.z0, zm = (PISTA.z0 + PISTA.z1) / 2, p = [caja(PISTA.ancho, .1, L, 0, .03, 0, 0x4a5163, null, -1)]; for (let k = -L / 2 + 8; k < L / 2 - 4; k += 11) p.push(caja(.6, .06, 5, 0, .1, k, 0xffffff, null, -1)); for (const s of [-1, 1]) { p.push(caja(.35, .06, L - 2, s * 7.4, .1, 0, 0xffd23f, null, -1)); for (let k = -L / 2 + 3; k < L / 2; k += 13) p.push(bola(.24, s * 8.5, .2, k, AR[Math.abs(Math.round(k)) % 6])); }
    for (const k of [-L / 2 + 5, L / 2 - 5]) for (let i = -3; i <= 3; i++) p.push(caja(1, .06, 5, i * 2, .1, k, 0xffffff, null, -1)); malla(p, PISTA.x, 2, zm).castShadow = false; malla([caja(62, .08, 26, 0, .03, 0, 0x7b8397, null, -1), caja(40, .08, 9, -40, .02, 0, 0x7b8397, null, -1)], 46, 2, 130).castShadow = false;
    // Hangar, torre y cartel
    const ho = [caja(34, 8, 12, 0, 4, 0, 0xf4f6fb, null, -1), { g: new THREE.CylinderGeometry(9, 9, 34.4, 22, 1, false, 0, Math.PI), r: [0, 0, X90], p: [0, 5.6, 0], c: 0xee4266 }, caja(26, 6.4, .3, 0, 3.2, -6.1, 0x3b4560, null, -1)]; for (let k = -5; k <= 5; k++) ho.push(caja(.18, 6.4, .1, k * 2.4, 3.2, -6.3, 0x8b93a5, null, -1)); malla(ho, 46, 2, 156); H.rotulo('✈️ HANGAR DE LOS AVIONES', '#c22747', 46, 11.2, 149.4, Math.PI, 20); Ciudad.edificios.push({ x0: 29, x1: 63, z0: 147.4, z1: 162, alto: 15 });
    malla([cil(2, 2.6, 15, 0, 7.5, 0, 0xffffff, 18), cil(4, 3, 3.4, 0, 16.4, 0, 0x7fc8f0, 18), cil(4.4, 4.4, .6, 0, 18.4, 0, 0xee4266, 18), cil(.1, .1, 4, 0, 20.5, 0, 0x4a5162, 6), bola(.35, 0, 22.6, 0, 0xffd23f)], -24, 2, 96); Ciudad.edificios.push({ x0: -26.4, x1: -21.6, z0: 93.6, z1: 98.4, alto: 21 });
    H.poste('🛫 DESPEGA HACIA ALLÁ', '#1f5fbf', -13, 118, Math.PI * .9, 10, 4.2); for (const s of [-1, 1]) malla([cil(.12, .14, 6, 0, 3, 0, 0xffffff, 8), { g: new THREE.ConeGeometry(.8, 3, 12, 1, true), r: [0, 0, X90], p: [1.6, 5.7, 0], c: 0xff8c42 }], s * 13, 2, 20 + s * 30, .6);
    A.kiosco(-34, 128, Math.PI, 'Refrescos del piloto', '🥤', 'helados', 0x3aa0ff);
    // Árboles y nubes. Nada cerca de la pista: un niño despega por cualquier lado
    const arbol = [], nube = []; for (let k = 0; k < 900 && arbol.length < 170; k++) { const q = ISLAS[Math.floor(rnd() * ISLAS.length)], a = rnd() * 6.283, d = Math.sqrt(rnd()) * (q[2] - 9), x = q[0] + Math.cos(a) * d, z = q[1] + Math.sin(a) * d, alto = y(x, z); if (alto < 1.5 || alto > 22 || Math.abs(altura(x + 2, z) - altura(x - 2, z)) > 1.6 || enPista(x, z, 16) || (x > -20 && x < 90 && z > -45 && z < 172) || (x < -42 && x > -112 && z > 128) || (x < -14 && x > -48 && z > 84 && z < 142) || (x < -14 && x > -68 && z > 48 && z <= 92) || BUZONES.some(b => Math.hypot(b[1] - x, b[2] - z) < 17) || arbol.some(o => Math.hypot(o.x - x, o.z - z) < 6)) continue; arbol.push({ x, z, y: alto - .1, s: .8 + rnd() * .7, r: rnd() * 6 }); Ciudad.arboles.push({ x, z, r: .5, alto: alto + 6 }); }
    copias(juntar([cil(.25, .34, 2, 0, 1, 0, 0x8a5a34, 7), bola(1.5, 0, 3, 0, 0x3fae4a, 1), bola(1.1, .7, 3.9, .3, 0x57c75a, 1), bola(1, -.6, 3.8, -.3, 0x2f9a45, 1)]), matMate, arbol);
    for (let k = 0; k < 26; k++) nube.push({ x: (rnd() - .5) * 600, z: (rnd() - .5) * 600, y: 46 + rnd() * 40, s: 3 + rnd() * 3.4, sy: 2 + rnd() * 1.4, r: rnd() * 6 }); copias(juntar([bola(1.3, 0, 0, 0, 0xffffff, 2), bola(1, 1.4, -.1, .2, 0xffffff, 2), bola(.9, -1.4, -.15, -.1, 0xf4f8ff, 2), bola(.8, .5, .3, -.9, 0xffffff, 2)]), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .82, depthWrite: false, emissive: 0x8899bb, emissiveIntensity: .35 }), nube, false);
    // Aros, globos y buzones
    aros = AROS.map(([x, a, z], i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(RADIO, .75, 10, 40), new THREE.MeshBasicMaterial({ color: AR[i % 6], transparent: true })), b = AROS[i + 1] || [x, a, z], q = AROS[i - 1] || [x, a, z + 1]; m.position.set(x, a, z); m.rotation.y = i ? Math.atan2(b[0] - q[0], b[2] - q[2]) : 0; g.add(m); return m; }); // cada aro mira hacia el siguiente
    pintarAros();
    const gl = juntar([{ g: new THREE.SphereGeometry(1.7, 16, 12).scale(1, 1.18, 1), p: [0, 0, 0], c: 0xffffff }, { g: new THREE.ConeGeometry(.3, .5, 8), p: [0, -2.1, 0], c: 0xffffff }, cil(.03, .03, 3, 0, -3.7, 0, 0xffffff, 5)]); globos = GLOBOS.map(([x, a, z], i) => { const m = new THREE.Mesh(gl, new THREE.MeshLambertMaterial({ vertexColors: true, color: AR[i % 6], emissive: AR[i % 6], emissiveIntensity: .25 })); m.position.set(x, a, z); g.add(m); return { m, y: a, t: 0 }; });
    buzones = BUZONES.map(([n, x, z], i) => { const a = y(x, z), m = malla([{ g: new THREE.RingGeometry(9.5, 12, 36), r: [-X90, 0, 0], p: [0, .16, 0], c: AR[i] }, { g: new THREE.CircleGeometry(5, 28), r: [-X90, 0, 0], p: [0, .15, 0], c: 0xffffff }], x, a, z); m.castShadow = false; malla([caja(.3, 1.6, .3, 0, .8, 0, 0x8a5a34), caja(1.2, 1, 1.7, 0, 2, 0, 0xee4266, null, .2), caja(.1, .8, .12, .68, 2.6, .3, 0xffd23f)], x + 14, y(x + 14, z), z); H.poste(n.toUpperCase(), '#1f5fbf', x, z - 14, 0, 11, 6); return { n, x, z, y: a }; });
    A.local({ tipo: 'correo', nombre: 'Correo aéreo', ico: '📮', boton: 'CARTAS', x: 78, z: 118, r: 6, marca: 'trabajo', usar: empezarCorreo }); H.poste('📮 CORREO AÉREO', '#c22747', 78, 124, Math.PI, 11, 5); malla([caja(1.6, 2.4, 1.4, 0, 1.2, 0, 0xee4266, null, .2), caja(1.1, .16, .1, 0, 1.8, -.72, 0x22304f)], 81.5, 2, 120); Ciudad.arboles.push({ x: 81.5, z: 120, r: 1 });
    // Taller de alas: aquí se le pone al carro el accesorio para volar. Mira hacia la pista
    { const [x, z] = TALLER; malla([caja(9, 6, 15, 0, 3, 0, 0xf4f6fb, null, -1), caja(10, .7, 16, 0, 6.2, 0, 0x2f7bff, null, .15), caja(.3, 4.4, 9, 4.5, 2.2, 0, 0x3b4560, null, -1), ...[1, -1].map(s => caja(1.2, .3, 6, 1, 7.6, s * 3.2, 0xffd23f, [s * -.25, 0, 0], .1)), bola(.8, 1, 7.2, 0, 0xee4266)], x - 11, 2, z); malla([caja(13, .06, 11, 0, .03, 0, 0x7b8397, null, -1), caja(10, .08, 8, 0, .03, 0, 0xffd23f, null, -1), caja(9.4, .1, 7.4, 0, .03, 0, 0x4a5163, null, -1)], x, 2, z).castShadow = false;
      Ciudad.edificios.push({ x0: x - 15.6, x1: x - 6.4, z0: z - 7.6, z1: z + 7.6, alto: 9 }); H.rotulo('✈️ TALLER DE ALAS', '#1f5fbf', x - 6, 7.6, z, X90, 13); A.local({ tipo: 'taller', nombre: 'Taller de alas', ico: '🔧', boton: 'PONER ALAS', x, z, r: 6.5, marca: 'auto', usar: ponerAlas }); }
    A.cofre('mesa', MESA.x + 14, MESA.z + 12, 25, 'Cofre de La Meseta'); A.cofre('coco', 206, 118, 15, 'Cofre de Isla Coco'); A.cofre('tortuga', -222, 122, 15, 'Cofre de Isla Tortuga'); A.cofre('cangrejo', 24, -238, 15, 'Cofre de Isla Cangrejo'); A.cofre('perdida', -90, -262, 20, 'Cofre de la isla perdida');
  }
  function pintarAros() { aros.forEach((m, i) => { const k = reto && reto.tipo === 'aros' ? i - reto.i : i ? 9 : 0; m.visible = k === 0 || k === 1 || k === 2; m.material.opacity = k ? .4 : 1; m.scale.setScalar(k ? .8 : 1); }); }

  // ---------- Carrera de aros y correo ----------
  function meta(q) { destino = q ? { ...q, trabajo: true } : null; }
  function parar(callado) { if (!reto) return; reto = null; meta(null); pintarAros(); ver('trabajo', false); if (!callado) J.aviso('👋 ¡Otra vez será!'); }
  function empezarAros() { Mapas.parar(true); reto = { tipo: 'aros', i: 1, t: 0, solo: 0 }; Sonido.fanfarria(); J.aviso('🌈 ¡Empezó la carrera! Pasa por los aros'); siguiente(); }
  function empezarCorreo() { if (reto && reto.tipo === 'correo') return J.aviso('📮 Ya llevas las cartas. ¡Sigue la flecha!'); parar(true); Mapas.parar(true); reto = { tipo: 'correo', van: [], t: 0, solo: 0 }; Sonido.fanfarria(); J.aviso(volando() ? '📮 ¡Vuela sobre los 5 círculos y suelta las cartas!' : '📮 ¡Súbete a un avión y lleva las 5 cartas!'); siguiente(); }
  function siguiente() {
    if (reto.tipo === 'aros') { const [x, , z] = AROS[reto.i]; meta({ x, z, ico: '🌈', nombre: `Aro ${reto.i}` }); pintarAros(); } else { const o = J.carro || J.jugador, b = buzones.filter(q => !reto.van.includes(q.n)).sort((a, c) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(c.x - o.x, c.z - o.z))[0]; reto.b = b; meta({ x: b.x, z: b.z, ico: '📮', nombre: b.n }); } pintar();
  }
  function pintar() {
    if (!reto) return; ver('trabajo', true); const A = reto.tipo === 'aros', n = A ? reto.i - 1 : reto.van.length, de = A ? AROS.length - 1 : BUZONES.length, o = J.carro || J.jugador, q = A ? { x: AROS[reto.i][0], z: AROS[reto.i][2] } : reto.b; escribe('tr-ico', A ? '🌈' : '📮'); escribe('tr-texto', A ? `Aro ${n + 1} de ${de}` : `Carta para ${reto.b.n}`); escribe('tr-gana', A ? reloj(reto.t) : `${n}/${de}`); $('tr-barra').style.width = Math.max(4, n / de * 100) + '%'; escribe('tr-lejos', Math.round(Math.hypot(q.x - o.x, q.z - o.z)) + ' m');
  }
  function finAros() {
    const t = reto.t, m = Mapas.datos(), k = METAS.findIndex(q => t <= q), antes = m.marcas[ID], kA = antes ? METAS.findIndex(q => antes <= q) : -1, nuevo = !antes || t < antes, plata = Mapas.pagar(ID, [32, 26, 20][k] || 14), gana = k >= 0 && (kA < 0 || kA > k); if (nuevo) m.marcas[ID] = Math.round(t * 10) / 10; const d = gana ? Retos.gemas('acrobacias', 3 - k) : 0; J.ganar(plata); const o = J.carro; J.estallido(o.x, o.y + 3, o.z, J.FIESTA, 34); Sonido.fanfarria(); parar(true);
    J.aviso(`${k >= 0 ? ['🥇', '🥈', '🥉'][k] : '👏'} ${reloj(t)}${nuevo ? ' ¡Tu mejor tiempo!' : ''} +${plata} 🪙${d ? ` +${d} 💎` : ''}`); J.guardar();
  }
  function soltarCarta(v, b) {
    const m = new THREE.Mesh(juntar([caja(1.1, .8, 1.1, 0, .4, 0, 0xd8a25a, null, .08), caja(1.14, .84, .2, 0, .4, 0, 0xee4266, null, -1), { g: new THREE.SphereGeometry(1.7, 14, 7, 0, 6.283, 0, 1.4), p: [0, 2.6, 0], c: 0xff70a6 }, ...[1, -1].map(s => H.cil(.03, .03, 2.4, s * .8, 2, 0, 0xffffff, 4, [0, 0, -s * .5]))]), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.position.set(v.x, v.y, v.z); H.g.add(m); cajas.push({ m, x: b.x, z: b.z, y: b.y, t: 0 });
    reto.van.push(b.n); Sonido.estrella(); if (reto.van.length < BUZONES.length) { J.aviso(`📦 ¡Llegó la carta a ${b.n}! Faltan ${BUZONES.length - reto.van.length}`); return siguiente(); }
    const plata = Mapas.pagar('correo_aereo', 30); J.ganar(plata); parar(true); Sonido.fanfarria(); J.estallido(v.x, v.y + 3, v.z, J.FIESTA, 34); J.aviso(`📮 ¡Repartiste todas las cartas! +${plata} 🪙`); J.guardar();
  }
  // La primera pirueta de cada rato da ánimo; no da monedas, para que nadie se quede dando vueltas por plata
  function pirueta() { seguidas = tiempo - ultima < 4 ? seguidas + 1 : 1; ultima = tiempo; J.aviso(seguidas > 2 ? `🌀 ¡${seguidas} piruetas seguidas!` : ['🌀 ¡Qué pirueta!', '🌀 ¡Doble pirueta!'][seguidas - 1]); }

  // ---------- El carro se vuelve avión ----------
  function ponerAlas() { const g = J.guardado, v = J.carro; if (v && v.propio && !v.t.barco) g.actual = v.tipo; if (v && v.alado) guardarAlas(v); J.soltar(); $('hud').classList.add('oculto'); Tienda.abrir('taller'); const b = $('tienda').querySelector('[data-g="aleron"]') || $('tienda').querySelector('[data-g="techo"]'); if (b) b.click(); J.aviso('✈️ Para volar: alas, motores cohete, hélice o globos'); }
  function guardarAlas(v) { v.alado = null; v.rolido = v.pir = 0; v.piso = true; v.vy = 0; }
  function alternar(v) {
    if (v.alado) { guardarAlas(v); Sonido.puerta(); return J.aviso('🚗 ¡Otra vez a rodar!'); }
    if (averiado(v)) { Sonido.no(); return J.aviso('🔧 Primero arregla el carro'); }
    const k = Aviones.con(v); if (!k) { Sonido.no(); if (DOS_RUEDAS.includes(v.tipo)) return J.aviso('🛵 Este no lleva alas. Cambia en 🔑 Mis carros'); irHacia({ x: TALLER[0], z: TALLER[1], ico: '🔧', nombre: 'Taller de alas' }); return J.aviso('✈️ Ponle alas, cohete, hélice o globos. ¡Sigue la flecha!'); }
    abrirAlas(v, k); J.aviso(`${ACCESORIOS[k].ico} ¡Modo volar! Acelera y sube la palanca`);
  }
  function abrirAlas(v, k) { v.alado = k; v.volo = true; v.nitroT = 0; v.empuje = 0; v.giroV = 0; J.estallido(v.x, v.y + 1.2, v.z, J.FIESTA, 22, 6); Sonido.fanfarria(); }
  // Un carro sin alas no se hunde: si puede volar abre sus alas y flota; si no, vuelve a la orilla
  function orilla(v) {
    const h = Ciudad.suelo(v.x, v.z); if (h > .4) { seco = [v.x, v.z]; return; } if (h > .05) return; const k = !averiado(v) && Aviones.con(v);
    if (k) { v.y = 0; abrirAlas(v, k); return J.aviso('🌊 ¡Tu carro flota! Acelera y sube la palanca'); }
    if (seco) { v.x = seco[0]; v.z = seco[1]; } else { v.x = TALLER[0]; v.z = TALLER[1]; } v.y = Ciudad.suelo(v.x, v.z); v.vx = v.vz = v.vy = 0; v.piso = true; J.aviso('🌊 Sin alas no se cruza el mar');
  }

  function paso(dt, t) {
    if (!H) return; const v = J.carro; if (v && !v.t.avion && !v.t.barco) { if (!v.alado) orilla(v); if (J.ctl.salto > 0 && (!v.alado || (v.piso !== false && !Aviones.enAgua(v)))) { J.ctl.salto = 0; alternar(v); } }
    const av = volando(); if (v && v.piso === false) aire = .8; else aire -= dt; const modo = !v ? 'SALTAR' : v.t.avion || (v.alado && (aire > 0 || Aviones.enAgua(v))) ? 'PIRUETA' : v.alado ? 'RODAR' : 'VOLAR';
    if (modo !== conAvion) { conAvion = modo; $('hud').classList.toggle('en-ruedas', !!v); $('hud').classList.toggle('en-vuelo', av); rotular(modo); J.botones(); if (av && !v.volo) J.aviso('🚀 Acelera por la pista y sube la palanca'); }
    aros.forEach((m, i) => { if (m.visible) m.rotation.z = t * .6 + i; });
    for (const q of globos) { if (q.t > 0) { if ((q.t -= dt) <= 0) q.m.visible = true; continue; } q.m.position.y = q.y + Math.sin(t * .8 + q.y) * 1.2; if (av && Math.hypot(q.m.position.x - v.x, q.m.position.y - v.y - 1, q.m.position.z - v.z) < 5.2) { q.t = 25; q.m.visible = false; J.estallido(q.m.position.x, q.m.position.y, q.m.position.z, AR, 16, 5); Sonido.aro(); if (Math.random() < .5) J.ganar(1); } }
    for (const c of [...cajas]) { c.t += dt; const p = c.m.position; p.y = Math.max(c.y, p.y - dt * 9); p.x += (c.x - p.x) * Math.min(1, dt * 1.6); p.z += (c.z - p.z) * Math.min(1, dt * 1.6); c.m.rotation.y = t; if (c.t > 14) { liberar(c.m); cajas.splice(cajas.indexOf(c), 1); } }
    if (av && !reto && v.piso === false && Math.hypot(AROS[0][0] - v.x, AROS[0][1] - v.y - 1, AROS[0][2] - v.z) < RADIO) empezarAros();
    if (!reto) return; reto.t += dt; if (!av) { if (reto.tipo === 'aros' && (reto.solo += dt) > 20) return parar(); } else { reto.solo = 0; if (reto.tipo === 'aros') { const [x, y, z] = AROS[reto.i]; if (Math.hypot(x - v.x, y - v.y - 1, z - v.z) < RADIO + 1.5) { J.estallido(x, y, z, [AR[reto.i % 6], 0xffffff], 18, 7); Sonido.tono(3 + reto.i); if (++reto.i >= AROS.length) return finAros(); siguiente(); } } else if (v.piso === false && Math.hypot(reto.b.x - v.x, reto.b.z - v.z) < 14) soltarCarta(v, reto.b); }
    if (reto && (turno -= dt) <= 0) { turno = .15; pintar(); }
  }
  const rotular = modo => { const b = $('b-saltar'); b.firstChild.textContent = { VOLAR: '✈️', RODAR: '🚗' }[modo] || '⬆️'; b.querySelector('small').textContent = modo; };
  // Las hélices de todos los aviones que se ven, también las de los amigos
  function helices(dt) { for (const v of J.autos) if (v.t) v.t.avion ? Aviones.helice(v, dt) : Aviones.desplegar(v, dt); }
  function pintarPlano(x, q, EM) { x.fillStyle = '#4a5163'; x.fillRect(q(PISTA.x - 8), q(PISTA.z0), 16 * EM, (PISTA.z1 - PISTA.z0) * EM); x.fillStyle = '#ee4266'; x.fillRect(q(29), q(148), 34 * EM, 14 * EM); BUZONES.forEach(([, a, b], i) => { x.strokeStyle = '#' + AR[i].toString(16).padStart(6, '0'); x.lineWidth = 3; x.beginPath(); x.arc(q(a), q(b), 11 * EM, 0, 7); x.stroke(); }); }
  const marcas = () => [{ tipo: 'auto', ico: '🛩️', nombre: 'Aviones prestados', x: 46, z: 128 }, { tipo: 'truco', ico: '🌈', nombre: 'Carrera de aros', x: AROS[0][0], z: AROS[0][2] }, { tipo: 'truco', ico: '⛰️', nombre: 'La Meseta', x: MESA.x, z: MESA.z }];
  return {
    altura2: () => { const v = J && J.carro; return H && volando() ? `${Math.round(Math.max(0, v.y - Math.max(0, Ciudad.suelo(v.x, v.z))))} m` : ''; }, // lo escribe solo el tablero (pantalla.js): si dos partes escriben lo mismo, parpadea
    ID, TALLER, ISLAS, AROS, BUZONES, GLOBOS, PRESTADOS, PISTA, METAS, altura, crear, paso, helices, parar, pirueta, pintarPlano, marcas, get reto() { return reto; }, aqui,
    monedas(pon, fila, aro) { fila(0, 60, 0, -1, 8); fila(24, 116, 1, 0, 6); aro(-205, -125, 20, 10); aro(220, 128, 18, 8); aro(-236, 112, 18, 8); aro(36, -250, 18, 8); },
    llegar() { setTimeout(() => aqui() && !J.volando() && J.aviso('✈️ Hay aviones prestados. ¡Y tu carro también puede volar!'), 6500); },
    preparar(j) { J = j; Motor.en('ciudad', () => { for (const v of J.autos) if (v.alado) guardarAlas(v); seco = null; if (Ciudad.id === ID) return; if (!H && !conAvion) return; H = null; reto = null; aros = []; globos = []; buzones = []; cajas = []; conAvion = null; if (!Ruedas.aqui || !Mapas.ruedas()) $('hud').classList.remove('en-ruedas'); $('hud').classList.remove('en-vuelo'); rotular('SALTAR'); }); }
  };
})();
