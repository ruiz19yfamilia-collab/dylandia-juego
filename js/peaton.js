'use strict';
// Subir y bajar, ir de pasajero y andar a pie.
// ---------- Subir y bajar ----------
function subir(v, callado) {
  jugador.sentado = null; jugador.para = false; Lugares.paracaidas(jugador.g, false);
  if (pasajero) { pasajero = null; }
  if (v.modo === 'trafico' || v.modo === 'golpeado') {
    aviso('¡Te lo presto, amigo! 😄'); crearTrafico();
    const libres = autos.filter(o => o.modo === 'libre'); if (libres.length > 22) quitarAuto(libres.sort((a, b) => Math.hypot(b.x - v.x, b.z - v.z) - Math.hypot(a.x - v.x, a.z - v.z))[0]);
  } else if (!callado) aviso(v.t.nombre);
  if (v.g.userData.dos) { liberar(v.g.userData.piloto); sentar(v.g, v.tipo, Ropa.crear(guardado.look)); }
  v.modo = 'jugador'; v.usado = true; v.vx = v.vz = 0; v.giroV = 0; v.piso = true; carro = v; jugador.g.visible = false; cam.lib = 0; bajando = false;
  if (!callado) Sonido.puerta(); botones();
}
function bajar() {
  const v = carro, [fx, fz] = ade(v), R = v.t.radio + 1;
  let sitio = null;
  for (const [a, b] of [[R, 0], [-R, 0], [0, -4], [0, 4]]) { const x = v.x + fz * a + fx * b, z = v.z - fx * a + fz * b; if (!chocarCirculo(null, x, z, .45, v.y) && Ciudad.suelo(x, z) - v.y < .85) { sitio = [x, z]; break; } }
  if (!sitio) sitio = [v.x, v.z];
  [jugador.x, jugador.z] = sitio; jugador.y = Math.max(v.y, Ciudad.suelo(...sitio)); jugador.vy = 0; jugador.a = v.a; jugador.g.visible = true;
  quitarPiloto(v); v.modo = 'libre'; carro = null; Prestados.alBajar(v); bajando = false; Sonido.puerta(); botones();
}
const quitarPiloto = v => { const u = v.g.userData; if (u.copiloto) { liberar(u.copiloto); u.copiloto = null; u.idCopiloto = 0; } if (u.piloto) { liberar(u.piloto); u.piloto = null; } };

// ---------- Pasajeros: ir en el carro de un amigo ----------
let pasajero = null; // el amigo que maneja
const llevados = id => [...Red.otros.values()].filter(o => o.pas === id).length;
function amigoCerca() {
  if (carro || pasajero || carrera) return null; let m = null, d = 6.5;
  for (const o of Red.otros.values()) if (o.auto && o.red && o.ciudad === Ciudad.id && llevados(o.id) < puestos(o.auto.tipo) - 1) { const q = Math.hypot(o.x - jugador.x, o.z - jugador.z); if (q < d) { d = q; m = o; } } return m;
}
function subirConAmigo(o) { pasajero = o; Policia.limpiar(); jugador.g.visible = false; cam.lib = 0; Sonido.puerta(); aviso(`💺 Vas con ${o.nombre}. ¡Disfruta el paseo!`); juntos = 0; botones(); }
function bajarDeAmigo(texto) { const o = pasajero; pasajero = null; const v = o && o.auto; if (v) { const [fx, fz] = ade(v), R = v.t.radio + 1.2; jugador.x = v.x + fz * R; jugador.z = v.z - fx * R; const c = chocarCirculo(null, jugador.x, jugador.z, .45, v.y); if (c) { jugador.x = v.x - fz * R; jugador.z = v.z + fx * R; } } jugador.y = Ciudad.suelo(jugador.x, jugador.z); jugador.vy = 0; jugador.g.visible = true; Sonido.puerta(); if (texto) aviso(texto); botones(); }
let juntos = 0;
// En las motos el amigo se ve sentado atrás
function pintarCopiloto(v, conductor) {
  if (!v || !v.g.userData.dos) return; const u = v.g.userData, yo = Red.yo(), o = conductor && [...Red.otros.values()].find(q => q.pas === conductor), id = o ? o.id : pasajero && pasajero.auto === v ? yo : 0;
  if ((u.idCopiloto || 0) === id) return; u.idCopiloto = id; if (u.copiloto) { liberar(u.copiloto); u.copiloto = null; }
  if (id) u.copiloto = sentar(v.g, v.tipo, Ropa.crear(o ? o.look : guardado.look), 1);
}
function pasoPasajero(dt) {
  if (pasajero) { const o = pasajero; if (!Red.otros.has(o.id) || !o.auto || o.ciudad !== Ciudad.id) return bajarDeAmigo('Fin del paseo'); jugador.x = o.auto.x; jugador.y = o.auto.y; jugador.z = o.auto.z; jugador.a = o.auto.a; }
  if (Red.yo()) { pintarCopiloto(carro, Red.yo()); for (const o of Red.otros.values()) pintarCopiloto(o.auto, o.id); }
  // Pasear juntos da monedas a los dos
  if ((pasajero && Math.hypot(pasajero.vx, pasajero.vz) > 4) || (carro && Red.yo() && llevados(Red.yo()) && Math.hypot(carro.vx, carro.vz) > 4)) { juntos += dt; if (juntos > 20) { juntos = 0; ganar(ECONOMIA.paseo); Sonido.moneda(); aviso(`🤝 ¡Paseo entre amigos! +${ECONOMIA.paseo} 🪙`); } }
}
function autoCerca() {
  let m = null, d = 5; for (const v of autos) { if (v.modo === 'rival' || v.modo === 'patrulla' || (v.modo === 'remoto' && !(v.est && v.g.visible)) || v.chicle) continue; const q = Math.hypot(v.x - jugador.x, v.z - jugador.z); if (q < d) { d = q; m = v; } } return m;
}
function puerta() {
  if (carrera) { salirCarrera(); aviso('Saliste de la carrera'); return; }
  if (pasajero) return bajarDeAmigo();
  if (carro) { if (Math.hypot(carro.vx, carro.vz) > 5 || carro.piso === false) bajando = true; else bajar(); }
  else { const v = autoCerca(); if (v && v.est) Prestados.pedir(v); else if (v) subir(v); }
}
function rescate() {
  if (Buceo.activo) return Buceo.salir();
  const o = carro || jugador;
  if (carrera && carrera.fase === 'corre') { const p = carrera.r.en(carrera.s); o.x = p.x; o.z = p.z; o.a = Math.atan2(p.dx, p.dz); }
  else if (MegaPista.aqui()) { MegaPista.volverInicio(); return Sonido.aro(); }
  else if (Mapas.aqui()) { Mapas.volver(); return Sonido.aro(); }
  else if (Editor.paseando()) { Editor.alInicio(); return Sonido.aro(); }
  else if (!carrera && Barrio.esta(o.x, o.z)) Barrio.rescate(o);
  else if (!carrera) {
    // A la calle más cercana, en el carril derecho
    const cx = lim(Math.round((o.x + MITAD) / PASO), 0, NODOS - 1), cz = lim(Math.round((o.z + MITAD) / PASO), 0, NODOS - 1);
    if (Math.abs(o.x - nodo(cx)) < Math.abs(o.z - nodo(cz))) { o.x = nodo(cx) - CARRIL; o.z = lim(o.z, -MITAD, MITAD); o.a = 0; } else { o.z = nodo(cz) + CARRIL; o.x = lim(o.x, -MITAD, MITAD); o.a = Math.PI / 2; }
  } else return;
  o.y = Ciudad.suelo(o.x, o.z); o.vx = o.vz = o.vy = 0; o.piso = true; cam.giro = o.a; cam.lib = 0; cam.salta = true; Sonido.aro();
}

// ---------- A pie ----------
const J_PATINA = () => ['patineta', 'tabla'].includes(guardado.look.juguete); // en patineta no mueve las piernas
function pasoAPie(dt) {
  const j = jugador; let mx = ctl.x, my = ctl.y; enderezar(j.g);
  if (Lugares.montado() || j.sentado) j.tum = null; if (Lugares.montado()) { animarPersona(j.g, 0, dt, false); return; }
  if (j.sentado && j.sentado.via) return Aldea.deslizar(j, dt); // en el tobogán o en la telesilla
  if (j.sentado && j.sentado.vuelo) return Valle.volar(j, dt); // en el lomo del dragón
  if (j.sentado && j.sentado.buceo) return Buceo.nadar(j, dt); // en el fondo del mar
  if (j.sentado) { if (Math.hypot(mx, my) > .4 || ctl.salto > 0) { ctl.salto = 0; Lugares.levantarse(); } else { j.g.position.set(j.x, j.y, j.z); j.g.rotation.y = j.a; animarPersona(j.g, 0, dt, false); Lugares.pose(j.g); return; } }
  const tor = Pruebas.ritmo(), poder = tor ? { vel: 1, salto: 1 } : Lugares.a_pie(); const mando = Tropiezos.mando(j), m = Math.min(1, Math.hypot(mx, my)) * mando; let v = 0; const tHielo = Pruebas.hielo(), patina = tHielo || Aldea.hielo(j);
  if (m > .15) {
    const a = cam.giro + Math.atan2(-mx, my); // palanca arriba = alejarse de la cámara
    j.a += difAng(a, j.a) * suave(14, dt); v = (tor || Energia.velocidad(poder.vel)) * m * Misterio.andar();
    const px = j.x, pz = j.z; if (!patina) { j.x += Math.sin(a) * v * dt; j.z += Math.cos(a) * v * dt; }
    if (Ciudad.suelo(j.x, j.z) - j.y > .85) { j.x = px; j.z = pz; }
    if (cam.lib <= 0) { const d = difAng(j.a, cam.giro); if (Math.abs(d) < 2.5) cam.giro += d * suave(Zoom.dentro > .5 ? 2.2 : 1.3, dt); }
  }
  Tropiezos.mover(j, dt);
  // Sobre el hielo se patina: más rápido y cuesta frenar
  if (patina) { const k = suave(tHielo ? m > .15 ? 4 : 2.6 : m > .15 ? 2 : .6, dt), V = m > .15 ? v * (tHielo ? 1.1 : 1.75) : 0; j.hx = mezcla(j.hx || 0, Math.sin(j.a) * V, k); j.hz = mezcla(j.hz || 0, Math.cos(j.a) * V, k); j.x += j.hx * dt; j.z += j.hz * dt; v *= tHielo ? .7 : .35; if (ctl.salto > 0 && j.piso && !tHielo) Gestos.usar('gira'); } else j.hx = j.hz = 0;
  ctl.salto -= dt; j.gracia = j.piso ? .1 : (j.gracia || 0) - dt; const antesAire = !j.piso, bajaba = j.vy; // gracia: se alcanza a saltar un instante después de dejar el borde
  if (ctl.salto > 0 && (j.piso || (j.gracia > 0 && j.vy <= 0))) { j.gracia = 0; if (!tor) Humo.polvo(j.x, j.y, j.z, 4, 1.4, 0xe2dccf, .45); j.vy = (tor ? 8.2 : 8.6) * poder.salto * Misterio.brinco() * (tor ? 1 : Atleta.brinco()); j.y += .06; j.piso = false; ctl.salto = 0; Sonido.salto(); }
  const h = Ciudad.suelo(j.x, j.z);
  if (j.piso && j.y - h < .4) { j.y = h; j.vy = 0; } else {
    j.vy -= (tor || j.vy > 0 || j.para ? 21 : 26) * Misterio.peso() * Pruebas.peso() * dt; if (!j.para && j.vy < -7 && j.y - h > (Ciudad.tema.paracaidas || 6)) { j.para = true; Sonido.gesto('cara'); aviso('🪂 ¡A volar!'); }
    if (j.para) j.vy = Math.max(j.vy, -4.5); else if (poder.flota) j.vy = Math.max(j.vy, -3.2);
    j.y += j.vy * dt; j.piso = false; if (j.y <= h) { j.y = h; j.vy = 0; j.piso = true; j.para = false; { const rb = Lugares.rebota(j.x, j.z); if (rb) { j.vy = rb === true ? 14 : rb; j.y += .06; j.piso = false; Sonido.salto(); } } }
  }
  if (antesAire && j.piso && bajaba < -6 && !tor) { Humo.polvo(j.x, j.y, j.z, 7, 2.2, 0xe2dccf, .55); Tropiezos.aterriza(j, bajaba); if (bajaba < -11) trauma = Math.min(1, trauma + .2); }
  Lugares.paracaidas(j.g, !!j.para);
  const c = chocarCirculo(j, j.x, j.z, .45, j.y); if (c) { j.x += c[0] * c[2]; j.z += c[1] * c[2]; }
  for (const o of autos) {
    if (Math.abs(o.x - j.x) > 4 || Math.abs(o.z - j.z) > 4 || j.y > o.y + 1.8) continue;
    const [fx, fz] = ade(o), u = lim((j.x - o.x) * fx + (j.z - o.z) * fz, -o.t.largo, o.t.largo), dx = j.x - o.x - fx * u, dz = j.z - o.z - fz * u, d = Math.hypot(dx, dz) || .01, R = o.t.radio + .4;
    if (d < R) { j.x += dx / d * (R - d); j.z += dz / d * (R - d); }
  }
  const nada = Mapas.nadando(j); j.g.position.set(j.x, j.y - (nada ? 1.05 + Math.sin(tiempo * 2.4) * .06 : 0), j.z); j.g.rotation.y = j.a; Tropiezos.inercia(j.g, nada ? 0 : v, dt); animarPersona(j.g, J_PATINA() && !nada ? 0 : v, dt, !j.piso && j.y - h > .3); if (!nada) { Parque.pose(j, j.g); Tropiezos.ver(j, j.g, dt); } if (nada) Mapas.bracear(j.g, v); Pruebas.pose(j.g);
}
