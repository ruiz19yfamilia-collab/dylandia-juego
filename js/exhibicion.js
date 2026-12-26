'use strict';
// ✨ La exhibición de carros (en el Autódromo): tres rondas y un jurado de tres.
// 1. Elegir: el jurado pide un carro y hay que leer las fichas para escoger. 2. Brillar: quitar el barro con el dedo. 3. Posar: tomar tres fotos cuando el carro muestre el lado que piden.
// Se puede llevar un carro propio (con sus colores y adornos) o uno prestado del salón. Para agregar un pedido del jurado: una fila en PEDIDOS_X.
const PEDIDOS_X = [ // [dibujo, lo que pide, qué se mira (gana el más alto), condición, ¿difícil?]
  ['🚀', 'Queremos ver el carro más veloz', q => q.kmh], ['💺', 'Buscamos el carro donde caben más amigos', q => q.cupo], ['🪙', 'Queremos ver el carro más barato', q => -q.precio], ['👑', 'Queremos ver el carro más caro', q => q.precio],
  ['🏔️', 'Buscamos un todoterreno para ir al campo', () => 1, q => q.campo], ['🐢', 'Hoy premiamos al carro más lento y tranquilo', q => -q.kmh],
  ['👨‍👩‍👧‍👦', 'El más barato donde quepan 5 amigos o más', q => -q.precio, q => q.cupo >= 5, true], ['🏎️', 'El más veloz que cueste menos de 3000 monedas', q => q.kmh, q => q.precio < 3000, true], ['🎒', 'El más veloz donde quepan 4 amigos o más', q => q.kmh, q => q.cupo >= 4, true], ['🌙', 'El más barato que pase de 190 km/h', q => -q.precio, q => q.kmh > 190, true]
];
const Exhibicion = (() => {
  const PI = Math.PI, $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v), cosa = (t, c = '', x = '') => { const e = document.createElement(t); if (c) e.className = c; e.textContent = x; return e; };
  const LADOS = [['de frente', [0]], ['de lado', [PI / 2, -PI / 2]], ['por detrás', [PI]]], DURA = 25, MANCHAS = 13, JURADO = [['Doña Tuerca', 0xee4266, true], ['Don Motor', 0x2f7bff, false], ['Lila Brillo', 0x9b5de5, true]];
  let J, X = null, escena = null, camara = null, t = 0, chispas3 = [];
  const listo = () => { // el escenario se arma una sola vez
    if (escena) return; escena = new THREE.Scene(); camara = new THREE.PerspectiveCamera(38, 1, .1, 120); escena.background = new THREE.Color(0x2a1238); escena.add(new THREE.HemisphereLight(0xf4ecff, 0x6a4a70, .55));
    const luz = new THREE.DirectionalLight(0xfff3da, .95); luz.position.set(5, 11, 8); luz.castShadow = true; luz.shadow.mapSize.set(1024, 1024); luz.shadow.normalBias = .04; escena.add(luz);
    const cil = (a, b, h, x, y, z, c, n = 40, r) => ({ g: new THREE.CylinderGeometry(a, b, h, n), p: [x, y, z], c, r }), p = [caja(60, .4, 30, 0, -.72, -2, 0x5a2a5e, null, -1), cil(4.3, 4.6, .5, 0, -.25, 0, 0xfffdf6, 64), cil(3.9, 3.9, .06, 0, .01, 0, 0xffc42e, 48), caja(60, 16, .4, 0, 7, -11, 0x3a1848, null, -1)];
    for (let k = 0; k < 20; k++) p.push(cil(.8, .95, 15, -19 + k * 2, 7, -10.2 + (k % 2) * .4, k % 2 ? 0xa81f4a : 0xc52a58, 10)); p.push(caja(13, 1.7, 1.4, 0, .4, -6.4, 0xffd23f, null, .15), caja(13.4, .2, 1.7, 0, 1.3, -6.4, 0xffffff, null, .06));
    for (let k = 0; k < 14; k++) p.push(bola(.16, -13 + k * 2, .02, 5.4, k % 2 ? 0xffd23f : 0xffffff, 1)); const m = new THREE.Mesh(juntar(p), matMate); m.receiveShadow = true; escena.add(m);
    escena.gente = JURADO.map(([, c, largo], i) => { const v = crearPersona({ camisa: c, pantalon: 0x35507a, piel: [0xe8b48a, 0xffd9b8, 0x7c4c30][i], pelo: [0x6b3f22, 0xd9d9e0, 0x2e221e][i], largo }); v.position.set((i - 1) * 4, .85, -7.6); escena.add(v); return v; });
    for (const [x, c] of [[-8, 0xff7ad0], [8, 0x7ad0ff], [0, 0xfff0a0]]) { const q = new THREE.Mesh(new THREE.ConeGeometry(4, 16, 28, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .05, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); q.position.set(x * .5, 7.6, -.4); q.rotation.z = -x * .06; escena.add(q); }
  };
  const barro = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); for (let i = 0; i < 11; i++) { x.fillStyle = i % 3 ? '#6b4526' : '#835731'; x.beginPath(); x.arc(32 + Math.cos(i * 2.4) * (i ? 15 : 0), 32 + Math.sin(i * 2.4) * (i ? 15 : 0), i ? 8 + i % 4 : 19, 0, 7); x.fill(); } return new THREE.CanvasTexture(c); };

  // ---------- Los carros para escoger ----------
  const dato = (tipo, propio) => { const c = Tienda.CATALOGO.find(q => q.tipo === tipo); return { tipo, propio, kmh: Math.round(TIPOS[tipo].max * 3.6), cupo: puestos(tipo), precio: c.precio, campo: Manejo.QUIEN.terreno.split(' ').includes(tipo), marca: Marcas.de(tipo), asp: propio ? Tienda.aspecto(tipo) : { color: c.color } }; };
  const nota1 = (l, q, P) => { // cuánto le gusta al jurado: 10 el mejor; los demás bajan de a poco
    const vale = l.filter(o => !P[3] || P[3](o)); if (!vale.includes(q)) return 4; const m = [...new Set(vale.map(P[2]))].sort((a, b) => b - a); return Math.max(5, 10 - m.indexOf(P[2](q)) * 2);
  };
  function escoger(z = Math.random) { // seis carros: hasta tres propios y el resto prestados, con uno que sirva seguro
    const n = Autodromo.datos().exp || 0, posibles = PEDIDOS_X.filter(q => n > 1 || !q[4]), P = posibles[Math.floor(z() * posibles.length)], baraja = l => l.map(q => [z(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    const sirve = k => TIPOS[k] && !TIPOS[k].barco && !TIPOS[k].avion && !DOS_RUEDAS.includes(k), mios = baraja(Tienda.mios(false).map(q => q.tipo).filter(sirve)).slice(0, 3), todos = MARCAS.flatMap(m => m.modelos), l = mios.map(k => dato(k, true));
    if (P[3]) for (const k of baraja(todos)) { if (l.filter(P[3]).length > 1) break; const q = dato(k); if (P[3](q) && !l.some(o => o.tipo === k)) l.push(q); }
    for (const g of baraja(GAMAS.map(q => q[0]).concat(GAMAS.map(q => q[0])))) { if (l.length > 5) break; const k = baraja(MARCAS.filter(m => m.gama === g).flatMap(m => m.modelos)).find(q => !l.some(o => o.tipo === q)); if (k) l.push(dato(k)); }
    return { P, l: baraja(l) };
  }
  function abrir() {
    listo(); J.soltar(); X = { ...escoger(), fase: 'elige', cual: -1, notas: [0, 0, 0], fotos: [], giro: .5, brinco: 0 }; $('hud').classList.add('oculto'); ver('exhibe', true); pone(0); pedir();
  }
  function pone(i) { // sube un carro a la tarima
    if (X.m) { if (X.m.userData.sano) Carroceria.sanar(X.m); liberar(X.m); } X.cual = i; const q = X.l[i]; X.m = crearCarro(q.tipo, q.asp.color, q.asp); X.brinco = 1; if (X.m.userData.piloto) liberar(X.m.userData.piloto); escena.add(X.m); $('ex-cartas').querySelectorAll('button').forEach((b, k) => b.classList.toggle('activa', k === i));
  }
  function pedir() {
    const { P, l } = X; $('ex-titulo').textContent = '1. Escoge tu carro'; escribe('ex-reloj', ''); $('ex-dice').textContent = `${P[0]} ${P[1]}`; ver('ex-cartas', true); ver('ex-fin', false); $('exhibe').dataset.f = 'elige';
    $('ex-cartas').replaceChildren(...l.map((q, i) => { const b = cosa('button', 'ex-carta' + (i === X.cual ? ' activa' : '')), f = Autodromo.foto(q.tipo, 'ex-mini'), n = cosa('b', '', TIPOS[q.tipo].nombre), d = cosa('div', 'ex-datos'); d.append(cosa('span', '', `🏎️ ${q.kmh} km/h`), cosa('span', '', `💺 ${q.cupo}`), cosa('span', '', `🪙 ${q.precio}`), ...(q.campo ? [cosa('span', '', '🏔️ Todoterreno')] : [])); b.append(f, n, d); if (q.propio) b.append(cosa('i', '', 'TUYO')); if (q.marca) { const g = Marcas.logo(q.marca.id, 48); b.append(g); } b.onclick = () => { Sonido.aro(); pone(i); }; return b; }));
    accion('✅ Llevar este', lavar);
  }
  const accion = (t2, f, c = '') => { const b = $('ex-boton'); b.textContent = t2 || ''; b.className = 'grande ' + (t2 ? c : 'oculto'); b.onclick = f; };

  // ---------- 2. Quitar el barro ----------
  function lavar() {
    X.notas[0] = nota1(X.l, X.l[X.cual], X.P); X.fase = 'lava'; X.t = DURA; X.van = 0; $('exhibe').dataset.f = 'lava'; ver('ex-cartas', false); accion('', null); $('ex-titulo').textContent = '2. ¡Déjalo brillante!'; $('ex-dice').textContent = X.notas[0] === 10 ? '👏 ¡Justo lo que pedimos! Ahora frota el barro con el dedo' : '🙂 ¡Bonito carro! Ahora frota el barro con el dedo';
    X.m.rotation.set(0, 0, 0); X.m.updateMatrixWorld(true); const r = new THREE.Raycaster(), l = [], mapa = X.barro = X.barro || barro(), casa = X.m.userData.cuerpo, inv = new THREE.Matrix4().copy(casa.matrixWorld).invert(), geo = new THREE.PlaneGeometry(.62, .62), Z = new THREE.Vector3(0, 0, 1);
    for (let k = 0; k < 160 && l.length < MANCHAS; k++) { // un rayo desde cualquier lado: donde pega, hay barro
      const a = l.length / MANCHAS * PI * 2 + Math.random() * .5, y = .5 + Math.random() * 1.5, de = new THREE.Vector3(Math.sin(a) * 9, y + 1.2, Math.cos(a) * 9), al2 = new THREE.Vector3((Math.random() - .5) * 1.4, y * .75, (Math.random() - .5) * 2.8); r.set(de, al2.sub(de).normalize()); const h = r.intersectObject(casa.children[0], false)[0]; if (!h) continue;
      const n = h.face.normal.clone().transformDirection(casa.children[0].matrixWorld), pos3 = h.point.clone().addScaledVector(n, .035); if (l.some(q => q.w.distanceTo(pos3) < .55)) continue; const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: mapa, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.position.copy(pos3).applyMatrix4(inv); m.quaternion.setFromUnitVectors(Z, n); m.scale.setScalar(.85 + Math.random() * .5); casa.add(m); l.push({ m, w: pos3, n, vida: 1 });
    }
    X.manchas = l; X.total = l.length; X.giro = 0;
  }
  const P3 = new THREE.Vector3(), N3 = new THREE.Vector3();
  function frotar(e) { // el dedo borra lo que toca, si está de este lado
    if (!X || X.fase !== 'lava' || (e.pointerType === 'mouse' && !e.buttons)) return; const R = Math.max(34, Math.min(innerWidth, innerHeight) * .12); let toco = false; camara.updateMatrixWorld();
    for (const q of X.manchas) { if (q.vida <= 0) continue; q.m.getWorldPosition(P3); N3.copy(q.n).applyAxisAngle(camara.up, X.m.rotation.y); if (N3.dot(P3.clone().sub(camara.position)) > 0) continue; P3.project(camara); const d = Math.hypot((P3.x + 1) / 2 * innerWidth - e.clientX, (1 - P3.y) / 2 * innerHeight - e.clientY); if (d > R) continue; toco = true; q.vida -= .11; q.m.material.opacity = Math.max(0, q.vida); if (q.vida <= 0) { X.van++; Sonido.tono(2 + X.van % 9); brillo(q.m); casaQuita(q.m); } }
    if (toco && (X.suena || 0) < t) { X.suena = t + .12; Sonido.mordisco && Sonido.puerta(); }
  }
  const casaQuita = m => { m.visible = false; };
  function brillo(m) { m.getWorldPosition(P3); for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(chispaGeo(), chispaMat()); s.position.copy(P3); s.v = [al(-2.4, 2.4), al(1, 4), al(-1, 3)]; s.t = .6; escena.add(s); chispas3.push(s); } }
  let gC = null, mC = null; const chispaGeo = () => gC = gC || compartida(new THREE.OctahedronGeometry(.11)), chispaMat = () => mC = mC || new THREE.MeshBasicMaterial({ color: 0xfff3a0, toneMapped: false });

  // ---------- 3. Las fotos ----------
  function posar() {
    X.notas[1] = Math.max(3, Math.round(X.van / X.total * 10)); for (const q of X.manchas) if (q.vida > 0) q.m.visible = false; X.fase = 'posa'; X.i = 0; X.pts = []; X.pausa = 0; $('exhibe').dataset.f = 'posa'; $('ex-titulo').textContent = '3. ¡Que pose!'; escribe('ex-reloj', ''); accion('📸 FOTO', disparar, 'foto'); pideFoto();
  }
  const pideFoto = () => { $('ex-dice').textContent = `📸 Foto ${X.i + 1} de 3: toma el carro ${LADOS[X.i][0]}`; };
  const cerca = (giro, l) => Math.min(...l.map(a => Math.abs(Math.atan2(Math.sin(giro - a), Math.cos(giro - a)))));
  const notaFoto = d => d < .2 ? 10 : d < .4 ? 8 : d < .75 ? 6 : 3;
  function disparar() {
    if (X.pausa > 0) return; const n = notaFoto(cerca(X.m.rotation.y, LADOS[X.i][1])); X.pts.push(n); X.pide = true; X.pausa = 1.1; Sonido.foto(); $('ex-flash').classList.remove('ya'); void $('ex-flash').offsetWidth; $('ex-flash').classList.add('ya'); $('ex-dice').textContent = n === 10 ? '🤩 ¡Foto perfecta!' : n > 7 ? '😃 ¡Muy buena!' : n > 5 ? '🙂 Casi…' : '😅 Mostraba otro lado'; X.i++;
  }
  function final() {
    X.notas[2] = Math.round(X.pts.reduce((a, b) => a + b, 0) / 3); X.fase = 'fin'; $('exhibe').dataset.f = 'fin'; accion('', null); $('ex-dice').textContent = ''; $('ex-titulo').textContent = '✨ El jurado dice…'; const d = Autodromo.datos(), s = X.notas[0] + X.notas[1] + X.notas[2], med = s >= 27 ? 2 : s >= 20 ? 1 : 0, plata = Economia.premio(J.guardado, { que: 'exhibicion', tipo: 'habilidad', minutos: 1.5, dificultad: med, gano: med > 0, puesto: med ? 0 : 1 }); d.exp = (d.exp || 0) + 1; let gem = 0; d.expo = d.expo || 0; if (med + 1 > d.expo) { gem = Autodromo.gema([Economia.LOGRO.chico, Economia.LOGRO.medio, Economia.LOGRO.grande][med]); d.expo = med + 1; } J.ganar(plata); Niveles.sumar('habilidad', 20 + med * 8); J.guardar();
    const dicen = [X.notas[0] === 10 ? 'Era justo el carro que buscábamos' : X.notas[0] > 6 ? 'Muy buena idea, casi el que pedimos' : 'Es lindo. Mira bien los números', X.notas[1] > 8 ? '¡Brilla como un espejo!' : 'Quedó bonito, con un poco de barro', X.notas[2] > 8 ? '¡Qué fotos tan buenas!' : 'Espera a que muestre bien el lado'];
    const fotos = cosa('div', 'ex-fotos'), jur = cosa('div', 'ex-jurado'), pie = cosa('div', 'fila'); fotos.append(...X.fotos); jur.append(...JURADO.map((q, i) => { const e = cosa('div', 'ex-juez'); e.style.setProperty('--c', Marcas.css(q[1])); e.append(cosa('strong', '', X.notas[i]), cosa('b', '', q[0]), cosa('small', '', dicen[i])); return e; }));
    const otra = cosa('button', 'grande', '🔁 Otra vez'), sale = cosa('button', 'ficha boton', '✖️ Salir'); otra.onclick = () => { Sonido.aro(); cerrar(true); abrir(); }; sale.onclick = () => cerrar(); pie.append(otra, sale); $('ex-fin').replaceChildren(cosa('h2', '', `${['🥉', '🥈', '🥇'][med]} ${['¡Medalla de bronce!', '¡Medalla de plata!', '¡Medalla de oro!'][med]} ${s} de 30`), fotos, jur, cosa('p', 'au-premio', `+${plata} 🪙${gem ? ` +${gem} 💎` : ''}`), pie); ver('ex-fin', true); Sonido.fanfarria(); if (med) Sonido.publico(1);
  }
  function limpiar() { for (const s of chispas3) escena.remove(s); chispas3 = []; if (!X) return; if (X.manchas) { X.manchas.forEach(q => { q.m.material.dispose(); }); if (X.manchas[0]) X.manchas[0].m.geometry.dispose(); } if (X.barro) X.barro.dispose(); if (X.m) { if (X.m.userData.sano) Carroceria.sanar(X.m); liberar(X.m); } X = null; }
  function cerrar(sigue) { if (!X) return; limpiar(); ver('exhibe', false); if (!sigue) { ver('hud', true); J.botones(); J.cam.salta = true; } }

  // ---------- Dibujar ----------
  function pintar(render, dt) {
    if (!X) return; t += dt; const w = innerWidth, h = innerHeight, alto = h > w, m = X.m; X.brinco = Math.max(0, X.brinco - dt * 2.4);
    if (X.fase === 'posa') { if (X.pausa > 0) { if ((X.pausa -= dt) <= 0) { if (X.i > 2) { final(); } else pideFoto(); } } else X.giro += dt * (1.15 + X.i * .25); } else if (X.fase === 'lava') { const hay = X.manchas.some(q => { if (q.vida <= 0) return false; N3.copy(q.n).applyAxisAngle(camara.up, X.giro); return N3.z > .1; }); X.giro += dt * (hay ? .32 : 2.6); X.t -= dt; escribe('ex-reloj', `⏱️ ${Math.max(0, Math.ceil(X.t))} · ✨ ${X.van}/${X.total}`); if (X.t <= 0 || X.van >= X.total) { posar(); } } else X.giro += dt * .6;
    m.rotation.y = X.giro + X.brinco * X.brinco * 3; m.position.y = .05 + Math.abs(Math.sin(X.brinco * PI)) * .6; escena.gente.forEach((v, i) => { animarPersona(v, 0, dt, false); const s = X.fase === 'fin' ? 1 : 0; v.userData.bi.rotation.x = v.userData.bd.rotation.x = -.5 - s * (1.9 + Math.sin(t * 8 + i) * .4); });
    chispas3 = chispas3.filter(s => { s.t -= dt; s.v[1] -= 9 * dt; s.position.x += s.v[0] * dt; s.position.y += s.v[1] * dt; s.position.z += s.v[2] * dt; s.scale.setScalar(Math.max(.01, s.t * 1.6)); if (s.t > 0) return true; escena.remove(s); return false; });
    const largo = CHASIS[X.l[X.cual].tipo].z > 1.75 ? 1.18 : 1, elige = X.fase === 'elige' || X.fase === 'fin'; camara.aspect = w / h; camara.fov = alto ? 56 : 38; camara.position.set(0, 4.2, (alto ? 15.5 : 13.6) * largo); camara.lookAt(0, 1.3, 0); camara.setViewOffset(w, h, 0, h * (elige ? alto ? .16 : .2 : alto ? .02 : .03), w, h);
    render.render(escena, camara);
    if (X.pide) { X.pide = false; const c = document.createElement('canvas'), o = render.domElement, r = Math.min(o.width, o.height * 1.4) * .64, a = r / 1.45; c.width = 220; c.height = 152; c.getContext('2d').drawImage(o, (o.width - r) / 2, Math.max(0, (o.height - a) / 2 - o.height * .01), r, a, 0, 0, 220, 152); X.fotos.push(c); }
  }
  return { abrir, cerrar, pintar, escoger, nota1, notaFoto, dato, frotar, get activa() { return !!X; }, get X() { return X; }, preparar(j) { J = j; $('ex-salir').onclick = () => cerrar(); const z = $('ex-zona'); z.addEventListener('pointermove', frotar); z.addEventListener('pointerdown', frotar); Paneles.alCerrar('exhibe', () => cerrar()); } };
})();
