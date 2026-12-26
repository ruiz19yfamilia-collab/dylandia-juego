'use strict';
// ⚽ Los parques: coger y lanzar cosas, canasta, arco de fútbol, lona enjabonada, trampolín y cáscaras de banano.
// Lo que se lanza o se patea lo ven todos los que están en ese mapa: viaja en el mensaje «cosa» (q: coge, lanza o mueve).
const Parque = (() => {
  const $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v), G0 = 20, RADIO_ARO = .78, ALTO_ARO = 3.25, ANCHO_ARCO = 5.2, FONDO = 1.5, ALTO_ARCO = 2.5, LONA = [18, 3.8], PAGA = 2, TOPE_DIA = 12;
  let J = null, mano = null, carga = -1, sube = 0, aros = [], arcos = [], lonas = [], cascaras = [], mallaC = null, grupo = null, yujuu = 0, toma = false, ojo = null, dibujado = ''; const o3 = new THREE.Object3D();
  const enParque = () => !Ciudad.circuito, puede = () => J.jugando && !J.vehiculo && !J.carrera && !J.jugador.sentado && !Pruebas.activo && !Policia.preso() && !J.volando() && J.jugador.g.visible;

  // ---------- Lo que hay en cada parque ----------
  const cil = (a, b, h, x, y, z, c, r, n = 14) => ({ g: new THREE.CylinderGeometry(a, b, h, n), p: [x, y, z], c, r });
  function armar() {
    if (grupo) liberar(grupo); grupo = null; aros = []; arcos = []; lonas = []; cascaras = []; mallaC = null; soltar(true); if (!enParque() || !PARQUES.length) return;
    grupo = new THREE.Group(); J.escena.add(grupo); const fijo = [], jabon = [], libre = (x, z, r) => !chocarCirculo(null, x, z, r, .2);
    for (const k of PARQUES) {
      const [i, j] = k.split(',').map(Number), cx = (nodo(i) + nodo(i + 1)) / 2, cz = (nodo(j) + nodo(j + 1)) / 2, y = Ciudad.suelo(cx + 3, cz + 20);
      // Busca el sitio con más espacio libre al frente: hay árboles distintos en cada parque
      const mejor = (xs, z, s, w, largo) => { let b = xs[0], m = -1; for (const x of xs) { let n = 0; for (let f = 1; f < largo; f += 1.5) for (const a of [-w, 0, w]) if (libre(cx + x + a, cz + z + s * f, .6)) n++; if (n > m) { m = n; b = x; } } return cx + b; };
      { const x = mejor([9, 11, 13], -20.6, 1, 1, 12), z = cz - 20.6; fijo.push(cil(.13, .16, 4.4, x, y + 2.2, z - .75, 0x3b4157), caja(2.7, 1.8, .12, x, y + 4.15, z - .55, 0xffffff, null, .04), caja(1.1, .8, .14, x, y + 3.9, z - .55, 0xee4266, null, -1), caja(.86, .56, .16, x, y + 3.9, z - .55, 0xffffff, null, -1), { g: new THREE.TorusGeometry(RADIO_ARO, .07, 8, 24).rotateX(PI2), p: [x, y + ALTO_ARO, z + .42], c: 0xff7a1a }); for (let n = 0; n < 10; n++) { const a = n * .628; fijo.push({ g: new THREE.CylinderGeometry(.02, .02, .85, 4), p: [x + Math.cos(a) * .62, y + ALTO_ARO - .42, z + .42 + Math.sin(a) * .62], c: 0xffffff, r: [Math.sin(a) * -.32, 0, Math.cos(a) * .32] }); } Ciudad.arboles.push({ x, z: z - .75, r: .2 }); aros.push({ x, y: y + ALTO_ARO, z: z + .42, tabla: z - .4 }); }
      { const x = mejor([-10, -7, -4, 0, 4, 7, 10], 20, -1, 2, 11), z = cz + 20, W = ANCHO_ARCO / 2; for (const s of [-1, 1]) { fijo.push(cil(.12, .12, ALTO_ARCO, x + s * W, y + ALTO_ARCO / 2, z, 0xffffff), cil(.05, .05, FONDO, x + s * W, y + .06, z + FONDO / 2, 0xffffff, [PI2, 0, 0], 8)); Ciudad.arboles.push({ x: x + s * W, z, r: .14 }); } fijo.push(cil(.12, .12, ANCHO_ARCO + .24, x, y + ALTO_ARCO, z, 0xffffff, [0, 0, PI2]), cil(.05, .05, ANCHO_ARCO, x, y + .06, z + FONDO, 0xffffff, [0, 0, PI2], 8)); const incl = Math.atan2(FONDO, ALTO_ARCO), L = Math.hypot(FONDO, ALTO_ARCO); for (let n = 0; n <= 12; n++) fijo.push({ g: new THREE.CylinderGeometry(.018, .018, L, 4), p: [x - W + n * ANCHO_ARCO / 12, y + ALTO_ARCO / 2, z + FONDO / 2], r: [-incl, 0, 0], c: 0xe8edf5 }); for (let n = 1; n < 7; n++) { const f = n / 7; fijo.push({ g: new THREE.CylinderGeometry(.018, .018, ANCHO_ARCO, 4), p: [x, y + ALTO_ARCO * (1 - f), z + FONDO * f], r: [0, 0, PI2], c: 0xe8edf5 }); } for (let n = 0; n < 10; n++) Ciudad.arboles.push({ x: x - W + n * ANCHO_ARCO / 9, z: z + FONDO + .1, r: .2 }); /* la malla detiene al muñeco */ arcos.push({ x, y, z, W, cx: x, vuelve: z - 7 }); }
      { const x = cx - 5, z = cz - 20.4; jabon.push(caja(LONA[0], .06, LONA[1], x, y + .05, z, 0x4fc3ff, null, -1), ...[-1.25, 0, 1.25].map(a => caja(LONA[0], .07, .5, x, y + .055, z + a, 0x9be2ff, null, -1)), ...[-1, 1].map(s => cil(.2, .2, LONA[0], x, y + .14, z + s * LONA[1] / 2, 0xff5fa2, [0, 0, PI2], 10))); lonas.push({ x, z, a: LONA[0] / 2, b: LONA[1] / 2 }); }
      { const x = cx + 20.4, z = cz + 1; fijo.push({ g: new THREE.TorusGeometry(1.55, .24, 8, 26).rotateX(PI2), p: [x, y + .42, z], c: 0x3ddc84 }, cil(1.45, 1.45, .08, x, y + .4, z, 0x2b2e3a, null, 24), ...[0, 1, 2, 3, 4, 5].map(n => cil(.07, .07, .42, x + Math.cos(n * 1.047) * 1.55, y + .2, z + Math.sin(n * 1.047) * 1.55, 0xffffff, null, 8))); Lugares.trampolines.push({ x, z, r: 1.55 }); }
      for (const [a, b] of [[-20, 5], [6, -9], [15, 21]]) { let x = cx + a, z = cz + b; for (let n = 0; n < 6 && !libre(x, z, .8); n++) x += 1.4; cascaras.push({ x, y, z, t: 0, a: a * b }); }
    }
    const m = new THREE.Mesh(juntar(fijo), matMate), l = new THREE.Mesh(juntar(jabon), new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 90, specular: 0xffffff })); m.castShadow = true; l.receiveShadow = true; grupo.add(m, l);
    mallaC = new THREE.InstancedMesh(juntar([...[0, 1, 2, 3].map(n => ({ g: new THREE.SphereGeometry(.3, 8, 6).scale(.42, .16, 1).translate(0, 0, .26).rotateY(n * PI2), p: [0, .09, 0], c: n % 2 ? 0xffd23f : 0xffe27a })), cil(.05, .08, .22, 0, .17, 0, 0x8a6a2a, null, 8)]), matMate, cascaras.length); mallaC.frustumCulled = false; grupo.add(mallaC); cascaras.forEach(pintarC); Rejilla.armar();
  }
  const PI2 = Math.PI / 2;
  function pintarC(c, i) { o3.position.set(c.x, c.y, c.z); o3.rotation.set(0, c.a, 0); o3.scale.setScalar(c.t > 0 ? .0001 : 1.25); o3.updateMatrix(); mallaC.setMatrixAt(i, o3.matrix); mallaC.instanceMatrix.needsUpdate = true; }

  // ---------- Coger y lanzar ----------
  const cerca = () => { if (!puede()) return null; const j = J.jugador; let m = null, d = 1.9; for (const b of Empujables.lista) { if (b.en || Math.abs(b.y - j.y - .5) > 1.5 || Math.hypot(b.vx, b.vz) > 9) continue; const q = Math.hypot(b.x - j.x, b.z - j.z); if (q < d) { d = q; m = b; } } return m; };
  const mensaje = (q, b, v) => { if (Red.yo() && Red.hayAmigos()) Red.enviar({ t: 'cosa', q, c: b.clase, i: b.i, v: v.map(n => Math.round(n * 100) / 100) }); };
  function coger(b, atrapo) {
    if (!b || b.en || mano) return false; Empujables.despertar(b); mano = b; b.en = 'yo'; b.tirada = 0; b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; carga = -1; Sonido.gesto('cara'); mensaje('coge', b, [b.x, b.y, b.z]);
    if (atrapo) { Sonido.aro(); J.estallido(b.x, b.y, b.z, [0xffd23f, 0xffffff], 10, 3); J.aviso('🙌 ¡La atrapaste!'); } return true;
  }
  function soltar(callado) { const b = mano; if (!b) return; mano = null; carga = -1; b.en = 0; b.libre = tiempo + .4; if (!callado) { const j = J.jugador; b.x = j.x + Math.sin(j.a); b.z = j.z + Math.cos(j.a); b.y = j.y + 1; b.mio = tiempo; mensaje('lanza', b, [b.x, b.y, b.z, 0, 0, 0]); } }
  const VMIN = 4, VMAX = 19, SUBE = 9, tiempoDe = (y0, y1) => { const q = SUBE * SUBE - 2 * G0 * (y1 - y0); return q > 0 ? (SUBE + Math.sqrt(q)) / G0 : 0; };
  // ¿A qué le está apuntando? Una canasta o un amigo que tenga al frente. Devuelve la fuerza justa para llegar
  function blanco() {
    const j = J.jugador, l = []; if (mano && mano.clase === 'balon') for (const a of aros) l.push({ x: a.x, y: a.y, z: a.z, que: 'aro' }); for (const o of Red.otros.values()) if (o.red && !o.auto && !o.pas && o.ciudad === Ciudad.id) l.push({ x: o.x, y: o.y + 1.2, z: o.z, que: 'amigo' });
    let m = null, mejor = .6; for (const q of l) { const dx = q.x - j.x, dz = q.z - j.z, d = Math.hypot(dx, dz), f = Math.abs(difAng(Math.atan2(dx, dz), j.a)); if (d < 2.5 || d > (q.que === 'aro' ? 12 : 15) || f > mejor) continue; const T = tiempoDe(j.y + 2, q.y); if (!T) continue; mejor = f; const v = d / T; m = { ...q, a: Math.atan2(dx, dz), v, justa: lim((v - VMIN) / (VMAX - VMIN), 0, 1) }; } return m;
  }
  function lanzar(f) {
    const b = mano, j = J.jugador; if (!b) return; const q = blanco(), pesa = 1 - Math.min(.45, b.C.p * 6), a = q ? q.a : j.a; let v = VMIN + (VMAX - VMIN) * f; if (q) { if (Math.abs(f - q.justa) < .15) v = q.v; j.a = q.a; } else v *= pesa; const sy = q ? SUBE : 5.5 + 2.5 * f;
    mano = null; carga = -1; b.en = 0; b.libre = tiempo + .5; b.x = j.x + Math.sin(a) * .3; b.z = j.z + Math.cos(a) * .3; b.y = j.y + 2; b.vx = Math.sin(a) * v; b.vz = Math.cos(a) * v; b.vy = sy; b.wx = Math.cos(a) * v * .5; b.wz = -Math.sin(a) * v * .5; b.mio = tiempo; b.tirada = 0; b.desde = [j.x, j.z]; b.vino = true;
    j.lanzo = .35; Sonido.salto(); mensaje('lanza', b, [b.x, b.y, b.z, b.vx, b.vy, b.vz]);
  }
  // Patear o golpear con el carro también se cuenta, para que todos vean la pelota en el mismo sitio
  function movi(b, ya) { b.mio = tiempo; b.desde = [J.jugador.x, J.jugador.z]; if (!ya && tiempo - (b.conto || -9) < .16) return; b.conto = tiempo; mensaje('mueve', b, [b.x, b.y, b.z, b.vx, b.vy, b.vz]); }
  function recibir(m) {
    const o = Red.otros.get(m.id), v = Array.isArray(m.v) ? m.v.map(Number) : [], b = Empujables.lista.find(q => q.clase === m.c && q.i === m.i); if (!o || o.ciudad !== Ciudad.id || !b || v.length < 3 || !v.every(Number.isFinite)) return;
    if (b === mano) { if (m.q !== 'coge' || m.id > Red.yo()) return; mano = null; carga = -1; } // los dos la cogieron a la vez: se la queda uno solo, el mismo en los dos teléfonos
    Empujables.despertar(b); if (m.q === 'coge') { if (b.en && b.en !== m.id && b.en < m.id && tiempo - b.enT < 1) return; b.enT = tiempo; b.en = m.id; b.vx = b.vy = b.vz = 0; return; } if (b.en && b.en !== m.id) return;
    b.en = 0; [b.x, b.y, b.z] = v; [b.vx, b.vy, b.vz] = v.length > 5 ? v.slice(3).map(n => lim(n, -40, 40)) : [0, 0, 0]; b.tirada = m.q === 'lanza' ? m.id : 0; b.mio = -99;
  }
  // Lo que alguien lleva en las manos (o en la cabeza, si es un cono)
  function enManos(b) {
    const yo = b.en === 'yo', p = yo ? J.jugador : Red.otros.get(b.en); if (!p || (!yo && (p.ciudad !== Ciudad.id || p.auto || p.pas))) { b.en = 0; b.vy = 0; return false; }
    const c = b.clase === 'cono', f = c ? 0 : .5 + b.C.r * .7, h = c ? 2.35 : 1.32; b.x = p.x + Math.sin(p.a) * f; b.z = p.z + Math.cos(p.a) * f; b.y = p.y + h + Math.abs(Math.sin((p.g.userData.fase || 0))) * .05; if (!b.C.rueda) b.q.setFromAxisAngle(o3.up, p.a); p.lleva = c ? 2 : 1; p.llevaT = tiempo; return true;
  }
  function pose(p, g) { const u = g.userData; if (p.llevaT !== undefined && tiempo - p.llevaT < .12 && !p.tum) { const a = p.lleva === 2 ? -2.75 : -1.45; u.bi.rotation.x = u.bd.rotation.x = a; u.bi.rotation.z = p.lleva === 2 ? .25 : .18; u.bd.rotation.z = -u.bi.rotation.z; } else if (p.lanzo > 0) { u.bi.rotation.x = u.bd.rotation.x = -3 + (.35 - p.lanzo) * 6; } }

  // ---------- Canastas y goles ----------
  function puntos(que, b, a) {
    Sonido.fanfarria(); J.estallido(a.x, a.y + .4, a.z, J.FIESTA, 30, 6); if (tiempo - (b.mio ?? -99) > 7) return J.aviso(que === 'aro' ? '🏀 ¡Canasta!' : '⚽ ¡GOOOL!'); const g = J.guardado, hoy = new Date().toLocaleDateString('sv'), m = g.parque && typeof g.parque === 'object' ? g.parque : g.parque = { canastas: 0, goles: 0 }; if (m.dia !== hoy) { m.dia = hoy; m.n = 0; }
    const d = b.desde ? Math.hypot(a.x - b.desde[0], a.z - b.desde[1]) : 0, lejos = d > 9; m[que === 'aro' ? 'canastas' : 'goles'] = (m[que === 'aro' ? 'canastas' : 'goles'] || 0) + 1; const p = m.n < TOPE_DIA ? PAGA + (lejos ? 1 : 0) : 0; m.n++; if (p) J.ganar(p); else J.guardar(); J.aviso(`${que === 'aro' ? '🏀 ¡CANASTA' : '⚽ ¡GOOOL'}${lejos ? ' DESDE LEJOS' : ''}!${p ? ` +${p} 🪙` : ' 🎉'}`);
  }
  // La llama empujables.js con cada cosa que se mueve. ay, az: dónde estaba antes
  function toca(b, ay, az) {
    if (b.clase !== 'balon') return;
    for (const a of aros) { if (Math.abs(b.x - a.x) > 2 || Math.abs(b.z - a.z) > 2.4) continue; if (b.vz < 0 && b.z - b.C.r < a.tabla && b.z > a.tabla - .6 && b.y > a.y - .2 && b.y < a.y + 2 && Math.abs(b.x - a.x) < 1.5) { b.z = a.tabla + b.C.r; b.vz *= -.45; Sonido.choque(.03, .5); } const h = Math.hypot(b.x - a.x, b.z - a.z); if (b.vy < 0 && ay >= a.y && b.y < a.y && h < RADIO_ARO + .1) { b.x = a.x; b.z = a.z; b.vx = b.vz = 0; b.vy = Math.max(b.vy, -5); puntos('aro', b, a); } else if (Math.abs(b.y - a.y) < .3 && h > RADIO_ARO * .8 && h < RADIO_ARO + b.C.r && b.vy < 0) { b.vy *= -.4; const k = h || 1; b.vx += (b.x - a.x) / k * 1.6; b.vz += (b.z - a.z) / k * 1.6; } }
    for (const a of arcos) { if (Math.abs(b.x - a.x) > a.W || b.y > a.y + ALTO_ARCO || b.z < a.z - 1 || b.z > a.z + FONDO + 1) continue; if (az <= a.z && b.z > a.z && !(b.gol > tiempo)) { b.gol = tiempo + 3; b.vuelve = tiempo + 2.2; b.arco = a; puntos('arco', b, a); } if (b.z > a.z + FONDO - .7) { b.z = a.z + FONDO - .7; b.vz *= -.1; b.vx *= .4; } }
    if (b.vuelve && tiempo > b.vuelve) { const a = b.arco; b.vuelve = 0; if (!b.en && b.z > a.z - .5) { J.estallido(b.x, b.y, b.z, [0xffffff], 8, 3); b.x = a.x; b.z = a.vuelve; b.y = a.y + 3; b.vx = b.vz = 0; b.vy = 1; } }
  }

  // ---------- Cada instante ----------
  function paso(dt) {
    const j = J.jugador; j.lanzo = Math.max(0, (j.lanzo || 0) - dt); if (mano && !puede()) soltar(!!J.vehiculo && !J.jugador.g.visible ? false : false); yujuu -= dt;
    if (mano && carga >= 0) { sube += dt / .85; carga = sube % 2 > 1 ? 2 - sube % 2 : sube % 2; }
    if (!mano && puede()) for (const b of Empujables.lista) if (b.tirada && b.tirada !== Red.yo() && !b.en && !b.duerme && Math.hypot(b.x - j.x, b.z - j.z) < 1.35 && Math.abs(b.y - j.y - 1.1) < 1.4) { coger(b, true); break; }
    if (grupo && puede() && !j.tum && j.piso) {
      const v = Math.hypot(J.ctl.x, J.ctl.y), fx = Math.sin(j.a), fz = Math.cos(j.a);
      if (v > .5) for (const [i, c] of cascaras.entries()) if (c.t <= 0 && Math.hypot(c.x - j.x, c.z - j.z) < .75 && Tropiezos.dar('sienta', fx * 8.5, fz * 8.5)) { c.t = 9; pintarC(c, i); J.estallido(c.x, c.y + .3, c.z, [0xffd23f, 0xffe27a], 8, 4); break; }
      if (v > .6) for (const l of lonas) if (Math.abs(j.x - l.x) < l.a && Math.abs(j.z - l.z) < l.b - .3 && Tropiezos.dar('panza', fx * 12.5, fz * 12.5)) { j.tum.roza = .55; if (yujuu <= 0) { yujuu = 8; J.aviso(uno(['🧼 ¡Yujuuu!', '🧼 ¡Qué panzazo!', '🧼 ¡A deslizarse!'])); } }
    }
    if (j.tum && j.tum.id === 'panza') { const l = lonas.find(l => Math.abs(j.x - l.x) < l.a && Math.abs(j.z - l.z) < l.b); if (!l) j.tum.roza = 5; }
    cascaras.forEach((c, i) => { if (c.t > 0 && (c.t -= dt) <= 0) { if (Math.hypot(c.x - j.x, c.z - j.z) < 4) c.t = 2; else pintarC(c, i); } });
    pintarBoton();
  }
  function pintarBoton() {
    const b = mano ? null : cerca(), si = !!mano || (!!b && $('b-puerta').classList.contains('oculto')); const q = mano ? blanco() : null, t = !si ? '' : mano ? `🤾|${q && q.que === 'aro' ? 'ENCESTAR' : q ? 'PASAR' : 'LANZAR'}` : '🤲|COGER'; toma = !!b; ojo = b;
    if (t !== dibujado) { dibujado = t; ver('b-coger', si); if (si) { const [i, n] = t.split('|'); $('n-coger-i').textContent = i; $('n-coger').textContent = n; } }
    const f = $('fuerza'); f.classList.toggle('oculto', carga < 0); if (carga >= 0) { f.style.setProperty('--f', carga); f.style.setProperty('--j', q ? q.justa : -1); f.classList.toggle('buena', !!q && Math.abs(carga - q.justa) < .15); }
  }
  function aprieta() { if (mano) { carga = 0; sube = 0; } else if (toma && ojo) coger(ojo); }
  function suelta() { if (mano && carga >= 0) { if (sube < .16) carga = .45; lanzar(carga); } }
  return {
    armar, paso, coger, soltar, lanzar, recibir, movi, enManos, pose, toca, aprieta, suelta, blanco, lleva: () => !!mano, get aros() { return aros; }, get arcos() { return arcos; }, get lonas() { return lonas; }, get cascaras() { return cascaras; }, get mano() { return mano; },
    preparar(j) { J = j; Motor.en('ciudad', armar); armar(); }
  };
})();
