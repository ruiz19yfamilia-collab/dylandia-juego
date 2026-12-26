'use strict';
// De un garabato a una pista que se puede correr: quita los cruces, abre las curvas y separa las partes que quedaron juntas.
// Lo usan igual el editor (editor.js) y el servidor (pistas.js), que no acepta una pista mal hecha. No toca la pantalla ni la red.
// NOMBRES, APODOS, LUGARES, CENTROS y ADORNOS se guardan por su puesto en la lista: lo nuevo va siempre AL FINAL.
const Trazo = (() => {
  const NOMBRES = [['🌋', 'Volcán', 0], ['⛰️', 'Montaña', 1], ['🐉', 'Dragón', 0], ['🌀', 'Tornado', 0], ['⚡', 'Rayo', 0], ['🌊', 'Ola', 1], ['🦕', 'Dinosaurio', 0], ['🚀', 'Cohete', 0], ['🍕', 'Pizza', 1], ['🐍', 'Serpiente', 1], ['👑', 'Corona', 1], ['🤖', 'Robot', 0], ['🍩', 'Dona', 1], ['⭐', 'Estrella', 1], ['🐙', 'Pulpo', 0], ['🍭', 'Paleta', 1], ['🦁', 'León', 0], ['🎢', 'Montaña rusa', 1]];
  const APODOS = [['Loco', 'Loca'], ['Veloz', 'Veloz'], ['Gigante', 'Gigante'], ['Mágico', 'Mágica'], ['Feliz', 'Feliz'], ['Secreto', 'Secreta'], ['Dorado', 'Dorada'], ['Valiente', 'Valiente'], ['Brillante', 'Brillante'], ['Dormido', 'Dormida'], ['Saltarín', 'Saltarina'], ['Misterioso', 'Misteriosa'], ['Congelado', 'Congelada'], ['Picante', 'Picante'], ['Espacial', 'Espacial'], ['Supersónico', 'Supersónica']];
  const LUGARES = ['isla', 'nieve', 'arena', 'noche', 'dulce', 'luna', 'fuego', 'dino', 'mar', 'juguete'];
  const CENTROS = ['', 'faro', 'flor', 'montana', 'molino', 'piramide', 'rueda', 'hielo', 'volcan', 'torre', 'copa'];
  const ADORNOS = ['arcoiris', 'estrella', 'palmera', 'paleta', 'globos', 'castillo', 'dino', 'cohete', 'muneco']; // los dos primeros pueden ir sobre la pista
  const MEDIO = 9, FIN = 166, MAX_ADORNOS = 40, MAX_RAMPAS = 6, d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), largo = q => q.reduce((s, p, i) => s + d2(p, q[(i + 1) % q.length]), 0);

  // Un punto cada 2 metros por una línea cerrada (el último punto repite el primero)
  function repartir(fino) {
    const q = []; let L = 0; for (let i = 1; i < fino.length; i++) L += Math.hypot(fino[i][0] - fino[i - 1][0], fino[i][1] - fino[i - 1][1]);
    const N = Math.round(L / 2), salto = L / N; let resto = 0;
    for (let i = 1; i < fino.length && q.length < N; i++) { const [a, b] = [fino[i - 1], fino[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = resto; while (s < l && q.length < N) { q.push([a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l]); s += salto; } resto = s - l; }
    return q;
  }
  // De unos cuantos puntos a una curva cerrada suave
  function trazar(puntos) {
    const n = puntos.length, fino = [];
    for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(k => puntos[(i + k + n) % n]); for (let k = 0; k < 40; k++) { const t = k / 40, h = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); fino.push([h(0), h(1)]); } }
    fino.push(fino[0]); return repartir(fino);
  }
  // n puntos a la misma distancia por una línea cerrada
  function parejo(q, n) {
    const L = largo(q), paso = L / n, r = []; let i = 0, hecho = 0;
    for (let k = 0; k < n; k++) { const s = k * paso; let l = d2(q[i], q[(i + 1) % q.length]); while (hecho + l < s && i < q.length - 1) { hecho += l; i++; l = d2(q[i], q[(i + 1) % q.length]); } const t = l ? Math.min(1, (s - hecho) / l) : 0, a = q[i], b = q[(i + 1) % q.length]; r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    return r;
  }
  // Donde la línea se cruza, se le da la vuelta a ese pedazo: queda el mismo dibujo, pero sin cruces
  function sinCruces(q) {
    const n = q.length, lado = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), cruza = (a, b, c, d) => lado(a, b, c) * lado(a, b, d) < 0 && lado(c, d, a) * lado(c, d, b) < 0;
    for (let vez = 0, hubo = true; hubo && vez < 400; vez++) { hubo = false; for (let i = 0; i < n && !hubo; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (cruza(q[i], q[i + 1], q[j], q[(j + 1) % n])) { q = [...q.slice(0, i + 1), ...q.slice(i + 1, j + 1).reverse(), ...q.slice(j + 1)]; hubo = true; break; } } }
    return q;
  }
  // Agranda el dibujo hasta llenar la isla
  function centrar(q) { const X = q.map(p => p[0]), Z = q.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), w = Math.max(1e-6, x1 - x0), h = Math.max(1e-6, z1 - z0), k = FIN * 2 / Math.max(w, h), a = Math.max(k, 130 / w), b = Math.max(k, 130 / h); return q.map(p => [(p[0] - (x0 + x1) / 2) * a, (p[1] - (z0 + z1) / 2) * b]); }
  // Empuja los puntos poco a poco: las curvas cerradas se abren, las partes vecinas se separan y nada se sale de la isla
  function relajar(q, veces, suave) {
    for (let v = 0; v < veces; v++) {
      if (v % 6 === 0) q = parejo(q, Math.max(30, Math.min(330, Math.round(largo(q) / 6))));
      const n = q.length, m = q.map(p => [0, 0]);
      for (let i = 0; i < n; i++) {
        const a = q[(i - 2 + n) % n], b = q[i], c = q[(i + 2) % n], area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2, R = d2(a, b) * d2(b, c) * d2(a, c) / (4 * area || 1e-9), k = suave + (R < 19 ? .4 * (1 - R / 19) + .06 : 0);
        m[i][0] += ((a[0] + c[0]) / 2 - b[0]) * k; m[i][1] += ((a[1] + c[1]) / 2 - b[1]) * k;
        for (let j = i + 9; j < n; j++) { if (n - j + i < 9) break; const dx = q[j][0] - b[0], dz = q[j][1] - b[1]; if (dx > 41 || dx < -41 || dz > 41 || dz < -41) continue; const d = Math.hypot(dx, dz) || .01; if (d >= 41) continue; const e = (41 - d) * .22 / d; m[i][0] -= dx * e; m[i][1] -= dz * e; m[j][0] += dx * e; m[j][1] += dz * e; }
      }
      for (let i = 0; i < n; i++) { const l = Math.hypot(...m[i]), t = l > 5 ? 5 / l : 1; q[i] = [Math.max(-FIN, Math.min(FIN, q[i][0] + m[i][0] * t)), Math.max(-FIN, Math.min(FIN, q[i][1] + m[i][1] * t))]; }
    }
    return q;
  }
  // Mide una pista ya trazada: la curva más cerrada, lo más cerca que pasan dos partes y qué tan lejos llega
  function medir(p) {
    const N = p.length; let radio = 1e9, cerca = 1e9, lejos = 0;
    for (let i = 0; i < N; i++) { const a = p[(i - 3 + N) % N], b = p[i], c = p[(i + 3) % N], area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2; radio = Math.min(radio, d2(a, b) * d2(b, c) * d2(a, c) / (4 * area || 1e-9)); lejos = Math.max(lejos, Math.abs(b[0]), Math.abs(b[1])); for (let j = i + 28; j < N; j++) { if (N - j + i < 28) break; cerca = Math.min(cerca, d2(b, p[j])); } }
    return { radio, cerca, lejos, L: N * 2 };
  }
  const sirve = p => { if (p.length < 130 || p.length > 1500) return false; const m = medir(p); return m.radio >= 10.5 && m.cerca >= 34 && m.lejos <= 174; };
  // Cuánto dobla en cada punto, y el tramo más recto para poner la salida
  const dobla = p => { const N = p.length; return p.map((_, i) => { const a = p[(i - 2 + N) % N], b = p[i], c = p[(i + 2) % N], g = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); return Math.atan2(Math.sin(g), Math.cos(g)); }); };
  const peor = (C, i, a, b) => { let m = 0; for (let k = a; k <= b; k++) m = Math.max(m, Math.abs(C[(i + k + C.length * 2) % C.length])); return m; };
  function salida(q) { const p = trazar(q), C = dobla(p), n = q.length; let mejor = 9, en = 0; for (let k = 0; k < n; k++) { let i = 0, d = 1e9; for (let j = 0; j < p.length; j++) { const e = d2(p[j], q[k]); if (e < d) { d = e; i = j; } } const m = peor(C, i, -17, 15); if (m < mejor - .004) { mejor = m; en = k; } } return [...q.slice(en), ...q.slice(0, en)]; }

  // El garabato completo → los puntos de una pista que sirve (o null si es muy corto)
  function arreglar(crudo) {
    if (!Array.isArray(crudo) || crudo.length < 6) return null; let q = crudo.filter((p, i) => !i || d2(p, crudo[i - 1]) > 1e-6); if (q.length < 6 || !largo(q)) return null;
    q = relajar(centrar(sinCruces(parejo(q, 72))), 70, .05);
    for (let vez = 0; vez < 14; vez++) { q = relajar(q, 40, .03 + vez * .035); const n = Math.max(12, Math.min(200, Math.round(largo(q) / 11))), r = parejo(q, n).map(p => p.map(Math.round)); if (sirve(trazar(r))) { const s = salida(r); return sirve(trazar(s)) ? s : r; } if (vez === 7) q = sinCruces(parejo(q, 90)); }
    return salida([...Array(40).keys()].map(i => [Math.round(Math.cos(i / 40 * 2 * Math.PI) * 150), Math.round(Math.sin(i / 40 * 2 * Math.PI) * 105)])); // no hubo manera: un óvalo siempre sirve
  }
  // Una pista al azar
  function sorpresa(azar = Math.random) { const n = 9 + Math.floor(azar() * 6), g = azar() * 6; return arreglar([...Array(n * 12).keys()].map(i => i / 12).map((k, _, l) => { const f = Math.floor(k), t = k - f, s = t * t * (3 - 2 * t); l.r = l.r || [...Array(n)].map(() => 55 + azar() * 115); const R = l.r[f] * (1 - s) + l.r[(f + 1) % n] * s, a = g + k / n * 2 * Math.PI; return [Math.cos(a) * R, Math.sin(a) * R]; })); }

  // Un salto necesita recta antes y después, y estar lejos de la salida y de los otros. s: punto de la pista (uno cada 2 metros)
  const cabeSalto = (p, C, s, otros) => s > 34 && s < p.length - 34 && peor(C, s, -9, 15) < .2 && !otros.some(o => Math.abs(o - s) < 42);
  const lejos = (p, x, z) => { let m = 1e9; for (const q of p) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < m) m = d; } return m; };
  const cabeAdorno = (p, k, x, z, otros) => Math.abs(x) <= 188 && Math.abs(z) <= 188 && (k === 0 ? lejos(p, x, z) < 2 : k === 1 || lejos(p, x, z) > 18) && !otros.some(o => Math.hypot(o[1] - x, o[2] - z) < (k < 2 || o[0] < 2 ? 6 : 13));

  // Lo que se guarda: { id, n:[nombre, apodo], l: lugar, c: centro, v: vueltas, p:[x,z,x,z…], r:[saltos], a:[[adorno,x,z]…] }. Devuelve una copia limpia, o null si algo está mal
  const entero = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  function revisar(d) {
    if (!d || typeof d !== 'object' || !/^x_[a-z]{8}$/.test(d.id) || !Array.isArray(d.n) || !entero(d.n[0], 0, NOMBRES.length - 1) || !entero(d.n[1], 0, APODOS.length - 1) || !entero(d.l, 0, LUGARES.length - 1) || !entero(d.c, 0, CENTROS.length - 1) || !entero(d.v, 1, 3)) return null;
    if (!Array.isArray(d.p) || d.p.length % 2 || d.p.length < 24 || d.p.length > 400 || !d.p.every(v => entero(v, -175, 175)) || !Array.isArray(d.r) || d.r.length > MAX_RAMPAS || !Array.isArray(d.a) || d.a.length > MAX_ADORNOS) return null;
    const p = trazar(puntos(d)); if (!sirve(p)) return null; const C = dobla(p), r = [], a = [];
    for (const s of d.r) { if (!entero(s, 0, p.length) || !cabeSalto(p, C, s, r)) return null; r.push(s); }
    for (const q of d.a) { if (!Array.isArray(q) || !entero(q[0], 0, ADORNOS.length - 1) || !entero(q[1], -190, 190) || !entero(q[2], -190, 190) || !cabeAdorno(p, q[0], q[1], q[2], a)) return null; a.push([q[0], q[1], q[2]]); }
    return { id: d.id, n: [d.n[0], d.n[1]], l: d.l, c: d.c, v: d.v, p: [...d.p], r, a };
  }
  const puntos = d => { const l = []; for (let i = 0; i < d.p.length; i += 2) l.push([d.p[i], d.p[i + 1]]); return l; };
  const nombre = d => { const n = NOMBRES[d.n[0]]; return `${n[1]} ${APODOS[d.n[1]][n[2]]}`; };
  // Cuántas curvas tiene y qué tan difícil es (0 a 3)
  function ficha(p) { const C = dobla(p); let n = 0, dentro = false; for (const c of C) { if (Math.abs(c) > .13) { if (!dentro) n++; dentro = true; } else if (Math.abs(c) < .07) dentro = false; } const m = medir(p), k = n / (m.L / 100) + (m.radio < 17 ? .5 : 0); return { curvas: n, largo: m.L, nivel: k < 1 ? 0 : k < 1.6 ? 1 : k < 2.3 ? 2 : 3 }; }
  return { NOMBRES, APODOS, LUGARES, CENTROS, ADORNOS, MAX_ADORNOS, MAX_RAMPAS, repartir, trazar, arreglar, sorpresa, medir, sirve, dobla, cabeSalto, cabeAdorno, lejos, revisar, puntos, nombre, ficha };
})();
if (typeof module !== 'undefined') module.exports = Trazo;
