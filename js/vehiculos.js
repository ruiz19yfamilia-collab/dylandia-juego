'use strict';
// Crear, quitar, pintar, dañar y reparar vehículos.
function nuevoAuto(tipo, color, x, z, a, modo = 'libre', asp = null) {
  const v = { tipo, color, t: TIPOS[tipo], g: crearCarro(tipo, color, asp), x, z, a, y: Ciudad.suelo(x, z), vx: 0, vz: 0, vy: 0, modo, rueda: 0, dir: 0, incl: 0, cab: 0, sirena: 0, quieto: 0 };
  if (v.g.userData.dos && modo === 'trafico') sentar(v.g, tipo, crearPersona({ camisa: uno(COLORES), pantalon: 0x35507a, piel: uno([0xffd9b8, 0xe8b48a, 0xb97a50, 0x7c4c30]), pelo: 0x2e221e, gorra: 0, extra: Ropa.casco(uno(COLORES)) }));
  v.asp = asp; escena.add(v.g); autos.push(v); pintarAuto(v, 0); return v;
}
// Carro comprado en la tienda, con sus mejoras puestas
function autoPropio(tipo, x, z, a) {
  autos.filter(o => o.propio && o.tipo === tipo).forEach(quitarAuto);
  const asp = Tienda.aspecto(tipo), v = nuevoAuto(tipo, asp.color, x, z, a, 'libre', asp); v.propio = true; v.t = Tienda.datos(tipo); v.dano = guardado.danos[tipo] || 0; v.gastado = Math.min(v.t.escudo, (guardado.escudos || {})[tipo] || 0);
  verDano(v);
  return v;
}
function usarCarro(tipo) {
  const barco = !!TIPOS[tipo].barco; if (barco && !Mapas.agua()) return aviso('⛵ Los barcos esperan en Archipiélago Azul'); if (Mapas.ruedas() && !RUEDITAS.includes(tipo)) { Sonido.no(); return aviso('🛹 Aquí solo ruedan bicis y patinetas'); } guardado[barco ? 'barco' : Mapas.ruedas() ? 'rueda' : 'actual'] = tipo; guardar(); if (Mapas.aPie()) return aviso('🚶 Aquí todos van a pie. Tu carro te espera en la ciudad'); Prestados.reclamar(tipo);
  if (!carro || !carro.propio || carro.tipo !== tipo) {
    const { x, z, a } = barco && !(carro && carro.t.barco) ? Mapas.muelle() : carro || jugador;
    if (carro) { const viejo = carro; carro = null; quitarAuto(viejo); }
    subir(autoPropio(tipo, x, z, a), true); if (Mapas.aqui()) { cam.giro = a; cam.salta = true; Sonido.puerta(); aviso(carro.t.nombre); return botones(); } rescate();
    // Busca un hueco libre en el carril
    const [fx, fz] = ade(carro), bx = carro.x, bz = carro.z;
    for (const d of [0, 7, -7, 14, -14, 21, -21, 28, -28]) { const X = bx + fx * d, Z = bz + fz * d; if (Math.abs(X) < MITAD + 5 && Math.abs(Z) < MITAD + 5 && !autos.some(q => q !== carro && Math.hypot(q.x - X, q.z - Z) < 6)) { carro.x = X; carro.z = Z; break; } }
    Sonido.puerta();
  }
  aviso(carro.t.nombre); botones();
}

// ---------- Daños ----------
// Hunde la lata cerca del golpe; lo demás de la carrocería (piezas sueltas, vidrios) sale del nivel de daño, en carroceria.js
function abollar(v, x, z, f) { const [fx, fz] = ade(v), dx = (x - v.x) / 1.12, dz = (z - v.z) / 1.12; Carroceria.hundir(v.g, dx * fz - dz * fx, dx * fx + dz * fz, f); }
const verDano = v => Carroceria.lucir(v.g, v.quien ? v.quien.dn || 0 : Carroceria.nivel(v.dano));
function reparado(v) { v.dano = 0; v.gastado = 0; v.avisado = 0; Carroceria.sanar(v.g); if (v.propio) { guardado.danos[v.tipo] = 0; (guardado.escudos = guardado.escudos || {})[v.tipo] = 0; guardar(); } }
const averiado = v => (v.dano || 0) >= 1; // dañado del todo: no anda hasta pagar el arreglo
const averia = v => (1 - .5 * lim(((v.dano || 0) - .35) / .65, 0, 1)) * (Gasolina.vacio(v) ? .32 : 1); // dañado o sin gasolina anda más despacio
// En la calle solo se arregla (pagando) el que ya no anda, para no quedar varado. Los demás arreglos son en los talleres
const porReparar = () => { if (carrera) return null; if (carro) return averiado(carro) ? carro : null; const v = autoCerca(); return v && v.usado && averiado(v) ? v : null; };
function reparar() {
  const v = porReparar(); if (!v) return; const p = Tienda.reparo(v.tipo, v.dano), falta = p - guardado.monedas;
  if (falta > 0) { Sonido.no(); aviso(`Te faltan ${falta} 🪙. ¡Busca monedas o ayuda a un vecino ❓!`); return; }
  ganar(-p); reparado(v); v.bam = .6; [0, 160, 320].forEach(t => setTimeout(() => Sonido.llave(), t)); setTimeout(() => Sonido.fanfarria(), 480); estallido(v.x, v.y + 2.5, v.z, [0xffd23f, 0x2fbf71, 0xffffff], 16); aviso(`🔧 ¡Quedó como nuevo! −${p} 🪙`); pasoHud();
}
function quitarAuto(v) { if (v.g.userData.sano) Carroceria.sanar(v.g); liberar(v.g); const i = autos.indexOf(v); if (i >= 0) autos.splice(i, 1); }
const ade = v => [Math.sin(v.a), Math.cos(v.a)];

const ejeTruco = new THREE.Vector3();
// Lo que deja un vehículo al andar (se compra en el taller): [colores, tamaño, vida, peso]
const ESTELAS = { mar: [[0x2f7bff, 0x26c6da, 0xbff2ff], .3, 1.1, 2], selva: [[0x3ddc84, 0x2fbf71, 0xb6f01e], .3, 1.1, 1.5], dulce: [[0xff9ec4, 0x9ff0cf, 0xfff3a0], .3, 1.2, 1], lava: [[0xff2e1f, 0xff7a1a, 0x3a2226], .42, .8, 4], noche: [[0x1a2466, 0x5b3cff, 0xffffff], .28, 1.4, .3], burbujas: [[0xbfeaff, 0xe6d0ff, 0xffffff], .3, 1.3, -1], estrellas: [[0xffd23f, 0xfff3a0, 0xffffff], .24, .9, 2], flores: [[0xff9ec4, 0xffd0e4, 0xff70a6], .26, 1.2, 1.5], hielo: [[0xbff2ff, 0x7fdcff, 0xffffff], .24, 1, 3], fuego: [[0xffd23f, 0xff8c42, 0xee4266], .42, .55, -4], arcoiris: [[0xff4d6d, 0xff9a3d, 0xffd83d, 0x3ddc84, 0x3aa0ff, 0xa66bff], .34, 1.1, 0], oro: [[0xffc21a, 0xffe27a, 0xfff6cf], .3, 1.2, 4], galaxia: [[0x7a3cff, 0x26e0ff, 0xff70d8, 0xffffff], .27, 1.3, .6], saber: [[0xffc21a, 0xfff3a0, 0x8f4fe8, 0xffffff], .28, 1.3, 2], nebulosa: [[0x26e0ff, 0x7a3cff, 0xff70d8, 0x1b1650, 0xffffff], .4, 1.6, .4], aurora: [[0x4dffb0, 0x2fd6ff, 0xb06bff, 0x8dff6a], .4, 1.2, -1.5], confeti: [[0xff4d6d, 0xffd83d, 0x3ddc84, 0x3aa0ff, 0xa66bff, 0xff9a3d], .23, 1.2, 5] }; // galaxia, aurora y confeti se ganan (premios.js)
function dejarEstela(v, dt) {
  const E = ESTELAS[v.asp.estela], s = Math.hypot(v.vx, v.vz); if (!E || s < 6 || Math.hypot(v.x - camara.position.x, v.z - camara.position.z) > 90) return; const [fx, fz] = ade(v), arco = v.asp.estela === 'arcoiris'; v.deja = (v.deja || 0) + dt * (poco ? 10 : arco ? 60 : 34);
  while (v.deja > 1) { v.deja--; const k = v.nEst = ((v.nEst || 0) + 1) % 6, l = arco ? (k - 2.5) * .4 : al(-1, 1); Particulas.lanzar(v.x - fx * 2.5 + fz * l, v.y + (arco ? .7 : al(.3, 1.1)), v.z - fz * 2.5 - fx * l, arco ? 0 : al(-.8, .8), arco ? 0 : al(.2, 1.4), arco ? 0 : al(-.8, .8), arco ? E[0][k] : uno(E[0]), E[1], E[2], E[3]); }
}
function pintarAuto(v, dt) {
  if (dt && v.asp && v.asp.estela) dejarEstela(v, dt);
  const u = v.g.userData, [fx, fz] = ade(v), f = v.vx * fx + v.vz * fz;
  v.g.position.set(v.x, v.y, v.z);
  // Inclinación según el terreno (rampas)
  const d = 1.5, suelto = v.y > Ciudad.suelo(v.x, v.z) + .15;
  const h1 = Ciudad.suelo(v.x + fx * d, v.z + fz * d), h2 = Ciudad.suelo(v.x - fx * d, v.z - fz * d);
  let cab = suelto ? lim(-v.vy * .03, -.3, .3) : Math.abs(h1 - h2) < (Ciudad.relieves.length && !u.barco ? 4 : 1.3) ? -Math.atan2(h1 - h2, 2 * d) : v.cab;
  v.cab = mezcla(v.cab, cab, suave(12, dt));
  if (Ciudad.relieves.length && !u.barco) { const a = suelto ? 0 : Math.atan2(Ciudad.suelo(v.x + fz, v.z - fx) - Ciudad.suelo(v.x - fz, v.z + fx), 2); v.ladeo = mezcla(v.ladeo || 0, Math.abs(a) < 1 ? a : 0, suave(12, dt)); } else v.ladeo = 0; // en las colinas también se inclina de lado
  v.g.rotation.set(v.cab, v.a, v.ladeo, 'YXZ');
  if (v.rolido || v.voltea) { v.g.rotation.set(v.cab + (v.voltea || 0), v.a, v.rolido || 0, 'YXZ'); ejeTruco.set(0, .8, 0).applyEuler(v.g.rotation); v.g.position.set(v.x - ejeTruco.x, v.y + .8 - ejeTruco.y, v.z - ejeTruco.z); } // gira por el centro, no por las llantas
  // Sacudida del golpe, humo si está muy golpeado. Los carros de la calle se arreglan solos; el tuyo no
  v.bam = Math.max(0, (v.bam || 0) - dt * 2.2); if (!v.usado && !v.propio) v.dano = Math.max(0, (v.dano || 0) - dt * .035);
  verDano(v); if (u.sueltas) Carroceria.temblar(v.g, Math.hypot(v.vx, v.vz), tiempo);
  if (u.dos) { const q = lim(f / 9, 0, 1); v.incl = mezcla(v.incl, v.dir * q * (u.abierto ? .05 : u.barco ? .28 : .5), suave(7, dt)); if (u.piloto && u.parado) posePatinar(u.piloto, suelto ? 1 : 0, v.dir * q, tiempo); if (u.piloto && u.pedal) { u.piloto.userData.pi.rotation.x = -1.05 + Math.sin(v.rueda * .6) * .4; u.piloto.userData.pd.rotation.x = -1.05 - Math.sin(v.rueda * .6) * .4; } }
  const sac = v.bam * v.bam * Math.sin(tiempo * 38) * .13; u.cuerpo.rotation.x = sac; u.cuerpo.position.y = Math.abs(sac) * .8 + (u.flota ? .5 + Math.sin(tiempo * 3) * .1 : u.barco ? Math.sin(tiempo * 1.7 + v.x * .2) * .07 : 0);
  if (v.dano > .5 && Math.random() < v.dano * dt * 14 && Math.hypot(v.x - jugador.x, v.z - jugador.z) < 60) Humo.lanzar(v.x + fx * 1.5, v.y + 1.2, v.z + fz * 1.5, al(-.6, .6), al(1.8, 2.9), al(-.6, .6), v.dano > .8 ? 0x4a4f5c : 0xb9bec9, al(.7, 1), al(.9, 1.4), 2.4, .5);
  u.cuerpo.rotation.z = v.incl + sac * .7; if (v.modo === 'jugador') { const s = Manejo.resorte(v, f, dt); u.cuerpo.rotation.x += s.a; u.cuerpo.rotation.z += s.b; u.cuerpo.position.y += s.y; } u.sombra.visible = !suelto;
  v.rueda += f * dt / u.radioRueda;
  for (const r of u.ruedas) { r.w.rotation.x = v.rueda; if (r.del) r.eje.rotation.y = lim(-v.dir * .5 - (v.modo === 'jugador' ? v.desliza || 0 : 0), -.75, .75); }
  if (u.sirena) { const on = v.sirena > 0 ? Math.floor(tiempo * 6) % 2 : -1; u.sirena.forEach((l, i) => l.scale.setScalar(on === i ? 1.7 : 1)); v.sirena -= dt; }
}
