'use strict';
// 🧭 La guía para llegar a un lugar: un camino de luz por el suelo que sigue las calles, una flecha grande, un rayo en la llegada y un botón en la orilla cuando queda atrás.
// Lee `destino` (mapa.js). Un juego que quiera guiar sin marcar un destino llama a Guia.hacia(x, z, dibujo) en cada paso.
// Todo se mueve en cada cuadro y con suavidad: si se moviera con el panel (10 veces por segundo), parecería que titila.
const Guia = (() => {
  const SEP = 4.2, MAXIMO = 20, VISTA = 74, ROSA = 0xff3fa4, NIVEL_MAR = .25;
  let cosas = null, otra = null, R = null, largo = 0, avance = 0, espera = 0, fin = null, gira = 0, ya = false, alto = 0, sale = 0, aire = 0, ico = '', orilla = 0, piso = 0;
  const v3 = new THREE.Vector3(), eje = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), ARRIBA = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), esc = new THREE.Vector3(), pos = new THREE.Vector3();
  const suelo = (x, z) => Math.max(Mapas.agua() ? NIVEL_MAR : 0, Ciudad.suelo(x, z));

  // ---------- Figuras ----------
  // Una punta de flecha acostada que mira hacia +z
  function plana(l, c, y, alto = 0) { const f = new THREE.Shape(); l.forEach(([a, b], i) => f[i ? 'lineTo' : 'moveTo'](a, -b)); f.closePath(); const g = alto ? new THREE.ExtrudeGeometry(f, { depth: alto, bevelEnabled: false }) : new THREE.ShapeGeometry(f); return { g, r: [-Math.PI / 2, 0, 0], p: [0, y, 0], c }; }
  const FLECHA = [[0, 1.7], [1.15, .25], [.48, .25], [.48, -1.2], [-.48, -1.2], [-.48, .25], [-1.15, .25]], crece = (l, k) => l.map(([a, b]) => [a + Math.sign(a) * k, b + (b > 1 ? k * 1.7 : b < 0 ? -k : -k * .9)]);
  // La flecha grande, con borde blanco. En las carreras no sale ninguna
  function flechaLinda(c) { const m = new THREE.Mesh(juntar([plana(crece(FLECHA, .2), new THREE.Color(c).multiplyScalar(.45).getHex(), -.3, .22), plana(crece(FLECHA, .2), 0xffffff, -.07, .1), plana(FLECHA, c, .04, .08)]), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false, fog: false })); m.frustumCulled = false; m.visible = false; escena.add(m); return m; }
  // La pone encima de la cabeza, mirando a `a`, inclinada hacia la cámara: adelante se ve hacia arriba y atrás hacia abajo
  function apunta(m, o, a, y, tam = 1) { eje.setFromMatrixColumn(camara.matrixWorld, 0); eje.y = 0; eje.normalize(); qa.setFromAxisAngle(eje, .8); qb.setFromAxisAngle(ARRIBA, a); m.quaternion.copy(qa).multiply(qb); m.position.set(o.x, y + Math.sin(tiempo * 3.2) * .1, o.z); m.scale.setScalar(tam); if (Zoom.dentro > .5) { m.position.set(o.x + Math.sin(cam.giro) * 7, camara.position.y + 1.7 + Math.sin(tiempo * 3.2) * .06, o.z + Math.cos(cam.giro) * 7); m.scale.setScalar(tam * .6); } } // en primera persona va al frente, donde se ve
  function armar() {
    const V = k => [[0, 1.6 + k * 1.6], [1.35 + k, -.2 + k * .4], [1.35 + k, -1.75 - k * 1.3], [0, .05 - k * 1.3], [-1.35 - k, -1.75 - k * 1.3], [-1.35 - k, -.2 + k * .4]];
    const claro = mas => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, ...mas });
    const camino = new THREE.InstancedMesh(juntar([plana(V(.14), 0xffffff, 0), plana(V(0), ROSA, .03)]), claro({ opacity: .92 }), MAXIMO); camino.frustumCulled = false; camino.renderOrder = 2;
    const rayo = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 18, 1, true).translate(0, .5, 0), new THREE.MeshBasicMaterial({ color: 0xff7fc4, transparent: true, opacity: .5, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, map: G.tex(4, 128, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.45, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,1)'); x.clearRect(0, 0, w, h); x.fillStyle = q; x.fillRect(0, 0, w, h); }) }));
    const aro = new THREE.Mesh(new THREE.RingGeometry(3.1, 3.7, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: ROSA, transparent: true, opacity: .85, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
    cosas = { camino, rayo, aro, marca: null, flecha: flechaLinda(ROSA) }; for (const m of [camino, rayo, aro]) { m.visible = false; m.frustumCulled = false; escena.add(m); }
  }
  function ponerMarca(t) { if (ico === t && cosas.marca) return; ico = t; if (cosas.marca) liberar(cosas.marca); const s = cosas.marca = cartel(t, 3); s.material.depthTest = false; s.material.transparent = true; s.renderOrder = 6; escena.add(s); $('gb-ico').textContent = t; }

  // ---------- El recorrido ----------
  const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function despejado(a, b) { const n = Math.ceil(d2(a, b) / 2); for (let i = 1; i < n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; if (Rejilla.cerca(x, z).edificios.some(e => e.alto > 1 && x > e.x0 - .5 && x < e.x1 + .5 && z > e.z0 - .5 && z < e.z1 + .5)) return false; } return true; }
  // Entrada a la calle más cercana: el punto y las dos esquinas que tiene a los lados
  function calle(p) {
    const x = lim(p[0], -MITAD, MITAD), z = lim(p[1], -MITAD, MITAD), u = (x + MITAD) / PASO, v = (z + MITAD) / PASO, i = Math.round(u), j = Math.round(v);
    return Math.abs(u - i) < Math.abs(v - j) ? { p: [nodo(i), z], n: [[i, Math.floor(v)], [i, Math.min(NODOS - 1, Math.floor(v) + 1)]], eje: 0, k: i } : { p: [x, nodo(j)], n: [[Math.floor(u), j], [Math.min(NODOS - 1, Math.floor(u) + 1), j]], eje: 1, k: j };
  }
  // Devuelve los puntos por donde pasa el camino. En la ciudad va por las calles; en los demás mapas, derecho
  function trazarRuta(a, b, libre) {
    if (!libre || (d2(a, b) < 45 && despejado(a, b))) return [a, b];
    if (Barrio.esta(...a) || Barrio.esta(...b)) return Barrio.ruta(a, b, (p, q) => trazarRuta(p, q, true)); const A = calle(a), B = calle(b); let mejor = null, L = 1e9; if (A.eje === B.eje && A.k === B.k) return [a, A.p, B.p, b];
    for (const m of A.n) for (const n of B.n) for (const giro of [0, 1]) { const P = [nodo(m[0]), nodo(m[1])], Q = [nodo(n[0]), nodo(n[1])], C = giro ? [P[0], Q[1]] : [Q[0], P[1]], l = [a, A.p, P, C, Q, B.p, b]; let s = 0, vueltas = 0; for (let i = 1; i < l.length; i++) s += d2(l[i - 1], l[i]); if (d2(P, C) > 1 && d2(C, Q) > 1) vueltas = 6; if (s + vueltas < L) { L = s + vueltas; mejor = l; } }
    return mejor;
  }
  function medirRuta(l) { const p = l.filter((q, i) => !i || d2(q, l[i - 1]) > .5); if (p.length < 2) p.push([p[0][0] + .6, p[0][1]]); let s = 0; return p.map((q, i) => (s += i ? d2(q, p[i - 1]) : 0, { x: q[0], z: q[1], s })); }
  function en(s) { let i = 1; while (i < R.length - 1 && R[i].s < s) i++; const a = R[i - 1], b = R[i], k = lim((s - a.s) / (b.s - a.s || 1), 0, 1); return [a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k]; }
  // En qué parte del camino va, y qué tan lejos quedó de él
  function donde(o) { let m = 1e9, s = avance; for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i], L = b.s - a.s || 1, k = lim(((o.x - a.x) * (b.x - a.x) + (o.z - a.z) * (b.z - a.z)) / (L * L), 0, 1), d = Math.hypot(a.x + (b.x - a.x) * k - o.x, a.z + (b.z - a.z) * k - o.z) + Math.max(0, avance - 12 - a.s - k * L) * .2; if (d < m) { m = d; s = a.s + k * L; } } avance = s; return m; }

  // ---------- En cada cuadro ----------
  function esconder() { if (!cosas || !ya) return; ya = false; R = null; sale = aire = 0; for (const k of ['camino', 'rayo', 'aro', 'flecha', 'marca']) if (cosas[k]) cosas[k].visible = false; if (orilla) { orilla = 0; ver('guia-orilla', false); } }
  function paso(dt) {
    const T = destino || otra; otra = null; if (!T || carrera || vuelo || pasajero && !pasajero.auto || Cine.activo || Buceo.activo || !(Ciudad.libre() || MegaPista.aqui())) return esconder(); if (!cosas) armar();
    const v = vehiculo(), o = v || jugador, d = Math.hypot(T.x - o.x, T.z - o.z), base = suelo(o.x, o.z), arriba = o.y - base > 5, ciudad = !Ciudad.circuito; ponerMarca(T.ico || '⭐'); if (!ya) { ya = true; gira = Math.atan2(T.x - o.x, T.z - o.z); alto = o.y; piso = suelo(T.x, T.z); }
    // El camino se vuelve a trazar solo si el destino cambió o si se salió de él
    espera -= dt; const movio = !fin || Math.hypot(fin[0] - T.x, fin[1] - T.z) > 2.5; if (!R || (espera <= 0 && (movio || donde(o) > 13))) { R = medirRuta(trazarRuta([o.x, o.z], [T.x, T.z], ciudad && !arriba)); largo = R[R.length - 1].s; avance = 0; espera = .6; if (!fin || Math.hypot(fin[0] - T.x, fin[1] - T.z) > 25) sale = 0; fin = [T.x, T.z]; piso = suelo(T.x, T.z); } else donde(o);
    sale = Math.min(1, sale + dt * 1.6); aire = mezcla(aire, arriba ? 1 : 0, suave(3, dt)); alto = mezcla(alto, o.y, suave(14, dt)); if (Math.abs(alto - o.y) > 6) alto = o.y;
    // Camino de luz: las puntas están amarradas al destino y corren hacia él, así no tiemblan cuando uno se mueve
    const n = Calidad.hoy.fino ? MAXIMO : 11, sep = Calidad.hoy.fino ? SEP : SEP * 1.6, falta = largo - avance, corre = tiempo * 5 % sep, tam = v ? 1.15 : .72, c = cosas.camino; let k = 0;
    for (let i = Math.floor(falta / sep) + 1; i >= 0 && k < n; i--) {
      const s = largo - i * sep + corre, q = s - avance; if (q < 3.5 || q > VISTA || s > largo - 2.5) continue; const [x, z] = en(s), [x2, z2] = en(s + 1.6), [x1, z1] = en(s - 1.6), f = Math.min(1, (q - 3.5) / 3, (VISTA - q) / 24, (largo - 2.5 - s) / 3) * sale * (1 + Math.max(0, Math.sin(tiempo * 5 - i * .9)) * .16);
      const y = mezcla(suelo(x, z) + .16, mezcla(o.y - 1.4, piso + 3, lim(q / Math.max(1, falta), 0, 1)), aire); pos.set(x, y, z); qa.setFromAxisAngle(ARRIBA, Math.atan2(x2 - x1, z2 - z1)); esc.setScalar(Math.max(.001, f) * tam); c.setMatrixAt(k++, M.compose(pos, qa, esc));
    }
    c.count = k; c.visible = k > 0; c.instanceMatrix.needsUpdate = true;
    // La flecha apunta un poco más adelante en el camino; de cerca, al destino
    const [ax, az] = arriba || falta < 12 ? [T.x, T.z] : en(avance + (v ? 16 : 9)); gira += difAng(Math.atan2(ax - o.x, az - o.z), gira) * suave(7, dt); cosas.flecha.visible = d > 9; apunta(cosas.flecha, o, gira, alto + (v ? 4.5 : 3.7), lim((d - 9) / 5, .01, 1) * sale * (v ? .95 : .72));
    // La llegada: rayo, aro y dibujo. Los trabajos y misiones ya tienen su propia marca en el suelo
    const lejos = lim((d - 14) / 14, 0, 1), r = lim(d / 70, .9, 3.4); cosas.rayo.visible = lejos > .02; cosas.rayo.position.set(T.x, piso, T.z); cosas.rayo.scale.set(r, 70, r); cosas.rayo.material.opacity = .5 * lejos * sale;
    cosas.aro.visible = !T.trabajo && !!destino; if (cosas.aro.visible) { const p = 1 + tiempo * .7 % 1 * .35; cosas.aro.position.set(T.x, piso + .2, T.z); cosas.aro.scale.set(p, 1, p); cosas.aro.material.opacity = .9 * (1.35 - p) / .35; }
    const m = cosas.marca, t = lim(1.6 + d * .042, 2.4, 13); m.visible = lejos > .02 || cosas.aro.visible; m.position.set(T.x, piso + 4.6 + d * .05 + Math.sin(tiempo * 2.6) * .3, T.z); m.scale.set(t, t, 1); m.material.opacity = (cosas.aro.visible ? Math.max(.6, lejos) : lejos) * sale;
    pintarOrilla(d);
  }
  // Si el camino sigue por un lado o por detrás, un botoncito en la orilla dice para dónde girar (igual que la flecha). Solo se toca la página cuando cambia de lado
  function pintarOrilla(d) {
    v3.set(Math.sin(gira), 0, Math.cos(gira)).transformDirection(camara.matrixWorldInverse); const a = Math.atan2(v3.x, -v3.z), g = Math.abs(a), lado = d < 16 || g < (orilla ? .8 : 1.05) ? 0 : orilla && g > 2.6 ? orilla : a > 0 ? 1 : -1; if (lado === orilla) return;
    orilla = lado; ver('guia-orilla', !!lado); if (lado) $('guia-orilla').className = lado > 0 ? 'der' : 'izq';
  }
  return { paso, flechaLinda, apunta, trazarRuta, hacia(x, z, dibujo = '⭐') { otra = { x, z, ico: dibujo, trabajo: true }; }, esconder, get camino() { return R; }, get orilla() { return orilla; }, get cosas() { return cosas; } };
})();
