'use strict';
// Cinco retos más: sopa de letras, brújula, de menor a mayor, cuenta los cubos y un solo trazo.
// Van en MODOS_MAS y JUEGOS_MAS como los de juegos.js. Cada uno tiene su función «armar», que se puede revisar sin pantalla.
const SOPA = [['GATO', 'PERRO', 'PATO', 'OSO', 'RANA', 'LOBO', 'VACA', 'PEZ'], ['CARRO', 'BARCO', 'NAVE', 'MOTO', 'TREN', 'TAXI', 'BICI', 'BUS'], ['LUNA', 'SOL', 'NUBE', 'LLUVIA', 'MAR', 'PLAYA', 'FLOR', 'HOJA'], ['PIZZA', 'QUESO', 'PAN', 'MANGO', 'FRESA', 'JUGO', 'AREPA', 'TORTA'], ['ROJO', 'VERDE', 'AZUL', 'ROSA', 'GRIS', 'NEGRO', 'MORADO', 'BLANCO']];
const ArmarReto = {
  sopa(n, K) { // letras en una cuadrícula con las palabras escondidas; { N, l, pal: [{ w, a, b }] }
    const N = [5, 6, 7, 8][n - 1], cuantas = n + 2, D = n === 1 ? [[1, 0], [0, 1]] : n === 2 ? [[1, 0], [0, 1], [1, 1]] : [[1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [1, -1]];
    for (;;) {
      const l = Array(N * N).fill(''), pal = []; for (const w of K.mezcla(K.uno(SOPA)).filter(q => q.length <= N)) { if (pal.length >= cuantas) break; for (let i = 0; i < 60; i++) { const [dx, dy] = K.uno(D), x = K.dado(N), y = K.dado(N), fx = x + dx * (w.length - 1), fy = y + dy * (w.length - 1); if (fx < 0 || fy < 0 || fx >= N || fy >= N) continue; const s = [...w].map((c, k) => (y + dy * k) * N + x + dx * k); if (s.some((p, k) => l[p] && l[p] !== w[k])) continue; s.forEach((p, k) => { l[p] = w[k]; }); pal.push({ w, s }); break; } }
      if (pal.length < cuantas) continue; const R = 'AEIOULSRTNDMCPBG'; return { N, pal, l: l.map(c => c || R[K.dado(R.length)]) };
    }
  },
  brujula(n, K) { // pasos por un mapa: { N, ini, pasos: [[cuántos, dirección]], fin }
    const N = [4, 5, 6, 6][n - 1], DIR = [['norte', 0, -1], ['sur', 0, 1], ['este', 1, 0], ['oeste', -1, 0]]; for (;;) {
      const ini = K.dado(N * N), pasos = []; let x = ini % N, y = Math.floor(ini / N), ult = -1; for (let i = 0; i < 60 && pasos.length < n + 1; i++) { const d = K.dado(4), c = 1 + K.dado(n < 3 ? 2 : 4), a = x + DIR[d][1] * c, b = y + DIR[d][2] * c; if (Math.floor(d / 2) === ult || a < 0 || b < 0 || a >= N || b >= N) continue; ult = Math.floor(d / 2); x = a; y = b; pasos.push([c, DIR[d][0]]); }
      if (pasos.length === n + 1 && y * N + x !== ini) return { N, ini, pasos, fin: y * N + x };
    }
  },
  menor(n, K) { // [texto, valor] sin valores repetidos
    const F = [['un cuarto', '1/4', .25], ['', '1/2', .5], ['', '3/4', .75], ['', '0,1', .1], ['', '0,3', .3], ['', '0,6', .6], ['', '0,9', .9], ['', '1', 1], ['', '1,2', 1.2], ['', '1 y 1/2', 1.5], ['', '2', 2], ['', '1/10', .1], ['', '1,05', 1.05]], l = [], ya = new Set(), pon = (t, v) => { if (!ya.has(v)) { ya.add(v); l.push([t, v]); } };
    while (l.length < (n === 1 ? 5 : 6)) { if (n === 1) { const v = 1 + K.dado(60); pon(String(v), v); } else if (n === 2) { const c = K.uno([1, 2, 3]), v = K.uno([100, 10]) * c + K.uno([c, 0, 10, 20, 12, 21, 2, 1]); pon(String(v), v); } else if (n === 3) { const a = 2 + K.dado(8), b = 2 + K.dado(8), o = K.dado(3); o === 0 ? pon(`${a} × ${b}`, a * b) : o === 1 ? pon(`${a * 3} + ${b}`, a * 3 + b) : pon(`${a * 5} − ${b}`, a * 5 - b); } else { const q = K.uno(F); pon(q[1], q[2]); } } return l;
  },
  cubos(n, K) { // alturas que bajan hacia el frente: así todas las torres se ven. { N, h, total }
    const N = [2, 3, 3, 4][n - 1], T = [2, 2, 3, 4][n - 1]; for (;;) { const h = []; for (let i = 0; i < N * N; i++) { const x = i % N, y = Math.floor(i / N), tope = Math.min(T, x ? h[i - 1] : T, y ? h[i - N] : T); h.push(i ? Math.max(0, tope - (K.dado(3) ? 0 : 1)) : T); } const total = h.reduce((a, b) => a + b, 0); if (total >= [4, 9, 14, 26][n - 1] && total < N * N * T) return { N, h, total }; }
  },
  trazo(n, K) { // un camino al azar: por donde no pasa hay una pared, así siempre tiene solución. { N, camino }
    const N = [3, 4, 5, 6][n - 1], pide = [7, 12, 19, 29][n - 1]; for (;;) { const c = [K.dado(N * N)], ya = new Set(c); for (;;) { const p = c[c.length - 1], x = p % N, y = Math.floor(p / N), v = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !ya.has(b * N + a)).map(([a, b]) => b * N + a); if (!v.length) break; const libres = q => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => { const X = q % N + a, Y = Math.floor(q / N) + b; return X >= 0 && Y >= 0 && X < N && Y < N && !ya.has(Y * N + X); }).length, m = Math.min(...v.map(libres)), s = K.uno(K.dado(4) ? v.filter(q => libres(q) === m) : v); c.push(s); ya.add(s); } if (c.length >= pide) return { N, camino: c }; }
  }
};
Object.assign(JUEGOS_MAS, {
  sopa(d, K) {
    const { N, l, pal } = ArmarReto.sopa(d.n, K), falta = new Set(pal); let uno = -1; K.pantalla('sopa', '', 'Toca la primera y la última letra de cada palabra.'); const z = K.zona, t = document.createElement('div'), lista = K.texto; z.className = 'cuadros sopa'; t.className = 'cuadro'; t.style.gridTemplateColumns = `repeat(${N},1fr)`;
    const pinta = () => { lista.className = 'lista-sopa'; lista.replaceChildren(...pal.map(p => Object.assign(document.createElement('span'), { textContent: p.w, className: falta.has(p) ? '' : 'ya' }))); }, cs = l.map((c, i) => K.boton(c, '', () => {
      if (!falta.size) return; if (uno < 0) { uno = i; cs[i].classList.add('mano'); return Sonido.tono(2); } cs[uno].classList.remove('mano'); const a = uno; uno = -1; if (a === i) return; const p = [...falta].find(q => { const x = q.s[0], y = q.s[q.s.length - 1]; return (x === a && y === i) || (x === i && y === a); });
      if (!p) return Sonido.no(); falta.delete(p); const color = ['#ffd23f', '#8fe3a8', '#9fd0ff', '#ffb3c8', '#d3b8ff', '#ffc48a'][pal.indexOf(p) % 6]; p.s.forEach(k => { cs[k].style.background = color; }); Sonido.aro(); pinta(); if (!falta.size) K.acierto();
    })); t.append(...cs); z.append(t); pinta();
  },
  brujula(d, K) {
    const { N, ini, pasos, fin } = ArmarReto.brujula(d.n, K), dice = pasos.map(([c, q], i) => `${i === 0 ? 'Camina' : i === pasos.length - 1 ? 'Por último,' : 'Luego'} ${c} ${c > 1 ? 'cuadros' : 'cuadro'} al ${q}`); K.pantalla('brujula', dice.join('. ') + '.', '¿A dónde llega el carro? Toca el cuadro.');
    const z = K.zona, t = document.createElement('div'), rosa = document.createElement('div'); z.className = 'cuadros mapa-b'; t.className = 'cuadro'; t.style.gridTemplateColumns = `repeat(${N},1fr)`; rosa.className = 'rosa'; rosa.innerHTML = '<b>N</b><b>O</b><em>🧭</em><b>E</b><b>S</b>'; const A = ['🌳', '', '', '🌷', '', '', '🏠', '', ''];
    const cs = Array.from({ length: N * N }, (_, i) => K.boton(i === ini ? '🚗' : A[(i * 5 + ini + (i >> 2)) % 9], i === ini ? 'mano' : '', () => { if (i === ini || cs[i].disabled) return; if (i === fin) { cs[i].classList.add('bien'); K.acierto(); } else { cs[i].classList.add('mal'); cs[i].disabled = true; if (K.fallo(() => 'el cuadro verde')) cs[fin].classList.add('bien'); } })); t.append(...cs); z.append(t); K.texto.append(rosa);
  },
  menor(d, K) {
    const l = ArmarReto.menor(d.n, K), o = [...l].sort((a, b) => a[1] - b[1]); let k = 0; K.pantalla('menor', d.n < 3 ? 'Toca los números del más pequeño al más grande.' : d.n === 3 ? 'Primero haz las cuentas. Luego toca del resultado más pequeño al más grande.' : 'Hay fracciones y decimales. Toca del más pequeño al más grande.', ''); const z = K.zona, f = document.createElement('div'), van = document.createElement('p'); z.className = 'orden-n'; f.className = 'fichas'; van.className = 'plan';
    f.append(...l.map(q => { const b = K.boton(q[0], 'moneda', () => { if (b.classList.contains('ya')) return; if (q === o[k]) { b.classList.add('ya'); k++; Sonido.tono(k + 1); van.textContent = o.slice(0, k).map(w => w[0]).join(' < '); if (k === o.length) K.acierto(); } else K.fallo(() => o.map(w => w[0]).join(' < ')); }); return b; })); z.append(f, van);
  },
  cubos(d, K) {
    const { N, h, total } = ArmarReto.cubos(d.n, K); K.pantalla('cubos', '¿Cuántos cubos hay en total?', 'Ojo: debajo de cada cubo siempre hay otro que lo sostiene.'); const l = new Set([total]); while (l.size < 4) { const v = total + K.uno([-4, -3, -2, -1, 1, 2, 3, 4]); if (v > 0) l.add(v); } K.opciones([...l].map(String), String(total), 'cortas');
    const c = document.createElement('canvas'), x = c.getContext('2d'), T = Math.max(...h), L = 300 / (N * 1.75), H = L * 1.02; c.width = 320; c.height = Math.ceil(N * L + T * H + 24); c.className = 'dibujo cubos-d'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Dibujo de cubos apilados'); const px = (a, b) => 160 + (a - b) * L * .866, py = (a, b, k) => 12 + T * H + (a + b) * L * .5 - k * H, cara = (p, color) => { x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.closePath(); x.fillStyle = color; x.fill(); x.strokeStyle = '#22304f'; x.lineWidth = 2.5; x.lineJoin = 'round'; x.stroke(); };
    for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) for (let k = 0; k < h[b * N + a]; k++) { const P = (i, j, m) => [px(a + i, b + j), py(a + i, b + j, k + m)]; cara([P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)], '#3aa0ff'); cara([P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)], '#2b6fd0'); cara([P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)], '#a9d8ff'); }
    K.texto.append(c);
  },
  trazo(d, K) {
    const { N, camino } = ArmarReto.trazo(d.n, K), hay = new Set(camino); let v = [camino[0]], veces = 0, fin = false; K.pantalla('trazo', 'Pasa por todos los cuadros sin levantar el lápiz y sin repetir.', 'Toca el cuadro de al lado. Si te equivocas, toca uno anterior para volver.'); const z = K.zona, t = document.createElement('div'), f = document.createElement('div'); z.className = 'cuadros trazo'; t.className = 'cuadro'; f.className = 'fichas'; t.style.gridTemplateColumns = `repeat(${N},1fr)`;
    const junto = (a, b) => Math.abs(a % N - b % N) + Math.abs(Math.floor(a / N) - Math.floor(b / N)) === 1, pinta = () => cs.forEach((c, i) => { const k = v.indexOf(i); c.className = !hay.has(i) ? 'pared' : k < 0 ? '' : k === v.length - 1 ? 'mano' : 'ya'; c.textContent = !hay.has(i) ? '' : k === v.length - 1 ? '✏️' : k >= 0 ? String(k + 1) : ''; c.setAttribute('aria-label', !hay.has(i) ? 'Pared' : k < 0 ? 'Libre' : 'Paso ' + (k + 1)); });
    const cs = Array.from({ length: N * N }, (_, i) => K.boton('', '', () => { if (fin || !hay.has(i)) return; const k = v.indexOf(i); if (k >= 0) { v = v.slice(0, k + 1); Sonido.tono(1); return pinta(); } if (!junto(i, v[v.length - 1])) return Sonido.no(); v.push(i); Sonido.tono(1 + v.length % 9); pinta(); if (v.length === hay.size) { fin = true; K.acierto(); } })); f.append(K.boton('🔄 Empezar de nuevo', 'orden', () => { if (fin) return; v = [camino[0]]; if (++veces > 3) K.fallitos(); pinta(); })); t.append(...cs); z.append(t, f); pinta();
  }
});
