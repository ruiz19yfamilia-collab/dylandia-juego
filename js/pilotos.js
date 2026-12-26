'use strict';
// La inteligencia de los que manejan solos: rivales de carrera y patrullas.
const Pilotos = (() => {
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), ang = d => Math.atan2(Math.sin(d), Math.cos(d)), mezclaV = (a, b, k) => a + (b - a) * k;
  // maestria: qué tan rápido va · valor: cuánto se arriesga en curvas y al adelantar
  const LISTA = [
    { nombre: 'Turbo', tipo: 'rayo',      color: 0xffc21a, maestria: 1.03, valor: 1 },
    { nombre: 'Luna',  tipo: 'carreras',  color: 0x9b5de5, maestria: 1.01, valor: .9 },
    { nombre: 'Rex',   tipo: 'dino',      color: 0x2fbf71, maestria: .98,  valor: .8 },
    { nombre: 'Nina',  tipo: 'carreras',  color: 0x3a86ff, maestria: .97,  valor: .7 },
    { nombre: 'Coco',  tipo: 'buggy',     color: 0xff8c42, maestria: .93,  valor: .6 },
    { nombre: 'Tito',  tipo: 'sedan',     color: 0xff70a6, maestria: .91,  valor: .4 },
    { nombre: 'Bruno', tipo: 'camioneta', color: 0x00bbc9, maestria: .88,  valor: .3 }
  ];

  // Dificultad de los rivales en los circuitos y las pistas de fantasía (en las carreras de la ciudad no se usa).
  // par: cuánto se parece su velocidad a la de tu carro · sitio: cuántos metros por delante quieren ir · espera: lo mínimo que aflojan cuando van adelante · curva: qué tan rápido las toman
  // fuga: si van muy adelante, a cuántas veces el ritmo real del jugador siguen · piso: pero nunca más lentos que esta parte de su velocidad
  const DIFICULTAD = [
    { ico: '🐣', nombre: 'Fácil', par: 0, sitio: 0, espera: .62, acel: 19, curva: 0, fuga: .84, piso: .35, premio: 1 },
    { ico: '😎', nombre: 'Normal', par: .4, sitio: 10, espera: .76, acel: 21, curva: 1.5, fuga: .96, piso: .4, premio: 1.2 },
    { ico: '🔥', nombre: 'Difícil', par: .75, sitio: 26, espera: .88, acel: 25, curva: 3.5, fuga: 1.03, piso: .55, premio: 1.4 },
    { ico: '🤯', nombre: 'Experto', par: 1, sitio: 36, espera: .91, acel: 28, curva: 5, fuga: 1.08, piso: .64, premio: 1.7 }
  ];
  // Mira el circuito una vez: cuánto y hacia dónde dobla en cada punto, y la mejor línea.
  function estudiar(r) {
    const N = r.p.length, C = r.curva = [];
    for (let i = 0; i < N; i++) { const a = r.en(i * 2 - 3), b = r.en(i * 2 + 3); C.push(ang(Math.atan2(-b.dx, b.dz) - Math.atan2(-a.dx, a.dz))); } // + = derecha
    const L = [];
    for (let i = 0; i < N; i++) {
      let v = 0; for (let k = -2; k <= 2; k++) { const c = C[(i + k + N) % N]; if (Math.abs(c) > Math.abs(v)) v = c; }
      if (Math.abs(v) > .25) { L.push(Math.sign(v) * 4.6); continue; }           // en la curva, por dentro
      let q = 0; for (let k = 4; k <= 16; k++) { const c = C[(i + k) % N]; if (Math.abs(c) > .3) { q = -Math.sign(c) * 4.2; break; } } // antes, por fuera
      L.push(q);
    }
    r.linea = L.map((_, i) => { let s = 0; for (let k = -4; k <= 4; k++) s += L[(i + k + N) % N]; return s / 9; });
  }

  // Maneja hacia un punto. Si se atasca, da reversa y vuelve a intentar.
  function ir(v, tx, tz, tope, dt, fisica) {
    const f = v.vx * Math.sin(v.a) + v.vz * Math.cos(v.a), d = ang(Math.atan2(tx - v.x, tz - v.z) - v.a);
    const dir = lim(-d * 2.6, -1, 1);
    if (Math.abs(d) > .7) tope = Math.min(tope, 11);
    if (v.reversa > 0) { v.reversa -= dt; v.perdido = (v.perdido || 0) + dt; fisica(v, dt, false, -dir, true); return; }
    if (tope > 3 && Math.abs(f) < 1.6) { v.atasco = (v.atasco || 0) + dt; v.perdido = (v.perdido || 0) + dt; if (v.atasco > .9) { v.atasco = 0; v.reversa = .9; } }
    else { v.atasco = 0; if (f > 5) v.perdido = 0; }
    fisica(v, dt, f < tope, dir, f > tope + 2.5 || (tope <= 0 && f > .5));
  }

  function correr(v, c, jugador, dt, fisica, tiempo) {
    const r = c.r, F = DIFICULTAD[r.circuito ? c.dif || 0 : 0], q = v.piloto, N = r.p.length, vel = Math.hypot(v.vx, v.vz);
    // ¿Por dónde voy?
    let mejor = 1e9, ms = v.s; for (let s = v.s - 8; s <= v.s + 20; s += 1) { const p = r.en(s), d = Math.hypot(p.x - v.x, p.z - v.z); if (d < mejor) { mejor = d; ms = s; } }
    if (mejor < 15) v.s = ms; else v.perdido = (v.perdido || 0) + dt;
    const aqui = r.en(v.s); v.lat = (v.x - aqui.x) * -aqui.dz + (v.z - aqui.z) * aqui.dx;
    if (v.fin && v.s > c.total + 18) { const p = r.en(v.s + 12); ir(v, p.x - p.dz * v.latM, p.z + p.dx * v.latM, 0, dt, fisica); return; }

    // Línea ideal, con un toque personal
    let meta = r.linea[((Math.round((v.s + 10) / 2) % N) + N) % N] * (.55 + q.valor * .45) + Math.sin(tiempo * .4 + q.maestria * 90) * 1.1;
    // Mirar a los demás: adelantar, no encerrarse y no chocar de lado
    let rebufo = 1, frena = 99;
    const todos = c.rivales.filter(o => o !== v).map(o => [o.s, o.lat, Math.hypot(o.vx, o.vz)]), pj = r.en(c.s); todos.push([c.s, (jugador.x - pj.x) * -pj.dz + (jugador.z - pj.z) * pj.dx, Math.hypot(jugador.vx, jugador.vz)]);
    for (const o of c.humanos || []) { const p = r.en(o.s); todos.push([o.s, (o.x - p.x) * -p.dz + (o.z - p.z) * p.dx, Math.hypot(o.vx, o.vz)]); }
    for (const [s, lat, u] of todos) {
      const g = s - v.s, l = lat - v.lat;
      if (g > 2 && g < 8 + vel * .5 && Math.abs(lat - meta) < 2.9 && vel > u - 3) {
        const libre = x => Math.abs(x) <= 6.2 && !todos.some(([s2, l2]) => Math.abs(s2 - s) < 7 && Math.abs(l2 - x) < 2.4), A = lat + 3.2, B = lat - 3.2;
        const a = libre(A), b = libre(B); if (a || b) meta = a && b ? (Math.abs(A - v.lat) < Math.abs(B - v.lat) ? A : B) : a ? A : B; else if (g < 7) frena = Math.max(6, u - .5);
      }
      if (g > 4 && g < 14 && Math.abs(l) < 1.6) rebufo = 1.06;                      // va a rebufo
      if (Math.abs(g) < 4.6 && Math.abs(l) < 3 && Math.abs(l) > .01) meta = v.lat - Math.sign(l) * (3 - Math.abs(l)) * (1.2 - q.valor * .4);
    }
    v.latM += lim(lim(meta, -6.2, 6.2) - v.latM, -7 * dt, 7 * dt);

    // Frenar a tiempo para la curva
    const enCurva = 16.5 + q.valor * 2.5 + r.vel * .1 + F.curva; let tope = frena;
    for (let d = 2; d < 12 + vel * vel / 44; d += 2) { const k = Math.abs(r.curva[((Math.round((v.s + d) / 2) % N) + N) % N]); if (k > .3) tope = Math.min(tope, Math.sqrt(enCurva * enCurva + 2 * 20 * Math.max(0, d - 6))); }
    // Carrera reñida: los de adelante aflojan un poco y los de atrás aprietan
    // En los circuitos cada piloto busca su lugar cerca del jugador: los hábiles por delante y los novatos por detrás
    const dif = v.s - c.s, ini = r.circuito ? (q.maestria - r.reto) * 300 + F.sitio : 18, goma = dif > ini ? Math.max(r.circuito ? F.espera : .8, 1 - (dif - ini) / (r.circuito ? 90 : 160)) : dif < -15 ? 1 + Math.min(.36, (-dif - 15) / 130) : 1;
    v.t.max = v.base * goma * rebufo; if (r.circuito && dif > ini && c.ritmo) v.t.max = Math.min(v.t.max, mezclaV(v.t.max, Math.max(v.base * F.piso, c.ritmo * F.fuga), Math.min(1, (dif - ini) / 45)));
    const p = r.en(v.s + 7 + vel * .34); ir(v, p.x - p.dz * v.latM, p.z + p.dx * v.latM, tope, dt, fisica);
  }

  // ¿Hay edificios en medio?
  function vista(x, z, X, Z, m = 1.6) {
    const D = Math.hypot(X - x, Z - z), n = Math.ceil(D / 3);
    for (let i = 1; i < n; i++) { const a = x + (X - x) * i / n, b = z + (Z - z) * i / n; if (Rejilla.cerca(a, b).edificios.some(e => a > e.x0 - m && a < e.x1 + m && b > e.z0 - m && b < e.z1 + m)) return false; }
    return true;
  }
  // Camino por las calles: derecho si lo ve; si no, de esquina en esquina.
  function rumbo(v, X, Z, ve) {
    if (ve) { v.nodo = null; return [X, Z]; }
    if (!Ciudad.circuito && (Barrio.esta(v.x, v.z) || Barrio.esta(X, Z))) { // por las calles curvas del barrio
      v.nodo = null; const l = Barrio.ruta([v.x, v.z], [X, Z], (a, b) => Guia.trazarRuta(a, b, true)); let s = 0; for (let i = 1; i < l.length; i++) { s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (s > 13) return l[i]; } return l[l.length - 1];
    }
    const cerca = x => lim(Math.round(x / PASO + (NODOS - 1) / 2), 0, NODOS - 1);
    if (!v.nodo) v.nodo = [cerca(v.x), cerca(v.z)];
    if (Math.hypot(nodo(v.nodo[0]) - v.x, nodo(v.nodo[1]) - v.z) < 9) {
      let m = null, mejor = 1e9; const antes = v.antes || '';
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = v.nodo[0] + a, j = v.nodo[1] + b; if (i < 0 || j < 0 || i >= NODOS || j >= NODOS) continue; const d = Math.abs(nodo(i) - X) + Math.abs(nodo(j) - Z) + (i + ',' + j === antes ? 60 : 0); if (d < mejor) { mejor = d; m = [i, j]; } }
      v.antes = v.nodo.join(); v.nodo = m;
    }
    return [nodo(v.nodo[0]), nodo(v.nodo[1])];
  }
  // Cada carrera sale con carros y colores distintos. Los muy largos no caben en la salida.
  function parrilla(colores, suerte = Math.random) {
    const mezcla = l => l.map(v => [suerte(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    const tipos = mezcla(Object.keys(TIPOS).filter(t => !UNICOS[t] && !TIPOS[t].pro && !DOS_RUEDAS.includes(t) && !TIPOS[t].barco && !TIPOS[t].avion && !CHASIS[t].abierto && !['volqueta', 'mezcladora', 'excavadora', 'casarodante', 'bus', 'doble', 'van', 'ambulancia', 'bomberos', 'limusina', 'policia'].includes(t))), cs = mezcla(colores);
    return LISTA.map((q, i) => ({ ...q, tipo: tipos[i], color: cs[i % cs.length] }));
  }
  return { LISTA, DIFICULTAD, parrilla, estudiar, correr, ir, vista, rumbo };
})();
