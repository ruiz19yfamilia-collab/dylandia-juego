'use strict';
// Cómo se ven cinco juegos en familia: Luz verde, luz roja · Congelados · Corre a la respuesta · Todos a bordo · La palabra perdida.
// Las reglas y los puntos los lleva el servidor (reglas.js). Lo propio de cada juego llega en E.m; familia.js llama a estas funciones.
const FamiliaMas = (() => {
  const MIOS = ['j_semaforo', 'j_congela', 'j_respuesta', 'j_estaciones', 'j_letras'], AZUL = [0x3a86ff, 0xff8c2e, 0x9b5de5], LETRA = ['A', 'B', 'C'];
  let J, clave = '', cerca = 0; const cosas = new Map(); // nombre → dibujo puesto en el mapa
  const yo = () => Red.yo(), nombre = id => id === yo() ? 'Tú' : (Red.otros.get(id) || {}).nombre || '…', es = E => !!E && MIOS.includes(E.j) && !!E.m, pos = id => { if (id === yo()) return vehiculo() || jugador; const o = Red.otros.get(id); return o && o.red && o.ciudad === Ciudad.id ? o : null; };
  function rotulo(t, fondo, ancho = 5) { // letrero que siempre mira a la cámara
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 160; x.font = 'bold 92px "Trebuchet MS",sans-serif'; const w = Math.min(500, x.measureText(t).width + 60), k = Math.min(1, 440 / Math.max(1, x.measureText(t).width)); x.fillStyle = '#22304f'; x.beginPath(); x.roundRect(256 - w / 2 - 4, 6, w + 8, 148, 44); x.fill(); x.fillStyle = fondo; x.beginPath(); x.roundRect(256 - w / 2 + 6, 16, w - 12, 128, 34); x.fill();
    x.fillStyle = '#fff'; x.font = `bold ${Math.floor(92 * k)}px "Trebuchet MS",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = '#22304f'; x.strokeText(t, 256, 84); x.fillText(t, 256, 84); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false })); s.material.map.encoding = THREE.sRGBEncoding; s.scale.set(ancho * 1.6, ancho * .5, 1); s.renderOrder = 5; return s;
  }
  const claro = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  function circulo(x, z, r, c, texto) { const g = new THREE.Group(), d = new THREE.Mesh(new THREE.CircleGeometry(r, 40).rotateX(-Math.PI / 2), claro(c, .5)), a = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 3.2, 40, 1, true).translate(0, 1.6, 0), claro(c, .28)), s = rotulo(texto, css(c), 9); s.position.y = 8.5; g.add(d, a, s); g.position.set(x, Ciudad.suelo(x, z) + .16, z); return g; }
  const poner = (k, crea) => { let m = cosas.get(k); if (!m) { m = crea(); J.escena.add(m); cosas.set(k, m); } m.userData.va = true; return m; };
  function borrar(m) { J.escena.remove(m); m.traverse(o => { if (o.geometry && !o.isSprite) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
  function limpiar() { for (const m of cosas.values()) borrar(m); cosas.clear(); clave = ''; ver('fam-cartel', false); }
  const pregunta = m => RetosFamilia.pregunta(m.tipo, m.nivel, m.q), orden = (n, q) => Array.from({ length: n }, (_, i) => (i + q) % n); // orden[opción] = su letra: así la correcta no es siempre la A

  function dibujar(E) { // pone lo que falta y quita lo que sobra
    if (!es(E)) return; for (const m of cosas.values()) m.userData.va = false; const m = E.m;
    if (E.j === 'j_letras') for (const [k, x, z, c] of E.l || []) poner('l' + k, () => { const g = new THREE.Group(), s = rotulo(c, css([0xff4d6d, 0x3aa0ff, 0xf0a500, 0x2fbf71, 0xa66bff][k % 5]), 6), l = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 40, 10, 1, true).translate(0, 20, 0), claro(0xffffff, .3)); s.position.y = 2.6; g.add(s, l); g.position.set(x, Ciudad.suelo(x, z), z); g.userData.letra = c; return g; });
    if (E.j === 'j_estaciones') poner('e' + E.n, () => circulo(m.x, m.z, 12, 0x2fbf71, '🚂 Estación ' + (E.n + 1)));
    if (E.j === 'j_respuesta' && m.z.length) { const q = pregunta(m), o = orden(m.z.length, m.q); m.z.forEach(([x, z], i) => { const g = poner(`r${m.r}.${i}`, () => circulo(x, z, 10, AZUL[o[i]], `${LETRA[o[i]]}: ${q.op[i]}`)); if (m.fase === 'mira') g.children.forEach((h, n) => { if (n < 2) h.material.color.set(i ? 0x8b90a0 : 0x2fdc6a); }); }); }
    if (E.j === 'j_congela') { poner('d' + m.d, () => rotulo('👋 La lleva', '#ee4266', 3.4)); for (const id of m.h) poner('h' + id, () => { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 2.6).translate(0, 1.6, 0), new THREE.MeshLambertMaterial({ color: 0xa8e6ff, transparent: true, opacity: .5, depthWrite: false })), s = rotulo('🧊', '#3aa0ff', 2.6); s.position.y = 4.6; b.visible = id !== yo(); g.add(b, s); return g; }); }
    for (const [k, g] of cosas) if (!g.userData.va) { if (g.userData.letra) { const p = g.position; J.estallido(p.x, p.y + 2, p.z, J.FIESTA, 18, 6); } borrar(g); cosas.delete(k); }
  }
  function paso(E, dt, ve) {
    for (const [k, g] of cosas) { g.visible = ve; const id = +k.slice(1); if (k[0] === 'd' || k[0] === 'h') { const p = pos(id); g.visible = ve && !!p && !(k[0] === 'd' && id === yo()); if (p) { g.position.set(p.x, p.y + (k[0] === 'd' ? 4.8 : 0), p.z); if (k[0] === 'h') g.children[0].scale.setScalar(p.auto || (id === yo() && carro) ? 1.9 : 1); } } else if (k[0] === 'l') g.children[0].position.y = 2.6 + Math.sin(tiempo * 2 + g.position.x) * .3; }
    if (!es(E)) return; ver('fam-cartel', ve); if (ve && E.j === 'j_letras' && (cerca -= dt) < 0) { const o = vehiculo() || jugador, mal = [...cosas.values()].find(g => g.userData.letra && Math.hypot(g.position.x - o.x, g.position.z - o.z) < 5); if (mal && mal.userData.letra !== E.m.w[1][E.m.i]) { cerca = 4; Sonido.no(); J.aviso(`La ${mal.userData.letra} todavía no. ¿Cuál letra sigue?`); } }
  }
  // El letrero grande de arriba: qué hay que hacer ahora
  function pintar(E) {
    if (!es(E)) return; const m = E.m, c = $('fam-cartel'); let t = '', chico = '', clase = '';
    if (E.j === 'j_semaforo') { clase = m.luz; t = { verde: '🟢 ¡Muévete!', amarilla: '🟡 Ve frenando…', roja: m.mal.includes(yo()) ? '🙃 ¡Te moviste! −5' : '🔴 ¡Quieto!' }[m.luz]; }
    if (E.j === 'j_congela') { const h = m.h.includes(yo()); clase = h ? 'hielo' : m.d === yo() ? 'roja' : ''; t = m.d === yo() ? '👋 ¡Tú la llevas! Toca a los demás' : h ? '🧊 ¡Congelado! Espera a un amigo' : m.h.length ? '🏃 ¡Descongela a tus amigos!' : `🏃 ¡Huye de ${nombre(m.d)}!`; chico = `Cambia en ${m.s}`; }
    if (E.j === 'j_estaciones') { const f = E.p.map(q => q[0]).filter(i => !m.a.includes(i)); clase = m.a.includes(yo()) ? 'verde' : ''; t = m.a.includes(yo()) ? `⏳ Falta ${f.map(nombre).join(', ')}` : `🚂 ¡Todos a la estación ${E.n + 1}!`; }
    if (E.j === 'j_letras') { t = `${m.w[0]} ${[...m.w[1]].map((l, i) => i < m.i ? l : '_').join(' ')}`; chico = `Palabra ${E.n + 1} de ${E.meta}. ¿Qué letra sigue?`; clase = 'letras'; }
    if (E.j === 'j_respuesta') { if (!m.z.length) t = '🎯 ¡Prepárate!'; else { const q = pregunta(m), o = orden(m.z.length, m.q), a = m.a.find(w => w[0] === yo()); if (m.fase === 'mira') { clase = a && !a[1] ? 'verde' : 'roja'; t = a && !a[1] ? '🎉 ¡Correcto! +10' : `Era la ${LETRA[o[0]]}: ${q.op[0]}`; chico = q.por || ''; } else { t = m.tipo === 'contrarios' ? `¿Lo contrario de «${q.t}»?` : q.t; chico = `${m.z.map((_, i) => [o[i], q.op[i]]).sort((x, y) => x[0] - y[0]).map(([l, w]) => `${LETRA[l]}: ${w}`).join(' · ')} · ⏱️ ${m.s}`; } } }
    c.className = clase; c.replaceChildren(Object.assign(document.createElement('b'), { textContent: t }), Object.assign(document.createElement('small'), { textContent: chico }));
  }
  // Sonidos y avisos cuando algo cambia
  function cambio(E, a) {
    if (!es(E) || !a || !a.m) return; const m = E.m, b = a.m;
    if (E.j === 'j_semaforo') { if (m.luz !== b.luz) m.luz === 'verde' ? Sonido.fanfarria() : m.luz === 'roja' ? Sonido.bip(true) : Sonido.bip(false); if (m.mal.includes(yo()) && !b.mal.includes(yo())) Sonido.no(); }
    if (E.j === 'j_congela') { if (m.d !== b.d) { Sonido.fanfarria(); J.aviso(m.d === yo() ? '👋 ¡Ahora la llevas tú!' : `👋 ¡Ahora la lleva ${nombre(m.d)}!`); } else for (const id of m.h) if (!b.h.includes(id)) Sonido.aro(); if (m.d === b.d && b.h.includes(yo()) && !m.h.includes(yo())) { Sonido.estrella(); J.aviso('💛 ¡Un amigo te descongeló!'); } }
    if (E.j === 'j_estaciones' && E.n !== a.n) { Sonido.fanfarria(); J.aviso('🚂 ¡Llegaron todos! Siguiente estación'); }
    if (E.j === 'j_letras') { if (E.n !== a.n) { Sonido.fanfarria(); J.aviso(`${b.w[0]} ¡${b.w[1]}! Lo lograron`); } else if (m.i !== b.i) Sonido.moneda(); }
    if (E.j === 'j_respuesta' && m.fase !== b.fase) { if (m.fase === 'mira') { const w = m.a.find(q => q[0] === yo()); w && !w[1] ? Sonido.fanfarria() : Sonido.no(); } else Sonido.aro(); }
  }
  const COMO = { j_semaforo: 'Verde: ¡a moverse! Roja: ¡estatua!', j_congela: '¡Que no te congelen!', j_respuesta: 'Lee y corre al círculo correcto', j_estaciones: 'Sigue la flecha y espera a los demás', j_letras: 'Mira el dibujo y piensa qué letra sigue' };
  return {
    es, limpiar, paso, pintar, cambio, dibujar, COMO, congelado: E => es(E) && E.j === 'j_congela' && E.m.h.includes(yo()),
    meta: E => es(E) && E.j === 'j_estaciones' && !E.m.a.includes(yo()) ? [E.m.x, 0, E.m.z] : null,
    marcas(E) { const m = E.m; if (E.j === 'j_letras') return (E.l || []).map(([, x, z, c]) => [c, x, 0, z]); if (E.j === 'j_estaciones') return [['🚂', m.x, 0, m.z]]; if (E.j === 'j_respuesta') { const o = orden(m.z.length, m.q); return m.z.map(([x, z], i) => [LETRA[o[i]], x, 0, z]); } if (E.j === 'j_congela') return [m.d, ...m.h].filter(i => i !== yo() && pos(i)).map((i, k) => [k ? '🧊' : '👋', pos(i).x, 0, pos(i).z]); return []; },
    preparar(j) { J = j; }
  };
})();
