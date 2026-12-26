'use strict';
// Botones, controles, menú y todo lo que se ve encima del juego.
// ---------- Pantalla y controles ----------
let tAviso; function aviso(t) { const a = $('aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ver'), 1900); }
let rutaCerca = null;
// SUBIR sale junto a un carro; BAJAR, cuando vas despacio. En carrera se sale desde el menú.
const verPuerta = () => { if (!carro && !pasajero) { const v = autoCerca(), t = v && v.est && !Prestados.puedo(v) ? '🔒<small>CERRADO</small>' : (v && v.t.barco ? '⛵' : v && v.t.avion ? '🛩️' : '🚗') + '<small>SUBIR</small>', p = $('b-puerta'); if (p.dataset.t !== t) { p.dataset.t = t; p.innerHTML = t; } } else $('b-puerta').dataset.t = ''; $('b-puerta').classList.toggle('urge', !!(carro && carro.chicle)); ver('b-puerta', !carrera && !Parque.lleva() && (carro ? bajando || Math.hypot(carro.vx, carro.vz) < 6 : !!pasajero || !!autoCerca())); };
function abrirMenuPrincipal() { soltarTodo(); Niveles.botonMenu(); Diario.botonMenu(); const mega = MegaPista.aqui(), mia = Editor.paseando(); ver('menu-casa', !carrera && !mega && !mia); ver('b-abandonar', !!carrera || mega || mia); $('b-abandonar').textContent = mia ? '✖️ Salir de la pista' : mega ? '✖️ Salir de la Megapista' : '✖️ Salir de la carrera'; $('b-rescate').textContent = carrera ? '🛟 Volver a la pista' : mega || mia || Mapas.aqui() ? '🛟 Volver al inicio' : '🛟 Volver a la calle'; Retos.pintarMeta(); ver('menu', true); }
function botones() {
  const c = !!carro; ver('b-gas', c); ver('b-freno', c); ver('b-nitro', c && !!carro.t.nitro && !carro.alado); ver('velocidad', c); ver('b-bocina', c); $('b-saltar').classList.toggle('rodando', c); ver('b-saltar', (!c || Mapas.ruedas() || !!carro.t.avion || Cielo.aqui()) && !pasajero && !(jugador.sentado && (jugador.sentado.vuelo || jugador.sentado.buceo)) && !Lugares.montado()); ver('b-llaves', !carrera && !Casas.aqui() && !Mapas.aPie() && !(c && (carro.t.avion || carro.alado)) && (Ciudad.libre() || MegaPista.aqui())); $('b-llaves').textContent = Mapas.agua() ? '⛵ Mis barcos' : Mapas.ruedas() ? '🛹 Mis ruedas' : '🔑 Mis carros'; Mimos.boton(); ver('b-noria', Lugares.montado()); ver('b-mapa', !carrera); ver('zona-palanca', !pasajero); ver('info-carrera', !!carrera); $('hud').classList.toggle('en-carrera', !!carrera); $('hud').classList.toggle('en-coche', c); $('hud').classList.toggle('con-salto', c && !$('b-saltar').classList.contains('oculto'));
  const p = $('b-puerta'); p.innerHTML = c || pasajero ? '🚶<small>BAJAR</small>' : '🚗<small>SUBIR</small>'; p.dataset.t = ''; verPuerta();
  if (carrera || c) { ver('b-reparar', false); if (carrera) { ver('b-correr', false); ver('b-adoptar', false); ver('b-viajar', false); ver('b-ayudar', false); ver('b-pista', false); } }
}
function pasoHud() {
  verPuerta();
  const o = carro || jugador; const isla = !!Ciudad.circuito; rutaCerca = carrera || isla ? null : RUTAS.find(r => Math.hypot(r.p[0][0] - o.x, r.p[0][1] - o.z) < 7) || null; ver('b-correr', !!rutaCerca); ver('b-viajar', !carrera && Ciudad.libre() && !(Ciudad.circuito || {}).sinAvion && !vuelo && Math.hypot(Ciudad.aeropuerto.x - o.x, Ciudad.aeropuerto.z - o.z) < 7); ver('b-adoptar', !carrera && !rutaCerca && Ciudad.refugios.some(q => Math.hypot(q.x - o.x, q.z - o.z) < 8));
  if (carro && carro.t.nitro) { const k = carro.carga ?? 1; $('b-nitro').style.setProperty('--carga', k); $('b-nitro').classList.toggle('listo', k >= 1); }
  const roto = porReparar(); ver('b-reparar', !!roto); if (roto) { const p = Tienda.reparo(roto.tipo, roto.dano); $('n-reparar').textContent = `ARREGLAR\n${p} 🪙`; $('b-reparar').classList.toggle('falta', p > guardado.monedas); ver('b-adoptar', false); ver('b-viajar', false); ver('b-correr', false); }
  { const l = roto ? null : Lugares.cerca(), s = l ? null : Lugares.sillaCerca(); ver('b-entrar', !!l); if (l) { $('b-entrar').firstChild.textContent = l.ico; $('n-entrar').textContent = l.boton ? l.boton : l.tipo === 'noria' ? 'SUBIR 5 🪙' : l.tipo === 'ascensor' ? l.nombre.split(' ')[0].toUpperCase() : 'ENTRAR'; ver('b-correr', false); } ver('b-sentar', !!s && !jugador.sentado); ver('b-jugar-j', Lugares.conJuego()); }
  const am = amigoCerca(); ver('b-pasajero', !!am); if (am) $('n-pasajero').textContent = 'IR CON ' + am.nombre.toUpperCase(); ver('b-gestos', true);
  { const n = carro && Red.yo() ? llevados(Red.yo()) : 0; const alt = Cielo.altura2(), t = alt || (n ? ` · 💺 ${n + 1}/${puestos(carro.tipo)}` : ''), q = $('n-llevas'); escribe('n-llevas', t); q.classList.toggle('alto', !!alt); }
  ver('b-pista', !!(Retos.tesoro || Retos.mision) && !carrera && !isla); ver('b-ayudar', !carrera && !isla && !roto && $('b-viajar').classList.contains('oculto') && $('b-adoptar').classList.contains('oculto') && $('b-correr').classList.contains('oculto') && !am && $('b-entrar').classList.contains('oculto') && !!Retos.cerca());
  if (carro) {
    const d = carro.dano || 0, u = $('n-salud'); const hayGas = Gasolina.tablero(); ver('vida', d > .03 || !!carro.t.escudo); ver('salud', d > .03 || !!carro.t.escudo || hayGas); { const T = carro.t.escudo || 0, q = $('n-escudo'); ver('escudo', !!T); if (T) { q.style.width = Math.max(0, 1 - (carro.gastado || 0) / T) * 100 + '%'; $('escudo').children[0].style.width = 24 + T * 20 + 'px'; if (carro.propio && Math.abs((carro.gastado || 0) - ((guardado.escudos || {})[carro.tipo] || 0)) > .02) { (guardado.escudos = guardado.escudos || {})[carro.tipo] = Math.round(carro.gastado * 100) / 100; guardar(); } } } u.style.width = Math.max(6, 100 - d * 100) + '%'; u.className = d > .7 ? 'mal' : d > .35 ? 'medio' : '';
    if (carro.propio && Math.abs(d - (guardado.danos[carro.tipo] || 0)) > .02) { guardado.danos[carro.tipo] = Math.round(d * 100) / 100; guardar(); }
  }
  Chofer.tablero();
  $('velocidad').classList.toggle('viento', !!carro && carro.viento > .06);
  if (carro) escribe('n-vel', Math.round(Math.hypot(carro.vx, carro.vz) * (carro.t.kmh || 3.6)));
  if (carrera) { $('puesto').textContent = carrera.clasi ? '⏱️' : (carrera.puesto || 6) + 'º/' + (carrera.n || 8); $('vuelta').textContent = carrera.clasi ? (carrera.s < 0 ? 'Toma impulso' : 'Clasificación') : carrera.r.vueltas > 1 ? `Vuelta ${lim(Math.floor(carrera.s / carrera.r.L) + 1, 1, carrera.r.vueltas)}/${carrera.r.vueltas}` : ''; $('tiempo').textContent = reloj(carrera.tiempo); }
  const e = Policia.estrellas(), q = $('estrellas'); ver('estrellas', e > 0 && !carrera); if (e) { q.innerHTML = '<b>' + '★'.repeat(e) + '</b>' + '★'.repeat(5 - e); q.classList.toggle('huye', !Policia.estado.visto); }
  Mimos.boton(); pintarMapa(); pasoDestino();
}

$('b-reparar').onclick = reparar;
const palanca = $('palanca'), perilla = $('perilla'), zona = $('zona-palanca'); let dedo = null, cx = 0, cy = 0;
const moverPalanca = e => { let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy), R = 52; if (d > R) { dx *= R / d; dy *= R / d; } perilla.style.transform = `translate(${dx}px,${dy}px)`; ctl.px = dx / R; ctl.py = -dy / R; };
zona.addEventListener('pointerdown', e => {
  if (dedo !== null) return; e.preventDefault(); dedo = e.pointerId; zona.setPointerCapture(dedo);
  const z = zona.getBoundingClientRect(), x = lim(e.clientX - z.left, 66, z.width - 10), y = lim(e.clientY - z.top, 40, z.height - 66);
  palanca.style.left = x - 62 + 'px'; palanca.style.bottom = z.height - y - 62 + 'px'; cx = z.left + x; cy = z.top + y; moverPalanca(e);
});
zona.addEventListener('pointermove', e => { if (e.pointerId === dedo) moverPalanca(e); });
const soltarPalanca = e => { if (e && e.pointerId !== dedo) return; dedo = null; ctl.px = ctl.py = 0; perilla.style.transform = ''; palanca.style.left = palanca.style.bottom = ''; };
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => zona.addEventListener(n, soltarPalanca));
// Botones que se mantienen apretados
function mantener(id, baja, sube) {
  const b = $(id), fin = () => { b.classList.remove('puls'); sube && sube(); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('puls'); baja(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, fin));
}
const nitro = () => { const v = carro; if (v && v.t.nitro && (v.carga ?? 1) >= 1) { v.carga = 0; v.nitroT = 1.6 + v.t.nitro * .4; trauma = Math.min(1, trauma + .3); Sonido.pito('cohete'); } };
mantener('b-nitro', nitro);
const pitar = () => { if (carro) { const b = carro.asp && carro.asp.bocina; if (b) Sonido.bocina(b); else Sonido.pito(carro.tipo); if (carro.tipo === 'policia') carro.sirena = 2.2; } };
mantener('b-gas', () => ctl.gas = true, () => ctl.gas = false);
mantener('b-freno', () => ctl.freno = true, () => ctl.freno = false);
mantener('b-saltar', () => ctl.salto = .12); mantener('b-puerta', puerta); mantener('b-coger', () => Parque.aprieta(), () => Parque.suelta()); mantener('b-bocina', pitar);
$('b-pasajero').onclick = () => { const o = amigoCerca(); if (o) subirConAmigo(o); };
$('b-correr').onclick = () => rutaCerca && elegir(rutaCerca);
$('b-gp').onclick = () => elegir(GranPremio.ENTRADA); $('b-gpf').onclick = () => elegir(GranPremio.FANTASIA); $('b-pro').onclick = () => elegir(GranPremio.PRO); $('m-solo').onclick = () => { if (GranPremio.es(elegida)) { ver('modo', false); abrirGranPremio(elegida); } else empezarCarrera(elegida); }; $('m-amigos').onclick = () => { ver('modo', false); Red.crear(elegida); }; $('m-cerrar').onclick = () => ver('modo', false);
$('b-adoptar').onclick = () => { soltarTodo(); $('hud').classList.add('oculto'); Tienda.abrir('mascotas', true); };
$('b-carreras').onclick = abrirMenu; $('b-plano').onclick = () => $('mapa').click(); $('b-cerrar').onclick = () => ver('menu-carreras', false);
$('b-rescate').onclick = rescate; $('b-abandonar').onclick = () => MegaPista.aqui() ? MegaPista.salir() : Editor.paseando() ? Editor.salir() : puerta(); $('b-menu').onclick = abrirMenuPrincipal;
$('menu').addEventListener('click', e => { const b = e.target.closest('button'); if (b || e.target.id === 'menu') ver('menu', false); }); // cada opción cierra el menú
$('b-otra').onclick = () => { const { r, multi } = carrera; if (multi && !multi.solo && Red.hayAmigos()) { ver('resultado', false); const m = multi.modo; salirCarrera(); Red.crear(r.pro ? GranPremio.PRO : r.fantasia ? GranPremio.FANTASIA : r.circuito ? GranPremio.ENTRADA : r, m); } else { Formula.nueva(); empezarCarrera(r); } };
$('b-seguir').onclick = () => { ver('resultado', false); salirCarrera(); Retos.entregar(); };
// Arrastrar la pantalla para mirar
let mira = null, mx0 = 0; const lz = $('lienzo');
lz.addEventListener('pointerdown', e => { lz.setPointerCapture(e.pointerId); if (Zoom.baja(e)) { mira = null; return; } mira = e.pointerId; mx0 = e.clientX; });
lz.addEventListener('pointermove', e => { if (Zoom.mueve(e) || e.pointerId !== mira) return; cam.giro -= (e.clientX - mx0) * .007; mx0 = e.clientX; cam.lib = 1.5; });
['pointerup', 'pointercancel'].forEach(n => lz.addEventListener(n, e => { Zoom.sube(e); if (e.pointerId === mira) mira = null; }));
addEventListener('contextmenu', e => e.preventDefault());
['gesturestart', 'dblclick'].forEach(n => document.addEventListener(n, e => e.preventDefault()));
// El dedo solo mueve la página dentro de algo que de verdad se desplaza (cualquier lista larga, sin tener que marcarla)
const seDesliza = q => { for (; q && q.nodeType === 1 && q !== document.body; q = q.parentElement) if (q.scrollHeight > q.clientHeight + 1 || q.scrollWidth > q.clientWidth + 1) { const s = getComputedStyle(q); if (/auto|scroll/.test(s.overflowX + s.overflowY)) return true; } return false; };
document.addEventListener('touchmove', e => { if (e.cancelable && !seDesliza(e.target)) e.preventDefault(); }, { passive: false });

const menuAbierto = Paneles.abierto; // ¿hay algún panel que detiene el mundo? (paneles.js)
addEventListener('keydown', e => {
  if (Tienda.abierta()) return Tienda.tecla(e);
  if (e.code === 'Escape' && !$('menu').classList.contains('oculto')) return ver('menu', false);
  if (!jugando || vuelo || Policia.preso() || menuAbierto()) return;
  if (e.code === 'Escape' || e.code === 'KeyM') return abrirMenuPrincipal();
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  if (e.repeat) return; ctl.teclas[e.code] = true;
  if (e.code === 'Space') ctl.salto = .12; if (e.code === 'KeyE' || e.code === 'Enter') puerta(); if (e.code === 'KeyH') pitar(); if (e.code === 'KeyN' || e.code === 'ShiftLeft') nitro(); if (e.code === 'KeyR') rescate(); if (e.code === 'KeyF') Parque.aprieta();
});
addEventListener('keyup', e => { ctl.teclas[e.code] = false; if (e.code === 'KeyF') Parque.suelta(); });
function soltarTodo() { Sonido.motor(false, 0, 0); Sonido.sirena(0); ctl.teclas = {}; ctl.gas = ctl.freno = false; soltarPalanca(); }
addEventListener('blur', soltarTodo);
document.addEventListener('visibilitychange', () => { Sonido.pausar(document.hidden); soltarTodo(); });

$('nombre').value = guardado.nombre;
$('nombre').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
$('b-jugar').onclick = () => entrar(false); $('b-multi').onclick = () => entrar(true);
function entrar(multi) {
  if (Cuenta.falta()) return;
  guardado.nombre = $('nombre').value.trim().slice(0, 12) || guardado.nombre || 'Jugador ' + Math.floor(al(10, 99)); $('nombre').blur(); guardar(); Red.empezar(guardado.nombre, multi); Ranking.alDia();
  Sonido.iniciar(); jugando = true; ver('inicio', false); ver('hud', true); pintarBolsa(); botones();
  cam.giro = jugador.a;
  Config.empezar();
  const hoy = new Date().toLocaleDateString('sv');
  if (guardado.dia !== hoy) { guardado.dia = hoy; ganar(ECONOMIA.regaloDiario); Sonido.compra(); aviso(`🎁 Regalo de hoy: +${ECONOMIA.regaloDiario} 🪙`); } else aviso('¡Súbete a un carro! 🚗');
}
