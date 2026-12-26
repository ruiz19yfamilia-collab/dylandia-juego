'use strict';
// 💡 El árbitro de la Gran Trivia: rondas, tiempos, puntos, rachas, comodines, equipos y premio. Lo usan el servidor (con amigos) y el teléfono (jugando solo).
// Las preguntas están en preguntas.js y cómo se ve, en concurso.js. Una dificultad o una duración nueva es una fila en NIVELES o en DURAS.
// La respuesta correcta y lo que escogió cada uno solo viajan cuando ya se acabó el tiempo.
const Trivia = (() => {
  const nodo = typeof module !== 'undefined', reglas = nodo ? require('./reglas.js') : Reglas, P = nodo ? require('./preguntas.js') : Preguntas, rivales = () => (nodo ? require('./desafios.js') : Desafios).RIVALES, ID = 'd_trivia';
  const NIVELES = [ // [id, dibujo, nombre, para quién, segundos por pregunta, monedas por pregunta para quien gana]
    ['facil', '🌱', 'Fácil', 'Para empezar', 22, 10], ['medio', '⭐', 'Medio', 'Para pensar', 20, 16], ['dificil', '🔥', 'Difícil', 'Para los que saben', 20, 24], ['experto', '👑', 'Experto', '¡Todo un reto!', 22, 34]
  ];
  const DURAS = [['corta', '⚡', 'Corta', 8], ['normal', '🎯', 'Normal', 12], ['larga', '🏆', 'Larga', 20]], MODOS = [['versus', '⚔️', 'Todos contra todos', 'Cada quien suma sus puntos'], ['equipos', '🔴🔵', 'Rojos contra azules', 'Se arman dos equipos'], ['juntos', '🤝', 'Juntos contra robots', 'Todos en el mismo equipo']];
  // Comodines: uno de cada uno por partida. mitad: quita dos falsas. otra: si falla, puede intentar otra vez. doble: esa pregunta vale el doble
  const COMODINES = [['mitad', '✂️', 'Mitad'], ['otra', '🛡️', 'Otra vez'], ['doble', '✨', 'Doble']], SEGURO = [['😌', 'Tranquilo', 1], ['😎', 'Seguro', 2], ['🤩', 'Segurísimo', 3]];
  // Las rondas especiales. Cada cuatro preguntas hay tabla y cambia la ronda
  const RONDAS = { normal: ['🎡', 'Ronda de la ruleta', 'La ruleta escoge la materia', 1, 1], rayo: ['⚡', 'Ronda relámpago', 'Hay menos tiempo, ¡y vale más!', .6, 1.5], doble: ['💰', 'Ronda dorada', '¡Todo vale el doble!', 1, 2], dibujo: ['🖼️', 'Ronda de dibujos', 'Mira bien el dibujo antes de responder', 1, 1] };
  const BASE = 100, RAPIDO = 50, RACHA = [0, 0, 10, 20, 30, 40, 50], CADA = 4;
  reglas.JUEGOS.push({ id: ID, ico: '💡', nombre: 'Gran Trivia', texto: 'Preguntas de todas las materias. ¡Gana el que más sume!', color: 0xffc21a, olim: true, trivia: true, dura: 600 });
  const entre = (v, a, b) => Math.max(a, Math.min(b, v)), de = (T, id, def) => Math.max(0, T.findIndex(q => q[0] === id)) || (T.some(q => q[0] === id) ? 0 : def);
  // Lo que se escogió antes de jugar: ['facil', 'normal', 'versus', 'todas']. Todo lo que no se entienda queda en lo normal
  function opciones(l) { l = Array.isArray(l) ? l : []; return { n: de(NIVELES, l[0], 0), d: de(DURAS, l[1], 1), modo: MODOS.some(q => q[0] === l[2]) ? l[2] : 'versus', mat: P.materia(l[3]) ? l[3] : 'todas' }; }
  const quien = g => [...g.jug, ...g.riv.map(r => r.id)], recientes = new Set(); // en el servidor: para no repetir entre partidas
  const revuelve = (l, z) => l.map(q => [z(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]);

  // corto: segundos por pregunta (solo en las pruebas). nivel: qué tan buenos son los robots (0 a 4)
  function crear(id, jug, t, azar = Math.random, corto = 0, op = [], nivel = 2, vistas = recientes) {
    if (id !== ID || !jug.length) return null; const o = opciones(op), N = DURAS[o.d][3]; if (vistas === recientes && recientes.size > 330) recientes.clear();
    // Cuántos robots: jugando cada quien por su lado, hasta completar cuatro. En equipos, para que los dos tengan los mismos
    const n = jug.length, modo = o.modo === 'juntos' && n < 2 ? 'equipos' : o.modo, robots = modo === 'versus' ? Math.max(0, 4 - n) : modo === 'juntos' ? Math.max(2, n) : n < 4 ? 4 - n : n % 2, T = rivales().length, nombres = revuelve(Array.from({ length: T }, (_, i) => i), azar);
    const g = { id, olim: true, trivia: true, o, modo, N, jug: [...jug], azar, corto, vistas, ini: t, i: -1, nivel: entre(Math.floor(nivel) || 0, 0, 4), riv: Array.from({ length: Math.min(robots, 8) }, (_, k) => ({ id: -1 - nombres[k % T] - (k >= T ? T : 0), extra: [.08, 0, -.1][k % 3] })), p: {}, bien: {}, racha: {}, mejor: {}, com: {}, eq: {}, listos: [], r: {} };
    for (const q of quien(g)) { g.p[q] = g.bien[q] = g.racha[q] = g.mejor[q] = g.com[q] = 0; }
    if (modo === 'juntos') { for (const q of g.jug) g.eq[q] = 0; for (const r of g.riv) g.eq[r.id] = 1; } else if (modo === 'equipos') { const l = revuelve(g.jug, azar), a = [0, 0]; for (const q of l) { const e = a[0] <= a[1] ? 0 : 1; g.eq[q] = e; a[e]++; } for (const r of g.riv) { const e = a[0] <= a[1] ? 0 : 1; g.eq[r.id] = e; a[e]++; } }
    // Qué materia toca en cada pregunta: pasan todas antes de repetir. Y qué ronda es cada grupo de cuatro
    const m = []; while (m.length < N) m.push(...revuelve(P.MATERIAS.map(q => q[0]), azar)); g.mat = o.mat === 'todas' ? m.slice(0, N) : Array(N).fill(o.mat);
    const R = Math.ceil(N / CADA), medio = revuelve(['rayo', 'dibujo', 'normal'], azar); g.ron = Array.from({ length: R }, (_, i) => i === 0 ? 'normal' : i === R - 1 ? 'doble' : medio[(i - 1) % 3]);
    g.f = 'aviso'; g.hasta = t + 15000 * (corto ? .4 : 1); g.fin = t + 9e6; return g;
  }
  const ronda = g => g.ron[Math.floor(Math.max(0, g.i) / CADA)], final = g => g.i === g.N - 1, pon = (g, f, t, ms) => { g.f = f; g.listos = []; g.t0 = t; g.hasta = t + ms * (g.corto ? .5 : 1); };
  function gira(g, t) { // la ruleta escoge la materia y se prepara la pregunta
    g.i++; g.r = {}; g.q = null; const R = ronda(g), n = g.o.n + 1; let m = g.mat[g.i]; if (R === 'dibujo' && g.o.mat === 'todas') m = g.azar() < .5 ? 'geo' : g.i % 2 ? 'ingles' : 'geo';
    for (let k = 0; k < 14; k++) { const q = P.saca(m, n, g.azar, g.vistas); g.q = q; if (R !== 'dibujo' || q.img || g.o.mat !== 'todas') break; }
    const mal = revuelve([0, 1, 2, 3].filter(k => k !== g.q.ok), g.azar); g.fuera = mal.slice(0, 2); for (const id of quien(g)) g.r[id] = { v: -1, ms: 0, va: 1, mitad: 0, doble: 0, otra: 0, no: -1, g: 0 }; pon(g, 'ruleta', t, 3200);
  }
  function pregunta(g, t) {
    const seg = g.corto || NIVELES[g.o.n][4] * RONDAS[ronda(g)][3] + Math.max(0, g.q.t.length - 50) * .07; g.seg = seg; g.f = 'pregunta'; g.listos = []; g.t0 = t; g.hasta = t + seg * 1000;
    const sabe = [.42, .52, .62, .72, .82][g.nivel] - g.o.n * .03; for (const r of g.riv) { r.t = t + seg * 1000 * (.25 + g.azar() * .5); r.v = g.azar() < sabe + r.extra ? g.q.ok : revuelve([0, 1, 2, 3].filter(k => k !== g.q.ok), g.azar)[0]; }
  }
  function responde(g, id, v, t) { const r = g.r[id]; if (r.v >= 0) return false; if (v !== g.q.ok && r.otra === 1) { r.otra = 2; r.no = v; return true; } r.v = v; r.ms = t - g.t0; return true; }
  function califica(g, t) {
    const X = RONDAS[ronda(g)][4]; for (const id of quien(g)) {
      const r = g.r[id]; if (r.v === g.q.ok) { const k = g.racha[id] = g.racha[id] + 1; g.mejor[id] = Math.max(g.mejor[id], k); g.bien[id]++; r.g = Math.round((BASE + RAPIDO * entre(1 - r.ms / (g.seg * 1000), 0, 1) * (r.no >= 0 ? 0 : 1) + RACHA[Math.min(6, k)]) * X * (r.doble ? 2 : 1) * (final(g) ? r.va : 1)); }
      else { g.racha[id] = 0; r.g = final(g) && r.va > 1 ? -Math.min(g.p[id], (r.va - 1) * BASE) : 0; } g.p[id] += r.g;
    } pon(g, 'respuesta', t, g.q.dato ? 7000 : 5200);
  }
  const suma = g => { const s = [0, 0]; for (const id of quien(g)) if (g.eq[id] >= 0) s[g.eq[id]] += g.p[id]; return s; };
  // Orden final. En equipos van primero los del equipo que ganó
  const orden = g => { const s = suma(g), eq = g.modo !== 'versus'; return quien(g).sort((a, b) => (eq ? s[g.eq[b]] - s[g.eq[a]] || g.eq[a] - g.eq[b] : 0) || g.p[b] - g.p[a] || g.bien[b] - g.bien[a]).map(id => [id, g.p[id]]); };
  function paso(g, t) {
    const todos = g.jug.every(i => g.listos.includes(i));
    if (g.f === 'aviso' || g.f === 'tabla') { if (todos && g.hasta - t > 900) { g.hasta = t + 900; return true; } if (t < g.hasta) return false; sigue(g, t); return true; }
    if (g.f === 'ruleta') { if (t < g.hasta) return false; if (final(g)) pon(g, 'seguro', t, 11000); else pregunta(g, t); return true; }
    if (g.f === 'seguro') { if (todos && g.hasta - t > 700) { g.hasta = t + 700; return true; } if (t < g.hasta) return false; for (const r of g.riv) g.r[r.id].va = 1 + Math.floor(g.azar() * 3); pregunta(g, t); return true; }
    if (g.f === 'pregunta') {
      let c = false; for (const r of g.riv) if (g.r[r.id].v < 0 && t >= r.t) { responde(g, r.id, r.v, t); c = true; } const ya = g.jug.every(i => g.r[i].v >= 0); if (ya && g.hasta - t > 700) { for (const r of g.riv) if (g.r[r.id].v < 0) responde(g, r.id, r.v, Math.round(Math.max(t, r.t))); g.hasta = t + 700; c = true; } // si ya respondieron todos no hay que esperar
      if (t >= g.hasta) { califica(g, t); return true; } return c;
    }
    if (g.f === 'respuesta') { if (todos && t - g.t0 > 1200) g.hasta = Math.min(g.hasta, t); if (t < g.hasta) return false; if (final(g)) { pon(g, 'podio', t, 30000); g.hasta = t + 30000; } else if ((g.i + 1) % CADA === 0) pon(g, 'tabla', t, 9000); else gira(g, t); return true; }
    return t >= g.hasta ? 'fin' : false;
  }
  const sigue = (g, t) => gira(g, t);
  // k: 1 = respuesta (0 a 3), 2 = listo para seguir, 3 = comodín (0 a 2), 4 = qué tan seguro está en la última (0 a 2)
  function tocar(g, id, k, v, t = Date.now()) {
    if (!g.jug.includes(id) || !Number.isInteger(k) || !Number.isInteger(v) || v < 0) return false;
    if (k === 2) { if (!['aviso', 'tabla', 'respuesta'].includes(g.f) || v !== Math.max(0, g.i) || g.listos.includes(id)) return false; g.listos.push(id); return true; }
    if (k === 4) { if (g.f !== 'seguro' || v > 2 || g.listos.includes(id)) return false; g.r[id].va = SEGURO[v][2]; g.listos.push(id); return true; }
    if (g.f !== 'pregunta' || t >= g.hasta || g.r[id].v >= 0) return false;
    if (k === 1) { if (v > 3 || v === g.r[id].no || (g.r[id].mitad && g.fuera.includes(v))) return false; return responde(g, id, v, t); }
    if (k === 3) { if (v > 2 || g.com[id] & 1 << v) return false; g.com[id] |= 1 << v; g.r[id][COMODINES[v][0]] = 1; return true; }
    return false;
  }
  function quitar(g, id) { // en equipos, un robot sigue por quien se fue: así el equipo no pierde sus puntos
    if (!g.jug.includes(id)) return; g.jug = g.jug.filter(i => i !== id); g.listos = g.listos.filter(i => i !== id); const T = rivales().length;
    if (g.modo !== 'versus' && g.jug.length) { let n = -1; while (g.riv.some(r => r.id === n)) n--; if (n >= -2 * T) { g.riv.push({ id: n, extra: 0, t: 0, v: g.q ? g.q.ok : 0 }); for (const k of ['p', 'bien', 'racha', 'mejor', 'com', 'eq', 'r']) if (g[k][id] !== undefined) g[k][n] = g[k][id]; } }
    for (const k of ['p', 'bien', 'racha', 'mejor', 'com', 'eq', 'r']) delete g[k][id];
  }
  // Cuánto gana cada uno. El primero (o el equipo que gana) se lleva todo; los demás, una parte. Quien no responde casi nada recibe menos
  function premio(o, gano, puesto, bien, solo) { const N = DURAS[o.d][3], tope = N * NIVELES[o.n][5], k = gano ? 1 : [0, .55, .4, .3][Math.min(3, puesto)] || .3; return Math.max(5, Math.round(tope * k * (.35 + .65 * Math.min(1, bien / N * 1.35)) * (solo ? .8 : 1))); }
  // Cada jugador: [id, puntos, equipo, racha, comodines usados, ya respondió, aciertos, …y al calificar: lo que escogió, lo que ganó]
  function ver(g, id, t) {
    const fin = g.f === 'respuesta' || g.f === 'podio' || (g.f === 'tabla'), hay = g.q && g.f !== 'aviso', p = g.f === 'pregunta' || g.f === 'respuesta';
    return { j: g.id, ini: g.ini, f: g.f, i: g.i, n: g.N, o: [NIVELES[g.o.n][0], DURAS[g.o.d][0], g.modo, g.o.mat], ro: ronda(g), rs: g.ron[Math.floor(Math.max(0, g.i) / CADA) + 1] || '', s: Math.max(0, Math.ceil((g.hasta - t) / 1000)), ms: Math.max(0, Math.round(g.hasta - t)), seg: g.f === 'pregunta' ? g.seg : 0, li: g.listos,
      ...(hay ? { m: g.q.m } : {}), ...(p ? { q: { t: g.q.t, img: g.q.img, o: g.q.o }, x: g.fuera } : {}), ...(g.f === 'respuesta' ? { ok: g.q.ok, dato: g.q.dato } : {}), ...(g.modo !== 'versus' ? { e: suma(g) } : {}),
      l: quien(g).map(i => { const r = g.r[i]; return [i, g.p[i], g.eq[i] ?? -1, g.racha[i], g.com[i], r ? (r.v >= 0 ? 1 : 0) : 0, g.bien[i], ...(p && r ? [[r.mitad, r.otra, r.doble, r.no, r.va], ...(fin ? [r.v, r.g] : [])] : [])]; }), ...(g.f === 'podio' ? { or: orden(g), mj: quien(g).map(i => [i, g.mejor[i]]) } : {}) };
  }
  return { ID, NIVELES, DURAS, MODOS, COMODINES, SEGURO, RONDAS, CADA, opciones, crear, paso, tocar, quitar, ver, orden, suma, premio, gano: () => true };
})();
if (typeof module !== 'undefined') module.exports = Trivia;
