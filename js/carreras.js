'use strict';
// Carreras: recorridos, salida, puestos, meta y premios.
// ---------- Carreras ----------
const RUTAS = [
  { id: 'parque', nombre: 'Vuelta al parque', nivel: 'Fácil 😀', esquinas: [[2, 2], [4, 2], [4, 4], [2, 4]], vueltas: 2, vel: 20, premio: 20 },
  { id: 'ocho', nombre: 'El gran ocho', nivel: 'Fácil 😀', esquinas: [[1, 1], [3, 1], [3, 6], [6, 6], [6, 3], [1, 3]], vueltas: 1, vel: 22, premio: 25 },
  { id: 'saltos', nombre: 'Saltos locos', nivel: 'Media 😎', esquinas: [[1, 2], [5, 2], [5, 5], [1, 5]], vueltas: 1, vel: 25, premio: 30, saltos: [[2, 2, 1, 0], [5, 3, 0, 1], [4, 5, -1, 0], [1, 4, 0, -1]] },
  { id: 'zigzag', nombre: 'Zigzag', nivel: 'Media 😎', esquinas: [[1, 5], [1, 3], [3, 3], [3, 1], [5, 1], [5, 4], [6, 4], [6, 5]], vueltas: 1, vel: 25, premio: 30 },
  { id: 'herradura', nombre: 'La herradura', nivel: 'Media 😎', esquinas: [[1, 6], [1, 1], [6, 1], [6, 6], [4, 6], [4, 3], [3, 3], [3, 6]], vueltas: 1, vel: 27, premio: 40 },
  { id: 'centro', nombre: 'Centro loco', nivel: 'Difícil 🔥', esquinas: [[2, 2], [3, 2], [3, 4], [4, 4], [4, 2], [5, 2], [5, 5], [2, 5]], vueltas: 2, vel: 29, premio: 50 },
  { id: 'costa', nombre: 'La gran isla', nivel: 'Difícil 🔥', esquinas: [[0, 0], [7, 0], [7, 7], [0, 7]], vueltas: 1, vel: 31, premio: 50 },
  { id: 'escalera', nombre: 'La escalera', nivel: 'Experto 🤯', esquinas: [[1, 2], [2, 2], [2, 3], [3, 3], [3, 4], [4, 4], [4, 5], [5, 5], [5, 1], [1, 1]], vueltas: 2, vel: 32, premio: 70 }
];
// Lo que necesita cualquier recorrido: posición y dirección a cada distancia, y lo que miran los pilotos
function preparaRuta(r) {
  r.L = r.p.length * 2;
  r.en = s => { const N = r.p.length, f = ((s / 2) % N + N) % N, i = Math.floor(f), a = r.p[i], b = r.p[(i + 1) % N], c = r.p[(i + 2) % N], k = f - i; const dx = c[0] - a[0], dz = c[1] - a[1], d = Math.hypot(dx, dz) || 1; return { x: mezcla(a[0], b[0], k), z: mezcla(a[1], b[1], k), dx: dx / d, dz: dz / d }; };
  Pilotos.estudiar(r);
}
Circuitos.TODOS.forEach(preparaRuta);
const matAro = new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .4, side: THREE.DoubleSide, depthWrite: false });
RUTAS.forEach(r => {
  const n = r.esquinas.length, crudo = [], dirDe = k => { const a = r.esquinas[k % n], b = r.esquinas[(k + 1) % n]; return [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])]; };
  const D0 = dirDe(0), ini = [nodo(r.esquinas[0][0]) + D0[0] * 45, nodo(r.esquinas[0][1]) + D0[1] * 45];
  crudo.push(ini);
  for (let k = 1; k <= n; k++) {
    const e = r.esquinas[k % n], x = nodo(e[0]), z = nodo(e[1]), A = dirDe(k - 1), B = dirDe(k % n), R = 11;
    for (let q = 0; q <= 8; q++) { const t = q / 8, a = (1 - t) * (1 - t), c = t * t; crudo.push([x - A[0] * R * a + B[0] * R * c, z - A[1] * R * a + B[1] * R * c]); }
  }
  crudo.push(ini);
  r.p = []; let resto = 0;
  for (let k = 0; k < crudo.length - 1; k++) { const [a, b] = [crudo[k], crudo[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = resto; while (s < L) { r.p.push([a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L]); s += 2; } resto = s - L; }
  preparaRuta(r);
  const g = new THREE.Group(), c = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 2.4, 28, 1, true), matAro), e = cartel('🏁', 4.5);
  c.position.y = 1.2; e.position.y = 6; g.add(c, e); g.position.set(ini[0], 0, ini[1]); escena.add(g); r.marca = g;
});
// Arco del siguiente punto. Encima del carro no va ninguna flecha: estorbaba para ver la pista
const arco = new THREE.Group();
{ const m = new THREE.Mesh(new THREE.TorusGeometry(8, .55, 8, 28, Math.PI), new THREE.MeshLambertMaterial({ color: 0xffd23f, emissive: 0x664400 })); arco.add(m); arco.visible = false; escena.add(arco); arco.userData.m = m; }

function letrero(t, relleno = '#fff') {
  const m = G.tex(256, 64, x => { x.font = 'bold 40px "Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.lineJoin = 'round'; x.strokeStyle = '#22304f'; x.strokeText(t, 128, 32, 244); x.fillStyle = relleno; x.fillText(t, 128, 32, 244); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, toneMapped: false, depthWrite: false })); s.scale.set(3.6, .9, 1); s.position.y = 3.1; return s;
}
// ¿El carro con el que correría está averiado?
const sinCarro = () => carro ? averiado(carro) : !Tienda.deSerie(guardado.actual) && (guardado.danos[guardado.actual] || 0) >= 1;
function avisarRoto() { ver('menu-carreras', false); ver('hud', true); Sonido.no(); aviso('🔧 Tu carro no anda. ¡Arréglalo para poder correr!'); }
// Va al mapa del circuito y guarda de dónde salió para volver después
let regreso = null;
// Deja la ciudad y arma otra isla: un circuito o la Megapista
function entrarIsla(id) {
  if (Ciudad.libre()) regreso = { ciudad: Ciudad.id, x: jugador.x, z: jugador.z, a: carro ? carro.a : jugador.a, tipo: carro && carro.tipo, color: carro && carro.color, propio: carro && carro.propio, dano: carro && carro.dano };
  Policia.limpiar(); if (carro) quitarPiloto(carro); carro = null; pasajero = null; [...autos].forEach(v => { if (!v.quien) quitarAuto(v); });
  if (Ciudad.id !== id) { montarCiudad(id); Motor.avisar('ciudad', id); } else Monedas.llenar();
  apagarCalle();
}
// Esconde a la gente, los vecinos y los cofres de la ciudad
function apagarCalle() {
  gente.forEach(p => { p.g.visible = false; if (p.pet) p.pet.g.visible = false; }); Retos.vecinos.forEach(v => { v.g.visible = v.c.visible = false; }); Retos.cofres.forEach(c => { c.visible = false; });
}
function entrarCircuito(r) {
  entrarIsla(r.id); const e = GranPremio.elegido(r); subir(e.propio ? autoPropio(e.tipo, 0, 0, 0) : nuevoAuto(e.tipo, e.color ?? Tienda.aspecto(e.tipo).color, 0, 0, 0), true); carro.t = e.retoque(carro.t); if (r.fantasia) { carro.t = { ...carro.t, nitro: Math.max(1, carro.t.nitro || 0) }; carro.carga = 1; }
}
function salirCircuito() {
  const R = regreso || { ciudad: 'dilania' }; regreso = null; if (carro) quitarPiloto(carro); cambiarCiudad(R.ciudad); RUTAS.forEach(q => q.marca.visible = true); if (R.x === undefined) return;
  Object.assign(jugador, { x: R.x, z: R.z, a: R.a, y: Ciudad.suelo(R.x, R.z) }); cam.giro = R.a; cam.salta = true;
  if (R.tipo) { autos.filter(v => !v.quien && Math.hypot(v.x - R.x, v.z - R.z) < 6).forEach(quitarAuto); const v = R.propio ? autoPropio(R.tipo, R.x, R.z, R.a) : nuevoAuto(R.tipo, R.color, R.x, R.z, R.a); if (!R.propio) v.dano = R.dano || 0; subir(v, true); }
}
function empezarCarrera(r, multi = null) {
  // Las carreras de la calle son en la ciudad: si estoy en un circuito o en otro mapa, primero se vuelve a ella
  Editor.dejar(); jugador.sentado = null; Lugares.ciudadNueva(); if (carrera) limpiarCarrera(); if (!r.circuito && Ciudad.circuito) { salirCircuito(); if (Ciudad.circuito) cambiarCiudad('dilania'); } if (r.circuito) entrarCircuito(r);
  if (sinCarro()) { if (!multi) return avisarRoto(); if (carro) bajar(); const [x, z] = [jugador.x, jugador.z]; subir(nuevoAuto('carreras', 0xee4266, x, z, 0), true); aviso('Tu carro no anda: ¡te prestan uno para esta carrera!'); }
  ver('hud', true); ver('inicio', false); Paneles.cerrar();
  autos.filter(v => ['trafico', 'golpeado', 'patrulla'].includes(v.modo)).forEach(quitarAuto); Policia.limpiar();
  // Aparta los carros parqueados que estén en la pista
  autos.filter(v => v !== carro && v.modo === 'libre' && r.p.some(p => Math.hypot(p[0] - v.x, p[1] - v.z) < 8)).forEach(quitarAuto);
  if (!carro) { const q = guardado.actual; subir(Tienda.deSerie(q) ? nuevoAuto('carreras', 0xee4266, 0, 0, 0) : autoPropio(q, 0, 0, 0), true); }
  bajando = false;
  const pon = (v, s, l) => { const p = r.en(s); v.x = p.x - p.dz * l; v.z = p.z + p.dx * l; v.y = 0; v.a = Math.atan2(p.dx, p.dz); v.vx = v.vz = v.vy = v.dir = v.incl = v.cab = 0; v.piso = true; };
  const plan = r.pro ? Formula.planear(r, multi) : null, TODOS_C = r.pro ? Formula.CARROS : 8; // carreras profesionales: formula.js
  const dif = r.circuito ? Fases.dificultad(multi ? multi.dif : guardado.dificultad) : 0, F = Pilotos.DIFICULTAD[dif];
  carrera = { r, multi, dif, fase: 'cuenta', t: r.circuito ? 7.6 : 3.6, num: 4, s: -20, orden: [], tiempo: 0, total: r.L * r.vueltas, rivales: [], meta: 0, lejos: 0 };
  // Lugares de salida: los humanos atrás y los rivales del juego llenan el resto hasta 8
  const lugares = r.pro ? Formula.SALIDA : [[-6, -3], [-6, 3], [-13, -3], [-13, 3], [-20, -3], [-20, 3], [-27, -3], [-27, 3]], nH = multi ? multi.jugadores.length : 1;
  const mio = multi ? TODOS_C - nH + multi.jugadores.findIndex(j => j.id === multi.yo) : r.pro ? plan.mio : 5, libres = plan && plan.clasi ? [] : lugares.filter((_, i) => multi ? i < TODOS_C - nH : i !== mio), suerte = multi ? azar(multi.semilla) : Math.random;
  carro.giroV = carro.nitroT = 0; if (carro.dano > .5) aviso('🔧 ¡Tu carro va dañado y corre menos!'); pon(carro, ...lugares[mio]); carrera.s = lugares[mio][0]; carrera.salida = mio + 1; cam.giro = carro.a; cam.lib = 0; cam.salta = true;
  const fuerza = 1 + Math.max(0, carro.t.max - 34) / 34 * .3; // con mejor carro, rivales más rápidos
  if (plan && plan.clasi) { pon(carro, -150, 0); carrera.s = -150; carrera.clasi = true; carrera.total = r.L; }
  (r.pro ? Formula.parrilla(suerte, multi ? '' : carro.tipo) : Pilotos.parrilla(COLORES, suerte)).slice(0, libres.length).forEach((q, i) => {
    const v = nuevoAuto(q.tipo, q.color, 0, 0, 0, multi && !multi.anfitrion ? 'remoto' : 'rival'); v.piloto = q; v.s = libres[i][0]; v.lat = v.latM = libres[i][1]; pon(v, v.s, v.lat);
    v.t = { ...TIPOS[q.tipo], max: mezcla(r.vel * fuerza, Math.max(r.vel, carro.t.max), F.par) * q.maestria, acel: F.acel, giro: 2.6, agarre: 8 }; v.base = v.t.max; v.nombre = letrero(q.nombre); v.g.add(v.nombre); pintarAuto(v, 0); carrera.rivales.push(v);
  });
  if (r.pro) Formula.iniciar(carrera, carro, suerte);
  if (r.circuito) { ver('hud', false); Circuitos.luz(4); Circuitos.aplausos(.7); }
  carrera.rampas = (r.circuito ? Circuitos.saltos(r).map(p => [p.x, p.z, p.dx, p.dz]) : (r.saltos || []).map(([i, j, dx, dz]) => [nodo(i) + dx * 35, nodo(j) + dz * 35, dx, dz])).map(ponerSalto);
  RUTAS.forEach(q => q.marca.visible = false);
  siguienteAro(); botones(); aviso(r.nombre);
}
// Una rampa de salto en la pista. La quita quitarSaltos
function ponerSalto([x, z, dx, dz]) {
    const q = { x, z, dx, dz, largo: 9, ancho: 17.6, alto: 1.9 }, m = new THREE.Mesh(Ciudad.geoRampa, matMate);
    m.position.set(q.x, .02, q.z); m.scale.set(2.2, .72, .82); m.rotation.y = Math.atan2(dx, dz); m.castShadow = m.receiveShadow = true; escena.add(m); Ciudad.rampas.push(q); return { q, m };
}
const quitarSaltos = l => l.forEach(({ q, m }) => { escena.remove(m); const i = Ciudad.rampas.indexOf(q); if (i >= 0) Ciudad.rampas.splice(i, 1); });
function siguienteAro() {
  const c = carrera; if (c.r.pro) { c.meta = c.total; const p = c.r.en(0); arco.position.set(p.x, 0, p.z); return; } const paso = c.r.L / Math.round(c.r.L / 75); c.meta = Math.min(c.total, c.meta + paso);
  if (c.total - c.meta < 5) c.meta = c.total;
  const p = c.r.en(c.meta); arco.position.set(p.x, c.r.fantasia ? Fantasia.alto(c.r, Fantasia.enVuelo(c.r, c.meta)) : 0, p.z); arco.rotation.y = Math.atan2(p.dx, p.dz); arco.visible = true;
  arco.userData.m.material.color.set(c.meta === c.total ? 0x2fbf71 : 0xffd23f);
}
function limpiarCarrera() {
  Formula.soltar();
  if (carro) carro.viento = 0;
  if (carrera.multi) Red.enviar({ t: 'salgo', sala: carrera.multi.sala });
  carrera.rivales.forEach(quitarAuto); quitarSaltos(carrera.rampas); carrera = null; arco.visible = false; $('cuenta').innerHTML = '';
  RUTAS.forEach(q => q.marca.visible = true);
}
function salirCarrera() { if (carrera) limpiarCarrera(); if (Ciudad.circuito) return salirCircuito(); while (autos.filter(v => v.modo === 'trafico' || v.modo === 'golpeado').length < CARROS_CALLE) crearTrafico(); if (autos.filter(v => v.modo === 'libre').length < 8) parquear(); botones(); }

function pasoCarrera(dt) {
  const c = carrera, r = c.r;
  if (c.fase === 'cuenta') {
    c.t -= dt; const n = Math.ceil(c.t - .6);
    if (r.circuito && !c.lista && c.t <= 4) { c.lista = true; ver('hud', true); cam.salta = true; }
    if (r.pro) Formula.semaforo(c); else if (n !== c.num && n <= 3) { c.num = n; if (r.circuito) { Circuitos.luz(n); if (n === 0) Circuitos.aplausos(); } Sonido.bip(n <= 0); $('cuenta').innerHTML = `<span>${n > 0 ? n : '¡YA!'}</span>`; }
    if (c.t <= .6) { c.fase = 'corre'; setTimeout(() => { $('cuenta').innerHTML = ''; }, 800); }
  }
  const corre = c.fase !== 'cuenta';
  if (c.fase === 'corre') {
    c.tiempo += dt; c.ritmo = mezcla(c.ritmo || carrera.r.vel, Math.hypot(carro.vx, carro.vz), suave(.22, dt)); // a qué velocidad va el jugador de verdad
    let mejor = 1e9, ms = c.s;
    for (let s = c.s - 16; s <= c.s + 34; s += 2) { const p = r.en(s), d = Math.hypot(p.x - carro.x, p.z - carro.z); if (d < mejor) { mejor = d; ms = s; } }
    if (r.pro && carro.box) c.lejos = 0; else if (mejor < (r.pro ? 22 : 15)) { c.s = ms; c.lejos = 0; } else { c.lejos += dt; if (r.pro) { if (c.lejos > 1.2) Formula.volver(); } else if (c.lejos > 2.5) { aviso('¡Sigue la flecha! O toca Menú y luego 🛟'); c.lejos = 0; } }
    if (c.s >= c.meta) {
      if (c.meta >= c.total) { if (!c.multi || c.multi.solo) return terminar(); c.fase = 'fin'; arco.visible = false; Red.enviar({ t: 'meta' }); return; }
      Sonido.aro(); estallido(carro.x, 4, carro.z, FIESTA, 12); siguienteAro();
    }
  }
  c.humanos = Red.corredores();
  // Con amigos, al que va atrás lo empuja el viento: así todos llegan peleando hasta el final
  { const punta = c.multi && !c.multi.solo ? Math.max(c.s, ...c.humanos.map(o => o.metaEn === c.multi.sala ? c.total : o.s)) - c.s : 0; carro.viento = mezcla(carro.viento || 0, c.fase === 'corre' ? lim((punta - 10) / 80, 0, 1) * .28 : 0, suave(1.5, dt));
    if (carro.viento > .06 && Math.random() < .5) { const [fx, fz] = ade(carro), q = uno([1.3, -1.3]); Particulas.lanzar(carro.x + fz * q - fx, carro.y + al(.3, 1.4), carro.z - fx * q - fz, carro.vx * .4, 0, carro.vz * .4, 0xffffff, .09, .4, 0, true); } }
  if (!corre) for (const v of c.rivales) v.nombre.visible = Math.hypot(v.x - camara.position.x, v.z - camara.position.z) > 15; // de cerca taparía la pantalla
  if (corre) for (const v of c.rivales) {
    if (v.modo === 'remoto') { Red.suavizar(v, dt); { const d = Math.hypot(v.x - camara.position.x, v.z - camara.position.z); v.nombre.visible = d > 15 && d < 70; } continue; }
    if (r.pro) Formula.correr(v, c, carro, dt, tiempo); else Pilotos.correr(v, c, carro, dt, fisicaAuto, tiempo);
    { const d = Math.hypot(v.x - camara.position.x, v.z - camara.position.z); v.nombre.visible = d > 15 && d < 70; }
    if (!v.fin && v.s >= c.total) { v.fin = true; if (c.multi && !c.multi.solo) Red.enviar({ t: 'metabot', nombre: v.piloto.nombre }); else c.orden.push(v.piloto.nombre); }
    if (v.perdido > 3.5 && !autos.some(o => { const p = r.en(v.s); return o !== v && Math.hypot(o.x - p.x, o.z - p.z) < 5; })) { const p = r.en(v.s); v.x = p.x; v.z = p.z; v.y = 0; v.a = Math.atan2(p.dx, p.dz); v.vx = v.vz = v.vy = v.giroV = 0; v.piso = true; v.perdido = 0; v.lat = 0; }
  }
  if (c.fase !== 'fin') c.puesto = 1 + c.rivales.filter(v => v.fin ? true : v.s > c.s).length + c.humanos.filter(o => o.metaEn === c.multi.sala || o.s > c.s).length;
  arco.scale.setScalar(1 + (poco ? 0 : Math.sin(tiempo * 5) * .03));
}
const reloj = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
// Orden de llegada que manda el servidor cuando corremos con amigos
function ordenRed(l) {
  const c = carrera; c.llegadas = l; c.orden = l.map(o => o.id === c.multi.yo ? 'TÚ' : o.nombre);
  for (const o of l) { if (!o.id) { const v = c.rivales.find(q => q.piloto.nombre === o.nombre); if (v) v.fin = true; } else if (Red.otros.has(o.id)) Red.otros.get(o.id).metaEn = c.multi.sala; }
  const i = l.findIndex(o => o.id === c.multi.yo);
  if (i >= 0 && !c.hecho) { c.hecho = true; terminar(i + 1); } else if (c.hecho && c.orden.length <= 3) $('r-podio').textContent = c.orden.map((q, k) => ['🥇', '🥈', '🥉'][k] + ' ' + q).join('   ');
}
function terminar(puesto) {
  const c = carrera, n = puesto || c.orden.length + 1, r = c.r;
  if (r.pro) return Formula.terminar(c, n);
  // Economía: la primera victoria paga doble y repetir la misma pista paga menos
  // Con amigos: en equipo, si cualquiera de ustedes llega primero ganan todos; y siempre hay premio por jugar juntos
  const grupo = !!c.multi && c.multi.jugadores.length > 1, equipo = grupo && c.multi.modo === 'equipo', gana = equipo ? n === 1 || !!(c.llegadas && c.llegadas[0] && c.llegadas[0].id) : n === 1;
  const primera = gana && !r.mia && !guardado.ganadas[r.id]; if (gana && !r.mia) guardado.ganadas[r.id] = 1;
  const premio = Math.round(Economia.cobra(guardado, grupo ? '' : r.id, Math.max(5, r.premio * (equipo ? (gana ? 1 : .6) : Math.max(grupo ? .5 : 0, [1, .6, .4][n - 1] || .2)) * Ciudad.tema.premio * Pilotos.DIFICULTAD[c.dif].premio)) * (primera ? ECONOMIA.primeraVictoria : 1)) + (grupo ? ECONOMIA.enGrupo : 0);
  let sellos = ''; if (grupo) { guardado.sellos = (guardado.sellos || 0) + 1; const k = guardado.sellos % 5; sellos = '🤝'.repeat(k || 5) + '⚪'.repeat(k ? 5 - k : 0) + (k ? ` · A los 5 sellos hay regalo` : ` ¡Regalo por jugar juntos! +${ECONOMIA.regaloAmigos} 🪙 +${Retos.gemas('amigos', 4)} 💎`); if (!k) ganar(ECONOMIA.regaloAmigos); }
  const pasados = Math.max(0, (c.salida || 6) - n);
  if (!puesto) c.orden.push('TÚ');
  c.podio = [...c.orden, ...[...c.rivales.filter(v => !v.fin), ...(c.humanos || []).filter(o => o.metaEn !== (c.multi && c.multi.sala))].sort((a, b) => b.s - a.s).map(v => v.piloto ? v.piloto.nombre : v.nombre)].slice(0, 3);
  c.fase = 'fin'; c.puesto = n; arco.visible = false;
  const rec = guardado.records[r.id], nuevo = !rec || c.tiempo < rec; if (nuevo) guardado.records[r.id] = c.tiempo;
  if (r.mia) Editor.llegar(r, c.tiempo); Ranking.llegar(r, c.tiempo, carro ? carro.tipo : ''); if (r.circuito) Circuitos.aplausos(); ganar(premio); Niveles.sumar('carrera', 40 + (gana ? 20 : 0) + (nuevo ? 10 : 0)); n <= 3 || gana ? Sonido.fanfarria() : Sonido.final();
  for (let k = 0; k < (gana ? 6 : 2); k++) setTimeout(() => carro && estallido(carro.x + al(-4, 4), carro.y + 4, carro.z + al(-4, 4), FIESTA, 22, 7), k * 250);
  setTimeout(() => {
    if (carrera !== c) return;
    $('r-medalla').textContent = equipo ? (gana ? '🏆' : '💪') : ['🏆', '🥈', '🥉'][n - 1] || '👏'; $('r-amigos').textContent = sellos; $('b-otra').textContent = grupo ? '🔁 ¡Otra juntos!' : '🔁 Otra vez';
    $('r-titulo').textContent = equipo ? (gana ? '¡GANÓ SU EQUIPO!' : '¡Casi, equipo! La próxima es suya') : ['¡GANASTE!', '¡Segundo lugar!', '¡Tercer lugar!'][n - 1] || `¡Llegaste en el puesto ${n}!`;
    $('r-texto').textContent = `${equipo ? `Llegaste en el puesto ${n} · ` : ''}${pasados > 1 && n > 1 ? `¡Adelantaste a ${pasados} carros! · ` : ''}Tiempo ${reloj(c.tiempo)}${nuevo ? ' ⭐ ¡Tu mejor tiempo!' : ' · Tu mejor tiempo: ' + reloj(guardado.records[r.id])} · +${premio} 🪙${primera ? ' ¡Doble por ganar la primera vez!' : grupo ? ` (${ECONOMIA.enGrupo} por jugar juntos)` : Economia.repite(guardado, r.id) ? ' (prueba otra pista: ¡paga completo!)' : ''}${carro && carro.dano > .35 ? ' · 🔧 Tu carro necesita reparación' : ''}`;
    $('r-podio').textContent = c.podio.map((q, i) => ['🥇', '🥈', '🥉'][i] + ' ' + q).join('   ');
    Recuerdos.alLlegar(); $('resultado').classList.remove('oculto'); soltarTodo();
  }, 1700);
}
let elegida = null;
function abrirGranPremio(cual) { if (pasajero) bajarDeAmigo(); Policia.soltar(); ver('menu-carreras', false); GranPremio.abrir(cual); }
function elegir(r) { const gp = GranPremio.es(r); if (!gp && sinCarro()) return avisarRoto(); if (r.mia && Red.hayAmigos()) Editor.compartir(r, true); if (!Red.hayAmigos()) return gp ? abrirGranPremio(r) : empezarCarrera(r); elegida = r; soltarTodo(); $('m-titulo').textContent = '🏁 ' + r.nombre; ver('menu-carreras', false); ver('modo', true); }
function abrirMenu() {
  const l = $('lista-carreras'); l.innerHTML = '';
  for (const r of RUTAS) {
    const b = document.createElement('button'), c = document.createElement('canvas'); b.className = 'carrera'; c.width = c.height = 160;
    const x = c.getContext('2d'), q = v => 80 + v * .29; x.fillStyle = '#6cc551'; x.beginPath(); x.roundRect ? x.roundRect(0, 0, 160, 160, 18) : x.rect(0, 0, 160, 160); x.fill();
    x.strokeStyle = '#ffffff88'; x.lineWidth = 5; for (let i = 0; i < NODOS; i++) { x.beginPath(); x.moveTo(q(nodo(i)), q(-MITAD)); x.lineTo(q(nodo(i)), q(MITAD)); x.moveTo(q(-MITAD), q(nodo(i))); x.lineTo(q(MITAD), q(nodo(i))); x.stroke(); }
    x.strokeStyle = '#ee4266'; x.lineWidth = 9; x.lineJoin = 'round'; x.beginPath(); r.p.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](q(p[0]), q(p[1]))); x.closePath(); x.stroke();
    x.font = '30px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🏁', q(r.p[0][0]), q(r.p[0][1]));
    const rec = guardado.records[r.id];
    b.append(r.nombre, c, Object.assign(document.createElement('small'), { textContent: r.nivel }), Object.assign(document.createElement('small'), { textContent: rec ? '⭐ ' + reloj(rec) : 'Premio: ' + r.premio + ' 🪙' }));
    b.onclick = () => elegir(r); l.append(b);
  }
  $('menu-carreras').classList.remove('oculto'); soltarTodo();
}
