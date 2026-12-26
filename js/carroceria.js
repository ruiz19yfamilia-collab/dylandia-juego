'use strict';
// Cómo se ve la carrocería según el daño: abolladuras, faro y vidrio rotos, parachoques colgando, capó levantado y puerta suelta.
// Funciona con cualquier vehículo: las piezas buscan dónde está la lata con un rayo, así que un carro nuevo no necesita nada especial.
const Carroceria = (() => {
  const NIVELES = [.12, .35, .6, .85], nivel = d => NIVELES.filter(n => (d || 0) >= n).length; // de 0 (sano) a 4
  const GOLPES = [null, [[.8, .8]], [[-.8, .9], [.9, -.3]], [[.1, 1], [-.9, -.7]], [[-.9, .1], [.6, -1], [.9, .4]]]; // dónde se hunde en cada nivel: [lado, largo], de -1 a 1
  const rayo = new THREE.Raycaster(), prueba = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), D = new THREE.Vector3(), H = new THREE.Vector3();
  function tocar(geo, x, y, z, dx, dy, dz) {
    prueba.geometry = geo; rayo.set(D.set(x, y, z), H.set(dx, dy, dz)); const h = rayo.intersectObject(prueba)[0]; if (!h) return null;
    const c = geo.attributes.color, i = h.face.a; return { x: h.point.x, y: h.point.y, z: h.point.z, n: h.face.normal, c: new THREE.Color(c.getX(i), c.getY(i), c.getZ(i)).getHex() };
  }
  // Hunde la lata cerca de un punto del carro (en sus propias medidas)
  function hundir(g, X, Z, f) {
    const u = g.userData, m = u.cuerpo.children[0]; if (!m || !m.geometry || !m.geometry.attributes.color) return;
    if (!u.sano) { u.sano = m.geometry; m.geometry = u.sano.clone(); }
    const p = m.geometry.attributes.position, o = u.sano.attributes.position, c = m.geometry.attributes.color, R = u.dos ? .7 : 1.5, tope = u.dos ? .14 : .55;
    for (let i = 0; i < p.count; i++) {
      const ox = o.getX(i), oy = o.getY(i), oz = o.getZ(i), d = Math.hypot(ox - X, (oy - .8) * .6, oz - Z); if (d > R) continue;
      const k = (1 - d / R) * Math.min(tope, f / 34) * (.65 + .35 * Math.sin(ox * 9 + oy * 13 + oz * 7)), h = Math.hypot(ox, oz) || 1;
      const nx = p.getX(i) - ox / h * k, nz = p.getZ(i) - oz / h * k; if (Math.hypot(nx - ox, nz - oz) < tope) { p.setX(i, nx); p.setZ(i, nz); p.setY(i, p.getY(i) - k * .15); }
      const s = 1 - k * .55; c.setXYZ(i, c.getX(i) * s, c.getY(i) * s, c.getZ(i) * s);
    }
    p.needsUpdate = c.needsUpdate = true;
  }
  function sanar(g) { // vuelve a la forma original
    const u = g.userData; if (!u.cuerpo) return; if (u.sano) { const m = u.cuerpo.children[0]; m.geometry.dispose(); m.geometry = u.sano; u.sano = null; }
    if (u.piezas) { u.cuerpo.remove(u.piezas); u.piezas.traverse(o => { if (o.geometry) o.geometry.dispose(); }); u.piezas = null; } u.sueltas = null; u.nivelD = 0; for (const r of u.ruedas) r.eje.rotation.z = 0;
  }
  function lucir(g, n) {
    const u = g.userData; if (!u.cuerpo || (u.nivelD || 0) === n) return; if (n < (u.nivelD || 0)) sanar(g); if (!n) return;
    const m0 = u.cuerpo.children[0], entera = u.sano || m0.geometry; if (!entera.boundingBox) entera.computeBoundingBox(); const B = entera.boundingBox, desde = u.nivelD || 0;
    for (let k = desde + 1; k <= n; k++) for (const [x, z] of GOLPES[k]) hundir(g, x * B.max.x, z * (z > 0 ? B.max.z : -B.min.z), 24); u.nivelD = n; const geo = m0.geometry; geo.boundingSphere = null; geo.boundingBox = null; // las piezas se apoyan en la lata ya hundida
    if (u.piezas) { u.cuerpo.remove(u.piezas); u.piezas.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    const P = u.piezas = new THREE.Group(), fijas = [], gris = 0x3b4157, hueco = 0x14161d; u.sueltas = []; u.cuerpo.add(P);
    // Una pieza suelta cuelga de su bisagra y tiembla al andar
    const suelta = (l, x, y, z, rx, ry, rz) => { const m = new THREE.Mesh(juntar(l), matCarro); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); P.add(m); u.sueltas.push({ m, x: rx, z: rz, k: u.sueltas.length * 2.1 }); };
    // Raspones a los lados
    for (const [s, z, y, a] of [[1, .5, .8, .25], [1, .15, .95, -.1], [-1, -.6, .85, .2], [-1, -.2, .7, -.3]].slice(0, n * 2)) { const h = tocar(geo, s * 5, u.dos ? .9 : y, z * (u.dos ? .5 : 1), -s, 0, 0); if (h && s * h.x > 0) fijas.push(caja(.02, .035, u.dos ? .2 : .6, h.x, h.y, h.z, 0xd9dde6, [a, 0, 0], -1), caja(.02, .025, u.dos ? .14 : .4, h.x, h.y - .1, h.z - .08, gris, [a, 0, 0], -1)); }
    if (!u.dos) {
      const ancho = Math.min(1.6, B.max.x * 1.5);
      { const h = tocar(geo, B.max.x * .6, .82, B.max.z + 2, 0, 0, -1); if (h && h.z > 0) { fijas.push({ g: new THREE.CylinderGeometry(.2, .2, .05, 9), r: [Math.PI / 2, 0, 0], p: [h.x, h.y, h.z + .01], c: hueco }); for (let i = 0; i < 3; i++) fijas.push(caja(.3, .025, .03, h.x, h.y, h.z + .04, 0xe9edf5, [0, 0, i * 1.05 + .3], -1)); } } // faro roto
      if (n >= 2) { const h = tocar(geo, 0, .52, B.max.z + 2, 0, 0, -1) || tocar(geo, 0, .8, B.max.z + 2, 0, 0, -1); if (h && h.z > 0) suelta([caja(ancho, .2, .16, -ancho / 2, 0, 0, 0xaab3c2, null, .06), caja(ancho * .5, .05, .18, -ancho / 2, .02, .01, gris, null, -1)], ancho / 2, h.y + .06, h.z + .1, 0, 0, .24); } // parachoques colgando
      if (n >= 2) { const h = tocar(geo, B.max.x * .28, B.max.y * .8, B.max.z + 2, 0, 0, -1); if (h) { const a = Math.atan2(h.n.y, Math.abs(h.n.z) || .01), l = []; for (let i = 0; i < 5; i++) l.push(caja(.5 - i * .05, .022, .02, Math.cos(i * 1.3) * .12, Math.sin(i * 1.3) * .12, 0, 0xffffff, [0, 0, i * 1.26], -1)); const m = new THREE.Mesh(juntar(l), matMate); m.position.set(h.x, h.y + Math.sin(a) * .03, h.z + .03); m.rotation.x = -a; P.add(m); } } // vidrio con grietas
      if (n >= 3) { const h = tocar(geo, 0, 9, B.max.z - .8, 0, -1, 0); if (h && h.y < B.max.y * .72) { suelta([caja(1.3, .06, .55, 0, 0, .27, h.c, null, -1), caja(1.3, .06, .5, 0, -.07, .75, h.c, [.35, 0, 0], -1)], 0, h.y + .06, h.z - .45, -.55, 0, .07); fijas.push(caja(1.1, .04, .8, 0, h.y + .01, h.z, hueco, null, -1), caja(.4, .16, .3, .15, h.y + .06, h.z, 0x7d8799, null, .04)); } else for (const s of [1, -1]) { const c = tocar(geo, s * 5, B.max.y * .45, -.5, -s, 0, 0); if (c && s * c.x > 0) fijas.push(caja(.05, .26, .95, c.x + s * .02, c.y, c.z, 0xf0b98a, [s * .6, 0, 0], .02), caja(.05, .26, .95, c.x + s * .03, c.y, c.z, 0xf0b98a, [-s * .6, 0, 0], .02), caja(.06, .2, .24, c.x + s * .04, c.y, c.z, 0xffe3c8, null, .02)); } } // capó levantado; los que no tienen capó llevan curitas
      if (n >= 4) { const h = tocar(geo, 5, .9, 0, -1, 0, 0); if (h && h.x > 0) { suelta([caja(.07, .62, .95, 0, 0, -.47, h.c, null, .03), caja(.09, .06, .2, .02, .1, -.75, 0xe9edf5, null, -1)], h.x + .05, h.y, .5, 0, -.6, -.08); fijas.push(caja(.04, .6, .9, h.x + .005, h.y, .03, hueco, null, -1)); } } // puerta suelta
      [[3, 0, .17], [4, 3, -.2]].forEach(([k, i, a]) => { if (u.ruedas[i]) u.ruedas[i].eje.rotation.z = n >= k ? a : 0; });
    }
    if (fijas.length) P.add(new THREE.Mesh(juntar(fijas), matMate));
  }
  // Las piezas sueltas tiemblan más rápido con la velocidad
  function temblar(g, vel, t) { for (const q of g.userData.sueltas || []) { const k = Math.min(.13, vel * .006) * Math.sin(t * 23 + q.k); q.m.rotation.x = q.x + k; q.m.rotation.z = q.z + k * .6; } }
  return { NIVELES, nivel, hundir, lucir, sanar, temblar };
})();
