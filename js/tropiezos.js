'use strict';
// 🤸 Física de los muñecos: tropezones, resbalones, panzazos, volteretas y empujones suaves. Nadie se hace daño: siempre se levantan solos y con risa.
// Una caída nueva: una fila en CAIDAS (cuánto dura, si se puede seguir moviendo y cómo se ve). Se empieza con Tropiezos.dar('nombre', vx, vz).
const Tropiezos = (() => {
  const S = Math.sin, PI = Math.PI, lomo = k => S(Math.min(1, Math.max(0, k)) * PI), entra = (k, a, b) => Math.min(1, k / a) * Math.min(1, (1 - k) / b);
  // u: brazos y piernas (bi, bd, pi, pd) · g: el muñeco entero · k: de 0 a 1, cuánto va · t: segundos
  const CAIDAS = {
    sienta: { dura: 1.25, libre: 0, ver(u, g, k, t) { const e = entra(k, .16, .3); g.rotation.x = -.42 * e; g.position.y += -.62 * e + lomo(k / .3) * .35; u.pi.rotation.x = -1.45 * e; u.pd.rotation.x = -1.2 * e; u.bi.rotation.x = -2.2 * e + S(t * 22) * .5 * e; u.bd.rotation.x = -2.2 * e - S(t * 22) * .5 * e; u.bi.rotation.z = -.5 * e; u.bd.rotation.z = .5 * e; } },
    panza: { dura: 1.5, libre: .25, ver(u, g, k, t) { const e = entra(k, .12, .22); g.rotation.x = 1.42 * e; g.position.y += .42 * e; g.rotation.z = S(t * 9) * .06 * e; u.bi.rotation.x = u.bd.rotation.x = -2.95 * e; u.pi.rotation.x = S(t * 17) * .35 * e; u.pd.rotation.x = -S(t * 17) * .35 * e; } },
    rueda: { dura: .62, libre: .7, ver(u, g, k) { const a = PI * 2 * k * k * (3 - 2 * k), e = entra(k, .2, .2), R = .62; g.rotation.x = a; g.position.y += R - R * Math.cos(a); g.position.x -= S(a) * R * S(g.rotation.y); g.position.z -= S(a) * R * Math.cos(g.rotation.y); u.pi.rotation.x = u.pd.rotation.x = -1.7 * e; u.bi.rotation.x = u.bd.rotation.x = -1.5 * e; } },
    tropieza: { dura: .75, libre: .6, ver(u, g, k, t) { const e = lomo(k); g.rotation.x = .5 * e; u.bi.rotation.x = -t * 17; u.bd.rotation.x = -t * 17 + PI; u.pi.rotation.x = S(t * 26) * 1.1 * e; u.pd.rotation.x = -S(t * 26) * 1.1 * e; } },
    tambalea: { dura: .7, libre: .55, ver(u, g, k, t) { const e = 1 - k; g.rotation.z = S(t * 15) * .3 * e; u.bi.rotation.z = -1.3 * e; u.bd.rotation.z = 1.3 * e; u.bi.rotation.x = S(t * 20) * .6 * e; u.bd.rotation.x = -S(t * 20) * .6 * e; } },
    aplasta: { dura: .45, libre: 1, ver(u, g, k) { const a = 1 - .42 * S(Math.min(1, k * 1.5) * PI) * (1 - k * .4); g.scale.set(1 + (1 - a) * .5, a, 1 + (1 - a) * .5); } }
  };
  const RISAS = ['¡Ups! 😄', '¡Ay, qué resbalón! 😂', '¡Pumba! Y arriba otra vez 💪', '¡Casi vuelo! 🤭'];
  let J = null, descanso = 0, empuje = 0;
  // Cuándo NO se cae nadie: en carreras, pruebas, juegos en que hay que quedarse quieto, con la policía detrás, nadando o en el aire con paracaídas
  const sinJuego = () => !J || !!J.vehiculo || !!J.carrera || Pruebas.activo || Policia.preso() || !!Trabajos.activo || J.volando(), quietos = () => { const f = Familia.estado; return !!f && ['j_semaforo', 'j_congela', 'j_escondidas'].includes(f.j); };
  // En estas pruebas del Gran Torneo sí hay empujoncitos con los robots y los amigos, pero nadie se cae
  const CHOCAN = ['grupos', 'pintura', 'colores'], enPrueba = () => Pruebas.activo && !!Pruebas.estado && Pruebas.estado.f === 'juega' && Pruebas.mi === 0 && CHOCAN.includes(Pruebas.estado.p);
  function dar(id, vx = 0, vz = 0, callado) {
    const C = CAIDAS[id], j = J && J.jugador; if (!C || !j || j.sentado || j.para || (sinJuego() && !(id === 'tambalea' && enPrueba()))) return false; if (j.tum && !(j.tum.id === 'tropieza' && id !== 'tropieza')) return false; if (id !== 'aplasta' && id !== 'tambalea' && (Policia.estrellas() > 0 || quietos())) return false;
    j.tum = { id, t: 0, dura: C.dura, vx, vz }; if (!callado) Red.enviar({ t: 'g', g: 't:' + id });
    if (id === 'sienta' || id === 'panza') { Sonido.resbala(); if (descanso <= 0) { descanso = 9; J.aviso(uno(RISAS)); } } else if (id === 'aplasta' || id === 'tambalea') Sonido.boing(.6); return true;
  }
  // A cuánto queda la palanca mientras se cae (1 = normal). Tocar SALTAR ayuda a levantarse más rápido
  function mando(j) { const c = j.tum; if (!c || Pruebas.activo) return 1; if (J.ctl.salto > 0 && CAIDAS[c.id].libre < .5) { J.ctl.salto = 0; if (c.id === 'sienta') c.t = Math.max(c.t, c.dura * .72); } return CAIDAS[c.id].libre; }
  function mover(j, dt) {
    descanso -= dt; const c = j.tum; if (!c) return; if ((Pruebas.activo && c.id !== 'tambalea') || j.sentado || J.vehiculo) { j.tum = null; return; }
    c.t += dt; if (c.t >= c.dura) { j.tum = null; return; } if (!c.vx && !c.vz) return;
    const px = j.x, pz = j.z; j.x += c.vx * dt; j.z += c.vz * dt; if (Ciudad.suelo(j.x, j.z) - j.y > .85) { j.x = px; j.z = pz; c.vx = c.vz = 0; } const f = Math.exp(-(c.roza || 2.6) * dt); c.vx *= f; c.vz *= f;
  }
  function ver(p, g, dt) { const c = p.tum; if (!c) return; if (p !== J.jugador && (c.t += dt) >= c.dura) { p.tum = null; return; } g.rotation.order = 'YXZ'; CAIDAS[c.id].ver(g.userData, g, Math.min(1, c.t / c.dura), c.t); }
  // El cuerpo se inclina en las curvas, se echa adelante al arrancar y atrás al frenar, como con un resorte
  function inercia(g, vel, dt) {
    const u = g.userData, a = g.rotation.y; if (u.ia === undefined || dt <= 0) { u.ia = a; u.iv = vel; u.lx = u.lz = u.sx = u.sz = 0; return; } const d = Math.min(dt, .04), giro = Math.atan2(S(a - u.ia), Math.cos(a - u.ia)) / d, ac = (vel - u.iv) / d; u.ia = a; u.iv += (vel - u.iv) * Math.min(1, d * 9);
    u.sz += ((lim(-giro * vel * .0055, -.24, .24) - u.lz) * 130 - u.sz * 13) * d; u.sx += ((lim(ac * .012, -.2, .16) - u.lx) * 130 - u.sx * 13) * d; u.lz += u.sz * d; u.lx += u.sx * d;
    g.rotation.order = 'YXZ'; g.rotation.x = Math.abs(u.lx) < .004 ? 0 : u.lx; g.rotation.z = Math.abs(u.lz) < .004 ? 0 : u.lz;
  }
  // Empujones suaves: cada teléfono mueve solo a su muñeco, así los dos se apartan un poquito
  function paso(dt) {
    empuje -= dt; const j = J.jugador, pr = enPrueba(); if ((sinJuego() && !pr) || j.sentado || !j.g.visible) return;
    if (pr) for (const b of Pruebas.bots.values()) { const dx = j.x - b.x, dz = j.z - b.z, d = Math.hypot(dx, dz) || .01; if (d > .9 || Math.abs(j.y - b.y) > 1.2) continue; j.x += dx / d * (.9 - d) * .6; j.z += dz / d * (.9 - d) * .6; if (empuje <= 0) { empuje = 1.6; recibir(b, 'tambalea'); dar('tambalea', dx / d * 2.2, dz / d * 2.2, true); } }
    for (const o of Red.otros.values()) {
      const sube = (o.y - (o.ya ?? o.y)) / Math.max(dt, .001); o.ya = o.y; if (!o.red || o.auto || o.pas || o.sen || o.ciudad !== Ciudad.id) continue; const dx = j.x - o.x, dz = j.z - o.z, dy = j.y - o.y, d = Math.hypot(dx, dz) || .01; if (d > .95 || Math.abs(dy) > 2.7) continue; const nx = dx / d, nz = dz / d;
      if (dy > .9) { if (j.vy > -1 || dy > 1.95) continue; j.vy = 10.5; j.y += .08; j.piso = false; Sonido.boing(1); J.estallido(j.x, j.y, j.z, [0xffffff, 0xffd23f], 8, 3); continue; } // ¡boing! sobre la cabeza del amigo
      if (dy < -.9) { if (sube < -.8 && empuje <= 0) { empuje = .8; dar('aplasta'); } continue; }
      if (quietos()) continue; j.x += nx * (.95 - d) * .5; j.z += nz * (.95 - d) * .5; const f = o.vx * nx + o.vz * nz; if (f > 4.5 && empuje <= 0) { empuje = 1.6; dar('tambalea', nx * f * .55, nz * f * .55); }
    }
    if (j.tum && j.tum.id === 'panza' && Math.random() < dt * 30) J.Particulas.lanzar(j.x + al(-.5, .5), j.y + .2, j.z + al(-.5, .5), al(-1, 1), al(1, 2.4), al(-1, 1), uno([0xffffff, 0xbfeaff, 0xffd9ec]), al(.12, .26), al(.5, 1), 2);
  }
  function recibir(o, id) { const C = Object.prototype.hasOwnProperty.call(CAIDAS, id) && CAIDAS[id]; if (C) o.tum = { id, t: 0, dura: C.dura, vx: 0, vz: 0 }; }
  // Al caer de muy alto se da una voltereta
  const aterriza = (j, v) => { if (v < -11.5 && Math.hypot(J.ctl.x, J.ctl.y) > .4) dar('rueda', S(j.a) * 3, Math.cos(j.a) * 3); };
  return { CAIDAS, dar, mando, mover, ver, inercia, paso, recibir, aterriza, get descansa() { return empuje; }, preparar(j) { J = j; Motor.en('ciudad', () => { j.jugador.tum = null; }); } };
})();
