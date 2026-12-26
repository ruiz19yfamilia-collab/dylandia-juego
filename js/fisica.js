'use strict';
// Movimiento y choques: rampas, paredes, árboles y carros entre sí.
// ---------- Choques con el mundo ----------
function chocarCirculo(o, x, z, r, y) {
  // Devuelve el empujón [nx, nz, cuánto] para salir de paredes y árboles
  let mejor = null;
  const prueba = (nx, nz, p) => { if (p > 0 && (!mejor || p > mejor[2])) mejor = [nx, nz, p]; };
  const cerca = Rejilla.cerca(x, z);
  for (const e of cerca.edificios) {
    if (x < e.x0 - r || x > e.x1 + r || z < e.z0 - r || z > e.z1 + r || y > e.alto || (e.barco && !(o && o.t && o.t.barco))) continue;
    const cx = lim(x, e.x0, e.x1), cz = lim(z, e.z0, e.z1), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
    if (d > r) continue;
    if (d > .001) prueba(dx / d, dz / d, r - d);
    else {
      const l = [[x - e.x0, -1, 0], [e.x1 - x, 1, 0], [z - e.z0, 0, -1], [e.z1 - z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
      prueba(l[1], l[2], l[0] + r);
    }
  }
  for (const t of cerca.arboles) {
    const dx = x - t.x, dz = z - t.z, R = r + t.r;
    if (Math.abs(dx) > R || Math.abs(dz) > R || y > (t.alto ?? 99) || (t.barco && !(o && o.t && o.t.barco))) continue; // barco: la orilla solo detiene a los barcos
    const d = Math.hypot(dx, dz) || .01; if (d < R) prueba(dx / d, dz / d, R - d);
  }
  if (Ciudad.circuito && Ciudad.circuito.sala) { Edificios.pared(prueba, x, z, r); return mejor; } // dentro de un edificio mandan sus paredes
  const B = Ciudad.borde;
  if (!Ciudad.circuito && x > B) { const o = Barrio.orilla(x, z); if (o) prueba(...o); return mejor; } // el Barrio de los Sabios se sale del cuadro por el este
  const enPlaya = !Ciudad.circuito && z > B - 3 && Math.abs(x) < PLAYA.x + 4; // la playa se sale del cuadro de la ciudad
  if (enPlaya) { if (z > B + 2) { if (x > PLAYA.x) prueba(-1, 0, x - PLAYA.x); if (x < -PLAYA.x) prueba(1, 0, -PLAYA.x - x); } if (z > PLAYA.z1) prueba(0, -1, z - PLAYA.z1); return mejor; }
  if (x > B) prueba(-1, 0, x - B); if (x < -B) prueba(1, 0, -B - x);
  if (z > B) prueba(0, -1, z - B); if (z < -B) prueba(0, 1, -B - z);
  return mejor;
}

function golpe(v, f, x, z) {
  if (f < 3.5) return;
  const magia = (!!carrera && (!!carrera.r.fantasia || !!carrera.r.pro)) || Mapas.sinDano(), mio = v === carro, lejos = Math.hypot(v.x - jugador.x, v.z - jugador.z), [fx, fz] = ade(v);
  v.bam = Math.min(1, (v.bam || 0) + f / 22); if (!magia) {
    let d = f / (mio ? carrera ? 220 : 110 : 75) * (mio ? Atleta.cuidado() : 1); const queda = (v.t.escudo || 0) - (v.gastado || 0);
    if (queda > 0) { const a = Math.min(queda, d); v.gastado = (v.gastado || 0) + a; d -= a; if (mio) { for (let i = 0; i < 8; i++) Particulas.lanzar(v.x + al(-1.5, 1.5), v.y + al(.5, 1.8), v.z + al(-1.5, 1.5), al(-2, 2), al(1, 3), al(-2, 2), 0x59b8ff, al(.12, .25), .5); if (queda - a < .01) aviso('🛡️ ¡Se acabó el blindaje! Recárgalo en un taller 🔧'); } } // el blindaje recibe el golpe primero
    if (d > 0) v.dano = Math.min(mio && (carrera || v.trabajo) ? Math.max(.95, v.dano || 0) : 1, (v.dano || 0) + d);
  }
  if (mio) { Trabajos.golpe(f); Atleta.choque(f); }
  if (mio) { const n = v.dano >= 1 ? 2 : v.dano > .5 ? 1 : 0; if (n > (v.avisado || 0)) { v.avisado = n; aviso(n === 2 ? '💥 ¡Tu carro ya no anda! Hay que pagar el arreglo 🔧' : '🔧 ¡Tu carro está dañado! Llévalo a un taller 🔧 del mapa'); } }
  if (lejos > 75) return;
  if (x === undefined) { x = v.x + fx * 2; z = v.z + fz * 2; }
  chispas(x, v.y + .6, z, f, v.vx, v.vz); if (mio && f > 6 && !magia) abollar(v, x, z, f);
  if (f > 11) for (let i = 0; i < 6; i++) Particulas.lanzar(x, v.y + .8, z, v.vx * .4 + al(-5, 5), al(3, 7), v.vz * .4 + al(-5, 5), uno([v.color || 0xf6f7fb, 0x2b2e3a, 0xbfe4ff]), al(.14, .32), al(.7, 1.2));
  if (mio) { if (f > 6) Config.vibrar(Math.min(90, f * 4)); trauma = Math.min(1, trauma + f / 30 * (poco ? .3 : 1)); if (f > 12) congelado = .05; Sonido.choque(f / 40); }
  else if (lejos < 45) Sonido.choque(f / 40, .5 * (1 - lejos / 45));
}

function gravedad(o, dt, px, pz) {
  // Sube y baja por rampas. Devuelve false si chocó contra el costado alto de una.
  const h = Ciudad.suelo(o.x, o.z);
  if (h - o.y > .85) return false;
  if (o.y <= h + .001) { o.vy = h > .25 ? lim((h - o.y) / Math.max(dt, .001), 0, Ciudad.tema.subida || 11) : 0; o.y = h; o.piso = true; }
  else {
    if (o.piso && h > .25 - .3 && o.y - h < .25 && o.vy <= .1) { o.y = h; return true; } // bajar pegado al piso
    o.piso = false; o.vy -= (Ciudad.tema.gravedad || 20) * dt; o.y += o.vy * dt;
    if (o.y <= h) { o.caida = -o.vy; o.y = h; o.vy = 0; o.piso = true; }
  }
  return true;
}

// Hacia dónde ayuda a enderezar: la pista en un circuito, la calle en la ciudad
const rumboRecto = v => { if (Ciudad.circuito && carrera) { const p = carrera.r.en(carrera.s + 5); return Math.atan2(p.dx, p.dz); } if (Barrio.esta(v.x, v.z)) return Barrio.rumbo(v.x, v.z, v.a); return Math.round(v.a / 1.5708) * 1.5708; };
function fisicaAuto(v, dt, gas, dir, freno) {
  // M: el carácter del vehículo (manejo.js). El timón llega con el retraso propio de cada uno: rápido en una moto, lento en un bus
  const M = v.modo === 'jugador' ? Manejo.estilo(v.tipo) : Manejo.NEUTRO; if (M.vol) dir = v.vol = Math.abs(v.vol = mezcla(v.vol || 0, dir, suave(M.vol * (dir * (v.vol || 0) <= 0 ? 1.6 : 1), dt))) < .01 ? 0 : v.vol;
  const av = v.modo === 'jugador' ? averia(v) * (1 + (v.viento || 0)) * (Familia.mia() ? .86 : 1) : 1, ni = v.nitroT > 0, T = ni || av !== 1 ? { ...v.t, max: v.t.max * (ni ? v.t.nitroK || 1.35 : 1) * av, acel: v.t.acel * (ni ? (v.t.pro ? 1.5 : 2.3) : 1) * av } : v.t, px = v.x, pz = v.z;
  // Trompo: el golpe hace girar el carro sin cambiar hacia dónde resbala
  if (v.giroV) { v.a += v.giroV * dt; v.giroV *= Math.exp(-(v.piso === false ? .6 : 3) * dt); if (Math.abs(v.giroV) < .03) v.giroV = 0; }
  let [fx, fz] = ade(v), f = v.vx * fx + v.vz * fz, l = v.vx * -fz + v.vz * fx; // derecha = (-fz, fx)
  if (v.piso !== false) {
    if (gas) f += T.acel * (f < 0 ? 2 : 1 - lim(f / T.max, 0, 1) * .75) * mezcla(M.sale, M.sigue, lim(f / T.max * 1.6, 0, 1)) * dt;
    const derrapa = M.vol && gas && freno && f > 11 && Math.abs(dir) > .25 && !v.t.barco; // gas y freno a la vez en una curva: derrape a propósito
    if (freno) f -= (f > 0 ? (T.freno || 34) * M.freno * (derrapa ? .5 : 1) : f > -11 ? 13 : 0) * dt;
    if (!gas && !freno) f *= Math.exp(-(v.modo === 'jugador' ? M.rueda : 2.5) * dt);
    v.pasto = v.y < .3 && Circuitos.fuera(v.x, v.z); const tope = v.pasto ? Math.max(9, T.max * Math.min(.95, M.pasto + (T.todo || 0) * .09)) : T.max;
    if (v.empuje > 0) { v.empuje -= dt; f = mezcla(f, v.empujeV, suave(12, dt)); if (Math.random() < .6) Particulas.lanzar(v.x - fx * 2, v.y + .5, v.z - fz * 2, -fx * 5 + al(-1, 1), al(0, 1), -fz * 5 + al(-1, 1), uno([0x26e0ff, 0x3dffa0, 0xffffff]), .3, .4, 0); } // flechas turbo
    else f = f > tope ? Math.max(tope, f - 22 * dt) : Math.max(f, -12);
    if (v.pasto && f > 6 && Math.random() < .4) Particulas.lanzar(v.x - fx * 1.6 + al(-.8, .8), v.y + .2, v.z - fz * 1.6 + al(-.8, .8), al(-1, 1), al(1, 2.5), al(-1, 1), Ciudad.tema.pasto, al(.15, .3), .5, 9); if (v.pasto && f > 10 && Math.random() < .5) Humo.lanzar(v.x - fx * 1.8 + al(-.8, .8), v.y + .3, v.z - fz * 1.8 + al(-.8, .8), al(-1, 1), al(.4, 1), al(-1, 1), 0xcdb98e, 1, .9, 2.4, .32);
    const pega = Math.exp(-T.agarre * M.pega * (M.vol ? 3.4 : 1) * (v.modo === 'jugador' ? Math.max(.2, 1 - (1 - (Ciudad.tema.agarre ?? 1)) * M.nieve * (1 - (T.todo || 0) * .15)) : 1) * dt * (derrapa ? .22 : Math.abs(dir) > .8 && f > 18 ? M.suelta : 1) / (1 + Math.abs(v.giroV || 0) * 2.2)), vx0 = fx * f - fz * l, vz0 = fz * f + fx * l; if (!M.vol) l *= pega;
    v.a -= dir * T.giro * M.gira * (derrapa ? 1.3 : 1) * lim(f / 9, -1, 1) * (1 - M.curva * lim(f / T.max, 0, 1)) * dt;
    // Ayuda: si sueltas el volante, el carro se endereza con la calle
    if (Math.abs(dir) < .08 && f > 8 && v.modo === 'jugador') { const r = rumboRecto(v), d = Ciudad.circuito ? difAng(r, v.a) : r - v.a; if (Math.abs(d) < .28) v.a += d * suave(2.2, dt); }
    [fx, fz] = ade(v);
    if (M.vol) { // el carro gira pero el impulso sigue de largo: las llantas lo van llevando hacia donde apunta. Casi toda la velocidad se conserva
      f = vx0 * fx + vz0 * fz; l = vx0 * -fz + vz0 * fx; const q = l * pega; f = Math.sign(f || 1) * Math.sqrt(f * f + (l * l - q * q) * .9); l = q;
    }
  }
  v.vx = fx * f - fz * l; v.vz = fz * f + fx * l;
  v.x += v.vx * dt; v.z += v.vz * dt;
  if (!gravedad(v, dt)) { v.x = px; v.z = pz; golpe(v, Math.abs(f)); v.vx *= -.35; v.vz *= -.35; }
  if (v.caida > 4 && v === carro) { trauma = Math.min(1, trauma + .25); Sonido.choque(.1); Humo.polvo(v.x, v.y, v.z, 12, 4 + v.caida * .25, 0xe2dccf, 1); }
  if (v.caida > 7 && v === carro && !carrera && !v.t.barco && !Ciudad.circuito) { v.vy = Math.min(4, v.caida * .2) / Math.sqrt(peso(v)); v.y += .05; v.piso = false; } // al caer duro, rebota: los pesados menos
  if (v.caida > 1.5) v.hundir = v.caida; v.caida = 0;
  if (v.t.barco && Math.abs(f) > 5 && v.piso !== false && Math.random() < .8) for (const q of [1, -1]) Particulas.lanzar(v.x - fx * T.largo * 1.3 - fz * q * .8, v.y + .15, v.z - fz * T.largo * 1.3 + fx * q * .8, -fx * 2 - fz * q * 2.5, al(1, 2.6), -fz * 2 + fx * q * 2.5, 0xffffff, al(.15, .35), .6, 6), Humo.lanzar(v.x - fx * T.largo * 1.3 - fz * q * .8, v.y + .2, v.z - fz * T.largo * 1.3 + fx * q * .8, -fz * q * 1.6, .5, fx * q * 1.6, 0xffffff, 1, .8, 2, .4); // espuma
  for (const s of [1, -1]) {
    const c = chocarCirculo(v, v.x + fx * s * T.largo, v.z + fz * s * T.largo, T.radio, v.y);
    if (!c) continue;
    const [nx, nz, p] = c; v.x += nx * p; v.z += nz * p;
    const vn = v.vx * nx + v.vz * nz;
    if (vn < 0) {
      golpe(v, -vn, v.x + fx * s * T.largo - nx * T.radio, v.z + fz * s * T.largo - nz * T.radio);
      v.giroV = lim((v.giroV || 0) - vn * (nx * fz - nz * fx) * s * .05, -3, 3);
      if (Math.abs(f) > 9 && Math.random() < .5) chispas(v.x + fx * s * T.largo - nx * T.radio, v.y + .5, v.z + fz * s * T.largo - nz * T.radio, 2, v.vx, v.vz); // raspón
      v.vx -= nx * vn * 1.35; v.vz -= nz * vn * 1.35;
      // gira un poco para resbalar por la pared
      const lado = Math.sign(fx * nz - fz * nx) || 1; if (s > 0) v.a += -lado * Math.min(.09, -vn * .006) * -1;
    }
  }
  v.desliza = v.piso === false || v.t.barco ? 0 : Math.atan2(l, Math.max(6, Math.abs(f))); // hacia dónde resbala: las llantas de adelante lo siguen
  v.dir = mezcla(v.dir, dir, suave(12, dt)); v.incl = mezcla(v.incl, -dir * lim(f / 30, 0, 1) * -.09, suave(6, dt));
  v.patina = v.piso === false ? 0 : lim((Math.abs(l) - 4 - (M.vol ? Math.abs(f) * .04 : 0)) / 8, 0, 1);
  if (v.t.barco) v.patina = 0;
  if (v.patina > .15 && Math.random() < (v.asp && v.asp.humo ? .95 : .7)) Humo.lanzar(v.x - fx * 1.7 + al(-.8, .8), v.y + .2, v.z - fz * 1.7 + al(-.8, .8), al(-1, 1) + v.vx * .15, al(.4, 1.1), al(-1, 1) + v.vz * .15, v.asp && v.asp.humo ? (v.asp.humo === 'arco' ? uno(ESTELAS.arcoiris[0]) : +v.asp.humo) : 0xf2f2f2, .9 + v.patina * .5, v.asp && v.asp.humo ? 1.3 : .95, 2.4, v.asp && v.asp.humo ? .75 : .3 + v.patina * .3);
  if (v.patina > .1 && v.y < .3 && !v.g.userData.flota && !(CHASIS[v.tipo] || {}).sinRuedas) for (const q of [1, -1]) Huellas(v.x - fx * 1.5 - fz * q, v.y, v.z - fz * 1.5 + fx * q, Math.atan2(v.vx, v.vz), Math.hypot(v.vx, v.vz) * dt + .12);
  // Tumbar faroles
  if (Math.abs(f) > 5) Ciudad.faroles.forEach((q, i) => {
    if (q.caida || Math.abs(q.x - v.x) > 3 || Math.abs(q.z - v.z) > 3) return;
    const dx = q.x - v.x, dz = q.z - v.z, u = dx * fx + dz * fz, w = dx * -fz + dz * fx;
    if (Math.abs(u) < 2.6 && Math.abs(w) < 1.4) { q.caida = .01; q.t = 14; q.dir = Math.atan2(-v.vz, v.vx) + Math.PI / 2; q.dir = Math.atan2(v.vx, v.vz); golpe(v, 7); estallido(q.x, 3, q.z, [0xfff3b0, 0xffffff], 8); if (v === carro) Policia.infraccion('farol', '¡Tumbaste un farol!', .5); }
  });
  return f;
}

const PESO = { bici: .4, kart: .6, cuatri: .7, tractor: 1.5, volqueta: 2.4, mezcladora: 2.4, excavadora: 2.3, casarodante: 2, safari: 1.3, scooter: .5, cross: .5, moto: .55, van: 1.6, doble: 2.8, bus: 2.4, bomberos: 2.6, limusina: 1.5, formula: .8, monstruo: 2.2, camioneta: 1.4, helados: 1.5, buggy: .8 }, peso = v => (PESO[v.tipo] || 1) * (v.t.peso || 1);
function autosEntreSi() {
  for (let i = 0; i < autos.length; i++) for (let j = i + 1; j < autos.length; j++) {
    const a = autos[i], b = autos[j], dx = b.x - a.x, dz = b.z - a.z;
    if (Math.abs(dx) > 6 || Math.abs(dz) > 6 || Math.abs(a.y - b.y) > 1.8 || (a.modo === 'trafico' && b.modo === 'trafico') || a.box || b.box) continue;
    // El carro de un amigo lo mueve su propio teléfono: aquí solo rebota el nuestro
    const ra = a.modo === 'remoto', rb = b.modo === 'remoto'; if (ra || rb) { const otro = ra ? b : a, rem = ra ? a : b; if ((otro !== carro && otro.modo !== 'rival') || (carrera && rem.quien && !(carrera.humanos || []).includes(rem.quien))) continue; }
    let mejor = null;
    const [ax, az] = ade(a), [bx, bz] = ade(b), R = a.t.radio + b.t.radio;
    for (const s of [1, -1]) for (const q of [1, -1]) {
      const cx = a.x + ax * s * a.t.largo, cz = a.z + az * s * a.t.largo, ex = b.x + bx * q * b.t.largo - cx, ez = b.z + bz * q * b.t.largo - cz, d = Math.hypot(ex, ez) || .01;
      if (d < R && (!mejor || R - d > mejor[2])) mejor = [ex / d, ez / d, R - d, cx + ex / d * a.t.radio, cz + ez / d * a.t.radio];
    }
    if (!mejor) continue;
    const [nx, nz, p, X, Z] = mejor, rax = X - a.x, raz = Z - a.z, rbx = X - b.x, rbz = Z - b.z, SUAVE = carrera && carrera.r.pro ? 1.05 : 1.4, wa = a.giroV || 0, wb = b.giroV || 0;
    const vn = (a.vx + wa * raz - b.vx - wb * rbz) * nx + (a.vz - wa * rax - b.vz + wb * rbx) * nz;
    // Un golpe fuerte saca al carro del tráfico: ahora rueda y gira de verdad
    for (const [v, o] of [[a, b], [b, a]]) if (v.modo === 'trafico' && (o === carro || o.modo === 'patrulla' || o.modo === 'golpeado')) { if (vn > 6) { v.modo = 'golpeado'; v.tg = 0; v.giroV = 0; Sonido.pito(); } else v.espera = 1.4; }
    const ka = a.modo === 'trafico', kb = b.modo === 'trafico', ia = ka ? 0 : 1 / peso(a), ib = kb ? 0 : 1 / peso(b), suma = ia + ib;
    if (!ra) { a.x -= nx * p * ia / suma; a.z -= nz * p * ia / suma; } if (!rb) { b.x += nx * p * ib / suma; b.z += nz * p * ib / suma; }
    if (vn <= 0) continue;
    const ta = nx * raz - nz * rax, tb = nx * rbz - nz * rbx, J = SUAVE * vn / (suma + ta * ta * ia / 2.6 + tb * tb * ib / 2.6);
    if (!ra) { a.vx -= nx * J * ia; a.vz -= nz * J * ia; } if (!rb) { b.vx += nx * J * ib; b.vz += nz * J * ib; }
    const pro = carrera && carrera.r.pro; const tope = v => pro ? .3 : v === carro ? 2 : v.modo === 'golpeado' || v.modo === 'libre' ? 5 : 2.4;
    if (!ka && !ra) a.giroV = lim(wa - ta * J * ia / 2.6, -tope(a), tope(a)); if (!kb && !rb) b.giroV = lim(wb + tb * J * ib / 2.6, -tope(b), tope(b));
    const quien = b === carro ? b : a, otro = quien === a ? b : a; golpe(quien, vn, X, Z); otro.bam = Math.min(1, (otro.bam || 0) + vn / 22); if (!(carrera && (carrera.r.fantasia || carrera.r.pro)) && !Mapas.sinDano()) otro.dano = Math.min(1, (otro.dano || 0) + vn / 75);
    if (vn < 3.5 && Math.hypot(a.vx, a.vz) > 9 && Math.random() < .35) chispas(X, a.y + .5, Z, 2, a.vx, a.vz);
    if (quien === carro && vn > 5 && otro.modo !== 'patrulla' && otro.modo !== 'remoto') Policia.infraccion('choque', otro.tipo === 'policia' ? '¡Chocaste a la policía!' : '¡Chocaste un carro!', otro.tipo === 'policia' ? 2 : 1);
  }
}
