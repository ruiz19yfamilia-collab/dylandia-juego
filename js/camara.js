'use strict';
// La cámara que sigue al jugador.
// ---------- Cámara ----------
const vehiculo = () => carro || (pasajero && pasajero.auto) || null; // donde voy, maneje quien maneje
function pasoCamara(dt) {
  const carro = vehiculo(), o = carro || jugador, vel = carro ? Math.hypot(carro.vx, carro.vz) : 0, grande = carro ? { monstruo: 1.6, bus: 1.4, bomberos: 1.2, van: .6, ambulancia: .7, doble: 3, galeon: 4.5, yate: 4.5, submarino: 1.5, pesquero: 2, velero: 2.5, aeroplano: 2, biplano: 2, hidroavion: 2.6, jet: 2.4, papel: 1.6 }[carro.tipo] || (carro.t.pro ? -.7 : 0) + (DOS_RUEDAS.includes(carro.tipo) ? -.9 : 0) + (carro.alado ? 2.2 : 0) : 0;
  cam.lib -= dt;
  const riel = carro && carro.piso === false && carro.salto && carro.salto.lado || 0; // en un rizo se mira de lado, para que la cinta no tape el carro
  if (carro && cam.lib <= 0) cam.giro += difAng(carro.a - (riel ? 1.2 : 0), cam.giro) * suave(Zoom.dentro > .5 ? 14 : vel > 2 ? 4.2 : 2, dt);
  const aire = carro && carro.salto && carro.piso === false ? 1 : 0; // volando en una carrera de fantasía: más lejos, para ver las piruetas
  const T = carro ? 1 : Misterio.tam(), G1 = T - 1; // gigante o pequeñito en la Isla Misterio
  const lomo = jugador.sentado && jugador.sentado.vuelo ? 1 : 0, quiere = aire * 4 + riel + lomo * 9 + (carro ? 9 + vel * .06 + grande : 6.4 + G1 * 4.5) * (camara.aspect < 1 ? 1.15 : 1), alto = (carro ? 4 + grande : 3.1 + G1 * (G1 > 0 ? 2.4 : 1.2)) + aire * 1.2 + lomo * 3;
  const zf = Zoom.paso(dt, o, carro, !!(aire || riel)), z1 = Math.max(.2, zf), alza = 1.6 + (alto - 1.6) * Zoom.lejos(z1) * (cam.eleva || 1); // zoom.js: 0 es primera persona y 1 lo normal
  cam.dist = mezcla(cam.dist, quiere, suave(5, dt)); const D = cam.dist * z1;
  const m = riel && carro.salto.mira, e = cam.riel = mezcla(cam.riel || 0, m ? .85 : 0, suave(6, dt)); if (m) cam.mira = m; const M = cam.mira || [0, 0, 0], ox = mezcla(o.x, M[0], e), oy = mezcla(o.y + (carro ? 1.6 : 1.7 * T), M[1], e), oz = mezcla(o.z, M[2], e), sx = -Math.sin(cam.giro), sz = -Math.cos(cam.giro);
  // Hasta dónde se puede alejar sin meterse en un edificio, subiendo hasta «al» metros
  const libre = al => { for (let t = 1; t <= D + .6; t += Math.max(.4, D / 34)) { const x = ox + sx * t, z = oz + sz * t, y = oy + (al - 1.6) * t / D; if (Rejilla.cerca(x, z).edificios.some(e => y < e.alto && x > e.x0 - .7 && x < e.x1 + .7 && z > e.z0 - .7 && z < e.z1 + .7)) return Math.max(1.6 * Math.min(1, z1), t - .7); } return D; };
  let d = libre(alza), eleva = 1; if (z1 > 1.3) { const b0 = 1.6 + (alto - 1.6) * Zoom.lejos(z1); for (const q of [1, 1.6, 2.4]) { eleva = q; if (libre(1.6 + (b0 - 1.6) * q) === D) break; } } cam.eleva = mezcla(cam.eleva || 1, eleva, suave(2.5, dt)); // de lejos, primero sube por encima del edificio
  const k = cam.salta ? 1 : suave(16, dt), sube = (D - d) * .32 * Math.min(1, z1), salta = cam.salta; cam.salta = false;
  cam.x = mezcla(cam.x, ox + sx * d, k); cam.z = mezcla(cam.z, oz + sz * d, k); cam.y = mezcla(cam.y, oy - 1.6 + alza + sube, salta ? 1 : suave(8, dt));
  trauma = Math.max(0, trauma - dt * 1.8); const s = trauma * trauma * .7;
  camara.position.set(cam.x + al(-s, s), cam.y + al(-s, s), cam.z + al(-s, s));
  camara.lookAt(ox - sx * 4, oy + (carro ? 0 : .1), oz - sz * 4); if (Zoom.dentro) Zoom.mirar(dt, o, carro, T); Zoom.cerca(Zoom.dentro > .5 && !carro ? .15 : .4);
  const fov = mezcla((camara.aspect < 1 ? 74 : 58) + (carro ? vel * .3 : 0), (camara.aspect < 1 ? 84 : 70) + (carro ? vel * .2 : 0), Zoom.dentro); if (Math.abs(fov - camara.fov) > .1) { camara.fov = mezcla(camara.fov, fov, suave(4, dt)); camara.updateProjectionMatrix(); }
  { const s = 18 / Math.max(1, zf); seguirSol(ox - sx * s, oz - sz * s); } // de lejos, las sombras se centran en uno
}
