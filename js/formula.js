'use strict';
// 🏎️ Fórmula Dylandia: las carreras profesionales. Aquí están las reglas (salida con cinco luces, llantas, pits, rebufo, ala abierta, lluvia, clasificación y campeonato)
// y cómo piensan los pilotos rivales. Las pistas están en pistaspro.js y los carros en monoplazas.js. La carrera en sí la lleva carreras.js, que llama a este archivo cuando r.pro.
const Formula = (() => {
  const $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v), nodo = (tag, clase, texto) => Object.assign(document.createElement(tag), { className: clase || '', textContent: texto ?? '' });
  const acota = (v, a, b) => Math.max(a, Math.min(b, v)), mezc = (a, b, k) => a + (b - a) * k, ang = d => Math.atan2(Math.sin(d), Math.cos(d));
  const CARROS = 10, PUNTOS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1], VEL_PITS = 23, VUELTAS = [3, 5, 8];
  const SALIDA = [...Array(CARROS).keys()].map(i => [-7 - i * 6, i % 2 ? 3 : -3]); // de a uno, a un lado y al otro
  // maestria: qué tan rápido va · valor: cuánto se arriesga · moja: qué tan bueno es con lluvia
  const PILOTOS = [
    { nombre: 'Turbo', maestria: 1.02, valor: 1, moja: 0 }, { nombre: 'Luna', maestria: 1.012, valor: .85, moja: .03 }, { nombre: 'Rex', maestria: 1.004, valor: .95, moja: -.01 }, { nombre: 'Nina', maestria: .998, valor: .7, moja: .04 }, { nombre: 'Kira', maestria: .99, valor: .8, moja: .01 },
    { nombre: 'Coco', maestria: .982, valor: .6, moja: 0 }, { nombre: 'Gala', maestria: .975, valor: .65, moja: .02 }, { nombre: 'Tito', maestria: .966, valor: .4, moja: 0 }, { nombre: 'Bruno', maestria: .956, valor: .35, moja: .01 }
  ];
  // Qué tan buenos son los rivales. ritmo: parte de la velocidad perfecta · sitio: metros por delante de ti que busca el mejor · afloja: lo mínimo que bajan si van muy adelante · aprieta: lo máximo que suben si van atrás · ayuda: frena solo si llegas muy rápido a la curva (1 = casi siempre, 0 = nunca)
  const RETO = [
    { ritmo: .86, sitio: 14, afloja: .5, aprieta: .1, ayuda: 1.06, premio: 1 },
    { ritmo: .93, sitio: 34, afloja: .68, aprieta: .17, ayuda: 1.3, premio: 1.2 },
    { ritmo: .98, sitio: 62, afloja: .84, aprieta: .2, ayuda: 0, premio: 1.45 },
    { ritmo: 1.02, sitio: 95, afloja: .94, aprieta: .22, ayuda: 0, premio: 1.75 }
  ];
  let J = null, E = null, linea = null;
  const opc = { goma: 'media', vueltas: 3, clasi: true, liga: false }; let puesto = null, tiempos = null; // puesto: lugar de salida que se ganó clasificando

  // ---------- Estudio de la pista: la mejor línea y a qué velocidad se toma cada punto ----------
  const TOPE = 73, GIRO = 2.42, FRENA = 32;
  function estudio(r) {
    if (r.estudio) return r.estudio; const N = r.p.length, M = r.medio - 2.3, D = [...Array(N).keys()].map(i => r.en(i * 2)), o = new Float64Array(N), P = i => { i = ((i % N) + N) % N; const q = D[i]; return [q.x - q.dz * o[i], q.z + q.dx * o[i]]; };
    // Se estira como un elástico dentro de la pista: así corta las curvas por dentro
    for (const k of [14, 9, 6, 4, 3]) for (let v = 0; v < 46; v++) for (let i = 0; i < N; i++) { const a = P(i - k), b = P(i + k), q = D[i], mx = (a[0] + b[0]) / 2 - q.x, mz = (a[1] + b[1]) / 2 - q.z; o[i] = acota(mezc(o[i], mx * -q.dz + mz * q.dx, .5), -M, M); }
    const gira = new Float64Array(N), vel = new Float64Array(N), sale = new Float64Array(N);
    for (let i = 0; i < N; i++) { const a = P(i - 4), b = P(i), c = P(i + 4), ux = b[0] - a[0], uz = b[1] - a[1], vx = c[0] - b[0], vz = c[1] - b[1], cr = ux * vz - uz * vx, k = 2 * cr / Math.max(1e-6, Math.hypot(ux, uz) * Math.hypot(vx, vz) * Math.hypot(c[0] - a[0], c[1] - a[1])); gira[i] = k; const R = 1 / Math.max(1e-4, Math.abs(k)); vel[i] = Math.min(TOPE, GIRO * R / (1 + GIRO * .6 * R / TOPE)); }
    const curva = Float64Array.from(vel); for (let i = N * 2; i >= 0; i--) { const a = i % N, b = (i + 1) % N; vel[a] = Math.min(vel[a], Math.sqrt(vel[b] ** 2 + 4 * FRENA)); }
    sale.set(vel); for (let i = 0; i < N * 2; i++) { const a = i % N, b = (i + 1) % N, ac = 35 * (1 - .78 * sale[a] / 76); sale[b] = Math.min(sale[b], Math.sqrt(sale[a] ** 2 + 4 * Math.max(1, ac))); }
    let t = 0; for (let i = 0; i < N; i++) t += 2 / sale[i];
    const en = l => s => { const f = ((s / 2) % N + N) % N, i = Math.floor(f), k = f - i; return l[i] * (1 - k) + l[(i + 1) % N] * k; };
    // Curvas donde de verdad hay que frenar, para poner los letreros
    const frenos = []; for (let i = 0; i < N; i++) { let max = 0; for (let k = 1; k < 45; k++) max = Math.max(max, sale[(i - k + N) % N]); if (curva[i] < max - 17 && curva[i] <= curva[(i + 1) % N] && curva[i] <= curva[(i - 1 + N) % N] && !frenos.some(s => Math.abs(s - i * 2) < 70)) frenos.push(i * 2); }
    return r.estudio = { lat: en(o), vel: en(vel), curva: en(curva), gira: en(gira), frenos: frenos.map(s => { let q = s; for (let k = 0; k < 40; k++) { if (vel[((q / 2 | 0) + N) % N] >= sale[((q / 2 | 0) + N) % N] + .5) break; q -= 2; } return s - 12; }), tiempo: t };
  }
  // Dónde se puede abrir el ala: las rectas más largas (máximo dos)
  function alas(r) {
    if (r.alas) return r.alas; const K = estudio(r), l = []; let a = null; for (let s = 0; s <= r.L + 400; s += 2) { const recta = K.vel(s) > 66 && Math.abs(K.gira(s)) < .011; if (recta && a === null) a = s; if (!recta && a !== null) { if (s - a > 90 && a < r.L) l.push([a + 14, s - 8]); a = null; } }
    const u = []; for (const q of l.sort((x, y) => (y[1] - y[0]) - (x[1] - x[0]))) if (u.length < 2 && !u.some(w => Math.abs((w[0] - q[0]) % r.L) < 40)) u.push(q); return r.alas = u.length ? u : [[20, 100]];
  }
  const enAla = (r, s) => alas(r).some(([a, b]) => { const k = ((s - a) % r.L + r.L) % r.L; return k < b - a; });

  // ---------- Antes de arrancar ----------
  const pro = () => { const g = J.guardado; return g.pro = g.pro || { ganadas: 0, copas: 0, liga: null }; };
  const liga = () => { const p = pro(); return p.liga = p.liga || { i: 0, p: {} }; }, ORDEN = () => PistasPro.LISTA.map(r => r.id);
  function parrilla(suerte, mio) { const l = Monoplazas.libres.filter(t => t !== mio).map(t => [suerte(), t]).sort((a, b) => a[0] - b[0]).map(q => q[1]); return PILOTOS.map((q, i) => ({ ...q, tipo: l[i % l.length], color: Monoplazas.EQUIPOS[l[i % l.length]].pinta[0] })); }
  // Prepara la carrera recién creada por empezarCarrera
  function iniciar(c, carro, suerte) {
    const r = c.r, F = RETO[c.dif], K = estudio(r); linea = linea || crearLinea(); if (!linea.parent) J.escena.add(linea);
    E = { c, r, K, F, base: { ...carro.t }, goma: opc.goma, uso: 0, agua: 0, pide: false, box: null, vuelta: 0, t0: 0, mejor: null, ult: null, radio: 0, cola: [], dicho: {}, ala: false, rebufo: 0, torre: 0, salidaBuena: 0, slot: 4, uso0: 0, paradas: 0, larga: .5 + suerte() * .9 };
    carro.t = { ...carro.t }; carro.box = null; carro.dano = 0; carro.carga = 1; Monoplazas.calzar(carro, E.goma); c.t += E.larga; c.n = c.rivales.length + (c.multi ? c.multi.jugadores.length : 1);
    // ¿Va a llover? Todos los que corren juntos ven la misma lluvia
    const dura = r.L * r.vueltas / 43, llueve = suerte() < (r.lluvia || .2) && !c.clasi; E.lluvia = llueve ? [dura * (.18 + suerte() * .3), dura * (.32 + suerte() * .3)] : null; if (llueve) E.lluvia[1] += E.lluvia[0];
    const para = r.vueltas >= 5; c.rivales.forEach((v, i) => {
      const T = TIPOS[v.tipo]; v.k = PILOTOS.length > 1 ? i : 0; v.t = { ...T, max: T.max, acel: 38, giro: 3.7, agarre: 14.5, nitro: 0 }; v.base = T.max; v.slot = i < 4 ? i : i + 1; v.box = null; v.goma = para ? ['blanda', 'media', 'blanda'][i % 3] : i % 2 ? 'media' : 'blanda'; v.uso = 0; v.hab = 1; v.para = para ? r.L * r.vueltas * (.38 + suerte() * .24) : 1e9; v.humor = suerte() * 6; Monoplazas.calzar(v, v.goma); v.piso = true;
    });
    document.body.classList.add('en-formula'); ver('torre', !c.clasi); ver('b-boxes', false); ver('boxes', false); pintarTorre(true); PistasPro.secar();
  }
  // Las cinco luces. Devuelve true mientras falta para arrancar
  function semaforo(c) { const E1 = E.larga, k = acota(Math.floor((.6 + E1 + 3 - c.t) / .6), 0, 5); if (c.t <= .6) { if (E.luces !== 'ya') { E.luces = 'ya'; Circuitos.semaforo(0); Circuitos.aplausos(); Sonido.bip(true); $('cuenta').innerHTML = '<span>¡YA!</span>'; E.gasAntes = !!apretado(); E.go = 0; } return; } if (E.luces !== k) { E.luces = k; Circuitos.semaforo(k); if (k) { Sonido.bip(false); $('cuenta').innerHTML = `<span class="cincoluces">${'🔴'.repeat(k)}${'⚫'.repeat(5 - k)}</span>`; } } }
  const apretado = () => J.ctl.gas || J.ctl.teclas.ArrowUp || J.ctl.teclas.KeyW;

  // ---------- Radio del equipo: frases cortas, de a una ----------
  function radio(t, clave, urge) { if (clave) { if (E.dicho[clave]) return; E.dicho[clave] = 1; } if (urge) E.cola.unshift(t); else if (E.cola.length < 3) E.cola.push(t); }
  function pasoRadio(dt) { E.radio -= dt; if (E.radio <= 0 && E.cola.length) { E.radio = 2.6; J.aviso(E.cola.shift()); } }

  // ---------- Pits ----------
  const pitsDe = r => PistasPro.pits(r), dentroVuelta = (r, s) => ((s % r.L) + r.L) % r.L;
  // Distancia que falta para la entrada de pits
  const faltaPits = s => { const q = pitsDe(E.r), e = E.r.L + q.s0; return ((e - dentroVuelta(E.r, s)) % E.r.L + E.r.L) % E.r.L; };
  function entrar(v, s, lat, vel) { const q = pitsDe(E.r); v.box = { s, fin: s + (q.s1 - q.s0), ini: s, lat, vel, fase: 'entra', t: 0, para: s - q.s0 + PistasPro.puesto(v.slot ?? 4) }; v.giroV = 0; }
  // Lleva el carro solo por la calle de pits. Devuelve true cuando vuelve a la pista
  function moverBox(v, dt) {
    const b = v.box, r = E.r, q = pitsDe(r); b.t += dt; let quiere = VEL_PITS;
    if (b.fase === 'entra') { const d = b.para - b.s; quiere = Math.min(VEL_PITS, Math.sqrt(Math.max(0, 2 * 17 * d)) + .4); if (d < .5) { b.fase = 'para'; b.t = 0; b.vel = 0; } }
    if (b.fase === 'para') quiere = 0; if (b.fase === 'sale' && b.fin - b.s < 34) quiere = 46;
    b.vel += acota(quiere - b.vel, -46 * dt, 26 * dt); b.s += b.vel * dt; const rel = q.s0 + (b.s - b.ini), k = acota((b.s - b.ini) / 20, 0, 1), lat = mezc(b.lat, PistasPro.calle(q, rel), k), p = r.en(b.s), cerca = b.fase === 'para' || Math.abs(b.para - b.s) < 9 ? q.u * 1.4 * (1 - acota(Math.abs(b.para - b.s) / 9, 0, 1)) : 0, l = lat + cerca, x = p.x - p.dz * l, z = p.z + p.dx * l;
    const dx = x - v.x, dz = z - v.z; if (b.vel > 2 && Math.hypot(dx, dz) > .02) v.a += ang(Math.atan2(dx, dz) - v.a) * Math.min(1, dt * 9); else v.a += ang(Math.atan2(p.dx, p.dz) - v.a) * Math.min(1, dt * 5); v.x = x; v.z = z; v.y = 0; v.vx = Math.sin(v.a) * b.vel; v.vz = Math.cos(v.a) * b.vel; v.vy = 0; v.piso = true; v.patina = 0; v.dir = 0; v.s = b.s; v.lat = v.latM = l;
    return b.s >= b.fin - 3;
  }
  // El juego de cambiar las llantas: una aguja se mueve y hay que tocar en lo verde, una vez por llanta
  const cambio = { n: 0, k: 0, aguja: 0, espera: 0, total: 0, bien: 0 };
  function abrirBoxes() { const l = $('bx-gomas'), llueve = E.agua > .3, buena = sugerida(); E.elige = buena; l.replaceChildren(...Object.entries(Monoplazas.GOMAS).map(([id, G2]) => { const b = nodo('button', id === buena ? 'activa' : ''); b.append(nodo('em', '', G2.ico), nodo('b', '', G2.nombre)); b.onclick = () => { E.elige = id; Sonido.llave(); l.querySelectorAll('button').forEach(q => q.classList.toggle('activa', q === b)); }; return b; })); $('bx-titulo').textContent = llueve ? '🌧️ Llueve: ¿qué llantas ponemos?' : '🔧 ¿Qué llantas ponemos?'; ver('bx-gomas', true); ver('bx-tocar', false); ver('boxes', true); document.body.classList.add('en-boxes'); }
  function sugerida() { const falta = E.c.total - E.c.s; if (E.agua > .3 || (E.lluvia && E.c.tiempo > E.lluvia[0] - 4 && E.c.tiempo < E.lluvia[1] - 12)) return 'lluvia'; return falta < Monoplazas.GOMAS.blanda.vida * 1.05 ? 'blanda' : falta < Monoplazas.GOMAS.media.vida * 1.05 ? 'media' : 'dura'; }
  function abrirCambio() { Object.assign(cambio, { n: 0, aguja: 0, espera: .25, total: 0, bien: 0, quieto: 0 }); $('bx-titulo').textContent = '🔧 ¡Toca cuando la aguja esté en lo verde!'; ver('bx-gomas', false); ver('bx-tocar', true); $('bx-llantas').replaceChildren(...[0, 1, 2, 3].map(() => nodo('i'))); }
  function tocar() { const q = cambio; if (!E || !E.box || E.box.fase !== 'para' || q.espera > 0 || q.n > 3) return; const ok = Math.abs(q.aguja - .5) < .17; apretar(ok ? .3 : .95, ok); }
  function apretar(t, ok) { const q = cambio; q.espera = t; q.bien += ok ? 1 : 0; const i = $('bx-llantas').children[q.n]; i.className = ok ? 'bien' : 'regular'; q.n++; q.quieto = 0; ok ? Sonido.llave() : Sonido.no(); chispas(J.carro.x, .5, J.carro.z, 5, 0, 0); }
  function pasoCambio(dt) {
    const q = cambio; q.total += dt; $('bx-reloj').textContent = q.total.toFixed(1); if (q.espera > 0) { q.espera -= dt; if (q.n > 3 && q.espera <= 0) return true; return false; }
    q.quieto += dt; q.aguja = .5 + .5 * Math.sin(q.total * 4.6 - 1.2); $('bx-aguja').style.left = q.aguja * 100 + '%'; if (q.quieto > 2.4) apretar(.5, false); return false;
  }
  function pasoBoxMio(v, dt) {
    const b = E.box, fase = b.fase, fuera = moverBox(v, dt); E.c.s = b.s; if (fase === 'entra' && b.fase === 'para') { abrirCambio(); J.cam.lib = 0; }
    if (b.fase === 'para' && pasoCambio(dt)) { b.fase = 'sale'; E.goma = E.elige; E.uso = 0; E.paradas++; E.pide = false; for (const k of ['g60', 'g90', 'moj', 'sec']) delete E.dicho[k]; Monoplazas.calzar(v, E.goma); ver('boxes', false); document.body.classList.remove('en-boxes'); Sonido.fanfarria(); radio(cambio.bien === 4 ? `⭐ ¡Parada perfecta! ${cambio.total.toFixed(1)} segundos` : `🔧 ¡Listo! ${cambio.total.toFixed(1)} segundos. ¡Vamos!`, null, true); }
    if (fuera) { E.box = v.box = null; v.lat = 0; J.cam.lib = 0; }
  }
  // ¿El carro va solo por los pits? Lo pregunta juego.js antes de mover el carro del jugador
  function guia(v, dt) { if (!E || !E.box || E.c.fase !== 'corre') return false; pasoBoxMio(v, dt); return true; }

  // ---------- Cómo anda el carro del jugador: llantas, lluvia, rebufo y ala ----------
  const desgaste = u => 1 - .1 * Math.min(1, u) - .24 * acota((u - .75) / .5, 0, 1);
  const pega = (goma, uso, agua, extra = 0) => { const q = Monoplazas.GOMAS[goma]; return mezc(q.agarre, q.agua + (goma === 'lluvia' ? 0 : extra * .3), agua) * desgaste(uso); };
  function ajustar(v, dt) {
    const c = E.c, T = v.t, B = E.base, X = Monoplazas.EQUIPOS[v.tipo] || {}, g = pega(E.goma, E.uso, E.agua, X.agua || 0), vel = Math.hypot(v.vx, v.vz);
    // Rebufo: detrás de otro carro hay menos viento en contra
    let r1 = 0, cerca = 1e9; for (const o of [...c.rivales, ...(c.humanos || [])]) { if (o.box) continue; const d = o.s - c.s; if (d > 2 && d < cerca) cerca = d; if (d > 4 && d < 34 && vel > 30) { const [fx, fz] = [Math.sin(v.a), Math.cos(v.a)], l = Math.abs((o.x - v.x) * -fz + (o.z - v.z) * fx); if (l < 2.6) r1 = Math.max(r1, 1 - d / 46); } }
    E.rebufo = mezc(E.rebufo, r1, 1 - Math.exp(-3 * dt)); E.cerca = cerca;
    const zona = enAla(E.r, c.s) && c.s > E.r.L * .9 && E.agua < .2 && !E.box; if (zona && !E.zona) { E.ala = cerca < 72 && !c.clasi; if (E.ala) { radio('🪽 ¡Ala abierta! ¡Adelántalo!', null, true); Sonido.aro(); } } E.zona = zona; if (!zona || J.ctl.freno) E.ala = false;
    if (c.clasi && zona) E.ala = true;
    T.max = B.max * mezc(1, g, .16) * (1 + E.rebufo * .06 + (E.ala ? .055 : 0)); T.acel = B.acel * mezc(1, g, .4) * (1 + E.rebufo * .25 + (E.ala ? .15 : 0)); T.giro = B.giro * mezc(1, g, .72); T.agarre = B.agarre * g; T.freno = B.freno * mezc(1, g, .5);
    const vida = Monoplazas.GOMAS[E.goma].vida * (X.cuida || 1); if (c.fase === 'corre' && !E.box) E.uso += vel * dt / vida * (1 + (v.pasto ? 1.5 : 0) + (v.patina || 0) * 1.6) * (E.goma === 'lluvia' && E.agua < .2 ? 2.4 : 1);
    if ((E.rebufo > .3 || E.ala) && vel > 40 && Math.random() < .6) { const [fx, fz] = [Math.sin(v.a), Math.cos(v.a)], q = Math.random() < .5 ? 1.2 : -1.2; Particulas.lanzar(v.x + fz * q + fx * 2, .4 + Math.random(), v.z - fx * q + fz * 2, v.vx * .5, 0, v.vz * .5, E.ala ? 0x8ff0ff : 0xffffff, .07, .3, 0, true); }
  }
  // Ayuda para frenar en Fácil y Normal: si llegas demasiado rápido a la curva, el carro frena un poco solo
  function frena(v) { if (!E || !E.F.ayuda || E.c.fase !== 'corre' || E.box || v.nitroT > 0 && E.F.ayuda > 1.2) return false; const f = Math.hypot(v.vx, v.vz); return f > 26 && f > E.K.vel(E.c.s + 3 + f * .12) * E.F.ayuda * mezc(1, pega(E.goma, E.uso, E.agua), .6); }

  // ---------- Los rivales ----------
  function correr(v, c, carro, dt, tiempo) {
    const r = c.r, K = E.K, F = E.F, q = v.piloto, vel = Math.hypot(v.vx, v.vz); if (v.box) { const b = v.box, antes = b.fase, fuera = moverBox(v, dt); if (antes === 'entra' && b.fase === 'para') b.dura = 2.3 + (1 - q.valor) * 1.2 + Math.sin(v.humor * 9) * .5; if (b.fase === 'para' && b.t > b.dura) { b.fase = 'sale'; v.goma = E.agua > .3 ? 'lluvia' : 'media'; v.uso = 0; Monoplazas.calzar(v, v.goma); } if (fuera) v.box = null; return; }
    let mejor = 1e9, ms = v.s; for (let s = v.s - 6; s <= v.s + 14; s += 1) { const p = r.en(s), d = Math.hypot(p.x - v.x, p.z - v.z); if (d < mejor) { mejor = d; ms = s; } } if (mejor < 17) v.s = ms; else v.perdido = (v.perdido || 0) + dt; const aqui = r.en(v.s); v.lat = (v.x - aqui.x) * -aqui.dz + (v.z - aqui.z) * aqui.dx;
    if (v.fin && v.s > c.total + 60) { const p = r.en(v.s + 14); Pilotos.ir(v, p.x - p.dz * v.latM, p.z + p.dx * v.latM, 18, dt, fisicaAuto); if (vel < 30) return; }
    // ¿Toca entrar a pits?
    const mal = (E.agua > .5) !== (v.goma === 'lluvia') && (E.agua > .5 || E.agua < .1), falta = faltaPits(v.s); if (!v.fin && c.total - v.s > r.L * .5 && falta < 3 && ((v.s > v.para && !v.paro) || (mal && (v.sabe = (v.sabe || 0) + 1) > (v.humor > 3 ? 1 : 0)))) { v.paro = true; entrar(v, v.s, v.lat, vel); return; }
    // La línea buena, con un toque personal, y adelantar sin chocar
    const M = r.medio - 1.9; let meta = K.lat(v.s + 6 + vel * .26) * (.72 + q.valor * .28) + Math.sin(tiempo * .35 + v.humor) * .7, freno = 99, rebufo = 0; const pj = r.en(c.s), todos = [[c.s, (carro.x - pj.x) * -pj.dz + (carro.z - pj.z) * pj.dx, Math.hypot(carro.vx, carro.vz), !!carro.box]];
    for (const o of c.rivales) if (o !== v) todos.push([o.s, o.lat || 0, Math.hypot(o.vx, o.vz), !!o.box]); for (const o of c.humanos || []) { const p = r.en(o.s); todos.push([o.s, (o.x - p.x) * -p.dz + (o.z - p.z) * p.dx, Math.hypot(o.vx, o.vz), false]); }
    for (const [s, lat, u, box] of todos) { if (box) continue; const g = s - v.s, l = lat - v.lat;
      if (g > 3 && g < 9 + vel * .42 && Math.abs(lat - meta) < 2.7 && vel > u - 3) { const libre = x => Math.abs(x) <= M && !todos.some(([s2, l2, , b2]) => !b2 && Math.abs(s2 - s) < 8 && Math.abs(l2 - x) < 2.4), A = lat + 3.1, B = lat - 3.1, a = libre(A), b = libre(B); if (a || b) meta = a && b ? (Math.abs(A - v.lat) < Math.abs(B - v.lat) ? A : B) : a ? A : B; else if (g < 9) freno = Math.max(8, u - .5); }
      if (g > 5 && g < 30 && Math.abs(l) < 2.2) rebufo = 1; if (Math.abs(g) < 5.4 && Math.abs(l) < 3 && Math.abs(l) > .01) meta = v.lat - Math.sign(l) * (3 - Math.abs(l)) * (1.3 - q.valor * .3); }
    v.latM = acota(v.latM + acota(acota(meta, -M, M) - v.latM, -9 * dt, 9 * dt), -M, M);
    // Carrera reñida: cada piloto busca su lugar cerca del jugador. Al final los de adelante aflojan un poquito en Fácil y Normal
    const van = acota(c.s / c.total, 0, 1), sitio = (F.sitio - v.k * 15) * (F.sitio > 0 && v.k * 15 < F.sitio && c.dif < 2 ? 1 - van * .85 : 1), dif = v.s - c.s - sitio, goma = c.fase === 'fin' || E.box ? 1 : dif > 0 ? Math.max(F.afloja, 1 - dif / 190) : Math.min(1 + F.aprieta, 1 - dif / 300);
    const g = pega(v.goma, v.uso, E.agua, .5) * (1 + q.moja * E.agua * 2), hab = F.ritmo * q.maestria * goma * mezc(1, g, .5); v.uso += vel * dt / (Monoplazas.GOMAS[v.goma].vida * 1.15); if (v.uso > .95) v.uso = .95;
    v.t.max = v.base * mezc(F.ritmo, 1, .55) * goma * mezc(1, g, .12) * (1 + rebufo * .035 + (rebufo && enAla(r, v.s) && v.s > r.L ? .035 : 0)); v.t.acel = 38 * mezc(1, hab, .7);
    const p = r.en(v.s + 6 + vel * .27), tope = Math.min(freno, K.vel(v.s + 2 + vel * .09) * hab * 1.02); v.t.agarre = 14.5 * mezc(1, g, .6); Pilotos.ir(v, p.x - p.dz * v.latM, p.z + p.dx * v.latM, tope, dt, fisicaAuto);
    if (E.agua > .3 && vel > 22 && Math.random() < .35) Humo.lanzar(v.x - Math.sin(v.a) * 2.6, .5, v.z - Math.cos(v.a) * 2.6, v.vx * .3, 1.4, v.vz * .3, 0xdfeaf5, 1.1, .6, 2.6, .3);
  }

  // ---------- La línea de ayuda en el piso: verde acelera, amarillo cuidado, rojo frena ----------
  const FL = 34; function crearLinea() { const s = new THREE.Shape([[-1, -.9], [0, .1], [1, -.9], [1, -.2], [0, .9], [-1, -.2]].map(p => new THREE.Vector2(...p))), m = new THREE.InstancedMesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).rotateY(Math.PI), new THREE.MeshBasicMaterial({ transparent: true, opacity: .62, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide }), FL); m.frustumCulled = false; m.setColorAt(0, new THREE.Color(1, 1, 1)); return m; }
  const O = new THREE.Object3D(), CL = new THREE.Color();
  function pintarLinea(v) { const ve = E.c.fase !== 'fin' && !E.box && E.c.dif < 3; linea.visible = ve; if (!ve) return; const f = Math.hypot(v.vx, v.vz), s0 = Math.ceil((E.c.s + 5) / 5) * 5, g = mezc(1, pega(E.goma, E.uso, E.agua), .6); for (let i = 0; i < FL; i++) { const s = s0 + i * 5, l = E.K.lat(s), p = E.r.en(s); O.position.set(p.x - p.dz * l, .045, p.z + p.dx * l); O.rotation.set(0, Math.atan2(p.dx, p.dz), 0); O.scale.setScalar(.95); O.updateMatrix(); linea.setMatrixAt(i, O.matrix); const puede = Math.sqrt((E.K.curva(s) * g) ** 2 + 2 * 34 * Math.max(0, s - E.c.s - 6)), d = f - puede; linea.setColorAt(i, CL.set(d > 7 ? 0xff2e3f : d > -2 && E.K.curva(s) < 60 ? 0xffc21a : 0x35e06a)); } linea.instanceMatrix.needsUpdate = linea.instanceColor.needsUpdate = true; }

  // ---------- Cada paso de la carrera (sistema «formula») ----------
  function paso(dt, tiempo) {
    const c = J.carrera; if (!E) return; if (!c || c !== E.c) return soltar(); const v = J.carro, r = E.r; if (!v) return; if (c.fase === 'cuenta') { ajustar(v, 0); pintarLinea(v); return; }
    // Lluvia
    if (E.lluvia) { const [a, b] = E.lluvia, t = c.tiempo; E.agua = acota(Math.min((t - a) / 7, (b - t) / 9), 0, 1); if (t > a - 7) radio('☁️ Se acercan nubes de lluvia…', 'nube'); if (t > a) radio('🌧️ ¡Empezó a llover! Frena antes', 'llueve', true); if (t > b - 9) radio('🌤️ Ya está parando de llover', 'para'); } PistasPro.mojar(E.agua, J.camara, tiempo);
    if (c.fase === 'corre') {
      if (E.go !== undefined && !E.salidaBuena) { E.go += dt; if (!E.gasAntes && apretado()) { E.salidaBuena = 1; if (E.go < .5 && !c.clasi) { v.nitroT = 1; radio('🚀 ¡Salida perfecta!', null, true); Sonido.pito('cohete'); } } else if (E.go > .5) E.salidaBuena = 1; }
      if (c.clasi && c.s < 0) c.tiempo = 0; ajustar(v, dt);
      // Atascado fuera de la pista: una grúa lo devuelve enseguida
      E.fuera = !E.box && c.tiempo > 3 && (v.pasto || apretado()) && Math.hypot(v.vx, v.vz) < 9 ? (E.fuera || 0) + dt : 0; if (E.fuera > 2.2) volver();
      // Vueltas
      const n = Math.floor(c.s / r.L); if (n > E.vuelta && !(c.s >= c.total)) cerrarVuelta(n);
      // Pits
      if (!c.clasi && !E.box) {
        const falta = faltaPits(c.s), queda = c.total - c.s, mal = E.agua > .5 !== (E.goma === 'lluvia') && (E.agua > .5 || E.agua < .1), puede = queda > r.L * .4 && r.vueltas > 1;
        if (E.uso > .72 && queda > r.L * .9) radio('🛞 Tus llantas se están gastando', 'g60'); if (E.uso > 1 && queda > r.L * .9) radio('🛞 ¡Llantas gastadas! Toca BOXES', 'g90'); if (mal && E.agua > .5 && queda > r.L * .9) radio('🔵 Toca BOXES: llantas de lluvia', 'moj', true); if (mal && E.agua < .1 && queda > r.L) radio('☀️ Ya está seco: toca BOXES', 'sec', true);
        const sale = puede && (E.pide || E.uso > .6 || mal); ver('b-boxes', sale); if (sale) { $('b-boxes').classList.toggle('activa', E.pide); $('n-boxes').textContent = E.pide ? `${Math.round(falta)} m` : 'BOXES'; }
        if (E.pide && falta < 4 && puede) { const p = r.en(c.s), lat = (v.x - p.x) * -p.dz + (v.z - p.z) * p.dx; v.slot = 4; entrar(v, c.s, lat, Math.hypot(v.vx, v.vz)); E.box = v.box; ver('b-boxes', false); abrirBoxes(); }
      }
      // Mensajes de carrera
      if (!c.clasi && c.tiempo > 6) { const u = Math.floor(c.s / r.L); if (u === r.vueltas - 1 && r.vueltas > 1) radio('🏁 ¡Última vuelta!', 'ultima', true); if (E.puesto && c.puesto < E.puesto && c.tiempo - (E.tp || 0) > 3) { E.tp = c.tiempo; if (!E.cola.length && E.radio <= .3) radio(c.puesto === 1 ? '🥇 ¡Vas de primero!' : `💪 ¡Adelantaste! Vas ${c.puesto}º`); Sonido.aro(); } E.puesto = c.puesto; }
      if (E.agua > .3 && Math.hypot(v.vx, v.vz) > 22 && Math.random() < .5) Humo.lanzar(v.x - Math.sin(v.a) * 2.8, .4, v.z - Math.cos(v.a) * 2.8, v.vx * .3, 1.2, v.vz * .3, 0xdfeaf5, 1, .5, 2.6, .22);
    } else { ver('b-boxes', false); ver('boxes', false); }
    pintarLinea(v); pasoRadio(dt); if ((E.torre -= dt) <= 0) { E.torre = .4; pintarTorre(); pintarGoma(); }
  }
  function volver() { const c = E.c, v = J.carro, s = c.s, p = E.r.en(s); let l = 0; for (const q of [0, 3.5, -3.5, 6, -6]) if (!autosCerca(p.x - p.dz * q, p.z + p.dx * q)) { l = q; break; } v.x = p.x - p.dz * l; v.z = p.z + p.dx * l; v.y = 0; v.a = Math.atan2(p.dx, p.dz); v.vx = p.dx * 9; v.vz = p.dz * 9; v.vy = v.giroV = 0; c.lejos = E.fuera = 0; J.cam.salta = true; radio('🛟 ¡De vuelta a la pista!', null, true); Sonido.aro(); }
  const autosCerca = (x, z) => [...E.c.rivales, ...(E.c.humanos || [])].some(o => Math.hypot(o.x - x, o.z - z) < 5);
  function cerrarVuelta(n) { const c = E.c, t = c.tiempo - E.t0; E.t0 = c.tiempo; E.vuelta = n; E.ult = t; const rec = J.guardado.records[E.r.id]; if (!E.mejor || t < E.mejor) { E.mejor = t; if (n > 1 || (rec && t < rec)) radio(`⏱️ ¡Tu mejor vuelta! ${hora(t)}`); } else radio(`⏱️ Vuelta: ${hora(t)}`); }
  const hora = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
  function soltar() { if (!E) return; E = null; if (linea) linea.visible = false; PistasPro.secar(); document.body.classList.remove('en-formula', 'en-boxes'); for (const id of ['torre', 'b-boxes', 'boxes', 'goma']) ver(id, false); const v = J.carro; if (v) v.box = null; }

  // ---------- Tablero: puestos y llantas ----------
  const color = v => '#' + (v.color || 0xffffff).toString(16).padStart(6, '0');
  function orden() { const c = E.c, yo = { yo: true, nombre: J.guardado.nombre || 'Tú', s: c.fase === 'fin' ? c.total + 1e4 - (c.puesto || 1) : c.s, color: J.carro ? color(J.carro) : '#fff', goma: E.goma }; return [yo, ...c.rivales.map(v => ({ nombre: v.piloto.nombre, s: v.fin ? c.total + 9e3 - c.orden.indexOf(v.piloto.nombre) : v.s, color: color(v), goma: v.goma, box: !!v.box })), ...(c.humanos || []).map(o => ({ nombre: o.nombre, s: o.metaEn === (c.multi && c.multi.sala) ? c.total + 9e3 : o.s, color: Red.tinte(o.id) }))].sort((a, b) => b.s - a.s); }
  function pintarTorre() {
    if (!E || E.c.clasi || $('torre').classList.contains('oculto')) return; const l = orden(), i = l.findIndex(q => q.yo), n = innerHeight < 345 || innerWidth < innerHeight ? 3 : 5, ini = acota(i - 2, 0, Math.max(0, l.length - n)), vel = Math.max(24, Math.hypot(J.carro.vx, J.carro.vz));
    const filas = l.map((q, k) => [q, k]).filter(([, k]) => k === 0 || (k >= ini && k < ini + n)).slice(0, n + 1); while ($('torre').children.length < filas.length) { const f = nodo('div'); f.append(nodo('b'), nodo('i'), nodo('span'), nodo('small')); $('torre').append(f); } while ($('torre').children.length > filas.length) $('torre').lastChild.remove();
    filas.forEach(([q, k], j) => { const f = $('torre').children[j], [b, c, s, t] = f.children; f.className = q.yo ? 'yo' : ''; b.textContent = k + 1; c.style.background = q.color; s.textContent = q.nombre; t.textContent = q.yo ? '' : q.box ? '🔧' : Math.abs(q.s) > 5e3 && E.c.fase !== 'fin' && q.s > E.c.total + 5e3 ? '🏁' : E.c.fase === 'corre' ? `${q.s > l[i].s ? '−' : '+'}${Math.min(99, Math.abs(q.s - l[i].s) / vel).toFixed(1)}` : ''; });
  }
  function pintarGoma() { const k = acota(1 - E.uso / 1.15, 0, 1), G2 = Monoplazas.GOMAS[E.goma]; ver('goma', E.c.fase === 'corre'); $('gm-ico').textContent = G2.ico; $('gm-barra').style.width = k * 100 + '%'; $('gm-barra').className = k < .2 ? 'mal' : k < .45 ? 'medio' : ''; }

  // ---------- Clasificación ----------
  // Los tiempos de los rivales salen de la vuelta perfecta y, a medias, de la tuya: así siempre hay con quién pelear
  function clasificar(mio) { const F = RETO[E.c.dif], T = E.K.tiempo, l = PILOTOS.map(q => ({ nombre: q.nombre, t: mezc(T * .98 / (F.ritmo * q.maestria), mio * (1.09 - F.ritmo * .1) / q.maestria, .75) + (Math.random() - .5) * T * .014 })); l.push({ yo: true, nombre: J.guardado.nombre || 'Tú', t: mio }); return l.sort((a, b) => a.t - b.t); }
  function finClasi(c) {
    const mio = c.tiempo, l = clasificar(mio); puesto = l.findIndex(q => q.yo); tiempos = l; const r = c.r; record(r, mio); c.fase = 'fin'; Sonido.fanfarria(); Circuitos.aplausos();
    setTimeout(() => { if (J.carrera !== c) return; panel({ titulo: puesto === 0 ? '🥇 ¡Sales de primero!' : `⏱️ Sales en el puesto ${puesto + 1}`, texto: `Tu vuelta: ${hora(mio)}`, filas: l.map((q, i) => [i + 1, q.nombre, i ? '+' + (q.t - l[0].t).toFixed(2) : hora(q.t), q.yo]), si: ['🏁 ¡A LA SALIDA!', () => empezarCarrera(r)], no: ['Salir', () => salirCarrera()] }); }, 900);
  }
  function record(r, t) { const g = J.guardado, rec = g.records[r.id], nuevo = !rec || t < rec; if (nuevo) g.records[r.id] = Math.round(t * 1000) / 1000; Ranking.llegar(r, t, J.carro ? J.carro.tipo : ''); return nuevo; }

  // ---------- Llegada, premios y campeonato ----------
  function terminar(c, n) {
    if (c.clasi) return finClasi(c); const r = c.r, g = J.guardado, F = RETO[c.dif], P = pro(), grupo = !!c.multi && c.multi.jugadores.length > 1, equipo = grupo && c.multi.modo === 'equipo', gana = n === 1 || (equipo && !!(c.llegadas && c.llegadas[0] && c.llegadas[0].id)); cerrarVuelta(E.vuelta + 1); const vuelta = E.mejor, nuevo = record(r, vuelta);
    if (!grupo || !c.orden.includes('TÚ')) c.orden.splice(n - 1, 0, 'TÚ'); c.fase = 'fin'; c.puesto = n; const primera = gana && !g.ganadas[r.id]; if (gana) g.ganadas[r.id] = 1;
    const largo = r.vueltas / 5, paga = Math.round(Economia.cobra(g, grupo ? '' : r.id, Math.max(8, r.premio * mezc(1, largo, .6) * (equipo && gana ? 1 : [1, .75, .6, .5, .42, .36, .3, .26, .22, .2][n - 1] || .2) * F.premio)) * (primera ? ECONOMIA.primeraVictoria : 1)) + (grupo ? ECONOMIA.enGrupo : 0); ganar(paga); Niveles.sumar('carrera', 45 + (gana ? 25 : 0) + (nuevo ? 10 : 0)); const abre = n === 1 && !P.ganadas ? 'mpdragon' : null; if (n === 1) P.ganadas = (P.ganadas || 0) + 1;
    // Orden final: los que no llegaron todavía, según por dónde van
    const faltan = [...c.rivales.filter(v => !c.orden.includes(v.piloto.nombre)).map(v => [v.piloto.nombre, v.s]), ...(c.humanos || []).filter(o => !c.orden.includes(o.nombre)).map(o => [o.nombre, o.s])].sort((a, b) => b[1] - a[1]).map(q => q[0]), fin = [...new Set([...c.orden, ...faltan])];
    const enLiga = opc.liga && !grupo && ORDEN()[liga().i] === r.id; let campeon = null; if (enLiga) { const L = liga(); fin.forEach((q, i) => { L.p[q] = (L.p[q] || 0) + (PUNTOS[i] || 0); }); L.i++; if (L.i >= ORDEN().length) campeon = tabla(); }
    g.sellos = (g.sellos || 0) + (grupo ? 1 : 0); J.guardar(); if (n <= 3) Sonido.fanfarria(); else Sonido.final(); Circuitos.aplausos(); for (let k = 0; k < (n <= 3 ? 7 : 3); k++) setTimeout(() => J.carro && estallido(J.carro.x + al(-4, 4), 4, J.carro.z + al(-4, 4), FIESTA, 22, 7), k * 240);
    const yo = g.nombre || 'Tú', filas = fin.map((q, i) => [['🥇', '🥈', '🥉'][i] || i + 1, q === 'TÚ' ? yo : q, enLiga ? '+' + (PUNTOS[i] || 0) : '', q === 'TÚ']), dice = [n === 1 ? '' : (c.salida || 1) - n > 0 ? `¡Adelantaste ${c.salida - n} puestos!` : '¡Cada carrera manejas mejor!', `Mejor vuelta ${hora(vuelta)}${nuevo ? ' ⭐ ¡Récord tuyo!' : ''}`, `+${paga} 🪙`].filter(Boolean).join(' · ');
    setTimeout(() => { if (J.carrera !== c) return; const sigue = enLiga && !campeon; puesto = null;
      panel({ titulo: n === 1 ? '🏆 ¡GANASTE LA CARRERA!' : n === 2 ? '🥈 ¡Segundo lugar!' : n === 3 ? '🥉 ¡Tercer lugar!' : equipo && gana ? '🏆 ¡GANÓ SU EQUIPO!' : `👏 ¡Llegaste en el puesto ${n}!`, texto: dice + (abre ? ' · 🐲 ¡Abriste el carro Dragón!' : ''), filas, podio: n <= 3, si: enLiga ? ['🏆 Ver campeonato', () => verLiga(campeon)] : ['🔁 Otra vez', () => $('b-otra').onclick()], no: enLiga ? null : ['Pasear', () => $('b-seguir').onclick()], sigue }); }, 1700);
  }
  const tabla = () => Object.entries(liga().p).sort((a, b) => b[1] - a[1]).map(([q, p]) => [q, p]);
  function verLiga(final) {
    const L = liga(), l = final || tabla(), i = l.findIndex(q => q[0] === 'TÚ'), yo = J.guardado.nombre || 'Tú', sig = Circuitos.por(ORDEN()[L.i]), filas = l.map(([q, p], k) => [['🥇', '🥈', '🥉'][k] || k + 1, q === 'TÚ' ? yo : q, `${p} pts`, q === 'TÚ']);
    if (final) { const P = pro(), gano = i === 0, paga = [500, 300, 200][i] || 120; if (gano) P.copas = (P.copas || 0) + 1; P.liga = null; ganar(paga); J.guardar(); Sonido.fanfarria(); return panel({ titulo: gano ? '👑 ¡CAMPEÓN DE LA FÓRMULA!' : `🏆 Terminaste ${i + 1}º en el campeonato`, texto: `+${paga} 🪙${gano ? ' · 👑 ¡Abriste el carro Corona!' : ' · ¡El próximo campeonato puede ser tuyo!'}`, filas, podio: i < 3, si: ['¡Genial!', () => $('b-seguir').onclick()] }); }
    panel({ titulo: `🏆 Campeonato · ${L.i} de ${ORDEN().length}`, texto: `Sigue: ${sig.ico} ${sig.nombre}`, filas, si: ['➡️ Siguiente carrera', () => { salirCarrera(); GranPremio.abrir(GranPremio.PRO, 'liga'); }], no: ['Guardar y pasear', () => $('b-seguir').onclick()] });
  }
  // Una sola ventana para la parrilla, la llegada y el campeonato. filas: [puesto, nombre, dato, soy yo]
  function panel({ titulo, texto, filas, si, no, podio }) {
    soltarTodo(); $('pro-titulo').textContent = titulo; $('pro-texto').textContent = texto; $('pro-podio').textContent = podio ? '🎉🏆🎉' : ''; $('pro-lista').replaceChildren(...filas.map(([p, q, d, yo]) => { const f = nodo('div', yo ? 'yo' : ''); f.append(nodo('b', '', p), nodo('span', '', q), nodo('small', '', d)); return f; }));
    for (const [id, q] of [['pro-si', si], ['pro-no', no]]) { ver(id, !!q); if (q) { $(id).textContent = q[0]; $(id).onclick = () => { ver('pro', false); Sonido.aro(); q[1](); }; } } ver('pro', true); $('pro-lista').scrollTop = 0; const y = $('pro-lista').querySelector('.yo'); if (y) y.scrollIntoView({ block: 'nearest' });
  }
  // ---------- Lo que usa carreras.js ----------
  function planear(r, multi) { const c = !multi && opc.clasi && puesto === null; r.vueltas = multi ? 5 : opc.vueltas; return { clasi: c, mio: multi ? null : puesto === null ? 5 : puesto }; }
  return { CARROS, PUNTOS, SALIDA, PILOTOS, RETO, VUELTAS, opc, estudio, alas, parrilla, planear, iniciar, semaforo, correr, paso, guia, frena, volver, terminar, soltar, liga, ORDEN, tabla, pro, pega, verLiga,
    nueva() { puesto = null; }, puntosMios: () => liga().p['TÚ'] || 0, get estado() { return E; }, get elegida() { return opc.goma; },
    preparar(j) { J = j; $('b-boxes').onclick = () => { if (!E) return; E.pide = !E.pide; Sonido.aro(); J.aviso(E.pide ? '🔧 Entras a pits al final de la vuelta' : '✖️ Ya no entras a pits'); }; $('bx-tocar').addEventListener('pointerdown', e => { e.preventDefault(); tocar(); }); addEventListener('keydown', e => { if (e.code === 'Space' && E && E.box) tocar(); }); }
  };
})();
