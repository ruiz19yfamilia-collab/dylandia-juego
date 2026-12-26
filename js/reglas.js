'use strict';
// Las reglas de los juegos en familia. Las usa el servidor, que es el árbitro; el navegador solo lee la lista JUEGOS.
// Para un juego nuevo: una fila en JUEGOS, su función en PASOS (qué pasa cada 0,2 segundos) y cómo se ve, en familia.js.
const Reglas = (() => {
  const JUEGOS = [
    { id: 'j_estrella', ico: '⭐', nombre: 'Atrapa la estrella', dura: 180, texto: 'Lleva la estrella y suma puntos. ¡Los demás te la quitan si te alcanzan!' },
    { id: 'j_escondidas', ico: '🙈', nombre: 'Escondidas', dura: 200, texto: 'Uno cuenta y los demás se esconden. Al que encuentran, ayuda a buscar' },
    { id: 'j_tesoros', ico: '💎', nombre: 'Lluvia de tesoros', dura: 150, texto: 'Salen tesoros por todas partes. ¡Gana quien recoja más!' },
    { id: 'j_esquinas', ico: '🎨', nombre: 'Pinta las esquinas', dura: 150, texto: 'Pasa por las esquinas para pintarlas de tu color, también las de los demás' },
    { id: 'j_globos', ico: '🎈', nombre: 'Globos en equipo', dura: 150, equipo: true, texto: 'Todos juntos: revienten todos los globos antes de que se acabe el tiempo' },
    { id: 'j_semaforo', ico: '🚦', nombre: 'Luz verde, luz roja', dura: 120, texto: 'Con la luz verde muévete y suma. Con la roja, ¡quieto como estatua!' },
    { id: 'j_congela', ico: '🧊', nombre: 'Congelados', dura: 180, texto: 'Uno la lleva y congela. ¡Los demás descongelan a sus amigos tocándolos!' },
    { id: 'j_respuesta', ico: '🎯', nombre: 'Corre a la respuesta', dura: 160, texto: 'Lee la pregunta y corre hasta el círculo de la respuesta correcta' },
    { id: 'j_estaciones', ico: '🚂', nombre: 'Todos a bordo', dura: 180, equipo: true, texto: 'Lleguen todos juntos a cada estación antes de que se acabe el tiempo' },
    { id: 'j_letras', ico: '🔤', nombre: 'La palabra perdida', dura: 240, equipo: true, texto: 'Las letras se regaron por el mapa. ¡Recójanlas en orden!' },
    // Retos para pensar juntos (reto: true). Se juegan en pantalla, sin moverse, y se ven en retosfamilia.js
    { id: 'r_equipo', ico: '🤝', nombre: 'Todos piensan', reto: true, equipo: true, dura: 60, texto: 'La misma pregunta para todos. Hablen y escojan juntos la misma respuesta' },
    { id: 'r_memoria', ico: '📸', nombre: 'Memoria en equipo', reto: true, equipo: true, dura: 60, texto: 'Miren la fila de dibujos antes de que se esconda. ¿Quién se acuerda?' },
    { id: 'r_orden', ico: '🔢', nombre: 'En orden', reto: true, equipo: true, dura: 60, texto: 'Cada uno tiene un número. Toquen el botón del menor al mayor' },
    { id: 'r_igual', ico: '💞', nombre: '¿Pensamos igual?', reto: true, equipo: true, dura: 40, texto: 'Escojan lo mismo sin decirse nada. ¿Qué tanto se conocen?' },
    { id: 'r_pistas', ico: '🕵️', nombre: 'Detectives en equipo', reto: true, equipo: true, dura: 60, texto: 'Cada uno recibe una pista distinta. ¡Cuéntensela para descubrir quién fue!' },
    { id: 'r_suma', ico: '➕', nombre: 'Suma secreta', reto: true, equipo: true, dura: 75, texto: 'Cada uno pone un número. Entre todos tienen que llegar a la suma' },
    { id: 'r_saber', ico: '🏆', nombre: 'Gran concurso', reto: true, dura: 45, texto: 'Preguntas para cada uno según su nivel. Así juegan parejo grandes y chicos' }
  ];
  const CUENTA = 40, ficha = id => JUEGOS.find(q => q.id === id), PASO_C = 70, lado = i => (i - 3.5) * PASO_C;
  const MEGA = [[0, 60], [0, -110], [0, 180], [-150, 80], [-150, 160], [-270, -60], [-270, 20], [150, 60], [150, 130], [262, 80], [262, 150], [-100, 292], [110, 292], [-220, 292], [220, 292], [-80, -296], [90, -296], [200, -296], [-75, 150], [75, -20]];
  const dist = (a, x, z) => Math.hypot(a.x - x, a.z - z);
  // Un lugar en la calle (o en la Megapista) que no quede encima de otro
  function sitio(g, usados = []) {
    let q = null; for (let i = 0; i < 12; i++) { const n = () => lado(1 + Math.floor(g.azar() * 6)); q = g.ciudad === 'f_mega' ? MEGA[Math.floor(g.azar() * MEGA.length)] : g.azar() < .5 ? [n(), n() + 35] : [n() + 35, n()]; if (!usados.some(u => Math.hypot(u[1] - q[0], u[2] - q[1]) < 30)) break; } return q;
  }
  const llenar = (g, n) => { while (g.l.length < n) { const [x, z] = sitio(g, g.l); g.l.push([++g.k, x, z]); } };
  const suma = (g, id, n) => { g.p[id] = (g.p[id] || 0) + n; };
  const PALABRAS_F = [ // [dibujo, palabra] para La palabra perdida: primero cortas y luego largas
    [['🌙', 'LUNA'], ['🐱', 'GATO'], ['🏠', 'CASA'], ['🦆', 'PATO'], ['🌹', 'ROSA'], ['🐻', 'OSO'], ['🚢', 'BARCO'], ['☀️', 'SOL']],
    [['🐯', 'TIGRE'], ['🧀', 'QUESO'], ['🍇', 'UVAS'], ['👑', 'CORONA'], ['🚲', 'BICI'], ['🐴', 'CABALLO'], ['🌳', 'BOSQUE'], ['🐰', 'CONEJO']],
    [['🦋', 'MARIPOSA'], ['🐘', 'ELEFANTE'], ['🍓', 'FRESAS'], ['🐢', 'TORTUGA'], ['🚀', 'COHETE'], ['🌻', 'GIRASOL'], ['🌵', 'CACTUS'], ['🎈', 'GLOBOS']]
  ];
  // Letras de una palabra regadas por el mapa; w: [dibujo, palabra], i: cuántas llevan
  function ponerPalabra(g) { const l = PALABRAS_F[Math.min(2, g.n)], w = l[Math.floor(g.azar() * l.length)]; g.m = { w, i: 0 }; g.l = []; for (const c of w[1]) { const [x, z] = sitio(g, g.l); g.l.push([++g.k, x, z, c]); } }
  function ponerEstacion(g) { let q; const a = g.m; for (let i = 0; i < 20; i++) { q = sitio(g); if (!a || (Math.hypot(q[0] - a.x, q[1] - a.z) > 90 && Math.hypot(q[0] - a.x, q[1] - a.z) < 290)) break; } g.m = { x: q[0], z: q[1], a: [] }; }
  // Corre a la respuesta: una pregunta y un círculo por cada opción, cerca de donde están todos. La opción 0 es la buena
  function preguntar(g, l, t) {
    g.r = 0 | g.r; g.r++; const tipo = g.r % 2 ? 'verdad' : 'contrarios', n = tipo === 'verdad' ? 2 : 3, cx = l.length ? l.reduce((a, q) => a + q.x, 0) / l.length : 0, cz = l.length ? l.reduce((a, q) => a + q.z, 0) / l.length : 0; let z;
    if (g.ciudad === 'f_mega') { z = [...MEGA].sort((a, b) => Math.hypot(a[0] - cx, a[1] - cz) - Math.hypot(b[0] - cx, b[1] - cz)).slice(0, 5); z = mezcla(g, z).slice(0, n); }
    else { const c = v => lado(Math.max(1, Math.min(6, Math.round(v / PASO_C + 3.5)))), X = c(cx), Z = c(cz); z = mezcla(g, [[X - 35, Z], [X + 35, Z], [X, Z - 35], [X, Z + 35]]).slice(0, n); }
    g.m = { r: g.r, tipo, nivel: Math.min(3, Math.ceil(g.r / 2)), q: 1 + Math.floor(g.azar() * 1e6), z, fase: 'corre', hasta: t + (g.r === 1 ? 24000 : 19000), a: [] };
  }
  function otroLaLleva(g, l, t) { const ids = l.map(q => q.id).sort((a, b) => a - b), i = ids.findIndex(q => q > g.m.d); g.m = { d: ids[i < 0 ? 0 : i], h: [], hasta: t + 35000 }; g.libre = t + 4000; g.hielo = {}; }
  // ---------- Retos: rondas de pregunta y respuesta ----------
  const RONDAS = 6, META = 4, TIPOS = ['acertijos', 'verdad', 'contrarios', 'intruso', 'lectura'];
  const mezcla = (g, l) => l.map(v => [g.azar(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  function ronda(g, t) {
    g.r++; g.f = 'piensa'; g.v = {}; g.av = 0; g.ok = false; g.hasta = t + ficha(g.id).dura * 1000; const nivel = Math.ceil(g.r / 2), n = Object.keys(g.p).length, dado = k => Math.floor(g.azar() * k); g.q = { nivel, s: 1 + dado(1e6) };
    if (g.id === 'r_equipo' || g.id === 'r_saber') { g.q.tipo = g.tipos[(g.r - 1) % 5]; if (g.r > 5) g.q.s = g.s1 + 1; else if (g.r === 1) g.s1 = g.q.s; } // el tipo que se repite no trae la misma pregunta
    if (g.id === 'r_pistas') { // cada sospechoso falso se descarta con una sola pista: hacen falta todas
      const T = [4, 3, 3], b = T.map(dado), otro = (q, i) => q.map((v, k) => k === i ? (v + 1 + dado(T[i] - 1)) % T[i] : v), op = [b, otro(b, 0), otro(b, 1), otro(b, 2)]; for (let k = 0; op.length < 3 + nivel && k < 40; k++) { const q = otro(otro(b, dado(3)), dado(3)); if (!op.some(o => o.join() === q.join())) op.push(q); } g.q.op = op;
    }
    if (g.id === 'r_suma') ponerSuma(g, n);
    if (g.id === 'r_orden') { // un número distinto para cada uno; en las últimas rondas hay que sumar primero
      const tope = [20, 100, 60][nivel - 1], u = new Set(); while (u.size < n) u.add(3 + dado(tope - 2)); const l = [...u]; g.q.falla = 0; g.q.m = Object.fromEntries(Object.keys(g.p).map((id, i) => { const v = l[i], a = 1 + dado(v - 1); return [id, [v, nivel > 2 ? `${a} + ${v - a}` : String(v)]]; }));
    }
  }
  // La suma sale de números que sí se pueden poner: uno por jugador, del 1 al 9. Más difícil: sin repetir y con un número prohibido
  function ponerSuma(g, n) { const l = mezcla(g, [1, 2, 3, 4, 5, 6, 7, 8, 9]); g.q.n = n; g.q.dif = g.q.nivel > 1; g.q.no = g.q.nivel > 2 ? l[8] : 0; g.q.meta = l.slice(0, n).reduce((a, v) => a + v, 0); }
  function pasoReto(g, l, t) {
    if (g.f === 'muestra') { if (t < g.hasta) return false; if (g.r >= RONDAS) { g.fin = 0; return true; } ronda(g, t); return true; }
    if (g.id === 'r_suma' && l.length > 1 && l.length !== g.q.n) { ponerSuma(g, l.length); g.v = {}; g.av = 'sale'; g.hasta = Math.max(g.hasta, t + 30000); return true; } // alguien se fue: otra suma para los que quedan
    const ids = l.map(q => q.id), v = ids.map(i => g.v[i]), todos = ids.length > 0 && v.every(Boolean), tarde = t >= g.hasta; let acaba = tarde, ok = false;
    if (g.id === 'r_igual') { if (todos) acaba = true; if (acaba) { const c = {}; for (const q of v) if (q) c[q[0]] = (c[q[0]] || 0) + 1; const m = Math.max(0, ...Object.values(c)); ok = ids.length > 1 && m >= (ids.length < 4 ? ids.length : Math.ceil(ids.length * .6)); g.q.van = +Object.keys(c).find(k => c[k] === m) || 0; } }
    else if (g.id === 'r_orden') { ok = todos; acaba = todos || tarde || g.q.falla > 2; }
    else if (g.id === 'r_saber') { if (todos) acaba = true; if (acaba) for (const i of ids) if (g.v[i] && g.v[i][0] === 0) suma(g, i, 10); }
    else if (g.id === 'r_suma') {
      if (todos && v.every(q => q[1])) { const n = v.map(q => q[0]), s = n.reduce((a, b) => a + b, 0), rep = g.q.dif && new Set(n).size < n.length, no = g.q.no && n.includes(g.q.no); ok = s === g.q.meta && !rep && !no; if (ok) acaba = true; else { g.av = no ? 'no' : rep ? 'rep' : s; for (const q of v) q[1] = 0; if (!acaba) return true; } }
    } else if (todos && v.every(q => q[0] === v[0][0])) { acaba = true; ok = v[0][0] === 0; }
    if (!acaba) return false; g.ok = ok; if (ok) { g.b++; for (const i of ids) suma(g, i, 1); } g.f = 'muestra'; g.hasta = t + g.pausa; return true;
  }
  function tocarOrden(g, id) { // ¿era el menor de los que faltan? Si no, se empieza otra vez
    if (g.v[id] || !g.q.m[id]) return false; const faltan = Object.keys(g.p).filter(i => !g.v[i] && g.q.m[i]).map(i => g.q.m[i][0]); if (g.q.m[id][0] === Math.min(...faltan)) { g.v[id] = [Object.keys(g.v).length + 1, 1]; g.av = 0; } else { g.v = {}; g.q.falla++; g.av = id; } return true;
  }
  // Respuesta de un jugador: v es la opción (la 0 es la buena) o, en la suma, su número; l dice si ya está listo
  function votar(g, id, r, v, l) { if (!ficha(g.id).reto || !(id in g.p) || g.f !== 'piensa' || r !== g.r || !Number.isInteger(v) || v < 0 || v > 9 || (g.id === 'r_suma' && v < 1) || (g.id === 'r_saber' && g.v[id])) return false; if (g.id === 'r_orden') return tocarOrden(g, id); g.v[id] = [v, l ? 1 : 0]; return true; }
  function crear(id, jug, ciudad, ahora, azar = Math.random, dura = 0, antes = 0) {
    const f = ficha(id); if (!f) return null; const seg = dura || f.dura, g = { id, ciudad, azar, ini: ahora, fin: ahora + seg * 1000, k: 0, l: [], p: Object.fromEntries(jug.map(i => [i, 0])), solo: 0 };
    if (f.reto) { g.fin = ahora + 36e5; g.r = 0; g.b = 0; g.pausa = dura ? 1500 : 7000; g.tipos = mezcla(g, TIPOS); ronda(g, ahora); }
    if (id === 'j_estrella') { g.dueno = 0; g.libre = 0; [g.x, g.z] = sitio(g); }
    if (id === 'j_tesoros') llenar(g, Math.min(9, 4 + jug.length));
    if (id === 'j_globos') { g.meta = 8 + jug.length * 6; g.n = 0; llenar(g, Math.min(9, 4 + jug.length)); }
    if (id === 'j_letras') { g.meta = 3; g.n = 0; ponerPalabra(g); }
    if (id === 'j_estaciones') { g.meta = 6; g.n = 0; ponerEstacion(g); }
    if (id === 'j_semaforo') { g.m = { luz: 'verde', hasta: ahora + 7000, mal: [] }; g.u = {}; g.pena = {}; }
    if (id === 'j_congela') { g.m = { d: 0 }; otroLaLleva(g, mezcla(g, jug).slice(0, 1).map(i => ({ id: i })), ahora); }
    if (id === 'j_respuesta') g.m = { fase: 'nada', hasta: ahora + 1500, z: [], a: [] };
    if (id === 'j_esquinas') { g.c = {}; g.en = {}; } // en: la esquina donde está cada uno; pinta al llegar, no por quedarse
    if (CREA[id]) CREA[id](g, jug, ahora);
    if (id === 'j_escondidas') { const otros = jug.filter(i => i !== antes); g.buscan = [otros[Math.floor(azar() * otros.length)]]; g.primero = g.buscan[0]; g.sale = ahora + Math.min(CUENTA, seg * .3) * 1000; }
    return g;
  }
  const CREA = {}, PASOS = {
    j_estrella(g, l, t) {
      const d = l.find(q => q.id === g.dueno); if (g.dueno && !d) { g.dueno = 0; [g.x, g.z] = sitio(g); return true; }
      const toma = q => { g.dueno = q.id; g.libre = t + 3500; return true; }; if (!d) { const q = l.find(o => dist(o, g.x, g.z) < 6.5); return !!q && toma(q); }
      suma(g, d.id, .2); if (t > g.libre) { const q = l.find(o => o !== d && dist(o, d.x, d.z) < 6 && Math.abs(o.y - d.y) < 6); if (q) return toma(q); } return false;
    },
    j_tesoros(g, l) { let hay = false; g.l = g.l.filter(([, x, z]) => { const q = l.find(o => dist(o, x, z) < 5.5); if (q) { suma(g, q.id, 1); hay = true; } return !q; }); if (hay) llenar(g, Math.min(9, 4 + Object.keys(g.p).length)); return hay; },
    j_globos(g, l) { let hay = false; g.l = g.l.filter(([, x, z]) => { const q = l.find(o => dist(o, x, z) < 5.5); if (q) { suma(g, q.id, 1); g.n++; hay = true; } return !q; }); if (hay) llenar(g, Math.min(9, 4 + Object.keys(g.p).length, g.meta - g.n)); if (g.n >= g.meta) g.fin = 0; return hay; },
    j_esquinas(g, l) {
      let hay = false; for (const q of l) { const i = Math.round(q.x / PASO_C + 3.5), j = Math.round(q.z / PASO_C + 3.5); if (i < 0 || j < 0 || i > 7 || j > 7 || dist(q, lado(i), lado(j)) > 10) { g.en[q.id] = -1; continue; } const k = i * 8 + j; if (g.en[q.id] === k) continue; g.en[q.id] = k; if (g.c[k] !== q.id) { g.c[k] = q.id; hay = true; } }
      if (hay) { for (const id of Object.keys(g.p)) g.p[id] = 0; for (const id of Object.values(g.c)) if (id in g.p) g.p[id]++; } return hay;
    },
    j_letras(g, l) {
      const s = g.m.w[1][g.m.i], k = g.l.findIndex(m => m[3] === s && l.some(q => dist(q, m[1], m[2]) < 6)); if (k < 0) return false; const m = g.l.splice(k, 1)[0]; suma(g, l.find(q => dist(q, m[1], m[2]) < 6).id, 1);
      if (++g.m.i >= g.m.w[1].length) { g.n++; if (g.n >= g.meta) g.fin = 0; else ponerPalabra(g); } return true;
    },
    j_estaciones(g, l) { // solo cuenta cuando están todos
      const a = l.filter(q => dist(q, g.m.x, g.m.z) < 12).map(q => q.id), hay = a.join() !== g.m.a.join(); g.m.a = a; if (!l.length || a.length < l.length) return hay; g.n++; for (const i of a) suma(g, i, 1); if (g.n >= g.meta) g.fin = 0; else ponerEstacion(g); return true;
    },
    j_semaforo(g, l, t) {
      const m = g.m; let hay = false; if (t >= m.hasta) { m.luz = { verde: 'amarilla', amarilla: 'roja', roja: 'verde' }[m.luz]; m.hasta = t + (m.luz === 'verde' ? 4000 + g.azar() * 5000 : m.luz === 'amarilla' ? 2000 : 4000); m.mal = []; g.desde = t; hay = true; }
      for (const q of l) { const u = g.u[q.id], d = u ? Math.hypot(q.x - u[0], q.z - u[1]) : 0; g.u[q.id] = [q.x, q.z]; if (d > 20) continue; // apareció en otro lado: no cuenta
        if (m.luz !== 'roja') suma(g, q.id, Math.min(d, 1.8) / 10); else if (d > .5 && t - g.desde > 900 && !(g.pena[q.id] > t)) { g.pena[q.id] = t + 2000; g.p[q.id] = Math.max(0, g.p[q.id] - 5); m.mal = [...m.mal.filter(i => i !== q.id), q.id]; hay = true; } } return hay;
    },
    j_congela(g, l, t) {
      const m = g.m; if (!l.length) return false; const d = l.find(q => q.id === m.d), libres = l.filter(q => q.id !== m.d && !m.h.includes(q.id)); if (!d || t >= m.hasta || (l.length > 1 && !libres.length)) { if (d && !libres.length && l.length > 1) suma(g, m.d, 10); otroLaLleva(g, l, t); return true; }
      let hay = false; for (const q of libres) { suma(g, q.id, .2); if (t > g.libre && !(g.hielo[q.id] > t) && dist(q, d.x, d.z) < 6 && Math.abs(q.y - d.y) < 6) { m.h.push(q.id); g.hielo[q.id] = t + 1500; suma(g, d.id, 5); hay = true; continue; }
        for (const o of l) if (m.h.includes(o.id) && o !== q && !(g.hielo[o.id] > t) && dist(q, o.x, o.z) < 5.5 && !m.h.includes(q.id)) { m.h = m.h.filter(i => i !== o.id); g.hielo[o.id] = t + 3000; suma(g, q.id, 8); hay = true; } } return hay;
    },
    j_respuesta(g, l, t) {
      const m = g.m; if (m.fase === 'nada') { if (t < m.hasta) return false; preguntar(g, l, t); return true; } const en = i => l.filter(q => m.z[i] && dist(q, ...m.z[i]) < 10).map(q => q.id);
      if (m.fase === 'corre') { const a = m.z.flatMap((_, i) => en(i).map(id => [id, i])), hay = String(a) !== String(m.a); m.a = a; if (t < m.hasta) return hay; m.fase = 'mira'; m.hasta = t + 5000; for (const [id, i] of a) if (!i) suma(g, id, 10); return true; }
      if (t < m.hasta) return false; preguntar(g, l, t); return true;
    },
    j_escondidas(g, l, t) {
      let hay = false; if (!g.buscan.length && l[0]) { g.buscan.push(l[0].id); hay = true; } if (t < g.sale) return hay; if (!l.some(q => g.buscan.includes(q.id))) { const q = l[0]; if (q) { g.buscan.push(q.id); hay = true; } } // el que buscaba se fue
      for (const q of l) { if (g.buscan.includes(q.id)) continue; suma(g, q.id, .2); const b = l.find(o => g.buscan.includes(o.id) && dist(o, q.x, q.z) < 7.5 && Math.abs(o.y - q.y) < 8); if (b) { g.buscan.push(q.id); suma(g, b.id, 25); g.hallado = [b.id, q.id]; hay = true; } }
      if (l.length > 1 && l.every(q => g.buscan.includes(q.id))) g.fin = 0; return hay;
    }
  };
  // l = los que están jugando y en su lugar: [{ id, x, y, z, pas }]. Devuelve 'fin', true (algo cambió) o false
  function paso(g, l, t) { g.solo = l.length > 1 ? 0 : g.solo || t; const hay = (PASOS[g.id] || pasoReto)(g, l.filter(q => !q.pas), t); return t >= g.fin || (g.solo && t - g.solo > 20000) ? 'fin' : hay; }
  function ver(g, t) {
    if (g.f) return { j: g.id, ini: g.ini, r: g.r, n: RONDAS, f: g.f, s: Math.max(0, Math.ceil((g.hasta - t) / 1000)), q: g.q, v: Object.entries(g.v).map(([id, q]) => [+id, ...q]), av: g.av, ok: g.ok, b: g.b, meta: META, p: Object.entries(g.p).map(([id, n]) => [+id, n]) };
    const m = { j: g.id, c: g.ciudad, s: Math.max(0, Math.ceil((g.fin - t) / 1000)), p: Object.entries(g.p).map(([id, n]) => [+id, Math.floor(n)]) };
    if (g.id === 'j_estrella') Object.assign(m, { d: g.dueno, x: g.x, z: g.z }); if (g.l.length) m.l = g.l; if (g.meta) Object.assign(m, { n: g.n, meta: g.meta }); if (g.c) m.q = Object.entries(g.c).map(([k, id]) => [+k, id]);
    if (g.m) m.m = { ...g.m, s: g.m.hasta ? Math.max(0, Math.ceil((g.m.hasta - t) / 1000)) : 0 };
    if (g.buscan) Object.assign(m, { b: g.buscan, cuenta: Math.max(0, Math.ceil((g.sale - t) / 1000)), h: g.hallado }); return m;
  }
  const quitar = (g, id) => { delete g.p[id]; if (g.m && g.m.d === id && g.id === 'e_antorcha') g.m.d = 0; if (g.v) delete g.v[id]; if (g.dueno === id) { g.dueno = 0; [g.x, g.z] = sitio(g); } if (g.buscan) g.buscan = g.buscan.filter(i => i !== id); if (g.m && g.m.h) g.m.h = g.m.h.filter(i => i !== id); if (g.c) for (const k of Object.keys(g.c)) if (g.c[k] === id) delete g.c[k]; };
  return {
    ayudas: { lado, sitio, suma, dist }, sumar(filas, crea, pasos) { JUEGOS.push(...filas); Object.assign(CREA, crea); Object.assign(PASOS, pasos); }, // otros archivos agregan juegos (robots.js)
    JUEGOS, PALABRAS_F, ficha, lado, crear, paso, ver, quitar, votar, gano: g => ficha(g.id).robots ? g.n >= g.meta || g.n >= g.m.rn : g.f ? !ficha(g.id).equipo || g.b >= META : !g.meta || g.n >= g.meta };
})();
if (typeof module !== 'undefined') module.exports = Reglas;
