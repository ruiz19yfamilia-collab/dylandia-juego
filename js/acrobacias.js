'use strict';
// Zonas de acrobacias: flechas turbo, súper rampas, aros en el aire, bolos gigantes y trucos.
// Cada zona es una fila de ZONAS. La física del vuelo es siempre la misma (sale a VEL por la rampa), por eso los aros quedan justo en el camino.
const Acrobacias = (() => {
  const VEL = 40, G2 = 10; // velocidad que da el turbo y mitad de la gravedad del juego (fisica.js)
  // Punto de salida (x, z), hacia dónde (dx, dz), rampa (largo, alto) y en qué segundos del vuelo hay aros
  const ZONAS = [
    { id: 'super', ico: '🚀', nombre: 'Súper salto', x: BORDE - 12, z: 90, dx: 0, dz: -1, largo: 24, alto: 6, ancho: 10, turbo: 2.2, aros: [.3, .65, 1.05], buses: true },
    { id: 'cielo', ico: '🌈', nombre: 'Salto al cielo', x: -BORDE + 12, z: -190, dx: 0, dz: 1, largo: 60, alto: 15, ancho: 10, turbo: 3.2, aros: [.25, .55, .9, 1.25, 1.55] },
    { id: 'piramide', ico: '🔺', nombre: 'Parque de trucos', cuadra: '6,3' }
  ];
  const BOLOS = { x: 40, z: -BORDE + 12, ico: '🎳', nombre: 'Bolos gigantes' };
  const COLORES_ARO = [0xee4266, 0xff8c42, 0xffd23f, 0x2fbf71, 0x3a86ff];
  let J, aros = [], turbos = [], bolos = [], vuelo = null, pagado = {}, trucoEn = -99, tBolos = 0, contados = 0;

  function construir(H) { // la llama Ciudad.crear
    const { g } = H; aros = []; turbos = []; bolos = []; vuelo = null;
    const malla = (p, x, y, z, a = 0) => { const m = new THREE.Mesh(juntar(p), matMate); m.position.set(x, y, z); m.rotation.y = a; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    const aro = (zona, x, y, z, a, r, c) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, .32, 10, 36), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .45 })); m.position.set(x, y, z); m.rotation.y = a; g.add(m); aros.push({ m, x, y, z, a, r, zona, c, brillo: 0 }); };
    const turbo = (x, z, dx, dz, vel, dura) => { const p = [caja(8, .06, 9, 0, .03, 0, 0x2b3350)]; for (let k = 0; k < 3; k++) for (const s of [-1, 1]) p.push(caja(3.6, .1, .9, s * 1.25, .05, -2.6 + k * 2.6, k % 2 ? 0x26e0ff : 0x3dffa0, [0, s * .62, 0])); malla(p, x, Ciudad.suelo(x, z), z, Math.atan2(dx, dz)); turbos.push({ x, z, dx, dz, vel, dura }); };
    const cartelon = (texto, color, x, z, a, w = 11) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .17), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: G.tex(512, 87, (q, A, B) => { q.fillStyle = color; q.fillRect(0, 0, A, B); q.fillStyle = '#fff'; q.font = 'bold 46px "Trebuchet MS",sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(texto, A / 2, B / 2 + 3, A - 20); }) })); l.position.set(x, 7.2, z); l.rotation.y = a; g.add(l); for (const s of [-1, 1]) malla([{ g: new THREE.CylinderGeometry(.14, .18, 8, 8), p: [0, 4, 0], c: 0x3b4157 }], x + Math.cos(a) * s * w * .48, 0, z - Math.sin(a) * s * w * .48); };
    for (const q of ZONAS) {
      if (q.cuadra) { parque(q); continue; }
      const { x, z, dx, dz, largo: L, alto: A, ancho: W } = q, a = Math.atan2(dx, dz), en = (d, l = 0) => [x + dx * d - dz * l, z + dz * d + dx * l];
      turbo(...en(-8), dx, dz, VEL, q.turbo); const [rx, rz] = en(L / 2); Ciudad.rampas.push({ x: rx, z: rz, dx, dz, largo: L, ancho: W, alto: A - .2 });
      const p = [perfil([[-L / 2, 0], [L / 2, 0], [L / 2, A]], W, 0x3a86ff, 0)]; for (const s of [-1, 1]) p.push(caja(.5, .1, Math.hypot(L, A) - .4, s * (W / 2 - .5), A / 2 + .03, 0, 0xffffff, [-Math.atan(A / L), 0, 0])); for (let k = 1; k < L / 6; k++) p.push(caja(W * .55, .08, 1, 0, A * (k * 6 / L) + .05, -L / 2 + k * 6, k % 2 ? 0xffd23f : 0xff70a6, [-Math.atan(A / L), 0, 0]));
      malla(p, rx, .02, rz, a); cartelon(`${q.ico} ${q.nombre.toUpperCase()} ${q.ico}`, '#ee4266', ...en(-22), a + Math.PI);
      const vy = VEL * A / L; q.aros.forEach((t, k) => { const [ax, az] = en(L + VEL * t); aro(q.id, ax, A + vy * t - G2 * t * t + 1, az, a, 4.2, COLORES_ARO[k % 5]); });
      // Dónde cae: zona de aterrizaje con las distancias marcadas
      const T = (vy + Math.sqrt(vy * vy + 4 * G2 * A)) / (2 * G2), cae = L + VEL * T; q.cae = cae; const f = []; for (let k = -2; k <= 2; k++) f.push(caja(9, .05, 3, 0, .02, k * 5, k % 2 ? 0xffd23f : 0x2fbf71)); malla(f, ...[en(cae)[0], 0, en(cae)[1]], a);
      if (q.buses) for (let k = 0; k < 5; k++) { const [bx, bz] = en(L + 9 + k * 5); malla([caja(8, 2.4, 3, 0, 1.7, 0, k % 2 ? 0xffb81f : 0xee4266, null, .2), caja(7.2, .8, 3.06, 0, 2.2, 0, 0x3d6ea8), ...[-2.6, 2.6].flatMap(u => [-1.4, 1.4].map(w => ({ g: new THREE.CylinderGeometry(.55, .55, .3, 12), r: [Math.PI / 2, 0, 0], p: [u, .55, w], c: 0x23252f })))], bx, 0, bz, a); Ciudad.edificios.push({ x0: bx - (dx ? 1.5 : 4), x1: bx + (dx ? 1.5 : 4), z0: bz - (dx ? 4 : 1.5), z1: bz + (dx ? 4 : 1.5), alto: 2.9 }); }
      q.fin = en(cae);
    }
    // Pirámide: cuatro rampas a una plataforma, con un aro encima y aros girados en las esquinas
    function parque(q) {
      const [cx, cz] = q.cuadra.split(',').map(v => nodo(+v) + PASO / 2); q.x = cx; q.z = cz; const y = .2, A = 3, L = 11, D = 5;
      malla([caja(43, .08, 43, 0, .04, 0, 0x5b6bb0), caja(2 * D, A - 1, 2 * D, 0, (A - 1) / 2, 0, 0x9b5de5), caja(2 * D - 1, .1, 2 * D - 1, 0, A - .98, 0, 0xffd23f)], cx, y, cz); Ciudad.pisos.push({ x0: cx - D, x1: cx + D, z0: cz - D, z1: cz + D, alto: A - 1 + y }); // más baja que la punta de la rampa: así el carro sale volando
      for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const x = cx - dx * (D + L / 2), z = cz - dz * (D + L / 2); Ciudad.rampas.push({ x, z, dx, dz, largo: L, ancho: 8, alto: A }); malla([perfil([[-L / 2, 0], [L / 2, 0], [L / 2, A]], 8, 0xff8c42, 0), ...[-3.4, 3.4].map(s => caja(.5, .06, 11.2, s, A / 2 + .03, 0, 0xffffff, [-Math.atan(A / L), 0, 0]))], x, y, z, Math.atan2(dx, dz)); turbo(cx - dx * 21, cz - dz * 21, dx, dz, 27, .7); }
      aro(q.id, cx, 6.3, cz, 0, 3.4, 0xffd23f); aro(q.id, cx, 6.3, cz, Math.PI / 2, 3.4, 0x26e0ff);
    }
    // Bolos
    const P = [caja(46, .06, 9, -14, .02, 0, 0xe0a868), caja(46, .5, .4, -14, .25, 4.6, 0xee4266), caja(46, .5, .4, -14, .25, -4.6, 0xee4266)]; malla(P, BOLOS.x, 0, BOLOS.z); cartelon('🎳 BOLOS GIGANTES 🎳', '#9b5de5', BOLOS.x - 42, BOLOS.z, -Math.PI / 2);
    const geo = juntar([{ g: new THREE.CylinderGeometry(.42, .5, 1.3, 14), p: [0, .65, 0], c: 0xffffff }, { g: new THREE.CylinderGeometry(.2, .42, .8, 14), p: [0, 1.7, 0], c: 0xffffff }, { g: new THREE.CylinderGeometry(.3, .3, .16, 14), p: [0, 1.75, 0], c: 0xee4266 }, bola(.32, 0, 2.3, 0, 0xffffff, 2)]);
    for (let f = 0; f < 4; f++) for (let k = 0; k <= f; k++) { const m = new THREE.Mesh(geo, matMate); m.castShadow = true; g.add(m); bolos.push({ m, x0: BOLOS.x + f * 1.9, z0: BOLOS.z + (k - f / 2) * 1.9 }); } pararBolos();
  }
  function pararBolos() { tBolos = contados = 0; for (const b of bolos) { Object.assign(b, { x: b.x0, z: b.z0, y: 0, vx: 0, vz: 0, vy: 0, caido: 0, dir: 0 }); b.m.position.set(b.x, 0, b.z); b.m.rotation.set(0, 0, 0); } }

  // ---------- Paso a paso ----------
  // Los premios completos salen una vez cada minuto y medio por zona, para que convenga variar
  function pagar(id, n) { const lleno = J.tiempo - (pagado[id] ?? -999) > 90; if (lleno) pagado[id] = J.tiempo; const p = lleno ? n : 1; J.ganar(p); return p; }
  const marca = id => { const s = J.guardado.saltos = J.guardado.saltos || {}; return s[id] = s[id] || { metros: 0, aros: 0 }; };
  function paso(dt, t) {
    for (const a of aros) { a.brillo = Math.max(0, a.brillo - dt); a.m.scale.setScalar(1 + (a.brillo ? .25 * a.brillo : Math.sin(t * 3 + a.x) * .02)); a.m.material.emissiveIntensity = a.brillo ? 1 : .45; }
    const v = J.carro; if (!v || J.carrera) { vuelo = null; } else {
      const f = v.vx * Math.sin(v.a) + v.vz * Math.cos(v.a);
      if (v.piso !== false) for (const q of turbos) { const u = (v.x - q.x) * q.dx + (v.z - q.z) * q.dz, w = (v.x - q.x) * q.dz - (v.z - q.z) * q.dx; if (Math.abs(u) < 4.5 && Math.abs(w) < 4 && f > 1 && Math.sin(v.a) * q.dx + Math.cos(v.a) * q.dz > .8) { if (!(v.empuje > 0)) { Sonido.pito('cohete'); J.sacudir(.3); } v.empuje = q.dura; v.empujeV = q.vel; v.a += difAng(Math.atan2(q.dx, q.dz), v.a) * .5; const c = lim(w, -6, 6); v.x -= q.dz * c * .12; v.z += q.dx * c * .12; } }
      volar(v, dt);
    }
    pasoBolos(dt, v);
  }
  // Las piruetas también las usan las carreras de fantasía
  function girar(v, V, alto, dt) {
    if (V.t > .15 && (alto > .8 || V.truco)) { V.truco = true; const c = J.ctl, giro = Math.abs(c.x) > .3 ? c.x * 9 : 0, vol = c.freno || c.teclas.Space || c.teclas.ArrowDown ? -8 : 0; const al2 = n => Math.round(n / 6.2832) * 6.2832; v.rolido = giro ? (v.rolido || 0) + giro * dt : mezcla(v.rolido || 0, al2(v.rolido || 0), suave(5, dt)); v.voltea = vol ? (v.voltea || 0) + vol * dt : mezcla(v.voltea || 0, al2(v.voltea || 0), suave(5, dt)); }
  }
  function enderezar(v, dt) { if (v.rolido || v.voltea) { for (const k of ['rolido', 'voltea']) { const m = Math.round((v[k] || 0) / 6.2832) * 6.2832; v[k] = mezcla(v[k] || 0, m, suave(16, dt)); if (Math.abs(v[k] - m) < .04) v[k] = 0; } } }
  const vueltas = n => Math.floor(Math.abs(n || 0) / 6.2832 + .3), contar = v => [vueltas(v.rolido), vueltas(v.voltea)];
  // Todo el tiempo que el carro va por el aire: aros, giros y metros
  function volar(v, dt) {
    const alto = v.y - Ciudad.suelo(v.x, v.z);
    if (v.piso === false) {
      if (!vuelo) vuelo = { t: 0, x: v.x, z: v.z, px: v.x, py: v.y, pz: v.z, aros: [], alto: 0 }; const V = vuelo; V.t += dt; V.alto = Math.max(V.alto, alto); v.empuje = 0;
      for (const a of aros) { if (V.aros.includes(a)) continue; const nx = Math.sin(a.a), nz = Math.cos(a.a), d0 = (V.px - a.x) * nx + (V.pz - a.z) * nz, d1 = (v.x - a.x) * nx + (v.z - a.z) * nz; if (d0 * d1 > 0 || d0 === d1) continue; const k = d0 / (d0 - d1), x = mezcla(V.px, v.x, k), y = mezcla(V.py, v.y, k) + .8, z = mezcla(V.pz, v.z, k); if (Math.hypot(x - a.x, y - a.y, z - a.z) < a.r) { V.aros.push(a); a.brillo = 1; Sonido.tono(3 + V.aros.length); J.estallido(a.x, a.y, a.z, [a.c, 0xffffff], 14, 6); } }
      V.px = v.x; V.py = v.y; V.pz = v.z;
      // Trucos: izquierda y derecha dan tornillos; el freno, una voltereta
      girar(v, V, alto, dt);
      return;
    }
    enderezar(v, dt);
    if (!vuelo) return; const V = vuelo; vuelo = null; const [tor, vol] = V.truco ? contar(v) : [0, 0], metros = Math.round(Math.hypot(v.x - V.x, v.z - V.z));
    if (V.t < .5) return; const partes = []; let plata = 0;
    if (V.aros.length) {
      const id = V.aros[0].zona, q = ZONAS.find(o => o.id === id), total = q.aros ? q.aros.length : 1, n = Math.min(total, V.aros.length), m = marca(id), todo = n >= total; partes.push(todo ? `🎯 ¡Todos los aros!` : `⭕ ${n} de ${total} aros`); plata += pagar(id, n * 2 + (todo ? 8 : 0));
      if (todo && m.aros < total) { partes.push(`+${Retos.gemas('acrobacias', 2)} 💎`); } m.aros = Math.max(m.aros, n);
      if (metros > m.metros) { m.metros = metros; } J.guardar(); if (todo) Sonido.fanfarria();
    }
    if (tor) partes.push(`🌀 ${tor > 1 ? tor + ' tornillos' : '¡Tornillo!'}`); if (vol) partes.push(`🤸 ${vol > 1 ? vol + ' volteretas' : '¡Voltereta!'}`);
    if (tor + vol && J.tiempo - trucoEn > 6) { trucoEn = J.tiempo; const p = Math.min(8, (tor + vol) * 2); J.ganar(p); plata += p; }
    if (metros > 25) partes.push(`${metros} metros`);
    if (partes.length) { J.aviso([partes.join(' · ') + (plata ? ` · +${plata} 🪙` : ''), Retos.noticias()].join(' ').trim()); if (plata) Sonido.moneda(); J.estallido(v.x, v.y + 2, v.z, J.FIESTA, 18); }
  }
  function pasoBolos(dt, v) {
    const cerca = Math.hypot(BOLOS.x - J.jugador.x, BOLOS.z - J.jugador.z) < 90; if (!cerca) { if (tBolos) pararBolos(); return; }
    for (const b of bolos) {
      if (v && !J.carrera && v.y < 2) { const s = Math.sin(v.a), c = Math.cos(v.a), dx = b.x - v.x, dz = b.z - v.z, u = lim(dx * s + dz * c, -2, 2), ex = dx - s * u, ez = dz - c * u, d = Math.hypot(ex, ez), vel = Math.hypot(v.vx, v.vz); if (d < 1.6 && vel > 3 && b.y < 1.5) tumbar(b, v.vx * 1.15 + ex / (d || 1) * vel * .35, v.vz * 1.15 + ez / (d || 1) * vel * .35); }
      if (!b.caido) continue;
      for (const o of bolos) if (o !== b && !o.caido && Math.hypot(o.x - b.x, o.z - b.z) < 1.25 && Math.hypot(b.vx, b.vz) > 2) tumbar(o, b.vx * .8 + (o.x - b.x) * 2, b.vz * .8 + (o.z - b.z) * 2);
      b.vy -= 20 * dt; b.y = Math.max(0, b.y + b.vy * dt); if (!b.y && b.vy < 0) b.vy *= -.3; b.x += b.vx * dt; b.z += b.vz * dt; const k = Math.exp(-(b.y > .05 ? .3 : 1.8) * dt); b.vx *= k; b.vz *= k; b.caido = Math.min(1.5, b.caido + dt * 6); b.m.position.set(b.x, b.y + .35 * Math.min(1, b.caido), b.z); b.m.rotation.set(0, b.dir, 0); b.m.rotateX(b.caido);
    }
    if (tBolos && (tBolos += dt) > 3 && !contados) { contados = bolos.filter(b => b.caido).length; const todo = contados === 10, p = pagar('bolos', contados + (todo ? 6 : 0)), m = marca('bolos'); if (todo && !m.aros) { m.aros = 1; Retos.gemas('acrobacias', 2); } m.metros = Math.max(m.metros, contados); J.aviso(todo ? `🎳 ¡CHUZA! Los tumbaste todos · +${p} 🪙` : `🎳 ¡Tumbaste ${contados} bolos! +${p} 🪙`); todo ? Sonido.fanfarria() : Sonido.aro(); J.guardar(); }
    if (tBolos > 6 && Math.hypot(BOLOS.x - J.jugador.x, BOLOS.z - J.jugador.z) > 9) pararBolos();
  }
  function tumbar(b, vx, vz) { if (!tBolos) tBolos = .01; if (!b.caido) { b.caido = .01; Sonido.choque(.08, .6); } b.vx = vx; b.vz = vz; b.vy = Math.max(b.vy, 2 + Math.random() * 3); b.dir = Math.atan2(vx, vz); }

  return {
    ZONAS, BOLOS, construir, paso, girar, enderezar, contar, marca: id => marca(id), get aros() { return aros; }, get bolos() { return bolos; }, get turbos() { return turbos; },
    marcas: () => [...ZONAS.map(q => ({ tipo: 'truco', ico: q.ico, nombre: q.nombre, x: q.cuadra ? q.x : q.x - q.dx * 22, z: q.cuadra ? q.z : q.z - q.dz * 22 })), { tipo: 'truco', ico: BOLOS.ico, nombre: BOLOS.nombre, x: BOLOS.x - 42, z: BOLOS.z }],
    preparar: j => { J = j; }
  };
})();
