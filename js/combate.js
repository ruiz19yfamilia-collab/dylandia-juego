'use strict';
// 🥊 El árbitro del combate 1 contra 1. Es deporte: casco, guantes, saludo y puntos por toque. No hay sangre, ni daño, ni barra de vida; quien cae se sienta y se levanta.
// SOLO se combate en el ring de la Isla Dojo. No lleves esto a la calle ni a ningún otro mapa.
// Lo usan el servidor (con amigos) y el teléfono (contra un rival). Cómo se ve está en duelo.js.
const Combate = (() => {
  const reglas = typeof module !== 'undefined' ? require('./reglas.js') : Reglas, ID = 'd_combate', entre = (v, a, b) => Math.max(a, Math.min(b, v)), red = v => Math.round(v * 100) / 100;
  reglas.JUEGOS.push({ id: ID, ico: '🥊', nombre: 'Combate en el ring', texto: 'Uno contra uno, con casco y guantes. Gana quien haga más toques', color: 0xe0364a, olim: true, combate: true, dura: 300 });
  // prep: segundos antes de tocar · largo: hasta dónde llega · fin: segundos para recuperarse · pt: puntos · aire: cuánto cansa
  const GOLPES = [{ prep: .14, largo: 1.6, fin: .26, pt: 1, aire: .12 }, { prep: .3, largo: 2.15, fin: .4, pt: 2, aire: .24 }, { prep: .42, largo: 2.5, fin: .55, pt: 3, aire: 0 }];
  const META = 10, DURA = 40, BORDE = 5, JUNTOS = 1, HABIL = ['fuerza', 'resistencia', 'agilidad', 'equilibrio', 'concentracion']; // META: toques para ganar la ronda antes de tiempo
  const CINTAS = [['Blanca', 0xffffff], ['Amarilla', 0xffd21f], ['Naranja', 0xff8a1f], ['Verde', 0x2fb95a], ['Azul', 0x2f7be0], ['Morada', 0x8a4fd8], ['Café', 0x7a4a2a], ['Negra', 0x1b1b22]];
  // Los rivales de cada cinta: al ganarle a uno se gana la cinta siguiente. Su número es −1, −2… según la fila
  const RIVALES = [
    { nombre: 'Leo', look: { peinado: 'corto', camisa: 'verde', piel: 'e', pelo: 'negro' } }, { nombre: 'Mía', look: { peinado: 'coletas', camisa: 'morada', piel: 'a', pelo: 'rojizo' } }, { nombre: 'Tomás', look: { camisa: 'naranja', piel: 'c', pelo: 'cafe' } }, { nombre: 'Luna', look: { peinado: 'largo', camisa: 'azul', piel: 'd', pelo: 'negro' } },
    { nombre: 'Samu', look: { peinado: 'crespo', camisa: 'roja', piel: 'f', pelo: 'negro' } }, { nombre: 'Vale', look: { peinado: 'largo', camisa: 'arcoiris', piel: 'c', pelo: 'rubio' } }, { nombre: 'Bambú', maestro: true, look: { camisa: 'verde', piel: 'a', pelo: 'cafe' } }
  ];
  // Las habilidades viajan en un solo número: cinco niveles de 0 a 19
  const empaca = l => l.reduce((s, n) => s * 21 + entre(Math.round(n) || 0, 0, 20), 0), abre = v => { const l = []; for (let k = 0; k < 5; k++) { l.unshift(v % 21 / 20); v = Math.floor(v / 21); } return l; };

  // rival: con quién se practica (0 a 6). Con amigos no hace falta
  function crear(id, jug, t, azar = Math.random, corto = 0, rival = 0) {
    if (!jug.length) return null; const g = { id: ID, olim: true, combate: true, jug: [...jug], azar, dura: corto ? Math.min(DURA, corto) : DURA, ini: t, ult: t, i: -1, p: {}, gan: {}, hab: {}, listos: [], ev: [], sq: 0, fin: t + 36e5 };
    if (jug.length === 1) { g.nivel = entre(Math.floor(rival) || 0, 0, RIVALES.length - 1); g.riv = -1 - g.nivel; g.hab[g.riv] = empaca(HABIL.map(() => g.nivel * 1.6)); }
    g.todos = [...jug, ...(g.riv ? [g.riv] : [])]; for (const q of g.todos) g.p[q] = g.gan[q] = 0; g.meta = g.todos.length > 2 ? 1 : 2; // de a dos: dos rondas de tres. Con más gente, una ronda, para que nadie espere mucho
    g.cola = g.todos.slice(2); aviso(g, t, g.todos[0], g.todos[1]); return g;
  }
  const otro = (g, id) => g.par[0] === id ? g.par[1] : g.par[0], pasa = (g, t, f, s) => { g.f = f; g.listos = []; g.hasta = t + s * 1000; };
  const evento = (g, que, id, n = 0) => { g.ev.push([++g.sq, que, id, n]); if (g.ev.length > 8) g.ev.shift(); };
  function aviso(g, t, a, b) { g.i++; g.par = [a, b]; g.r = { [a]: 0, [b]: 0 }; g.tot = { [a]: 0, [b]: 0 }; g.blo = { [a]: 0, [b]: 0 }; g.n = 0; frente(g); pasa(g, t, 'aviso', g.i ? 10 : 25); }
  function frente(g) { g.c = {}; g.oro = false; g.par.forEach((id, k) => { const [fu, re, ag, eq, co] = abre(g.hab[id] || 0); g.c[id] = { x: k ? 1.9 : -1.9, m: 0, st: 0, u: 0, gu: 0, ai: 1, ki: 0, pt: 0, inv: 0, fu, re, ag, eq, co, ia: 0, ata: 0 }; }); }
  function saludo(g, t) { g.n++; frente(g); pasa(g, t, 'saludo', 2.8); }

  // ---------- Lo que se puede hacer ----------
  const VUELVE = c => c.st === 4 ? .42 * (1 - .25 * c.eq) : 1.15 * (1 - .25 * c.eq); // cuánto dura el tropezón o estar sentado
  function lanza(g, id, k) { const c = g.c[id], G = GOLPES[k]; if (!c || !G || c.st || (k === 2 ? c.ki < 1 : c.ai < G.aire)) return false; c.st = k + 1; c.u = 0; c.hecho = 0; c.gu = 0; if (k === 2) { c.ki = 0; evento(g, 'kiai', id); } c.ai = Math.max(0, c.ai - G.aire); return true; }
  function toca(g, id, k) {
    const c = g.c[id], o2 = otro(g, id), o = g.c[o2], G = GOLPES[k], s = Math.sign(o.x - c.x) || 1; c.hecho = 1; if (Math.abs(o.x - c.x) > G.largo || o.inv > 0 || o.st >= 4) return evento(g, 'aire', id);
    if (o.gu) { g.blo[o2]++; o.ki = Math.min(1, o.ki + .2 * (1 + .3 * o.co)); o.ai = Math.max(0, o.ai - .1); c.u -= .14; if (k < 2) { c.x -= s * .45; return evento(g, 'tapa', o2); } }
    const pt = o.gu ? 1 : G.pt, contra = o.st > 0 && k > 0; c.pt += pt; g.tot[id] += pt; c.ki = Math.min(1, c.ki + (k === 2 ? 0 : .22) * (1 + .3 * c.co)); o.ki = Math.min(1, o.ki + .16); // a quien le tocan también se le llena: siempre se puede remontar
    if (!o.gu || k === 2) { o.st = k === 2 || contra ? 5 : 4; o.u = 0; o.gu = 0; } o.x += s * (.5 + k * .25) * (1 + .25 * c.fu); evento(g, 'toque', id, pt);
  }
  function fisica(g, dt) {
    for (const id of g.par) { const c = g.c[id], o = g.c[otro(g, id)], s = Math.sign(o.x - c.x) || 1; c.inv = Math.max(0, c.inv - dt);
      if (c.st >= 4) { c.u += dt; if (c.u >= VUELVE(c)) { c.st = 0; c.inv = .45; } } else if (c.st) { const k = c.st - 1, G = GOLPES[k]; c.u += dt; if (k === 2 && c.u < G.prep && Math.abs(o.x - c.x) > 1.3) c.x += s * 4.6 * dt; if (!c.hecho && c.u >= G.prep) toca(g, id, k); if (c.u >= G.prep + G.fin) c.st = 0; }
      if (c.gu) { c.ai -= .17 * dt * (1 - .3 * c.re); if (c.ai <= 0) { c.ai = 0; c.gu = 0; } } else c.ai = Math.min(1, c.ai + (c.st ? .1 : .3) * (1 + .3 * c.re) * dt);
      if (c.st < 4) c.x += c.m * (c.m === s ? 3.3 : 2.8) * (1 + .12 * c.ag) * (c.st ? .3 : c.gu ? .45 : 1) * dt; }
    const [a, b] = g.par.map(id => g.c[id]), izq = a.x <= b.x ? a : b, der = izq === a ? b : a, f = JUNTOS - (der.x - izq.x); if (f > 0) { izq.x -= f / 2; der.x += f / 2; } // no se atraviesan
    izq.x = entre(izq.x, -BORDE, BORDE - JUNTOS); der.x = entre(der.x, izq.x + JUNTOS, BORDE);
  }
  // El rival de la práctica: mientras más alta la cinta, más rápido y más atento
  function piensa(g, t) {
    const id = g.riv, c = g.c[id], o = g.c[otro(g, id)], L = g.nivel / 6, r = g.azar; if (t < c.ia) return; c.ia = t + (560 - 340 * L) * (.7 + r() * .6); const d = Math.abs(o.x - c.x), s = Math.sign(o.x - c.x) || 1; c.m = 0; c.gu = 0; if (c.st) return;
    if (o.st > 0 && o.st < 4 && d < 2.7 && r() < .1 + .58 * L && c.ai > .15) { c.gu = 1; c.ia = t + 380; return; } if (o.st >= 4 || o.inv > 0) { c.m = d < 1.8 && r() < .5 ? -s : 0; return; }
    if (c.ki >= 1 && d < 2.7 && r() < .3 + .4 * L) return void lanza(g, id, 2); if (t >= c.ata && d < 2.1 && c.ai > .25 && r() < .5 + .4 * L) { if (lanza(g, id, d < 1.5 && r() < .65 ? 0 : 1)) c.ata = t + (1500 - 1150 * L) * (.7 + r() * .6); return; }
    c.m = d > 1.9 ? s : r() < .45 ? -s : r() < .5 ? s : 0; if (!c.m && c.ai > .5 && r() < L * .5) c.gu = 1;
  }

  // ---------- Las etapas: aviso → (saludo → pelea → ronda) → gana → … → podio ----------
  function cierra(g, t) { // se acabó la ronda
    const [a, b] = g.par, A = g.c[a].pt, B = g.c[b].pt; let w = A > B ? a : B > A ? b : 0; g.gr = w; if (w) g.r[w]++; else { g.r[a]++; g.r[b]++; }
    for (const id of g.par) { g.c[id].m = g.c[id].gu = g.c[id].st = 0; } evento(g, 'ronda', w); pasa(g, t, 'ronda', 5);
  }
  function vence(g, t, w) { const l = otro(g, w); g.w = w; g.gan[w]++; g.p[w] = g.gan[w]; g.orden = [w, ...(g.orden || [w]).filter(q => q !== w && q !== l)]; g.orden.splice(1, 0, l); g.orden = g.orden.filter(q => g.todos.includes(q)); evento(g, 'gana', w); pasa(g, t, 'gana', 5.5); }
  function decide(g) { const [a, b] = g.par, m = [g.r, g.tot, g.blo].find(q => q[a] !== q[b]); return m ? m[a] > m[b] ? a : b : g.azar() < .5 ? a : b; } // empate en rondas: toques; después, guardias; y si no, los jurados
  function paso(g, t) {
    const dt = entre((t - g.ult) / 1000, 0, .1), todos = g.jug.every(i => g.listos.includes(i)); g.ult = t;
    if (g.f === 'aviso') { if (todos && g.hasta - t > 600) { g.hasta = t + 600; return true; } if (t < g.hasta) return false; saludo(g, t); return true; }
    if (g.f === 'saludo') { if (t < g.hasta) return false; pasa(g, t, 'pelea', g.dura); return true; }
    if (g.f === 'pelea') { if (g.riv && g.par.includes(g.riv)) piensa(g, t); for (let q = dt; q > 1e-4; q -= .025) fisica(g, Math.min(.025, q)); const [a, b] = g.par.map(i => g.c[i].pt); if (a >= META || b >= META || (g.oro && a !== b)) cierra(g, t); else if (t >= g.hasta) { if (a === b && !g.oro) { g.oro = true; g.hasta = t + 15000; evento(g, 'oro', 0); } else cierra(g, t); } return true; }
    if (g.f === 'ronda') { if (t < g.hasta && !(todos && g.hasta - t < 2500)) return false; const [a, b] = g.par, m = Math.max(g.r[a], g.r[b]); if (g.n >= g.meta * 2 - 1 || (m >= g.meta && g.r[a] !== g.r[b])) vence(g, t, decide(g)); else saludo(g, t); return true; }
    if (g.f === 'gana') { if (t < g.hasta) return false; const s = g.cola.shift(); if (s) aviso(g, t, g.w, s); else pasa(g, t, 'podio', 25); return true; } // quien gana se queda y entra el siguiente
    return t >= g.hasta ? 'fin' : false;
  }
  // k: 0 moverse (−1, 0, 1) · 1 atacar (0 puño, 1 patada, 2 súper) · 2 listo · 3 guardia (0 o 1) · 5 habilidades · 6 animar desde la tribuna
  function tocar(g, id, k, v) {
    if (!g.jug.includes(id) || !Number.isInteger(k) || !Number.isInteger(v)) return false; const c = g.par.includes(id) && g.c[id];
    if (k === 5) { if (g.hab[id] !== undefined || v < 0 || v >= 21 ** 5) return false; g.hab[id] = v; if (c && g.f === 'aviso') frente(g); return false; }
    if (k === 2) { if ((g.f !== 'aviso' && g.f !== 'ronda') || g.listos.includes(id)) return false; g.listos.push(id); return true; }
    if (g.f !== 'pelea') return false; if (k === 6) { const t = g.ult; if (c || v < 0 || v > 3 || t - ((g.anima = g.anima || {})[id] || -1e4) < 900) return false; g.anima[id] = t; evento(g, 'anima', id, v); return true; }
    if (!c) return false; if (k === 0) { if (Math.abs(v) <= 1) c.m = v; return false; } if (k === 1) return lanza(g, id, v); if (k === 3) { if (v && (c.st || c.ai < .08)) return false; c.gu = v ? 1 : 0; return true; } return false;
  }
  function quitar(g, id) {
    g.jug = g.jug.filter(i => i !== id); g.listos = g.listos.filter(i => i !== id); g.cola = g.cola.filter(i => i !== id); g.todos = g.todos.filter(i => i !== id); if (g.orden) g.orden = g.orden.filter(i => i !== id);
    if (!g.jug.length || g.f === 'podio' || !g.par.includes(id)) return; const w = otro(g, id); if (g.f === 'gana') { g.w = w; if (!g.orden.length) g.orden = [w]; return; } vence(g, g.ult, w); g.orden = g.orden.filter(i => i !== id);
  }
  const ver = (g, id, t) => ({ j: ID, ini: g.ini, f: g.f, i: g.i, n: g.n, me: g.meta, s: Math.max(0, Math.ceil((g.hasta - t) / 1000)), q: g.par, r: g.par.map(i => g.r[i] || 0), c: g.par.map(i => { const c = g.c[i]; return [red(c.x), c.st, red(c.u), c.gu, red(c.ai), red(c.ki), c.pt]; }), ev: g.ev, l: g.todos.map(i => [i, g.gan[i]]), co: g.cola, li: g.listos, ...(g.oro ? { oro: 1 } : {}), ...(g.f === 'ronda' ? { gr: g.gr } : {}), ...(g.f === 'gana' ? { w: g.w } : {}), ...(g.f === 'podio' ? { o: g.orden.map(i => [i, g.gan[i]]) } : {}) });
  return { ID, GOLPES, META, BORDE, JUNTOS, CINTAS, RIVALES, HABIL, VUELVE, empaca, abre, crear, paso, tocar, quitar, ver, gano: () => true };
})();
if (typeof module !== 'undefined') module.exports = Combate;
