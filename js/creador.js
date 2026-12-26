'use strict';
// 🎨 Crear mi muñeco: altura, cuerpo, cara, pelo y detalles. Todo es gratis: aquí no se vende nada (la ropa se compra en los locales del mapa).
// Los rasgos salen de RASGOS (cuerpo.js): uno nuevo aparece solo si se anota en PARTES_C. Las fotos de cada botón se dibujan de a una para no trabar el teléfono.
const Creador = (() => {
  const TONOS = [0xffe6d3, 0xffdfc4, 0xf6cfae, 0xf2c39b, 0xe3ad7e, 0xd99e6c, 0xc58550, 0xb0713f, 0x935a34, 0x7c4a2b, 0x633a23, 0x54311f, 0x40241a], PELOS = [0x17141a, 0x2e221e, 0x4a2e1f, 0x6b3f22, 0x8a5a34, 0xb07a3e, 0xe3b04b, 0xf3d68a, 0xc4552d, 0x8c2f1d, 0x9b9b9b, 0xf4f6fb, 0x2f7bff, 0x24d3c3, 0x3ac45a, 0xff6fb0, 0x8f4fe8, 0xf0342e];
  // [id, dibujo, nombre, qué trae, a dónde mira la cámara]. Lo que no es un rasgo: piel, pelo y peinado
  const PARTES_C = [
    ['cuerpo', '🧍', 'Cuerpo', ['altura', 'ancho', 'hombros', 'barriga', 'piernas', 'brazos', 'cabeza', 'pies'], 'todo'], ['piel', '🎨', 'Piel', ['piel', 'marcas'], 'cara'], ['cara', '🙂', 'Cara', ['forma', 'orejas', 'nariz', 'tamnariz'], 'cara'],
    ['ojos', '👀', 'Ojos', ['ojos', 'iris', 'tamojos', 'sepojos', 'cejas', 'pestanas'], 'cara'], ['boca', '👄', 'Boca', ['boca', 'labios', 'barba'], 'cara'], ['pelo', '💇', 'Pelo', ['peinado', 'pelo', 'mechas'], 'pelo'], ['detalles', '✨', 'Extras', ['aretes', 'cuello', 'muneca'], 'medio']
  ];
  const TITULO = { piel: 'Color de la piel', pelo: 'Color del pelo', peinado: 'Peinado' }, MIRA = { todo: [1.2, 6.2], medio: [1.4, 3.1], cara: [1.74, 1.75], pelo: [1.76, 2.35] }; // altura a la que mira y distancia
  const FOTO = { forma: [1.75, 1.5], orejas: [1.73, 1.5, .4], nariz: [1.71, .62, .35], ojos: [1.775, .98], cejas: [1.82, .98], pestanas: [1.785, .72, .1, .1], boca: [1.615, .62], barba: [1.6, 1.05], marcas: [1.69, .85, .3], peinado: [1.8, 1.95, .55], aretes: [1.69, 1.1, 1.2], cuello: [1.38, 1.3], muneca: [.86, .8, .7, .33] }; // altura, distancia, giro y corrimiento
  const todos = Object.fromEntries(['cu', 'ca'].flatMap(g => RASGOS[g].map(r => [r[0], r]))), D = document, hexa = n => '#' + n.toString(16).padStart(6, '0'), cosa = (t, c = '', x = '') => Object.assign(D.createElement(t), { className: c, textContent: x });
  let J = null, E = null; // E: lo que se está cambiando { look, q, antes, parte, m, giro, ... }
  const escena = new THREE.Scene(), cam3 = new THREE.PerspectiveCamera(30, 1, .05, 60), camF = new THREE.PerspectiveCamera(26, 1, .05, 20);
  escena.background = G.tex(8, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5aa9ef'); g.addColorStop(.6, '#bfe6fb'); g.addColorStop(1, '#fff3da'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  escena.add(new THREE.HemisphereLight(0xeaf4ff, 0xd9c3a2, .62)); { const a = new THREE.DirectionalLight(0xfff0d8, 1.1), b = new THREE.DirectionalLight(0xbfdcff, .45); a.position.set(3, 5, 6); b.position.set(-5, 3, -4); escena.add(a, b); }
  const fondo = new THREE.Group(); escena.add(fondo);
  { // la tarima y la regla para medirse
    const p = [{ g: new THREE.CylinderGeometry(.95, 1.02, .12, 48), p: [0, -.06, 0], c: 0xfffdf6 }, { g: new THREE.CylinderGeometry(.84, .84, .02, 40), p: [0, .004, 0], c: 0xffc42e }]; for (let i = 0; i < 25; i++) p.push(caja(i % 5 ? .1 : .2, .012, .02, -1.02 + (i % 5 ? .05 : .1), .25 + i * .1, -.55, i % 5 ? 0x8fa3bd : 0xee4266, null, -1)); p.push(caja(.04, 2.6, .02, -1.03, 1.35, -.56, 0xffffff, null, -1)); fondo.add(new THREE.Mesh(juntar(p), matMate));
  }

  // ---------- Lo que se ve ----------
  const conCara = () => E && MIRA[E.parte[4]] !== MIRA.todo; // de cerca se quita el gorro y las gafas, para ver la cara
  function look(mas = {}, sinNada) { const l = { ...J.guardado.look, ...E.look, disfraz: 'nada', mano: undefined, juguete: undefined }; if (sinNada || conCara()) Object.assign(l, { cabeza: 'nada', lentes: 'nada', pintura: 'nada' }, sinNada ? { espalda: 'nada' } : null); const q = { ...E.q }; for (const k in mas) if (todos[k]) q[k] = mas[k]; else l[k] = mas[k]; return Object.assign(l, Cuerpo.escribir(q)); }
  function rehacer() { const v = E.m; E.m = Ropa.crear(look()); E.m.userData.t = v ? v.userData.t : 0; E.m.userData.cae = E.m.userData.lleva = 0; escena.add(E.m); if (v) liberar(v); E.sucio = false; E.hecho = performance.now(); }
  const toca = () => { E.sucio = true; E.cambio = true; };
  function dice() { escribe('cr-dice', E.parte[0] === 'cuerpo' ? `📏 Mides ${Cuerpo.metros(E.q).toFixed(2).replace('.', ',')} m` : '👆 Desliza para girar'); }

  // ---------- Los botones de cada parte ----------
  function barra(texto, izq, der, v, max, cambia) {
    const d = cosa('label', 'cr-barra'), i = D.createElement('input'); i.type = 'range'; i.min = 0; i.max = max; i.step = 1; i.value = v; i.setAttribute('aria-label', texto); i.oninput = () => { cambia(+i.value); dice(); };
    const p = cosa('span', 'cr-puntas'); p.append(cosa('small', '', izq), cosa('small', '', der)); d.append(cosa('b', '', texto), i, p); return d;
  }
  function colores(l, activo, pon) { const f = cosa('div', 'cr-colores'); l.forEach((c, i) => { const b = cosa('button', 'cr-color' + (activo(c, i) ? ' activa' : '')); if (c === null) { b.textContent = '🚫'; b.setAttribute('aria-label', 'Sin color'); } else { b.style.background = hexa(c); b.setAttribute('aria-label', 'Color ' + (i + 1)); } b.onclick = () => { pon(c, i); marca(f, b); Sonido.aro(); toca(); }; f.append(b); }); return f; }
  const marca = (f, b) => { for (const q of f.children) q.classList.toggle('activa', q === b); };
  function formas(k, l, actual, pon) {
    const f = cosa('div', 'cr-formas'); l.forEach(([id, nombre]) => { const b = cosa('button', id === actual() ? 'activa' : ''), c = D.createElement('canvas'); c.width = c.height = 132; b.append(c, cosa('b', '', nombre)); b.onclick = () => { pon(id); marca(f, b); Sonido.aro(); toca(); }; f.append(b); E.fotos.push({ c, k, id }); }); return f;
  }
  // El tono libre: de claro a oscuro, y de rosado a dorado
  const C1 = new THREE.Color(), C2 = new THREE.Color(); function mezclaPiel(t, s) { const u = t / 100 * (TONOS.length - 1), i = Math.min(TONOS.length - 2, Math.floor(u)); C1.set(TONOS[i]).lerp(C2.set(TONOS[i + 1]), u - i); const k = (s - 10) / 10; C2.set(k < 0 ? 0xf07a7a : 0xd9a63a).multiplyScalar(.35 + .65 * (1 - t / 100)); return C1.lerp(C2, Math.abs(k) * .3).getHex(); }
  const colorDe = g => Cuerpo.color(E.look[g] ?? J.guardado.look[g], (ROPA[g].cosas.find(c => c[0] === (E.look[g] ?? J.guardado.look[g])) || ROPA[g].cosas[0])[3]);
  function cercano(c) { let m = [38, 10], d = 9; C2.set(c); const o = C2.clone(); for (let t = 0; t <= 100; t += 2) for (let s = 0; s <= 20; s += 2) { const q = mezclaPiel(t, s); C1.set(q); const e = Math.abs(C1.r - o.r) + Math.abs(C1.g - o.g) + Math.abs(C1.b - o.b) + Math.abs(s - 10) * .0004; if (e < d) { d = e; m = [t, s]; } } return m; }
  function pintar() {
    const L = $('cr-lista'); E.fotos = []; L.replaceChildren(); $('cr-grupos').replaceChildren(...PARTES_C.map(p => { const b = cosa('button', p === E.parte ? 'activa' : ''); b.append(cosa('em', '', p[1]), cosa('small', '', p[2])); b.setAttribute('aria-label', p[2]); b.onclick = () => { if (E.parte === p) return; E.parte = p; Sonido.aro(); pintar(); toca2(); L.scrollTop = 0; }; return b; }));
    for (const k of E.parte[3]) {
      const r = todos[k]; if (r && r[3].startsWith('barra')) { L.append(barra(`${r[2]} ${r[1]}`, r[4], r[5], E.q[k], Cuerpo.tope(r), v => { E.q[k] = v; toca(); })); continue; }
      const s = cosa('section', 'cr-parte'); s.append(cosa('b', 'cr-titulo', r ? `${r[2]} ${r[1]}` : k === 'piel' ? '🎨 ' + TITULO.piel : '💇 ' + TITULO[k])); L.append(s);
      if (r && r[3] === 'color') s.append(colores(r[4], (c, i) => i === E.q[k], (c, i) => { E.q[k] = i; }));
      else if (r) s.append(formas(k, r[4].map((n, i) => [i, n]), () => E.q[k], id => { E.q[k] = id; }));
      else if (k === 'peinado') s.append(formas(k, ROPA.peinado.cosas.filter(q => !q[2] || (J.guardado.ropa || []).includes('peinado:' + q[0])).map(q => [q[0], q[1]]), () => E.look.peinado ?? J.guardado.look.peinado, id => { E.look.peinado = id; }));
      else if (k === 'piel') { let [t, u] = cercano(colorDe('piel')); const mez = () => { E.look.piel = hexa(mezclaPiel(t, u)); marca(f, null); toca(); }, B = [barra('☀️ Tono', 'Claro', 'Oscuro', t, 100, v => { t = v; mez(); }), barra('🌗 Matiz', 'Rosado', 'Dorado', u, 20, v => { u = v; mez(); })], f = colores(TONOS, c => c === colorDe('piel'), c => { E.look.piel = hexa(c); [t, u] = cercano(c); B[0].querySelector('input').value = t; B[1].querySelector('input').value = u; }); s.append(f, ...B); }
      else { const h = { h: 0, s: 0, l: 0 }, lee = c => C1.set(c).convertLinearToSRGB().getHSL(h), mez = () => { C1.setHSL(h.h, h.s, h.l).convertSRGBToLinear(); E.look.pelo = hexa(C1.getHex()); marca(f, null); toca(); }, B = [['🌈 Color', 'Rojo', 'Rosado', 'h', 100], ['💧 Fuerza', 'Suave', 'Vivo', 's', 100], ['☀️ Claridad', 'Oscuro', 'Claro', 'l', 100]].map(([n, a, b, q, m]) => { lee(colorDe('pelo')); return barra(n, a, b, Math.round(h[q] * 100), m, v => { h[q] = q === 'h' ? v / 100 * .97 : q === 'l' ? .06 + v / 100 * .88 : v / 100; mez(); }); }), f = colores(PELOS, c => c === colorDe('pelo'), c => { E.look.pelo = hexa(c); lee(c); B.forEach((b, i) => { b.querySelector('input').value = Math.round(h['hsl'[i]] * 100); }); }); s.append(f, ...B); }
    }
    dice();
  }
  const toca2 = () => { E.sucio = true; }; // solo cambia lo que se muestra

  // ---------- Botones de arriba ----------
  function azar() {
    const u = a => a[Math.floor(Math.random() * a.length)], n = (a, b) => Math.round(a + Math.random() * (b - a)), q = E.q; for (const r of [...RASGOS.cu, ...RASGOS.ca]) q[r[0]] = r[3] === 'barra' ? n(4, 16) : r[3] === 'barra0' ? u([0, 0, 0, 4, 9]) : Math.floor(Math.random() * r[4].length);
    Object.assign(q, { barba: Math.random() < .12 ? n(1, 5) : 0, mechas: Math.random() < .2 ? n(1, 8) : 0, marcas: u([0, 0, 0, 1, 2, 3, 4, 6]), orejas: u([0, 0, 1, 2]), aretes: u([0, 0, 0, 1, 2, 3]), cuello: u([0, 0, 0, 1, 2, 4]), muneca: u([0, 0, 1, 2, 3]), labios: n(0, 2) });
    const l = ROPA.peinado.cosas.filter(p => !p[2] || (J.guardado.ropa || []).includes('peinado:' + p[0])); E.look.piel = hexa(mezclaPiel(n(0, 100), n(5, 15))); E.look.pelo = hexa(u(Math.random() < .8 ? PELOS.slice(0, 10) : PELOS)); E.look.peinado = u(l)[0]; E.brinco = 1; Sonido.compra(); toca(); pintar();
  }
  function volver() { E.look = { ...E.antes }; E.q = Cuerpo.leer(E.antes); E.cambio = false; Sonido.aro(); E.sucio = true; pintar(); }
  function abrir() {
    if (E) return; J.soltar(); const l = J.guardado.look, antes = {}; for (const k of ['piel', 'pelo', 'peinado', 'cu', 'ca']) antes[k] = l[k];
    Paneles.cerrar(); $('hud').classList.add('oculto'); E = { antes, look: { ...antes }, q: Cuerpo.leer(l), parte: PARTES_C[0], m: null, giro: .35, gira: 0, fotos: [], t: 0, brinco: 0, mira: [...MIRA.todo], cambio: false, sucio: true }; J.guardado.vioCreador = 1; ver('creador', true); pintar(); rehacer(); Sonido.puerta();
  }
  function cerrar() {
    if (!E) return; const e = E; if (e.m) liberar(e.m); E = null; ver('creador', false); $('hud').classList.remove('oculto');
    if (e.cambio) { Object.assign(J.guardado.look, e.look, Cuerpo.escribir(e.q)); for (const k of ['piel', 'pelo', 'peinado']) if (J.guardado.look[k] === undefined) delete J.guardado.look[k]; J.vestir(); Sonido.fanfarria(); J.aviso((J.guardado.look.disfraz || 'nada') !== 'nada' ? '🎭 ¡Listo! Quítate el disfraz para ver tu muñeco' : '🎨 ¡Qué bien te ves!'); }
    J.guardar(); J.botones();
  }

  // ---------- Dibujar ----------
  function foto(render, f) { // una opción, en pequeño: se dibuja en una esquina y se copia al botón antes de pintar lo demás
    const [y, d, g = 0, dx = 0] = FOTO[f.k], m = Ropa.crear(look({ [f.k]: f.id, ...(f.k === 'orejas' || f.k === 'aretes' ? { peinado: 'corto' } : {}), ...(f.k === 'muneca' || f.k === 'cuello' || f.k === 'barba' ? {} : { altura: 10, cabeza: undefined }) }, true)), k = m.userData.alto, n = 132, r = render.getPixelRatio(); m.rotation.y = f.k === 'peinado' ? .5 : 0; const Y = y > 1.46 ? 1.46 + (y - 1.46) * m.userData.M.cab + .04 : y;
    escena.remove(E.m); fondo.visible = false; escena.add(m); camF.position.set(Math.sin(g) * d + dx, Y * k, Math.cos(g) * d); camF.lookAt(dx, Y * k, 0); const px = n / r; render.setScissorTest(true); render.setScissor(0, 0, px, px); render.setViewport(0, 0, px, px); render.render(escena, camF);
    const x = f.c.getContext('2d'), Q = render.domElement; x.drawImage(Q, 0, Q.height - n, n, n, 0, 0, n, n); render.setScissorTest(false); render.setViewport(0, 0, innerWidth, innerHeight); liberar(m); fondo.visible = true; escena.add(E.m);
  }
  function dibujar(render, dt) {
    const e = E; e.t += dt; if (e.sucio && performance.now() - (e.hecho || 0) > 90) rehacer();
    if (e.fotos.length && !e.sucio && (e.salta = !e.salta)) foto(render, e.fotos.shift());
    const w = innerWidth, h = innerHeight, v = h > w, m = e.m, k = m.userData.alto, M = MIRA[e.parte[4]], s = 1 - Math.exp(-7 * dt), cab = m.userData.M.cab, Y = M[0] > 1.46 ? (1.46 + (M[0] - 1.46) * cab + .04) * k : e.parte[4] === 'todo' ? M[0] + (k - 1) * 1.1 : M[0] * k;
    e.mira[0] += (Y - e.mira[0]) * s; e.mira[1] += (M[1] - e.mira[1]) * s; if (!e.dedo) { e.giro += e.gira * dt; e.gira *= Math.exp(-3 * dt); }
    e.brinco = Math.max(0, e.brinco - dt * 1.8); m.rotation.y = e.giro + e.brinco * e.brinco * 6.28; animarPersona(m, 0, dt, false); m.position.y = .015 + Math.abs(Math.sin(e.brinco * Math.PI)) * .25; const u = m.userData; u.bi.rotation.z = .06; u.bd.rotation.z = -.06; u.bi.rotation.x = Math.sin(e.t * 1.6) * .05; u.bd.rotation.x = -u.bi.rotation.x;
    cam3.aspect = w / h; const util = v ? h * .46 : h, D3 = e.mira[1] * (v ? h / util * .92 : 1) * Math.max(1, v ? .62 / (w / util) : .8 / (w * .46 / h)); cam3.position.set(0, e.mira[0] + .06, D3); cam3.lookAt(0, e.mira[0], 0);
    if (v) cam3.setViewOffset(w, h, 0, h * .245, w, h); else cam3.setViewOffset(w, h, w * .27, h * -.02, w, h); render.render(escena, cam3);
  }

  return {
    PARTES_C, TONOS, PELOS, FOTO, abrir, cerrar, azar, dibujar, mezclaPiel, get activo() { return !!E; }, get estado() { return E; },
    preparar(j) {
      J = j; $('cr-listo').onclick = cerrar; $('cr-azar').onclick = azar; $('cr-antes').onclick = volver; Paneles.alCerrar('creador', cerrar); $('at-crear').onclick = abrir;
      const z = $('cr-gira'); let x0 = 0; z.addEventListener('pointerdown', e => { if (!E) return; E.dedo = e.pointerId; x0 = e.clientX; E.gira = 0; try { z.setPointerCapture(e.pointerId); } catch (_) { /* igual sirve */ } }); z.addEventListener('pointermove', e => { if (!E || E.dedo !== e.pointerId) return; const d = e.clientX - x0; x0 = e.clientX; E.giro += d * .012; E.gira = d * .4; });
      for (const t of ['pointerup', 'pointercancel']) z.addEventListener(t, () => { if (E) E.dedo = 0; });
    }
  };
})();
