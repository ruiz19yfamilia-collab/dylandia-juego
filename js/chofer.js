'use strict';
// 🚦 Cómo se maneja en la ciudad: tres modos que se cambian con la señal del velocímetro. Se guarda en guardado.chofer.
//  · solo: el carro maneja por su carril y lleva al destino del mapa. Si se toca la palanca o ACELERA, manda el jugador un momento
//  · limite: maneja el jugador, pero el carro no se pasa del límite de la calle y responde más suave
//  · libre: el carro entero, como siempre (rampas, trucos y huidas)
// Solo cuenta en el mapa principal. En carreras, pistas, otros mapas, barcos y aviones no cambia nada.
// También lleva el café de los pasajeros: en bus, taxi y ambulancia se derrama si se frena, arranca o gira de golpe.
const MODOS_C = { // [dibujo, nombre, qué hace]
  solo: ['🤖', 'Solo', 'El carro maneja. Escoge un lugar en el mapa y te lleva'], limite: ['🚦', 'Con límite', 'Tú manejas. El carro no se pasa de la velocidad de la señal'], libre: ['🚀', 'Libre', 'A toda velocidad. Para rampas y trucos']
};
const Chofer = (() => {
  const $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v), LIM = [30, 50, 80], KM = 3.6, MAX_ACEL = 11, FRENO = 15, SIRENA = 80;
  let J, R = null, van = 0, meta = null, mano = 0, tapa = 0, sigue = 0, llego = false, paseo = null, cafe = null, zonaAntes = 0, senales = null, rumbo = null, ahora = null;
  const datos = () => { const g = J.guardado; if (!g.chofer || typeof g.chofer !== 'object' || Array.isArray(g.chofer)) g.chofer = { modo: 'limite' }; if (!MODOS_C[g.chofer.modo]) g.chofer.modo = 'limite'; return g.chofer; };
  const sirve = v => !!v && !v.t.barco && !v.t.avion && !v.alado, calle = () => Ciudad.id === 'dilania' && !Ciudad.circuito && !J.carrera && !MegaPista.aqui() && !J.volando();
  const modo = v => sirve(v) && calle() ? datos().modo : 'libre';

  // ---------- El límite de cada calle ----------
  const especiales = () => new Set([...PARQUES, LUGARES.hospital.cuadra]);
  function deTramo(eje, k, n, E = especiales()) { // eje 0: calle que baja (x fija); 1: calle que cruza. k: cuál calle · n: entre qué esquinas
    const c = eje ? [[n, k - 1], [n, k]] : [[k - 1, n], [k, n]]; if (c.some(q => E.has(q.join()))) return 30; return k === 0 || k === NODOS - 1 ? 80 : 50;
  }
  function limite(x, z) { if (Barrio.esta(x, z)) return 30; const u = lim((x + MITAD) / PASO, 0, NODOS - 1), w = lim((z + MITAD) / PASO, 0, NODOS - 1), i = Math.round(u), j = Math.round(w), n = v => Math.min(NODOS - 2, Math.floor(v)); return Math.abs(u - i) <= Math.abs(w - j) ? deTramo(0, i, n(w)) : deTramo(1, j, n(u)); }
  // Las señales de verdad, al borde de la calle
  function ponerSenales() {
    if (senales) { liberar(senales); senales = null; } if (Ciudad.id !== 'dilania' || Ciudad.circuito) return; senales = new THREE.Group(); const E = especiales(), l = { 30: [], 50: [], 80: [] };
    for (let i = 0; i < NODOS; i++) for (let j = 0; j < NODOS; j++) for (let d = 0; d < 4; d++) { if (!valida(i, j, d)) continue; const [dx, dz] = DIRS[d], eje = dx ? 1 : 0, L = deTramo(eje, eje ? j : i, eje ? Math.min(i, i + dx) : Math.min(j, j + dz), E); if (L === 50 && (i + j + d) % 2) continue; const x = nodo(i) + dx * 15 - dz * 9.9, z = nodo(j) + dz * 15 + dx * 9.9; if (Math.abs(x) > MITAD + 9 || Math.abs(z) > MITAD + 9 || chocarCirculo(null, x, z, .35, .3)) continue; l[L].push([x, Ciudad.suelo(x, z), z, Math.atan2(-dx, -dz)]); }
    const palo = new THREE.CylinderGeometry(.07, .07, 2.7, 6).translate(0, 1.35, 0), cara = new THREE.CircleGeometry(.62, 24).translate(0, 2.9, .08), atras = new THREE.CircleGeometry(.62, 16).rotateY(Math.PI).translate(0, 2.9, .06), gris = new THREE.MeshLambertMaterial({ color: 0xc9d0dc }), o = new THREE.Object3D();
    for (const L of LIM) { const t = G.tex(128, 128, (x, w) => pintarSenal(x, w, L)), T = [[palo, gris], [atras, gris], [cara, new THREE.MeshBasicMaterial({ map: t })]]; for (const [g, m] of T) { const q = new THREE.InstancedMesh(g, m, l[L].length); l[L].forEach(([x, y, z, a], i) => { o.position.set(x, y, z); o.rotation.y = a; o.updateMatrix(); q.setMatrixAt(i, o.matrix); }); q.frustumCulled = false; senales.add(q); } }
    J.escena.add(senales);
  }
  function pintarSenal(x, w, L) { const c = w / 2; x.fillStyle = '#e5231f'; x.beginPath(); x.arc(c, c, c, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(c, c, c * .76, 0, 7); x.fill(); x.fillStyle = '#14161d'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${w * .46}px "Trebuchet MS",sans-serif`; x.fillText(L, c, c * 1.05); }

  // ---------- Manejar con límite ----------
  // Cuando el límite no aplica aunque el modo esté puesto: huir de la policía o una misión con reloj
  const urgente = () => { const e = Mision.activa && Mision.estado; return Policia.estrellas() > 0 || !!(e && e.tope); };
  function tope(v) { const m = modo(v); if (m === 'libre' || urgente()) return 0; return (v.sirena > 0 ? SIRENA : limite(v.x, v.z)) / KM; }
  // Cambia por un momento los datos del carro: así la física de siempre se encarga de lo demás. Devuelve los de antes para dejarlos igual
  function limita(v) { const T = v.t, L = tope(v); ahora = L; if (!L) return T; v.nitroT = 0; v.t = { ...T, max: Math.min(T.max, L), acel: Math.min(T.acel, MAX_ACEL), freno: Math.min(T.freno || 34, FRENO), nitro: 0 }; return T; }

  // ---------- Manejar solo ----------
  const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // Convierte el camino (que va por la mitad de la calle) en uno por el carril derecho
  function carril(l) {
    const p = l.filter((q, i) => !i || d2(q, l[i - 1]) > 1.2); if (p.length < 2) return [l[0], l[l.length - 1]]; const N = p.length - 1, t = [];
    for (let i = 0; i < N; i++) { const L = d2(p[i], p[i + 1]), dx = (p[i + 1][0] - p[i][0]) / L, dz = (p[i + 1][1] - p[i][1]) / L, recta = Math.min(Math.abs(dx), Math.abs(dz)) < .02, k = recta && enCalle(p[i]) && enCalle(p[i + 1]) ? CARRIL : Barrio.esta(...p[i]) && Barrio.esta(...p[i + 1]) && i && i < N - 1 ? 3.1 : 0; t.push({ dx, dz, k }); }
    const s = [p[0]]; for (let i = 1; i < N; i++) { const a = t[i - 1], b = t[i], q = p[i], c = a.dx * b.dx + a.dz * b.dz, A = [q[0] - a.dz * a.k, q[1] + a.dx * a.k], B = [q[0] - b.dz * b.k, q[1] + b.dx * b.k]; if (c < -.7) s.push(A, B); else if (c > .7) s.push(b.k ? B : A); else s.push([q[0] - a.dz * a.k - b.dz * b.k, q[1] + a.dx * a.k + b.dx * b.k]); }
    s.push(p[N]); return s;
  }
  const enCalle = ([x, z]) => { if (x > MITAD + 1) return false; const f = v => Math.abs((v + MITAD) / PASO - Math.round((v + MITAD) / PASO)) * PASO < 1; return f(x) || f(z); };
  function trazar(v, T) { const l = carril(Guia.trazarRuta([v.x, v.z], [T.x, T.z], true)); let s = 0; R = l.map((q, i) => ({ x: q[0], z: q[1], s: s += i ? d2(q, l[i - 1]) : 0 })); van = 0; meta = [T.x, T.z]; }
  function donde(v) { let m = 1e9, s = van; for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i], L = b.s - a.s || 1; if (b.s < van - 6 || a.s > van + 45) continue; const k = lim(((v.x - a.x) * (b.x - a.x) + (v.z - a.z) * (b.z - a.z)) / (L * L), 0, 1), d = Math.hypot(a.x + (b.x - a.x) * k - v.x, a.z + (b.z - a.z) * k - v.z) + Math.max(0, van - a.s - k * L) * .3; if (d < m) { m = d; s = a.s + k * L; } } van = s; return m; }
  function en(s) { let i = 1; while (i < R.length - 1 && R[i].s < s) i++; const a = R[i - 1], b = R[i], k = lim((s - a.s) / (b.s - a.s || 1), 0, 1); return [a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k]; }
  function pasear(v) { const [fx, fz] = ade(v); let m = null; for (let n = 0; n < 24; n++) { const x = nodo(Math.floor(Math.random() * NODOS)), z = nodo(Math.floor(Math.random() * NODOS)), d = Math.hypot(x - v.x, z - v.z), q = (x - v.x) * fx + (z - v.z) * fz; if (d < 90 || d > 260) continue; if (!m || q > m.q) m = { x, z, q }; } return m || { x: nodo(3), z: nodo(3) }; }
  // Qué hacen el gas, el timón y el freno. null = que decida el jugador
  function piloto(v, dt, gas, dir, freno) {
    if (modo(v) !== 'solo' || Policia.estrellas() > 0) { R = null; llego = false; return null; }
    if (gas || Math.abs(dir) > .3) { mano = 1.1; llego = false; } if ((mano -= dt) > 0) { R = null; return null; } if (freno) return { gas: false, dir: 0, freno: Math.hypot(v.vx, v.vz) > .4 };
    const D = destino; if (D) { llego = false; paseo = null; rumbo = D; } else if (rumbo) { if (!rumbo.trabajo && Math.hypot(rumbo.x - v.x, rumbo.z - v.z) < 20) { llego = true; J.aviso('🤖 ¡Llegamos! Toca ACELERA para seguir'); } rumbo = null; R = null; }
    const u = Math.hypot(v.vx, v.vz); if (llego) return { gas: false, dir: 0, freno: u > .4 }; const T = D || (paseo = paseo && Math.hypot(paseo.x - v.x, paseo.z - v.z) > 22 ? paseo : pasear(v));
    if (!R || Math.hypot(meta[0] - T.x, meta[1] - T.z) > 2.5 || donde(v) > 17) trazar(v, T); const fin = R[R.length - 1].s, falta = fin - van, [tx, tz] = falta < 5 ? [T.x, T.z] : en(van + 5 + u * .42), [fx, fz] = ade(v);
    let t = Math.max(6, limite(v.x, v.z) / KM * .92); for (let i = 1; i < R.length - 1; i++) { const q = R[i].s - van; if (q < -2 || q > 26) continue; const a = R[i - 1], b = R[i], c = R[i + 1], g = Math.abs(difAng(Math.atan2(c.x - b.x, c.z - b.z), Math.atan2(b.x - a.x, b.z - a.z))); if (g > .5) t = Math.min(t, 6 + Math.max(0, q - 5) * .55); }
    if (D) t = Math.min(t, falta < 1.6 ? 0 : Math.sqrt(9 * (falta - 1.2)) + .4);
    // Los demás: si hay alguien adelante, espera. Si no se mueve en un buen rato, sigue despacito
    const L = 4.5 + u * .75, estorba = (o, r) => { const dx = o.x - v.x, dz = o.z - v.z, a = dx * fx + dz * fz; return a > 0 && a < L + r && Math.abs(dx * -fz + dz * fx) < 1.5 + r * .5; }; sigue = Math.max(0, sigue - dt); const hay = !sigue && (J.autos.some(o => o !== v && estorba(o, 2)) || J.gente.some(o => estorba(o, .4))); if (hay) { tapa += dt; t = 0; if (tapa > 4) { sigue = 3; tapa = 0; } } else tapa = Math.max(0, tapa - dt); if (sigue) t = Math.min(t, 4);
    let r = null; Pilotos.ir(v, tx, tz, t, dt, (_, _2, g, d, f) => { r = { gas: g, dir: d, freno: f }; }); if ((v.perdido || 0) > 7) { v.perdido = 0; poner('limite', true); J.aviso('🤖 Hasta aquí llego yo. ¡Sigue tú!'); } return r;
  }

  // ---------- El café de los pasajeros ----------
  function pasoCafe(v, dt) {
    if (!cafe) return; if (modo(v) === 'solo') cafe.robot = true; const u = Math.hypot(v.vx, v.vz), L = limite(v.x, v.z) / KM, g = difAng(v.a, cafe.a ?? v.a) / Math.max(dt, .001); cafe.a = v.a; cafe.g = mezcla(cafe.g || 0, g * u, suave(8, dt)); const f = Math.max(Math.abs((v.sus && v.sus.ac) || 0) - 8, 0) + Math.max(Math.abs(cafe.g) - 11, 0) * .7 + (!v.sirena && u > L * 1.12 ? 2.5 : 0);
    const antes = cafe.n; cafe.n = Math.max(0, cafe.n - f * .05 * dt - (v.bam > (cafe.b || 0) + .15 ? .22 : 0)); cafe.b = v.bam || 0; cafe.tiembla = f > .3 ? .25 : Math.max(0, cafe.tiembla - dt); if (Math.floor(antes * 3.01) > Math.floor(cafe.n * 3.01)) Sonido.boing(.4);
  }
  const servir = () => { cafe = { n: 1, tiembla: 0 }; ver('cafe', false); };
  function beber() { const c = cafe; cafe = null; ver('cafe', false); return c && !c.robot ? c.n : -1; } // cuánto quedó de 0 a 1; -1 si manejó el robot

  // ---------- La señal del velocímetro y la hoja de modos ----------
  function tablero() {
    const v = J.carro, si = sirve(v) && calle(); ver('b-modo', si); if (!si) { if (cafe) ver('cafe', false); $('velocidad').classList.remove('pasado'); return; } const m = datos().modo, L = limite(v.x, v.z), libre = m !== 'libre' && urgente(), b = $('b-modo'), c = libre ? 'libre' : m;
    if (b.dataset.m !== c) { b.dataset.m = c; b.setAttribute('aria-label', 'Modo de manejo: ' + MODOS_C[m][1]); } escribe('mo-ico', c === 'limite' ? L : MODOS_C[c][0]); $('velocidad').classList.toggle('pasado', c === 'libre' && Math.hypot(v.vx, v.vz) * KM > L * 1.12 && !!cafe);
    if (c === 'limite' && zonaAntes && zonaAntes !== L) { b.classList.remove('nuevo'); void b.offsetWidth; b.classList.add('nuevo'); if (L < zonaAntes) Sonido.tono(3); } zonaAntes = L;
    ver('cafe', !!cafe && !cafe.robot); if (cafe) { escribe('cafe-n', Math.round(cafe.n * 100) + ' %'); $('cafe').className = cafe.robot ? 'oculto' : (cafe.tiembla > 0 ? 'tiembla ' : '') + (cafe.n < .4 ? 'poco' : ''); }
  }
  function abrir() {
    J.soltar(); const m = datos().modo; $('mo-lista').replaceChildren(...Object.entries(MODOS_C).map(([k, [i, n, q]]) => { const b = document.createElement('button'); b.className = 'mo-op' + (k === m ? ' activa' : ''); for (const [t, x] of [['em', i], ['b', n], ['small', q]]) b.append(Object.assign(document.createElement(t), { textContent: x })); b.onclick = () => { Sonido.aro(); ver('modos', false); poner(k); }; return b; })); ver('modos', true);
  }
  function poner(k, callado) { datos().modo = k; R = null; llego = false; paseo = null; mano = 0; rumbo = null; J.guardar(); tablero(); if (!callado) J.aviso(k === 'solo' ? destino ? `🤖 Vamos a ${destino.nombre}` : '🤖 Salimos a pasear. Escoge un lugar en el mapa' : k === 'limite' ? '🚦 Tú manejas. Mira la señal' : '🚀 ¡A toda velocidad!'); }
  return {
    LIM, piloto, limita, limite, deTramo, carril, tablero, abrir, poner, servir, beber, pasoCafe, modo: () => modo(J.carro), get maneja() { return modo(J.carro) === 'solo' && mano <= 0; }, get cafe() { return cafe; }, get ruta() { return R; }, get tope() { return ahora; }, get senales() { return senales; },
    preparar(j) { J = j; datos(); $('b-modo').onclick = () => { Sonido.aro(); abrir(); }; $('mo-cerrar').onclick = () => ver('modos', false); Motor.en('ciudad', ponerSenales); ponerSenales(); }
  };
})();
