'use strict';
// Gasolina: los vehículos con motor la gastan al andar por la ciudad y se llena en las estaciones ⛽ del mapa, con su animación.
// Nadie se queda varado: con el tanque vacío el carro sigue andando despacio, y si faltan monedas la estación regala un poco.
// No se gasta en carreras, trabajos, circuitos ni otros mapas. Para agregar una estación: una línea en LUGARES (lugares.js) y su nombre en SITIOS.
const Gasolina = (() => {
  const DURA = 7500, AVISA = .3, URGE = .12, LLENO = 10, REGALO = .35; // metros con el tanque lleno, avisos, lo que cuesta llenarlo todo y hasta dónde se regala
  const SITIOS = { gas1: 0x2fbf71, gas2: 0x3a86ff, gas3: 0xff70a6 };
  let grupo = null, F = null, bombas = [], manguera = null; // F: lo que se está llenando
  const usa = v => !!v && !v.t.barco && !v.t.avion && !RUEDAS[v.tipo] && !RUEDITAS.includes(v.tipo) && !['nube', 'trineo'].includes(v.tipo);
  const tanque = v => { if (v.gas === undefined) v.gas = v.propio ? lim((guardado.gas || {})[v.tipo] ?? 1, 0, 1) : v.trabajo ? 1 : al(.6, 1); return v.gas; };
  const vacio = v => v === carro && usa(v) && Ciudad.id === 'dilania' && !carrera && !v.trabajo && tanque(v) <= 0;
  const anota = v => { if (!v.propio) return; const g = guardado.gas = guardado.gas || {}; if (Math.abs((g[v.tipo] ?? 1) - v.gas) > .02 || v.gas <= 0 || v.gas >= 1) { const n = Math.round(v.gas * 100) / 100; if (g[v.tipo] !== n) { g[v.tipo] = n; guardar(); } } };
  const cerca = () => { const o = vehiculo() || jugador; return Object.keys(SITIOS).map(k => LUGARES[k]).sort((a, b) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(b.x - o.x, b.z - o.z))[0]; };
  const precio = v => Math.max(1, Math.ceil((1 - tanque(v)) * LLENO));
  function gastar(v, dt) {
    if (!usa(v) || v.trabajo || carrera || Ciudad.id !== 'dilania' || F) return; const antes = tanque(v); if (antes <= 0) return; v.gas = Math.max(0, antes - Math.hypot(v.vx, v.vz) * dt / DURA * (v === carro ? Atleta.ahorro() : 1));
    for (const [n, dice] of [[AVISA, '⛽ Queda poca gasolina'], [URGE, '⛽ ¡Casi no queda gasolina!'], [0, '⛽ Se acabó: vas despacio hasta la estación']]) if (antes > n && v.gas <= n) { const l = cerca(); Sonido.bip(false); if (!destino) irHacia({ ...l, nombre: 'gasolinera' }); aviso(`${dice}. ${destino && destino.ico === '⛽' ? 'Sigue la flecha rosada' : 'Busca ⛽ en el mapa'}`); }
    anota(v);
  }

  // ---------- Construir ----------
  const css3 = c => '#' + c.toString(16).padStart(6, '0');
  function construir({ H, malla, letrero, locales, centro, cil }) { // la llama Lugares.construir
    grupo = H.g; bombas = []; F = null; manguera = null; const y = .2;
    for (const [k, c] of Object.entries(SITIOS)) {
      const L = LUGARES[k], [x, z] = centro(L.cuadra); L.x = x; L.z = z + 4;
      const p = [caja(43, .08, 43, 0, .04, 0, 0x8b93a5, null, -1), caja(30, .7, 16, 0, 7.6, 2, c, null, .2), caja(30.4, .25, 16.4, 0, 7.35, 2, 0xffffff, null, -1), caja(26, .1, 12, 0, 7.2, 2, 0xfff6d6, null, -1)];
      for (const X of [-12, 12]) for (const Z of [-4, 8]) { p.push(cil(.35, .35, 7.2, X, 3.6, Z, 0xffffff), cil(.5, .5, 1, X, .5, Z, c)); Ciudad.arboles.push({ x: x + X, z: z + Z, r: .6 }); }
      for (const X of [-6, 6]) { // una isla con su bomba por cada puesto
        p.push(caja(2.4, .3, 7, X, .2, 2, 0xffffff, null, .1), caja(2.5, .16, 7.1, X, .16, 2, 0xffd23f, null, -1), caja(1.5, 3, 1.1, X, 1.8, 2, c, null, .18), caja(1.55, .9, 1.16, X, 2.5, 2, 0x22304f, null, .1), caja(1.7, .3, 1.3, X, 3.4, 2, 0xffffff, null, .1), cil(.5, .5, .2, X, 3.6, 2, 0xffffff));
        Ciudad.edificios.push({ x0: x + X - 1.2, x1: x + X + 1.2, z0: z - 1.5, z1: z + 5.5, alto: 4 });
        const vidrio = new THREE.Mesh(new THREE.SphereGeometry(.78, 18, 12), new THREE.MeshLambertMaterial({ color: 0xdff6ff, transparent: true, opacity: .45 })), jugo = new THREE.Mesh(new THREE.SphereGeometry(.68, 16, 12), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .35 })); vidrio.position.set(x + X, y + 4.4, z + 2); jugo.position.copy(vidrio.position); H.g.add(vidrio, jugo); bombas.push({ x: x + X, z: z + 2, y, jugo, c, lugar: L });
      }
      p.push(caja(14, 5, 7, 0, 2.5, -15, 0xfff6e6, null, .2), caja(14.4, .6, 7.4, 0, 5.1, -15, c, null, .15), caja(6, 2.4, .2, -3, 2.4, -11.4, 0x7fc4ee, null, -1), caja(2, 3.4, .2, 3.6, 1.7, -11.4, 0x3d6ea8, null, -1)); Ciudad.edificios.push({ x0: x - 7.2, x1: x + 7.2, z0: z - 18.7, z1: z - 11.3, alto: 5.5 });
      p.push(cil(.3, .4, 9, -18, 4.5, 15, 0xffffff), caja(4.4, 4.4, .6, -18, 10.6, 15, c, null, .3)); Ciudad.arboles.push({ x: x - 18, z: z + 15, r: .7 }); // aviso alto: se ve desde lejos
      for (const X of [16, 18.4]) p.push(cil(.9, .9, 2.2, X, 1.1, -12, X > 17 ? 0xee4266 : 0xffd23f)); p.push(caja(11, .05, 6, 0, .1, 2, 0xffd23f, null, -1), caja(10, .07, 5, 0, .1, 2, 0x4a5163, null, -1));
      malla(p, x, y, z); const l = letrero('GASOLINA', css3(c), 14, 2.2); l.position.set(x, 9.2, z + 10); H.g.add(l); const l2 = letrero('GASOLINA', css3(c), 14, 2.2); l2.position.set(x, 9.2, z - 6); l2.rotation.y = Math.PI; H.g.add(l2);
      for (const s of [1, -1]) { const q = cartelG(); q.position.set(x - 18, 10.8, z + 15 + s * .34); if (s < 0) q.rotation.y = Math.PI; H.g.add(q); }
      const v = crearPersona({ camisa: c, pantalon: 0x22304f, piel: H.elige([0xffd9b8, 0xe8b48a, 0xb97a50, 0x7c4c30]), pelo: 0x2e221e, gorra: c }); v.position.set(x + 3.4, y + .1, z - 3.4); H.g.add(v); (locales.gente = locales.gente || []).push(v); L.gente = v;
      locales.push({ tipo: 'gasolina', nombre: L.nombre, ico: '⛽', x, z: z + 2, y, r: 6.5, usar: llenar, get boton() { return !carro ? 'GASOLINA' : !usa(carro) ? 'NO USA' : tanque(carro) > .97 ? 'LLENO ✅' : `LLENAR ${precio(carro)} 🪙`; } });
    }
  }
  function cartelG() { return new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), new THREE.MeshBasicMaterial({ transparent: true, map: G_tex() })); }
  let texG = null; const G_tex = () => texG || (texG = G.tex(128, 128, dibuja)), dibuja = (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#fff'; x.fillRect(26, 18, 50, 92); x.fillRect(18, 104, 66, 10); x.fillStyle = '#22304f'; x.fillRect(35, 28, 32, 26); x.strokeStyle = '#fff'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(78, 60); x.quadraticCurveTo(92, 60, 91, 78); x.quadraticCurveTo(91, 96, 101, 94); x.quadraticCurveTo(109, 92, 107, 74); x.lineTo(105, 44); x.lineTo(92, 30); x.stroke(); };

  // ---------- Llenar el tanque ----------
  function llenar() {
    const v = carro; if (F) return; if (!v) { Sonido.no(); return aviso('⛽ Ven en tu carro para llenar el tanque'); } if (!usa(v)) { Sonido.no(); return aviso('🌱 ¡Este vehículo no gasta gasolina!'); }
    if (tanque(v) > .97) { Sonido.no(); return aviso('✅ El tanque ya está lleno'); } if (Policia.estrellas() > 0) { Sonido.no(); return aviso('🚓 Te están siguiendo: primero aléjate'); }
    const p = precio(v), hay = guardado.monedas; let hasta = 1, paga = p, regalo = false; if (hay < p) { hasta = Math.min(1, v.gas + hay / LLENO); paga = hay; if (hasta < REGALO) { hasta = REGALO; regalo = true; } if (hasta <= v.gas + .01) { Sonido.no(); return aviso('🪙 Junta unas monedas para llenar más'); } }
    soltarTodo(); const b = bombas.slice().sort((a, c) => Math.hypot(a.x - v.x, a.z - v.z) - Math.hypot(c.x - v.x, c.z - v.z))[0], lado = v.x < b.x ? -1 : 1, mira = Math.cos(v.a) >= 0 ? 0 : Math.PI;
    if (destino && destino.ico === '⛽') destino = null; flechaD.visible = false; ver('b-destino', false); if (paga) ganar(-paga); F = { v, b, lado, t: 0, de: [v.x, v.z, v.a], a: [b.x + lado * 3.7, b.z, v.a + difAng(mira, v.a)], g0: v.gas, g1: hasta, paga, regalo, glu: 0, prisa: 1 }; v.vx = v.vz = 0; $('hud').classList.add('oculto'); $('gasolina').classList.remove('oculto'); $('gasolina').onpointerdown = () => { if (F) F.prisa = 2.2; }; Sonido.puerta(); pinta();
  }
  const pinta = () => { const n = Math.round(F.v.gas * 100); $('gs-nivel').style.height = n + '%'; $('gs-n').textContent = n + ' %'; $('gs-paga').textContent = F.regalo ? '🎁 ¡Te regalan un poco!' : `${Math.round(F.paga * lim((F.v.gas - F.g0) / Math.max(.01, F.g1 - F.g0), 0, 1))} 🪙`; };
  const T1 = .8, T2 = 1.5, T3 = 4.9, T4 = 5.6, T5 = 6.4; // llega, conecta la manguera, llena, desconecta y saluda
  const blando = k => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
  function tubo(k) { // manguera de la bomba al carro: crece de 0 a 1
    if (manguera) { grupo.remove(manguera); manguera.geometry.dispose(); manguera = null; } if (k <= 0) return; const { b, lado, v } = F, atras = Math.cos(v.a) >= 0 ? -1 : 1, P0 = new THREE.Vector3(b.x + lado * .8, b.y + 2.4, b.z), P1 = new THREE.Vector3(v.x - lado * (v.t.radio || 1.1) * .95, v.y + 1.05, v.z + atras * 1.2), fin = P0.clone().lerp(P1, k), medio = P0.clone().lerp(fin, .5); medio.y -= .9 * k; const pulso = 1 + .12 * Math.sin(tiempo * 22);
    manguera = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([P0, medio, fin]), 14, .13 * (F.t > T2 && F.t < T3 ? pulso : 1), 7), matMang); manguera.castShadow = true; grupo.add(manguera); F.punta = fin;
  }
  const matMang = new THREE.MeshLambertMaterial({ color: 0x22304f });
  function paso(dt) {
    if (!F) return; const { v, b } = F, t = F.t += dt * F.prisa; if (v !== carro || Ciudad.id !== 'dilania') return acabar(false);
    const k = blando(t / T1); v.x = mezcla(F.de[0], F.a[0], k); v.z = mezcla(F.de[1], F.a[1], k); v.a = mezcla(F.de[2], F.a[2], k); v.vx = v.vz = v.giroV = 0; const g = b.lugar.gente; if (g) { const e = F.punta; g.position.set(b.x + F.lado * 2, b.y + .1, b.z + (Math.cos(v.a) >= 0 ? -2.6 : 2.6)); g.rotation.y = Math.atan2(v.x - g.position.x, v.z - g.position.z); }
    tubo(t < T3 ? blando((t - T1) / (T2 - T1)) : 1 - blando((t - T3) / (T4 - T3)));
    if (t > T2 && !F.listo) {
      const q = lim((t - T2) / (T3 - T2), 0, 1); v.gas = mezcla(F.g0, F.g1, q); b.jugo.scale.setScalar(1 - .45 * q); if ((F.glu -= dt * F.prisa) <= 0) { F.glu = .2; Sonido.tono(1 + Math.floor(q * 9)); v.bam = .12; if (F.punta) Particulas.lanzar(F.punta.x, F.punta.y + .3, F.punta.z, al(-.6, .6), al(1, 2), al(-.6, .6), b.c, al(.15, .3), .7, -1); }
      pinta(); if (q >= 1) { F.listo = true; Sonido.fanfarria(); estallido(v.x, v.y + 2.6, v.z, [0xffd23f, b.c, 0xffffff], 22); $('gs-n').textContent = F.g1 >= 1 ? '¡LLENO!' : '¡Listo!'; }
    }
    if (t > T3) b.jugo.scale.setScalar(Math.min(1, b.jugo.scale.x + dt * .4)); if (t > T5) acabar(true);
  }
  function acabar(bien) {
    const { v, b, g1, regalo, paga } = F; tubo(0); F = null; b.jugo.scale.setScalar(1); if (b.lugar.gente) b.lugar.gente.position.set(b.lugar.x + 3.4, b.y + .1, b.lugar.z - 7.4); $('gasolina').classList.add('oculto'); $('hud').classList.remove('oculto');
    v.gas = g1; anota(v); if (!bien) return; cam.giro = v.a; cam.salta = true; botones(); aviso(regalo ? '🎁 ¡Listo! Con esto ya puedes seguir' : g1 >= 1 ? `⛽ ¡Tanque lleno! −${paga} 🪙` : `⛽ ¡Listo! −${paga} 🪙`);
  }
  // Cámara que da una vuelta despacio alrededor del carro
  function camaraF(dt) { const { v, b, lado, t } = F, a = lado * (.95 - t * .09), R = 9.5; camara.position.set(b.x + lado * 3 + Math.sin(a) * R, 4.2 + t * .12, b.z + Math.cos(a) * R); camara.lookAt(b.x + lado * 2.2, .7, b.z); }
  // La barrita del tablero
  function tablero() {
    const v = carro, si = usa(v) && Ciudad.id === 'dilania' && !carrera && !v.trabajo; ver('gas', si); if (!si) return false; const n = tanque(v), u = $('n-gas'); u.style.width = Math.max(4, n * 100) + '%'; u.className = n <= URGE ? 'mal' : n <= AVISA ? 'medio' : ''; $('gas').classList.toggle('urge', n <= URGE); return true;
  }
  const marcas = () => Object.keys(SITIOS).map(k => ({ ...LUGARES[k], tipo: 'auto' }));
  return { SITIOS, DURA, usa, tanque, vacio, gastar, precio, cerca, construir, marcas, llenar, paso, camara: camaraF, tablero, llenando: () => !!F };
})();
