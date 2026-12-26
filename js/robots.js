'use strict';
// 🤖 Juegos en equipo: la familia contra los robots de Chispín. Nadie se golpea: gana el equipo que recoja, pinte, arme o llegue primero.
// Estas son las reglas (las usa el servidor y también el teléfono cuando se juega solo). Cómo se ve está en robotsvista.js.
// Los robots aprietan si van perdiendo y se relajan si van ganando: así siempre queda emocionante, jueguen dos chiquitos o cinco grandes.
(reglas => {
  const { lado, sitio, suma, dist } = reglas.ayudas, FILAS = [
    { id: 'e_estrellas', ico: '🌟', nombre: 'Estrellas contra robots', dura: 170, texto: 'Recojan más estrellas que los robots. ¡Repártanse el mapa!' },
    { id: 'e_ciudad', ico: '🎨', nombre: 'Pinten la ciudad', dura: 170, texto: 'Pinten las esquinas de verde. ¡Los robots las quieren moradas!' },
    { id: 'e_cohete', ico: '🚀', nombre: 'Armen el cohete', dura: 220, texto: 'Lleven las piezas a la base y armen su cohete antes que los robots' },
    { id: 'e_antorcha', ico: '🔥', nombre: 'Relevo de la antorcha', dura: 220, texto: 'Prendan las antorchas en orden. ¡En cada una la lleva otro!' }
  ].map(f => ({ ...f, equipo: true, robots: true, solo: 'robot' }));
  const PIEZAS = ['🔩', '🪟', '🛢️', '📡', '🧯', '⚙️'];
  // Cuánto corren: v metros por segundo, según la diferencia (positiva si la familia va ganando)
  const prisa = (g, base) => base * (Object.keys(g.p).length < 2 ? .82 : 1) * Math.max(.35, Math.min(2.4, 1 + (g.n - g.m.rn) / Math.max(4, g.meta) * 4.2));
  const bots = n => Math.min(4, 1 + Math.ceil(n * .6)); // cuántos robots salen según cuántos juegan
  const poner = (g, n) => { g.m.r = []; for (let i = 0; i < n; i++) { const [x, z] = sitio(g, g.m.r.map(r => [0, r[0], r[1]])); g.m.r.push([x, z, x, z, 8]); } };
  // Mueve un robot hacia su meta por las calles: primero en un sentido y luego en el otro. Devuelve true cuando llega
  function andar(g, r, v) { const dx = r[2] - r[0], dz = r[3] - r[1], p = v * .2; r[4] = Math.round(v * 10) / 10; if (Math.abs(dx) + Math.abs(dz) <= p) { r[0] = r[2]; r[1] = r[3]; return true; } if (Math.abs(dx) > .01) r[0] += Math.sign(dx) * Math.min(Math.abs(dx), p); else r[1] += Math.sign(dz) * Math.min(Math.abs(dz), p); return false; }
  const manda = (r, x, z) => { if (r[2] === x && r[3] === z) return false; r[2] = x; r[3] = z; return true; };
  const jugadores = g => Object.keys(g.p).length, llenarL = (g, n, extra) => { while (g.l.length < n) { const [x, z] = sitio(g, g.l); g.l.push([++g.k, x, z, ...(extra ? [extra(g)] : [])]); } };
  const cercano = (l, r, no = []) => { let m = null, d = 1e9; for (const q of l) { if (no.includes(q[0])) continue; const k = Math.abs(q[1] - r[0]) + Math.abs(q[2] - r[1]); if (k < d) { d = k; m = q; } } return m; };

  const CREA = {
    e_estrellas(g, n) { g.meta = 8 + n * 6; g.m = { rn: 0 }; poner(g, bots(n)); llenarL(g, 5 + n); },
    e_ciudad(g, n) { g.meta = 34; g.m = { rn: 0, q: [] }; g.c2 = {}; poner(g, bots(n)); for (const r of g.m.r) { r[0] = r[2] = lado(Math.floor(g.azar() * 8)); r[1] = r[3] = lado(Math.floor(g.azar() * 8)); } },
    e_cohete(g, n) { g.meta = 4 + n * 3; g.m = { rn: 0, b: sitio(g), ll: [] }; do g.m.rb = sitio(g); while (Math.hypot(g.m.rb[0] - g.m.b[0], g.m.rb[1] - g.m.b[1]) < 90); poner(g, bots(n)); g.m.r.forEach(r => { r[5] = 0; }); llenarL(g, 5 + n, () => Math.floor(g.azar() * PIEZAS.length)); },
    e_antorcha(g, n) { g.meta = 5 + Math.min(3, n); g.m = { rn: 0, e: [], d: 0, u: 0 }; let a = sitio(g); g.m.t = a; for (let i = 0; i < g.meta; i++) { let q; for (let k = 0; k < 24; k++) { q = sitio(g); const d = Math.hypot(q[0] - a[0], q[1] - a[1]); if (d > 80 && d < 210) break; } g.m.e.push(q); a = q; } g.m.r = [[...g.m.t, ...g.m.t, 8]]; }
  };
  const PASOS = {
    e_estrellas(g, l) {
      let hay = false; g.l = g.l.filter(([, x, z]) => { const q = l.find(o => dist(o, x, z) < 5.5); if (q) { suma(g, q.id, 1); g.n++; hay = true; } return !q; }); const van = [];
      for (const r of g.m.r) { const llego = andar(g, r, prisa(g, 7.5)), i = g.l.findIndex(q => Math.hypot(q[1] - r[0], q[2] - r[1]) < 2); if (llego && i >= 0) { g.l.splice(i, 1); g.m.rn++; hay = true; } const m = cercano(g.l, r, van) || g.l[0]; if (m) { van.push(m[0]); if (manda(r, m[1], m[2])) hay = true; } }
      if (hay) llenarL(g, 5 + jugadores(g)); if (g.n >= g.meta || g.m.rn >= g.meta) g.fin = 0; return hay;
    },
    e_ciudad(g, l) {
      let hay = false; const pinta = (k, de) => { if (g.c2[k] !== de) { g.c2[k] = de; hay = true; return true; } };
      for (const q of l) { const i = Math.round(q.x / 70 + 3.5), j = Math.round(q.z / 70 + 3.5); if (i < 0 || j < 0 || i > 7 || j > 7 || dist(q, lado(i), lado(j)) > 10) continue; if (pinta(i * 8 + j, 1)) suma(g, q.id, 1); }
      for (const r of g.m.r) if (andar(g, r, prisa(g, 8.5))) { const i = Math.round(r[0] / 70 + 3.5), j = Math.round(r[1] / 70 + 3.5); pinta(i * 8 + j, 2); const v = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < 8 && b < 8), s = v.filter(([a, b]) => g.c2[a * 8 + b] !== 2), [a, b] = (s.length ? s : v)[Math.floor(g.azar() * (s.length || v.length))]; manda(r, lado(a), lado(b)); hay = true; }
      if (hay) { const c = Object.entries(g.c2); g.m.q = c.map(([k, d]) => [+k, d]); g.n = c.filter(q => q[1] === 1).length; g.m.rn = c.length - g.n; } if (g.n >= g.meta || g.m.rn >= g.meta) g.fin = 0; return hay;
    },
    e_cohete(g, l) {
      let hay = false; const m = g.m; for (const q of l) { const i = m.ll.findIndex(a => a[0] === q.id); if (i >= 0) { if (dist(q, ...m.b) < 9) { m.ll.splice(i, 1); suma(g, q.id, 1); g.n++; hay = true; } } else { const k = g.l.findIndex(c => dist(q, c[1], c[2]) < 5.5); if (k >= 0) { m.ll.push([q.id, g.l[k][3]]); g.l.splice(k, 1); hay = true; } } }
      if (m.ll.some(a => !l.some(q => q.id === a[0]) && !(a[0] in g.p))) { m.ll = m.ll.filter(a => a[0] in g.p); hay = true; } const van = [];
      for (const r of m.r) { if (andar(g, r, prisa(g, 9))) { if (r[5]) { if (Math.hypot(r[0] - m.rb[0], r[1] - m.rb[1]) < 1) { r[5] = 0; m.rn++; hay = true; } } else { const k = g.l.findIndex(c => Math.hypot(c[1] - r[0], c[2] - r[1]) < 1.5); if (k >= 0) { r[5] = 1 + g.l[k][3]; g.l.splice(k, 1); hay = true; } } } if (r[5]) { if (manda(r, ...m.rb)) hay = true; } else { const c = cercano(g.l, r, van) || g.l[0]; if (c) { van.push(c[0]); if (manda(r, c[1], c[2])) hay = true; } } }
      if (hay) llenarL(g, 5 + jugadores(g), () => Math.floor(g.azar() * PIEZAS.length)); if (g.n >= g.meta || m.rn >= g.meta) g.fin = 0; return hay;
    },
    e_antorcha(g, l) { // d: quién la lleva; u: quién prendió la última (el siguiente relevo tiene que ser de otro)
      let hay = false; const m = g.m, d = l.find(q => q.id === m.d), puede = q => l.length < 2 || q.id !== m.u; if (m.d && !d) { m.d = 0; hay = true; }
      if (!d) { const q = l.find(o => puede(o) && dist(o, ...m.t) < 7); if (q) { m.d = q.id; hay = true; } }
      else { m.t = [Math.round(d.x), Math.round(d.z)]; if (!puede(d)) { const q = l.find(o => o !== d && dist(o, d.x, d.z) < 7); if (q) { m.d = q.id; hay = true; } } else if (dist(d, ...m.e[g.n]) < 8) { g.n++; suma(g, d.id, 1); m.u = d.id; hay = true; if (g.n >= g.meta) { g.fin = 0; return true; } } }
      const r = m.r[0]; if (andar(g, r, prisa(g, 11))) { if (m.rn < g.meta && Math.hypot(r[0] - m.e[m.rn][0], r[1] - m.e[m.rn][1]) < 1) { m.rn++; hay = true; } if (m.rn >= g.meta) { g.fin = 0; return true; } if (manda(r, ...m.e[m.rn])) hay = true; } return hay;
    }
  };
  reglas.sumar(FILAS, Object.fromEntries(Object.entries(CREA).map(([k, f]) => [k, (g, jug) => { g.n = 0; f(g, jug.length); }])), PASOS); reglas.PIEZAS = PIEZAS;
})(typeof module !== 'undefined' ? require('./reglas.js') : Reglas);
