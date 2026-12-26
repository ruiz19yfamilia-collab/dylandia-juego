'use strict';
// 💡 La Gran Trivia en la pantalla: el panel para escoger, el plató de televisión, el Profe Búho, la ruleta, las preguntas, los comodines y los premios.
// El árbitro es trivia.js y las preguntas están en preguntas.js. Se entra por Menú → Desafíos. Llega lo mismo jugando solo o con amigos: recibir(vista).
const Concurso = (() => {
  const T = Trivia, P = Preguntas, E3 = Estadio, { cil, esf, cono, aro } = E3.piezas, X90 = Math.PI / 2, lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), MED = ['🥉', '🥈', '🥇'], META = [10, 30, 75], GEMAS = [2, 4, 8], TODO_ORO = 1000, LETRAS = ['A', 'B', 'C', 'D'], TONO = ['#e5263f', '#2468e0'];
  let J, E = null, YO = 1, sala = 0, solo = null, visto = 0, reloj = 0, clave = '', llego = 0, fin3 = null, cobro = null, gt = 0, puse = -1, U = {}, giro = null, buho = null, pantalla = null, focos = [], atril = new Map(), antesP = {}, tic = -1, nivelR = 2, dice = 0, vistas = null, premiado = '';
  const cosa = (t, c = '', txt = '', f = null) => { const q = document.createElement(t); q.className = c; q.textContent = txt; if (f) q.onclick = f; return q; };
  const datos = () => { const g = J.guardado; let d = g.trivia; if (!d || typeof d !== 'object' || Array.isArray(d)) d = g.trivia = {}; if (!d.m || typeof d.m !== 'object') d.m = {}; if (!d.ins || typeof d.ins !== 'object') d.ins = {}; if (!Array.isArray(d.v)) d.v = []; if (!Array.isArray(d.op)) d.op = ['facil', 'normal', 'versus', 'todas']; if (!d.nv || typeof d.nv !== 'object') d.nv = {}; d.n = d.n || 0; d.g = d.g || 0; return d; };
  const tocar = (k, v) => { if (solo) T.tocar(solo, YO, k, v); else Red.enviar({ t: 'mesa', k, v }); };
  const R = () => Desafios.RIVALES, nombre = id => id === YO ? 'Tú' : id < 0 ? R()[(-1 - id) % R().length].nombre + (-1 - id >= R().length ? ' 2' : '') : Red.nombre(id), yo = () => E && E.l.find(q => q[0] === YO), equipos = () => E.o[2] !== 'versus';
  const equipo = k => E.o[2] === 'juntos' ? ['🤝 Nosotros', '🤖 Robots'][k] : ['🔴 Rojos', '🔵 Azules'][k];
  const grito = (t, c = '') => { const g = $('ol-grito'); g.textContent = t; g.className = c; void g.offsetWidth; g.classList.add('sale'); gt = 1.3; };
  function look(id) { if (id === YO) return { look: J.guardado.look, mascota: J.guardado.mascota, puesto: Mimos.puesto(J.guardado.mascota) }; if (id < 0) return R()[(-1 - id) % R().length]; const o = Red.otros.get(id); let l = {}, m = null; try { l = JSON.parse(o.kl)[0]; m = JSON.parse(o.km); } catch (_) { /* aún no llegan sus datos */ } return { look: l || {}, mascota: m && m[0], puesto: m && m[1] }; }

  // ---------- El panel para escoger ----------
  const opciones = () => [...datos().op];
  const resumen = op => { const o = T.opciones(op), n = T.NIVELES[o.n], d = T.DURAS[o.d], m = P.materia(o.mat); return `${n[1]} ${n[2]} · ${d[3]} preguntas · ${m ? m[1] + ' ' + m[2] : '🎡 todas las materias'} · ${T.MODOS.find(q => q[0] === o.modo)[2]}`; };
  function tarjeta() { // la primera de la lista de Desafíos
    const d = cosa('div', 'desafio trivia'), c = cosa('div', 'arriba'), t = cosa('span'), x = datos(), n = Object.values(x.ins).reduce((s, k) => s + k, 0), f = cosa('div', 'fila'); d.style.setProperty('--c', '#ffc21a'); t.append(cosa('b', '', 'Gran Trivia'), cosa('small', '', 'Preguntas de todas las materias, con ruleta y comodines. ¡Solo, en equipo o todos contra todos!')); c.append(cosa('em', '', '💡'), t); const m = cosa('div', 'medallas'); m.append(cosa('i', '', `🏆 ${x.g}`), cosa('i', '', `🎖️ ${n}/${P.MATERIAS.length * 3}`), cosa('small', '', P.MATERIAS.map(q => q[1]).join(' '))); f.append(cosa('button', 'grande', '💡 ¡Jugar!', () => abrir())); d.append(c, m, f); return d;
  }
  function abrir() { J.soltar(); ver('desafios', false); pintarPanel(); ver('trivia', true); $('tv-lista').scrollTop = 0; }
  function pintarPanel(txt) {
    const d = datos(), op = d.op, o = T.opciones(op), grupo = (t, l, k, id) => { const g = cosa('div', 'tv-grupo'), f = cosa('div', 'tv-fichas de-' + id); g.append(cosa('b', '', t), f); f.append(...l.map(([v, ico, n, x]) => { const b = cosa('button', 'tv-ficha' + (op[k] === v ? ' va' : ''), '', () => { op[k] = v; Sonido.aro(); J.guardar(); const y = $('tv-lista').scrollTop; pintarPanel(); $('tv-lista').scrollTop = y; }); b.setAttribute('aria-pressed', op[k] === v); b.append(cosa('em', '', ico), cosa('span', '', n), ...(x ? [cosa('small', '', x)] : [])); return b; })); return g; };
    $('tv-texto').textContent = txt || `Quien gana se lleva hasta ${T.premio(o, true, 0, 99)} 🪙`;
    const ins = cosa('div', 'tv-grupo'), li = cosa('div', 'tv-insignias'); ins.append(cosa('b', '', '🎖️ Mis insignias'), li); li.append(...P.MATERIAS.map(([id, ico, n, c]) => { const k = d.ins[id] || 0, v = d.m[id] || 0, s = cosa('span', k ? 'ya' : ''); s.style.setProperty('--c', c); const b = cosa('i'); b.style.width = (k > 2 ? 100 : lim(v / META[k]) * 100) + '%'; s.append(cosa('em', '', ico + (k ? MED[k - 1] : '')), cosa('b', '', n), cosa('small', '', k > 2 ? '¡Completa!' : `${v} de ${META[k]}`), b); return s; }));
    $('tv-lista').replaceChildren(grupo('¿Qué tan difícil?', T.NIVELES.map(q => q.slice(0, 4)), 0, 'cuatro'), grupo('¿Cuántas preguntas?', T.DURAS.map(q => [q[0], q[1], q[2], q[3] + ' preguntas']), 1, 'tres'), grupo('¿Cómo juegan?', T.MODOS, 2, 'tres'), grupo('¿De qué?', [['todas', '🎡', 'Todas'], ...P.MATERIAS.map(q => q.slice(0, 3))], 3, 'muchas'), ins);
  }
  function conAmigos() { if (!Red.hayAmigos()) { Sonido.no(); return pintarPanel('👥 No hay amigos conectados. ¡Juega solo mientras llegan!'); } ver('trivia', false); Familia.salir(); Red.crear(Reglas.ficha(T.ID)); }
  const limpiaTodo = () => { Paneles.cerrar('olimpo'); ver('invitacion', false); };
  function jugarSolo() {
    Familia.salir(); cerrar(); Red.salirSala(); YO = 1; J.soltar(); limpiaTodo(); const d = datos(); nivelR = lim(d.nv[d.op[0]] ?? 1, 0, 4); vistas = new Set(d.v); solo = T.crear(T.ID, [YO], Date.now(), Math.random, 0, d.op, nivelR, vistas); recibir({ ...T.ver(solo, YO, Date.now()), sala: 0 });
  }

  // ---------- Entrar, recibir y salir ----------
  function recibir(m) {
    if (m.sala) { YO = Red.yo(); solo = null; } visto = 0; sala = m.sala || 0; const nuevo = !E || E.ini !== m.ini; E = m; if (!Array.isArray(E.e)) delete E.e; llego = performance.now(); /* el servidor manda e: 'va' en todos los juegos */
    if (nuevo) { clave = ''; puse = -1; cobro = null; fin3 = null; antesP = {}; limpiaTodo(); ver('hud', false); ver('olimpo', true); $('olimpo').className = 'trivia'; escenario(); Sonido.fanfarria(); Sonido.publico(.8); E3.anima(1.5); }
    else if (E.f === 'ruleta' && clave !== E.i + E.f && E.l.some(q => !E3.lista.some(x => x.id === q[0]))) { escenario(); atriles(); } // entró un robot en lugar de quien se fue
    const hay = new Set(E.l.map(q => q[0])); for (const q of E3.lista) { q.g.visible = hay.has(q.id); const a = atril.get(q.id); if (a) a.g.visible = q.g.visible; }
    const k = E.i + E.f; if (k !== clave) { clave = k; etapa(); } pintar();
  }
  const escenario = () => E3.armar(T.ID, E.l.map(q => ({ id: q[0], yo: q[0] === YO, nombre: nombre(q[0]), ...look(q[0]) })));
  function cerrar() { solo = null; callar(); if (!E) return; E = null; fin3 = null; if (pantalla) pantalla.tex.dispose(); buho = pantalla = null; focos = []; atril.clear(); limpiaZona(); E3.cerrar(); $('olimpo').className = ''; ver('olimpo', false); ver('hud', true); J.botones(); J.cam.salta = true; }
  function salir(avisa) { if (!E) return; if (!solo && E.f !== 'fin') Red.enviar({ t: 'salgo', sala }); guardarVistas(); cerrar(); if (avisa) J.aviso('👋 ¡Vuelve cuando quieras!'); }
  function final() { if (!E) return; E.f = 'fin'; if (cobro) botonesFin(); else cerrar(); }
  function guardarVistas() { if (!vistas) return; datos().v = [...vistas].slice(-300); vistas = null; J.guardar(); }

  // ---------- El plató ----------
  function plato(fijo, pon, colores) {
    const N = 48, p = [cil(19, 19.6, .5, 0, -.27, 0, 0x2f1f78, null, N), cil(15, 15, .06, 0, 0, 0, 0x4a2fb8, null, N), cil(12.6, 12.6, .06, 0, .02, 0, 0x5f3fe0, null, N), caja(160, .2, 130, 0, -.62, 0, 0x150c3c, null, -1)]; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; p.push(caja(.5, .04, 5.4, Math.sin(a) * 9.4, .07, Math.cos(a) * 9.4, k % 2 ? 0x7a58ff : 0x4327a8, [0, a, 0], -1)); }
    for (const s of [1, -1]) { p.push(cil(.55, .7, 12, s * 12.5, 6, -8.5, 0x3a2390, null, 14)); for (let f = 0; f < 5; f++) p.push(caja(2.6, 1.2 + f * 1.3, 24, s * (21 + f * 2.6), .1 + f * .65, -1, f % 2 ? 0x3a2390 : 0x4b30ac, null, -1)); } p.push(caja(27, .9, 1, 0, 12.2, -8.5, 0x3a2390, null, .1), caja(18.6, 9, .5, 0, 6.6, -9.6, 0x120a35, null, .2)); pon(p);
    const bri = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false }), bo = [aro(15.1, .09, 0, .06, 0, 0xffc21a, [X90, 0, 0]), aro(19.1, .1, 0, -.02, 0, 0xff4fa3, [X90, 0, 0])]; for (let k = 0; k <= 22; k++) bo.push(bola(.17, -13 + k * 1.182, 12.75, -8, k % 2 ? 0xffe67a : 0xff7ac0, 1)); for (const s of [1, -1]) for (let k = 0; k < 9; k++) bo.push(bola(.15, s * 12.5, 1.5 + k * 1.2, -7.85, k % 2 ? 0xffe67a : 0x7ae0ff, 1)); pon(bo, 0, 0, 0, bri);
    // La pantalla gigante: muestra la materia de cada pregunta
    const c = document.createElement('canvas'); c.width = 768; c.height = 384; const tex = new THREE.CanvasTexture(c), m = new THREE.Mesh(new THREE.PlaneGeometry(17.4, 8.2), new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false })); tex.encoding = THREE.sRGBEncoding; m.position.set(0, 6.6, -9.3); fijo.add(m); pantalla = { c, tex }; escribirPantalla('💡', 'GRAN TRIVIA', '#5f3fe0');
    // Reflectores
    focos = [-9, -3, 3, 9].map((x, i) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(.25, 2.6, 15, 18, 1, true).translate(0, -7.5, 0), new THREE.MeshBasicMaterial({ color: [0xff7ac0, 0x7ae0ff, 0xffe67a, 0xa78bff][i], transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false })); q.position.set(x, 13, -6); fijo.add(q); return q; });
    // El Profe Búho
    const g = new THREE.Group(), cu = new THREE.Mesh(juntar([esf(.78, .95, .7, 0, 0, 0, 0x9a6a3c), esf(.58, .72, .3, 0, -.1, .48, 0xf3ddb0), esf(.8, .6, .66, 0, .95, 0, 0xa87643), ...[1, -1].flatMap(s => [esf(.33, .33, .14, s * .3, 1, .55, 0xffffff), cono(.17, .42, s * .52, 1.5, .05, 0x8a5a30, [0, 0, -s * .35], 8), esf(.17, .06, .24, s * .28, -.95, .2, 0xffa62b), aro(.35, .045, s * .3, 1, .62, 0xffc21a)]), cono(.13, .3, 0, .8, .72, 0xffa62b, [X90 + .4, 0, 0], 8), cil(.5, .5, .1, 0, 1.52, 0, 0x22264f), caja(1.25, .08, 1.25, 0, 1.62, 0, 0x22264f, [0, .5, 0], .02), cil(.03, .03, .4, .55, 1.44, .3, 0xffc21a), bola(.09, .55, 1.22, .3, 0xffc21a), caja(.34, .2, .1, 0, .34, .62, 0xe5263f, null, .04)]), matMate); g.add(cu);
    const ojos = [1, -1].map(s => { const o = new THREE.Mesh(juntar([bola(.14, 0, 0, 0, 0x1b1a33), bola(.05, .05, .06, .11, 0xffffff)]), matMate); o.position.set(s * .3, 1, .66); g.add(o); return o; }), alas = [1, -1].map(s => { const a = new THREE.Group(); a.position.set(s * .7, .25, 0); a.add(new THREE.Mesh(juntar([esf(.16, .62, .4, s * .1, -.45, 0, 0x7f5430), esf(.12, .4, .28, s * .16, -.7, 0, 0x6b4526)]), matMate)); g.add(a); return a; }); g.position.set(0, 2.4, 3); fijo.add(g); buho = { g, ojos, alas, t: 0, feliz: 0, x: 0, y: 2.4, z: 3 };
    // Público a los lados
    const geo = juntar([caja(.75, .95, .5, 0, .5, 0, 0xffffff, null, -1), { g: new THREE.IcosahedronGeometry(.36, 1), p: [0, 1.3, 0], c: 0xf0c8a0 }]), o = new THREE.Object3D(), k3 = new THREE.Color(), l = []; for (let f = 0; f < 5; f++) { const q = new THREE.InstancedMesh(geo, matMate, 24); for (let k = 0; k < 24; k++) { const s = k % 2 ? 1 : -1; o.position.set(s * (21 + f * 2.6) + Math.random() * .3, .75 + f * 1.3, -12 + (k >> 1) * 1.95); o.rotation.y = -s * X90; o.updateMatrix(); q.setMatrixAt(k, o.matrix); q.setColorAt(k, k3.set(colores[Math.floor(Math.random() * 7)])); } q.frustumCulled = false; fijo.add(q); l.push(q); } return l;
  }
  function escribirPantalla(ico, t, color) { if (!pantalla) return; const x = pantalla.c.getContext('2d'), w = 768, h = 384, g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, color); g.addColorStop(1, '#1b1048'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffd23f'; x.lineWidth = 12; x.strokeRect(10, 10, w - 20, h - 20); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '150px sans-serif'; x.fillText(ico, w / 2, 140); x.font = 'bold 72px "Trebuchet MS",sans-serif'; x.fillText(t.toUpperCase(), w / 2, 298, w - 80); pantalla.tex.needsUpdate = true; }
  // Un atril para cada uno, con el color de su equipo y una lámpara que dice si ya respondió
  function atriles() { atril.clear(); for (const q of E3.lista) { const e = (E.l.find(x => x[0] === q.id) || [])[2], c = e < 0 || e === undefined ? [0xff4d6d, 0xffb02e, 0x3ddc84, 0x3aa0ff, 0xa66bff, 0xff7ac0, 0x35d6c5, 0xffd23f][q.i % 8] : [0xe5263f, 0x2468e0][e], g = E3.nuevo([caja(1.5, 1, .55, 0, .5, 0, c, null, .1), caja(1.75, .14, .8, 0, 1.06, 0, 0xffffff, null, .05), caja(1.1, .5, .06, 0, .52, .29, 0xffffff, null, .04), cil(.03, .03, .4, .45, 1.28, .1, 0x22304f, [.3, 0, 0])], q.x, 0, 1.05), luz = new THREE.Mesh(new THREE.SphereGeometry(.16, 14, 10), new THREE.MeshBasicMaterial({ color: 0x59637a, toneMapped: false })); luz.position.set(-.5, 1.28, .1); g.add(luz); atril.set(q.id, { g, luz, c }); } }
  const lampara = (id, c) => { const a = atril.get(id); if (a) a.luz.material.color.set(c); };

  // ---------- Etapas ----------
  function limpiaZona() { U = {}; giro = null; $('ol-zona').replaceChildren(); $('ol-zona').className = ''; $('ol-botones').replaceChildren(); $('ol-botones').className = ''; $('ol-dato').textContent = ''; $('ol-gente').replaceChildren(); $('ol-vivo').textContent = ''; carta(); }
  const carta = (...q) => { $('ol-carta').replaceChildren(...q); ver('ol-carta', q.length > 0); };
  const listo = (t, clase = 'grande') => { const b = cosa('button', clase, t, () => { b.disabled = true; b.textContent = solo ? '⏳' : '⏳ Esperando…'; Sonido.aro(); tocar(2, Math.max(0, E.i)); }); return b; };
  const cerca = (V, M, vert) => { const m = E3.yo(), a = Math.sin(performance.now() / 2600) * .35; V.set(m.x + a - .3, 2.7, vert ? 8.4 : 7.8); M.set(m.x - .5, vert ? 1.9 : 1.75, .4); return vert ? [0, .28] : [.2, 0]; };
  const busto = () => { // todos en su puesto y mirando al frente
    for (const q of E3.lista) { q.baila = false; q.pose = null; }
  };
  function habla(t) { $('ol-vivo').textContent = '🦉 ' + t; dice = 5; if (buho) buho.feliz = .8; }
  const uno = l => l[Math.floor(Math.random() * l.length)];
  function etapa() {
    const f = E.f, antes = $('olimpo').dataset.f; $('olimpo').dataset.f = f; callar(); tic = -1; if (f !== 'respuesta' && f !== 'pregunta') limpiaZona(); else carta();
    if (f === 'aviso') {
      E3.limpiar(false); atriles(); busto(); E3.lista.forEach(q => { q.baila = true; }); E3.foto('frente'); escribirPantalla('💡', 'GRAN TRIVIA', '#5f3fe0'); habla('¡Bienvenidos! Soy el Profe Búho'); const o = T.opciones(E.o), n = T.NIVELES[o.n], ay = cosa('div', 'ayudas');
      ay.append(...T.COMODINES.map(([, ico, t], i) => { const s = cosa('span'); s.append(cosa('em', '', ico), cosa('small', '', `${t}: ${['quita dos respuestas falsas', 'si fallas, intentas de nuevo', 'esa pregunta te da el doble'][i]}`)); return s; }));
      const mio = yo(); const nu = cosa('small', 'num', `${n[1]} ${n[2]} · ${E.n} preguntas · `); nu.append(cosa('b', 'cuenta')); carta(nu, cosa('h2', '', '💡 ¡La Gran Trivia!'), ...(equipos() && mio ? [cosa('b', 'tv-eq e' + mio[2], `Juegas con: ${equipo(mio[2])}`)] : []), cosa('p', 'regla', 'Responde rápido y acierta seguido: ¡las rachas dan más puntos!'), ay, listo('👍 ¡Listo!'));
    } else if (f === 'ruleta') { busto(); for (const q of E3.lista) lampara(q.id, 0x59637a); E3.foto('trivia', cerca); ruleta(); }
    else if (f === 'seguro') seguro();
    else if (f === 'pregunta') { puse = -1; pregunta(); }
    else if (f === 'respuesta') { if (antes !== 'pregunta' || !U.ops) pregunta(); respuesta(); }
    else if (f === 'tabla') tabla();
    else if (f === 'podio') podio();
  }
  function cabeza(z) { const R3 = T.RONDAS[E.ro], c = cosa('div', 'tv-cab'), m = P.materia(E.m); c.append(cosa('b', 'tv-num', `${E.i + 1}/${E.n}`)); if (m) { const b = cosa('b', 'tv-mat', `${m[1]} ${m[2]}`); b.style.setProperty('--c', m[3]); c.append(b); } if (E.i === E.n - 1) c.append(cosa('b', 'tv-ron', '🏁 ¡La última!')); else if (E.ro !== 'normal') c.append(cosa('b', 'tv-ron', `${R3[0]} ×${String(R3[4]).replace('.', ',')}`)); z.append(c); return c; }
  function ruleta() {
    const z = $('ol-zona'), R3 = T.RONDAS[E.ro], abre = E.i % T.CADA === 0; z.className = 'tv-zona tv-gira'; const m = P.MATERIAS.findIndex(q => q[0] === E.m), n = P.MATERIAS.length, w = cosa('div', 'tv-rueda'), d = cosa('div', 'tv-disco'), t = cosa('b', 'tv-sale', E.i === E.n - 1 ? '🏁 ¡Última pregunta!' : `Pregunta ${E.i + 1} de ${E.n}`);
    d.style.background = `conic-gradient(${P.MATERIAS.map((q, i) => `${q[3]} ${i / n * 360}deg ${(i + 1) / n * 360}deg`).join(',')})`; P.MATERIAS.forEach((q, i) => { const e = cosa('em', '', q[1]); e.style.transform = `rotate(${(i + .5) / n * 360}deg) translateY(calc(var(--r)*-.74))`; d.append(e); }); w.append(d, cosa('i', 'tv-aguja', '▼')); if (abre) z.append(cosa('b', 'tv-ronda', `${R3[0]} ${R3[1]}`), cosa('small', 'tv-dice', R3[2])); z.append(w, t);
    const falta = Math.max(.4, E.ms / 1000 - .9); giro = { d, t, m, de: Math.random() * 360, a: 360 * 4 - (m + .5) / n * 360 + (Math.random() - .5) * 14, dura: falta, u: 0, k: -1 }; if (abre) { grito(`${R3[0]} ${R3[1]}`, 'medio3'); if (E.i) Sonido.tambor(); } habla(uno(['¿Qué materia saldrá?', '¡Gira, gira!', 'Prepárense…', '¡Redoble de tambores!']));
  }
  function pasoRuleta(dt) { const G = giro, n = P.MATERIAS.length; if (!G || G.fin) return; G.u = Math.min(1, G.u + dt / G.dura); const e = 1 - (1 - G.u) ** 3, a = G.de + (G.a - G.de) * e, k = Math.floor(((-a % 360 + 360) % 360) / 360 * n); G.d.style.transform = `rotate(${a}deg)`; if (k !== G.k) { G.k = k; Sonido.llave(); } if (G.u >= 1) { G.fin = 1; const q = P.MATERIAS[G.m]; G.t.textContent = `${q[1]} ¡${q[2]}!`; G.t.style.background = q[3]; G.t.classList.add('ya'); escribirPantalla(q[1], q[2], q[3]); Sonido.estrella(); habla(`¡${q[2]}!`); } }
  function seguro() {
    const z = $('ol-zona'); z.className = 'tv-zona'; cabeza(z); const f = cosa('div', 'tv-seguro'), v = yo(); z.append(cosa('b', 'tv-preg', '¿Qué tan seguro estás de acertar la última?'), f, cosa('small', 'tv-dice', 'Si fallas, bajan tus puntos, pero nunca tus monedas'), cosa('b', 'cuenta3')); habla('¡La última! Piensen bien'); Sonido.tambor();
    if (v) f.append(...T.SEGURO.map(([ico, t, x], k) => { const b = cosa('button', 'tv-ficha', '', () => { [...f.children].forEach(q => { q.disabled = true; }); b.classList.add('va'); Sonido.aro(); tocar(4, k); }); b.append(cosa('em', '', ico), cosa('span', '', t), cosa('small', '', x === 1 ? 'Vale normal. No pierdes nada' : `Vale ×${x}. Si fallas: −${(x - 1) * 100}`)); return b; }));
  }
  function bandera(k) { const c = document.createElement('canvas'), W = c.width = 300, H = c.height = 200, x = c.getContext('2d'), [, , t, col, pa] = P.BANDERAS[k]; c.className = 'tv-bandera'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Una bandera'); x.fillStyle = col[0]; x.fillRect(0, 0, W, H); if (t === 'h' || t === 'v') { const p = pa || col.map(() => 1), s = p.reduce((a, b) => a + b, 0); let a = 0; col.forEach((q, i) => { x.fillStyle = q; const b = a + p[i] / s; if (t === 'h') x.fillRect(0, a * H, W, (b - a) * H + 1); else x.fillRect(a * W, 0, (b - a) * W + 1, H); a = b; }); } else { x.fillStyle = col[1]; if (t === 'o') { x.beginPath(); x.arc(k === 'bd' ? W * .45 : W / 2, H / 2, k === 'bd' ? H / 3 : H * .3, 0, 7); x.fill(); } else if (t === 'c') { x.fillRect(W * .3, 0, H * .2, H); x.fillRect(0, H * .4, W, H * .2); } else { x.fillRect(W / 2 - 20, H * .19, 40, H * .62); x.fillRect(W / 2 - H * .31, H / 2 - 20, H * .62, 40); } } return c; }
  function pregunta() {
    limpiaZona(); const z = $('ol-zona'), q = E.q, v = yo(), m = P.materia(E.m); z.className = 'tv-zona tv-juega' + (q.img ? ' conimg' : ''); z.style.setProperty('--c', m[3]); const c = cabeza(z); if (voz()) { const b = cosa('button', 'tv-voz', '🔊', () => leer()); b.setAttribute('aria-label', 'Leer la pregunta en voz alta'); c.append(b); }
    const ba = cosa('div', 'tv-tiempo'); U.barra = cosa('i'); ba.append(U.barra); z.append(ba); const pr = cosa('div', 'tv-preg'); if (q.img) pr.append(q.img.startsWith('b:') ? bandera(q.img.slice(2)) : cosa('em', [...q.img].length > 6 ? 'varios' : '', q.img)); pr.append(cosa('span', '', q.t)); z.append(pr);
    const o = cosa('div', 'tv-ops'); U.ops = q.o.map((t, k) => { const b = cosa('button', 'tv-op o' + k); b.append(cosa('i', '', LETRAS[k]), cosa('span', t.length > 16 ? 'larga' : '', t), cosa('small')); b.addEventListener('pointerdown', e => { e.preventDefault(); escoger(k); }); o.append(b); return b; }); z.append(o);
    const co = cosa('div', 'tv-com'); U.com = T.COMODINES.map(([, ico, t], k) => { const b = cosa('button', '', ''); b.append(cosa('em', '', ico), cosa('span', '', t)); b.addEventListener('pointerdown', e => { e.preventDefault(); const y = yo(); if (!y || E.f !== 'pregunta' || y[5] || puse >= 0 || y[4] & 1 << k || b.disabled) return; b.disabled = true; Sonido.estrella(); grito(`${ico} ¡${t}!`, 'medio3'); tocar(3, k); }); co.append(b); return b; }); U.racha = cosa('b', 'tv-racha'); co.append(U.racha); if (v) z.append(co); if (!E3.lista.some(x => x.g.visible)) return; E3.foto('trivia', cerca); $('ol-vivo').textContent = '';
  }
  function escoger(k) { const v = yo(); if (!v || E.f !== 'pregunta' || v[5] || puse >= 0 || U.ops[k].disabled) return; puse = k; Sonido.tono(4); U.ops[k].classList.add('mia'); tocar(1, k); }
  function respuesta() {
    const v = yo(), ok = E.ok, bien = v && v[8] === ok, gana = v ? v[9] : 0; if (v) Aprende.anota(J.guardado, 'm:' + E.m, bien ? 1 : 0); if (U.barra) U.barra.parentNode.classList.add('fin'); U.ops.forEach((b, k) => { b.disabled = true; b.classList.toggle('bien', k === ok); b.classList.toggle('mal', k !== ok && !!v && v[8] === k); b.classList.toggle('nada', k !== ok && !(v && v[8] === k)); b.querySelector('small').textContent = E.l.filter(q => q[8] === k && q[0] !== YO).map(q => nombre(q[0])).join(', '); });
    for (const q of E.l) { const x = E3.de(q[0]), si = q[8] === ok; lampara(q[0], si ? 0x35e07a : 0xff5a5a); if (x) { x.baila = si; x.pose = si ? null : u => { u.bi.rotation.z = -.7; u.bd.rotation.z = .7; u.bi.rotation.x = u.bd.rotation.x = -.5; }; } }
    const z = $('ol-zona'), co = z.querySelector('.tv-com'), r = cosa('div', 'tv-res ' + (bien ? 'si' : 'no')); const k = v ? v[3] : 0; r.append(cosa('b', '', !v ? '' : bien ? `✅ +${gana}${k > 1 ? ` · 🔥 ${k} seguidas` : ''}` : `${v[8] < 0 ? '⏰ Se acabó el tiempo' : '💡 ¡Casi!'}${gana < 0 ? ` ${gana}`.replace('-', '−') : ''}`), ...(E.dato ? [cosa('small', '', '📌 ' + E.dato)] : []), listo('▶', 'tv-sigue')); if (!E.dato) r.classList.add('sola'); if (co) co.replaceWith(r); else z.append(r);
    r.querySelector('button').setAttribute('aria-label', 'Seguir'); if (bien) { Sonido.moneda(); setTimeout(() => Sonido.tono(Math.min(10, 4 + k)), 120); E3.anima(1 + k * .1); const m = E3.yo(); E3.confeti(m.x, 3, 1, 20 + k * 6, 5); if (k === 3 || k === 5 || (k > 5 && k % 5 === 0)) { grito(`🔥 ¡${k} seguidas!`, 'medio3'); Sonido.fanfarria(); } } else if (v) Sonido.no();
    habla(bien ? uno(['¡Correcto!', '¡Muy bien pensado!', '¡Qué cabeza!', '¡Exacto!', '¡Así se hace!']) : uno(['Era difícil. ¡Vamos por otra!', 'Ahora ya lo sabes', 'De los errores se aprende', '¡La próxima es tuya!'])); if (buho) buho.feliz = bien ? 2 : .5; if (v && solo) anota(bien); else if (v) anota(bien);
  }
  // Cada acierto cuenta para la insignia de su materia
  function anota(bien) { const k = E.ini + ':' + E.i; if (!bien || premiado === k) return; premiado = k; const d = datos(); d.m[E.m] = (d.m[E.m] || 0) + 1; J.guardar(); }
  function tabla() {
    E3.foto('frente'); busto(); const l = [...E.l].sort((a, b) => b[1] - a[1]), ol = cosa('ol', 'desliza'), tope = Math.max(1, l[0][1]); E3.lista.forEach(q => { q.baila = q.id === l[0][0]; }); l.forEach((q, i) => { const li = cosa('li', (q[0] === YO ? 'yo' : '') + (q[2] >= 0 ? ' e' + q[2] : '')), b = cosa('b', '', `${['🥇', '🥈', '🥉'][i] || i + 1 + '.º'} ${nombre(q[0])}`), s = cosa('span', '', `✅ ${q[6]}`), n = cosa('i', '', q[1]), w = cosa('u'); w.style.width = q[1] / tope * 100 + '%'; li.append(w, b, s, n); ol.append(li); });
    const sig = T.RONDAS[E.rs] || T.RONDAS.normal; carta(cosa('h2', '', l[0][0] === YO ? '🌟 ¡Vas ganando!' : '📊 Así van'), ...(E.e ? [marcador()] : []), ol, cosa('p', 'van', `Sigue: ${sig[0]} ${sig[1]}. ${sig[2]}`), listo('▶ Seguir')); Sonido.fanfarria(); escribirPantalla('📊', 'Marcador', '#c2476a'); habla(l[0][0] === YO ? '¡Tenemos líder!' : `¡${nombre(l[0][0])} va adelante!`); if (E.e) E3.lista.forEach(q => { const e = (E.l.find(x => x[0] === q.id) || [])[2]; q.baila = e === (E.e[0] >= E.e[1] ? 0 : 1); });
  }
  function marcador() { const d = cosa('div', 'tv-vs'); [0, 1].forEach(k => d.append(cosa('b', 'e' + k + (E.e[k] >= E.e[1 - k] ? ' gana' : ''), `${equipo(k)} ${E.e[k]}`))); return d; }

  // ---------- El final ----------
  function gane() { const m = yo(); return !!m && (equipos() ? E.e[m[2]] >= E.e[1 - m[2]] : E.or[0][0] === YO); }
  function podio() {
    guardarVistas(); const v = yo(); escribirPantalla('🏆', '¡Campeones!', '#d99a00'); if (!v) return; atril.clear(); cobro = premiar(); Sonido.tambor(); if (buho) { buho.feliz = 9; }
    fin3 = E3.podio(E.or, (n, q) => { Sonido.campana(7 - n * 2); if (!n) { Sonido.fanfarria(); Sonido.publico(1); } grito(`${['🥇', '🥈', '🥉'][n]} ${q.yo ? '¡TÚ!' : q.nombre}`, 'oro' + n); }); fin3.listo = false;
  }
  function premiar() {
    const g = J.guardado, d = datos(), v = yo(), gano = gane(), puesto = equipos() ? 1 : E.or.findIndex(q => q[0] === YO), o = T.opciones(E.o), l = []; let n = Economia.cobra(g, 'trivia', T.premio(o, gano, puesto, v[6], !!solo)), gemas = 0; d.n++; if (gano) d.g++;
    if (solo) { const k = E.o[0]; d.nv[k] = lim((d.nv[k] ?? 1) + (gano ? 1 : puesto > 1 ? -1 : 0), 0, 4); }
    for (const [id, ico, nom] of P.MATERIAS) { while ((d.ins[id] || 0) < 3 && (d.m[id] || 0) >= META[d.ins[id] || 0]) { const k = d.ins[id] = (d.ins[id] || 0) + 1; gemas += GEMAS[k - 1]; l.push([MED[k - 1] + ico, `¡Insignia de ${nom}!`, `+${GEMAS[k - 1]} 💎`]); } }
    if (P.MATERIAS.every(q => d.ins[q[0]] >= 1) && !(g.ropa || []).includes('cabeza:birrete')) { (g.ropa = g.ropa || []).push('cabeza:birrete'); l.push(['🎓', '¡Premio único! Birrete de sabio', 'Por tener insignia en todas las materias. Está en tu ropa']); }
    if (P.MATERIAS.every(q => d.ins[q[0]] >= 3) && !d.todo) { d.todo = 1; n += TODO_ORO; l.push(['👑', '¡Sabes de todo!', `Todas las insignias de oro: +${TODO_ORO} 🪙`]); }
    J.ganar(n); if (gemas) { g.diamantes = (g.diamantes || 0) + gemas; pintarBolsa(); } Niveles.sumar('trivia', 25 + Math.min(40, v[6] * 3) + (gano ? 20 : 0)); Atleta.sumar('concentracion', Math.min(20, 4 + v[6]), true); J.guardar(); return { n, l, gano, puesto };
  }
  function cartaFin() {
    E3.aparte(); const v = yo(), c = cobro, mj = (E.mj.find(q => q[0] === YO) || [0, 0])[1]; carta(cosa('h2', '', c.gano ? equipos() ? `🏆 ¡Ganó tu equipo!` : '🏆 ¡Ganaste la Gran Trivia!' : equipos() ? '👏 ¡Buen trabajo en equipo!' : `👏 ¡Quedaste de ${c.puesto + 1}.º!`), ...(E.e ? [marcador()] : []), cosa('p', '', `${v[1]} puntos · ✅ ${v[6]} de ${E.n}${mj > 1 ? ` · 🔥 ${mj} seguidas` : ''}`), cosa('p', 'sube', `Ganas ${c.n} 🪙`), ...c.l.map(q => { const d = cosa('div', 'gana'); d.append(cosa('em', '', q[0]), cosa('b', '', q[1]), cosa('small', '', q[2])); return d; }), cosa('div', 'fila')); botonesFin(); if (c.l.length) { Sonido.compra(); E3.confeti(0, 6, E3.PZ + 2, 60, 7); }
  }
  function botonesFin() { const f = $('ol-carta').querySelector('.fila'); if (!f) return; const s = sala, l = [cosa('button', 'grande', '✅ Listo', () => { salir(); Retos.entregar(); })]; if (solo) l.unshift(cosa('button', 'grande claro', '🔁 Otra vez', () => jugarSolo())); else if (E.f === 'fin') l.unshift(cosa('button', 'grande claro', '🔁 Otra vez', () => { cerrar(); Red.volverSala(s); })); f.replaceChildren(...l); }

  // ---------- Leer en voz alta: solo con las voces que trae el teléfono, sin internet ----------
  const voz = () => { try { return speechSynthesis.getVoices().find(v => v.localService && /^es/i.test(v.lang)); } catch (_) { return null; } };
  const callar = () => { try { if (typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking) speechSynthesis.cancel(); } catch (_) { /* este teléfono no sabe leer */ } };
  function leer() { const v = voz(); if (!v || !E || !E.q) return; callar(); const u = new SpeechSynthesisUtterance(`${E.q.t}… ${E.q.o.map((t, k) => `${LETRAS[k]}: ${t}`).join('. ')}`); u.voice = v; u.lang = v.lang; u.rate = .95; speechSynthesis.speak(u); }

  // ---------- En cada cuadro ----------
  function pintar() {
    if (!E) return; $('ol-titulo').textContent = '💡 Gran Trivia'; const v = yo(), G4 = $('ol-gente'); G4.className = E.e ? 'eq' : '';
    if (E.f === 'podio' || E.f === 'fin' || E.f === 'tabla' || E.f === 'aviso') G4.replaceChildren(); else {
      const l = [...E.l].sort((a, b) => b[1] - a[1]), fila = q => { const s = cosa('span', (q[0] === YO ? 'yo' : '') + (q[2] >= 0 ? ' e' + q[2] : '')); s.append(cosa('b', '', `${E.f === 'pregunta' && q[5] ? '✋ ' : q[3] > 2 ? '🔥 ' : ''}${nombre(q[0])}`), cosa('small', '', q[1])); return s; }; G4.replaceChildren(...(E.e ? [0, 1].map(k => { const s = cosa('span', 'tot e' + k); s.append(cosa('b', '', equipo(k)), cosa('small', '', E.e[k])); return s; }) : []), ...(E.e ? l.filter(q => q[2] === (v ? v[2] : 0)) : l).map(fila));
    }
    if (E.f === 'pregunta') {
      for (const q of E.l) if (q[5]) lampara(q[0], 0xffd23f); if (v && U.ops) {
        const [mitad, otra, doble, no] = v[7]; if (no >= 0 && puse === no && !v[5]) { puse = -1; Sonido.boing(.8); grito('🛡️ ¡Otra vez!', 'medio3'); } U.ops.forEach((b, k) => { const x = (mitad && E.x.includes(k)) || k === no; b.disabled = x; b.classList.toggle('nada', x); b.classList.toggle('mia', puse === k); }); if (v[5] && puse < 0 && !U.ops.some(b => b.classList.contains('mia'))) U.ops.forEach(b => { b.disabled = true; });
        U.com.forEach((b, k) => { b.disabled = !!(v[4] & 1 << k) || !!v[5]; b.classList.toggle('usa', !![mitad, otra, doble][k]); b.classList.toggle('gastado', !!(v[4] & 1 << k) && ![mitad, otra, doble][k]); }); U.racha.textContent = v[5] ? (E.l.every(q => q[5]) ? '' : '⏳ Esperando…') : v[3] > 1 ? `🔥 ${v[3]}` : '';
      }
    }
    const cu = $('ol-carta').querySelector('.cuenta') || $('ol-zona').querySelector('.cuenta3'); if (cu) cu.textContent = E.f === 'seguro' ? `⏱️ ${E.s}` : `Empieza en ${E.s}`;
  }
  function tiempo3() { if (E.f !== 'pregunta') { $('ol-reloj').textContent = E.f === 'tabla' ? `⏳ ${E.s}` : ''; return; } const q = Math.max(0, E.ms - (performance.now() - llego)) / 1000, s = Math.ceil(q), k = lim(q / E.seg); if (U.barra) { U.barra.style.transform = `scaleX(${k})`; U.barra.classList.toggle('poco', q <= 5); } $('ol-reloj').textContent = `⏱️ ${s}`; $('ol-reloj').classList.toggle('poco', s <= 5); if (s <= 5 && s > 0 && s !== tic) { Sonido.bip(false); } tic = s; }
  function pasoBuho(dt) {
    const b = buho; if (!b) return; b.t += dt; b.feliz = Math.max(0, b.feliz - dt); const m = E3.yo(), v = innerHeight > innerWidth, f = E.f; let x = 0, y = 2.2, z = 3.4; if (f === 'podio' || f === 'fin') { x = -5.4; y = 4.2; z = 1; } else if (f === 'aviso' || f === 'tabla') { const n = E3.lista.length; x = -((n - 1) / 2) * 2.6 - 2.3; y = 2; z = 1.4; } else { x = m.x - (v ? 1.45 : 1.3); y = v ? 1.95 : 1.75; z = 1.75; }
    const k = 1 - Math.exp(-2.6 * dt); b.x += (x - b.x) * k; b.y += (y - b.y) * k; b.z += (z - b.z) * k; b.g.position.set(b.x, b.y + Math.sin(b.t * 2.4) * .14 + (b.feliz ? Math.abs(Math.sin(b.t * 8)) * .25 : 0), b.z); b.g.rotation.y = Math.sin(b.t * .7) * .25 + (f === 'pregunta' ? .3 : 0); b.e = (b.e || .8) + ((f === 'ruleta' || f === 'pregunta' || f === 'respuesta' || f === 'seguro' ? .42 : .8) - (b.e || .8)) * k; b.g.scale.setScalar(b.e); const a = (b.feliz ? 1.5 : .65) + Math.sin(b.t * (b.feliz ? 17 : 8)) * (b.feliz ? .8 : .35); b.alas[0].rotation.z = a; b.alas[1].rotation.z = -a; const cierra = b.t % 3.6 < .13 ? .1 : 1; b.ojos.forEach(o => { o.scale.y = cierra; });
    focos.forEach((q, i) => { q.rotation.z = Math.sin(b.t * .7 + i * 1.7) * .38; q.rotation.x = Math.sin(b.t * .5 + i) * .25; q.material.opacity = .1 + (b.feliz > 1 ? .1 : 0); });
  }
  function pintar3(render, real) {
    const lejos = ['aviso', 'tabla', 'podio', 'fin'].includes(E.f); for (const q of E3.lista) if (q.n) q.n.visible = lejos;
    const dt = Math.min(.05, real); if (gt > 0 && (gt -= dt) <= 0) $('ol-grito').className = ''; if (dice > 0 && (dice -= dt) <= 0) $('ol-vivo').textContent = '';
    if (solo && E.f !== 'fin') { if ((reloj -= real) <= 0) { reloj = .1; const t = Date.now(), r = T.paso(solo, t); if (r === 'fin') final(); else recibir({ ...T.ver(solo, YO, t), sala: 0 }); } } else if (!solo && E.f !== 'fin' && (visto += real) > 8) { cerrar(); J.aviso('📡 Se perdió la conexión con la trivia'); return; }
    if (!E) return; tiempo3(); pasoRuleta(dt); pasoBuho(dt); if (fin3 && fin3(dt) && !fin3.listo) { fin3.listo = true; cartaFin(); } E3.pintar(render, dt);
  }
  // En el computador: 1 a 4 o A a D para responder
  function tecla(e) { if (!E || E.f !== 'pregunta' || e.repeat) return; const k = ['1', '2', '3', '4'].indexOf(e.key), l = ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase()), n = k >= 0 ? k : l; if (n >= 0) { e.preventDefault(); escoger(n); } }

  // El premio por tener insignia en todas las materias
  { const { FORMAS } = Ropa.piezas; ROPA.cabeza.cosas.push(['birrete', 'Birrete de sabio', PREMIO, '🎓']); FORMAS.cabeza.birrete = () => [cil(.36, .38, .22, 0, 1.98, 0, 0x22264f, null, 24), caja(.98, .06, .98, 0, 2.12, 0, 0x22264f, [0, .4, 0], .01), bola(.06, 0, 2.17, 0, 0xffc21a), caja(.03, .03, .5, .2, 2.16, .2, 0xffc21a, [0, .8, 0], -1), cil(.03, .06, .28, .42, 1.98, .4, 0xffc21a, null, 8)]; }

  return {
    abrir, tarjeta, opciones, resumen, jugarSolo, recibir, final, cerrar, salir, plato, pintar: pintar3, bandera, premiar, get activo() { return !!E; }, get estado() { return E; }, get arbitro() { return solo; },
    preparar(j) { J = j; $('tv-cerrar').onclick = () => { ver('trivia', false); Olimpo.abrir(); }; $('tv-solo').onclick = () => { ver('trivia', false); jugarSolo(); }; $('tv-amigos').onclick = conAmigos; addEventListener('keydown', tecla); }
  };
})();
