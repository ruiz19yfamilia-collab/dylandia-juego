'use strict';
// Las reglas de los juegos de mesa en familia (bingo, dominó, muñeco de nieve…). El servidor es el árbitro y el navegador solo dibuja (mesavista.js).
// Para un juego nuevo: una fila en LISTA, sus reglas en HACE (crear, paso, tocar y ver) y su dibujo en VISTA, en mesavista.js.
//   crear(g, t)            prepara la partida: g.jug son los jugadores en orden y g.p sus puntos
//   paso(g, t)             cada 0,2 segundos. Devuelve true si algo cambió
//   tocar(g, id, k, v, t)  un jugador tocó algo: k y v son números. Devuelve true si valió
//   ver(g, id)             lo que puede ver ese jugador. Lo secreto de los demás no se manda
// Nadie se queda esperando: si alguien no juega en su turno, el servidor juega por él.
const Mesa = (() => {
  const reglas = typeof module !== 'undefined' ? require('./reglas.js') : Reglas;
  // solo: 'robot' = también se juega contra la máquina (hace falta la función robot en sus reglas); 1 = también lo juega una sola persona
  const LISTA = [
    { id: 't_gato', solo: 'robot', ico: '❌', nombre: 'Triqui', texto: 'Haz una línea de tres. ¡Partidas cortas, todos contra todos!' },
    { id: 't_bingo', ico: '🎱', nombre: 'Bingo', texto: 'Marca los números que salen. ¡Llena tu cartón y grita bingo!' },
    { id: 't_loteria', ico: '🃏', nombre: 'Lotería de dibujos', texto: 'Como el bingo, pero con dibujos. ¡Bueno para los más pequeños!' },
    { id: 't_nieve', ico: '⛄', nombre: 'Muñeco de nieve', equipo: true, texto: 'Adivinen la palabra letra por letra antes de que se derrita el muñeco' },
    { id: 't_colores', ico: '🌈', nombre: 'Color loco', texto: 'Pon una carta del mismo color o número. ¡Gana quien se quede sin cartas!' },
    { id: 't_domino', ico: '🔢', nombre: 'Dominó', texto: 'Junta fichas con el mismo número de puntos. ¡Quédate sin fichas!' },
    { id: 't_parejas', ico: '🎴', nombre: 'Parejas', texto: 'Voltea dos cartas. Si son iguales, son tuyas y sigues jugando' },
    { id: 't_escalera', ico: '🎲', nombre: 'Escaleras y toboganes', texto: 'Lanza el dado. Las escaleras suben y los toboganes bajan' },
    { id: 't_cuatro', solo: 'robot', ico: '🔴', nombre: 'Cuatro en línea', texto: 'Deja caer tus fichas. ¡Gana quien junte cuatro!' },
    { id: 't_cuadros', ico: '🟦', nombre: 'Cuadritos', texto: 'Dibuja una raya en tu turno. Quien cierra un cuadrito se lo queda' },
    { id: 't_dragon', ico: '🐲', nombre: 'El dragón dormido', texto: 'Junta monedas con el dado. Si sale 1, despierta el dragón y las pierdes' },
    { id: 't_tapado', ico: '🖼️', nombre: '¿Qué se esconde?', texto: 'Un dibujo se destapa poquito a poco. ¡Adivina antes que los demás!' },
    { id: 't_busca', ico: '🔍', nombre: 'Ojo de águila', texto: 'Todos buscan el mismo dibujo. ¡El primero que lo toca gana más!' },
    { id: 't_ppt', ico: '✂️', nombre: 'Piedra, papel o tijera', texto: 'Todos escogen a la vez. ¡Un punto por cada amigo al que le ganes!' }
  ].map(q => ({ ...q, mesa: true, dura: 600 }));
  reglas.JUEGOS.push(...LISTA);
  const ficha = id => LISTA.find(q => q.id === id);
  // Dibujos con nombre: lotería, ¿Qué se esconde?, Ojo de águila y Parejas. Solo se agregan al final
  const DIBUJOS = [['🐶', 'Perro'], ['🐱', 'Gato'], ['🦁', 'León'], ['🐸', 'Rana'], ['🐘', 'Elefante'], ['🦒', 'Jirafa'], ['🐢', 'Tortuga'], ['🦋', 'Mariposa'], ['🐙', 'Pulpo'], ['🐧', 'Pingüino'], ['🦉', 'Búho'], ['🐝', 'Abeja'], ['🍎', 'Manzana'], ['🍌', 'Banano'], ['🍓', 'Fresa'], ['🍉', 'Sandía'], ['🍕', 'Pizza'], ['🍦', 'Helado'], ['🧀', 'Queso'], ['🥕', 'Zanahoria'], ['🚗', 'Carro'], ['🚀', 'Cohete'], ['🚲', 'Bicicleta'], ['⛵', 'Velero'], ['🚂', 'Tren'], ['🚁', 'Helicóptero'], ['⚽', 'Balón'], ['🎸', 'Guitarra'], ['🥁', 'Tambor'], ['🎈', 'Globo'], ['🔑', 'Llave'], ['⏰', 'Reloj'], ['☂️', 'Sombrilla'], ['🌈', 'Arcoíris'], ['🌙', 'Luna'], ['🌵', 'Cactus'], ['🌻', 'Girasol'], ['🍄', 'Hongo'], ['🏠', 'Casa'], ['👑', 'Corona']];
  // Muñeco de nieve: [palabra, pista], de fácil a difícil. Sin tildes, porque las letras del teclado no las tienen
  const PALABRAS_N = [
    [['PERRO', 'Un animal'], ['VACA', 'Un animal'], ['OVEJA', 'Un animal'], ['ZORRO', 'Un animal'], ['PIZZA', 'Se come'], ['QUESO', 'Se come'], ['HUEVO', 'Se come'], ['PLAYA', 'Un lugar'], ['CARRO', 'Tiene ruedas'], ['NUBE', 'Está en el cielo'], ['LLUVIA', 'Cae del cielo'], ['ZAPATO', 'Se pone']],
    [['CONEJO', 'Un animal'], ['TORTUGA', 'Un animal'], ['CABALLO', 'Un animal'], ['HELADO', 'Se come frío'], ['NARANJA', 'Una fruta'], ['ESCUELA', 'Un lugar'], ['PARQUE', 'Un lugar'], ['BOMBERO', 'Un trabajo'], ['PIRATA', 'Busca tesoros'], ['VENTANA', 'Está en la casa'], ['GUITARRA', 'Suena'], ['PATINETA', 'Tiene ruedas']],
    [['COCODRILO', 'Un animal'], ['PULPO', 'Vive en el mar'], ['ELEFANTE', 'Un animal'], ['CHOCOLATE', 'Se come'], ['ESTRELLAS', 'Están en el cielo'], ['ASTRONAUTA', 'Un trabajo'], ['BICICLETA', 'Tiene ruedas'], ['DINOSAURIO', 'Vivió hace mucho'], ['ESPAGUETI', 'Se come'], ['AEROPUERTO', 'Un lugar'], ['BIBLIOTECA', 'Un lugar'], ['PIJAMA', 'Se pone para dormir']]
  ];
  const ABC = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'], DERRITE = 7, PALABRAS = 3;
  const dado = (g, n) => Math.floor(g.azar() * n), mezcla = (g, l) => l.map(v => [g.azar(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]), hasta = n => Array.from({ length: n }, (_, i) => i), da = (g, id, n) => { if (id in g.p) g.p[id] += n; };
  const TURNO = 20000, quienVa = g => g.duo ? g.duo[g.d] : toca(g), turno = (g, t, seg = TURNO) => { g.hasta = t + (g.dor[quienVa(g)] > 1 ? 6000 : seg) * (g.corto ? .12 : 1); }, espera = (g, t, ms) => { g.hasta = t + ms * (g.corto ? .3 : 1); };
  const toca = g => g.jug[g.tu % g.jug.length], sigue = (g, t, n = 1) => { const l = g.jug.length; g.tu = (((g.tu + n) % l) + l) % l; turno(g, t); }, acaba = (g, t) => { g.f = 'fin'; espera(g, t, 6000); g.fin = g.hasta; };
  // av: lo último que pasó, para contarlo en pantalla: [qué, quién, dato]
  const avisa = (g, que, id = 0, x = 0) => { g.av = [que, id, x, (g.av ? g.av[3] : 0) + 1]; };

  // ---------- Bingo y lotería ----------
  const LADO_B = 4, LINEAS = [...hasta(4).map(f => hasta(4).map(c => f * 4 + c)), ...hasta(4).map(c => hasta(4).map(f => f * 4 + c)), [0, 5, 10, 15], [3, 6, 9, 12]];
  const bingo = dibujos => ({
    crear(g, t) { const n = dibujos ? DIBUJOS.length : 40; g.bolas = mezcla(g, hasta(n)); g.van = 0; g.c = {}; g.m = {}; g.li = {}; g.f = 'canta'; for (const id of g.jug) { g.m[id] = []; if (dibujos) g.c[id] = mezcla(g, hasta(n)).slice(0, 16); else { const col = hasta(4).map(c => mezcla(g, hasta(10)).slice(0, 4).sort((a, b) => a - b).map(v => c * 10 + v)); g.c[id] = hasta(16).map(i => col[i % 4][Math.floor(i / 4)]); } } espera(g, t, 5000); },
    paso(g, t) { if (t < g.hasta) return false; if (g.van >= g.bolas.length) { espera(g, t, 15000); if (g.ult) acaba(g, t); g.ult = true; return true; } g.van++; espera(g, t, g.van < 8 ? 3800 : 4600); return true; },
    tocar(g, id, k, v, t) {
      const m = g.m[id], c = g.c[id]; if (!m) return false; if (k === 1) { if (m.length < 16) return false; da(g, id, 50); avisa(g, 'bingo', id); g.gana = id; acaba(g, t); return true; }
      if (k || m.includes(v) || !(v in c) || !g.bolas.slice(0, g.van).includes(c[v])) return false; m.push(v); da(g, id, 1);
      const l = LINEAS.filter(q => q.includes(v) && q.every(i => m.includes(i))).length; if (l) { da(g, id, 5 * l); if (!g.li.ya) { g.li.ya = id; da(g, id, 10); } avisa(g, 'linea', id); } return true;
    },
    ver: (g, id) => ({ c: g.c[id], m: g.m[id], bolas: g.bolas.slice(Math.max(0, g.van - 5), g.van).reverse(), van: g.van, todas: g.bolas.slice(0, g.van), llevan: g.jug.map(i => [i, g.m[i].length]) })
  });

  // ---------- Partidas de a dos: todos contra todos ----------
  function parejas2(ids) { // método del círculo: en cada vuelta juegan todos una vez
    const l = ids.length % 2 ? [...ids, 0] : [...ids], r = []; for (let v = 0; v < l.length - 1; v++) { for (let i = 0; i < l.length / 2; i++) { const a = l[i], b = l[l.length - 1 - i]; if (a && b) r.push(v % 2 ? [a, b] : [b, a]); } l.splice(1, 0, l.pop()); } return r;
  }
  function duelo(celdas, lineas, cae) {
    const nueva = (g, t) => { g.duo = g.pares.shift(); if (!g.duo) return acaba(g, t); g.tab = Array(celdas).fill(-1); g.d = 0; g.f = 'juega'; g.li = null; g.r++; turno(g, t); };
    const cabe = (g, v) => cae ? (v >= 0 && v < 7 ? [5, 4, 3, 2, 1, 0].map(f => f * 7 + v).find(i => g.tab[i] < 0) ?? -1 : -1) : g.tab[v] === -1 ? v : -1;
    const pon = (g, v, t) => { const i = cabe(g, v); if (i < 0) return false; g.tab[i] = g.d; g.ult = i; const li = lineas.find(l => l.includes(i) && l.every(q => g.tab[q] === g.d)); if (li) { g.li = li; da(g, g.duo[g.d], 3); avisa(g, 'gana', g.duo[g.d]); } else if (!g.tab.includes(-1)) { g.duo.forEach(q => da(g, q, 1)); avisa(g, 'empate'); } else { g.d = 1 - g.d; turno(g, t); return true; } g.f = 'muestra'; espera(g, t, 4500); return true; };
    // La máquina: gana si puede, casi siempre tapa y va mejorando de una partida a otra. Así también se le puede ganar
    const robot = (g, id) => {
      const yo = g.duo.indexOf(id), l = hasta(cae ? 7 : celdas).filter(v => cabe(g, v) >= 0), hace = (q, v) => { const i = cabe(g, v); g.tab[i] = q; const si = lineas.some(n => n.includes(i) && n.every(k => g.tab[k] === q)); return [si, () => { g.tab[i] = -1; }]; }, gana = q => l.find(v => { const [si, quita] = hace(q, v); quita(); return si; });
      const a = gana(yo); if (a !== undefined) return a; const b = gana(1 - yo); if (b !== undefined && g.azar() < [.55, .8, 1][Math.min(2, g.r - 1)]) return b;
      const sirve = l.filter(v => { const [, quita] = hace(yo, v), malo = cae && cabe(g, v) >= 0 && (() => { const [si, q2] = hace(1 - yo, v); q2(); return si; })(); quita(); return !malo; }), m = sirve.length ? sirve : l, c = cae ? 3 : 4; if (m.includes(c) && g.azar() < .6) return c; return m[dado(g, m.length)];
    };
    return {
      robot,
      crear(g, t) { const p = parejas2(mezcla(g, g.jug)); g.pares = g.jug.length === 2 ? [p[0], [p[0][1], p[0][0]], p[0].slice()] : p.slice(0, Math.max(cae ? 4 : 6, Math.ceil(g.jug.length / 2))); g.n = g.pares.length; g.r = 0; nueva(g, t); },
      paso(g, t) { if (t < g.hasta) return false; if (g.f === 'muestra') { nueva(g, t); return true; } const l = hasta(cae ? 7 : celdas).filter(v => cabe(g, v) >= 0); return pon(g, l[dado(g, l.length)], t); },
      tocar: (g, id, k, v, t) => g.f === 'juega' && g.duo[g.d] === id && pon(g, v, t),
      sale(g, id, t) { g.pares = g.pares.filter(q => !q.includes(id)); if (g.duo && g.duo.includes(id) && g.f === 'juega') { const o = g.duo.find(q => q !== id); da(g, o, 3); avisa(g, 'salio', id); nueva(g, t); } },
      ver: g => ({ tab: g.tab, duo: g.duo, tu: g.f === 'juega' && g.duo ? g.duo[g.d] : 0, li: g.li, ult: g.ult, r: g.r, n: g.n })
    };
  }
  const LINEA3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], LINEA4 = [];
  for (let f = 0; f < 6; f++) for (let c = 0; c < 7; c++) for (const [a, b] of [[0, 1], [1, 0], [1, 1], [1, -1]]) if (f + a * 3 < 6 && c + b * 3 < 7 && c + b * 3 >= 0) LINEA4.push(hasta(4).map(i => (f + a * i) * 7 + c + b * i));

  // ---------- Dominó ----------
  const FICHAS = []; for (let a = 0; a < 7; a++) for (let b = a; b < 7; b++) FICHAS.push([a, b]);
  const sirve = (g, f) => { const q = FICHAS[f]; return !g.mesa2.length ? [0] : [0, 1].filter(l => q.includes(g.pu[l])); }, pintas = l => l.reduce((a, f) => a + FICHAS[f][0] + FICHAS[f][1], 0);
  function cierraDomino(g, t, id) { let q = id; if (!q) q = [...g.jug].sort((a, b) => pintas(g.ma[a]) - pintas(g.ma[b]))[0]; da(g, q, 20); avisa(g, id ? 'gana' : 'tranca', q); acaba(g, t); return true; }
  function ponFicha(g, id, f, l, t) {
    const m = g.ma[id], i = m.indexOf(f), s = i < 0 ? [] : sirve(g, f); if (!s.length) return false; if (!s.includes(l)) l = s[0]; const [a, b] = FICHAS[f]; m.splice(i, 1);
    if (!g.mesa2.length) { g.mesa2 = [[a, b]]; g.pu = [a, b]; } else if (l) { const o = g.pu[1] === a ? b : a; g.mesa2.push([g.pu[1], o]); g.pu[1] = o; } else { const o = g.pu[0] === a ? b : a; g.mesa2.unshift([o, g.pu[0]]); g.pu[0] = o; }
    g.pasan = 0; g.rob = false; da(g, id, 2); g.ul = l; if (!m.length) return cierraDomino(g, t, id); avisa(g, 'puso', id); sigue(g, t); return true;
  }
  const puedeD = (g, id) => g.ma[id].filter(f => sirve(g, f).length);
  function robaD(g, id, t) { if (puedeD(g, id).length) return false; if (g.pozo.length && !g.rob) { g.ma[id].push(g.pozo.pop()); if (puedeD(g, id).length) { g.rob = true; avisa(g, 'roba', id); turno(g, t); return true; } } avisa(g, 'pasa', id); g.rob = false; g.pasan++; if (g.pasan >= g.jug.length && !g.pozo.length) return cierraDomino(g, t, 0); sigue(g, t); return true; }

  // ---------- Color loco ----------
  // Carta: [color 0-3 (4 = comodín), valor]. Valores: 0 a 9, 10 = +2, 11 = salta turno, 12 = cambia el sentido, 13 = comodín
  function mazo(g) { const l = []; for (let c = 0; c < 4; c++) for (let v = 0; v < 13; v++) for (let k = 0; k < (v ? 2 : 1); k++) l.push([c, v]); for (let k = 0; k < 4; k++) l.push([4, 13]); return mezcla(g, l); }
  const vale = (g, q) => q[0] === 4 || q[0] === g.col || q[1] === g.to[1];
  function saca(g) { if (!g.mz.length) { g.mz = mezcla(g, g.de.splice(0)); if (!g.mz.length) g.mz = mazo(g); } return g.mz.pop(); }
  function ponCarta(g, id, i, color, t) {
    const m = g.ma[id], q = m[i]; if (!q || !vale(g, q) || (q[0] === 4 && !(color >= 0 && color < 4))) return false; m.splice(i, 1); g.de.push(g.to); g.to = q; g.col = q[0] === 4 ? color : q[0]; g.rob = false; da(g, id, 1);
    if (!m.length) { da(g, id, 20); avisa(g, 'gana', id); for (const o of g.jug) if (o !== id) da(g, o, Math.max(0, 8 - g.ma[o].length)); acaba(g, t); return true; }
    let n = 1; if (q[1] === 12) { g.se = -g.se; if (g.jug.length === 2) n = 2; } if (q[1] === 11) n = 2; if (q[1] === 10) { const o = g.jug[(((g.tu + g.se) % g.jug.length) + g.jug.length) % g.jug.length]; g.ma[o].push(saca(g), saca(g)); n = 2; avisa(g, 'mas2', o); } else avisa(g, m.length === 1 ? 'una' : q[1] === 11 ? 'salta' : q[1] === 12 ? 'cambia' : 'puso', id); sigue(g, t, n * g.se); return true;
  }

  const TABLERO = 40, ATAJOS = { 3: 13, 8: 22, 17: 28, 25: 36, 15: 5, 21: 10, 31: 19, 38: 27 }; // escaleras y toboganes: de qué casilla a cuál
  const META_D = 40, RONDAS_T = 6, RONDAS_B = 8, RONDAS_P = 6;
  const rayas = n => ({ h: (n + 1) * n, total: 2 * n * (n + 1) }), bordes = (n, c) => { const f = Math.floor(c / n), k = c % n, h = (n + 1) * n; return [f * n + k, (f + 1) * n + k, h + f * (n + 1) + k, h + f * (n + 1) + k + 1]; };
  function tapa(g, t) { g.r++; const l = mezcla(g, hasta(DIBUJOS.length)); g.q = l[0]; g.op = mezcla(g, l.slice(0, 4)); g.or = mezcla(g, hasta(16)); g.des = 1; g.v = {}; g.f = 'piensa'; espera(g, t, 1500); }
  function siembra(g, t) { g.r++; const l = mezcla(g, hasta(DIBUJOS.length)).slice(0, 24); g.tab = l; g.q = l[dado(g, 24)]; g.v = {}; g.pena = {}; g.f = 'piensa'; espera(g, t, 14000); }
  const pal = (g, t) => { g.r++; const l = PALABRAS_N[Math.min(2, g.r - 1)]; [g.w, g.pi] = l[dado(g, l.length)]; g.le = []; g.mal = 0; g.f = 'juega'; turno(g, t); };

  const HACE = {
    t_bingo: bingo(false), t_loteria: bingo(true),
    t_gato: duelo(9, LINEA3, false), t_cuatro: duelo(42, LINEA4, true),
    t_nieve: {
      crear(g, t) { g.r = 0; g.b = 0; pal(g, t); },
      letra(g, id, v, t) {
        const c = ABC[v]; if (!c || g.le.includes(c)) return false; g.le.push(c); const n = [...g.w].filter(q => q === c).length; if (n) { da(g, id, n); avisa(g, 'bien', id, v); } else { g.mal++; avisa(g, 'mal', id, v); }
        const ok = [...g.w].every(q => g.le.includes(q)); if (ok || g.mal >= DERRITE) { if (ok) { g.b++; da(g, id, 2); } g.ok = ok; g.f = 'muestra'; espera(g, t, 6000); g.tu++; g.tu %= g.jug.length; } else sigue(g, t); return true;
      },
      paso(g, t) { if (t < g.hasta) return false; if (g.f === 'muestra') { if (g.r >= PALABRAS) acaba(g, t); else pal(g, t); return true; } avisa(g, 'pasa', toca(g)); sigue(g, t); return true; },
      tocar: (g, id, k, v, t) => g.f === 'juega' && toca(g) === id && HACE.t_nieve.letra(g, id, v, t),
      ver: g => ({ w: [...g.w].map(c => g.f !== 'juega' || g.le.includes(c) ? c : ''), pi: g.pi, le: g.le, mal: g.mal, de: DERRITE, tu: g.f === 'juega' ? toca(g) : 0, ok: g.ok, r: g.r, n: PALABRAS, b: g.b }), gano: g => g.b >= 2
    },
    t_parejas: {
      crear(g, t) { const l = mezcla(g, hasta(DIBUJOS.length)).slice(0, 12); g.tab = mezcla(g, [...l, ...l]); g.due = Array(24).fill(0); g.ab = []; g.f = 'juega'; turno(g, t); },
      voltea(g, id, v, t) { if (!(v in g.tab) || g.due[v] || g.ab.includes(v)) return false; g.ab.push(v); if (g.ab.length < 2) { turno(g, t); return true; } const [a, b] = g.ab; if (g.tab[a] === g.tab[b]) { g.due[a] = g.due[b] = id; g.ab = []; da(g, id, 1); avisa(g, 'pareja', id, g.tab[a]); if (g.due.every(Boolean)) acaba(g, t); else turno(g, t); } else { g.f = 'muestra'; espera(g, t, 2200); } return true; },
      paso(g, t) { if (t < g.hasta) return false; if (g.f === 'muestra') { g.ab = []; g.f = 'juega'; sigue(g, t); return true; } const l = hasta(24).filter(i => !g.due[i] && !g.ab.includes(i)); return HACE.t_parejas.voltea(g, toca(g), l[dado(g, l.length)], t); },
      tocar: (g, id, k, v, t) => g.f === 'juega' && toca(g) === id && HACE.t_parejas.voltea(g, id, v, t),
      sale(g, id, t, era) { g.due = g.due.map(q => q === id ? -1 : q); if (era) { g.ab = []; g.f = 'juega'; } }, ver: g => ({ tab: g.tab.map((v, i) => g.due[i] || g.ab.includes(i) ? v : -1), due: g.due, tu: g.f === 'fin' ? 0 : toca(g) })
    },
    t_escalera: {
      crear(g, t) { g.pos = Object.fromEntries(g.jug.map(i => [i, 0])); g.f = 'juega'; turno(g, t, 12000); },
      lanza(g, id, t) { const n = 1 + dado(g, 6), de = g.pos[id]; let a = Math.min(TABLERO, de + n), b = ATAJOS[a] || a; g.pos[id] = b; g.p[id] = b; g.dado = n; g.mov = [id, de, a, b, (g.mov ? g.mov[4] : 0) + 1]; avisa(g, b >= TABLERO ? 'gana' : b > a ? 'sube' : b < a ? 'baja' : n === 6 ? 'otra' : 'dado', id, n); if (b >= TABLERO) { da(g, id, 10); acaba(g, t); return true; } g.f = 'muestra'; g.rep = n === 6; espera(g, t, 1500 + n * 130 + (a !== b ? 900 : 0)); return true; },
      paso(g, t) { if (t < g.hasta) return false; if (g.f === 'muestra') { g.f = 'juega'; if (!g.rep) sigue(g, t); turno(g, t, 12000); return true; } return HACE.t_escalera.lanza(g, toca(g), t); },
      tocar: (g, id, k, v, t) => g.f === 'juega' && toca(g) === id && HACE.t_escalera.lanza(g, id, t),
      sale(g, id, t, era) { delete g.pos[id]; if (era) g.f = 'juega'; }, ver: g => ({ pos: Object.entries(g.pos).map(([i, n]) => [+i, n]), dado: g.dado || 0, mov: g.mov, tu: g.f === 'fin' ? 0 : toca(g), quieto: g.f !== 'juega' })
    },
    t_dragon: {
      crear(g, t) { g.bote = 0; g.tiros = 0; g.f = 'juega'; turno(g, t); },
      guarda(g, id, t) { da(g, id, g.bote); avisa(g, g.p[id] >= META_D ? 'gana' : 'guarda', id, g.bote); g.bote = g.tiros = 0; if (g.p[id] >= META_D) acaba(g, t); else sigue(g, t); return true; },
      lanza(g, id, t) { const n = 1 + dado(g, 6); g.dado = n; g.tiros++; if (n === 1) { avisa(g, 'dragon', id, g.bote); g.bote = g.tiros = 0; g.f = 'muestra'; espera(g, t, 2600); } else { g.bote += n; avisa(g, 'dado', id, n); turno(g, t); } return true; },
      paso(g, t) { if (t < g.hasta) return false; if (g.f === 'muestra') { g.f = 'juega'; sigue(g, t); return true; } return g.bote ? HACE.t_dragon.guarda(g, toca(g), t) : HACE.t_dragon.lanza(g, toca(g), t); },
      tocar: (g, id, k, v, t) => g.f === 'juega' && toca(g) === id && (k ? g.bote > 0 && HACE.t_dragon.guarda(g, id, t) : HACE.t_dragon.lanza(g, id, t)),
      sale(g, id, t, era) { if (era) { g.bote = g.tiros = 0; if (g.f === 'muestra') g.f = 'juega'; } }, ver: g => ({ bote: g.bote, dado: g.dado || 0, tiros: g.tiros, despierto: g.f === 'muestra', meta: META_D, tu: g.f === 'fin' ? 0 : toca(g) })
    },
    t_cuadros: {
      crear(g, t) { g.l = g.jug.length > 3 ? 5 : 4; g.ra = Array(rayas(g.l).total).fill(0); g.cu = Array(g.l * g.l).fill(0); g.f = 'juega'; turno(g, t); },
      raya(g, id, v, t) { if (g.ra[v] !== 0) return false; g.ra[v] = id; g.ult = v; let n = 0; g.cu.forEach((q, c) => { if (!q && bordes(g.l, c).every(r => g.ra[r])) { g.cu[c] = id; n++; } }); da(g, id, n); if (n) avisa(g, 'cuadro', id, n); if (g.cu.every(Boolean)) acaba(g, t); else if (n) turno(g, t); else sigue(g, t); return true; },
      paso(g, t) { if (t < g.hasta) return false; const l = hasta(g.ra.length).filter(i => !g.ra[i]); return HACE.t_cuadros.raya(g, toca(g), l[dado(g, l.length)], t); },
      tocar: (g, id, k, v, t) => g.f === 'juega' && toca(g) === id && HACE.t_cuadros.raya(g, id, v, t), ver: g => ({ l: g.l, ra: g.ra, cu: g.cu, ult: g.ult ?? -1, tu: g.f === 'fin' ? 0 : toca(g) })
    },
    t_domino: {
      crear(g, t) { const n = g.jug.length, c = [0, 0, 7, 7, 6, 5, 4, 3, 3][n] || 3; g.pozo = mezcla(g, hasta(28)); g.ma = Object.fromEntries(g.jug.map(i => [i, g.pozo.splice(0, c)])); g.mesa2 = []; g.pu = []; g.pasan = 0; g.f = 'juega'; let mejor = -1; g.jug.forEach((id, i) => { for (const f of g.ma[id]) if (FICHAS[f][0] === FICHAS[f][1] && FICHAS[f][0] > mejor) { mejor = FICHAS[f][0]; g.tu = i; } }); turno(g, t); }, // empieza quien tenga el doble más grande
      paso(g, t) { if (t < g.hasta) return false; const id = toca(g), l = puedeD(g, id); return l.length ? ponFicha(g, id, l[0], 0, t) : robaD(g, id, t); },
      tocar: (g, id, k, v, t) => g.f === 'juega' && toca(g) === id && (k === 2 ? robaD(g, id, t) : ponFicha(g, id, v, k, t)),
      sale(g, id) { g.pozo.push(...g.ma[id]); delete g.ma[id]; g.rob = false; }, ver: (g, id) => ({ mesa: g.mesa2, ma: g.ma[id] || [], ok: g.f === 'juega' && g.ma[id] ? g.ma[id].map(f => [f, sirve(g, f)]).filter(q => q[1].length) : [], cu: g.jug.map(i => [i, g.ma[i].length]), pozo: g.pozo.length, pu: g.pu, tu: g.f === 'fin' ? 0 : toca(g) })
    },
    t_colores: {
      crear(g, t) { g.mz = mazo(g); g.de = []; g.ma = Object.fromEntries(g.jug.map(i => [i, g.mz.splice(0, 6)])); const i = g.mz.findIndex(q => q[1] < 10); g.to = g.mz.splice(i, 1)[0]; g.col = g.to[0]; g.se = 1; g.f = 'juega'; turno(g, t); },
      roba(g, id, t) { if (g.rob) { g.rob = false; avisa(g, 'pasa', id); sigue(g, t, g.se); return true; } g.ma[id].push(saca(g)); avisa(g, 'roba', id); if (g.ma[id].some(q => vale(g, q))) { g.rob = true; turno(g, t); } else sigue(g, t, g.se); return true; },
      paso(g, t) { if (t < g.hasta) return false; const id = toca(g), i = g.ma[id].findIndex(q => vale(g, q)); return i < 0 ? HACE.t_colores.roba(g, id, t) : ponCarta(g, id, i, dado(g, 4), t); },
      tocar: (g, id, k, v, t) => g.f === 'juega' && toca(g) === id && (k === 99 ? HACE.t_colores.roba(g, id, t) : ponCarta(g, id, k, v, t)),
      sale(g, id) { g.de.push(...g.ma[id]); delete g.ma[id]; g.rob = false; }, ver: (g, id) => ({ ma: g.ma[id] || [], ok: (g.ma[id] || []).map(q => vale(g, q) ? 1 : 0), to: g.to, col: g.col, se: g.se, rob: !!g.rob, cu: g.jug.map(i => [i, g.ma[i].length]), tu: g.f === 'fin' ? 0 : toca(g) })
    },
    t_tapado: {
      crear(g, t) { g.r = 0; tapa(g, t); },
      paso(g, t) { const todos = g.f === 'piensa' && g.jug.every(i => g.v[i]); if (t < g.hasta && !todos) return false; if (g.f === 'muestra') { if (g.r >= RONDAS_T) acaba(g, t); else tapa(g, t); return true; } if (!todos && g.des < 16) { g.des++; espera(g, t, g.des < 16 ? 1300 : 5000); return true; } g.f = 'muestra'; espera(g, t, 4500); return true; },
      tocar(g, id, k, v) { if (g.f !== 'piensa' || g.v[id] || !g.op.includes(v)) return false; const n = v === g.q ? Math.max(2, 12 - Math.floor(g.des * .65)) : 0; g.v[id] = [v, n]; da(g, id, n); return true; },
      ver: (g, id) => ({ q: g.q, op: g.op, or: g.or, des: g.f === 'piensa' ? g.des : 16, mio: g.v[id] || 0, ya: Object.keys(g.v).map(Number), v: g.f === 'piensa' ? 0 : Object.entries(g.v).map(([i, q]) => [+i, ...q]), r: g.r, n: RONDAS_T })
    },
    t_busca: {
      crear(g, t) { g.r = 0; g.f = 'muestra'; g.tab = []; g.q = 0; g.v = {}; g.pena = {}; espera(g, t, 1500); },
      paso(g, t) { const todos = g.f === 'piensa' && g.jug.every(i => g.v[i]); if (t < g.hasta && !todos) return false; if (g.f === 'muestra') { if (g.r >= RONDAS_B) acaba(g, t); else siembra(g, t); return true; } g.f = 'muestra'; espera(g, t, 3000); return true; },
      tocar(g, id, k, v, t) { if (g.f !== 'piensa' || g.v[id] || g.pena[id] > t) return false; if (v !== g.q) { g.pena[id] = t + 1500; return false; } const n = Math.max(1, 5 - Object.keys(g.v).length * 2); g.v[id] = n; da(g, id, n); if (n === 5) avisa(g, 'primero', id); return true; },
      ver: (g, id) => ({ tab: g.tab, q: g.q, mio: g.v[id] || 0, ya: Object.keys(g.v).map(Number), r: g.r, n: RONDAS_B })
    },
    t_ppt: {
      crear(g, t) { g.r = 1; g.v = {}; g.f = 'piensa'; espera(g, t, 12000); },
      paso(g, t) { const todos = g.f === 'piensa' && g.jug.every(i => g.v[i]); if (t < g.hasta && !todos) return false; if (g.f === 'muestra') { if (g.r >= RONDAS_P) { acaba(g, t); return true; } g.r++; g.v = {}; g.f = 'piensa'; espera(g, t, 12000); return true; } for (const i of g.jug) if (!g.v[i]) g.v[i] = 1 + dado(g, 3); g.ga = {}; for (const i of g.jug) { g.ga[i] = g.jug.filter(o => (g.v[i] - g.v[o] + 3) % 3 === 1).length; da(g, i, g.ga[i]); } g.f = 'muestra'; espera(g, t, 5000); return true; }, // 1 piedra, 2 papel, 3 tijera: gana el que va uno adelante
      tocar(g, id, k, v) { if (g.f !== 'piensa' || g.v[id] || ![1, 2, 3].includes(v)) return false; g.v[id] = v; return true; },
      ver: (g, id) => ({ mio: g.v[id] || 0, ya: Object.keys(g.v).map(Number), v: g.f === 'piensa' ? 0 : g.jug.map(i => [i, g.v[i] || 0, (g.ga || {})[i] || 0]), r: g.r, n: RONDAS_P })
    }
  };

  function crear(id, jug, t, azar = Math.random, dura = 0, anf = 0, solo = false) { if (!ficha(id)) return null; const g = { id, solo, anf: jug.includes(anf) ? anf : jug[0], mesa: true, azar, ini: t, jug: [...jug], tu: 0, p: Object.fromEntries(jug.map(i => [i, 0])), f: '', av: null, corto: dura > 0, dor: {} }; g.jug = mezcla(g, g.jug); g.tope = t + (dura || ficha(id).dura) * 1000; HACE[id].crear(g, t); return g; }
  // 'fin', true (algo cambió) o false
  function paso(g, t) { if (g.f === 'fin') return t >= g.fin ? 'fin' : false; if (g.jug.length < (g.solo ? 1 : 2)) return 'fin'; if (t > g.tope) { avisa(g, 'tiempo'); acaba(g, t); return true; } if (g.f === 'juega' && t >= g.hasta) { const id = quienVa(g); g.dor[id] = (g.dor[id] || 0) + 1; } return HACE[g.id].paso(g, t); } // a quien deja pasar dos turnos se le espera menos
  function tocar(g, id, k, v, t) { if (g.f === 'fin' || !g.jug.includes(id) || !Number.isInteger(k) || !Number.isInteger(v)) return false; g.dor[id] = 0; return !!HACE[g.id].tocar(g, id, k, v, t); }
  function quitar(g, id, t) { const i = g.jug.indexOf(id); if (i < 0) return; const era = toca(g) === id, H = HACE[g.id]; g.jug.splice(i, 1); delete g.p[id]; if (g.v) delete g.v[id]; if (i < g.tu) g.tu--; if (g.jug.length) g.tu %= g.jug.length; if (g.f !== 'fin' && H.sale) H.sale(g, id, t, era); if (era && g.f === 'juega' && g.jug.length > 1) turno(g, t); }
  const ver = (g, id, t) => ({ j: g.id, ini: g.ini, f: g.f, s: Math.max(0, Math.ceil((g.hasta - t) / 1000)), av: g.av, orden: g.jug, p: g.jug.map(i => [i, g.p[i]]), ...HACE[g.id].ver(g, id) });
  // Los juegos de otros archivos (fiesta.js) se anotan aquí con sus filas y sus reglas
  const agregar = (filas, hace, primero) => { const l = filas.map(q => ({ dura: 600, ...q, mesa: true })), pon = primero ? 'unshift' : 'push'; LISTA[pon](...l); reglas.JUEGOS[pon](...l); Object.assign(HACE, hace); };
  return { agregar, ayuda: { dado, mezcla, hasta, da, espera, acaba, avisa, turno, toca, sigue }, va: quienVa, robot: (g, id) => HACE[g.id].robot(g, id), LISTA, DIBUJOS, PALABRAS_N, ABC, FICHAS, TABLERO, ATAJOS, bordes, rayas, parejas2, ficha, crear, paso, tocar, quitar, ver, gano: g => !HACE[g.id].gano || HACE[g.id].gano(g) };
})();
if (typeof module !== 'undefined') module.exports = Mesa;
