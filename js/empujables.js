'use strict';
// 📦 Cosas que se empujan: conos, cajas, balones, llantas y canecas. Ruedan, rebotan y se tumban. Cada teléfono las mueve; por la red solo viaja lo que se coge, se lanza o se patea (parque.js).
// Una cosa nueva es una fila en CLASES y su sitio en armar(). r: radio · p: peso (1 = un carro) · bota: cuánto rebota · roza: qué tan rápido se frena · rueda: gira como una bola
const Empujables = (() => {
  const A = Math.PI / 2, CLASES = {
    cono: { r: .42, p: .02, bota: .35, roza: 2.6, n: 40, f: () => [{ g: new THREE.ConeGeometry(.3, .86, 14), p: [0, .06, 0], c: 0xff7a1a }, { g: new THREE.CylinderGeometry(.13, .2, .2, 14), p: [0, .12, 0], c: 0xffffff }, caja(.72, .09, .72, 0, -.37, 0, 0x2b2e3a, null, .03)] },
    caja: { r: .55, p: .05, bota: .2, roza: 3.4, n: 22, f: () => [caja(1.02, 1.02, 1.02, 0, 0, 0, 0xc98d4f, null, .06), ...[-.36, .36].flatMap(y => [caja(1.08, .16, 1.08, 0, y, 0, 0x9a6238, null, .03)]), caja(.3, .3, 1.07, 0, 0, 0, 0xffd23f, null, .02)] },
    balon: { r: .5, p: .015, bota: .72, roza: .45, n: 10, rueda: true, f: () => [{ g: new THREE.SphereGeometry(.5, 18, 12), p: [0, 0, 0], c: 0xffffff }, ...[[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].map(([x, y, z], i) => ({ g: new THREE.SphereGeometry(.2, 10, 8), p: [x * .335, y * .335, z * .335], c: [0xee4266, 0x3a86ff, 0xffd23f][i >> 1] }))] },
    llanta: { r: .5, p: .04, bota: .5, roza: 1.1, n: 14, f: () => [{ g: new THREE.TorusGeometry(.36, .17, 10, 20).rotateX(A), p: [0, -.2, 0], c: 0x2b2e3a }, { g: new THREE.TorusGeometry(.36, .06, 6, 20).rotateX(A), p: [0, -.02, 0], c: 0xffffff }] },
    caneca: { r: .52, p: .06, bota: .3, roza: 1.8, n: 10, f: () => [{ g: new THREE.CylinderGeometry(.42, .36, .95, 16), p: [0, -.04, 0], c: 0x2fbf71 }, { g: new THREE.CylinderGeometry(.47, .47, .12, 16), p: [0, .47, 0], c: 0x1f8a52 }] }
  };
  const BALONES = ['m_agua', 'm_arena', 'm_colchon']; // mapas del aeropuerto con balones en la llegada
  let J = null, l = [], mallas = {}, rnd = Math.random, sono = 0, pisa = 0; const o = new THREE.Object3D(), eje = new THREE.Vector3(), giro = new THREE.Quaternion(), recto = new THREE.Quaternion(), arriba = new THREE.Vector3(0, 1, 0), cara = new THREE.Vector3();
  function preparar(j) { J = j; Motor.en('ciudad', armar); armar(); }
  function pon(clase, x, z, sube = 0, alto = .6) {
    const C = CLASES[clase], i = l.filter(q => q.clase === clase).length; if (i >= C.n) return; const y = Ciudad.suelo(x, z); if (y > alto || y < -.4 || chocarCirculo(null, x, z, C.r + .2, y)) return;
    l.push({ clase, C, i, x, y: y + C.r * (clase === 'cono' ? .98 : clase === 'llanta' ? .74 : .95) + sube, z, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, q: new THREE.Quaternion().setFromAxisAngle(arriba, rnd() * 6.283), duerme: true, casa: [x, z], fuera: 0 });
    const n = l[l.length - 1]; n.casa.push(n.y); n.yBase = n.y - y - sube; n.q0 = n.q.clone();
  }
  // Solo en las ciudades con calles. En los circuitos no, para que los tiempos sigan siendo justos
  function armar() {
    for (const m of Object.values(mallas)) liberar(m); mallas = {}; l = []; if (!J) return; let s = 77; rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    if (Ciudad.circuito) { if (BALONES.includes(Ciudad.id) && Ciudad.circuito.aero) { const [x, z] = Ciudad.circuito.aero; for (const [a, b] of [[-26, -30], [-9, -32], [-17, -40]]) pon('balon', x + a, z + b, 0, 9); } }
    else {
    for (const k of (CIUDADES[Ciudad.id] || {}).parques || []) {
      const [i, j] = k.split(',').map(Number), cx = (nodo(i) + nodo(i + 1)) / 2, cz = (nodo(j) + nodo(j + 1)) / 2, h = (a, b) => [cx + a, cz + b];
      pon('balon', ...h(17, 17)); pon('balon', ...h(-15, 18));
      // pirámide de cajas: tres abajo, dos encima y una arriba
      const [bx, bz] = h(18, -17); for (let f = 0; f < 3; f++) for (let n = 0; n < 3 - f; n++) pon('caja', bx + (n - (2 - f) / 2) * 1.12, bz, f * 1.04);
      for (let n = 0; n < 3; n++) pon('llanta', ...h(-19, -16), n * .38);
      for (let n = 0; n < 3; n++) pon('cono', ...h(5.4, -21.6 + n * 1.2)); // al final de la lona enjabonada: ¡bolos!
    }
    for (let n = 0; n < 9; n++) { const i = 1 + n * 3 % 6, j = 1 + n * 5 % 6, sx = n % 2 ? 1 : -1; for (let q = 0; q < 3; q++) pon('cono', nodo(i) + sx * (10.4 + q * .1), nodo(j) + 16 + q * 2); pon('caneca', nodo(i) - sx * 10.6, nodo(j) - 17); }
    }
    for (const [k, C] of Object.entries(CLASES)) { const n = l.filter(q => q.clase === k).length; if (!n) continue; const m = mallas[k] = new THREE.InstancedMesh(juntar(C.f()), matMate, n); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; J.escena.add(m); }
    l.forEach(dibujar); Object.values(mallas).forEach(m => { m.instanceMatrix.needsUpdate = true; });
  }
  function dibujar(b) { o.position.set(b.x, b.y, b.z); o.quaternion.copy(b.q); o.scale.setScalar(1); o.updateMatrix(); mallas[b.clase].setMatrixAt(b.i, o.matrix); }
  // Al despertar una también despiertan las que están pegadas: así se cae toda la pila
  function despertar(b) { if (!b.duerme) return; b.duerme = false; b.calma = 0; for (const c of l) if (c.duerme && Math.abs(c.x - b.x) < 1.3 && Math.abs(c.z - b.z) < 1.3 && Math.abs(c.y - b.y) < 1.5) despertar(c); }
  function golpear(b, nx, nz, v, sube) { despertar(b); b.vx += nx * v; b.vz += nz * v; b.vy += sube; b.wx += nz * v * .8 + (Math.random() - .5) * v * .5; b.wz -= nx * v * .8 + (Math.random() - .5) * v * .5; b.wy += (Math.random() - .5) * v * .6; }
  function suena(b, f) { if (tiempo - sono < .07 || f < 1.2) return; const d = Math.hypot(b.x - jugador.x, b.z - jugador.z); if (d > 40) return; sono = tiempo; Sonido.choque(Math.min(.16, f / 90), .6 * (1 - d / 40)); }
  function tocan(b) {
    for (const v of autos) {
      const dx = b.x - v.x, dz = b.z - v.z; if (Math.abs(dx) > 5 || Math.abs(dz) > 5 || b.y > v.y + 2.6 || b.y < v.y - 1) continue;
      const [fx, fz] = ade(v), u = lim(dx * fx + dz * fz, -v.t.largo, v.t.largo), ex = dx - fx * u, ez = dz - fz * u, d = Math.hypot(ex, ez) || .01, R = v.t.radio + b.C.r; if (d >= R) continue;
      const nx = ex / d, nz = ez / d, vn = (v.vx - b.vx) * nx + (v.vz - b.vz) * nz; if (!b.duerme || vn > .4) { b.x += nx * (R - d); b.z += nz * (R - d); } if (vn <= .4) continue;
      golpear(b, nx, nz, vn * (1.25 - b.C.p * 2), Math.min(7, vn * .28)); suena(b, vn); if (v === carro) { if (vn > 2) Parque.movi(b); const k = carrera ? 0 : b.C.p * .5; /* en carrera no frenan: los tiempos son justos */ v.vx -= nx * vn * k; v.vz -= nz * vn * k; if (vn > 8) { v.bam = Math.min(1, (v.bam || 0) + .12); trauma = Math.min(1, trauma + .08); Humo.polvo(b.x, b.y, b.z, 4, 2); } }
    }
    if (!carro && jugador.g.visible && !(b.libre > tiempo)) { const dx = b.x - jugador.x, dz = b.z - jugador.z, d = Math.hypot(dx, dz) || .01, R = .42 + b.C.r; if (d < R && b.y < jugador.y + 1.9 && b.y > jugador.y - .6) { const v = ctl.x || ctl.y ? 3.4 + (b.C.rueda ? 4.5 : 0) : .6, nx = dx / d, nz = dz / d, vn = v - (b.vx * nx + b.vz * nz); b.x += nx * (R - d) * .6; b.z += nz * (R - d) * .6; if (vn > 0) { golpear(b, nx, nz, vn, b.C.rueda ? 2.2 : .5); suena(b, vn); Parque.movi(b); if (!b.C.rueda && !jugador.tum && tiempo > pisa && Energia.velocidad(1) * Math.hypot(ctl.x, ctl.y) > 7) { pisa = tiempo + 7; Tropiezos.dar('tropieza'); } } } }
  }
  function mover(b, dt) {
    const C = b.C, ay = b.y, az = b.z; b.vy -= 20 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const h = Ciudad.suelo(b.x, b.z);
    const c = chocarCirculo(null, b.x, b.z, C.r, b.y); if (c) { const [nx, nz, p] = c, vn = b.vx * nx + b.vz * nz; b.x += nx * p; b.z += nz * p; if (vn < 0) { b.vx -= nx * vn * (1 + C.bota); b.vz -= nz * vn * (1 + C.bota); suena(b, -vn); } }
    Parque.toca(b, ay, az);
    // unas con otras
    for (const e of l) { if (e === b || e.en) continue; const dx = e.x - b.x, dy = e.y - b.y, dz = e.z - b.z, R = (C.r + e.C.r) * .96; if (Math.abs(dx) > R || Math.abs(dz) > R || Math.abs(dy) > R) continue; const d = Math.hypot(dx, dy, dz) || .01; if (d >= R) continue; const nx = dx / d, ny = dy / d, nz = dz / d, vn = (b.vx - e.vx) * nx + (b.vy - e.vy) * ny + (b.vz - e.vz) * nz, s = (R - d) * .5; b.x -= nx * s; b.y -= ny * s; b.z -= nz * s; if (vn > .6) { despertar(e); const k = vn * .62; e.vx += nx * k; e.vy += ny * k; e.vz += nz * k; b.vx -= nx * k; b.vy -= ny * k; b.vz -= nz * k; } if (!e.duerme) { e.x += nx * s; e.y += ny * s; e.z += nz * s; } }
    // el piso
    cara.set(0, 1, 0).applyQuaternion(b.q); const alto = C.rueda ? C.r : b.clase === 'caja' ? C.r * .95 : b.yBase * Math.abs(cara.y) + C.r * .82 * (1 - Math.abs(cara.y)), piso = h + alto; let v = Math.hypot(b.vx, b.vz);
    if (b.y <= piso + .02) {
      b.y = Math.max(b.y, piso); if (b.vy < 0) { if (b.vy < -2.2) { suena(b, -b.vy * .7); b.vy = !Ciudad.circuito && Lugares.rebota(b.x, b.z) ? 11 : b.vy * -(Ciudad.id === 'm_colchon' ? .9 : C.bota); } else b.vy = 0; } const f = Math.exp(-C.roza * dt); b.vx *= f; b.vz *= f; v *= f;
      if (C.rueda || (Math.abs(cara.y) < .35 && b.clase !== 'caja')) { b.wx = b.vz / C.r; b.wz = -b.vx / C.r; b.wy *= f; } // rueda por el piso
      else { const g = Math.exp(-(v < 1.5 ? 9 : 3) * dt); b.wx *= g; b.wy *= g; b.wz *= g; }
      if (!C.rueda && v < 2) { // se acuesta sobre su cara más cercana
        if (b.clase === 'caja') { let m = -1, e = null; for (const [x, y, z] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { eje.set(x, y, z).applyQuaternion(b.q); if (Math.abs(eje.y) > m) { m = Math.abs(eje.y); e = eje.clone().multiplyScalar(Math.sign(eje.y) || 1); } } recto.setFromUnitVectors(e, arriba); }
        else if (Math.abs(cara.y) > .6) recto.setFromUnitVectors(cara, eje.set(0, Math.sign(cara.y), 0)); else recto.setFromUnitVectors(cara, eje.set(cara.x, 0, cara.z).normalize());
        giro.identity().slerp(recto, suave(7, dt)); b.q.premultiply(giro);
      }
      b.calma = v < .25 && Math.abs(b.vy) < .3 ? (b.calma || 0) + dt : 0; if (b.calma > .7) { b.duerme = true; b.tirada = 0; if (tiempo - (b.mio ?? -99) < 25) { Parque.movi(b, true); b.mio = -99; } b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; }
    }
    const w = Math.hypot(b.wx, b.wy, b.wz); if (w > .01) { giro.setFromAxisAngle(eje.set(b.wx / w, b.wy / w, b.wz / w), Math.min(w, 22) * dt); b.q.premultiply(giro).normalize(); }
  }
  function paso(dt) {
    if (!l.length || dt <= 0) return; const cambio = new Set();
    for (const b of l) {
      if (b.en) { b.duerme = false; b.fuera = .01; if (Parque.enManos(b)) { dibujar(b); cambio.add(b.clase); continue; } }
      const lejos = Math.hypot(b.x - jugador.x, b.z - jugador.z); if (b.duerme && lejos > 110 && !b.fuera) continue; tocan(b); if (!b.duerme) { b.fuera = .01; const p = dt > .03 ? 2 : 1; for (let i = 0; i < p && !b.duerme; i++) mover(b, dt / p); dibujar(b); cambio.add(b.clase); }
      // Lo que quedó regado vuelve solo a su sitio cuando nadie lo mira
      else if (b.fuera) { b.fuera += dt; if (b.fuera > 25 && lejos > 45 && Math.hypot(b.casa[0] - jugador.x, b.casa[1] - jugador.z) > 45) { [b.x, b.z, b.y] = b.casa; b.q.copy(b.q0); b.fuera = 0; dibujar(b); cambio.add(b.clase); } }
    }
    for (const k of cambio) mallas[k].instanceMatrix.needsUpdate = true;
  }
  return { CLASES, preparar, paso, despertar, get lista() { return l; } };
})();
