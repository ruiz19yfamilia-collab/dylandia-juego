'use strict';
// Junta todas las partes: ordena los sistemas, conecta los módulos y arranca el juego.
// ---------- Sistemas: lo que avanza en cada paso, EN ESTE ORDEN ----------
function leerControles() {
  const t = ctl.teclas, k = (a, b) => (t[a] || t[b] ? 1 : 0);
  if (Familia.quieto() || Pruebas.quieto() || Cine.activo) { ctl.x = ctl.y = ctl.salto = 0; return; } // cuenta en las escondidas
  ctl.x = lim((ctl.px || 0) + k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA'), -1, 1); ctl.y = lim((ctl.py || 0) + k('ArrowUp', 'KeyW') - k('ArrowDown', 'KeyS'), -1, 1);
}
// El carro que maneja el jugador
function pasoMiCarro(v, dt) {
  const t = ctl.teclas, quieto = (carrera && carrera.fase === 'cuenta') || Familia.quieto() || Cine.activo || Trabajos.quieto() || Gasolina.llenando(), fin = carrera && carrera.fase === 'fin';
  let gas = (ctl.gas || t.ArrowUp || t.KeyW) && !quieto && !v.chicle && !fin && !bajando && !averiado(v), freno = (ctl.freno || t.ArrowDown || t.KeyS || t.Space) && !quieto && !fin && (!averiado(v) || v.vx * Math.sin(v.a) + v.vz * Math.cos(v.a) > .5);
  v.nitroT = Math.max(0, (v.nitroT || 0) - dt); if (v.t.nitro && v.nitroT <= 0) v.carga = Math.min(1, (v.carga ?? 1) + dt / [0, 12, 9, 6][v.t.nitro]);
  let dir = Math.abs(ctl.x) < .12 ? 0 : Math.sign(ctl.x) * Math.pow(Math.abs(ctl.x), 1.4);
  if (v.chicle) { v.vx *= Math.exp(-2.6 * dt); v.vz *= Math.exp(-2.6 * dt); }
  if (bajando || fin) { v.vx *= Math.exp(-(fin ? 1.6 : 5) * dt); v.vz *= Math.exp(-(fin ? 1.6 : 5) * dt); }
  if (Autodromo.lleva(v, dt)) return; // en la recta de aceleración y en la del radar lo mueve autodromo.js
  if (Formula.guia(v, dt)) return Sonido.motor(true, .35, 0, true); // en los pits el carro va solo
  if (!quieto && !bajando && !fin) { const q = Chofer.piloto(v, dt, gas, dir, freno); if (q) ({ gas, dir, freno } = q); } const suyo = Chofer.limita(v); // modos de manejo (chofer.js)
  const cuida = Formula.frena(v); if (!quieto) for (let i = 0; i < 2; i++) (v.t.avion || v.alado ? Aviones.fisica : fisicaAuto)(v, dt / 2, gas && !cuida, fin ? 0 : dir, (freno || cuida) && !bajando); v.t = suyo; Chofer.pasoCafe(v, dt); Gasolina.gastar(v, dt);
  // Fuego por el escape: el cohete siempre, los demás según sus mejoras
  const fuego = v.tipo === 'cohete' || v.alado === 'motores' ? 1 : v.nitroT > 0 ? 1 : v.propio ? Tienda.nivel(v.tipo, 'motor') * .25 : 0;
  if (gas && fuego && Math.random() < fuego) { const [fx, fz] = ade(v), co = v.tipo === 'cohete', d = co ? 3 : 2.7; Particulas.lanzar(v.x - fx * d + al(-.2, .2), v.y + (co ? 2.15 : .6), v.z - fz * d + al(-.2, .2), v.vx * .6 - fx * 6, al(-.5, 1), v.vz * .6 - fz * 6, uno([0xffd23f, 0xff8c42, 0xee4266]), co ? al(.35, .6) : al(.2, .35), .3, -2); }
  if (bajando && Math.hypot(v.vx, v.vz) < 5 && v.piso !== false) return bajar();
  Sonido.motor(!menuAbierto() && !averiado(v) && !RUEDITAS.includes(v.tipo), lim(Math.hypot(v.vx, v.vz) / v.t.max, 0, 1) * .9 + (gas ? .1 : 0), v.patina || 0, v.t.pro);
}
function pasoAutos(dt) {
  for (const v of [...autos]) {
    if (v === carro) pasoMiCarro(v, dt);
    else if (v.modo === 'trafico') pasoTrafico(v, dt);
    else if (v.modo === 'libre' || v.modo === 'golpeado') {
      if (v.vx * v.vx + v.vz * v.vz > .05 || v.giroV || v.piso === false) (v.t.avion || v.alado) ? Aviones.solito(v, dt) : fisicaAuto(v, dt, false, 0, false);
      if (v.modo === 'golpeado' && (v.tg += dt) > 6 && Math.hypot(v.x - jugador.x, v.z - jugador.z) > 60) { v.modo = 'trafico'; v.dano = v.giroV = 0; ponerTrafico(v); }
    }
  }
}
function pasoJugador(dt) {
  pasoPasajero(dt);
  if (vuelo || pasajero) Sonido.motor(!!pasajero && !menuAbierto(), pasajero ? lim(Math.hypot(pasajero.vx, pasajero.vz) / 40, 0, 1) : 0, 0);
  else if (!carro) { pasoAPie(dt); Sonido.motor(false, 0, 0); } else { jugador.x = carro.x; jugador.z = carro.z; jugador.y = carro.y; }
}
// Los carros muy lejanos no se dibujan
function pintarAutos(dt) {
  for (const v of autos) {
    if (v.quien) continue; const calle = v.modo === 'trafico' || v.modo === 'libre' || v.modo === 'golpeado';
    if (calle) { v.g.visible = Math.hypot(v.x - camara.position.x, v.z - camara.position.z) < 210; if (!v.g.visible && v.modo === 'trafico') continue; } else v.g.visible = true;
    pintarAuto(v, dt);
  }
}
function pasoFaroles(dt) { Ciudad.faroles.forEach((f, i) => { if (!f.caida) return; f.t -= dt; const n = f.t > 0 ? Math.min(1.5, f.caida + dt * (1 + f.caida * 7)) : Math.max(0, f.caida - dt * 2); if (n !== f.caida) { f.caida = n; Ciudad.moverFarol(i); } }); }
const enCiudad = () => !Ciudad.circuito;
[
  { nombre: 'controles', paso: leerControles },
  { nombre: 'autos', paso: pasoAutos },
  { nombre: 'carrera', si: () => !!carrera, paso: pasoCarrera },
  { nombre: 'formula', si: () => !!Formula.estado, paso: dt => Formula.paso(dt, tiempo) },
  { nombre: 'fantasia', si: () => !!Ciudad.circuito && !!Ciudad.circuito.fantasia, paso: dt => Fantasia.paso(dt, tiempo) },
  { nombre: 'megapista', si: () => MegaPista.aqui(), paso: dt => MegaPista.paso(dt, tiempo) },
  { nombre: 'mapas', si: () => Mapas.aqui(), paso: dt => Mapas.paso(dt, tiempo) },
  { nombre: 'policia', paso: dt => Policia.paso(dt) },
  { nombre: 'choques', paso: autosEntreSi },
  { nombre: 'jugador', paso: pasoJugador },
  { nombre: 'empujables', si: () => Empujables.lista.length > 0, paso: dt => Empujables.paso(dt) }, { nombre: 'tropiezos', paso: dt => Tropiezos.paso(dt) }, { nombre: 'parque', paso: dt => Parque.paso(dt) },
  { nombre: 'pintarAutos', paso: pintarAutos },
  { nombre: 'helices', si: () => Cielo.aqui(), paso: dt => Cielo.helices(dt) },
  { nombre: 'prestados', paso: dt => Prestados.paso(dt) },
  { nombre: 'familia', paso: dt => Familia.paso(dt) },
  { nombre: 'trabajos', si: () => !!Trabajos.activo, paso: dt => Trabajos.paso(dt) },
  { nombre: 'animales', paso: pasoAnimales },
  { nombre: 'lugares', si: enCiudad, paso: dt => Lugares.paso(dt, tiempo) },
  { nombre: 'barrio', si: enCiudad, paso: dt => Barrio.paso(dt, tiempo) },
  { nombre: 'talleres', si: enCiudad, paso: dt => Talleres.paso(dt) },
  { nombre: 'gasolina', paso: dt => Gasolina.paso(dt) },
  { nombre: 'energia', paso: dt => Energia.paso(dt) },
  { nombre: 'radio', siempre: true, si: () => jugando, paso: () => Radio.paso() }, { nombre: 'red', siempre: true, si: () => jugando, paso: dt => Red.paso(dt) }, { nombre: 'gestos', siempre: true, si: () => jugando, paso: dt => Gestos.paso(dt) },
  { nombre: 'atleta', paso: dt => Atleta.paso(dt) }, { nombre: 'niveles', paso: dt => Niveles.paso(dt) },
  { nombre: 'disco', si: enCiudad, paso: dt => Disco.paso(dt, tiempo) },
  { nombre: 'mimos', paso: dt => Mimos.paso(dt) },
  { nombre: 'acrobacias', si: enCiudad, paso: dt => Acrobacias.paso(dt, tiempo) },
  { nombre: 'clima', paso: dt => Clima.paso(dt) },
  { nombre: 'faros', paso: pasoFaros },
  { nombre: 'retos', si: enCiudad, paso: dt => Retos.paso(dt, tiempo) },
  { nombre: 'gente', si: enCiudad, paso: dt => { for (const p of gente) pasoVecino(p, dt); } },
  { nombre: 'circuito', si: () => !!Ciudad.circuito, paso: dt => Circuitos.paso(dt, tiempo) },
  { nombre: 'faroles', paso: pasoFaroles },
  { nombre: 'monedas', paso: dt => Monedas.paso(dt) },
  { nombre: 'efectos', paso: dt => { pasoDestello(); Particulas.paso(dt); Humo.paso(dt); } },
  { nombre: 'mision', paso: dt => Mision.paso(dt) }, { nombre: 'historia', paso: () => Historia.paso() }, { nombre: 'diario', paso: dt => Diario.paso(dt) }, { nombre: 'editor', si: () => Editor.paseando(), paso: dt => Editor.paso(dt) },
  { nombre: 'buceo', si: () => Buceo.activo, paso: dt => Buceo.paso(dt) }, { nombre: 'guia', paso: dt => Guia.paso(dt) },
  { nombre: 'recuerdos', si: () => jugando, paso: dt => Recuerdos.paso(dt) },
  { nombre: 'metas', si: () => !carrera, paso: () => RUTAS.forEach(r => { r.marca.children[1].position.y = 6 + Math.sin(tiempo * 2) * .4; }) }
].forEach(Motor.sistema);
function paso(dt) { tiempo += dt; G.t.value = tiempo; Motor.paso(dt); }

// ---------- Vistas: qué se ve en la pantalla. Gana la primera que esté activa. «aparte»: no dibuja la ciudad, así que no sirve para medir si el teléfono va lento ----------
const mundo = camaraDe => dt => { camaraDe(dt); pasoSectores(); cielo.position.copy(camara.position); nubes.rotation.y = tiempo * .004; Zoom.antes(); try { render.render(escena, camara); Brillo.pintar(); } finally { Zoom.despues(); } }; // dibuja la ciudad con una cámara
const conHud = camaraDe => { const f = mundo(camaraDe); return dt => { if ((hud -= dt) <= 0) { hud = .1; pasoHud(); } f(dt); }; };
let hud = 0;
[
  { nombre: 'tienda', aparte: true, si: () => Tienda.abierta(), pintar: (dt, real) => Tienda.pintar(render, real) },
  { nombre: 'creador', aparte: true, si: () => Creador.activo, pintar: (dt, real) => Creador.dibujar(render, real) },
  { nombre: 'exhibicion', aparte: true, si: () => Exhibicion.activa, pintar: (dt, real) => Exhibicion.pintar(render, real) },
  { nombre: 'pesca', aparte: true, si: () => !!Pesca.activa, pintar: () => {} }, // la pesca tapa todo: no hace falta dibujar la ciudad
  { nombre: 'olimpo', aparte: true, si: () => Olimpo.activo, pintar: (dt, real) => Olimpo.pintar(render, real) },
  { nombre: 'celda', aparte: true, si: () => Policia.enCelda(), pintar: dt => { Policia.pasoPreso(dt); if (Policia.enCelda()) Policia.pintar(render, dt); } },
  { nombre: 'vuelo', si: () => !!vuelo, pintar: mundo(dt => pasoVuelo(dt)) },
  { nombre: 'arresto', si: () => Policia.preso(), pintar: dt => { Policia.pasoPreso(dt); if (Policia.enCelda()) Policia.pintar(render, dt); else mundo(() => {})(dt); } },
  { nombre: 'foto', si: () => !!Recuerdos.foto, pintar: dt => Recuerdos.pintarFoto(dt, mundo(() => {})) },
  { nombre: 'decorar', si: () => Decora.activo, pintar: mundo(dt => Decora.camara(dt)) },
  { nombre: 'repeticion', si: () => !!Recuerdos.repe, pintar: dt => { Recuerdos.pintarRepe(dt, mundo(Recuerdos.camaraRepe)); Recuerdos.miniatura(); } },
  { nombre: 'cine', si: () => jugando && Cine.activo, pintar: mundo(dt => Cine.pintar(dt)) },
  { nombre: 'paseo', si: () => carrera && carrera.r.circuito && carrera.fase === 'cuenta' && !carrera.lista, pintar: conHud(() => { Circuitos.paseo(camara, carrera.r, lim((7.6 - carrera.t + (Formula.estado ? Formula.estado.larga : 0)) / 3.6, 0, 1)); seguirSol(carro.x, carro.z); }) },
  { nombre: 'noria', si: () => Lugares.montado(), pintar: conHud(() => { Lugares.camaraNoria(); seguirSol(jugador.x, jugador.z); }) },
  { nombre: 'mimos', si: () => Mimos.abierto(), pintar: mundo(dt => { Mimos.camara(dt); seguirSol(jugador.x, jugador.z); }) },
  { nombre: 'vestier', si: () => Vestier.abierto(), pintar: mundo(dt => { Vestier.camara(dt); seguirSol(jugador.x, jugador.z); }) },
  { nombre: 'gasolina', si: () => Gasolina.llenando(), pintar: mundo(dt => { Gasolina.camara(dt); seguirSol(carro.x, carro.z); }) },
  { nombre: 'torneo', si: () => jugando && Pruebas.mirando(), pintar: conHud(dt => { Pruebas.camara(dt); seguirSol(jugador.x, jugador.z); }) },
  { nombre: 'buceo', si: () => jugando && Buceo.activo, pintar: conHud(dt => Buceo.camara(dt)) },
  { nombre: 'autodromo', si: () => jugando && !!Autodromo.E, pintar: conHud(dt => Autodromo.camara(dt)) },
  { nombre: 'juego', si: () => jugando, pintar: conHud(pasoCamara) },
  { nombre: 'inicio', si: () => true, pintar: mundo(() => { const a = tiempo * .12 + 2.4; camara.position.set(jugador.x + 8 + Math.cos(a) * 16, 6.5, jugador.z + 6 + Math.max(-1, Math.sin(a)) * 4); camara.lookAt(jugador.x + 13, 1.5, jugador.z + 3); seguirSol(jugador.x, jugador.z); }) }
].forEach(Motor.vista);

// ---------- Amigos en la red ----------
Red.preparar({
  escena, camara, rutas: [...RUTAS, ...Circuitos.TODOS, GranPremio.ENTRADA, GranPremio.FANTASIA, GranPremio.PRO, ...Reglas.JUEGOS], aviso, letrero, dificultad: () => guardado.dificultad, nuevoAuto, quitarAuto, pintarAuto, carrera: () => carrera, soltar: () => soltarTodo(), menuCarreras: abrirMenu, ciudad: () => Ciudad.id, volando: () => !!vuelo || Policia.preso(), empezar: (r, m, ciudad) => { Policia.soltar(); finVuelo(); GranPremio.cerrar(); if (!r.circuito) cambiarCiudad(ciudad); ver('viajes', false); Retos.salir(); empezarCarrera(r, m); }, orden: ordenRed,
  pose: () => { const o = carro || jugador, s = carrera ? carrera.s : 0; return carro ? { x: o.x, y: o.y, z: o.z, a: o.a % 6.28319, vx: o.vx, vz: o.vz, s, ro: o.rolido || 0, vo: o.voltea || 0 } : { x: o.x, y: o.y, z: o.z, a: o.a % 6.28319, s }; },
  info: () => ({ ciudad: Ciudad.id, niv: Niveles.nivel(), aur: Niveles.aura(), obras: Isla.obras(), due: Isla.donde() || Casas.donde(), cum: Diario.miCumple() ? 1 : 0, look: guardado.look, mascota: guardado.mascota, sen: (jugador.sentado && !jugador.sentado.buceo) || Lugares.montado() ? 1 : Disco.miPaso(), mr: Mimos.puesto(guardado.mascota), pas: pasajero ? pasajero.id : 0, carro: carro ? carro.tipo : null, dn: carro ? Carroceria.nivel(carro.dano) : 0, asp: carro ? Prestados.aspecto(carro) : {}, ra: Radio.mia(), est: Prestados.lista() }),
  prepararSala: () => { Policia.soltar(); soltarTodo(); if (carrera) salirCarrera(); Olimpo.cerrar(); Trabajos.parar(true); Paneles.cerrar('sala', 'gp'); ver('hud', true); botones(); },
  serAnfitrion: () => { carrera.multi.anfitrion = true; carrera.rivales.forEach(v => { v.modo = 'rival'; v.red = null; v.piso = true; }); },
  desconectado: () => { ver('sala', false); if (carrera && carrera.multi) { carrera.multi.solo = carrera.multi.anfitrion = true; carrera.rivales.forEach(v => { v.modo = 'rival'; v.red = null; v.piso = true; }); if (carrera.fase === 'fin' && !carrera.hecho) { carrera.hecho = true; terminar(); } } }
});

// ---------- Tienda ----------
Tienda.preparar({
  guardado, guardar, usar: t => usarCarro(t), pagar: n => ganar(-n), dano: t => guardado.danos[t] || 0, gastado: t => (guardado.escudos || {})[t] || 0, arreglar: t => { guardado.danos[t] = 0; (guardado.escudos = guardado.escudos || {})[t] = 0; autos.filter(v => v.propio && v.tipo === t).forEach(reparado); guardar(); }, vestir: () => vestir(), mascota: () => ponerMascota(),
  mejorado: t => autos.forEach(v => { if (v.propio && v.tipo === t) { v.t = Tienda.datos(t); if (!v.t.escudo) v.gastado = 0; const asp = Tienda.aspecto(t); if (v.g.userData.sano) Carroceria.sanar(v.g); liberar(v.g); v.asp = asp; v.color = asp.color; v.g = crearCarro(t, asp.color, asp); if (v === carro && v.g.userData.dos) sentar(v.g, t, Ropa.crear(guardado.look)); escena.add(v.g); pintarAuto(v, 0); } }),
  retos: () => Retos.abrir(), cerrar: () => { ver('hud', true); botones(); cam.salta = true; }
});

// ---------- Arranque ----------
function parquear() {
  const X = nodo(3), Z = nodo(4), sitios = [
    ['monstruo', 0x9b5de5, X + 25, Z - 6.6, Math.PI / 2], ['policia', 0, X + 35, Z - 7.3, Math.PI / 2], ['carreras', 0xee4266, X + 45, Z - 7.3, Math.PI / 2],
    ['bici', 0xee4266, X + 13, Z - 7.4, Math.PI / 2], ['cross', 0x2fbf71, X + 19, Z - 7.4, Math.PI / 2], ['bus', 0xffc21a, X - 7.3, Z - 17, 0], ['camioneta', 0x2fbf71, X - 7.3, Z - 30, 0], ['taxi', 0, X - 7.3, Z - 42, 0], ['carreras', 0x3a86ff, nodo(5) - 7.3, nodo(2) + 30, 0], ['monstruo', 0xff8c42, nodo(2) + 24, nodo(3) + 7, Math.PI / 2],
    ['sedan', 0xff70a6, nodo(4) + 30, nodo(6) + 7.3, Math.PI / 2], ['policia', 0, nodo(1) - 7.3, nodo(4) + 35, 0], ['carreras', 0xffd23f, nodo(2) + 40, nodo(1) + 7.3, Math.PI / 2], ['camioneta', 0x00bbc9, nodo(5) + 30, nodo(3) + 7.3, Math.PI / 2]
  ];
  if (Math.random() < .6) sitios.push([uno(SUPER), uno(COLORES_SUPER), X - 7.3, Z - 53, 0]); // a veces hay uno parqueado cerca del inicio
  for (const s of sitios) if (!autos.some(o => Math.hypot(o.x - s[2], o.z - s[3]) < 6)) nuevoAuto(...s);
}
function vestir() { if (carro && carro.g.userData.dos) { quitarPiloto(carro); sentar(carro.g, carro.tipo, Ropa.crear(guardado.look)); } const ve = jugador.g.visible; liberar(jugador.g); jugador.g = Ropa.crear(guardado.look); jugador.g.visible = ve; jugador.g.position.set(jugador.x, jugador.y, jugador.z); jugador.g.rotation.y = jugador.a; escena.add(jugador.g); }
jugador = { g: Ropa.crear(guardado.look), x: nodo(3) + 15, z: nodo(4) - 12, y: .2, vy: 0, a: Math.PI / 2, piso: true };
// Lo que los demás módulos pueden usar del juego
const MUNDO = {
  get carro() { return carro; }, get vehiculo() { return vehiculo(); }, get jugador() { return jugador; }, get carrera() { return carrera; }, get tiempo() { return tiempo; }, get jugando() { return jugando; },
  escena, camara, cam, ctl, vestir: () => vestir(), mascota: () => ponerMascota(), volando: () => !!vuelo, autos, gente, guardado, FIESTA, DIRS, Particulas, difAng, estallido, aviso, ganar, guardar, borrar, nuevoAuto, quitarAuto, fisicaAuto, chocarCirculo, valida, puntoCarril, bajar, subir, rescate, botones, menuAbierto, soltar: () => soltarTodo(), sacudir: k => { trauma = Math.min(1, trauma + k * (poco ? .3 : 1)); }
};
// Los módulos, en orden. Uno nuevo se agrega aquí y en ningún otro lado: recibe MUNDO en su función preparar()
const MODULOS = {
  Policia, Parque, Empujables, Tropiezos, Formula, Gestos, Lugares, Acrobacias, Fantasia, Energia, Ranking, MegaPista, Radio, Prestados, Familia, FamiliaMas, Rescate, Trabajos, Niveles,
  Mapas, Isla, Navidad, Valle, Misterio, Dojo, Patio, Pruebas, Ruedas, Aviones, Cielo, Casas, Decora, Pesca, Garaje, Disco, Mimos, Olimpo, Duelo, Atleta, Cine, Mision, Historia, RobotsVista, Diario, Editor, Recuerdos, Buceo, Concurso, Zoom, Eventos, Papas, Creador, Amistad, Colorear, Fosiles, Autodromo, Exhibicion, Chofer, Academia, Vestier, Barrio, Edificios
};
GranPremio.preparar({ render, guardado, guardar, soltar: () => soltarTodo(), volver: abrirMenu, correr: r => empezarCarrera(r) });
Motor.conectar(MODULOS, MUNDO);
Motor.en('ciudad', () => podarCuerpos(escena));
// Lo que hay que hacer al cerrar un panel desde afuera, además de esconderlo
Object.entries({ tienda: () => ver('hud', true), pesca: Pesca.cerrar, mimos: Mimos.cerrar, reto: () => Retos.salir(), gp: () => GranPremio.cerrar(), tarea: () => Trabajos.parar(true), faena: () => { Trabajos.parar(true); Faena.cerrar(); } }).forEach(([id, f]) => Paneles.alCerrar(id, f));
Retos.preparar({ verCarro: t => { soltarTodo(); $('hud').classList.add('oculto'); Tienda.abrir('carros', false, t); }, vestir: () => vestir(), mascota: () => ponerMascota(), escena, guardado, guardar, ganar, aviso, borrar, soltar: () => soltarTodo(), carrera: () => carrera || vuelo, pos: () => { const o = carro || jugador; return [o.x, o.z, !!carro]; }, fiesta: (x, y, z) => estallido(x, y, z, FIESTA, 26) });
escena.add(jugador.g); ponerMascota(); llenarRefugios(); parquear();
for (let i = 0; i < CARROS_CALLE; i++) crearTrafico();
for (let i = 0; i < 40; i++) crearVecino();
paso(.016); cam.salta = true;

let antes = performance.now();
Config.preparar({ calidad: Calidad.poner, aviso, jugando: () => jugando });
function cuadro(t) {
  requestAnimationFrame(cuadro);
  const real = Math.min(.25, (t - antes) / 1000), dt = Math.min(.05, real); antes = t;
  if (congelado > 0) congelado -= dt; else if (!Policia.mundoQuieto() && (!menuAbierto() || (carrera && carrera.multi))) paso(dt); // con amigos la carrera no se detiene
  Motor.pasoSiempre(dt);
  const v = Motor.dibujar(dt, real); if (v && !v.aparte) Calidad.cuidar(real);
}
requestAnimationFrame(cuadro);

// Para probar desde la consola
window.JUEGO = { guardado, nuevoAuto, policia: Policia.estado, infraccion: Policia.infraccion, chispas, paso, autos, gente, ctl, RUTAS, gp: abrirGranPremio, cam, empezarCarrera, volar, cambiarCiudad, get vuelo() { return vuelo; }, escena, subir, bajar, puerta, rescate, render, get jugador() { return jugador; }, get carro() { return carro; }, get carrera() { return carrera; }, get pasajero() { return pasajero; } };
