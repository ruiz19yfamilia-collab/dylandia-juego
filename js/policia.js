'use strict';
// La policía de Dylandia. Regla del juego: nada de violencia.
// 1) Una infracción da estrellas y llegan patrullas.  2) Si te alcanzan, pegan chicle en las llantas y el carro se frena.
// 3) Te bajas y es una carrera a pie contra los agentes.  4) Si te tocan: "¡ARRESTADO!", viaje a la cárcel y sales pagando o resolviendo un reto.
const Policia = (() => {
  const $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v), al = (a, b) => a + Math.random() * (b - a), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const AJUSTES = { alcance: 7.5, segundosChicle: 1, espera: 7, corre: 9.2, cansado: 4.8, sprint: 3, respiro: 1.9, salida: 1.5, lejos: 24, maximo: 24, agentes: 2 };
  const P = { calor: 0, ultimo: {}, huida: 0, atrapa: 0, acera: 0, visto: false, pausa: 0, pega: 0, quieto: 0, persigue: 0 };
  const agentes = [], rastro = []; let J, preso = null;
  const estrellas = () => Math.floor(P.calor);

  function infraccion(tipo, texto, puntos) { if (Chofer.maneja) return; // si maneja el robot, no es culpa del jugador
   
    if (J.carrera || Ciudad.circuito || !J.jugando || !J.carro || preso || P.pausa > 0 || J.tiempo - (P.ultimo[tipo] ?? -99) < 3.5) return;
    P.ultimo[tipo] = J.tiempo; const antes = estrellas(); P.calor = Math.min(5, P.calor + puntos); P.huida = 0;
    if (estrellas() > antes) { J.aviso('🚨 ' + texto + ' +' + (estrellas() - antes) + ' ⭐'); Sonido.estrella(); } else J.aviso('⚠️ ' + texto);
  }
  function llamarPatrulla() {
    const o = J.jugador;
    for (let n = 0; n < 60; n++) {
      const i = Math.floor(Math.random() * NODOS), j = Math.floor(Math.random() * NODOS), d = Math.floor(Math.random() * 4); if (!J.valida(i, j, d)) continue;
      const [x, z] = J.puntoCarril(i, j, d, al(14, 54)), D = Math.hypot(x - o.x, z - o.z), frente = ((x - o.x) * Math.sin(J.cam.giro) + (z - o.z) * Math.cos(J.cam.giro)) / D;
      if (D < 50 || D > 120 || (frente > .3 && n < 40) || J.autos.some(q => Math.hypot(q.x - x, q.z - z) < 8)) continue;
      const [dx, dz] = J.DIRS[d]; J.nuevoAuto('policia', 0, x, z, Math.atan2(dx, dz), 'patrulla').nodo = null; return;
    }
  }

  // ---------- Chicle ----------
  const geoChicle = juntar([[.95, 1.4], [-.95, 1.4], [.95, -1.4], [-.95, -1.4]].flatMap(([x, z]) => [{ g: new THREE.SphereGeometry(.6, 10, 6).scale(1, .3, 1.15), p: [x, .1, z], c: 0xff6fb5 }, { g: new THREE.SphereGeometry(.3, 8, 6).scale(1, .7, 1), p: [x * 1.25, .2, z + .3], c: 0xff94cb }]));
  function pegar(v) {
    v.chicle = new THREE.Mesh(geoChicle, matMate); v.g.add(v.chicle); P.pega = P.quieto = 0; Sonido.chicle();
    J.estallido(v.x, v.y + .8, v.z, [0xff6fb5, 0xff94cb, 0xffffff], 22, 4); J.aviso('🍬 ¡Chicle en las llantas! Bájate y ¡CORRE! 🏃');
  }
  function despegar(v) { if (v.chicle) { v.g.remove(v.chicle); v.chicle = null; } }

  // ---------- Agentes a pie ----------
  const crearAgente = () => crearPersona({ camisa: 0x2f6bd8, pantalon: 0x1f2c4d, piel: [0xffd9b8, 0xe8b48a, 0xb97a50][Math.floor(Math.random() * 3)], pelo: 0x2e221e, manga: 1, zapato: 0x23252f, extra: [
    { g: new THREE.CylinderGeometry(.4, .33, .17, 16), p: [0, 2.05, 0], c: 0x1f2c4d }, { g: new THREE.CylinderGeometry(.33, .33, .12, 16), p: [0, 1.93, 0], c: 0x14161d }, caja(.44, .04, .24, 0, 1.89, .33, 0x14161d), bola(.07, 0, 2.05, .37, 0xffd23f), caja(.12, .13, .04, .15, 1.24, .2, 0xffd23f)] });
  function bajarAgente(v) {
    const [fx, fz] = [Math.sin(v.a), Math.cos(v.a)], a = { g: crearAgente(), x: v.x + fz * 1.9, z: v.z - fx * 1.9, y: v.y, a: v.a, t: 0, de: v }; v.agente = true; J.escena.add(a.g); agentes.push(a); Sonido.puerta();
    if (agentes.length === 1) { P.persigue = 0; J.aviso('🏃 ¡Carrera a pie! Que no te alcancen'); }
  }
  function quitarAgentes() { agentes.forEach(a => { if (a.de) a.de.agente = false; J.borrar(a.g); }); agentes.length = 0; rastro.length = 0; }
  function pasoAgentes(dt) {
    if (!agentes.length) return; const j = J.jugador; P.persigue += dt;
    if (!rastro.length || Math.hypot(rastro[0].x - j.x, rastro[0].z - j.z) > 1.6) { rastro.unshift({ x: j.x, z: j.z }); if (rastro.length > 60) rastro.pop(); }
    let cerca = 999;
    for (const a of [...agentes]) {
      a.t += dt; const D = Math.hypot(j.x - a.x, j.z - a.z);
      if (a.vuelve || J.carro || !P.calor) { // se devuelve caminando a su patrulla
        a.vuelve = (a.vuelve || 0) + dt; const v = a.de, d = Math.hypot(v.x - a.x, v.z - a.z); if (d < 2.8 || a.vuelve > 6) { v.agente = false; J.borrar(a.g); agentes.splice(agentes.indexOf(a), 1); continue; }
        mover(a, v.x, v.z, 6, dt); continue;
      }
      cerca = Math.min(cerca, D);
      // Va directo si te ve; si no, sigue tu rastro
      let meta = j; if (!Pilotos.vista(a.x, a.z, j.x, j.z, .5)) meta = rastro.find(q => Pilotos.vista(a.x, a.z, q.x, q.z, .5)) || j; else P.visto = true;
      const ciclo = a.t % (AJUSTES.sprint + AJUSTES.respiro), cansado = ciclo > AJUSTES.sprint; if (cansado && Math.random() < dt * 5) J.Particulas.lanzar(a.x, a.y + 2.1, a.z, al(-1, 1), al(1, 2), al(-1, 1), 0x9fdcff, .12, .5);
      mover(a, meta.x, meta.z, a.t < AJUSTES.salida ? 0 : cansado ? AJUSTES.cansado : AJUSTES.corre + estrellas() * .1, dt);
      if (D < 1.5 && Math.abs(j.y - a.y) < 1.6 && a.t > AJUSTES.salida) { arrestar(); return; }
    }
    if (agentes.some(a => !a.vuelve) && (cerca > AJUSTES.lejos || P.persigue > AJUSTES.maximo)) { P.calor = P.huida = 0; agentes.forEach(a => { a.vuelve = .01; }); J.aviso('😅 ¡Se cansaron! Escapaste corriendo'); Sonido.aro(); J.estallido(j.x, j.y + 3, j.z, J.FIESTA, 20); }
  }
  function mover(a, x, z, v, dt) {
    const d = Math.atan2(x - a.x, z - a.z); a.a += J.difAng(d, a.a) * (1 - Math.exp(-10 * dt)); const px = a.x, pz = a.z; a.x += Math.sin(d) * v * dt; a.z += Math.cos(d) * v * dt;
    const h = Ciudad.suelo(a.x, a.z); if (h - a.y > .85) { a.x = px; a.z = pz; } else a.y += (h - a.y) * (1 - Math.exp(-14 * dt));
    const c = J.chocarCirculo(a, a.x, a.z, .45, a.y); if (c) { a.x += c[0] * c[2] + c[1] * v * dt * .6; a.z += c[1] * c[2] - c[0] * v * dt * .6; } // resbala por la pared
    a.g.position.set(a.x, a.y, a.z); a.g.rotation.y = a.a; animarPersona(a.g, v, dt, false);
  }

  // ---------- Paso ----------
  function paso(dt) {
    if (preso) return;
    const e = estrellas(), carro = J.carro, o = carro || J.jugador, vel = carro ? Math.hypot(carro.vx, carro.vz) : 0, pat = J.autos.filter(v => v.modo === 'patrulla'), activas = pat.filter(v => !v.retiro);
    P.pausa -= dt;
    if (carro && !J.carrera) {
      if (vel > 29 && !e && J.autos.some(v => v !== carro && v.tipo === 'policia' && Math.hypot(v.x - o.x, v.z - o.z) < 24)) infraccion('rapido', '¡Muy rápido junto a la policía!', 1);
      const bloque = Math.floor((o.x + MITAD) / PASO) + ',' + Math.floor((o.z + MITAD) / PASO);
      P.acera = Ciudad.enCuadra(o.x, o.z) && bloque !== PLAZA_RAMPAS && bloque !== '6,3' && !Object.values(LUGARES).some(l => l.cuadra === bloque) && vel > 6 ? P.acera + dt : 0;
      if (P.acera > 1.6) { P.acera = 0; infraccion('acera', '¡Por la acera no se maneja!', .5); }
    }
    if (e && activas.length < [0, 1, 2, 3, 3, 4][e] && (P.espera = (P.espera || 0) - dt) <= 0) { P.espera = 1.5; llamarPatrulla(); }
    let cerca = 999, visto = false, junto = false;
    for (const v of pat) {
      const D = Math.hypot(v.x - o.x, v.z - o.z);
      if (!e) v.retiro = (v.retiro || 0) + dt; else v.retiro = 0;
      if (v.agente) { v.sirena = 1; cerca = Math.min(cerca, D); Pilotos.ir(v, v.x + Math.sin(v.a) * 9, v.z + Math.cos(v.a) * 9, 0, dt, J.fisicaAuto); continue; }
      if (v.retiro) { if (D > 85 || v.retiro > 25) { J.quitarAuto(v); continue; } v.sirena = 0; const L = [o.x > 0 ? -MITAD : MITAD, o.z > 0 ? -MITAD : MITAD]; v.t = { ...TIPOS.policia, max: 17 }; Pilotos.ir(v, ...Pilotos.rumbo(v, L[0], L[1], false), 17, dt, J.fisicaAuto); continue; }
      v.sirena = 1; v.t = { ...TIPOS.policia, max: 28 + e * 2.2, acel: 18 }; cerca = Math.min(cerca, D);
      const ve = D < 60 && Pilotos.vista(v.x, v.z, o.x, o.z); if (ve) visto = true;
      if (D < AJUSTES.alcance) junto = true;
      if (!carro && ve && D < 15 && Math.hypot(v.vx, v.vz) < 6 && agentes.filter(a => !a.vuelve).length < Math.min(AJUSTES.agentes, e)) { bajarAgente(v); continue; }
      const ade2 = ve ? Math.min(1, D / 30) : 0, [tx, tz] = Pilotos.rumbo(v, o.x + (carro ? carro.vx * ade2 : 0), o.z + (carro ? carro.vz * ade2 : 0), ve);
      const tope = !ve ? 24 : D < (carro ? 7 : 11) ? (vel < 5 ? 0 : vel + 1) : D < 22 ? Math.max(12, vel + 7) : 99; // sigue de cerca, sin embestir
      Pilotos.ir(v, tx, tz, tope, dt, J.fisicaAuto);
      if (v.perdido > 5) { if (D > 40) { J.quitarAuto(v); continue; } v.perdido = 0; }
    }
    Sonido.sirena(e && cerca < 90 && !J.menuAbierto() ? .25 + .75 * (1 - cerca / 90) : 0);
    P.visto = visto; pasoAgentes(dt); if (preso) return;
    if (!e) { if (P.calor > 0 && !J.carrera) P.calor = Math.max(0, P.calor - dt * .03); P.pega = P.quieto = 0; J.autos.forEach(v => { if (v.chicle && (v.chicle.t = (v.chicle.t || 0) + dt) > 4) despegar(v); }); return; }
    // Si no te ven un rato, pierdes estrellas
    P.huida = P.visto ? 0 : P.huida + dt; if (P.huida > 7) { P.huida = 0; P.calor = e - 1; J.aviso(e > 1 ? '😅 ¡Una estrella menos!' : '😎 ¡Escapaste de la policía!'); Sonido.aro(); if (e === 1) J.estallido(o.x, o.y + 3, o.z, J.FIESTA, 20); }
    if (!carro) { P.pega = P.quieto = 0; return; }
    if (!carro.chicle) { P.pega = junto ? P.pega + dt * (vel < 5 ? 2 : 1) : Math.max(0, P.pega - dt * .5); if (P.pega > AJUSTES.segundosChicle) pegar(carro); }
    else if (vel < 2) { P.quieto += dt; if (P.quieto > AJUSTES.espera && junto) arrestar(); }
  }

  // ---------- ¡Arrestado! ----------
  function arrestar() {
    if (preso || J.carrera) return; if (J.carro) { J.carro.vx = J.carro.vz = 0; J.bajar(); } J.soltar();
    const e = Math.max(1, estrellas()), m = J.guardado.monedas; preso = { t: 0, fase: 0, multa: Math.round(e * Math.min(ECONOMIA.multaTope, ECONOMIA.multa + m * ECONOMIA.multaParte)), giro: J.jugador.a };
    if (!agentes.length) { const v = J.autos.filter(q => q.modo === 'patrulla').sort((a, b) => Math.hypot(a.x - J.jugador.x, a.z - J.jugador.z) - Math.hypot(b.x - J.jugador.x, b.z - J.jugador.z))[0]; if (v) bajarAgente(v); }
    agentes.forEach((a, i) => { const q = J.jugador.a + (i ? -1.2 : 1.2); a.x = J.jugador.x + Math.sin(q) * 1.6; a.z = J.jugador.z + Math.cos(q) * 1.6; a.y = J.jugador.y; });
    Rescate.entrar(preso.multa); ver('hud', false); $('arresto').className = 'ver'; Sonido.sirena(.5); Sonido.tambor(); J.sacudir(.7);
  }
  function pasoPreso(dt) {
    const V = preso, j = J.jugador; V.t += dt;
    if (V.fase === 0) {
      // Manos arriba, agentes bailando y la cámara girando alrededor
      const u = j.g.userData; u.bi.rotation.x = u.bd.rotation.x = -2.9; u.pi.rotation.x = u.pd.rotation.x = 0; j.g.position.y = j.y + Math.abs(Math.sin(V.t * 5)) * .06;
      agentes.forEach((a, i) => { const w = a.g.userData, b = Math.abs(Math.sin(V.t * 7 + i)); a.g.visible = true; a.g.position.set(a.x, a.y + b * .28, a.z); a.g.rotation.y = Math.atan2(j.x - a.x, j.z - a.z) + Math.sin(V.t * 7) * .3; w.bi.rotation.x = -2.4 - b * .5; w.bd.rotation.x = -2.4 - b * .5; });
      const g = V.giro + .5 + V.t * .95, R = 6.6 - V.t * .8; J.camara.position.set(j.x + Math.sin(g) * R, j.y + 2.6 + V.t * .2, j.z + Math.cos(g) * R); J.autos.forEach(v => { if (!v.quien) v.g.visible = v.tipo === 'policia' ? Math.hypot(v.x - J.camara.position.x, v.z - J.camara.position.z) > 5 : Math.hypot(v.x - j.x, v.z - j.z) > 9; }); J.camara.fov = J.camara.aspect < 1 ? 70 : 50; J.camara.updateProjectionMatrix(); J.camara.lookAt(j.x, j.y + .75, j.z);
      if (V.t > 2.9) { V.fase = 1; V.t = 0; $('arresto').className = 'viaje'; Sonido.pito('policia'); }
    } else if (V.fase === 1) {
      J.autos.forEach(v => { if (!v.quien) v.g.visible = true; });
      if (V.t > 3) { V.fase = 2; V.t = 0; quitarAgentes(); J.autos.filter(v => v.modo === 'patrulla').forEach(J.quitarAuto); J.autos.forEach(despegar); P.calor = P.huida = P.pega = P.quieto = 0; Sonido.sirena(0); armarCelda(); $('arresto').className = ''; }
    } else if (V.fase === 2) {
      if (V.t > .7 && !V.cerro) { V.cerro = true; }
      if (V.t > 1.15 && !V.golpe) { V.golpe = true; V.tiembla = 1; Sonido.reja(); }
      if (V.t > 2 && !V.menu) { V.menu = true; mostrarCelda('🔒 ¡A la cárcel!', (preso.multa > J.guardado.monedas ? Red.hayAmigos() ? 'Pídele rescate a un amigo… ¡o usa la cabeza!' : '¡Pero puedes salir usando la cabeza!' : 'Aquí se sale pagando la multa… ¡o usando la cabeza!')); }
    } else if (V.t > 1.7) soltar(true);
  }
  function mostrarCelda(t, x) { $('c-titulo').textContent = t; $('c-texto').textContent = x; const falta = preso.multa - J.guardado.monedas; if (falta > 0) $('c-texto').textContent = `La multa vale ${preso.multa} 🪙 y te faltan ${falta}. ${x}`; $('c-pagar').textContent = `Pagar ${preso.multa} 🪙`; ver('c-pagar', falta <= 0); Rescate.pintar(); ver('celda', true); }
  function abrirReja() { Rescate.salir(); ver('celda', false); preso.fase = 3; preso.t = 0; Sonido.reja(); Sonido.fanfarria(); $('arresto').className = 'libre'; }
  function soltar(aviso) {
    if (!preso) return; preso = null; Rescate.salir(); J.autos.forEach(v => { if (!v.quien) v.g.visible = true; }); quitarAgentes(); $('arresto').className = ''; ver('celda', false); ver('hud', true); P.calor = P.huida = P.pega = P.quieto = 0; P.pausa = 8; J.autos.filter(v => v.modo === 'patrulla').forEach(J.quitarAuto); J.autos.forEach(despegar); Sonido.sirena(0);
    if (!J.carro) J.rescate(); J.camara.fov = 60; J.cam.salta = true; J.botones(); if (aviso) J.aviso('🔓 ¡Libre! Maneja con cuidado 😉');
  }

  // ---------- La celda: escena propia, como la tienda ----------
  let celda = null;
  function armarCelda() {
    if (!celda) {
      const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(46, 1, .1, 60); s.background = new THREE.Color(0x1c2740); s.add(new THREE.HemisphereLight(0xdfe9ff, 0x7c7060, .75)); const l = new THREE.DirectionalLight(0xbfd4ff, 1.1); l.position.set(3, 7, 5); s.add(l);
      const t = [caja(26, .2, 12, 0, -.1, 0, 0x8c95a8, null, -1), caja(26, 9, .3, 0, 4.5, -3.4, 0x6f7c97, null, -1), caja(.3, 9, 5.4, 5, 4.5, -.6, 0x63708b, null, -1), caja(.3, 9, 5.4, -5, 4.5, -.6, 0x63708b, null, -1)];
      for (let f = 0; f < 6; f++) for (let k = 0; k < 7; k++) t.push(caja(1.3, .05, .05, -4 + k * 1.4 + (f % 2) * .7, .8 + f * .9, -3.24, 0x5a6681, null, -1));
      t.push(caja(3.2, .3, 1.5, 2.5, .75, -2.3, 0x7a4a32), caja(3.1, .3, 1.4, 2.5, 1.02, -2.3, 0xf4f1e8, null, .1), caja(.8, .25, 1.1, 3.5, 1.25, -2.3, 0xffffff, null, .1), caja(1.8, .12, 1.45, 1.9, 1.2, -2.3, 0x3a86ff, null, .05)); // cama
      t.push(caja(1.9, 1.5, .1, -1.9, 4, -3.22, 0x1b2f63, null, -1), { g: new THREE.SphereGeometry(.32, 16, 10).scale(1, 1, .2), p: [-1.5, 4.25, -3.15], c: 0xfff3b0 }); for (let k = 0; k < 4; k++) t.push(caja(.09, 1.5, .09, -2.55 + k * .43, 4, -3.1, 0x2b2e3a, null, -1)); // ventana con luna
      t.push(caja(1.2, 1.5, .05, .8, 3.7, -3.22, 0xfff3d6, null, -1), caja(.9, .14, .06, .8, 4.2, -3.2, 0xee4266, null, -1), bola(.28, .8, 3.7, -3.2, 0xff6fb5, 2)); // cartel del chicle
      const cuarto = new THREE.Mesh(juntar(t), matMate); s.add(cuarto);
      const b = [caja(26, .22, .22, 0, 5.4, 0, 0x3b4157, null, -1), caja(26, .22, .22, 0, .15, 0, 0x3b4157, null, -1), caja(26, .16, .18, 0, 2.7, 0, 0x3b4157, null, -1)]; for (let k = 0; k < 37; k++) b.push({ g: new THREE.CylinderGeometry(.085, .085, 5.4, 10), p: [-12.6 + k * .7, 2.7, 0], c: 0x8b93a5 });
      const reja = new THREE.Mesh(juntar(b), matCarro); reja.position.z = 2.2; s.add(reja); const guardia = crearAgente(); guardia.position.set(2.7, 0, 2.9); guardia.rotation.y = -.5; s.add(guardia); const amigo = crearMascota('michi'); amigo.position.set(2.2, 1.2 + (amigo.userData.alto || 0), -1.9); amigo.rotation.y = -.4; s.add(amigo);
      celda = { s, c, reja, guardia, amigo };
    }
    if (celda.yo) celda.s.remove(celda.yo); celda.yo = Ropa.crear({ ...J.guardado.look, camisa: 'rayas', vestido: 'nada', disfraz: 'nada' }); celda.yo.position.set(-.5, 0, -.6); celda.s.add(celda.yo); celda.reja.position.y = 6;
  }
  function pintar(render, dt) {
    const C = celda, V = preso, t = V.t, w = innerWidth, h = innerHeight;
    const y = V.fase === 3 ? 6 * lim((t - .2) / .9, 0, 1) : t < .7 ? 6 : 6 * (1 - Math.min(1, ((t - .7) / .45) ** 2)); C.reja.position.y = y; V.tiembla = Math.max(0, (V.tiembla || 0) - dt * 2.5);
    animarPersona(C.yo, 0, dt, false); const u = C.yo.userData; if (V.fase === 3) { u.bi.rotation.x = u.bd.rotation.x = -2.8; C.yo.position.y = Math.abs(Math.sin(t * 9)) * .5; } else { C.yo.position.y = 0; u.bi.rotation.x = u.bd.rotation.x = V.golpe ? -1.35 : 0; C.yo.rotation.y = Math.sin(V.t * .9) * .25; }
    animarPersona(C.guardia, 0, dt, false); C.guardia.userData.bd.rotation.x = -1.2 + Math.sin(V.t * 6) * .35; animarMascota(C.amigo, .4, dt);
    const s = V.tiembla * V.tiembla * .35; C.c.aspect = w / h; C.c.fov = h > w ? 74 : 46; C.c.position.set(al(-s, s), 2.6 + al(-s, s), 9.4 - Math.min(1.2, V.t * .25)); C.c.lookAt(0, 2, 0); if (h > w) C.c.setViewOffset(w, h, 0, h * .14, w, h); else C.c.setViewOffset(w, h, -w * .16, 0, w, h); C.c.updateProjectionMatrix(); render.render(C.s, C.c);
  }

  return {
    estado: P, AJUSTES, agentes, estrellas, infraccion, paso, pasoPreso, pintar, soltar, arrestar, despegar,
    rescatado() { if (!preso || preso.fase !== 2) return; Retos.salir(); abrirReja(); }, preso: () => !!preso, enCelda: () => !!preso && preso.fase >= 2 && !!celda, mundoQuieto: () => !!preso && preso.fase >= 1,
    limpiar() { P.calor = P.pega = P.quieto = P.huida = 0; quitarAgentes(); J.autos.forEach(despegar); },
    preparar(j) {
      J = j;
      $('c-pagar').onclick = () => { if (!preso || preso.fase !== 2 || J.guardado.monedas < preso.multa) return; J.ganar(-preso.multa); Sonido.compra(); abrirReja(); };
      $('c-reto').onclick = () => { ver('celda', false); Retos.fianza(ok => { if (!preso) return; if (ok) abrirReja(); else mostrarCelda('🔒 Sigues adentro', 'Lee con calma la próxima vez. ¡Tú puedes!'); }); };
    }
  };
})();
