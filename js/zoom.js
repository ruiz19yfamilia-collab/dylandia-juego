'use strict';
// 🔍 Acercar y alejar la vista: de primera persona hasta vista de pájaro. Dos dedos en la pantalla, la rueda del ratón o el botón 🔍.
// camara.js pregunta cuánto (Zoom.paso) y este archivo pone los ojos, esconde el muñeco propio y arma la cabina del vehículo.
const Zoom = (() => {
  const PI = Math.PI, X90 = PI / 2, CLAVE = 'dylandia-zoom', MAX = 3.2, MIN = .42, PASOS = [[0, '👀', 'Primera persona'], [.65, '🙂', 'Cerquita'], [1, '🎮', 'Normal'], [1.8, '🔭', 'Lejos'], [MAX, '🦅', 'Vista de pájaro']], ojos = {}, caja3 = new THREE.Box3(), dedos = new Map(), DIR = new THREE.Vector3();
  let J, quiere = 1, v = 1, alza = 0, dentro = 0, cab = null, cabTipo = '', tapado = null, sep = 0, base = 1, dicho = false;
  try { const n = parseFloat(localStorage.getItem(CLAVE)); if (n >= 0 && n <= MAX) quiere = v = n && Math.max(MIN, n); } catch (e) { /* sin permiso para guardar: queda en normal */ }
  const guarda = () => { try { localStorage.setItem(CLAVE, quiere.toFixed(2)); } catch (e) { /* igual sirve, solo no se recuerda */ } };
  // Se sale un momento de la primera persona cuando lo divertido es verse a uno mismo: piruetas, bailes, gestos y caídas
  const verse = (o, auto, truco) => truco || (!auto && (!!o.tum || !!Disco.miPaso() || (Gestos.activos.has('yo') && GESTOS[Gestos.activos.get('yo').id][0] === 'gesto')));
  function paso(dt, o, auto, truco) {
    let q = quiere; if (q < 1 && verse(o, auto, truco)) q = 1; if (Familia.estado) q = Math.min(q, 1.6); // desde muy arriba se verían los escondites
    v = Math.abs(q - v) < .002 ? q : mezcla(v, q, suave(q < .3 || v < .3 ? 9 : 6, dt)); dentro = 1 - lim(v / .34, 0, 1); if (!dentro) alza = 0; return v;
  }
  const lejos = f => f <= 1 ? f : f * f; // cuánto sube la cámara al alejarse
  // ---------- Primera persona ----------
  function ojo(auto) { if (!(auto.tipo in ojos)) { caja3.setFromObject(auto.g.userData.cuerpo || auto.g); ojos[auto.tipo] = lim((caja3.max.y - auto.y) * .8 || 1.6, 1.15, 3.6); } return ojos[auto.tipo]; }
  function mirar(dt, o, auto, T) { // mueve la cámara que ya puso camara.js hacia los ojos
    const k = dentro * dentro * (3 - 2 * dentro), u = !auto && o.g.userData, r = auto ? auto.g.rotation : null, sube = r ? -lim(r.x, -.6, .6) * .7 : 0, y = o.y + (auto ? ojo(auto) : (o.sentado && !o.sentado.vuelo ? 1.35 : o.sentado ? 2.3 : 1.74 * (u.alto || 1)) * T + (poco ? 0 : Math.sin((u.fase || 0) * 2) * .035 * (u.lleva || 0)));
    if (auto && cam.lib <= 0) alza = mezcla(alza, 0, suave(3, dt)); const p = alza + sube - (auto ? .05 : 0), c = Math.cos(p), g = cam.giro;
    camara.getWorldDirection(DIR); const x = o.x, z = o.z; camara.position.set(mezcla(camara.position.x, x, k), mezcla(camara.position.y, y, k), mezcla(camara.position.z, z, k));
    camara.lookAt(camara.position.x + mezcla(DIR.x, Math.sin(g) * c, k), camara.position.y + mezcla(DIR.y, Math.sin(p), k), camara.position.z + mezcla(DIR.z, Math.cos(g) * c, k)); if (auto && !poco) camara.rotateZ(lim(auto.dir || 0, -1, 1) * .02 * k);
    if (dentro > .5) tapado = auto ? auto.g : o.g; cabina(auto, y, sube, dentro > .9);
  }
  const cerca = n => { if (camara.near !== n) { camara.near = n; camara.updateProjectionMatrix(); } };
  // ---------- La cabina: tablero, volante y un patito que se mece ----------
  const clase = a => a.t.barco ? 'barco' : a.t.avion ? 'carro' : DOS_RUEDAS.includes(a.tipo) || a.g.userData.dos ? 'moto' : a.t.pro || a.tipo === 'formula' ? 'formula' : 'carro';
  function armar(q, c) {
    const g = new THREE.Group(), N = 0x22262f, G2 = 0x3a4152, C = new THREE.Color(c), osc = C.clone().multiplyScalar(.72).getHex(), pon = (l, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(juntar(l), matMate); m.position.set(x, y, z); g.add(m); return m; }, cil = (a, h, x, y, z, k, r, n = 12) => ({ g: new THREE.CylinderGeometry(a, a, h, n), p: [x, y, z], c: k, r }), aro = (R, a, k) => ({ g: new THREE.TorusGeometry(R, a, 8, 28), p: [0, 0, 0], c: k });
    if (q === 'moto') { g.gira = pon([cil(.035, 1.1, 0, 0, 0, 0x9aa3b5, [0, 0, X90]), cil(.055, .24, .5, 0, 0, N, [0, 0, X90]), cil(.055, .24, -.5, 0, 0, N, [0, 0, X90]), caja(.34, .22, .16, 0, .02, .16, c, null, .06), cil(.1, .06, 0, .02, .26, 0xfff3c4, [X90, 0, 0]), caja(.2, .1, .5, 0, -.24, .42, osc, null, .05)], 0, -.62, .74); g.eje = 'y'; return g; }
    if (q === 'barco') { pon([caja(1.5, .4, .3, 0, -.86, .95, 0x8a5a30, null, .06), caja(1.6, .06, .4, 0, -.64, .95, 0xc98d4e, null, .02)]); g.gira = pon([aro(.27, .035, 0x8a5a30), bola(.06, 0, 0, 0, 0xffc21a), ...[0, 1, 2].map(i => cil(.02, .74, 0, 0, 0, 0xc98d4e, [0, 0, i * PI / 3]))], 0, -.4, .74); g.eje = 'z'; return g; }
    if (q === 'formula') { pon([caja(.5, .24, 1.7, 0, -.78, 1.7, c, null, .1), caja(1.1, .2, .5, 0, -.8, .8, osc, null, .08), ...[1, -1].flatMap(s => [cil(.34, .32, s * .98, -.8, 1.9, 0x1d2027, [0, 0, X90], 20), caja(.6, .05, .06, s * .5, -.74, 1.8, N, null, -1)])]); g.gira = pon([caja(.42, .2, .05, 0, 0, 0, N, null, .05), caja(.16, .09, .02, 0, .02, -.03, 0x35e07a, null, -1), bola(.022, .14, .04, -.03, 0xff4d4d), bola(.022, -.14, .04, -.03, 0xffd23f)], 0, -.38, .66); g.eje = 'z'; return g; }
    pon([caja(2.1, .34, .42, 0, -.8, .98, G2, null, .1), caja(2.14, .07, .5, 0, -.61, .99, N, null, .03), caja(1.75, .16, 1.3, 0, -.86, 1.9, c, null, .07), ...[1, -1].map(s => caja(.08, 1.7, .1, s * 1.16, .1, .92, osc, [-.42, 0, 0], .03)), caja(2.5, .09, .3, 0, .84, .62, osc, null, .03)]);
    g.gira = pon([aro(.21, .028, N), cil(.05, .04, 0, 0, 0, c, [X90, 0, 0]), caja(.38, .04, .025, 0, 0, 0, N, null, -1), caja(.04, .2, .025, 0, -.1, 0, N, null, -1)], 0, -.4, .72); g.gira.rotation.x = .35; g.eje = 'z';
    g.pato = pon([bola(.07, 0, .05, 0, 0xffd23f, 2), bola(.05, 0, .13, .03, 0xffd23f, 2), caja(.04, .015, .05, 0, .12, .085, 0xff8a2b, null, -1), bola(.009, .025, .145, .07, N), bola(.009, -.025, .145, .07, N)], .56, -.57, .98); return g;
  }
  function cabina(auto, y, sube, se) {
    if (!auto || !se) { if (cab) cab.visible = false; return; } const q = clase(auto), c = auto.color ?? 0x3a86ff, id = q + c; if (id !== cabTipo) { quitar(); cab = armar(q, c); cabTipo = id; escena.add(cab); }
    cab.visible = true; cab.position.set(auto.x, y, auto.z); cab.rotation.set(-sube, auto.a, auto.g.rotation.z * .5, 'YXZ'); const d = auto.dir || 0; cab.gira.rotation[cab.eje] = cab.eje === 'y' ? -d * .45 : -d * 1.5; if (cab.pato) { cab.pato.rotation.z = Math.sin(tiempo * 7) * .1 * lim(Math.hypot(auto.vx, auto.vz) / 12, 0, 1) - d * .25; cab.pato.rotation.y = PI + Math.sin(tiempo * .7) * .3; }
  }
  function quitar() { if (cab) liberar(cab); cab = null; cabTipo = ''; }
  // El muñeco o el carro propio se esconde solo mientras se dibuja: el resto del juego lo sigue viendo
  function antes() { if (tapado) { if (!tapado.visible) tapado = null; else tapado.visible = false; } if (cab && !dentro) cab.visible = false; }
  function despues() { if (tapado) tapado.visible = true; tapado = null; if (cab) cab.visible = false; }
  // ---------- Escoger ----------
  const cual = () => PASOS.reduce((m, p, i) => Math.abs(p[0] - quiere) < Math.abs(PASOS[m][0] - quiere) ? i : m, 0);
  function pon(n, dice) { quiere = n < MIN ? 0 : Math.min(MAX, n); if (dice) { const p = PASOS[cual()]; J.aviso(`${p[1]} ${p[2]}${dicho ? '' : '. También con dos dedos'}`); dicho = true; } guarda(); }
  function sigue() { const i = cual(); Sonido.aro(); pon(PASOS[(i + PASOS.length - 1) % PASOS.length][0], true); } // de normal a cerca, a primera persona, y luego desde arriba
  const cambia = k => { const a = cual(); pon((quiere || .36) * k, false); if (cual() !== a && (cual() === 0 || a === 0)) J.aviso(`${PASOS[cual()][1]} ${PASOS[cual()][2]}`); };
  // Dos dedos sobre el mundo. Devuelve true si este toque es del zoom y no de mirar
  const mide = () => { const [a, b] = [...dedos.values()]; return Math.max(30, Math.hypot(a[0] - b[0], a[1] - b[1])); };
  function baja(e) { dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { sep = mide(); base = quiere || .36; } return dedos.size > 1; }
  function mueve(e) { const d = dedos.get(e.pointerId); if (!d) return false; const dy = e.clientY - d[1]; d[0] = e.clientX; d[1] = e.clientY; if (dedos.size < 2) { if (dentro > .9) alza = lim(alza + dy * .005, -1.1, 1.1); return false; } if (dedos.size === 2) { const a = cual(); quiere = base * sep / mide(); quiere = quiere < MIN ? 0 : Math.min(MAX, quiere); if (cual() !== a) J.aviso(`${PASOS[cual()][1]} ${PASOS[cual()][2]}`); } return true; }
  function sube(e) { const era = dedos.size > 1; dedos.delete(e.pointerId); if (era) { guarda(); if (dedos.size === 2) { sep = mide(); base = quiere || .36; } } return era; }
  return {
    PASOS, MAX, MIN, paso, lejos, mirar, cerca, antes, despues, baja, mueve, sube, pon, sigue, clase, armar, get valor() { return quiere; }, get dentro() { return dentro; },
    preparar(j) { J = j; $('b-zoom').onclick = sigue; $('lienzo').addEventListener('wheel', e => { e.preventDefault(); cambia(Math.exp(lim(e.deltaY, -120, 120) * .0022)); }, { passive: false }); addEventListener('blur', () => dedos.clear()); addEventListener('keydown', e => { if (!J.jugando || menuAbierto()) return; if (e.code === 'KeyV' && !e.repeat) sigue(); else if (['+', '='].includes(e.key)) cambia(.85); else if (e.key === '-') cambia(1.18); }); }
  };
})();
