'use strict';
// 🎓 La Academia del Futuro: el edificio, el camino de cada profesión, los títulos, los uniformes, el diploma y la paga.
// Lo que se enseña está en saberes.js y cómo se juega cada caso, en simula.js. Para una profesión nueva: una fila en SABERES y su uniforme en UNIFORMES.
// Cada camino tiene 11 pasos: clase, caso, clase, caso… y dos casos al final. Se guarda en guardado.academia.p = { profesión: { n: pasos hechos, e: [estrellas de cada caso], f: [clases por repasar] } }.
const TITULOS_A = [[0, '🌱', 'Estudiante'], [4, '🎒', 'Practicante'], [8, '⭐', 'Profesional'], [11, '👑', 'Experto']]; // [pasos, dibujo, nombre]
const UNIFORMES = { // [nombre, dibujo, camisa, pantalón, zapato, lo que lleva puesto: bata, chaleco o casco (con su color)]
  juegos: ['Creador de juegos', '🎮', 0x7a4fc9, 0x2b2e3a, 0xffd23f, { audifonos: 0xffd23f }], ia: ['Entrenador de IA', '🤖', 0x1f7fd0, 0x22304f, 0xffffff, { chaleco: 0x8fe3ff, visor: 0x3af2ff }], doctor: ['Médico investigador', '🩺', 0x18958b, 0x18958b, 0xffffff, { bata: 0xffffff }], abogado: ['Abogado', '⚖️', 0xffffff, 0x2b2e3a, 0x2b2e3a, { bata: 0x2b2340, corbata: 0xc22747 }],
  energia: ['Ingeniero de energía', '⚡', 0xffa31a, 0x35507a, 0x7a4a32, { chaleco: 0xd8ff3a, casco: 0xffffff }], robots: ['Ingeniero de robots', '🦾', 0xc23a5e, 0x3b4157, 0x2b2e3a, { chaleco: 0x8d99b5, casco: 0xffd23f }], emprende: ['Emprendedor', '💡', 0x2c8a4a, 0x22304f, 0x7a4a32, { chaleco: 0x1f3a5f, corbata: 0xffd23f }], ciber: ['Guardián digital', '🔐', 0x33458a, 0x1d2340, 0x3af2ff, { chaleco: 0x14183a, visor: 0x2fff9a }]
};
ROPA.disfraz.cosas.push(...Object.entries(UNIFORMES).map(([id, u]) => ['u_' + id, 'Uniforme: ' + u[0], PREMIO, u[1]]));
(() => {
  const { FORMAS, casco, cil } = Ropa.piezas, dos = f => [1, -1].flatMap(f);
  const pelo = look => { const p = look && look.pelo, c = ROPA.pelo.cosas.find(q => q[0] === p) || ROPA.pelo.cosas[0]; return Cuerpo.color(p, c[3]); }, corte = look => FORMAS.peinado[look && look.peinado] || FORMAS.peinado.corto;
  const piezas = q => look => [...(q.casco ? [casco(.37, 1.88, -.01, q.casco, .9), cil(.42, .44, .04, 0, 1.92, .03, q.casco, null, 22)] : corte(look)(pelo(look))),
    ...(q.bata ? [...dos(s => caja(.17, .74, .42, s * .235, 1.0, 0, q.bata, null, .05)), caja(.6, .74, .06, 0, 1.0, -.21, q.bata, null, .03)] : []), ...(q.chaleco ? [...dos(s => caja(.17, .46, .4, s * .22, 1.14, 0, q.chaleco, null, .05)), caja(.56, .46, .06, 0, 1.14, -.19, q.chaleco, null, .03)] : []),
    ...(q.corbata ? [caja(.09, .3, .04, 0, 1.2, .2, q.corbata, null, .015)] : []), ...(q.visor ? [caja(.5, .13, .08, 0, 1.79, .29, q.visor, null, .035)] : []), ...(q.audifonos ? FORMAS.cabeza.audifonos().map(p => ({ ...p, c: q.audifonos })) : [])];
  for (const [id, [, , camisa, pantalon, zapato, q]] of Object.entries(UNIFORMES)) DISFRACES['u_' + id] = { camisa, pantalon, zapato, cejas: 0x3b2a1f, piezas: piezas(q) };
})();
for (const [id, p] of Object.entries(SABERES)) {
  DE_AREA['p:' + id] = p.area;
  // Atender en la ciudad: aparece en la Oficina de Trabajos desde que se es Practicante
  OFICIOS['p_' + id] = { ico: p.ico, nombre: p.nombre, que: 'Atiende tres casos de verdad', vehiculo: p.carro, pro: id, *turno(k) {
    const N = 3; let est = 0; for (let i = 0; i < N; i++) { const s = k.sitio(70, 190), q = k.persona(s); q.llama = true; yield k.ir(s, { ico: '🙋', texto: `${q.nombre} necesita tu ayuda`, avance: i / N }); q.llama = false; const n = yield k.caso(id); est += n; k.paga(6 + n * 5); k.alegra(q, p.ico); yield k.espera(1); } return `Resolviste ${N} casos y ganaste ${est} ⭐`;
  } };
}

const Academia = (() => {
  const { cosa, boton, revuelve, uno } = Simula, $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v), PASOS = 11, ORDEN = Object.keys(SABERES);
  const IDEAS = ['Las máquinas saben responder. Las personas deciden qué vale la pena preguntar.', 'Un trabajo del futuro mezcla tres cosas: saber, crear y cuidar.', 'No hay que saberlo todo. Hay que saber aprender.', 'Equivocarse y corregir es lo que hacen los expertos todo el día.', 'Las máquinas ayudan mucho. Entender a otra persona sigue siendo cosa tuya.'];
  let J, atras = null, turno = null, voz = null;
  const datos = () => { const g = J.guardado; let a = g.academia; if (!a || typeof a !== 'object' || Array.isArray(a)) a = g.academia = {}; if (!a.p || typeof a.p !== 'object' || Array.isArray(a.p)) a.p = {}; return a; };
  const de = id => { const p = datos().p, d = p[id]; if (!d || typeof d !== 'object') return p[id] = { n: 0, e: [], f: [] }; d.n = Math.max(0, Math.min(PASOS, +d.n || 0)); if (!Array.isArray(d.e)) d.e = []; if (!Array.isArray(d.f)) d.f = []; return d; };
  const titulo = n => TITULOS_A.filter(t => n >= t[0]).pop(), paso = i => i === 10 ? ['caso', 5] : [i % 2 ? 'caso' : 'clase', i >> 1], puede = id => !!J && de(id).n >= TITULOS_A[1][0];
  const nivelDe = id => TITULOS_A.indexOf(titulo(de(id).n));

  // ---------- El edificio (lo llama Lugares.construir) ----------
  function construir({ H, malla, letrero, locales, centro, cil }) {
    const L = LUGARES.academia, [x, z] = centro(L.cuadra), y = .2, { g } = H; L.x = x; L.z = z + 16; const lado = f => [1, -1].flatMap(f), azul = 0x33458a, claro = 0xf6f8ff;
    const p = [caja(43, .08, 43, 0, .04, 0, 0xdfe6fb, null, -1), caja(11, .06, 8, 0, .09, 5, 0xffd23f, null, -1), caja(10, .08, 7, 0, .09, 5, azul, null, -1), caja(30, 8, 12, 0, 4, -13, claro, null, .15), caja(32, .9, 14, 0, 8.4, -13, azul, null, .15), caja(22, .5, 4, 0, .25, -5, 0xc9d3ea, null, -1), caja(20, .5, 2.6, 0, .6, -5.6, 0xdfe6f5, null, -1), caja(5, 5, .3, 0, 3, -6.9, azul, null, -1), caja(4.2, 4.4, .35, 0, 2.8, -6.85, 0x9fe3ff, null, -1),
      { g: new THREE.SphereGeometry(6.4, 28, 12, 0, 6.2832, 0, Math.PI / 2), p: [0, 8.8, -13], c: 0x7fd3ff }, { g: new THREE.TorusGeometry(6.5, .35, 8, 30), p: [0, 8.9, -13], c: 0xffd23f, r: [Math.PI / 2, 0, 0] }, cil(.16, .16, 3.4, 0, 16.6, -13, 0xffffff, 8), bola(.8, 0, 18.6, -13, 0xffd23f, 2), ...[0, 1].map(k => ({ g: new THREE.TorusGeometry(2, .1, 6, 26), p: [0, 18.6, -13], c: [0xee4266, 0x3a86ff][k], r: [1.2, k * 1.2 - .6, 0] })),
      ...lado(s => [cil(.55, .6, 7.4, s * 6, 4.2, -5.6, 0xffffff, 18), cil(.55, .6, 7.4, s * 10.5, 4.2, -5.6, 0xffffff, 18), caja(4.4, 3.6, .25, s * 10.8, 4.6, -6.95, 0xbfe6ff, null, -1), caja(4.4, .3, .5, s * 10.8, 2.7, -6.8, azul, null, -1)]), caja(26, .8, 3.4, 0, 8, -5.4, 0xffffff, null, .08)];
    Ciudad.edificios.push({ x0: x - 15.2, x1: x + 15.2, z0: z - 19.2, z1: z - 6.8, alto: 9 }); for (const s of [-10.5, -6, 6, 10.5]) Ciudad.arboles.push({ x: x + s, z: z - 5.6, r: .7 });
    malla(p, x, y, z); for (const [Z, a] of [[-3.6, 0], [-20.1, Math.PI]]) { const l = letrero('ACADEMIA DEL FUTURO', '#33458a', 17, 2.7); l.position.set(x, 10.4, z + Z); l.rotation.y = a; g.add(l); }
    ORDEN.forEach((id, i) => { const c = cartel(SABERES[id].ico, 1.7); c.position.set(x - 11.9 + i * 3.4, y + 13, z - 6 - Math.abs(i - 3.5) * .4); g.add(c); }); [[5.5, 1, 0x33458a, true], [-6, 2, 0x18958b, false]].forEach(([X, Z, c, largo]) => { const v = crearPersona({ camisa: c, pantalon: 0x22304f, piel: largo ? 0xb97a50 : 0xf2c39b, pelo: 0x2e221e, largo }); v.position.set(x + X, y + .1, z + Z); g.add(v); locales.gente.push(v); });
    for (const [X, Z] of [[19, 19], [-18, 14], [-18, 3]]) H.arbol(x + X, z + Z, 1); locales.push({ tipo: 'academia', nombre: L.nombre, ico: L.ico, boton: 'APRENDER', x, z: z + 5, y, r: 7, usar: () => abrir() });
    { const X = x + 13, Z = z + 5; malla([cil(3.4, 3.6, 5.4, 0, 2.7, 0, 0xf6f8ff, 20), { g: new THREE.SphereGeometry(3.6, 22, 10, 0, 6.2832, 0, Math.PI / 2), p: [0, 5.4, 0], c: azul }, caja(2.8, 3.8, .5, 0, 1.9, 3.4, 0xffd23f, null, .1), caja(2.2, 3.3, .6, 0, 1.65, 3.45, 0x9fe3ff, null, -1), bola(.4, 0, 9.2, 0, 0xffd23f, 2)], X, y, Z); const l = letrero('SALÓN DE RELIQUIAS', '#33458a', 7, 1.2); l.position.set(X, y + 4.7, Z + 3.75); g.add(l); Ciudad.arboles.push({ x: X, z: Z, r: 3.7, alto: 9 }); Edificios.puerta('academia', { x: X, z: Z + 6.6, a: 0 }); locales.unshift({ tipo: 'edificio', nombre: SALAS.academia.nombre, ico: SALAS.academia.ico, boton: 'ENTRAR', x: X, z: Z + 6, y, r: 3.4, usar: () => Edificios.entrar('academia') }); }
  }
  const marcas = () => [{ ...LUGARES.academia, tipo: 'trabajo' }];

  // ---------- Pantallas ----------
  const callar = () => { try { if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); } catch (_) { /* este teléfono no sabe leer */ } };
  function hablar(t) { try { const v = speechSynthesis.getVoices().find(q => q.localService && /^es/i.test(q.lang)); if (!v) return J.aviso('🔇 Este teléfono no tiene voz en español'); if (speechSynthesis.speaking) return callar(); const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = .92; speechSynthesis.speak(u); } catch (_) { J.aviso('🔇 Este teléfono no puede leer en voz alta'); } }
  function pantalla(t, volver, color, texto) { callar(); voz = texto || null; atras = volver; $('ac-titulo').textContent = t; $('academia').style.setProperty('--c', color || '#33458a'); $('ac-pie').textContent = ''; $('ac-pie').className = ''; const z = cosa('div', 'ac-zona'); $('ac-cuerpo').replaceChildren(z); ver('ac-voz', !!texto && typeof speechSynthesis !== 'undefined'); $('ac-volver').textContent = volver ? '⬅️' : '✖️'; $('ac-volver').setAttribute('aria-label', volver ? 'Volver' : 'Cerrar'); ver('academia', true); $('ac-cuerpo').scrollTop = 0; return z; }
  const di = (t, c = '') => { $('ac-pie').textContent = t; $('ac-pie').className = c; }, cerrar = () => { callar(); const f = turno; turno = null; ver('academia', false); return f; };

  function abrir() {
    J.soltar(); const z = pantalla('🎓 Academia del Futuro', null), l = cosa('div', 'ac-lista'); z.append(cosa('p', 'ac-idea', uno(IDEAS)), l);
    for (const id of ORDEN) { const S = SABERES[id], n = de(id).n, t = titulo(n), b = boton('', 'ac-prof', () => { Sonido.aro(); camino(id); }), w = cosa('span'), barra = cosa('i'), u = cosa('u'); u.style.width = n / PASOS * 100 + '%'; barra.append(u); w.append(cosa('b', '', S.nombre), cosa('small', '', S.que), barra); b.style.setProperty('--c', S.color); b.append(cosa('em', '', S.ico), w, cosa('strong', '', t[1])); b.setAttribute('aria-label', `${S.nombre}. ${t[2]}`); l.append(b); }
  }
  function camino(id, mira) {
    const S = SABERES[id], d = de(id), t = titulo(d.n), sig = TITULOS_A.find(q => q[0] > d.n), z = pantalla(`${S.ico} ${S.nombre}`, abrir, S.color), f = cosa('div', 'ac-futuro'); [['🤖 La máquina ayuda a', S.futuro[0]], ['🧑 Tú te encargas de', S.futuro[1]]].forEach(([a, b]) => { const q = cosa('div'); q.append(cosa('b', '', a), cosa('span', '', b)); f.append(q); });
    const tit = cosa('p', 'ac-rango', `${t[1]} ${t[2]}${sig ? ` · ${sig[0] - d.n === 1 ? 'falta 1 paso' : `faltan ${sig[0] - d.n} pasos`} para ${sig[2]} ${sig[1]}` : ' · ¡Terminaste el camino!'}`), l = cosa('ol', 'ac-camino'); let hoy = null;
    for (let i = 0; i < PASOS; i++) { const [que, k] = paso(i), si = i < d.n, abierto = i <= d.n, b = boton('', 'ac-paso ' + que + (si ? ' hecho' : abierto ? ' hoy' : ' cerrado'), () => { if (!abierto) { Sonido.no(); return di('Primero termina el paso anterior'); } Sonido.aro(); que === 'clase' ? clase(id, k) : caso(id, k); }); b.append(cosa('em', '', !abierto ? '🔒' : que === 'clase' ? '📖' : '🧪'), cosa('b', '', que === 'clase' ? S.clases[k][0] : S.casos[k][0]), cosa('small', '', que === 'clase' ? si ? '✅' : 'Clase' : si ? '⭐'.repeat(d.e[k] || 1) : 'Caso')); if (!abierto) b.setAttribute('aria-disabled', 'true'); if (i === d.n) hoy = b; const li = cosa('li'); li.append(b); l.append(li); }
    const mas = cosa('div', 'fila ac-mas'); if (d.n >= TITULOS_A[1][0]) mas.append(boton('🚗 Atender en la ciudad', 'grande', () => { ver('academia', false); Trabajos.empezar('p_' + id); }), boton('🎲 Caso sorpresa', 'ficha boton', () => sorpresa(id))); if (d.n >= TITULOS_A[2][0]) mas.append(boton('👔 Ponerme el uniforme', 'ficha boton', () => { J.guardado.look.disfraz = 'u_' + id; J.vestir(); J.guardar(); Sonido.compra(); di('👔 ¡Te queda muy bien!', 'bien'); }), boton('📜 Mi diploma', 'ficha boton', () => diploma(id)));
    z.append(tit, f, mas, l); if (hoy && (mira || d.n > 2)) hoy.scrollIntoView({ block: 'center' });
  }

  // ---------- Una clase: tres ideas, algo más para curiosos y dos preguntas ----------
  function clase(id, k) {
    const S = SABERES[id], [t, ideas, mas, preg] = S.clases[k]; let i = 0;
    const idea = () => { const [ico, x] = ideas[i], z = pantalla(`📖 ${t}`, i ? () => { i--; idea(); } : () => camino(id), S.color, x), c = cosa('div', 'ac-idea-g'); c.append(cosa('em', '', ico), cosa('p', '', x)); const pts = cosa('div', 'ac-puntos'); ideas.forEach((_, q) => pts.append(cosa('i', q <= i ? 'si' : ''))); z.append(c, pts, boton(i < 2 ? 'Seguir ▶' : '¡Entendido! ▶', 'grande', () => { Sonido.aro(); if (++i < 3) return idea(); curiosa(); })); };
    const curiosa = () => { const z = pantalla(`📖 ${t}`, () => { i = 2; idea(); }, S.color, mas), c = cosa('div', 'ac-curiosa'), v = boton('🔭 Para mentes curiosas', 'ficha boton', () => { v.replaceWith(cosa('p', '', mas)); Sonido.estrella(); }); c.append(v); z.append(cosa('p', 'ac-idea', '¿Quieres saber un secreto más, o vamos a las preguntas?'), c, boton('Preguntas ▶', 'grande', () => preguntas(id, preg.map(q => [k, q]), fallos => finClase(id, k, fallos), `📖 ${t}`, () => curiosa()))); };
    idea();
  }
  // Hace las preguntas una por una. Si falla, se explica y se intenta otra vez. listas: [[clase, pregunta]…]
  function preguntas(id, l, fin, t, volver) {
    let i = 0, fallos = 0; const S = SABERES[id];
    const una = () => {
      if (i >= l.length) return fin(fallos); const [k, [q, bien, m1, m2, por]] = l[i], z = pantalla(t, volver, S.color, `${q} ${[bien, m1, m2].join('. ')}`), o = cosa('div', 'ac-ops'); let mal = 0, ya = false; z.append(cosa('small', 'si-cuenta', `Pregunta ${i + 1} de ${l.length}`), cosa('p', 'ac-pregunta', q), o);
      revuelve([bien, m1, m2]).forEach(x => o.append(boton(x, 'si-opcion', e => { const b = e.currentTarget; if (ya || b.disabled) return; if (x !== bien) { mal++; fallos++; b.disabled = true; b.classList.add('mal'); Sonido.no(); return di('💡 Esa no. Piensa en lo que viste en la clase', 'mal'); } ya = true; b.classList.add('bien'); Sonido.estrella(); di('✅ ' + por, 'bien'); Aprende.anota(J.guardado, 'p:' + id, mal ? mal > 1 ? 0 : .6 : 1); const d = de(id); if (mal) { if (!d.f.includes(k)) d.f.push(k); } else d.f = d.f.filter(v => v !== k); J.guardar(); i++; const s = boton('Seguir ▶', 'grande', una); z.append(s); s.scrollIntoView({ block: 'nearest' }); })));
    }; una();
  }
  function finClase(id, k, fallos) {
    const S = SABERES[id], nuevo = de(id).n === k * 2, m = paga(id, { minutos: 1.5, dificultad: 1, gano: true }, nuevo), z = pantalla('👏 ¡Clase terminada!', () => camino(id, true), S.color), c = cosa('div', 'ac-casa'); c.append(cosa('b', '', '🏠 Para probar en la vida real'), cosa('p', '', S.clases[k][4])); Sonido.fanfarria(); z.append(cosa('b', 'ac-premio', `+${m} 🪙`), c); siguiente(id, z, nuevo ? avanza(id) : null);
  }

  // ---------- Un caso ----------
  function caso(id, k, opc = {}) {
    const S = SABERES[id], [t, juego, n, lista] = S.casos[k], nivel = opc.nivel || n, c = Simula.crea(juego, nivel, opc.lista || lista), z = pantalla(`🧪 ${opc.titulo || t}`, opc.volver || (() => camino(id, true)), S.color, c.pide); z.classList.add('j-' + juego); if (c.pide) z.append(cosa('p', 'si-pide', c.pide)); let listo = false;
    Simula.J[juego].monta(z, c, { di, fin(est, nota) { if (listo || !z.isConnected) return; listo = true; Aprende.anota(J.guardado, 'p:' + id, [0, 0, .6, 1][est]); if (opc.fin) return opc.fin(est, nota); finCaso(id, k, est, nota, opc.libre); } });
  }
  function finCaso(id, k, est, nota, libre) {
    const S = SABERES[id], d = de(id), pasa = est > 1 || !['decide', 'negocio'].includes(S.casos[k][1]), i = k < 5 ? k * 2 + 1 : 10, nuevo = !libre && pasa && d.n === i, m = paga(id, { minutos: 2, dificultad: Math.min(3, 1 + (k >> 1)), puesto: 3 - est }, nuevo); if (!libre) d.e[k] = Math.max(d.e[k] || 0, est);
    const z = pantalla(pasa ? '👏 ¡Caso resuelto!' : '💪 ¡Casi lo logras!', () => camino(id, true), S.color); z.append(cosa('b', 'ac-estrellas', '⭐'.repeat(est) + '☆'.repeat(3 - est)), cosa('p', 'ac-idea', nota), cosa('b', 'ac-premio', `+${m} 🪙`)); est > 1 ? Sonido.fanfarria() : Sonido.aro(); siguiente(id, z, nuevo ? avanza(id) : null, est < 3 || libre ? () => libre ? sorpresa(id) : caso(id, k) : null, libre);
  }
  // La primera vez de cada paso paga completa; repetir pasa por los frenos del día
  function paga(id, q, nuevo) { const o = { ...q, que: 'aca:' + id, tipo: 'pensar' }, m = nuevo ? Economia.base(o) : Economia.premio(J.guardado, o); J.ganar(m); Niveles.sumar('academia', nuevo ? 35 : 15); return m; }
  // Sube un paso. Si cambia de título, entrega el premio y lo devuelve
  function avanza(id) { const d = de(id), antes = nivelDe(id); d.n = Math.min(PASOS, d.n + 1); const n = nivelDe(id); if (n > antes) { const g = Economia.LOGRO[['', 'chico', 'medio', 'grande'][n]]; J.guardado.diamantes = (J.guardado.diamantes || 0) + g; if (n >= 2) { const u = 'disfraz:u_' + id; J.guardado.ropa = J.guardado.ropa || []; if (!J.guardado.ropa.includes(u)) J.guardado.ropa.push(u); } J.guardar(); return [n, g]; } J.guardar(); return null; }
  function siguiente(id, z, sube, otra, libre) {
    J.guardar(); if (sube) { const [n, g] = sube, t = TITULOS_A[n], c = cosa('div', 'ac-sube'); c.append(cosa('em', '', t[1]), cosa('b', '', `¡Ahora eres ${t[2]}!`), cosa('span', '', `+${g} 💎 ${['', '· Ya puedes atender casos en la ciudad', '· Ganaste el uniforme y el diploma', '· Se abrieron los casos en modo genio'][n]}`)); z.prepend(c); const o = J.carro || J.jugador; J.estallido(o.x, 3, o.z, J.FIESTA, 26); }
    const f = cosa('div', 'fila'), d = de(id); if (otra) f.append(boton(libre ? '🎲 Otro caso' : '🔁 Otra vez', 'ficha boton', otra)); if (d.n < PASOS && !libre) f.append(boton('Siguiente paso ▶', 'grande', () => { const [q, k] = paso(d.n); q === 'clase' ? clase(id, k) : caso(id, k); })); f.append(boton('🗺️ Ver el camino', 'ficha boton', () => camino(id, true))); z.append(f);
  }
  // Un caso de los que ya se saben. El Experto los recibe en modo genio
  const EXTRA = { abogado: ['perro', 'cancha', 'invento', 'dibujo'] }, GENIO = ['bloques', 'entrena', 'examen', 'energia', 'circuito', 'negocio', 'cifra'];
  function azar(id) { const S = SABERES[id], d = de(id), hechos = Math.max(1, d.n === PASOS ? 6 : d.n >> 1), k = Math.floor(Math.random() * hechos), j = S.casos[k][1]; return [k, { nivel: d.n === PASOS && GENIO.includes(j) ? 7 : 0, lista: j === 'caso' && d.n === PASOS ? uno(EXTRA.abogado) : 0 }]; }
  function sorpresa(id) { const [k, o] = azar(id); caso(id, k, { ...o, libre: true, titulo: o.nivel ? 'Modo genio' : 'Caso sorpresa' }); }
  // La usa un turno de trabajo: resuelve un caso y devuelve las estrellas
  function atender(id, f) { const [k, o] = azar(id); turno = f; J.soltar(); caso(id, k, { ...o, titulo: 'Tu cliente', volver: () => { const g = cerrar(); if (g) g(1); }, fin(est, nota) { const z = pantalla('👏 ¡Cliente feliz!', null, SABERES[id].color); atras = () => { const g = cerrar(); if (g) g(est); }; z.append(cosa('b', 'ac-estrellas', '⭐'.repeat(est) + '☆'.repeat(3 - est)), cosa('p', 'ac-idea', nota), boton('Seguir ▶', 'grande', () => atras())); Sonido.estrella(); } }); }
  // Lo abre el búho: tres preguntas de clases ya vistas, empezando por las que costaron
  function repaso(id) {
    J.soltar(); const d = de(id), vistas = Math.min(5, Math.ceil(d.n / 2)); if (!vistas) return camino(id); const l = revuelve([...Array(vistas)].flatMap((_, k) => SABERES[id].clases[k][3].map(q => [k, q]))).sort((a, b) => d.f.includes(b[0]) - d.f.includes(a[0])).slice(0, 3);
    preguntas(id, l, () => { const m = paga(id, { minutos: 1, dificultad: 1, gano: true }, false), z = pantalla('🦉 ¡Buen repaso!', () => camino(id), SABERES[id].color); Sonido.fanfarria(); z.append(cosa('b', 'ac-premio', `+${m} 🪙`), cosa('p', 'ac-idea', 'Repasar es como regar una planta: lo que aprendiste crece.'), boton('🗺️ Ver el camino', 'grande', () => camino(id))); }, '🦉 Repaso del búho', () => camino(id));
  }
  function diploma(id) { const S = SABERES[id], d = de(id), t = titulo(d.n), z = pantalla('📜 Mi diploma', () => camino(id), S.color), c = cosa('div', 'ac-diploma'), e = d.e.reduce((s, v) => s + (+v || 0), 0); c.append(cosa('em', '', S.ico), cosa('small', '', 'La Academia del Futuro de Dylandia reconoce a'), cosa('b', 'nombre', J.guardado.nombre || 'Un gran estudiante'), cosa('span', '', `${t[1]} ${t[2]}`), cosa('b', '', S.nombre), cosa('small', '', `${e} de 18 estrellas · Aprendió, probó, se equivocó y volvió a intentar`)); z.append(c); Sonido.fanfarria(); }

  return { hoja: { pantalla, di, cerrar }, PASOS, ORDEN, construir, marcas, abrir, camino, repaso, atender, puede, titulo, paso, de, avanza, get hablando() { return voz; },
    preparar(j) { J = j; $('ac-volver').onclick = () => { Sonido.aro(); if (atras) atras(); else cerrar(); }; $('ac-voz').onclick = () => voz && hablar(voz); Paneles.alCerrar('academia', () => { callar(); if (turno) { turno = null; Trabajos.parar(true); } }); } };
})();
