'use strict';
// Vecinos que caminan por las aceras.
// ---------- Gente ----------
function crearVecino() {
  const g = crearPersona({ camisa: uno(COLORES), pantalon: uno([0x35507a, 0x3b4157, 0x7a4a32, 0x5b7f5a]), piel: uno([0xffd9b8, 0xe8b48a, 0xb97a50, 0x7c4c30]), pelo: uno([0x2e221e, 0x6b3f22, 0xe3b04b, 0xc4552d, 0x9b9b9b]), largo: Math.random() < .5 });
  const s = al(.85, 1.05); g.scale.setScalar(s); escena.add(g);
  const pet = Math.random() < .35 ? { g: crearMascota(uno(['canelo', 'pecas', 'michi', 'sombra', 'copo', 'canelo', 'pecas', 'rosita', 'zorri'])), x: 0, y: .2, z: 0, a: 0 } : null; if (pet) escena.add(pet.g);
  gente.push({ pet, g, ci: Math.floor(Math.random() * (NODOS - 1)), cj: Math.floor(Math.random() * (NODOS - 1)), s: al(0, 193), sent: uno([1, -1]), v: al(1.5, 2.6), ox: 0, oz: 0, y: .2, vy: 0, x: 0, z: 0, a: 0, pausa: 0 });
}
// Si uno los empuja, se apartan y se ríen. Si les llega un balón, lo devuelven
let vecinoPide = 0;
function empujarVecino(p, dt) {
  if (carro || !p.g.visible) return; const dx = p.x - jugador.x, dz = p.z - jugador.z, d = Math.hypot(dx, dz) || .01;
  if (d < .95 && Math.abs(jugador.y - p.y) < 1.2) { p.ox += dx / d * (.95 - d); p.oz += dz / d * (.95 - d); if (!p.tum && Math.hypot(ctl.x, ctl.y) > .7 && tiempo > (p.ts || 0)) { p.ts = tiempo + 5; p.ox += dx / d * .5; p.oz += dz / d * .5; Tropiezos.recibir(p, 'tambalea'); Sonido.boing(.4); if (tiempo > vecinoPide) { vecinoPide = tiempo + 12; aviso(uno(['¡Uy, con permiso! 😄', '¡Epa, vecino! 👋', '¡Huy, casi me caigo! 😂'])); } } }
  if (d < 30) for (const b of Empujables.lista) { if (b.duerme || b.en || b.clase !== 'balon' || tiempo - (b.mio ?? -99) > 12 || tiempo < (p.pat || 0)) continue; const h = Math.hypot(b.x - p.x, b.z - p.z); if (h > 1.3 || b.y > p.y + 1.9 || Math.hypot(b.vx, b.vz) < 1) continue; p.pat = tiempo + 1.2; p.pausa = 1; const k = Math.min(11, 4 + d * .55); b.vx = -dx / d * k; b.vz = -dz / d * k; b.vy = 4.5; Parque.movi(b, true); Sonido.salto(); if (tiempo > vecinoPide) { vecinoPide = tiempo + 12; aviso('⚽ ¡Ahí te va!'); } }
}
function pasoVecino(p, dt) {
  const L = 24.2, lado = L * 2;
  const cerca = !carro && Math.hypot(jugador.x - p.x, jugador.z - p.z) < 2.6;
  if (cerca && p.pausa <= 0 && !p.saludo) { p.pausa = 1.6; p.saludo = 6; }
  empujarVecino(p, dt); p.saludo = Math.max(0, (p.saludo || 0) - dt); p.pausa -= dt;
  const v = p.pausa > 0 ? 0 : p.v;
  p.s = (p.s + v * p.sent * dt + lado * 4) % (lado * 4);
  const n = Math.floor(p.s / lado), u = p.s % lado - L;
  const [bx, bz, a] = [[u, -L, Math.PI / 2], [L, u, 0], [-u, L, -Math.PI / 2], [-L, -u, Math.PI]][n];
  const cx = nodo(p.ci) + 35, cz = nodo(p.cj) + 35;
  for (const c of autos) {
    const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz) || .1, vel = Math.hypot(c.vx, c.vz);
    if (c.modo === 'trafico' || d > 9) continue;
    if (vel > 5 && d < 3 + vel * .2 && p.y <= .21) { p.vy = 5; if (c === carro && vel > 9 && d < 5) Policia.infraccion('gente', '¡Asustaste a la gente!', .5); else if (c === carro) aviso(uno(['¡Uy, cuidado!', '¡Epa!', '¡Casi, casi!'])); }
    const R = vel > 5 ? 4.2 : 2.7; if (d < R) { p.ox += dx / d * (R - d) * suave(18, dt); p.oz += dz / d * (R - d) * suave(18, dt); }
  }
  p.ox *= Math.exp(-.9 * dt); p.oz *= Math.exp(-.9 * dt);
  p.vy -= 18 * dt; p.y = Math.max(.2, p.y + p.vy * dt); if (p.y === .2) p.vy = 0;
  p.x = cx + bx + p.ox; p.z = cz + bz + p.oz;
  const meta = p.pausa > 0 ? Math.atan2(jugador.x - p.x, jugador.z - p.z) : a + (p.sent < 0 ? Math.PI : 0);
  p.a += difAng(meta, p.a) * suave(8, dt);
  p.g.position.set(p.x, p.y, p.z); p.g.rotation.y = p.a; const alto = p.g.scale.z;
  p.g.visible = Math.hypot(p.x - camara.position.x, p.z - camara.position.z) < 130;
  if (p.pet) { p.pet.g.visible = p.g.visible; if (p.g.visible) seguirMascota(p.pet, p.x, 0, p.z, p.a, dt, 1.3); }
  if (p.g.visible) { Tropiezos.inercia(p.g, v, dt); animarPersona(p.g, v, dt, p.y > .4); if (p.pausa > 0) { p.g.userData.bd.rotation.x = -2.7; p.g.userData.bd.rotation.z = Math.sin(tiempo * 12) * .4; } else p.g.userData.bi.rotation.z = p.g.userData.bd.rotation.z = 0; if (p.tum) Tropiezos.ver(p, p.g, dt); p.g.scale.setScalar(alto); }
}
