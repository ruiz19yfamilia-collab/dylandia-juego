'use strict';
// 🎬 Escenas de película: la cámara se mueve sola, salen dos franjas negras y un letrero abajo. El mundo sigue andando detrás.
// Cine.empezar({ seg, camara(cam, t, k), textos: [[segundo, dibujo, nombre, texto]], paso(dt, t), fin }). Siempre se puede saltar.
const Cine = (() => {
  let C = null, J, dicho = -1; const activo = () => !!C;
  function empezar(c) {
    if (C) acabar(); C = { t: 0, textos: [], ...c }; dicho = -1; J.soltar(); ver('hud', false); $('cine').classList.remove('oculto'); decir();
  }
  function decir() {
    let i = -1; C.textos.forEach((q, k) => { if (C.t >= q[0]) i = k; }); if (i === dicho) return; dicho = i; const q = C.textos[i], p = $('ci-letrero'); p.classList.toggle('oculto', !q || !q[3]); if (!q || !q[3]) return;
    $('ci-ico').textContent = q[1]; $('ci-nombre').textContent = q[2]; $('ci-texto').textContent = q[3]; p.classList.remove('entra'); void p.offsetWidth; p.classList.add('entra');
  }
  function acabar() { if (!C) return; const f = C.fin; C = null; $('cine').classList.add('oculto'); ver('hud', true); cam.salta = true; if (J.jugando) J.botones(); if (f) Motor.cuidar('fin de la escena', f); }
  // La vista de la película (la usa la lista de vistas de juego.js)
  function pintar(dt) {
    if (!C) return; C.t += dt; const k = lim(C.t / C.seg, 0, 1); if (C.camara) C.camara(camara, C.t, k); if (Math.abs(camara.fov - (C.fov || 58)) > .1) { camara.fov = C.fov || 58; camara.updateProjectionMatrix(); }
    if (C.paso) Motor.cuidar('escena', C.paso, dt, C.t); if (C) { decir(); if (C.t >= C.seg) acabar(); }
  }
  // Movimiento que sirve para casi todo: dar la vuelta alrededor de un punto. En vertical se aleja un poco para que quepa
  const vuelta = (x, y, z, R, alto, a0, giro) => (c, t, k) => { const a = a0 + giro * k, r = R * (c.aspect < 1 ? 1.45 : 1); c.position.set(x + Math.sin(a) * r, Math.max(y + alto, Ciudad.suelo(x + Math.sin(a) * r, z + Math.cos(a) * r) + 1.2), z + Math.cos(a) * r); c.lookAt(x, y, z); seguirSol(x, z); };
  return { get activo() { return !!C; }, activa: activo, empezar, acabar, pintar, vuelta, preparar(j) { J = j; $('ci-saltar').onclick = () => { if (C && C.t > .7) { Sonido.aro(); acabar(); } }; } };
})();
