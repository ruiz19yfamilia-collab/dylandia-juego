'use strict';
// Viajes en avión y cambio de ciudad.
// ---------- Viajes en avión ----------
let vuelo = null;
function cambiarCiudad(id, otraVez = false) { // otraVez: volver a construir el mismo mapa (visitas en Mi Isla)
  if (carrera) salirCarrera(); const M = Mapas.de(id); if (!M && (!Object.prototype.hasOwnProperty.call(CIUDADES, id) || CIUDADES[id].oculta)) id = 'dilania'; if (id === Ciudad.id && !otraVez) return;
  if (id === Casas.ID && !Casas.lista()) { id = 'dilania'; if (id === Ciudad.id) return; }
  Policia.limpiar(); carro = null; pasajero = null; [...autos].forEach(v => { if (!v.quien) quitarAuto(v); });
  montarCiudad(id); guardado.ciudad = Ciudad.id === Casas.ID || Edificios.aqui() ? 'dilania' : Ciudad.id; guardar(); Motor.avisar('ciudad', id);
  const A = Ciudad.aeropuerto; Object.assign(jugador, { x: A.x, z: A.z, y: Ciudad.suelo(A.x, A.z), vy: 0, a: -Math.PI / 2 }); jugador.g.visible = !vuelo; if (mascota) { mascota.x = A.x + 1; mascota.z = A.z - 1; }
  RUTAS.forEach(q => q.marca.visible = !M); if (M) { Lugares.ciudadNueva(); apagarCalle(); Mapas.llegar(); cam.giro = jugador.a; cam.lib = 0; cam.salta = true; return botones(); }
  if (!Tienda.deSerie(guardado.actual)) autoPropio(guardado.actual, nodo(+AEROPUERTO[0]) + 7.3, A.z, 0); // tu carro viaja contigo
  parquear(); for (let i = 0; i < CARROS_CALLE; i++) crearTrafico(); cam.giro = jugador.a; cam.lib = 0; cam.salta = true; Retos.ciudadNueva(); Lugares.ciudadNueva(); botones();
}
function abrirViajes() {
  soltarTodo(); $('l-viajes').replaceChildren(...[['dilania', CIUDADES.dilania], ...Object.entries(Mapas.LISTA).filter(q => !q[1].oculta)].map(([id, T]) => {
    const b = document.createElement('button'), aqui = id === Ciudad.id, falta = T.pasaje - guardado.monedas; b.className = 'destino' + (aqui ? ' aqui' : falta > 0 ? ' falta' : '');
    b.innerHTML = `<em>${T.ico}</em><b>${T.nombre}</b><small>${T.que}</small><span>${aqui ? '📍 Estás aquí' : !T.pasaje ? '¡Gratis!' : falta > 0 ? `${T.pasaje} 🪙 · te faltan ${falta}` : T.pasaje + ' 🪙'}</span>`;
    b.onclick = () => { if (aqui) return; if (falta > 0) { Sonido.no(); return; } ver('viajes', false); if (T.pasaje) ganar(-T.pasaje); volar(id); }; return b;
  })); ver('viajes', true);
}
function volar(id) {
  if (pasajero) bajarDeAmigo(); jugador.sentado = null;
  if (carro) { carro.vx = carro.vz = 0; bajar(); } Policia.limpiar(); soltarTodo(); Sonido.compra(); Sonido.avion(4);
  vuelo = { id, t: 0, fase: 0 }; jugador.g.visible = false; ver('hud', false); $('v-texto').textContent = `Volando a ${(Mapas.de(id) || CIUDADES[id]).nombre}…`; $('v-ico').textContent = (Mapas.de(id) || CIUDADES[id]).ico;
}
function finVuelo() {
  if (!vuelo) return; vuelo = null; $('vuelo').classList.remove('ver'); jugador.g.visible = !carro; ver('hud', true); cam.salta = true; const P = Ciudad.avion, B = Ciudad.aeropuerto.avion; P.position.set(B.x, B.y, B.z); P.rotation.set(0, Math.PI / 2, 0); botones();
}
function pasoVuelo(dt) {
  const V = vuelo; V.t += dt; let P = Ciudad.avion, B = Ciudad.aeropuerto.avion, dx = 0, h = 0, giro = Math.PI / 2, cabeceo = 0;
  if (V.fase === 0) { const t = V.t, u = Math.max(0, t - 1.6); dx = 6.5 * t * t; h = u * u * 7; cabeceo = -Math.min(.4, u * .35); if (t > 3.3) $('vuelo').classList.add('ver'); if (t > 4.1) { V.fase = 1; V.t = 0; } }
  else if (V.fase === 1) { h = 60; if (V.t > .3 && !V.hecho) { V.hecho = true; cambiarCiudad(V.id); return; } if (V.t > 1.9) { V.fase = 2; V.t = 0; $('vuelo').classList.remove('ver'); Sonido.avion(3); } }
  else if (V.fase === 2) { const u = Math.max(0, 1 - V.t / 3.4); dx = 120 * u * u; h = 34 * u * u * u; giro = -Math.PI / 2; cabeceo = -.12 * Math.min(1, u * 3); if (V.t > 3.4) { V.fase = 3; V.t = 0; Sonido.puerta(); } }
  else { giro = -Math.PI / 2 + Math.PI * Math.min(1, V.t / .9); if (V.t > 1) { finVuelo(); aviso(`${Ciudad.tema.ico} ¡Bienvenido a ${Ciudad.tema.nombre}!`); Sonido.fanfarria(); return; } }
  P.position.set(B.x + dx, B.y + h, B.z); P.rotation.set(cabeceo, giro, 0);
  camara.position.set(B.x - 15 + dx * .72, 6 + h * .55, B.z - 15); camara.lookAt(P.position); sol.target.position.set(B.x + Math.min(dx, 40), 0, B.z); sol.position.copy(sol.target.position).addScaledVector(SOL, 110);
}
// De noche los carros alumbran la calle
const faros = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: G.brillo(), color: 0xfff0c0, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), 60); faros.frustumCulled = false; escena.add(faros);
const oFaro = new THREE.Object3D();
function pasoFaros() {
  faros.visible = !!Ciudad.tema.noche; if (!faros.visible) return; let n = 0;
  for (const v of autos) { if (n >= 60 || v.modo === 'libre' || !v.g.visible) continue; const [fx, fz] = ade(v); oFaro.position.set(v.x + fx * 7.5, v.y + .27, v.z + fz * 7.5); oFaro.rotation.y = v.a; oFaro.scale.set(6.5, 1, 13); oFaro.updateMatrix(); faros.setMatrixAt(n++, oFaro.matrix); }
  faros.count = n; faros.instanceMatrix.needsUpdate = true;
}
$('b-viajar').onclick = abrirViajes; $('v-cerrar').onclick = () => ver('viajes', false);
