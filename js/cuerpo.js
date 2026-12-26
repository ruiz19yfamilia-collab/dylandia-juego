'use strict';
// 🧍 El cuerpo y la cara de todas las personas. Aquí están las medidas que se pueden cambiar (RASGOS) y cómo se dibuja cada parte.
// Un rasgo nuevo va SIEMPRE al final de su lista: cada uno ocupa una letra en `look.cu` (cuerpo) o `look.ca` (cara), y mover el orden cambiaría a todos.
// Lo mismo con las opciones: la nueva va al final. La altura es solo para verse: no cambia lo rápido que se corre ni por dónde se pasa.
const RASGOS = {
  cu: [
    ['altura', 'Altura', '📏', 'barra', 'Bajito', 'Alto'], ['ancho', 'Cuerpo', '🧍', 'barra', 'Delgado', 'Robusto'], ['hombros', 'Hombros', '🤷', 'barra', 'Angostos', 'Anchos'],
    ['barriga', 'Barriga', '🐻', 'barra0', 'Plana', 'Redonda'], ['piernas', 'Piernas', '🦵', 'barra', 'Cortas', 'Largas'], ['brazos', 'Brazos', '💪', 'barra', 'Delgados', 'Fuertes'],
    ['cabeza', 'Cabeza', '🙂', 'barra', 'Pequeña', 'Grande'], ['pies', 'Pies', '🦶', 'barra', 'Pequeños', 'Grandes'],
    ['aretes', 'Aretes', '✨', 'forma', ['Sin aretes', 'Bolitas', 'Aros', 'Estrellas', 'Audífono para oír']], ['muneca', 'Muñeca', '⌚', 'forma', ['Nada', 'Reloj', 'Pulsera', 'Muchas pulseras']],
    ['cuello', 'Cuello', '🧣', 'forma', ['Nada', 'Bufanda', 'Collar', 'Corbatín', 'Medalla']]
  ],
  ca: [
    ['forma', 'Forma de la cara', '🙂', 'forma', ['Ovalada', 'Redonda', 'Cuadrada', 'Corazón', 'Larga', 'Cachetona']], ['ojos', 'Forma de los ojos', '👀', 'forma', ['Redondos', 'Almendra', 'Grandes', 'Dormilones', 'Gatunos', 'Rasgados', 'Felices']],
    ['iris', 'Color de los ojos', '🎨', 'color', [0x5a3620, 0x2b1a12, 0x8a5a2b, 0xa9772e, 0x4f7a3a, 0x2f9e6e, 0x2f78c4, 0x6fb4e8, 0x7d8a99, 0x7b4fc9, 0xd6569b, 0xe2a11b]], ['tamojos', 'Tamaño de los ojos', '🔍', 'barra', 'Pequeños', 'Grandes'],
    ['sepojos', 'Separación de los ojos', '↔️', 'barra', 'Juntos', 'Separados'], ['cejas', 'Cejas', '🤨', 'forma', ['Normales', 'Rectas', 'Arqueadas', 'Pobladas', 'Finas', 'Valientes', 'Tiernas']],
    ['nariz', 'Nariz', '👃', 'forma', ['Botón', 'Redonda', 'Respingada', 'Recta', 'Ancha', 'Aguileña']], ['tamnariz', 'Tamaño de la nariz', '🔍', 'barra', 'Pequeña', 'Grande'],
    ['boca', 'Boca', '👄', 'forma', ['Sonrisa', 'Gran sonrisa', 'De lado', 'Boquita', 'Tranquila', 'Sorpresa', 'Ventanita', 'Con frenos']], ['labios', 'Color de la boca', '💄', 'color', [0xb5605a, 0x8f4038, 0xd9807a, 0xe0607e, 0xc4304a, 0x7a3b52]],
    ['orejas', 'Orejas', '👂', 'forma', ['Normales', 'Pequeñas', 'Grandes', 'De duende']], ['marcas', 'Detalles', '🌟', 'forma', ['Nada', 'Pecas', 'Muchas pecas', 'Lunar', 'Hoyuelos', 'Curita', 'Mejillas rosadas']],
    ['pestanas', 'Pestañas', '👁️', 'forma', ['Cortas', 'Largas', 'Muy largas']], ['barba', 'Barba y bigote', '🧔', 'forma', ['Sin barba', 'Bigote', 'Perilla', 'Candado', 'Barba corta', 'Barba larga']],
    ['mechas', 'Mechas en el pelo', '🌈', 'color', [null, 0xff6fb0, 0x2f7bff, 0x3ac45a, 0x8f4fe8, 0xffc21a, 0xf0342e, 0xf4f6fb, 0x24d3c3]]
  ]
};
const Cuerpo = (() => {
  const A = Math.PI / 2, LETRAS = '0123456789abcdefghijklmnopqrstuvwxyz', MEDIO = 10, lados = f => [1, -1].flatMap(f), HEX = /^#[0-9a-f]{6}$/;
  // ---------- Guardar y leer los rasgos: una letra por rasgo ----------
  const base = r => r[3] === 'barra' ? MEDIO : 0, tope = r => r[3].startsWith('barra') ? MEDIO * 2 : (r[4].length - 1);
  function leer(look) {
    const o = {}; for (const g of ['cu', 'ca']) { const s = look && typeof look[g] === 'string' ? look[g] : ''; RASGOS[g].forEach((r, i) => { const n = i < s.length ? LETRAS.indexOf(s[i]) : -1; o[r[0]] = n < 0 ? base(r) : Math.min(tope(r), n); }); } return o;
  }
  const escribir = o => Object.fromEntries(['cu', 'ca'].map(g => [g, RASGOS[g].map(r => LETRAS[Math.max(0, Math.min(tope(r), Math.round(o[r[0]] ?? base(r))))]).join('')]));
  const color = (id, si) => typeof id === 'string' && HEX.test(id) ? parseInt(id.slice(1), 16) : si; // un color libre se guarda como '#rrggbb'
  // De rasgos a medidas. Sin rasgos queda la persona de siempre
  function medidas(q) {
    const k = n => ((q && q[n] !== undefined ? q[n] : MEDIO) - MEDIO) / MEDIO, a = k('altura'), w = 1 + k('ancho') * (k('ancho') > 0 ? .3 : .2);
    return { alto: 1 + a * .17, w, z: 1 + (w - 1) * .85, hom: 1 + k('hombros') * .13, bar: (q ? q.barriga || 0 : 0) / 20, cad: .86 + k('piernas') * .055, gr: Math.pow(w, .7) * (1 + k('brazos') * .22), gp: Math.pow(w, .75), cab: .9 * (1 + k('cabeza') * .14) * (1 - a * .06), pies: 1 + k('pies') * .2 };
  }
  const metros = q => 1.3 + (q.altura - MEDIO) * .022; // lo que dice la regla: de 1,08 a 1,52 m

  // ---------- Formas ----------
  // Une anillos [y, ancho, fondo, adelanto, cuadrado] en una forma lisa. El primero y el último se cierran solos
  function torno(aros, n, c, extra = {}) {
    const P = [], I = [], m = aros.length;
    for (const [y, rx, rz, cz = 0, p = 2.2] of aros) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, s = Math.sin(a), k = Math.cos(a), e = 2 / p; P.push(rx * Math.sign(s) * Math.pow(Math.abs(s), e), y, cz + rz * Math.sign(k) * Math.pow(Math.abs(k), e)); }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n, d = a + n, e = b + n; aros[0][0] < aros[m - 1][0] ? I.push(a, b, d, b, e, d) : I.push(a, d, b, b, d, e); }
    for (const [j, r] of [[0, aros[0]], [m - 1, aros[m - 1]]]) { const q = P.length / 3; P.push(0, r[0], r[3] || 0); for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; (j === 0) === (aros[0][0] < aros[m - 1][0]) ? I.push(q, b, a) : I.push(q, a, b); } }
    return hecha(P, I, c, extra);
  }
  function hecha(P, I, c, extra) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return { g, p: [0, 0, 0], c, ...extra }; }
  let det = true; // con detalle (jugadores) o sencillo (vecinos y gráficos bajos)
  const huevo = (rx, ry, rz, x, y, z, c, r, n = 10) => ({ g: new THREE.SphereGeometry(1, det ? n : Math.min(n, 7), det ? Math.max(5, Math.round(n * .7)) : 4).scale(rx, ry, rz), p: [x, y, z], c, r });
  const tubo = (l, R, c, n = 8, lado = 5) => ({ g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map(q => new THREE.Vector3(...q))), n, R, lado), p: [0, 0, 0], c });

  // Una tira que se adelgaza en las puntas (labios y cejas). `ini` es qué tan gruesa empieza
  function tira(l, R, c, n = 10, ini = .06) { if (!det) n = 4; const W = det ? 7 : 5, q = tubo(l, 1, c, n, W - 1), V = q.g.attributes.position, K = q.g.parameters.path; for (let i = 0; i <= n; i++) { const p = K.getPointAt(i / n), r = R * Math.pow(Math.sin(Math.PI * (ini + i / n * (.94 - ini))), .6); for (let j = 0; j < W; j++) { const k = i * W + j; V.setXYZ(k, p.x + (V.getX(k) - p.x) * r, p.y + (V.getY(k) - p.y) * r, p.z + (V.getZ(k) - p.z) * r); } } q.g.computeVertexNormals(); return q; }

  // ---------- La cabeza: anillos [y, ancho, fondo, adelanto] y cómo los cambia cada forma ----------
  const CARA = [[1.452, .05, .06, .075], [1.468, .115, .125, .055], [1.51, .178, .185, .034], [1.57, .228, .226, .016], [1.64, .264, .249, .006], [1.72, .284, .261, 0], [1.8, .288, .266, 0], [1.88, .274, .258, -.006], [1.945, .23, .22, -.012], [1.985, .155, .15, -.015], [2.003, .06, .06, -.015]];
  const FORMA = [[1, 1, 1, 2.2, 0], [1.1, 1.05, .98, 2.15, .012], [1.2, 1.02, 1.0, 2.75, .004], [.84, 1.0, 1.05, 2.2, 0], [.94, .95, .97, 2.25, -.028], [1.16, 1.1, .97, 2.2, .01]]; // quijada, mejillas, frente, cuadrado, mentón
  const curva = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function rostro(f) { const [q, m, fr, p, men] = FORMA[f] || FORMA[0]; return CARA.map(([y, rx, rz, cz]) => { const k = y < 1.64 ? q + (m - q) * curva(1.5, 1.64, y) : m + (fr - m) * curva(1.74, 1.88, y); return [y + men * (1 - curva(1.45, 1.62, y)), rx * k, rz * (1 + (k - 1) * .5), cz, p]; }); }
  function piel3(R) { // dónde queda la piel: ancho en una altura, y qué tan adelante en un punto (x, y)
    const en = y => { let i = 0; while (i < R.length - 2 && R[i + 1][0] < y) i++; const a = R[i], b = R[i + 1], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return a.map((v, k) => v + (b[k] - v) * t); };
    return { en, z: (x, y) => { const q = en(y), u = Math.min(.98, Math.abs(x) / q[1]); return q[3] + q[2] * Math.pow(1 - Math.pow(u, q[4]), 1 / q[4]); } };
  }
  // Un parche pegado a la cara entre dos curvas: bocas abiertas, dientes, bigotes
  function parche(S, x0, x1, abajo, arriba, alza, c, n = 8, m = 2) { const P = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = i / n, x = x0 + (x1 - x0) * u, y0 = abajo(u), y = y0 + (arriba(u) - y0) * j / m, h = alza * (m > 2 ? Math.sin(Math.PI * Math.min(.96, Math.max(.04, u))) * Math.sin(Math.PI * Math.min(.97, Math.max(.03, j / m))) * .7 + .3 : 1); P.push(x, y, S.z(x, y) + h); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } return hecha(P, I, c); }

  // [ancho, alto, párpado (0 a 1), giro, párpado de abajo]
  const OJO = [[1, 1.1, .2, 0, 0], [1.14, .92, .26, .1, .1], [1.16, 1.3, .1, 0, 0], [1.08, 1, .46, -.05, 0], [1.16, .9, .26, .26, .06], [1.2, .72, .24, .14, .1], [0, 0, 0, 0, 0]];
  const CEJA = [[.012, .022, -.006, .0125, 1], [.012, .012, .002, .0135, 1.02], [.012, .038, -.006, .0115, 1], [.012, .022, -.004, .02, 1.06], [.014, .028, -.004, .0075, .96], [-.014, .014, .02, .017, 1.04], [.03, .024, -.014, .0125, .92]]; // por dentro, al medio, por fuera, grueso, largo
  const NARIZ = [[.033, 1.676, .012, .016, .5], [.045, 1.672, .012, .022, .5], [.032, 1.69, .022, .017, .7], [.032, 1.668, .016, .018, 1], [.041, 1.668, .008, .031, .7], [.035, 1.66, .02, .02, 1.35]]; // punta, altura, salida, aletas, puente

  function cara(o, q, M, fino) {
    const R = rostro(q.forma), S = piel3(R), piel = o.piel, C = new THREE.Color(piel), oscura = k => new THREE.Color(piel).multiplyScalar(k).getHex(), t = [], n = fino ? 14 : 6, claro = C.r + C.g + C.b;
    const rubor = (q.marcas === 6 ? .62 : .24) * Math.min(1, .3 + claro * .4), rosa = new THREE.Color(claro > 1.5 ? 0xff5a4d : 0xc23a2c);
    t.push(torno(R, fino ? 24 : 12, piel, { pinta: (x, y, z, c) => { if (z > .05) { const d = ((Math.abs(x) - .165) / .06) ** 2 + ((y - 1.655) / .05) ** 2; c.lerp(rosa, rubor * Math.exp(-d)); } c.multiplyScalar(1 - .2 * (1 - curva(1.45, 1.54, y))); } }));
    // Ojos
    const e = OJO[q.ojos] || OJO[0], T = 1 + (q.tamojos - MEDIO) * .022, ex = .118 + (q.sepojos - MEDIO) * .0022, ey = 1.757, ez = S.z(ex, ey), pest = 0x1c1512, giro = .3, par = [];
    const iris = RASGOS.ca[2][4][q.iris] ?? 0x5a3620;
    for (const s of [1, -1]) {
      if (!e[0]) { t.push(tubo([[-.062, -.01], [-.036, .02], [0, .031], [.036, .02], [.062, -.01]].map(([x, y]) => [s * ex + x * T, ey + y * T, S.z(ex + x * s * T, ey + y) + .006]), .0105, pest, 10)); continue; }
      const w = .06 * e[0] * T, h = .053 * e[1] * T, prof = .03, z = ez - .008, r = [0, s * giro, 0], nx = Math.sin(s * giro), nz = Math.cos(giro), en = (d, dx = 0, dy = 0) => [s * ex + nx * d + dx * nz, ey + dy, z + nz * d - dx * nx];
      const g = q.ojos === 0 ? .92 : 1, ir = Math.min(h * .84, .042 * T) * g, ladea = l => ({ ...l, g: (l.g.rotateZ(s * e[3]), l.g) });
      t.push(ladea(huevo(w, h, prof, ...en(0), 0xfdfdfb, r, n + 2)), huevo(ir, ir, .012, ...en(prof - .006, -s * .004), iris, r, n), huevo(ir * .55, ir * .55, .009, ...en(prof + .0025, -s * .004), 0x0e0b0c, r, n), huevo(ir * .24, ir * .24, .005, ...en(prof + .0105, ir * .34, ir * .4), 0xffffff, r, 6));
      if (fino) t.push(huevo(ir * .13, ir * .13, .004, ...en(prof + .0105, -ir * .36, -ir * .36), 0xdfe9ff, r, 5));
      const tapa = (k, c, inf) => { const G = new THREE.SphereGeometry(1, n + 2, 6, 0, Math.PI * 2, 0, .35 + k * 1.75).scale(w * 1.07, h * 1.08, prof * 1.3); if (inf) G.rotateX(Math.PI).rotateY(0); G.rotateZ(s * e[3]); return { g: G, r, p: en(0), c }; };
      t.push(tapa(e[2], oscura(.93))); if (e[4]) t.push(tapa(e[4] - .08, oscura(.97), true)); if (fino) par.push(tapa(1, oscura(.93)));
      // La línea de las pestañas sigue el borde del párpado
      const yb = Math.cos(.35 + e[2] * 1.75) * h * 1.02, ca = Math.cos(s * e[3]), sa = Math.sin(s * e[3]), L = [2.95, 2.5, 2.05, 1.57, 1.09, .64, .19].map(f => { const x = Math.cos(f) * w * 1.04, y = Math.min(yb, Math.sin(f) * h * 1.04), u = Math.min(1, (x / w / 1.07) ** 2 + (y / h / 1.08) ** 2), zz = Math.sqrt(1 - u * .98) * prof * 1.3 + .001, X = x * ca - y * sa, Y = x * sa + y * ca; return [s * ex + X * nz + nx * zz, ey + Y, z - X * nx + nz * zz]; });
      const gr = [.0065, .0085, .0105][q.pestanas]; t.push(tira(L, gr, pest, 12, .12));
      if (q.pestanas) for (const u of q.pestanas > 1 ? [6, 5, 4, 3] : [6, 5]) { const b = s > 0 ? L[u] : L[6 - u], k = (u - 2.6) * .22; t.push({ g: new THREE.ConeGeometry(.006, .036, 4), p: [b[0] + s * .012 * k, b[1] + .012, b[2] + .008], c: pest, r: [.5, 0, -s * (.25 + k)] }); }
      // Los dos lados de los ojos se miran igual: el de la izquierda es espejo
    }
    // Cejas
    const [ci, cm, cf, cg, cl] = CEJA[q.cejas], cy = 1.848 + (T - 1) * .05, cejas = o.cejas ?? new THREE.Color(o.pelo).multiplyScalar(.72).getHex();
    for (const s of [1, -1]) t.push({ ...tira([[.056, ci], [.1, cm * .8 + ci * .2], [.145 * cl, cm], [.192 * cl, cf]].map(([x, y]) => { const X = x + ex - .118; return [s * X, cy + y, S.z(X, cy + y) + .004]; }), cg, cejas, 9, .3) });
    // Nariz
    const [nr, ny, ns, na, np] = NARIZ[q.nariz], nt = 1 + (q.tamnariz - MEDIO) * .04, zn = S.z(0, ny);
    t.push(huevo(nr * nt, nr * .92 * nt, nr * nt, 0, ny, zn + ns * nt, oscura(.985), null, n), ...lados(s => huevo(na * nt, na * .85 * nt, na * nt, s * nr * .82 * nt, ny - .008, zn + .002, oscura(.955), null, 7)), { ...huevo(nr * .5 * nt, .058, .02 + ns * np * .35, 0, ny + .048, zn - .006, piel, [-.12, 0, 0], n) });
    if (fino) t.push(...lados(s => huevo(.0065 * nt, .004 * nt, .007, s * nr * .42 * nt, ny - nr * .82 * nt, zn + ns * nt + nr * .2 * nt, oscura(.68), null, 6)));
    // Boca
    const lab = RASGOS.ca[9][4][q.labios] ?? 0xb5605a, by = 1.583, b = q.boca, lin = (l, g, c) => t.push(tira(l.map(([x, y]) => [x, by + y, S.z(x, by + y) + .003]), g, c, 12)), semi = (w, sube, baja) => [u => by + sube * (2 * u - 1) ** 2 - baja * (1 - (2 * u - 1) ** 2), u => by + sube * (2 * u - 1) ** 2 + .004], oscuraL = new THREE.Color(lab).multiplyScalar(.62).getHex();
    if (b === 1 || b === 6 || b === 7) { const w = .1, [aj, ar] = semi(w, .026, .05); t.push(parche(S, -w, w, aj, ar, .004, 0x6b2226, 12), parche(S, -w * .9, w * .9, u => ar(.05 + u * .9) - .022 * (1 - (2 * u - 1) ** 4), u => ar(.05 + u * .9) - .001, .0065, 0xffffff, 12), parche(S, -w * .5, w * .5, u => aj(.25 + u * .5) + .003, u => aj(.25 + u * .5) + .017 * (1 - (2 * u - 1) ** 2) + .003, .006, 0xe0707a, 8)); lin([[-w, .027], [-w * .5, .01], [0, .004], [w * .5, .01], [w, .027]], .0075, lab); lin([[-w, .027], [-w * .55, -.022], [0, -.049], [w * .55, -.022], [w, .027]], .0085, lab);
      if (b === 6) t.push(parche(S, -.011, .011, () => by - .018, () => by + .0, .009, 0x6b2226, 2)); if (b === 7) t.push(...[-3, -2, -1, 0, 1, 2, 3].map(k => { const x = k * .022, y = by - .007 + x * x * 2.6; return huevo(.0052, .0052, .004, x, y, S.z(x, y) + .009, [0x8fa3bd, 0x5ab4ff][Math.abs(k) % 2], null, 5); })); }
    else if (b === 5) { t.push(huevo(.032, .038, .012, 0, by - .008, S.z(0, by) - .002, 0x6b2226, null, 12)); const L = [...Array(9)].map((_, i) => { const a = i / 8 * Math.PI * 2; return [Math.sin(a) * .034, Math.cos(a) * .04 - .008]; }); lin(L, .009, lab); }
    else if (b === 3) { lin([[-.036, .003], [-.014, .008], [0, .004], [.014, .008], [.036, .003]], .0095, lab); lin([[-.03, -.001], [0, -.011], [.03, -.001]], .0115, new THREE.Color(lab).lerp(new THREE.Color(0xffffff), .12).getHex()); lin([[-.036, .002], [0, -.002], [.036, .002]], .0042, oscuraL); }
    else { const F = { 0: [[-.092, .024], [-.05, .002], [0, -.008], [.05, .002], [.092, .024]], 2: [[-.07, .0], [-.03, -.006], [.02, -.004], [.065, .012], [.095, .032]], 4: [[-.075, .006], [-.035, .0], [0, -.002], [.035, 0], [.075, .006]] }[b] || []; lin(F.map(([x, y]) => [x * .8, y * .82 - .0062]), .0112, new THREE.Color(lab).lerp(C, .35).getHex()); lin(F.map(([x, y]) => [x * .86, y * .9 + .0036]), .0085, new THREE.Color(lab).lerp(C, .2).getHex()); lin(F, .0058, oscuraL); }
    // Orejas
    const eo = [1, .8, 1.28, 1.05][q.orejas], ox = S.en(1.71)[1]; t.push(...lados(s => [huevo(.03 * eo, .068 * eo, .046 * eo, s * (ox + .008), 1.708, -.012, piel, [0, s * .35, -s * .12], n), huevo(.018 * eo, .044 * eo, .028 * eo, s * (ox + .02 * eo), 1.712, .002, oscura(.8), [0, s * .35, -s * .12], 7), ...(q.orejas === 3 ? [{ g: new THREE.ConeGeometry(.042, .17, 8).scale(.6, 1, 1), p: [s * (ox + .05), 1.8, -.03], c: piel, r: [-.25, 0, -s * .5] }] : [])]));
    // Aretes y audífono
    const ar = q.aretes, ao = s => [s * (ox + .02 * eo), 1.708 - .072 * eo, .004]; if (ar === 1) t.push(...lados(s => huevo(.016, .016, .016, ...ao(s), 0xffc93c, null, 8))); if (ar === 2) t.push(...lados(s => ({ g: new THREE.TorusGeometry(.036, .007, 6, 14), p: [ao(s)[0], ao(s)[1] - .03, .004], c: 0xffc93c, r: [0, A * .9, 0] }))); if (ar === 3) t.push(...lados(s => ({ g: new THREE.OctahedronGeometry(.026).scale(.7, 1.2, .7), p: [ao(s)[0], ao(s)[1] - .02, .004], c: 0x7fdcff }))); if (ar === 4) t.push(...lados(s => [huevo(.017, .045, .024, s * (ox + .02), 1.748, -.055, 0x3a86ff, [-.4, 0, 0], 8), tubo([[s * (ox + .02), 1.775, -.05], [s * (ox + .035), 1.77, -.01], [s * (ox + .032), 1.72, .012]], .006, 0xbfe0ff, 6, 4)]));
    // Detalles de la piel
    const punto = (x, y, r, c) => huevo(r, r, .004, x, y, S.z(x, y) + .001, c, [0, x * 2.2, 0], 6), pc = oscura(claro > 1.2 ? .68 : .6);
    if (q.marcas === 1 || q.marcas === 2) { const l = [[.1, 1.672], [.135, 1.69], [.17, 1.668], [.12, 1.648], [.155, 1.644]], m = [[.195, 1.69], [.09, 1.65], [.18, 1.63], [.14, 1.67], [.21, 1.665], [.03, 1.72], [.11, 1.7]]; t.push(...(q.marcas === 2 ? [...l, ...m] : l).flatMap(([x, y], i) => [punto(x, y, .0065 + i % 3 * .0012, pc), punto(-x + (i % 2 ? .006 : -.004), y - (i % 3) * .004, .0062 + (i + 1) % 3 * .0012, pc)])); }
    if (q.marcas === 3) t.push(punto(.1, 1.618, .0085, oscura(.38))); if (q.marcas === 4) t.push(...lados(s => huevo(.007, .017, .005, s * .128, by + .024, S.z(.128, by + .024) - .001, oscura(.66), [0, s * .5, -s * .25], 7)));
    if (q.marcas === 5) { const x = .165, y = 1.652, r = [0, .62, .35]; t.push({ g: new THREE.BoxGeometry(.1, .034, .01), p: [x, y, S.z(x, y) + .004], c: 0xf0b27a, r }, { g: new THREE.BoxGeometry(.034, .034, .013), p: [x + .001, y, S.z(x, y) + .004], c: 0xffe3c2, r }); }
    // Barba y bigote
    const bb = q.barba, pb = new THREE.Color(o.pelo).multiplyScalar(.82).getHex(), vello = { pinta: hebras }, bigote = () => lados(s => ({ ...parche(S, s > 0 ? .004 : -.088, s > 0 ? .088 : -.004, u => { const k = s > 0 ? u : 1 - u; return by + .02 - k * k * .02; }, u => { const k = s > 0 ? u : 1 - u; return by + .048 - k * k * .04; }, .02, pb, 8, 4), ...vello })), menton = (y0, y1, esc, fondo) => { const l = []; for (let i = 0; i <= 5; i++) { const y = y0 + (y1 - y0) * i / 5, r = S.en(Math.max(y, R[0][0])); l.push([y, r[1] * esc, r[2] * esc + fondo * .4, r[3] + fondo, r[4]]); } return { ...torno(l, 18, pb), ...vello }; };
    if ([1, 3, 4, 5].includes(bb)) t.push(...bigote()); if (bb === 2 || bb === 3) t.push({ ...huevo(.05, .05, .03, 0, 1.5, S.z(0, 1.5) - .004, pb, [-.35, 0, 0], 10), ...vello }); if (bb === 3) t.push(...lados(s => ({ ...tubo([[s * .086, by + .012, S.z(.086, by) + .004], [s * .088, by - .03, S.z(.088, by - .03) + .003], [s * .045, 1.5, S.z(.045, 1.5) + .003]], .013, pb), ...vello })));
    if (bb >= 4) { t.push(menton(1.44, 1.548, 1.07, .004), ...lados(s => ({ ...huevo(.035, .1, .075, s * (S.en(1.6)[1] * .93), 1.6, .06, pb, [0, 0, s * .16], 10), ...vello }))); if (bb === 5) t.push({ ...torno([[1.2, .03, .02, .2], [1.27, .1, .05, .19], [1.36, .15, .085, .155], [1.45, .17, .13, .09], [1.5, .175, .15, .06]], 16, pb), ...vello }); }
    return { t, S, par, cejas };
  }

  // ---------- Pelo ----------
  // Pinta hebras: vetas más claras y más oscuras, y un brillo arriba. Con mechas, algunas vetas cambian de color
  let mecha = null;
  function hebras(x, y, z, c) { const a = Math.atan2(x, z + .02), v = Math.sin(a * 17 + y * 5) * .5 + Math.sin(a * 41 - y * 9) * .3; if (mecha && Math.sin(a * 6.5 + .9) > .45) c.set(mecha); c.multiplyScalar(.93 + v * .13 + .2 * Math.exp(-(((y - 1.93) / .045) ** 2)) * (z > -.2 ? 1 : .5)); }
  // Un casco de pelo que sigue la cabeza. `borde(a)` dice hasta dónde baja: a = 0 es la frente y a = π la nuca
  function casquete(c, borde, grueso = .03, sube = 0, n = 30) {
    if (!det) n = 16; const S = piel3(rostro(0)), P = [], I = [], F = det ? 9 : 4, top = 2.0; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI, b = borde(Math.abs(a), a); for (let j = 0; j <= F; j++) { const u = j / F, y = b + (top - b) * Math.sin(u * A), q = S.en(y), dentro = j === 0 ? -.012 : grueso * (.75 + .25 * Math.sin(u * Math.PI)) + Math.sin(a * 13 + u * 3) * .0045, s = Math.sin(a), k = Math.cos(a), e = 2 / q[4], tapa = 1 - Math.pow(u, 6) * .9; P.push((q[1] * tapa * 1.02 + dentro) * Math.sign(s) * Math.pow(Math.abs(s), e), y + (j ? grueso * u * u + sube * u * u : 0), q[3] + (q[2] * tapa * 1.02 + dentro) * Math.sign(k) * Math.pow(Math.abs(k), e)); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < F; j++) { const a = i * (F + 1) + j, b = (i + 1) % n * (F + 1) + j; I.push(a, b, a + 1, b, b + 1, a + 1); }
    const k = P.length / 3; P.push(0, top + grueso + sube + .006, -.015); for (let i = 0; i < n; i++) I.push(i * (F + 1) + F, (i + 1) % n * (F + 1) + F, k); return hecha(P, I, c, { pinta: hebras, cabe: true });
  }
  const ladera = (f, l, n) => a => a < 1.25 ? f + (l - f) * curva(.75, 1.25, a) : a < 1.9 ? l : l + (n - l) * curva(1.9, 2.5, a); // alturas del borde: frente, lados y nuca
  // Un mechón: una gota curva que va por estos puntos
  function mechon(c, l, R, n = 9, plano = .6) { if (!det) n = 4; const W = det ? 9 : 6, q = tubo(l, 1, c, n, W - 1), g = q.g, V = g.attributes.position, K = g.parameters.path; for (let i = 0; i <= n; i++) { const u = i / n, p = K.getPointAt(u), r = R * Math.pow(Math.sin(Math.PI * Math.min(.985, .16 + u * .84)), .75); for (let j = 0; j < W; j++) { const k = i * W + j; V.setXYZ(k, p.x + (V.getX(k) - p.x) * r, p.y + (V.getY(k) - p.y) * r, p.z + (V.getZ(k) - p.z) * r * (plano + .4)); } } g.computeVertexNormals(); return { ...q, pinta: hebras }; }

  // Debajo de un gorro el pelo se aplasta para que no se asome
  function aplasta(q) { q = { ...q, g: q.g.clone() }; const P = q.g.attributes.position, [a, b, c] = q.p || [0, 0, 0]; if (q.r) return q; for (let i = 0; i < P.count; i++) { let x = P.getX(i) + a, y = P.getY(i) + b, z = P.getZ(i) + c; if (y > 1.84) { y = Math.min(y, 2.07); const m = .318 * Math.sqrt(Math.max(.02, 1 - ((y - 1.84) / .26) ** 2)), d = Math.hypot(x, z + .02); if (d > m) { x *= m / d; z = (z + .02) * m / d - .02; } P.setXYZ(i, x - a, y - b, z - c); } } return q; }

  // ---------- Armar ----------
  // Lleva cada punto a su medida: ensancha el cuerpo, saca la barriga y agranda la cabeza. Sirve igual para la ropa, los gorros y las mochilas
  const CUELLO = .04; // cuánto se levanta la cabeza sobre los hombros
  function ajusta(M, x, y, z) {
    const b = curva(1.42, 1.5, y), t = (1 - b) * curva(.55, .85, y), kx = 1 + (M.w - 1) * t * (Math.abs(x) > .6 ? .5 : 1), h = 1 + (M.hom - 1) * curva(1.1, 1.32, y) * (1 - b), s = 1 + (M.cab - 1) * b;
    let zz = z * (1 + (M.z - 1) * t) * s; if (M.bar && z > 0 && y < 1.42) zz += M.bar * .17 * Math.exp(-(((y - 1.06) / .15) ** 2)) * Math.min(1, z / .12) * Math.max(0, 1 - (x / .3) ** 2);
    return [x * kx * h * s, y > 1.46 ? 1.46 + (y - 1.46) * M.cab + CUELLO * b : y + CUELLO * b, zz];
  }
  const sombra = (x, y, z) => 1 - .24 * Math.exp(-(((y - 1.455) / .03) ** 2)) * (Math.hypot(x, z) < .2 ? 1 : 0) - .1 * (1 - curva(.78, 1.05, y));
  function acaba(g, f, som) { const P = g.attributes.position, C = g.attributes.color; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (f) P.setXYZ(i, ...f(x, y, z)); if (som) { const k = som(x, y, z); if (k !== 1) C.setXYZ(i, C.getX(i) * k, C.getY(i) * k, C.getZ(i) * k); } } return g; }
  const TORSO = [[.88, .222, .16, 0, 2.5], [.97, .232, .165, 0, 2.5], [1.08, .243, .17, 0, 2.6], [1.2, .262, .178, 0, 2.7], [1.29, .283, .172, 0, 2.6], [1.35, .29, .15, -.004, 2.3], [1.395, .245, .126, -.008, 2.1], [1.43, .165, .112, -.008, 2], [1.452, .11, .1, -.008, 2]];

  // ---------- Faldas ----------
  // Una falda es una fila { c, l, v, ... }: color, largo (0 = en la cintura, 1 = en el piso) y vuelo (cuánto se abre). Lo demás es opcional:
  // forma ('campana', 'recta', 'globo', 'tutu', 'sirena'), tablas (cuántos pliegues), borde (color del ruedo), capas (colores de arriba a abajo), degrada (color al que llega abajo), dibujo y dc (figuras pegadas y sus colores)
  const matTela = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const VUELO = { campana: t => Math.pow(t, .8), recta: t => t, globo: t => Math.sin(Math.PI * Math.min(.9, t * .86)) * 1.1, tutu: t => Math.pow(t, .55), sirena: t => t < .62 ? .06 + .02 * t : .072 + Math.pow((t - .62) / .38, 1.3) };
  const FIGURA = {
    lunares: (c, n, x) => [huevo(.02, .02, .007, 0, 0, 0, c[n % c.length], null, 6)],
    flores: (c, n) => [...[0, 1, 2, 3, 4].map(i => huevo(.0145, .0145, .006, Math.sin(i * 1.257) * .021, Math.cos(i * 1.257) * .021, 0, c[n % c.length], null, 5)), huevo(.013, .013, .011, 0, 0, 0, 0xffd23f, null, 5)],
    corazones: (c, n) => [...lados(s => huevo(.015, .015, .007, s * .012, .008, 0, c[n % c.length], null, 6)), { g: new THREE.BoxGeometry(.028, .028, .01), p: [0, -.003, 0], c: c[n % c.length], r: [0, 0, A / 2] }],
    estrellas: (c, n) => [0, 1, 2, 3, 4].map(i => ({ g: new THREE.ConeGeometry(.013, .042, 4).translate(0, .016, 0).rotateZ(-i * 1.257), p: [0, 0, 0], c: c[n % c.length] })),
    frutas: (c, n) => [{ g: new THREE.ConeGeometry(.022, .04, 7).rotateX(Math.PI).scale(1, 1, .5), p: [0, 0, 0], c: c[n % c.length] }, huevo(.018, .007, .009, 0, .021, 0, 0x2fa84f, null, 5)],
    brillos: (c, n) => [{ g: new THREE.OctahedronGeometry(.013).scale(.8, 1.2, .5), p: [0, 0, 0], c: c[n % c.length] }]
  };
  function tela(F, M, y0 = .975) { // las piezas de la falda, ya a la medida del cuerpo
    const N = det ? (F.tablas ? Math.min(66, F.tablas * 3) : 40) : 16, H = det ? 11 : 6, L = M.cad / .86, piso = M.cad - .8 * L, alto = y0 - piso, V = VUELO[F.forma || 'campana'], tablas = det ? F.tablas || 0 : 0, t = [], T = new THREE.Color(), B = [];
    const radio = (u, a, mas) => { const y = y0 - alto * F.l * u, v = V(u) * F.v + mas, pl = tablas ? 1 + Math.cos(a * tablas) * .045 * Math.min(1, u * 1.6) : 1 + Math.cos(a * 7 + .6) * .035 * u * Math.min(1, F.v * 5), bx = .02 * Math.min(1, u * 6); let x = (.235 + bx + v) * pl * M.w, z = (.176 + bx + v * .95) * pl * M.z; if (M.bar) z += M.bar * .17 * Math.max(0, Math.cos(a)) * Math.exp(-(((y - 1.02) / .2) ** 2)); return [Math.sin(a) * x, y, Math.cos(a) * z]; };
    const hoja = (u0, u1, c, mas, pinta) => { const P = [], I = []; for (let j = 0; j <= H; j++) for (let i = 0; i < N; i++) P.push(...radio(u0 + (u1 - u0) * j / H, i / N * Math.PI * 2, mas * (.4 + .6 * j / H))); for (let j = 0; j < H; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; I.push(a, a + N, b, b, a + N, b + N); } t.push(hecha(P, I, c, { pinta })); };
    const pliega = (x, y, z, q) => { const a = Math.atan2(x / M.w, z / M.z); if (tablas) q.multiplyScalar(.93 + .1 * Math.cos(a * tablas)); if (F.degrada !== undefined) q.lerp(T.set(F.degrada), Math.max(0, Math.min(1, (y0 - y) / (alto * F.l) * 1.15 - .15))); if (F.rayas) { const k = Math.floor((y0 - y) / alto / F.rayas[1] + .001); if (k % 2) q.set(F.rayas[0]); } };
    if (F.capas) F.capas.forEach((c, k) => { const n = F.capas.length, a = Math.max(0, k / n - .03), b = (k + 1) / n; hoja(a, b, c, .012 + (n - k) * .006 + (F.forma === 'tutu' ? 0 : .028), pliega); }); else hoja(0, 1, F.c, 0, pliega);
    if (F.forma === 'tutu' && det) for (const [k, c] of (F.tules || [F.c, F.c]).entries()) hoja(.25, .97 - k * .1, c, .03 * (k + 1), pliega);
    if (F.borde !== undefined) hoja(1 - .035 / F.l, 1.005, F.borde, .009, null);
    if (F.enagua !== undefined) hoja(.8, 1 + .045 / F.l, F.enagua, -.012, null);
    if (F.dibujo && det) { const c = [].concat(F.dc ?? 0xffffff), m = F.l < .55 ? 2 : F.l < .8 ? 3 : 4; let n = 0; for (let j = 0; j < m; j++) { const q = Math.round(9 + j * 2); for (let i = 0; i < q; i++) { const u = .2 + (j + .35) / m * .78, a = (i + (j % 2) * .5) / q * Math.PI * 2, p = radio(Math.min(.95, u), a, F.capas ? .045 : .007); B.push({ p, a, f: FIGURA[F.dibujo](c, n++) }); } } }
    for (const { p, a, f } of B) for (const k of f) { const g = k.g.index ? k.g.toNonIndexed() : k.g; if (k.r) g.rotateZ(k.r[2]); g.translate(...k.p); g.rotateX(-.25 * Math.min(1, F.v * 4)); g.rotateY(a); g.translate(...p); t.push({ g, p: [0, 0, 0], c: k.c }); }
    return t;
  }
  // La tela sigue a las piernas: adelante la empuja la que va más adelante y atrás la que va más atrás. Así no se asoman al correr, al sentarse ni al bailar
  function ponerFalda(g, F) {
    const u = g.userData, M = u.M, G = juntar(tela(F, M)), P = G.attributes.position, B = P.array.slice(), n = P.count, S = new Float32Array(n), W = new Float32Array(n), K = new Float32Array(n), cad = M.cad, m = new THREE.Mesh(G, matTela); let antes = '';
    for (let i = 0; i < n; i++) { const x = B[i * 3], y = B[i * 3 + 1], z = B[i * 3 + 2]; S[i] = Math.max(0, Math.min(1, x / .2 + .5)); W[i] = Math.max(0, Math.min(1, z / (Math.hypot(x, z) || 1) * .5 + .5)); K[i] = (1 - curva(-.12, .02, y - cad)) * (F.forma === 'tutu' ? .3 : 1); }
    const mueve = () => {
      const a = u.pi.rotation, b = u.pd.rotation, sy = u.pi.scale.y, clave = a.x.toFixed(3) + b.x.toFixed(3) + a.z.toFixed(2) + b.z.toFixed(2) + sy.toFixed(2); if (clave === antes) return; antes = clave;
      const A1 = Math.max(-2, Math.min(2, a.x)), A2 = Math.max(-2, Math.min(2, b.x)), mn = Math.min(A1, A2), mx = Math.max(A1, A2), V = P.array;
      for (let i = 0; i < n; i++) { const q = i * 3, k = K[i]; if (!k) continue; const s = S[i], suyo = A2 + (A1 - A2) * s, de = mn < 0 ? Math.min(suyo, mn * .6) : mn, at = mx > 0 ? Math.max(suyo, mx * .6) : mx, r = (at + (de - at) * W[i]) * k, y = (B[q + 1] - cad) * sy, z = B[q + 2], c = Math.cos(r), e = Math.sin(r); V[q] = B[q] + (b.z + (a.z - b.z) * s) * -y * k; V[q + 1] = cad + y * c - z * e * (.68 + .32 * Math.min(1, -y / .22)); V[q + 2] = y * e + z * c; }
      P.needsUpdate = true;
    };
    G.computeBoundingSphere(); G.boundingSphere.radius *= 1.7; m.castShadow = true; m.onBeforeRender = mueve; u.falda = m; u.mueveFalda = mueve; u.cuerpo.add(m); return m;
  }

  // ---------- Zapatos con otra forma: baletas, sandalias, botas altas y tenis de caña ----------
  const CALZA = ['baleta', 'sandalia', 'alta', 'cana'];
  function calzado(o, za, piel, zp, zap, F, B, aro, fino) {
    const n = fino ? 18 : 8, osc = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex(), l = [], c2 = o.adorno && o.adorno[1], suela = c => torno([zp(-.86, .074, .163, .045), zp(-.856, .081, .17, .045), zp(-.838, .081, .17, .045), zp(-.834, .074, .163, .045)], n, c), pie = () => torno([zp(-.84, .066, .15, .042), zp(-.815, .069, .15, .04), zp(-.785, .06, .118, .022), zp(-.75, .05, .075, -.004), zp(-.71, .046, .056, -.01), zp(-.68, .044, .05, -.01)], n, piel);
    if (o.calzado === 'baleta') { l.push(suela(osc(za, .7)), pie(), torno([zp(-.838, .076, .163, .044), zp(-.812, .08, .163, .043), zp(-.798, .074, .155, .042), zp(-.803, .062, .14, .04)], n, za), huevo(.069 * F, .036, .062 * F, 0, zap(-.809), .142 * F, za, null, 10)); if (o.adorno && o.adorno[0] !== 'nada') l.push({ g: new THREE.TorusGeometry(.06, .009, 5, 14).scale(1, 1, 1.2), p: [0, zap(-.755), .0], c: za, r: [A + .25, 0, 0] }); }
    else if (o.calzado === 'sandalia') l.push(suela(za), pie(), ...[[-.8, .115, .068], [-.772, .055, .063]].map(([y, z, r]) => ({ g: new THREE.TorusGeometry(r * F, .011, 5, fino ? 14 : 8, Math.PI), p: [0, zap(y) - .028, z * F], c: c2 ?? za, r: [-.35, 0, 0] })), { g: new THREE.TorusGeometry(.053, .009, 5, 14), p: [0, zap(-.735), -.008], c: c2 ?? za, r: [A, 0, 0] }, ...(fino ? [-.04, -.014, .014, .04].map(x => huevo(.013, .011, .014, x * F, zap(-.822), (.186 - x * x * 9) * F, piel, null, 5)) : []));
    else { l.push(suela(o.calzado === 'cana' ? 0xffffff : osc(za, .55)), torno([zp(-.842, .078, .163, .044), zp(-.8, .08, .163, .042), zp(-.768, .074, .138, .024), zp(-.742, .068, .1, .0), zp(-.7, .064, .078, -.01), zp(-.66, .05, .06, -.01)], n, za)); if (o.calzado === 'alta') l.push(torno([aro(-.4, .078), aro(-.405, .098), aro(-.5, .1, -.004), aro(-.62, .093, -.006), aro(-.72, .08, -.004), aro(-.79, .078)], B, za), torno([aro(-.398, .084), aro(-.4, .104), aro(-.43, .104), aro(-.434, .09)], B, c2 ?? osc(za, .82))); else l.push(torno([aro(-.6, .07), aro(-.603, .083), aro(-.7, .08), aro(-.78, .078)], B, za), torno([aro(-.597, .07), aro(-.6, .087), aro(-.622, .087), aro(-.625, .07)], B, c2 ?? 0xffffff), ...(fino ? [0, 1, 2, 3].map(k => caja(.07 * F, .01, .014, 0, zap(-.765 + k * .032), (.1 - k * .02) * F, c2 ?? 0xffffff, [.6, 0, 0], .003)) : [])); }
    if (fino && o.adorno) { const [k, c = 0xffd23f] = o.adorno, y = zap(o.calzado === 'alta' ? -.43 : o.calzado === 'sandalia' ? -.768 : -.775), z = o.calzado === 'alta' ? .105 : o.calzado === 'sandalia' ? .125 * F : .13 * F; if (k === 'lazo') l.push(...lados(s => ({ g: new THREE.ConeGeometry(.024, .042, 7).scale(1, 1, .6), p: [s * .022, y, z], c, r: [0, 0, s * A] })), huevo(.011, .011, .011, 0, y, z + .008, c, null, 6)); if (k === 'flor') l.push(...[0, 1, 2, 3, 4].map(i => huevo(.013, .013, .008, Math.sin(i * 1.257) * .018, y + Math.cos(i * 1.257) * .018, z, c, null, 5)), huevo(.011, .011, .011, 0, y, z + .008, 0xffd23f, null, 5)); if (k === 'gema') l.push({ g: new THREE.OctahedronGeometry(.02).scale(1, 1, .7), p: [0, y, z + .004], c }); if (k === 'corazon') l.push(...lados(s => huevo(.014, .014, .009, s * .011, y + .007, z, c, null, 6)), { g: new THREE.BoxGeometry(.026, .026, .014), p: [0, y - .003, z], c, r: [0, 0, A / 2] }); if (k === 'pompon') l.push(huevo(.034, .034, .034, 0, y, z, c, null, 8)); }
    return l;
  }

  function crear(o) {
    const fino = det = !!o.fino, q = o.rasgos || leer(null), M = medidas(o.rasgos), g = new THREE.Group(), talla = new THREE.Group(), larga = o.manga === true || o.manga === 1 || o.manga === 4, t = [], N = fino ? 20 : 10, piel = o.piel, osc = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex(); talla.scale.setScalar(M.alto); g.add(talla);
    mecha = o.rasgos ? RASGOS.ca[14][4][q.mechas] : null;
    // Tronco: camisa con cuello, cintura y cadera
    const arr = (x, y, z, c) => { c.multiplyScalar(1 - .07 * Math.max(0, Math.sin(y * 34 + x * 9)) * curva(1.2, .92, y)); };
    t.push(torno(TORSO, N, o.camisa, { pinta: arr }), torno([[M.cad - .1, .14, .12, 0, 2.3], [M.cad - .04, .212, .158, 0, 2.5], [.9, .225, .163, 0, 2.5], [.93, .226, .164, 0, 2.5]], N, o.pantalon), torno(o.falda ? [[.928, .236, .172, 0, 2.4], [.934, .262, .2, 0, 2.3], [.982, .256, .194, 0, 2.3], [.988, .236, .17, 0, 2.4]] : [[.868, .232, .17, 0, 2.5], [.875, .238, .176, 0, 2.5], [.912, .238, .176, 0, 2.5], [.919, .232, .17, 0, 2.5]], N, o.cinto ?? 0x4a3426), torno([[1.4, .09, .088, -.01], [1.44, .083, .082, -.004], [1.53, .085, .085, 0]], fino ? 14 : 8, piel));
    t.push({ g: new THREE.TorusGeometry(.107, .017, 6, fino ? 20 : 12), p: [0, 1.44, -.004], c: osc(o.camisa, .8), r: [A, 0, 0] }); if (fino && o.cinto === undefined && !o.falda) t.push(caja(.06, .042, .012, 0, .893, .178, 0xd9b45a, null, .004));
    const K = cara(o, q, M, fino); t.push(...K.t);
    if (q.cuello === 1) t.push({ g: new THREE.TorusGeometry(.125, .05, 8, 18).scale(1, 1, 1.15), p: [0, 1.435, 0], c: 0xee4266, r: [A - .08, 0, 0] }, caja(.1, .36, .05, .09, 1.26, .19, 0xee4266, [0, 0, .08], .02), caja(.1, .05, .052, .1, 1.12, .19, 0xffffff, [0, 0, .08], .01)); if (q.cuello === 2) t.push(...[...Array(13)].map((_, i) => { const a = (i - 6) * .3; return huevo(.016, .016, .016, Math.sin(a) * .135, 1.41 - Math.cos(a) * .035, .02 + Math.cos(a) * .13, [0xff70a6, 0xffd23f, 0x3ac4d8][i % 3], null, 7); })); if (q.cuello === 3) t.push(...lados(s => ({ g: new THREE.ConeGeometry(.05, .1, 8).scale(1, 1, .5), p: [s * .05, 1.395, .15], c: 0xd7263d, r: [0, 0, s * A] })), huevo(.02, .024, .02, 0, 1.395, .158, 0xa81c30, null, 8)); if (q.cuello === 4) t.push(...lados(s => tubo([[s * .11, 1.43, .06], [s * .08, 1.33, .165], [0, 1.2, .185]], .009, 0x3a86ff, 8, 4)), { g: new THREE.CylinderGeometry(.05, .05, .014, 18), p: [0, 1.17, .19], c: 0xffc21a, r: [A, 0, 0] });
    if (o.extra) t.push(...o.extra); else if (o.gorra) t.push(...Ropa.piezas.gorra(o.gorra), casquete(o.pelo, ladera(1.95, 1.74, 1.6), .024), caja(.42, .5, .2, 0, 1.16, -.27, 0x3a86ff, null, .09), caja(.32, .2, .1, 0, 1.05, -.38, 0x2463c9, null, .04), ...lados(s => caja(.07, .46, .05, s * .17, 1.2, .175, 0x2463c9)));
    else t.push(...Ropa.piezas.FORMAS.peinado[o.largo ? 'largo' : 'corto'](o.pelo));
    const f = (x, y, z) => ajusta(M, x, y, z), c = new THREE.Mesh(acaba(juntar(t), f, sombra), matMate); c.castShadow = true; talla.add(c);
    // Brazos: hombro, codo un poco doblado y mano con dedos
    const gr = M.gr, sh = o.camisa, brazo = s => {
      const x = y => -y * .07 * s, aro = (y, r, cz = 0, p = 2) => [y, r * gr, r * 1.04 * gr, cz, p], incl = l => { for (const k of l) { k.g = k.g.index ? k.g.toNonIndexed() : k.g; if (k.r) { k.g.rotateX(k.r[0]); k.g.rotateY(k.r[1]); k.g.rotateZ(k.r[2]); k.r = null; } k.g.translate(...k.p); k.p = null; const P = k.g.attributes.position; for (let i = 0; i < P.count; i++) P.setX(i, P.getX(i) + x(P.getY(i))); } return l; }, B = fino ? 12 : 6, mz = .034, l = [];
      if (o.manga === 3) l.push(torno([aro(.055, .03), aro(.04, .055), aro(0, .068), aro(-.1, .066), aro(-.2, .062), aro(-.26, .057, -.004), aro(-.34, .055, .006), aro(-.42, .048, .02), aro(-.51, .037, .031)], B, piel), torno([aro(.066, .03), aro(.05, .064), aro(.022, .083), aro(.008, .086), aro(0, .07)], B, sh)); // sin mangas
      else if (o.manga === 2) l.push(torno([aro(.075, .03), aro(.062, .08), aro(.01, .118), aro(-.06, .122), aro(-.125, .1), aro(-.15, .074), aro(-.156, .06)], B, sh, { pinta: (x, y, z, c) => c.multiplyScalar(.95 + .07 * Math.cos(Math.atan2(x, z) * 8)) })); // mangas abullonadas
      else if (o.manga === 4) l.push(torno([aro(.062, .03), aro(.044, .062), aro(0, .082), aro(-.1, .076), aro(-.24, .067, -.004), aro(-.36, .074, .01), aro(-.44, .098, .022), aro(-.49, .124, .03), aro(-.494, .06, .03)], B, sh)); // mangas de campana
      else l.push(torno(larga ? [aro(.062, .03), aro(.044, .062), aro(0, .084), aro(-.1, .08), aro(-.24, .069, -.004), aro(-.36, .064, .01), aro(-.47, .057, .028), aro(-.482, .05, .03)] : [aro(.062, .03), aro(.044, .062), aro(0, .084), aro(-.1, .083), aro(-.205, .081), aro(-.212, .07)], B, sh));
      if (o.manga === 4) l.push(torno([aro(-.4, .05, .02), aro(-.51, .037, .031)], B, piel)); else if (o.manga === 2 || o.manga === 3) { if (o.manga === 2) l.push(torno([aro(-.13, .066), aro(-.2, .063), aro(-.26, .057, -.004), aro(-.34, .055, .006), aro(-.42, .048, .02), aro(-.51, .037, .031)], B, piel), torno([aro(-.14, .07), aro(-.144, .08), aro(-.168, .08), aro(-.172, .068)], B, osc(sh, .86))); } else if (larga) l.push(torno([aro(-.452, .059, .027), aro(-.458, .064, .027), aro(-.486, .064, .03), aro(-.49, .055, .03)], B, osc(sh, .82))); else l.push(torno([aro(-.18, .062), aro(-.26, .057, -.004), aro(-.34, .055, .006), aro(-.42, .048, .02), aro(-.51, .037, .031)], B, piel), torno([aro(-.188, .083), aro(-.192, .087), aro(-.206, .087), aro(-.212, .08)], B, osc(sh, .86)));
      l.push(huevo(.034 * gr, .054, .046, 0, -.545, mz + .004, piel, null, fino ? 10 : 7)); const dedo = (a, b, r) => l.push(tubo([a, [(a[0] + b[0]) / 2 + s * .004, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + .003], b], r, piel, 4, 6), huevo(r, r, r, ...b, piel, null, 6));
      if (fino) { [-.026, -.008, .01, .027].forEach((z, i) => dedo([0, -.575, mz + z], [-s * .012, -.628 + Math.abs(i - 1.4) * .008, mz + z * 1.08 + .008], .0115)); dedo([-s * .004, -.535, mz + .044], [-s * .012, -.58, mz + .068], .0125); } else l.push(huevo(.02, .034, .034, -s * .008, -.595, mz + .006, piel, null, 6), huevo(.014, .028, .014, -s * .006, -.556, mz + .055, piel, [-.5, 0, 0], 5));
      if (s > 0 && q.muneca === 1) l.push(torno([aro(-.468, .054, .029), aro(-.47, .062, .029), aro(-.498, .06, .031), aro(-.5, .05, .031)], 12, 0x23252f), { g: new THREE.CylinderGeometry(.032, .032, .016, 14), p: [s * .062 * gr, -.484, .03], c: 0xffffff, r: [0, 0, A] }, { g: new THREE.TorusGeometry(.032, .006, 5, 14), p: [s * .068 * gr, -.484, .03], c: 0x3a86ff, r: [0, A, 0] }); if ((s > 0 && q.muneca === 2) || q.muneca === 3) l.push(...(q.muneca === 3 ? [0, 1, 2] : [0]).map(k => ({ g: new THREE.TorusGeometry((larga ? .063 : .05) * gr, .009, 5, 14), p: [0, -.49 + k * .024, .03 - k * .003], c: [0xff70a6, 0xffd23f, 0x3ac4d8][k], r: [A, 0, 0] })));
      return incl(l);
    };
    // Piernas: muslo, rodilla, pantorrilla y zapato
    const L = M.cad / .86, pierna = s => {
      const y = v => v * L, aro = (v, r, cz = 0, p = 2.1) => [y(v), r * M.gp, r * 1.06 * M.gp, cz, p], B = fino ? 14 : 7, l = [], za = o.zapato ?? 0xffffff, z0 = .86 * L - .86, zap = v => v - z0, F = M.pies, zp = (v, a, b, cz, p = 2.3) => [zap(v), a * F, b * F, cz * F, p];
      if (o.corto === 2) l.push(torno([aro(.05, .085), aro(-.03, .113), aro(-.17, .114), aro(-.2, .112), aro(-.206, .095)], B, o.pantalon), torno([aro(-.16, .1), aro(-.26, .094), aro(-.36, .08, .004), aro(-.42, .07, .004), aro(-.5, .072, -.01), aro(-.6, .066, -.012), aro(-.7, .046, -.006), aro(-.76, .044)], B, piel), ...(CALZA.includes(o.calzado) ? [] : [torno([aro(-.67, .053, -.005), aro(-.675, .057, -.005), aro(-.76, .055), aro(-.77, .04)], B, 0xf4f6fb)])); // pantaloneta debajo de una falda
      else if (o.corto === 3) l.push(torno([aro(.05, .085), aro(-.03, .112), aro(-.18, .106), aro(-.36, .084, .006), aro(-.46, .084, .004), aro(-.6, .104, -.004), aro(-.72, .128, .004), aro(-.775, .142, .012), aro(-.782, .09)], B, o.pantalon)); // bota campana
      else if (o.corto) l.push(torno([aro(.05, .085), aro(-.03, .113), aro(-.2, .116), aro(-.38, .114), aro(-.386, .098)], B, o.pantalon), torno([aro(-.34, .078), aro(-.42, .07, .004), aro(-.5, .072, -.01), aro(-.6, .066, -.012), aro(-.7, .046, -.006), aro(-.76, .044)], B, piel), torno([aro(-.67, .053, -.005), aro(-.675, .057, -.005), aro(-.76, .055), aro(-.77, .04)], B, 0xf4f6fb)); else l.push(torno([aro(.05, .085), aro(-.03, .112), aro(-.18, .108), aro(-.36, .088, .006), aro(-.44, .085, .004), aro(-.58, .083, -.008), aro(-.72, .078, -.002), aro(-.775, .082, .002), aro(-.782, .07)], B, o.pantalon, { pinta: (x, v, z, c) => { c.multiplyScalar(1 - .1 * Math.exp(-(((v - y(-.4)) / .03) ** 2)) - .07 * Math.exp(-(((v - y(-.72)) / .025) ** 2))); } }));
      if (CALZA.includes(o.calzado)) l.push(...calzado(o, za, piel, zp, zap, F, B, aro, fino)); else l.push(torno([zp(-.86, .076, .165, .045), zp(-.856, .083, .172, .045), zp(-.828, .083, .172, .045), zp(-.822, .076, .165, .045)], fino ? 18 : 8, o.bota ? 0x3b3035 : 0x39404f), torno([zp(-.83, .078, .163, .044), zp(-.8, .08, .163, .042), zp(-.768, .074, .138, .024), zp(-.742, .066, .1, .0), zp(-.71, .06, .074, -.012), zp(-.69, .05, .06, -.012)], fino ? 18 : 8, za));
      if (o.bota) l.push(torno([aro(-.5, .1), aro(-.51, .108), aro(-.62, .1), aro(-.72, .092), aro(-.8, .09)], B, za), torno([aro(-.492, .1), aro(-.495, .114), aro(-.53, .114), aro(-.535, .1)], B, osc(za, .8))); else if (fino && !CALZA.includes(o.calzado)) { l.push({ ...torno([zp(-.83, .081, .06, .152, 2.2), zp(-.8, .078, .056, .15, 2.2), zp(-.782, .055, .036, .148, 2.2)], 12, osc(za, .84)) }, ...[0, 1, 2].map(k => caja(.07 * F, .009, .014, 0, zap(-.762 + k * .02), (.098 - k * .026) * F, za === 0xffffff ? 0x8f9ab0 : 0xffffff, [.6, 0, 0], .003))); }
      return l;
    };
    const miembro = (x, v, piezas, s) => { const m = new THREE.Mesh(acaba(juntar(piezas), null, s), matMate); m.position.set(x, v, 0); m.castShadow = true; talla.add(m); return m; }, xb = (.262 * M.w * M.hom + .052 * gr), xp = .112 * Math.pow(M.w, .85), axila = (x, y) => 1 - .1 * Math.exp(-(((y + .12) / .1) ** 2)), ingle = (x, y) => 1 - .12 * curva(-.25, 0, y);
    g.userData = { pi: miembro(xp, M.cad, pierna(1), ingle), pd: miembro(-xp, M.cad, pierna(-1), ingle), bi: miembro(xb, 1.355, brazo(1), axila), bd: miembro(-xb, 1.355, brazo(-1), axila), fase: 0, cuerpo: c, talla, M, alto: M.alto, cad: M.cad, hom: 1.355 };
    if (o.falda) ponerFalda(g, o.falda);
    if (K.par.length) { const m = new THREE.Mesh(acaba(juntar(K.par), f, null), matMate); m.visible = false; c.add(m); g.userData.parpados = m; }
    const so = new THREE.Mesh(geoMancha, matMancha); so.scale.set(1.2 * M.alto, 1, 1.2 * M.alto); so.position.y = .04; g.add(so); g.userData.sombra = so;
    det = true; return g;
  }
  // Le pone piezas a una persona ya hecha (medidas como para la persona de siempre) y las ajusta a su cuerpo
  function poner(g, piezas) { const u = g.userData, m = new THREE.Mesh(acaba(juntar(piezas), (x, y, z) => ajusta(u.M, x, y, z), null), matMate); m.castShadow = true; u.cuerpo.add(m); return m; }
  // El dibujo del pecho se dobla con la camisa
  function pecho(g, mat) { const G = new THREE.PlaneGeometry(.38, .38, 8, 8), P = G.attributes.position, S = piel3(TORSO), M = g.userData.M; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i) + 1.17; P.setXYZ(i, ...ajusta(M, x, y, S.z(x, y) + .004)); } G.computeVertexNormals(); const m = new THREE.Mesh(G, mat); g.userData.cuerpo.add(m); return m; }
  const PECHO = piel3(TORSO), frente = (x, y) => PECHO.z(x, y); // qué tan adelante queda el pecho en ese punto
  return { frente, CALZA, VUELO, FIGURA, detalle: v => { det = v; }, leer, escribir, base, tope, color, medidas, metros, crear, poner, pecho, casquete, ladera, mechon, aplasta, hebras, huevo, tubo, torno, MEDIO };
})();
const crearPersona = o => Cuerpo.crear(o);
