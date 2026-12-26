'use strict';
// Buscaminas y 21: reglas de dos juegos de mesa que también se juegan solo (mesa.js explica crear, paso, tocar, ver y sale).
// Cómo se ven está en mesamasvista.js. Con g.solo hay un solo jugador y nadie le pone afán (mesasolo.js).
const MesaMas = (() => {
  const M = typeof module !== 'undefined' ? require('./mesa.js') : Mesa, { dado, mezcla, hasta, da, espera, acaba, avisa, turno, toca, sigue } = M.ayuda;

  // ---------- Buscaminas: las minas son globos de agua, así que solo mojan ----------
  const NIVELES = [{ nombre: '🙂 Fácil', w: 8, h: 6, minas: 7 }, { nombre: '😎 Medio', w: 10, h: 7, minas: 13 }, { nombre: '🧠 Difícil', w: 12, h: 8, minas: 19 }], VIDAS = 3;
  // Lo que se ve en cada casilla: -1 tapada, 0 a 8 destapada, 9 globo reventado, 10 globo marcado, 11 globo que nadie encontró, 12 marca equivocada
  const vecinas = (n, i) => { const x = i % n.w, y = Math.floor(i / n.w), l = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && x + a >= 0 && x + a < n.w && y + b >= 0 && y + b < n.h) l.push((y + b) * n.w + x + a); return l; };
  const cerca = (g, i) => vecinas(g.niv, i).filter(o => g.mi.has(o)).length, limpias = g => g.tab.filter((v, i) => (v === -1 || v === 10) && !g.mi.has(i)).length;
  const minas = {
    crear(g) { g.op = g.solo ? 0 : 1; g.f = 'opciones'; g.niv = NIVELES[0]; g.tab = []; g.mi = new Set(); g.vidas = VIDAS; g.hasta = g.ini + (g.corto ? 3000 : 60000); },
    empieza(g, t) { g.niv = NIVELES[g.op]; g.tab = Array(g.niv.w * g.niv.h).fill(-1); g.mi = new Set(); g.f = 'juega'; turno(g, t); return true; },
    // Los globos se esconden después del primer toque: así la primera casilla siempre está libre
    esconde(g, i) { const no = [i, ...vecinas(g.niv, i)]; g.mi = new Set(mezcla(g, hasta(g.tab.length).filter(q => !no.includes(q))).slice(0, g.niv.minas)); },
    abre(g, i) { const cola = [i]; let n = 0; while (cola.length) { const c = cola.pop(); if (g.tab[c] >= 0 && g.tab[c] < 9) continue; if (g.tab[c] !== -1 && c !== i) continue; g.tab[c] = cerca(g, c); n++; if (!g.tab[c]) cola.push(...vecinas(g.niv, c).filter(o => g.tab[o] === -1)); } return n; },
    termina(g, t, ok) { g.ok = ok; g.tab = g.tab.map((v, i) => v === -1 && g.mi.has(i) ? 11 : v === 10 && !g.mi.has(i) ? 12 : v); avisa(g, ok ? 'campo' : 'mojado'); acaba(g, t); return true; },
    toca(g, id, marca, i, t) {
      const v = g.tab[i]; if (!(i in g.tab) || (v !== -1 && !(g.solo && v === 10))) return false; if (!g.mi.size) { if (marca) return false; minas.esconde(g, i); } g.ult = i;
      if (g.solo) { // solo: las banderas son apuntes, y hay tres oportunidades
        if (marca) { g.tab[i] = v === 10 ? -1 : 10; return true; } if (v === 10) return false;
        if (g.mi.has(i)) { g.tab[i] = 9; g.vidas--; avisa(g, 'splash', id); return g.vidas ? true : minas.termina(g, t, false); }
        da(g, id, minas.abre(g, i)); if (!limpias(g)) { da(g, id, 10 * (g.op + 1) + 5 * g.vidas); return minas.termina(g, t, true); } return true;
      }
      // en familia, por turnos: destapar vale 1; encontrar un globo vale 3 y se sigue jugando; mojarse quita 2
      if (marca) { if (g.mi.has(i)) { g.tab[i] = 10; da(g, id, 3); avisa(g, 'globo', id); turno(g, t); } else { minas.abre(g, i); avisa(g, 'noglobo', id); sigue(g, t); } }
      else if (g.mi.has(i)) { g.tab[i] = 9; da(g, id, -Math.min(2, g.p[id])); avisa(g, 'splash', id); sigue(g, t); }
      else { minas.abre(g, i); da(g, id, 1); avisa(g, 'puso', id); sigue(g, t); }
      return limpias(g) && g.tab.some((q, k) => q === -1 && g.mi.has(k)) ? true : minas.termina(g, t, true);
    },
    paso(g, t) { if (t < g.hasta) return false; if (g.f === 'opciones') return minas.empieza(g, t); const l = hasta(g.tab.length).filter(i => g.tab[i] === -1 && !g.mi.has(i)); return minas.toca(g, toca(g), 0, l[dado(g, l.length)], t); }, // por quien no juega se destapa una libre
    tocar(g, id, k, v, t) { if (g.f === 'opciones') { if (id !== g.anf) return false; if (k === 0 && NIVELES[v]) { g.op = v; return true; } return k === 1 && minas.empieza(g, t); } return g.f === 'juega' && toca(g) === id && (k === 0 || k === 1) && minas.toca(g, id, k, v, t); },
    sale(g, id) { if (g.anf === id) g.anf = g.jug[0]; },
    ver: g => ({ op: g.op, anf: g.anf, w: g.niv.w, h: g.niv.h, tab: g.tab, vidas: g.vidas, solo: g.solo ? 1 : 0, quedan: Math.max(0, g.niv.minas - g.tab.filter(v => v === 9 || v === 10).length), ult: g.ult ?? -1, ok: g.ok ? 1 : 0, tu: g.f === 'juega' ? toca(g) : 0 }),
    gano: g => !!g.ok
  };

  // ---------- 21: todos contra la banca. Solo da puntos del juego: aquí no se apuestan monedas ----------
  const RONDAS = 6, valor = v => v === 1 ? 11 : Math.min(10, v), suma = l => { let s = l.reduce((a, q) => a + valor(q[1]), 0), ases = l.filter(q => q[1] === 1).length; while (s > 21 && ases--) s -= 10; return s; };
  const veintiuno = {
    crear(g, t) { g.r = 0; g.mz = []; veintiuno.reparte(g, t); },
    carta(g) { if (!g.mz.length) g.mz = mezcla(g, hasta(104).map(i => [Math.floor(i / 13) % 4, i % 13 + 1])); return g.mz.pop(); },
    reparte(g, t) { g.r++; if (g.mz.length < 40) g.mz = []; g.ma = Object.fromEntries(g.jug.map(i => [i, [veintiuno.carta(g), veintiuno.carta(g)]])); g.ban = [veintiuno.carta(g), veintiuno.carta(g)]; g.ya = g.jug.filter(i => suma(g.ma[i]) === 21); g.res = {}; g.f = 'pide'; espera(g, t, 30000); },
    listos: g => g.jug.every(i => g.ya.includes(i)),
    banca(g, t) { g.f = 'banca'; espera(g, t, 1400); return true; },
    // 0 perdió, 1 empate, 2 ganó, 3 ganó con 21 en dos cartas. Esos son también los puntos
    cuenta(g, t) { const b = suma(g.ban); for (const i of g.jug) { const s = suma(g.ma[i]), dos = s === 21 && g.ma[i].length === 2, suya = b === 21 && g.ban.length === 2, n = s > 21 ? 0 : dos && !suya ? 3 : b > 21 || s > b ? 2 : s === b && dos === suya ? 1 : 0; g.res[i] = n; da(g, i, n); } g.f = 'muestra'; espera(g, t, 7000); return true; },
    paso(g, t) {
      if (g.f === 'pide' && veintiuno.listos(g)) return veintiuno.banca(g, t); if (t < g.hasta) return false; if (g.f === 'pide') { g.ya = [...g.jug]; return veintiuno.banca(g, t); }
      if (g.f === 'banca') { if (suma(g.ban) < 17 && g.jug.some(i => suma(g.ma[i]) <= 21)) { g.ban.push(veintiuno.carta(g)); espera(g, t, 1400); return true; } return veintiuno.cuenta(g, t); }
      if (g.r >= RONDAS) acaba(g, t); else veintiuno.reparte(g, t); return true;
    },
    tocar(g, id, k) { if (g.f !== 'pide' || g.ya.includes(id) || k > 1 || k < 0) return false; if (k === 0) g.ma[id].push(veintiuno.carta(g)); if (k === 1 || suma(g.ma[id]) >= 21) g.ya.push(id); return true; },
    sale(g, id) { delete g.ma[id]; g.ya = g.ya.filter(i => i !== id); },
    ver: (g, id) => { const ve = g.f === 'pide' ? g.ban.slice(0, 1) : g.ban; return { mia: g.ma[id] || [], s1: suma(g.ma[id] || []), ban: ve, s2: suma(ve), otros: g.jug.filter(i => i !== id).map(i => [i, g.ma[i], suma(g.ma[i])]), res: g.jug.filter(i => i in g.res).map(i => [i, g.res[i]]), ya: g.ya, marca: g.f === 'pide' ? 1 : 0, r: g.r, n: RONDAS }; },
    gano: g => Math.max(...Object.values(g.p)) >= RONDAS
  };

  M.agregar([
    { id: 't_minas', solo: 1, ico: '🎈', nombre: 'Buscaminas', texto: 'Los números dicen cuántos globos de agua hay al lado. ¡No te mojes!' },
    { id: 't_21', solo: 1, ico: '♠️', nombre: '21', texto: 'Pide cartas y acércate a 21 sin pasarte. ¡Ganémosle a la banca!' }
  ], { t_minas: minas, t_21: veintiuno }, true);
  return { NIVELES, VIDAS, RONDAS, suma, vecinas };
})();
if (typeof module !== 'undefined') module.exports = MesaMas;
