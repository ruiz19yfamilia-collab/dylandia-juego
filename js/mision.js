'use strict';
// 🧭 El motor de las misiones: una lista de pasos que se hacen uno detrás de otro. Lo usan la Historia (historia.js) y el reto del día (diario.js).
// Para una misión nueva no hay que programar: se escriben sus pasos. Cada paso es { t: tipo, m: mapa, … } y los tipos están en TIPOS.
//  habla {q, en, l}            hablar con alguien: q es quién (de `personas`), en: [x, z], l: lo que dice (una frase por letrero)
//  acertijo {q, en, x, op, ay} una pregunta: op[0] es la buena; ay es la ayuda si se equivoca
//  orden {q, en, x, l}         memoria: mirar los dibujos y decir en qué orden iban
//  junta {n, ico, que, en, r}  recoger cosas regadas alrededor de un punto
//  ruta {p, como, y}           pasar por los aros en orden y con reloj. como: pie, carro, barco, ruedas o avion (sin reloj)
//  busca {en: [[x, z]…], que}  encontrar algo escondido, con pistas de frío y caliente
//  acompana {q, de, a, x}      buscar a alguien perdido y llevarlo a un sitio
//  quieto {en, seg, x}         quedarse quieto dentro del círculo
//  altura {h, x}               subir o saltar hasta esa altura
const Mision = (() => {
  const VEL = { pie: 6, carro: 13, barco: 10, ruedas: 8 }; // metros por segundo, sin afán
  let J, M = null, e = null, espera = 0, hud = 0; const gente = new Map(), cosas = []; let amiga = null;
  const o = () => vehiculo() || jugador, dist = (x, z) => Math.hypot(o().x - x, o().z - z), con = t => String(t).replace(/\{n\}/g, J.guardado.nombre || 'amigo');
  const veloz = () => { const v = vehiculo(); return v ? Math.hypot(v.vx, v.vz) : 0; };
  // Está en otra cosa: la misión espera calladita
  const ocupado = () => !J.jugando || !!carrera || !!vuelo || !!Familia.estado || !!Trabajos.activo || Policia.preso() || Pruebas.activo || Olimpo.activo || Cine.activo || Buceo.activo;
  // Un sitio donde quepa una persona: ni dentro de una pared, ni en una loma, ni en la calle
  function libre(x, z, r = 1.1, acera = false) {
    for (let k = 0; k < 130; k++) {
      const a = k * 2.4, R = k ? 1.9 * Math.sqrt(k) : 0, X = x + Math.cos(a) * R, Z = z + Math.sin(a) * R, h = Ciudad.suelo(X, Z); if (Math.abs(X) > Ciudad.borde - 3 && !(Ciudad.vivo && Z > 0)) continue;
      if (acera && Ciudad.vivo && Math.abs(Z) < 250 && !Ciudad.enCuadra(X, Z)) continue; if (chocarCirculo(null, X, Z, r, h + .4)) continue; if ([[r, 0], [-r, 0], [0, r], [0, -r]].some(([p, q]) => Math.abs(Ciudad.suelo(X + p, Z + q) - h) > .55)) continue; return [X, Z, h];
    } return [x, z, Ciudad.suelo(x, z)];
  }

  // ---------- Dibujos ----------
  const claro = (c, op) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const quitar = g => { if (!g) return; g.traverse(q => { if (!q.isSprite && q.material && q.material.userData.mio) q.material.dispose(); }); liberar(g); };
  const pon = g => { J.escena.add(g); cosas.push(g); return g; }, mio = m => { m.userData.mio = true; return m; };
  function luz(x, y, z, c = 0xffe27a, r = 1) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 46, 14, 1, true).translate(0, 23, 0), mio(claro(c, .26))); m.position.set(x, y, z); m.onBeforeRender = (_, e, k) => { const w = m.matrixWorld.elements; m.material.opacity = .26 * lim((Math.hypot(k.position.x - w[12], k.position.z - w[14]) - r) / 5, 0, 1); }; return m; } // de muy cerca se borra: si no, pinta media pantalla
  function circulo(x, y, z, r, c) { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.CircleGeometry(r, 36).rotateX(-Math.PI / 2), mio(claro(c, .34))), b = new THREE.Mesh(new THREE.TorusGeometry(r, .16, 8, 40).rotateX(-Math.PI / 2), mio(claro(c, .9))); a.position.y = .12; b.position.y = .2; g.add(a, b); g.position.set(x, y, z); return g; }
  function aroG(p, sig, y, a) { const R = y ? 7.5 : 4.6, g = new THREE.Group(), m = new THREE.Mesh(new THREE.TorusGeometry(R, .42, 10, 36), mio(new THREE.MeshBasicMaterial({ color: 0xffd23f, toneMapped: false }))); m.position.y = y ? 0 : 2.2; g.add(m); g.position.set(p[0], y ? y : Math.max(0, Ciudad.suelo(p[0], p[1])), p[1]); g.rotation.y = a; return g; }
  // Las personas de la misión
  function persona(q, x, z) {
    const P = M.personas[q]; let v = gente.get(q); if (!v) { const g = P.crea(), c = cartel('💬', 1.5); c.position.y = P.alto || 3; g.add(c); v = { q, g, c, x, z, a: 0, t: Math.random() * 9 }; J.escena.add(g); gente.set(q, v); } v.x = x; v.z = z; v.y = Ciudad.suelo(x, z); v.sigue = false; return v;
  }
  function pasoGente(dt, ve) {
    for (const v of gente.values()) {
      v.g.visible = ve && !v.dentro && Math.hypot(v.x - camara.position.x, v.z - camara.position.z) < 150; v.t += dt; let vel = 0;
      if (v.sigue) { const p = o(), dx = p.x - v.x, dz = p.z - v.z, d = Math.hypot(dx, dz); v.dentro = !!vehiculo() && (v.dentro || d < 9); if (v.dentro) { v.x = p.x; v.z = p.z; } else if (d > 2.4) { vel = d > 26 ? 40 : Math.min(9.5, 2 + d * 1.2); v.x += dx / d * vel * dt; v.z += dz / d * vel * dt; } v.y = mezcla(v.y, p.y !== undefined && d < 5 ? Math.max(Ciudad.suelo(v.x, v.z), Math.min(p.y, Ciudad.suelo(v.x, v.z) + 1)) : Ciudad.suelo(v.x, v.z), suave(12, dt)); }
      const d = dist(v.x, v.z); if (d < 16) v.a += difAng(Math.atan2(o().x - v.x, o().z - v.z), v.a) * suave(6, dt); v.g.position.set(v.x, v.y + (v.g.userData.flota ? .35 + Math.sin(v.t * 2.2) * .16 : 0), v.z); v.g.rotation.y = v.a; if (v.g.userData.bd) { animarPersona(v.g, vel, dt, false); if (d < 13 && !vel) v.g.userData.bd.rotation.x = -2.6 + Math.sin(v.t * 9) * .35; }
      v.c.visible = !!e && e.quien === v.q && d > 3; v.c.position.y = (M && M.personas[v.q].alto || 3) + Math.sin(v.t * 3) * .12;
    }
  }
  // La estrellita que acompaña volando junto al hombro
  function pasoAmiga(dt, ve) {
    if (!M || !M.amiga) { if (amiga) { quitar(amiga); amiga = null; } return; } if (!amiga) { amiga = M.amiga(); amiga.scale.setScalar(.72); J.escena.add(amiga); amiga.position.set(o().x, o().y + 4, o().z); } amiga.visible = ve; const p = o(), v = !!vehiculo(), a = p.a - 1.75, k = suave(5, dt), t = tiempo;
    if (Math.hypot(amiga.position.x - p.x, amiga.position.z - p.z) > 40) amiga.position.set(p.x, p.y + 3, p.z); amiga.position.x = mezcla(amiga.position.x, p.x + Math.sin(a) * (v ? 2.4 : 1.4), k); amiga.position.z = mezcla(amiga.position.z, p.z + Math.cos(a) * (v ? 2.4 : 1.4), k); amiga.position.y = mezcla(amiga.position.y, p.y + (v ? 2.9 : 1.9) + Math.sin(t * 2.6) * .14, k); amiga.rotation.y = Math.atan2(camara.position.x - amiga.position.x, camara.position.z - amiga.position.z); amiga.rotation.z = Math.sin(t * 2) * .16;
    if (ve && Math.random() < .07) Particulas.lanzar(amiga.position.x, amiga.position.y - .2, amiga.position.z, al(-.3, .3), -.4, al(-.3, .3), 0xfff2a8, .09, .6, 0, true);
  }

  // ---------- Conversación: un letrero detrás de otro ----------
  function decir(q, l, fin) { const P = M.personas[q]; let i = 0; const sigue = () => { if (i >= l.length) return fin && fin(); const t = con(l[i++]); Dialogo.mostrar({ ico: P.ico, nombre: P.nombre, texto: t, ops: [[i < l.length ? 'Seguir' : '¡Listo!', sigue, i < l.length ? '' : 'activa']] }); }; sigue(); }
  const revuelve = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  function preguntar(p, bien) {
    const P = M.personas[p.q]; Dialogo.mostrar({ ico: P.ico, nombre: P.nombre, texto: con(p.x), ops: revuelve(p.op).map(t => [t, () => { if (t === p.op[0]) { Sonido.fanfarria(); return bien(); } Sonido.no(); if (M) M.fallos++; Dialogo.mostrar({ ico: P.ico, nombre: P.nombre, texto: '¡Casi! ' + con(p.ay || 'Piénsalo otra vez, tú puedes.'), ops: [['Intentar otra vez', () => preguntar(p, bien), 'activa']] }); }, 'igual']) });
  }
  function memoria(p, bien) {
    const P = M.personas[p.q]; Dialogo.mostrar({ ico: P.ico, nombre: P.nombre, texto: `${con(p.x)}  ${p.l.join('  ')}`, ops: [['¡Ya me lo sé!', () => { let i = 0; const va = () => { if (i >= p.l.length) { Sonido.fanfarria(); return bien(); } Dialogo.mostrar({ ico: P.ico, nombre: P.nombre, texto: `${i ? p.l.slice(0, i).join('  ') + '  ' : ''}¿Cuál va ${['primero', 'segundo', 'tercero', 'de cuarto', 'de quinto', 'de sexto'][i]}?`, ops: revuelve([...new Set(p.l)]).map(t => [t, () => { if (t === p.l[i]) { Sonido.tono(i + 2); i++; va(); } else { Sonido.no(); if (M) M.fallos++; Dialogo.mostrar({ ico: P.ico, nombre: P.nombre, texto: '¡Uy, ese no era! Míralos otra vez con calma.', ops: [['Volver a mirar', () => memoria(p, bien), 'activa']] }); } }, 'igual']) }); }; va(); }, 'activa']] });
  }

  // ---------- Los tipos de paso ----------
  // Cada uno: inicia(p, e) prepara, paso(p, e, dt) devuelve true al terminar, texto(p, e) y num(p, e) van en el letrero, meta(p, e) es a dónde lleva la flecha
  const charla = f => ({
    inicia(p, e) { const [x, z] = libre(p.en[0], p.en[1], 1.1, true); e.x = x; e.z = z; e.quien = p.q; persona(p.q, x, z); },
    paso(p, e) { if (e.fin) return true; if (e.hablando || dist(e.x, e.z) > (vehiculo() ? 8 : 4.6) || veloz() > 7 || J.menuAbierto() || Math.abs(o().y - Ciudad.suelo(e.x, e.z)) > 5) { if (e.hablando && !Dialogo.abierto() && !J.menuAbierto()) { if (++e.solo > 30) { e.hablando = false; e.solo = 0; } } else e.solo = 0; return false; } e.hablando = true; e.solo = 0; f(p, () => { e.fin = true; }); return false; },
    texto: p => p.hud || `Habla con ${M.personas[p.q].nombre}`, num: (p, e) => Math.round(dist(e.x, e.z)) + ' m', ico: p => M.personas[p.q].ico, meta: (p, e) => [e.x, e.z]
  });
  const TIPOS = {
    habla: charla((p, fin) => decir(p.q, p.l, fin)),
    acertijo: charla((p, fin) => preguntar(p, fin)),
    orden: charla((p, fin) => memoria(p, fin)),
    junta: {
      inicia(p, e) { e.l = []; for (let i = 0; i < p.n; i++) { const a = i * 2.4 + (p.g || 0), R = p.r * Math.sqrt((i + .7) / p.n), [x, z, y] = libre(p.en[0] + Math.cos(a) * R, p.en[1] + Math.sin(a) * R, .9); const g = new THREE.Group(), s = cartel(p.ico, 1.9); s.position.y = 1.3; g.add(s, luz(0, 0, 0, 0xffe27a, .35)); g.position.set(x, y, z); pon(g); e.l.push({ x, z, y, g, s }); } e.n = 0; if (p.seg) e.queda = p.seg; },
      paso(p, e, dt) {
        const R = vehiculo() ? 4.2 : 2.3, q = o(); for (const c of e.l) if (!c.ya) { c.s.position.y = 1.3 + Math.sin(tiempo * 3 + c.x) * .16; if (Math.hypot(q.x - c.x, q.z - c.z) < R && q.y - c.y < 4.5) { c.ya = true; c.g.visible = false; e.n++; Sonido.tono(Math.min(10, e.n + 1)); estallido(c.x, c.y + 1.4, c.z, FIESTA, 12, 4); } }
        if (p.seg && e.n) { e.queda -= dt; if (e.queda <= 0) { if (M.puntos) return true; Sonido.no(); J.aviso('⏱️ ¡Casi! Van otra vez, con más tiempo'); return 'otra'; } } return e.n >= p.n;
      },
      texto: p => `Recoge ${p.que}`, num: (p, e) => `${e.n}/${p.n}${p.seg ? ' ⏱️' + Math.ceil(e.queda) : ''}`, ico: p => p.ico, meta(p, e) { let m = null, d = 1e9; for (const c of e.l) if (!c.ya) { const k = dist(c.x, c.z); if (k < d) { d = k; m = [c.x, c.z]; } } return m; }
    },
    ruta: {
      inicia(p, e) { e.i = 0; e.l = p.p.map((q, i) => { const s = p.p[i + 1] || q, a = i < p.p.length - 1 ? Math.atan2(s[0] - q[0], s[1] - q[1]) : Math.atan2(q[0] - p.p[i - 1][0], q[1] - p.p[i - 1][1]), c = q[2] || p.y ? q : [...libreCalle(q, p.como), 0]; return { x: c[0], z: c[1], y: q[2] || p.y || 0, g: pon(aroG(c, s, q[2] || p.y || 0, a)) }; }); let L = 0; for (let i = 1; i < e.l.length; i++) L += Math.hypot(e.l[i].x - e.l[i - 1].x, e.l[i].z - e.l[i - 1].z); e.tope = p.como === 'avion' ? 0 : Math.round((L / VEL[p.como || 'pie'] * 1.45 + 6) * (M.calma = M.calma || 1)); e.va = 0; },
      paso(p, e, dt) {
        e.l.forEach((c, i) => { c.g.visible = i >= e.i && i < e.i + 3; const m = c.g.children[0]; m.material.color.set(i === e.i ? 0xffd23f : 0xffffff); m.scale.setScalar(i === e.i ? 1 + Math.sin(tiempo * 5) * .05 : .72); });
        if (e.i && e.tope) { e.va += dt; if (e.va > e.tope) { M.calma *= 1.35; M.fallos++; Sonido.no(); J.aviso('⏱️ ¡Casi lo logras! Otra vez, con más tiempo'); return 'otra'; } }
        const c = e.l[e.i]; if (dist(c.x, c.z) < (c.y ? 9 : 6.2) && (!c.y || Math.abs(o().y - c.y) < 11)) { e.i++; Sonido.tono(Math.min(10, e.i)); estallido(c.x, (c.y || Ciudad.suelo(c.x, c.z)) + 2.5, c.z, FIESTA, 14, 6); if (e.i === 1 && e.tope) J.aviso('⏱️ ¡Ya corre el tiempo!'); } return e.i >= e.l.length;
      },
      texto: (p, e) => p.como === 'carro' && !vehiculo() ? '🚗 Súbete a un carro y pasa por los aros' : p.como === 'barco' && !vehiculo() ? '⛵ Súbete a un barco y pasa por los aros' : p.como === 'avion' && !vehiculo() ? '🛩️ Súbete a un avión y pasa por los aros' : p.x || 'Pasa por los aros', num: (p, e) => `${e.i}/${e.l.length}${e.tope && e.i ? ' ⏱️' + Math.max(0, Math.ceil(e.tope - e.va)) : ''}`, ico: () => '⭕', meta: (p, e) => e.l[e.i] && [e.l[e.i].x, e.l[e.i].z]
    },
    busca: {
      inicia(p, e) { const q = p.en[Math.floor(Math.random() * p.en.length)], [x, z, y] = libre(q[0], q[1], .9); Object.assign(e, { x, z, y, ico2: '🧊' }); const g = new THREE.Group(), s = cartel(p.ico, 1.5); s.position.y = .9; g.add(s); g.position.set(x, y, z); e.g = pon(g); e.cx = p.en.reduce((a, b) => a + b[0], 0) / p.en.length; e.cz = p.en.reduce((a, b) => a + b[1], 0) / p.en.length; if (p.area) [e.cx, e.cz] = p.area; e.R = Math.max(30, ...p.en.map(b => Math.hypot(b[0] - e.cx, b[1] - e.cz) + 24)); },
      paso(p, e) { const d = dist(e.x, e.z); e.g.visible = d < 9; const k = d < 9 ? 3 : d < 22 ? 2 : d < 48 ? 1 : 0; if (k > (e.k || 0)) Sonido.tono(k * 2); e.k = k; return d < 2.6; },
      texto: (p, e) => `Busca ${p.que}: ${['🧊 Frío', '🌤️ Tibio', '♨️ ¡Caliente!', '🔥 ¡Te quemas!'][e.k || 0]}`, num: () => '', ico: p => p.icoHud || '🔎', meta: (p, e) => dist(e.cx, e.cz) > e.R ? [e.cx, e.cz] : null
    },
    acompana: {
      inicia(p, e) { const [x, z] = libre(p.de[0], p.de[1], 1.1, true), [a, b, y] = libre(p.a[0], p.a[1], 2, true); Object.assign(e, { x, z, a, b, quien: p.q }); e.v = persona(p.q, x, z); pon(circulo(a, y, b, 5, 0x3ddc84)); pon(luz(a, y, b, 0x3ddc84, 1.2)); },
      paso(p, e) { const v = e.v; if (!v.sigue) { if (!e.dicho && dist(v.x, v.z) < 5 && veloz() < 7 && !J.menuAbierto()) { e.dicho = true; decir(p.q, p.l, () => { v.sigue = true; e.quien = ''; }); } else if (e.dicho && !Dialogo.abierto() && !J.menuAbierto()) { v.sigue = true; e.quien = ''; } return false; } if (dist(e.a, e.b) < 7 && Math.hypot(v.x - e.a, v.z - e.b) < 9) { v.sigue = v.dentro = false; [v.x, v.z] = libre(e.a, e.b, 1); return true; } return false; },
      texto: (p, e) => e.v.sigue ? p.x : `Encuentra a ${M.personas[p.q].nombre}`, num: (p, e) => Math.round(e.v.sigue ? dist(e.a, e.b) : dist(e.v.x, e.v.z)) + ' m', ico: p => M.personas[p.q].ico, meta: (p, e) => e.v.sigue ? [e.a, e.b] : [e.v.x, e.v.z]
    },
    quieto: {
      inicia(p, e) { const [x, z, y] = libre(p.en[0], p.en[1], 2.4); Object.assign(e, { x, z, k: 0, px: 0, pz: 0 }); pon(circulo(x, y, z, 3.4, 0x7fe3ff)); pon(luz(x, y, z, 0x7fe3ff, .8)); },
      paso(p, e, dt) { const q = o(), mueve = Math.hypot(q.x - e.px, q.z - e.pz) / Math.max(dt, .001) > .6; e.px = q.x; e.pz = q.z; const n = Math.floor(e.k); if (dist(e.x, e.z) < 3.8 && !mueve && !vehiculo()) { e.k += dt; if (Math.floor(e.k) > n) Sonido.tono(n + 2); if (Math.random() < .3) Particulas.lanzar(q.x + al(-1.5, 1.5), q.y + .2, q.z + al(-1.5, 1.5), 0, 1.6, 0, 0x7fe3ff, .12, 1, 0, true); } else if (mueve) e.k = 0; return e.k >= p.seg; },
      texto: (p, e) => dist(e.x, e.z) < 3.8 ? p.x : 'Entra al círculo azul', num: (p, e) => dist(e.x, e.z) < 3.8 ? `${Math.floor(e.k)}/${p.seg}` : Math.round(dist(e.x, e.z)) + ' m', ico: () => '🧘', meta: (p, e) => [e.x, e.z]
    },
    altura: {
      inicia(p, e) { e.max = 0; }, paso(p, e) { const h = o().y; if (h > e.max) e.max = h; return h >= p.h; },
      texto: p => p.x, num: (p, e) => `${Math.floor(Math.max(0, e.max))}/${p.h} m`, ico: () => '☁️', meta: p => p.en || null
    }
  };
  // Los aros van donde se pueda pasar
  const libreCalle = (q, como) => como === 'carro' && Ciudad.vivo ? [q[0], q[1]] : como === 'barco' ? [q[0], q[1]] : libre(q[0], q[1], 2.2).slice(0, 2);

  // ---------- La misión ----------
  // d: { id, ico, titulo, pasos, i, personas, amiga, puntos, alPaso(i), alFin(estado), alSalir }
  function empezar(d) { parar(); /* seg y fallos: para saber qué tan bien salió */ M = { personas: {}, i: 0, seg: 0, fallos: 0, ...d }; e = null; espera = .2; pintar(); }
  function limpiar() { cosas.splice(0).forEach(quitar); for (const v of gente.values()) quitar(v.g); gente.clear(); if (destino && destino.mision) { destino = null; flechaD.visible = false; } e = null; }
  function parar() { if (!M) return; limpiar(); if (amiga) { quitar(amiga); amiga = null; } M = null; ver('mision', false); }
  const actual = () => M && M.pasos[M.i];
  function siguiente() {
    const d = M; cosas.splice(0).forEach(quitar); const antes = e; e = null; d.i++; d.calma = 1; espera = .5; if (destino && destino.mision) { destino = null; flechaD.visible = false; } if (d.alPaso) d.alPaso(d.i, antes); if (M !== d) return; if (d.i >= d.pasos.length) { ver('mision', false); if (d.alFin) d.alFin(antes); return; } if (d.pasos[d.i].m !== undefined && d.pasos[d.i].m !== Ciudad.id) Sonido.fanfarria(); pintar();
  }
  function paso(dt) {
    const ve = !!M && !ocupado(); pasoGente(dt, ve); pasoAmiga(dt, ve); if (!M) return; ver('mision', ve && !['trabajo', 'caza', 'info-carrera'].some(i => !$(i).classList.contains('oculto'))); if (!ve) { for (const g of cosas) g.visible = false; if (destino && destino.mision) { destino = null; flechaD.visible = false; } return; }
    const p = actual(); if (!p) return; if ((hud -= dt) < 0) { hud = .15; pintar(); } const aqui = !p.m || p.m === Ciudad.id; if (!aqui) return; if (p.t !== 'ruta') for (const g of cosas) if (!g.userData.visto) { g.visible = true; }
    if (!e) { if ((espera -= dt) > 0) return; e = { t: 0 }; Motor.cuidar('paso ' + p.t, TIPOS[p.t].inicia, p, e); }
    if (e.l && p.t === 'junta') for (const c of e.l) c.g.visible = !c.ya; e.t += dt; M.seg += dt; const r = TIPOS[p.t].paso(p, e, dt); if (r === 'otra') { cosas.splice(0).forEach(quitar); e = null; espera = 1.2; return; } if (r) return siguiente();
    const g = TIPOS[p.t].meta(p, e); if (!destino || destino.mision) { if (g) destino = { x: g[0], z: g[1], ico: TIPOS[p.t].ico(p), nombre: M.titulo, trabajo: true, mision: true }; else if (destino) { destino = null; flechaD.visible = false; } }
  }
  function pintar() {
    const p = actual(); if (!p) return; const aqui = !p.m || p.m === Ciudad.id, T = TIPOS[p.t]; escribe('mis-titulo', M.titulo); if (!aqui) { const N = Mapas.de(p.m) || CIUDADES[p.m]; escribe('mis-ico', '✈️'); escribe('mis-texto', `Toca aquí para volar a ${N.nombre}`); escribe('mis-num', ''); return; }
    if (!e) { escribe('mis-num', ''); return; } escribe('mis-ico', T.ico(p)); escribe('mis-texto', con(T.texto(p, e))); escribe('mis-num', T.num(p, e));
  }
  // Volar gratis al mapa donde sigue la misión
  function viajar() { const p = actual(); if (!p || !p.m || p.m === Ciudad.id || ocupado()) return false; J.soltar(); volar(p.m); return true; }
  function tocar() { if (!M) return; const p = actual(); if (p && p.m && p.m !== Ciudad.id) { const N = Mapas.de(p.m) || CIUDADES[p.m]; return Dialogo.mostrar({ ico: N.ico, nombre: M.titulo, texto: `La misión sigue en ${N.nombre}. ¿Volamos? El viaje es gratis.`, ops: [['✈️ ¡Volar!', viajar, 'activa'], ['Después']] }); } if (M.alTocar) M.alTocar(); }
  return {
    TIPOS, empezar, parar, paso, libre, viajar, decir, ocupado, circulo, luz, quitar, con, get activa() { return M; }, get estado() { return e; }, gente,
    // Para probar: da por hecho el paso de ahora
    saltar() { if (M && !Dialogo.abierto()) siguiente(); },
    preparar(j) { J = j; $('mis-cuerpo').onclick = tocar; $('mis-salir').onclick = () => { const d = M; if (!d) return; Sonido.aro(); parar(); if (d.alSalir) d.alSalir(); }; Motor.en('ciudad', limpiar); }
  };
})();
