'use strict';
// El motor de los trabajos: los edificios (Oficina de Trabajos y Hospital), la lista, los turnos, la gente que sube y baja, las preguntas y la paga.
// Qué se hace en cada trabajo está en oficios.js. Aquí no hay que tocar nada para agregar uno.
const Trabajos = (() => {
  const RANGOS = [[0, '🌱', 'Aprendiz', 1], [3, '⭐', 'Experto', 1.2], [8, '👑', 'Maestro', 1.4]], FINAL = 15; // [turnos, dibujo, nombre, cuánto más gana]
  let J, T = null, camasH = [], grupo = 'todos', cuadroT = 0;
  const $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v), dado = n => Math.floor(Math.random() * n), revuelve = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  const hechos = id => (J.guardado.oficios = J.guardado.oficios || {})[id] || 0, rango = id => RANGOS.filter(r => hechos(id) >= r[0]).pop(), nivel = id => RANGOS.indexOf(rango(id)) + 1;
  const estorbado = () => !!carrera || !!Ciudad.circuito || !!vuelo || !!pasajero || Policia.preso() || !!(Familia.estado || RetosFamilia.activo || MesaVista.activo);

  // ---------- Edificios (los llama Lugares.construir) ----------
  function construir({ H, malla, letrero, locales, centro, cil }) {
    const y = .2, { g } = H; camasH = [];
    const patio = (c, borde) => [caja(43, .08, 43, 0, .04, 0, c, null, -1), caja(11, .06, 8, 0, .09, 5, 0xffd23f, null, -1), caja(10, .08, 7, 0, .09, 5, borde, null, -1)];
    const rot = (x, z, texto, X, Y, Z, w, h, c, giro = 0) => { const l = letrero(texto, c, w, h); l.position.set(x + X, Y, z + Z); l.rotation.y = giro; g.add(l); };
    const quien = (x, z, camisa) => { const v = crearPersona({ camisa, pantalon: 0x35507a, piel: H.elige([0xffd9b8, 0xe8b48a, 0xb97a50, 0x7c4c30]), pelo: H.elige([0x2e221e, 0x6b3f22, 0xe3b04b]), largo: H.rnd() < .5 }); v.position.set(x, y + .1, z); g.add(v); locales.gente.push(v); };
    { // Hospital: abierto al frente, con cinco camas
      const L = LUGARES.hospital, [x, z] = centro(L.cuadra), p = [...patio(0xe4f1f7, 0x4a86c9)]; L.x = x; L.z = z + 16;
      p.push(caja(36, .5, 17, 0, .1, -11, 0xffffff, null, -1), caja(36, 8, .5, 0, 4, -19.4, 0xf4fafd, null, -1), caja(37, .7, 18, 0, 8.2, -11, 0xffffff, null, .15), caja(37.4, .5, .4, 0, 8.2, -1.9, 0x23b3a7, null, -1));
      for (const s of [-1, 1]) { p.push(caja(.5, 8, 17, s * 17.8, 4, -11, 0xd9eef7, null, -1), cil(.3, .3, 8, s * 6.2, 4, -2.4, 0xffffff)); Ciudad.edificios.push({ x0: x + s * 17.8 - .4, x1: x + s * 17.8 + .4, z0: z - 19.6, z1: z - 2.4, alto: 8 }); }
      Ciudad.edificios.push({ x0: x - 18, x1: x + 18, z0: z - 19.8, z1: z - 19, alto: 8 });
      p.push(caja(14, 6, 9, 0, 11.5, -13, 0xe9f6fb, null, .15), caja(1.5, 5, .5, 0, 11.6, -8.3, 0xe5313f, null, .08), caja(5, 1.5, .5, 0, 11.6, -8.3, 0xe5313f, null, .08), caja(1.5, 5, .5, 0, 11.6, -17.7, 0xe5313f, null, .08), caja(5, 1.5, .5, 0, 11.6, -17.7, 0xe5313f, null, .08));
      for (let i = 0; i < 5; i++) { const X = -13.6 + i * 6.8, c = [0x8fd3f0, 0xffc2d6, 0xc9f0c0, 0xffe49a, 0xd9c8ff][i]; p.push(caja(2.5, .35, 4.6, X, .85, -15.6, 0xffffff, null, .08), caja(2.4, .3, 3, X, 1.1, -14.7, c, null, .08), caja(1.8, .35, 1, X, 1.2, -17.2, 0xfffaf0, null, .1), caja(2.6, 1.7, .2, X, 1, -18, 0xb9d2e0, null, -1), ...[-1, 1].map(s => caja(.2, .7, .2, X + s, .4, -13.6, 0x8fa5b5, null, -1))); if (i < 4) p.push(caja(.12, 4.2, 4.6, X + 3.4, 2.3, -16, 0xcfe9f3, null, -1)); camasH.push({ x: x + X, z: z - 11.4, px: x + X, pz: z - 14.4, py: y + .55 }); Ciudad.edificios.push({ x0: x + X - 1.3, x1: x + X + 1.3, z0: z - 18, z1: z - 13.3, alto: 1.6 }); }
      // La torre con helipuerto y la rotonda de vidrio: por ahí se entra al Gran Hospital por dentro (edificios.js)
      for (const Y of [15.6, 19.4]) p.push(caja(13.2, 3.4, 8.4, 0, Y, -13, 0x7cc4e8, null, .2), caja(14, .4, 9.2, 0, Y + 1.9, -13, 0xffffff, null, .1)); p.push(cil(6.6, 6.6, .5, 0, 21.8, -13, 0x4a5568, 28), cil(5.6, 5.6, .1, 0, 22.1, -13, 0xffd23f, 28), cil(5.2, 5.2, .12, 0, 22.13, -13, 0x4a5568, 28), caja(.8, .1, 4, -1.4, 22.25, -13, 0xffffff, null, -1), caja(.8, .1, 4, 1.4, 22.25, -13, 0xffffff, null, -1), caja(2.4, .1, .8, 0, 22.25, -13, 0xffffff, null, -1));
      { const X = -13.5, Z = 7.5; p.push(cil(5.2, 5.4, .5, X, .3, Z, 0xffffff, 26), cil(4.6, 4.6, 5.2, X, 3, Z, 0x8fd8ee, 26), cil(5, 5, .5, X, 5.7, Z, 0x23b3a7, 26), { g: new THREE.SphereGeometry(4.6, 24, 10, 0, 6.2832, 0, Math.PI / 2), p: [X, 5.9, Z], c: 0xb9ecf7 }, caja(.7, 2.6, .5, X, 12, Z, 0xe5313f, null, .06), caja(2.6, .7, .5, X, 12, Z, 0xe5313f, null, .06), caja(3.2, 4, .6, X, 2.1, Z + 4.4, 0x23b3a7, null, .1), caja(2.5, 3.5, .7, X, 1.85, Z + 4.45, 0xeaffff, null, -1));
        for (let i = 0; i < 10; i++) { const a = .5 + i * .59; p.push(cil(.16, .16, 5, X + Math.sin(a) * 4.7, 3, Z + Math.cos(a) * 4.7, 0xffffff)); }
        Ciudad.arboles.push({ x: x + X, z: z + Z, r: 5.3, alto: 10 }); rot(x, z, 'GRAN HOSPITAL', X, 5.05, Z + 4.9, 6.4, 1.2, '#18958b'); Edificios.puerta('hospital', { x: x + X, z: z + Z + 8, a: 0 });
        locales.unshift({ tipo: 'edificio', nombre: SALAS.hospital.nombre, ico: SALAS.hospital.ico, boton: 'ENTRAR', x: x + X, z: z + Z + 7, y, r: 3.4, usar: () => Edificios.entrar('hospital') }); }
      malla(p, x, y, z); rot(x, z, 'HOSPITAL', 0, 9.7, -1.6, 15, 2.6, '#18958b'); rot(x, z, 'HOSPITAL', 0, 9.7, -20, 15, 2.6, '#18958b', Math.PI); quien(x + 8.5, z + 1, 0xffffff);
      const a = crearCarro('ambulancia', 0xf6f7fb); a.position.set(x + 16, y + .05, z + 10); g.add(a); Ciudad.edificios.push({ x0: x + 14.6, x1: x + 17.4, z0: z + 7, z1: z + 13, alto: 3 }); for (const [X, Z] of [[-19.5, 19], [8, 19]]) H.arbol(x + X, z + Z, 1);
      locales.push({ tipo: 'trabajo', cuales: 'hospital', nombre: 'Hospital', ico: '🏥', x, z: z + 5, y, r: 7 });
    }
    { // Oficina de Trabajos: un tablero enorme con todos los oficios
      const L = LUGARES.trabajos, [x, z] = centro(L.cuadra), p = [...patio(0xf3e3c4, 0x7a4fc9)]; L.x = x; L.z = z + 16;
      p.push(caja(28, 9, 12, 0, 4.5, -13, 0xffb83d, null, .2), caja(29, .7, 13, 0, 9.2, -13, 0x7a4fc9, null, .15), caja(4.4, 4.4, .3, 0, 2.2, -6.9, 0x4b2f86, null, -1), caja(3.6, 3.8, .35, 0, 2, -6.85, 0xbfe0f5, null, -1), caja(7, .4, 3, 0, 4.9, -5.8, 0x7a4fc9, null, .1)); Ciudad.edificios.push({ x0: x - 14.2, x1: x + 14.2, z0: z - 19.2, z1: z - 6.8, alto: 9.2 });
      for (const s of [-1, 1]) p.push(caja(6.6, 3.4, .25, s * 8.6, 3.6, -6.95, 0x3d6ea8, null, -1), caja(7, .3, .6, s * 8.6, 1.7, -6.8, 0xffffff, null, -1)); p.push(cil(.3, .4, 7, -17, 3.5, 8, 0xffffff), caja(5, 3.4, 1.6, -17, 8.2, 8, 0x8a5a3a, null, .3), { g: new THREE.TorusGeometry(1, .22, 8, 16, Math.PI), p: [-17, 9.9, 8], c: 0x5d3b25 }, caja(5.1, .3, 1.7, -17, 8.3, 8, 0xffd23f, null, -1)); Ciudad.arboles.push({ x: x - 17, z: z + 8, r: .7 });
      malla(p, x, y, z); rot(x, z, 'TRABAJOS', 0, 7.2, -6.7, 13, 2.2, '#7a4fc9'); rot(x, z, 'TRABAJOS', 0, 7.2, -19.3, 13, 2.2, '#7a4fc9', Math.PI);
      ['🚌', '🚕', '🛵', '🐕', '🩺', '🚒', '🍦', '🌷'].forEach((e, i) => { const c = cartel(e, 2.1); c.position.set(x - 11.4 + i * 3.25, y + 11.6, z - 7); g.add(c); }); quien(x + 5, z - 3, 0x7a4fc9); for (const [X, Z] of [[17, 14], [17, 4], [-18, 17]]) H.arbol(x + X, z + Z, 1);
      locales.push({ tipo: 'trabajo', cuales: 'todos', nombre: 'Oficina de Trabajos', ico: '💼', x, z: z + 5, y, r: 7 });
    }
  }
  const marcas = () => ['trabajos', 'hospital'].map(k => ({ ...LUGARES[k], tipo: 'trabajo' }));

  // ---------- Lista de trabajos ----------
  function abrir(cuales) {
    grupo = cuales || 'todos'; J.soltar(); const l = Object.entries(OFICIOS).filter(([, o]) => o.pro ? grupo === 'todos' && Academia.puede(o.pro) : grupo === 'todos' || o.hospital); $('tb-titulo').textContent = grupo === 'todos' ? '💼 Oficina de Trabajos' : '🏥 Hospital'; $('tb-texto').textContent = T ? 'Ya estás trabajando. Si escoges otro, termina este' : 'Escoge un trabajo. Entre más turnos hagas, más te pagan';
    $('tb-lista').className = 'desliza'; $('tb-lista').replaceChildren(...l.map(([id, o]) => { const b = document.createElement('button'), r = rango(id); b.innerHTML = `<em>${o.ico}</em><span><b>${o.nombre}</b><small>${o.que}</small><i>${r[1]} ${r[2]}${o.pie ? ' · 🚶 a pie' : ''}</i></span>`; b.onclick = () => { ver('trabajos', false); empezar(id); }; return b; })); ver('tb-fin', false); ver('trabajos', true); $('tb-lista').scrollTop = 0;
  }
  function empezar(id) {
    if (estorbado()) { Sonido.no(); return J.aviso('Ahora no se puede: termina lo que estás haciendo'); } if (T) parar(); const o = OFICIOS[id];
    T = { id, o, ganado: 0, gente: [], cosas: [], pasa: null, v: null, tapa: 0 }; T.k = ayudas(); if (o.vehiculo) prestar(o); else if (carro && !o.hospital) J.aviso('🚶 Este trabajo es a pie');
    T.turno = o.turno(T.k); Sonido.fanfarria(); J.aviso(`${o.ico} ¡A trabajar! ${o.que}`); seguir(); J.botones(); pintar(true);
  }
  // El trabajo presta el vehículo: sale en la calle más cercana
  function prestar(o) {
    if (carro) { carro.vx = carro.vz = 0; bajar(); } const s = junto(jugador.x, jugador.z, true), v = nuevoAuto(o.vehiculo, o.color ?? COLOR_FIJO[o.vehiculo] ?? 0xff9ec4, s.x, s.z, s.a); v.trabajo = true; T.v = v; subir(v, true); cam.giro = v.a; cam.salta = true; Sonido.puerta();
  }
  function seguir(valor) { if (!T) return; const r = T.turno.next(valor); if (r.done) return terminar(r.value); T.pasa = r.value; if (T.pasa.entra) T.pasa.entra(); }
  function limpiar() {
    Chofer.beber(); const t = T; T = null; if (!t) return; t.gente.forEach(p => J.borrar(p.g)); t.cosas.forEach(c => J.borrar(c)); (t.mascotas || []).forEach(q => { J.borrar(q.g); escena.remove(q.hilo); q.hilo.geometry.dispose(); }); if (t.v) t.v.trabajo = false; if (destino && destino.trabajo) destino = null;
    marca.visible = flecha.visible = false; ver('b-destino', false); ver('trabajo', false); ver('tarea', false); Faena.cerrar(); ver('b-tarea', false); $('hud').classList.remove('tocando');
  }
  function terminar(resumen) {
    const { id, o, ganado } = T, antes = nivel(id); J.guardado.oficios[id] = hechos(id) + 1; const n = hechos(id), sube = nivel(id) > antes, gemas = n === 1 || sube ? 2 : 0, extra = Math.round(FINAL * rango(id)[3]); if (gemas) J.guardado.diamantes = (J.guardado.diamantes || 0) + gemas; J.ganar(extra); Niveles.sumar('trabajo', 40 + nivel(id) * 5);
    const p = carro || jugador, [x, z] = [p.x, p.z]; limpiar(); J.soltar(); J.estallido(x, 3, z, J.FIESTA, 26); Sonido.fanfarria(); const falta = RANGOS.find(r => r[0] > n);
    $('tb-titulo').textContent = '👏 ¡Turno terminado!'; $('tb-texto').textContent = resumen; $('tb-lista').className = 'resumen'; $('tb-lista').innerHTML = `<b>+${ganado + extra} 🪙${gemas ? ` +${gemas} 💎` : ''}</b><p>${sube ? `${rango(id)[1]} ¡Ahora eres ${rango(id)[2]}! Ganas más en cada turno` : falta ? `${o.ico} ${falta[0] - n === 1 ? 'Te falta 1 turno' : `Te faltan ${falta[0] - n} turnos`} para ser ${falta[2]} ${falta[1]}` : `👑 ¡Eres Maestro! ${o.nombre} número 1 de Dylandia`}</p>`;
    $('tb-otro').onclick = () => { ver('trabajos', false); empezar(id); }; ver('tb-fin', true); ver('trabajos', true); J.botones();
  }
  function parar(callado) { if (!T) return; const n = T.ganado; limpiar(); ver('trabajos', false); if (!callado) J.aviso(n ? `👋 Terminaste antes. Ganaste ${n} 🪙` : '👋 Dejaste el trabajo'); J.botones(); }

  // ---------- Sitios ----------
  // Una parada en la calle: x, z en el carril; ax, az en la acera
  function parada(i, j, d, s) { const [dx, dz] = DIRS[d], X = nodo(i) + dx * s, Z = nodo(j) + dz * s; return { x: X - dz * 5.4, z: Z + dx * 5.4, ax: X - dz * 10.4, az: Z + dx * 10.4, dx, dz, a: Math.atan2(dx, dz) }; }
  const libre = s => !chocarCirculo(null, s.ax, s.az, .8, .3) && !chocarCirculo(null, s.x, s.z, 1.4, .1) && !Ciudad.rampas.some(r => Math.hypot(r.x - s.x, r.z - s.z) < 16) && Ciudad.suelo(s.x, s.z) < .3;
  function todas() { const l = []; for (let i = 0; i < NODOS; i++) for (let j = 0; j < NODOS; j++) for (let d = 0; d < 4; d++) if (valida(i, j, d)) for (const s of [24, 35, 46]) { const q = parada(i, j, d, s); if (Math.abs(q.ax) < MITAD && Math.abs(q.az) < MITAD) l.push(q); } return l; }
  function junto(x, z, solo) { const l = todas().map(s => [Math.hypot(s.ax - x, s.az - z), s]).sort((a, b) => a[0] - b[0]); return (l.find(([, s]) => libre(s) && (!solo || !autos.some(v => Math.hypot(v.x - s.x, v.z - s.z) < 7))) || l[0])[1]; }

  // ---------- Gente ----------
  function persona(s, lado = 0, nombre) {
    const g = crearPersona({ camisa: uno(COLORES), pantalon: uno([0x35507a, 0x3b4157, 0x7a4a32, 0x5b7f5a]), piel: uno([0xffd9b8, 0xe8b48a, 0xb97a50, 0x7c4c30]), pelo: uno([0x2e221e, 0x6b3f22, 0xe3b04b, 0xc4552d, 0x9b9b9b]), largo: Math.random() < .5 }), p = { g, x: s.ax + s.dx * lado * 1.5, z: s.az + s.dz * lado * 1.5, a: Math.atan2(s.x - s.ax, s.z - s.az), nombre: nombre || uno(NOMBRES_T.filter(n => !T.gente.some(q => q.nombre === n)).concat('Pipe')) };
    p.y = Ciudad.suelo(p.x, p.z); escena.add(g); T.gente.push(p); return p;
  }
  const globo = (p, t) => { if (p.c) { p.g.remove(p.c); p.c.material.map.dispose(); p.c.material.dispose(); p.c = null; } if (t) { p.c = cartel(t, 1.5); p.c.position.y = 3.1; p.g.add(p.c); } };
  function pasoGente(dt) {
    for (const p of [...T.gente]) {
      if (p.fuera && (p.fuera -= dt) <= 0) { T.gente.splice(T.gente.indexOf(p), 1); J.borrar(p.g); continue; } if (p.dentro) continue; let v = 0;
      if (p.meta) { const dx = p.meta[0] - p.x, dz = p.meta[1] - p.z, d = Math.hypot(dx, dz); if (d < .25) { p.meta = null; const f = p.al; p.al = null; if (f) f(); if (p.dentro) continue; } else { v = Math.min(p.vel || 4.6, d / dt); p.x += dx / d * v * dt; p.z += dz / d * v * dt; p.a += difAng(Math.atan2(dx, dz), p.a) * suave(12, dt); } }
      if (!p.sienta) p.y = mezcla(p.y, Ciudad.suelo(p.x, p.z), suave(14, dt)); p.g.visible = Math.hypot(p.x - camara.position.x, p.z - camara.position.z) < 170; if (!p.g.visible) continue; if (p.brinca > 0) p.brinca -= dt;
      p.g.position.set(p.x, p.y + (p.brinca > 0 ? Math.abs(Math.sin(p.brinca * 8)) * .5 : 0), p.z); p.g.rotation.y = p.a; animarPersona(p.g, v, dt, false); if (p.sienta) Lugares.pose(p.g); else if (p.llama || p.brinca > 0) { p.g.userData.bd.rotation.x = -2.7; p.g.userData.bd.rotation.z = Math.sin(tiempo * 9) * .4; } else p.g.userData.bd.rotation.z = 0;
    }
  }
  const puertaDe = v => { const [fx, fz] = ade(v); return [v.x - fz * 1.6, v.z + fx * 1.6]; }; // al lado de la acera

  // ---------- Marca del suelo y flecha ----------
  const marca = new THREE.Group(), flecha = cartel('⬇️', 2.6); { const aro = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 1.5, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0x9b5cff, transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false })), luz = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.6, 26, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xc79bff, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false })); aro.position.y = .8; luz.position.y = 13; marca.add(aro, luz); marca.visible = flecha.visible = false; }

  // ---------- Pasos que esperan al jugador ----------
  const enPie = () => !carro && !pasajero;
  function ir(s, q) {
    const X = q.acera ? s.ax : s.x, Z = q.acera ? s.az : s.z, r = q.r || 6.5; let nota = '';
    return { tipo: 'ir', X, Z, get texto() { return nota || q.texto; }, ico: q.ico, avance: q.avance,
      entra() { marca.position.set(X, Ciudad.suelo(X, Z), Z); marca.scale.set(r / 6.5, 1, r / 6.5); },
      paso(dt) {
        const o = carro || jugador, d = Math.hypot(X - o.x, Z - o.z), v = carro ? Math.hypot(carro.vx, carro.vz) : 0; marca.visible = true; marca.children[0].material.opacity = .4 + Math.sin(tiempo * 4) * .12; flecha.visible = d < 90; flecha.position.set(X, 6.4 + Math.sin(tiempo * 3) * .4, Z);
        nota = q.pie ? d < 30 && carro ? '🚶 Bájate: esto se hace a pie' : '' : T.v && carro !== T.v ? `Súbete otra vez ${T.o.ico}` : d < 20 && v > 3 ? '🛑 ¡Frena aquí!' : ''; if (q.sirena && carro === T.v) carro.sirena = .4;
        T.volver = !q.pie && T.v && carro !== T.v ? T.v : null; if (d < r && v < 2.4 && (q.pie ? enPie() : !T.v || carro === T.v)) { marca.visible = flecha.visible = false; if (carro) carro.vx = carro.vz = 0; Sonido.aro(); this.listo = true; }
      } };
  }
  const suben = l => ({ tipo: 'suben', quieto: true, t: 0, entra() { l.forEach((p, i) => { p.sienta = false; setTimeout(() => { if (T && T.v) { p.meta = puertaDe(T.v); p.al = () => { p.dentro = true; p.g.visible = false; Sonido.moneda(); }; } }, i * 260); }); }, paso(dt) { if ((this.t += dt) > 4.5) l.forEach(p => { p.dentro = true; p.g.visible = false; }); if (l.every(p => p.dentro)) { Sonido.puerta(); this.listo = true; } } });
  const bajan = (l, s) => ({ tipo: 'bajan', quieto: true, t: 0, entra() { Sonido.puerta(); }, paso(dt) {
    this.t += dt; l.forEach((p, i) => { if (p.dentro && this.t > i * .28) { p.dentro = false; [p.x, p.z] = puertaDe(T.v || jugador); p.y = Ciudad.suelo(p.x, p.z); p.meta = [s.ax + s.dx * (i * 1.4 - 3), s.az + s.dz * (i * 1.4 - 3)]; p.al = () => { p.llama = true; p.a = Math.atan2(s.x - p.x, s.z - p.z); p.fuera = 9; }; } }); if (this.t > l.length * .28 + .7) this.listo = true; } });
  const espera = (seg, f) => ({ tipo: 'espera', t: seg, paso(dt) { this.t -= dt; if (f) f(dt); if (this.t <= 0) this.listo = true; } });
  function toca(q) {
    let n = 0; return { tipo: 'toca', quieto: true, get texto() { return n >= q.n ? '¡Muy bien!' : `Toca ${q.ico} ${q.n - n} ${q.n - n === 1 ? 'vez' : 'veces'}`; }, ico: q.ico, avance: null,
      entra() { $('b-tarea').firstChild.textContent = q.ico; $('n-tarea').textContent = q.texto; ver('b-tarea', true); $('hud').classList.add('tocando'); J.soltar(); const este = this; $('b-tarea').onpointerdown = e => { e.preventDefault(); if (este.listo || !T || T.pasa !== este) return; n++; Sonido.tono(n % 7); q.cada(n / q.n, n); pintar(true); if (n >= q.n) { ver('b-tarea', false); $('hud').classList.remove('tocando'); Sonido.aro(); este.listo = true; } }; }, paso() {} };
  }
  function pregunta(q) {
    const paso = { tipo: 'pregunta', quieto: true, paso() {}, texto: 'Responde la pregunta', ico: q.ico, entra() {
      let fallos = 0; const mio = T; J.soltar(); $('ta-ico').textContent = q.ico; $('ta-quien').textContent = q.quien || ''; $('ta-texto').textContent = q.texto; $('ta-pie').textContent = ''; $('ta-pie').className = ''; const cortas = q.opciones.every(o => !o[0] && o[1].length < 8); $('ta-zona').className = cortas ? 'cortas' : q.opciones.length > 3 ? 'cuatro' : '';
      const cierra = () => { if (T !== mio || T.pasa !== paso) return; ver('tarea', false); paso.valor = !fallos; paso.listo = true; };
      $('ta-zona').replaceChildren(...revuelve(q.opciones.map((o, i) => [o, i])).map(([o, i]) => { const b = document.createElement('button'); b.className = 'opcion'; if (o[0]) b.append(Object.assign(document.createElement('em'), { textContent: o[0] })); b.append(o[1]); if (i === 0) b.dataset.bien = 1;
        b.onclick = () => { if (paso.listo || paso.va) return; if (i) { fallos++; b.disabled = true; Sonido.no(); $('ta-pie').textContent = uno(['Mmm, casi. ¡Prueba otra!', 'Esa no. ¡Tú puedes!', 'Piensa otra vez 🙂']); return; } b.classList.add('bien'); if (q.opciones.length === 1) return cierra(); paso.va = true; Sonido.estrella(); $('ta-pie').className = 'bien'; $('ta-pie').textContent = `✅ ${fallos ? 'Eso es.' : '¡Muy bien!'} ${q.por || ''}`; setTimeout(cierra, q.por ? 1700 : 900); }; return b; }));
      ver('tarea', true); $('tarea').firstElementChild.scrollTop = 0; } };
    return paso;
  }

  // Un minijuego de faenas.js. Paga según las estrellas y devuelve cuántas fueron (1 a 3)
  function faena(nombre, d) { const paso = { tipo: 'faena', quieto: true, paso() {}, texto: d.titulo, ico: d.ico, entra() { const mio = T; J.soltar(); Faena.abrir(nombre, d, nivel(T.id), q => { if (T !== mio || T.pasa !== paso) return; const n = Faena.estrellas(q); T.k.paga([3, 6, 9][n - 1]); paso.valor = n; paso.listo = true; }); } }; return paso; }

  // Un caso de la Academia (academia.js). Devuelve de 1 a 3 estrellas
  function caso(id) { const paso = { tipo: 'caso', quieto: true, paso() {}, texto: 'Resuelve el caso', ico: SABERES[id].ico, entra() { const mio = T; Academia.atender(id, n => { if (T !== mio || T.pasa !== paso) return; paso.valor = n; paso.listo = true; }); } }; return paso; }

  // ---------- Cosas que se ven: gatito en el árbol, fogata, basura, flores ----------
  function cosa(piezas, x, z, y = Ciudad.suelo(x, z)) { const m = new THREE.Mesh(juntar(piezas), matMate); m.position.set(x, y, z); m.castShadow = true; escena.add(m); T.cosas.push(m); return m; }
  const chorro = (x, y, z, h = 1.4) => { const o = T.v || jugador; for (let i = 0; i < 16; i++) { const d = T.v ? 3 : 1.3, X = o.x + al(-.2, .2), Z = o.z + al(-.2, .2), t = .7; J.Particulas.lanzar(X, o.y + d * .8, Z, (x - X) / t + al(-1, 1), (h + y - o.y - d * .8) / t + 6 * t, (z - Z) / t + al(-1, 1), uno([0x6fd0ff, 0xbfeaff, 0xffffff]), al(.15, .32), t, 12); } };
  function dibujo(que, s, datos) {
    const x = s.ax, z = s.az;
    if (que === 'gato') {
      cosa([{ g: new THREE.CylinderGeometry(.28, .4, 3.6, 8), p: [0, 1.8, 0], c: 0x7a4a32 }, bola(1.7, 0, 4.4, 0, 0x3f9b4f, 2), bola(1.2, 1.1, 3.9, .3, 0x4cb05d, 2), bola(1.2, -1.1, 4, -.2, 0x4cb05d, 2)], x, z); const g = crearMascota(uno(['michi', 'sombra'])), lado = [s.x - x, s.z - z].map(v => v / 5), Y = Ciudad.suelo(x, z); escena.add(g); T.cosas.push(g); g.rotation.y = Math.atan2(...lado); const pon = k => g.position.set(x + lado[0] * (1.3 + k * .8), Y + 4.6 * (1 - k), z + lado[1] * (1.3 + k * .8)); pon(0);
      const E = cosa([...[-.4, .4].map(X => caja(.12, 4.8, .12, X, 2.4, 0, 0xffd23f)), ...[0, 1, 2, 3, 4, 5].map(i => caja(.8, .1, .1, 0, .5 + i * .75, 0, 0xe0e6ef))], x + lado[0] * 1.5, z + lado[1] * 1.5); E.rotation.y = g.rotation.y; E.scale.y = .05; return { cada(k) { E.scale.y = Math.min(1, k * 2); if (k > .5) pon((k - .5) * 2); }, fin() { Sonido.animal('gato'); J.estallido(g.position.x, 1.6, g.position.z, [0xff70a6, 0xffffff, 0xffd23f], 18); J.aviso('🐱 ¡Miau! Gracias por bajarme'); } };
    }
    if (que === 'fuego') {
      cosa([0, 1, 2, 3].map(i => ({ g: new THREE.CylinderGeometry(.16, .16, 1.8, 7), r: [Math.PI / 2, i * .8, 0], p: [0, .2, 0], c: 0x7a4a32 })), x, z); const f = new THREE.Mesh(juntar([[0, 1.1, 0xff8c1a], [.4, .7, 0xff5a1f], [-.4, .8, 0xffc21a]].map(([X, h, c]) => ({ g: new THREE.ConeGeometry(.45, h * 1.6, 8), p: [X, .3 + h * .8, X * .4], c }))), new THREE.MeshBasicMaterial({ vertexColors: true })); f.position.set(x, Ciudad.suelo(x, z), z); escena.add(f); T.cosas.push(f); let k0 = 0; f.onBeforeRender = () => { const k = 1 - k0; f.scale.set(k, k * (.9 + Math.sin(tiempo * 14) * .14), k); };
      return { cada(k) { k0 = Math.min(.98, k); chorro(x, f.position.y, z, .8); Sonido.gesto('cara'); for (let i = 0; i < 5; i++) J.Particulas.lanzar(x, 1, z, al(-.6, .6), al(1.5, 3), al(-.6, .6), 0xdfe5ee, al(.3, .6), 1.2, -1); }, fin() { f.visible = false; J.aviso('💦 ¡Fogata apagada! El parque está a salvo'); } };
    }
    if (que === 'basura') {
      const l = [0, 1, 2, 3, 4].map(i => cosa([[caja(.8, .5, .6, 0, .25, 0, 0xc98850)], [bola(.42, 0, .4, 0, 0x3b4157, 1)], [{ g: new THREE.CylinderGeometry(.18, .18, .6, 9), r: [0, 0, 1.5], p: [0, .2, 0], c: 0x7cc8f0 }], [bola(.36, 0, .34, 0, 0xf4f1e8, 0)], [{ g: new THREE.CylinderGeometry(.2, .2, .4, 10), p: [0, .2, 0], c: 0xe5313f }]][i], x + s.dx * (i - 2) * 1.1 + al(-.2, .2), z + s.dz * (i - 2) * 1.1 + al(-.2, .2))); cosa([0x2fbf71, 0xffffff, 0x23252f].flatMap((c, i) => [caja(.9, 1.3, .9, (i - 1) * 1.15, .65, 0, c, null, .08), caja(1, .16, 1, (i - 1) * 1.15, 1.36, 0, 0x8b93a5, null, .05)]), x + s.dx * 5, z + s.dz * 5).rotation.y = s.a;
      return { cada(k, n) { const m = l[n - 1]; if (!m) return; m.visible = false; J.estallido(m.position.x, 1, m.position.z, [0x2fbf71, 0xffffff], 8, 3); }, fin() { J.aviso('✨ ¡Esta calle quedó limpia!'); J.estallido(x, 1.5, z, [0x2fbf71, 0xbdf3cf, 0xffffff], 18); } };
    }
    // flores: `sed` trae unas ya marchitas; `flores` siembra la fila de colores
    const col = datos || [0xffc21a, 0xff5c8a, 0xffffff, 0xffc21a, 0xff5c8a], cx = datos ? jugador.x + Math.sin(jugador.a) * 2.6 : x, cz = datos ? jugador.z + Math.cos(jugador.a) * 2.6 : z, ux = datos ? Math.cos(jugador.a) : s.dx, uz = datos ? -Math.sin(jugador.a) : s.dz;
    const F = col.map((c, i) => { const m = cosa([caja(1, .14, 1, 0, .05, 0, 0x7a5236, null, -1), { g: new THREE.CylinderGeometry(.05, .06, 1, 6), p: [0, .5, 0], c: 0x3f9b4f }, ...[0, 1, 2, 3, 4].map(k => bola(.17, Math.cos(k * 1.257) * .2, 1.1, Math.sin(k * 1.257) * .2, c, 1)), bola(.13, 0, 1.16, 0, c === 0xffc21a ? 0x7a4a32 : 0xffd23f, 1)], cx + ux * (i - (col.length - 1) / 2) * 1.05, cz + uz * (i - (col.length - 1) / 2) * 1.05); m.scale.y = .25; return m; });
    return { cada(k) { chorro(cx, Ciudad.suelo(cx, cz), cz, .6); Sonido.gesto('cara'); F.forEach(m => { m.scale.y = .25 + k * .85; }); }, fin() { J.estallido(cx, 1.6, cz, col, 20); J.aviso('🌸 ¡Qué bonitas quedaron!'); } };
  }

  // ---------- Lo que usa cada trabajo ----------
  const ayudas = () => ({
    get nivel() { return nivel(T.id); }, get jugador() { return carro || jugador; }, golpes: 0, dado, uno, mezcla: revuelve, parada, junto, persona, cosa, escena: dibujo, ir, suben, bajan, espera, toca, faena, caso, pregunta, aviso: t => J.aviso(t), cara: globo, camas: () => camasH,
    sitio(min, max, desde) { const o = desde ? { x: desde[0], z: desde[1] } : carro || jugador, l = revuelve(todas().filter(s => { const d = Math.hypot(s.x - o.x, s.z - o.z); return d > min && d < max; })); return l.find(s => libre(s) && !T.gente.some(p => Math.hypot(p.x - s.ax, p.z - s.az) < 25)) || junto(0, 0); },
    parques(n) { const o = carro || jugador; let x = o.x, z = o.z; const l = PARQUES.map(c => c.split(',').map(v => nodo(+v) + PASO / 2)), r = []; while (r.length < n && l.length) { l.sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z)); const q = l.shift(); [x, z] = q; r.push({ x: q[0], z: q[1] + 5, ax: q[0], az: q[1] + 5, dx: 1, dz: 0 }); } return r; },
    paga(n) { const p = Math.round(n * rango(T.id)[3]); T.ganado += p; J.ganar(p); Sonido.compra(); const o = carro || jugador; J.estallido(o.x, o.y + 3, o.z, [0xffc91f, 0xffe680], 10, 3); pintar(true); },
    // El café: se sirve al arrancar con pasajeros y al llegar paga según lo que quedó. Si manejó el robot, no hay premio
    viaje() { T.k.golpes = 0; Chofer.servir(); },
    llega() { const c = Chofer.beber(), n = c > .75 ? 4 : c > .4 ? 2 : 0; if (n) T.k.paga(n); return c < 0 ? '' : c > .75 ? '☕ ¡Ni una gota!' : c > .4 ? '☕ Casi lleno' : '☕ Se derramó: frena con tiempo'; },
    propina(nombre) { const taza = T.k.llega(), fin = taza ? ' · ' + taza : '', g = T.k.golpes; T.k.golpes = 0; if (g < 1) { T.k.paga(5); J.aviso(`😊 ${nombre}: «¡Qué viaje tan suave!»${fin}`); } else J.aviso(g > 3 ? `😵 ${nombre}: «¡Uf, cuántos golpes! Gracias»${fin}` : `🙂 ${nombre}: «¡Gracias por traerme!»${fin}`); },
    alegra(p, t) { globo(p, t); p.brinca = 1.6; p.fuera = 10; Sonido.gesto('cara'); J.estallido(p.x, 2.6, p.z, J.FIESTA, 12); },
    letrero(t, s) { const m = cosa([{ g: new THREE.CylinderGeometry(.08, .08, 3, 8), p: [0, 1.5, 0], c: 0xffffff }, caja(1.5, 1, .12, 0, 3.2, 0, 0x7a4fc9, null, .05), caja(3, .16, .8, 0, .6, 1.1, 0xc98850), caja(.16, .6, .7, 1.2, .3, 1.1, 0x3b4157), caja(.16, .6, .7, -1.2, .3, 1.1, 0x3b4157)], s.ax + s.dx * 3.6, s.az + s.dz * 3.6), c = cartel(t, 1.1); m.rotation.y = Math.atan2(s.x - s.ax, s.z - s.az); c.position.set(0, 4.3, 0); m.add(c); },
    paciente(c, cara) { const p = persona({ ax: c.px, az: c.pz, dx: 0, dz: 0, x: c.px, z: c.pz + 1 }); p.sienta = true; p.y = c.py; p.a = 0; globo(p, cara); return p; },
    cura(p, t) { globo(p, t); setTimeout(() => { if (!T || !T.gente.includes(p)) return; globo(p, '😊'); p.sienta = false; p.z += 1.6; p.y = .3; p.brinca = 1.2; Sonido.fanfarria(); J.estallido(p.x, 2.8, p.z, J.FIESTA, 14); setTimeout(() => { p.meta = [p.x, p.z + 26]; p.fuera = 6; }, 1300); }, 900); },
    correas(ids) { (T.mascotas || []).forEach(q => { J.borrar(q.g); escena.remove(q.hilo); q.hilo.geometry.dispose(); }); T.mascotas = ids.map((id, i) => { const g = crearMascota(id), hilo = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)), new THREE.LineBasicMaterial({ color: [0xee4266, 0x3a86ff, 0xffd23f][i] })); hilo.frustumCulled = false; escena.add(g, hilo); return { g, hilo, x: jugador.x - 1 - i, y: .2, z: jugador.z + 1, a: 0, lejos: 1.7 + i * 1.1 }; }); },
    corazones(t) { for (const q of T.mascotas || []) J.estallido(q.x, 1.8, q.z, [0xff70a6, 0xff3f7f, 0xffffff], 10, 3); if (t && T.mascotas && T.mascotas[0]) J.aviso(`${t} ¡Guau, gracias!`); }
  });
  function pasoMascotas(dt) {
    for (const q of T.mascotas || []) { q.g.visible = q.hilo.visible = enPie(); if (!q.g.visible) { q.x = (carro || jugador).x; q.z = (carro || jugador).z; continue; } seguirMascota(q, jugador.x, jugador.y, jugador.z, jugador.a, dt, q.lejos); const P = q.hilo.geometry.attributes.position; P.setXYZ(0, jugador.x + Math.cos(jugador.a) * .4, jugador.y + 1, jugador.z - Math.sin(jugador.a) * .4); P.setXYZ(1, q.g.position.x, q.g.position.y + .6, q.g.position.z); P.needsUpdate = true; }
  }

  // ---------- Paso a paso ----------
  function paso(dt) {
    if (!T) return; if (estorbado() || !J.jugando) return parar(); pasoGente(dt); pasoMascotas(dt); const p = T.pasa; if (!p) return;
    if (p.tipo === 'ir') { const s = T.volver || { x: p.X, z: p.Z }; if (!destino || destino.trabajo) { destino = { x: s.x, z: s.z, ico: p.ico, nombre: p.texto, trabajo: true }; } } else if (destino && destino.trabajo) destino = null;
    p.paso(dt); if (p.listo) { T.pasa = null; T.volver = null; seguir(p.valor); } pintar();
  }
  function pintar(ya) {
    if (!T || (!ya && --cuadroT > 0)) return; cuadroT = 6; const p = T.pasa; ver('trabajo', true); escribe('tr-ico', (p && p.ico) || T.o.ico); if (p && p.texto) escribe('tr-texto', p.texto); escribe('tr-gana', `${T.ganado} 🪙`);
    if (p && p.tipo === 'ir') { const s = T.volver || { x: p.X, z: p.Z }, o = carro || jugador; escribe('tr-lejos', Math.round(Math.hypot(s.x - o.x, s.z - o.z)) + ' m'); if (p.avance != null) $('tr-barra').style.width = Math.max(4, p.avance * 100) + '%'; } else escribe('tr-lejos', '');
  }
  return {
    RANGOS, construir, marcas, abrir, empezar, parar, paso, rango, nivel, get activo() { return T ? T.id : null; }, get estado() { return T; }, quieto: () => !!(T && T.pasa && T.pasa.quieto), golpe(f) { if (T && f > 6) T.k.golpes++; },
    // Para el mapa de la esquina
    marcaMapa: () => T && T.pasa && T.pasa.tipo === 'ir' ? [T.pasa.ico, T.pasa.X, T.pasa.Z] : null,
    preparar(j) { J = j; J.escena.add(marca, flecha); $('tb-cerrar').onclick = $('tb-listo').onclick = () => ver('trabajos', false); $('tb-mas').onclick = () => abrir(grupo); $('tr-salir').onclick = () => parar(); }
  };
})();
