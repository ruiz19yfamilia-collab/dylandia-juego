'use strict';
// Mascotas del jugador y animales de los refugios.
// ---------- Mascotas y refugios ----------
let mascota = null; const refugiados = [], marcas3 = [];
function ponerMascota() { if (mascota) liberar(mascota.g); mascota = null; if (guardado.mascota) { mascota = { g: crearMascota(guardado.mascota, Mimos.puesto(guardado.mascota)), x: jugador.x - 1, y: jugador.y, z: jugador.z + 1, a: 0 }; escena.add(mascota.g); } }
function pasoAnimales(dt) {
  if (mascota) { mascota.g.visible = !carro && !vuelo && !pasajero; if (carro) { mascota.x = carro.x; mascota.z = carro.z; } else seguirMascota(mascota, jugador.x, jugador.y, jugador.z, jugador.a, dt); } // en el carro viaja adentro
  for (const q of refugiados) {
    q.g.visible = Math.hypot(q.x - camara.position.x, q.z - camara.position.z) < 95; if (!q.g.visible) continue;
    if ((q.t -= dt) <= 0) { q.t = al(1.5, 5); q.v = Math.random() < .6 ? al(.7, 2) : 0; q.X = q.c[0] + al(-5.8, 5.8); q.Z = q.c[1] + al(-5.3, 2); }
    const d = Math.hypot(q.X - q.x, q.Z - q.z), v = d > .3 ? q.v : 0; if (v) { q.a += difAng(Math.atan2(q.X - q.x, q.Z - q.z), q.a) * suave(6, dt); q.x += (q.X - q.x) / d * v * dt; q.z += (q.Z - q.z) / d * v * dt; }
    animarMascota(q.g, v, dt); q.g.position.set(q.x, .23 + q.g.userData.alto, q.z); q.g.rotation.y = q.a;
  }
}
// Con este nombre la conocen los módulos (J.borrar)
const borrar = liberar;
function llenarRefugios() {
  refugiados.forEach(q => borrar(q.g)); refugiados.length = 0; marcas3.forEach(borrar); marcas3.length = 0; if (Ciudad.circuito) return;
  { const a = Ciudad.aeropuerto, c = cartel('✈️', 2.4), m = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 1.6, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0x3a86ff, transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false })); m.position.set(a.x, 1, a.z); c.position.set(a.x, 7.5, a.z); escena.add(m, c); marcas3.push(m, c); }
  Ciudad.refugios.forEach((r, k) => {
    const c = cartel("🐶", 2.4), m = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 1.6, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xff70a6, transparent: true, opacity: .4, side: THREE.DoubleSide, depthWrite: false })); m.position.set(r.x, 1, r.z); c.position.set(r.x, 5, r.z); escena.add(m, c); marcas3.push(m, c);
    ANIMALES.filter(A => A.precio > 0).filter((_, i) => i % 2 === k).sort(() => Math.random() - .5).slice(0, 7).forEach((A, i) => { const cc = r.corrales[i % 2], q = { g: crearMascota(A.id), c: cc, x: cc[0] + al(-4, 4), z: cc[1] + al(-4, 1), a: al(0, 6), t: 0, v: 0, X: 0, Z: 0 }; escena.add(q.g); refugiados.push(q); });
  });
}
Motor.en('ciudad', llenarRefugios);
