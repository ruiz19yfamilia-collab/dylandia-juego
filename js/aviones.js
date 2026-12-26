'use strict';
// ✈️ Aviones: se vuelan en Isla de los Aviones (cielo.js). Para agregar uno: una línea en AVIONES, su forma en FORMAS y, si tiene hélice, su sitio en HELICE.
// Las formas miran hacia +z y el piso queda en y = 0. Nunca se caen ni se dañan: sin acelerar planean, y el cerro o el agua solo los hacen subir o flotar.
// Palanca: a los lados gira; arriba sube y abajo baja. ACELERA para ir rápido, FRENO para ir despacio y PIRUETA (el botón de saltar) para dar la vuelta.
const AVIONES = {
  aeroplano: [{ nombre: 'Avioneta', max: 34, acel: 10, giro: 1.25, agarre: 5, radio: 1.6, largo: 1.6 }, { asiento: .62 }, 2],
  biplano: [{ nombre: 'Biplano de acrobacias', max: 31, acel: 11, giro: 1.6, agarre: 5, radio: 1.6, largo: 1.5 }, { asiento: .62 }, 2],
  hidroavion: [{ nombre: 'Hidroavión', max: 32, acel: 9, giro: 1.15, agarre: 5, radio: 1.7, largo: 1.7 }, { asiento: 1.12 }, 4],
  jet: [{ nombre: 'Jet veloz', max: 48, acel: 15, giro: 1.2, agarre: 5, radio: 1.5, largo: 1.8 }, { asiento: .5 }, 2],
  papel: [{ nombre: 'Avión de papel', max: 27, acel: 9, giro: 1.8, agarre: 5, radio: 1.4, largo: 1.4 }, { asiento: .62 }, 2]
};
for (const [t, [datos, chasis, cupo]] of Object.entries(AVIONES)) { TIPOS[t] = { ...datos, avion: true }; CHASIS[t] = { r: .3, a: .2, x: 1, z: datos.largo, lado: null, cola: null, arcos: false, puertas: false, sinRuedas: true, fijas: true, dos: true, abierto: true, ...chasis }; PUESTOS[t] = cupo; }
// 🪽 Los carros también vuelan en la isla si llevan un accesorio del taller. Cada uno se siente distinto: rápido, ágil o tranquilo
const ACCESORIOS = {
  motores: { ico: '🚀', nombre: 'Motores cohete', max: 46, acel: 16, giro: 1.15 },
  alas: { ico: '✈️', nombre: 'Alas de avión', max: 37, acel: 12, giro: 1.35 },
  helice: { ico: '🚁', nombre: 'Hélice', max: 29, acel: 12, giro: 1.75 },
  globos: { ico: '🎈', nombre: 'Globos', max: 22, acel: 9, giro: 1.5 },
  magia: { ico: '✨', nombre: 'Vuela solito', max: 39, acel: 13, giro: 1.45 }
};
const VUELAN_SOLOS = ['ovni', 'avioneta', 'cometa', 'dragon', 'unicornio', 'nube', 'trineo', 'abeja', 'cohete', 'galaxia', 'bicidragon', 'patinave']; // no necesitan accesorio
const Aviones = (() => {
  const X = Math.PI / 2, blanco = 0xfffdf6, negro = 0x22252f, vidrio = 0x8fd8ff, esf = (a, b, c, x, y, z, col, r) => ({ g: new THREE.SphereGeometry(1, 18, 12).scale(a, b, c), p: [x, y, z], c: col, r }), cil = (a, b, h, x, y, z, c, r, n = 14) => ({ g: new THREE.CylinderGeometry(a, b, h, n), p: [x, y, z], c, r });
  const par = f => [1, -1].flatMap(f), rueda = (x, z, y = .28, R = .28) => cil(R, R, .2, x, y, z, negro, [0, 0, X]), aleta = (pts, c, x = 0, w = .12) => ({ ...perfil(pts, w, c, 0), p: [x, 0, 0] });
  // Fuselaje: una forma de gota, más gorda adelante
  const casco = (l, R, y, c, punta = .3) => { const g = new THREE.SphereGeometry(1, 20, 16), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i), k = z < 0 ? 1 - (1 - punta) * z * z : 1; P.setXYZ(i, P.getX(i) * R * k, P.getY(i) * R * (z < 0 ? .6 + .4 * k : 1), z * l / 2); } g.computeVertexNormals(); return { g, p: [0, y, 0], c }; };
  Object.assign(FORMAS, {
    aeroplano: ({ color, oscuro }) => [casco(5.6, .72, 1.1, color), casco(5.64, .5, .92, blanco), caja(7.6, .16, 1.3, 0, .86, .35, color, null, .07), ...par(s => [caja(1.2, .18, 1.32, s * 3.25, .86, .35, blanco, null, .07), rueda(s * .95, .55), cil(.06, .06, .5, s * .95, .6, .55, 0x8b93a5)]), caja(2.7, .12, .75, 0, 1.25, -2.35, oscuro, null, .05), aleta([[-2.75, 1.2], [-1.7, 1.3], [-2.4, 2.4], [-2.85, 2.4]], oscuro), caja(1, .5, .07, 0, 1.92, .55, vidrio, [-.5, 0, 0], .03), rueda(0, -2.1, .72, .15), cil(.34, .4, .5, 0, 1.12, 2.6, negro, [X, 0, 0])],
    biplano: ({ color, oscuro }) => [casco(5.2, .7, 1.1, color), caja(6.6, .15, 1.2, 0, .8, .5, 0xffc91f, null, .06), caja(7, .15, 1.2, 0, 3.05, .75, 0xffc91f, null, .06), ...par(s => [...[.1, .95].map(z => cil(.06, .06, 2.2, s * 2.5, 1.9, z, blanco, null, 8)), cil(.05, .05, 1.3, s * .62, 2.4, 1, blanco, null, 8), rueda(s * .9, .8), cil(.06, .06, .5, s * .9, .55, .8, 0x8b93a5), caja(1, .17, 1.22, s * 2.9, 3.05, .75, blanco, null, .06)]), caja(2.5, .12, .7, 0, 1.25, -2.2, 0xffc91f, null, .05), aleta([[-2.6, 1.2], [-1.6, 1.3], [-2.1, 2.3], [-2.7, 2.2]], oscuro), caja(.9, .4, .07, 0, 1.85, .5, vidrio, [-.5, 0, 0], .03), rueda(0, -1.95, .72, .15), cil(.52, .46, .5, 0, 1.12, 2.35, negro, [X, 0, 0])],
    hidroavion: ({ color, oscuro }) => [casco(6, .82, 1.6, color), casco(6.04, .56, 1.4, blanco), caja(8.4, .18, 1.4, 0, 1.4, .4, blanco, null, .07), ...par(s => [caja(1.4, .2, 1.42, s * 3.5, 1.4, .4, color, null, .07), esf(.34, .3, 2.3, s * 1.25, .3, .2, 0xffc91f), ...[-.7, 1].map(z => cil(.06, .06, 1, s * 1.15, .85, z, 0x8b93a5, [0, 0, s * .2], 8))]), caja(3, .13, .8, 0, 1.8, -2.5, oscuro, null, .05), aleta([[-2.95, 1.7], [-1.8, 1.8], [-2.5, 3.1], [-3.05, 3.1]], oscuro), caja(1.1, .5, .07, 0, 2.45, .6, vidrio, [-.5, 0, 0], .03), cil(.4, .46, .5, 0, 1.62, 2.8, negro, [X, 0, 0])],
    jet: ({ color, oscuro }) => [casco(6.6, .66, 1, color, .75), { g: new THREE.ConeGeometry(.42, 1.6, 16), r: [X, 0, 0], p: [0, 1, 3.5], c: blanco }, ...par(s => [{ ...perfil([[1.1, 0], [-1.7, 0], [-1.9, 3.1], [-1.1, 3.1]], .14, blanco, 0), r: [0, 0, -s * X], p: [s * .4, .92, 0] }, cil(.34, .4, 2.2, s * .62, 1, -2, 0xc4ccd9, [X, 0, 0]), cil(.26, .26, .1, s * .62, 1, -3.12, 0xff9a2e, [X, 0, 0]), aleta([[-3.1, 1.2], [-1.9, 1.2], [-2.8, 2.4], [-3.3, 2.4]], oscuro, s * .62), rueda(s * .7, -.6, .24, .24), cil(.05, .05, .4, s * .7, .5, -.6, 0x8b93a5, null, 8)]), caja(.8, .4, .07, 0, 1.7, .55, vidrio, [-.6, 0, 0], .03), rueda(0, 1.9, .22, .22), cil(.05, .05, .5, 0, .5, 1.9, 0x8b93a5, null, 8)],
    papel: ({ color }) => { const p = []; for (const s of [1, -1]) { const g = new THREE.BufferGeometry(), a = [0, 1.05, 3.2], b = [s * 3, 1.35, -2.2], c = [s * .28, 1.1, -2.2], d = [0, .25, -2.2], tri = (...l) => [...l.flat(), ...l.slice().reverse().flat()]; g.setAttribute('position', new THREE.Float32BufferAttribute([...tri(a, b, c), ...tri(a, c, d)], 3)); g.computeVertexNormals(); p.push({ g, c: s > 0 ? blanco : 0xe9eef8 }); } p.push(caja(.5, .06, 1.1, 0, .98, -.5, color, null, .02), ...par(s => [caja(.5, .05, .5, s * 1.7, 1.3, -1.6, color, null, -1)])); return p; }
  });
  const HELICE = { aeroplano: [2.95, 1.12], biplano: [2.7, 1.12], hidroavion: [3.15, 1.62] }, TECHO = 95, LEJOS = 292; let J = null, avisado = 0;
  // La hélice va aparte, porque gira. Se le pone a cualquier avión que aparezca, también al de un amigo
  function helice(v, dt) {
    const h = HELICE[v.tipo], u = v.g.userData; if (!h) return; if (!u.helice) { const m = u.helice = new THREE.Mesh(juntar([caja(.16, 2.3, .06, 0, 0, 0, 0xffc91f, null, .02), caja(2.3, .16, .06, 0, 0, 0, 0xffc91f, null, .02), bola(.2, 0, 0, .06, 0xee4266)]), matMate); m.position.set(0, h[1], h[0]); u.cuerpo.add(m); }
    u.helice.rotation.z += dt * (v === J.carro || v.piso === false || Math.hypot(v.vx, v.vz) > 1 ? 26 : 0);
  }
  const piso = (x, z) => Math.max(0, Ciudad.suelo(x, z)), enAgua = v => piso(v.x, v.z) < .12;
  function fisica(v, dt, gas, dir, freno) {
    const T = v.alado ? { ...v.t, ...ACCESORIOS[v.alado] } : v.t, c = J.ctl, sube = Math.abs(c.y) < .22 ? 0 : Math.sign(c.y) * (Math.abs(c.y) - .22) / .78, px = v.x, pz = v.z; let [fx, fz] = ade(v), s = v.vx * fx + v.vz * fz; const h = piso(v.x, v.z);
    if (v.piso !== false) { // rodando por la pista o flotando en el agua
      const agua = h < .12; if (gas) s += T.acel * (s < 0 ? 2 : 1) * dt; else if (freno) s -= (s > 0 ? 20 : 5) * dt; else s *= Math.exp(-(agua ? .9 : .5) * dt); s = lim(s, -4, T.max); v.a -= dir * 1.5 * lim(s / 7, -1, 1) * (1 - .55 * lim(s / T.max, 0, 1)) * dt; v.y = h; v.vy = 0; v.rolido = mezcla(v.rolido || 0, 0, suave(8, dt)); if (Math.abs(v.rolido) < .01) v.rolido = 0; v.pir = 0;
      if (agua && s > 5 && Math.random() < .7) for (const q of [1, -1]) Particulas.lanzar(v.x - fx * 1.5 - fz * q, .15, v.z - fz * 1.5 + fx * q, -fx * 2 - fz * q * 2, al(1, 2.4), -fz * 2 + fx * q * 2, 0xffffff, al(.2, .45), .6, 6);
      if (s > 15 && (sube > .15 || s > T.max * .88)) { v.piso = false; v.vy = 5; v.y += .3; Sonido.salto(); if (!v.volo) { v.volo = true; J.aviso('🛫 ¡Despegaste! Palanca arriba: sube. Abajo: baja'); } }
    } else {
      s = mezcla(s, gas ? T.max : freno ? 14 : T.max * .62, suave(1.1, dt)); let vy = sube * s * .42, gira = dir; const r = Math.hypot(v.x, v.z);
      if (r > LEJOS) { const d = J.difAng(Math.atan2(-v.x, -v.z), v.a); if (Math.abs(d) > .5) { gira = -Math.sign(d); if (tiempo - avisado > 6) { avisado = tiempo; J.aviso('☁️ Hasta aquí llega el cielo. ¡Media vuelta!'); } } } // el viento lo devuelve solo
      v.a -= gira * T.giro * (1.15 - .3 * lim(s / T.max, 0, 1)) * dt; [fx, fz] = ade(v);
      if (v.y > TECHO) vy = Math.min(vy, (TECHO - v.y) * .6); const d = 10 + s * .55, alto = Math.max(piso(v.x + fx * d, v.z + fz * d), piso(v.x + fx * d * .5, v.z + fz * d * .5)); if (alto > h + 2.2 && v.y < alto + 3.5) vy = Math.max(vy, 13 + (alto - v.y) * .5); // si viene un cerro, sube solo
      v.vy = mezcla(v.vy || 0, vy, suave(3.2, dt)); v.y += v.vy * dt;
      if (v.pir) { v.pir -= dt; v.rolido += v.lado * 6.2832 / .95 * dt; if (v.pir <= 0) { v.pir = 0; v.rolido -= v.lado * 6.2832; J.estallido(v.x, v.y + 1, v.z, J.FIESTA, 14, 5); Cielo.pirueta(); } } else v.rolido = mezcla(v.rolido || 0, gira * .75, suave(4, dt));
      if (c.salto > 0 && !v.pir) { v.pir = .95; v.lado = dir < 0 ? -1 : 1; Sonido.salto(); } c.salto = Math.max(0, c.salto - dt);
      if (gas && Math.random() < .7) for (const q of [1, -1]) Particulas.lanzar(v.x - fx * 2 - fz * q * 3.2, v.y + .9, v.z - fz * 2 + fx * q * 3.2, 0, 0, 0, 0xffffff, .22, .8, 0);
    }
    v.vx = fx * s; v.vz = fz * s; v.x = lim(v.x + v.vx * dt, -326, 326); v.z = lim(v.z + v.vz * dt, -326, 326);
    const n = piso(v.x, v.z); if (v.piso !== false) { if (n - v.y > 1.1) { v.x = px; v.z = pz; v.vx *= .3; v.vz *= .3; } } // contra un barranco se queda quieto
    else if (v.y <= n + .02) {
      const cuesta = Math.abs(piso(v.x + fx * 3, v.z + fz * 3) - piso(v.x - fx * 3, v.z - fz * 3)); if (cuesta > 2.4) { v.y = n + .3; v.vy = 9; } // en una ladera rebota suave y sigue volando
      else { v.y = n; v.piso = true; v.rolido = v.pir ? 0 : v.rolido; v.pir = 0; v.vy = 0; const agua = enAgua(v); Sonido.choque(.08); for (let i = 0; i < 12; i++) Particulas.lanzar(v.x + al(-1.5, 1.5), v.y + .2, v.z + al(-1.5, 1.5), al(-4, 4), al(1, agua ? 5 : 2), al(-4, 4), agua ? 0xffffff : 0xe8e4dc, .4, .6, agua ? 8 : 0); J.aviso(agua ? '🌊 ¡Amarizaste! Aquí también flotas' : '🛬 ¡Buen aterrizaje!'); }
    }
    for (const k of [1, -1]) { const q = chocarCirculo(v, v.x + fx * k * T.largo, v.z + fz * k * T.largo, T.radio, v.y); if (!q) continue; v.x += q[0] * q[2]; v.z += q[1] * q[2]; if (v.piso === false) v.vy = Math.max(v.vy, 7); else { const w = v.vx * q[0] + v.vz * q[1]; if (w < 0) { v.vx -= q[0] * w; v.vz -= q[1] * w; } } } // las paredes solo lo desvían
    v.dir = mezcla(v.dir, dir, suave(12, dt)); v.incl = 0; v.patina = 0; v.caida = 0; if (T.avion) v.dano = 0; return s; // volar no daña el carro, pero tampoco lo arregla
  }
  // ---------- Carros que vuelan ----------
  // Con qué puede volar un carro, o null. Si lleva dos accesorios gana el más veloz
  function con(v) { if (!v || v.t.barco || v.t.avion) return null; const a = (v.propio ? Tienda.aspecto(v.tipo) : v.asp) || {}; return ['motores', 'alas'].includes(a.aleron) ? a.aleron : ['helice', 'globos'].includes(a.techo) && conTecho(v.tipo) ? a.techo : VUELAN_SOLOS.includes(v.tipo) ? 'magia' : null; }
  const ABRE = { // lo que se despliega: a = medio ancho del carro, t = alto del techo
    alas: (a, t) => par(s => [caja(3.7, .16, 1.5, s * (a + 1.6), .95, .1, 0xfffdf6, [0, s * .12, s * .07], .06), caja(.9, .18, 1.52, s * (a + 3.1), 1.06, .28, 0xee4266, [0, s * .12, s * .07], .06), caja(.12, .7, .9, s * (a + 3.5), 1.4, .3, 0x2f7bff, null, .04)]),
    motores: (a, t) => par(s => [caja(1.7, .14, 1.4, s * (a + .5), .85, -.3, 0xee4266, [0, s * .3, 0], .05), cil(.42, .46, 2.3, s * (a + 1.2), .85, -.2, 0xe4e9f2, [X, 0, 0]), { g: new THREE.ConeGeometry(.42, .8, 16), p: [s * (a + 1.2), .85, 1.35], c: 0xee4266, r: [X, 0, 0] }, { g: new THREE.ConeGeometry(.36, 1.3, 12), p: [s * (a + 1.2), .85, -2], c: 0xffa31f, r: [-X, 0, 0] }, { g: new THREE.ConeGeometry(.2, .8, 10), p: [s * (a + 1.2), .85, -1.8], c: 0xfff1a0, r: [-X, 0, 0] }]),
    helice: () => [cil(.12, .16, .8, 0, .3, 0, 0x5c6478), bola(.24, 0, .75, 0, 0xee4266), caja(6.4, .08, .42, 0, .72, 0, 0xffc91f, null, .03), caja(.42, .08, 6.4, 0, .72, 0, 0xffc91f, null, .03)],
    globos: (a, t) => [[0, 3.4, 0, 0xee4266], [1.35, 2.7, .5, 0xffd23f], [-1.35, 2.7, .4, 0x3aa0ff], [.7, 2.6, -1.2, 0x3ddc84], [-.8, 2.5, -1.1, 0xa66bff]].flatMap(([x, y, z, c]) => [esf(.92, 1.08, .92, x, t + y, z, c), { g: new THREE.CylinderGeometry(.02, .02, y - .8, 4), p: [x * .5, t + (y - .8) / 2, z * .5], c: 0xffffff, r: [z * .22, 0, -x * .28] }]),
    magia: a => par(s => [caja(1.9, .1, .8, s * (a + .8), 1.1, 0, 0xffd83d, [0, s * .2, s * .3], .04), caja(1.4, .1, .6, s * (a + .6), .9, -.5, 0xfff3b0, [0, s * .35, s * .15], .04)])
  };
  function medir(v) { const g = v.g, r = g.rotation.clone(), p = g.position.clone(); g.rotation.set(0, 0, 0); g.position.set(0, 0, 0); g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g.userData.cuerpo), e = g.scale.x || 1; g.rotation.copy(r); g.position.copy(p); g.updateMatrixWorld(true); return [lim(b.max.x / e, .4, 1.7), lim(b.max.y / e, .8, 4.5)]; }
  // Se despliega al activar el vuelo y se guarda al rodar. A los amigos se les ve cuando su carro va por el aire
  function desplegar(v, dt) {
    const u = v.g.userData, k = v.quien ? (v.y - piso(v.x, v.z) > .7 ? con(v) : null) : v.alado; if (k && u.ala && u.ala.k !== k) { liberar(u.ala.m); u.ala = null; }
    if (k && !u.ala) { const [a, t] = medir(v), m = new THREE.Mesh(juntar(ABRE[k](a, t)), matMate); m.castShadow = true; if (k === 'helice') m.position.y = t - .1; m.scale.setScalar(.01); u.cuerpo.add(m); u.ala = { k, m, n: 0 }; }
    const q = u.ala; if (!q) return; q.n = lim(q.n + (k ? dt : -dt) * 2.6, 0, 1); if (!q.n) { liberar(q.m); u.ala = null; return; } const n = q.n * q.n * (3 - 2 * q.n); q.m.scale.set(Math.max(.01, n), q.k === 'helice' ? 1 : Math.max(.01, n), Math.max(.01, n)); if (q.k === 'helice') q.m.rotation.y += dt * 20;
  }
  // Un avión o un carro volador que nadie maneja frena y baja suave hasta el suelo o el agua
  function solito(v, dt) { const k = Math.exp(-1.6 * dt); v.vx *= k; v.vz *= k; v.x += v.vx * dt; v.z += v.vz * dt; const n = piso(v.x, v.z); v.y = Math.max(n, v.y - 9 * dt); v.vy = 0; v.rolido = mezcla(v.rolido || 0, 0, suave(6, dt)); if (Math.abs(v.rolido) < .02) v.rolido = 0; v.pir = 0; v.piso = v.y <= n + .01; if (Math.hypot(v.vx, v.vz) < .2) v.vx = v.vz = 0; }
  return { fisica, helice, con, desplegar, solito, enAgua, TECHO, preparar(j) { J = j; } };
})();
