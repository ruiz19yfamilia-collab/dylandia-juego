'use strict';
// 📸 Recuerdos: el modo foto (la cámara se mueve con el dedo, con poses, marcos y colores), la repetición en cámara lenta de los últimos segundos y el álbum.
// El álbum vive en este teléfono (IndexedDB, base «dylandia-recuerdos»): no viaja con la cuenta, porque una foto pesa más que toda la partida.
// Una pose nueva: una fila en POSES. Un marco: una fila en MARCOS. Un color: una fila en COLORES. Un plano de cámara de la repetición: una función en PLANOS.
const Recuerdos = (() => {
  const $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v), PI = Math.PI, SEG = 8, CADA = 1 / 20, MAXF = Math.round(SEG / CADA), CUERPOS = 22, DATOS = 9, TOPE = { foto: 40, video: 10 };
  let J, cinta = [], reloj = 0, F = null, R = null, epica = null, rec = null, mirando = null, base = null;
  const nodo = (tag, clase, texto) => Object.assign(document.createElement(tag), { className: clase || '', textContent: texto ?? '' });
  const libre = () => J.jugando && !vuelo && !Policia.preso() && !Olimpo.activo && !Pesca.activa && !Cine.activo && !Lugares.montado() && !Mimos.abierto() && !Gasolina.llenando() && !Pruebas.mirando();

  // ---------- La cinta: guarda dónde estaba cada cuerpo, 20 veces por segundo, solo los últimos 8 segundos ----------
  // De cada cuerpo: x, y, z, giro (4 números), vuelta de las llantas y si se veía
  function cuerpos() {
    const o = carro || jugador, l = [carro ? carro.g : jugador.g], cerca = (x, z, d) => Math.hypot(x - o.x, z - o.z) < d; if (!carro && mascota && mascota.g.visible) l.push(mascota.g);
    for (const v of autos) if (v !== carro && l.length < CUERPOS - 5 && cerca(v.x, v.z, 95)) l.push(v.g); for (const q of Red.otros.values()) if (l.length < CUERPOS && !q.auto && q.g.visible && cerca(q.x, q.z, 70)) l.push(q.g); for (const p of gente) if (l.length < CUERPOS && p.g.visible && cerca(p.x, p.z, 40)) l.push(p.g); return l;
  }
  function anotar() {
    const l = cuerpos(), viejo = cinta.length >= MAXF ? cinta.shift() : { n: new Float32Array(CUERPOS * DATOS), g: [] }, n = viejo.n; viejo.g = l; viejo.t = tiempo; viejo.c = Ciudad.id;
    l.forEach((g, i) => { const k = i * DATOS, p = g.position, q = g.quaternion, w = g.userData.ruedas; n[k] = p.x; n[k + 1] = p.y; n[k + 2] = p.z; n[k + 3] = q.x; n[k + 4] = q.y; n[k + 5] = q.z; n[k + 6] = q.w; n[k + 7] = w && w[0] ? w[0].w.rotation.x : g.userData.fase || 0; n[k + 8] = g.visible ? 1 : 0; }); cinta.push(viejo);
  }
  const copia = () => { const ult = cinta[cinta.length - 1]; if (!ult) return null; const l = []; for (let i = cinta.length - 1; i >= 0; i--) { const f = cinta[i]; if (f.c !== ult.c || (l.length && l[0].t - f.t > .6)) break; l.unshift({ t: f.t, g: [...f.g], n: f.n.slice() }); } return l.length > 30 ? l : null; };
  // Un salto grande o pasar al primer puesto: sale un botón un ratico para verlo otra vez
  let aire = 0, alto = 0, puesto = 0;
  function mirar(dt) {
    const v = carro; if (v && v.piso === false) { aire += dt; alto = Math.max(alto, v.y - Ciudad.suelo(v.x, v.z)); } else { if (aire > 1.3 && alto > 3.2) jugada('¡Qué salto!', aire * .6); aire = alto = 0; }
    const c = carrera; if (!c || c.fase !== 'corre') puesto = 0; else { if (puesto > 1 && c.puesto === 1 && c.s > c.total * .4) jugada('¡Pasaste al primer puesto!', .4); puesto = c.puesto || puesto; }
    if (epica && tiempo - epica.t > (epica.clip ? 7 : 1.1)) { if (epica.clip) { epica = null; ver('b-epica', false); } else { epica.clip = copia(); epica.t = tiempo; if (!epica.clip) epica = null; else if (!Mision.activa && !(carrera && carrera.multi)) { $('b-epica').textContent = '🎬 Ver otra vez'; $('b-epica').setAttribute('aria-label', `Ver otra vez: ${epica.que}`); ver('b-epica', true); } } }
  }
  function jugada(que, antes) { if (epica && epica.clip && tiempo - epica.t < 2) return; epica = { que, t: tiempo, en: tiempo - antes, clip: null }; }
  function paso(dt) { if (!libre()) { cinta.length = 0; return; } mirar(dt); if ((reloj -= dt) > 0) return; reloj = CADA; anotar(); }

  // ---------- La repetición ----------
  const A = new THREE.Vector3(), B = new THREE.Vector3(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
  // Si un edificio queda entre la cámara y el protagonista, la cámara se acerca
  function despeja(c, x, y, z) {
    const dx = c.x - x, dy = c.y - y, dz = c.z - z, L = Math.hypot(dx, dz) || 1; for (let t = 1; t < L; t += .5) { const k = t / L, u = x + dx * k, w = z + dz * k, h = y + dy * k; if (Rejilla.cerca(u, w).edificios.some(e => h < e.alto && u > e.x0 - .6 && u < e.x1 + .6 && w > e.z0 - .6 && w < e.z1 + .6)) { const m = Math.max(.25, (t - .8) / L); c.set(x + dx * m, y + dy * m + (1 - m) * 2, z + dz * m); break; } } c.y = Math.max(c.y, Ciudad.suelo(c.x, c.z) + .7);
  }
  // Cada plano recibe la cámara, dónde está el protagonista, su rumbo, cuánto va del plano (0 a 1), un tamaño y un punto fijo del camino
  const PLANOS = [
    (c, p, a, k, m) => c.set(p.x + Math.cos(a) * 6.5 * m - Math.sin(a) * (2 - k * 4) * m, p.y + 1.3 * m, p.z - Math.sin(a) * 6.5 * m - Math.cos(a) * (2 - k * 4) * m), // de lado
    (c, p, a, k, m) => c.set(p.x + Math.sin(a + .35) * (9 - k * 3) * m, p.y + (1 + k) * m, p.z + Math.cos(a + .35) * (9 - k * 3) * m), // de frente
    (c, p, a, k, m, f) => c.set(f.x - Math.cos(a) * 5 * m, f.y + 1.6 * m, f.z + Math.sin(a) * 5 * m), // quieta junto al camino: el carro pasa
    (c, p, a, k, m) => { const g = a + 2.4 + k * 1.7; c.set(p.x + Math.sin(g) * 11 * m, p.y + (6 - k * 2) * m, p.z + Math.cos(g) * 11 * m); }, // dron que da la vuelta
    (c, p, a, k, m) => c.set(p.x - Math.sin(a) * 6 * m - Math.cos(a) * 1.6 * m, p.y + .9 * m, p.z - Math.cos(a) * 6 * m + Math.sin(a) * 1.6 * m) // bajita por detrás
  ];
  const lugarDe = f => A.set(f.n[0], f.n[1], f.n[2]);
  function buscar(clip, t) { let i = 0; while (i < clip.length - 2 && clip[i + 1].t <= t) i++; const a = clip[i], b = clip[i + 1]; return [a, b, lim((t - a.t) / Math.max(.001, b.t - a.t), 0, 1)]; }
  function repetir(clip, en, que) {
    if (!clip || !libre()) { Sonido.no(); return J.aviso('🎬 Juega un ratico y vuelve: todavía no hay nada que repetir'); }
    { const quien = clip[en ? Math.max(0, clip.findIndex(f => f.t >= en)) : clip.length - 1].g[0]; let i = clip.length - 1; while (i > 0 && clip[i].g[0] !== quien) i--; const ult = i; while (i > 0 && clip[i - 1].g[0] === quien) i--; if (ult - i > 25) clip = clip.slice(i, ult + 1); } // si se subió o se bajó del carro, solo el pedazo que sirve
    J.soltar(); ver('b-epica', false); const fin = clip[clip.length - 1].t, ini = en ? Math.max(clip[0].t, en - 2.6) : clip[0].t, hasta = en ? Math.min(fin, en + 2.8) : fin;
    R = { clip, en, que: que || 'Repetición', t: ini, ini, fin: hasta, lento: .5, plano: -1, cambio: ini, vuelta: 0, orden: [0, 3, 2, 1, 4].sort(() => Math.random() - .5), punto: new THREE.Vector3(), mira: null, antes: performance.now() }; $('rp-titulo').textContent = '🎬 ' + R.que; ver('repe', true); ver('rp-fin', false); ver('hud', false); Sonido.foto(); ritmo(.5); grabar();
  }
  function ritmo(v) { if (!R) return; R.lento = v; for (const b of $('rp-ritmo').children) { b.classList.toggle('activa', +b.dataset.v === v); b.setAttribute('aria-pressed', +b.dataset.v === v); } }
  // Pone los cuerpos donde estaban, dibuja y los devuelve a su sitio: el juego de verdad no se entera
  function pintarRepe(dt, pinta) {
    const r = R, cerca = r.en ? Math.max(0, 1 - Math.abs(r.t - r.en) / 1.1) : 0; if (!r.acabo) r.t += dt * r.lento * (1 - cerca * .45); if (r.t >= r.fin) { r.t = r.fin; if (!r.acabo) { r.acabo = true; pararGrabar(); ver('rp-fin', true); } }
    const [a, b, k] = buscar(r.clip, r.t), antes = [], jefe = a.g[0];
    a.g.forEach((g, i) => { if (!g.parent) return; const u = g.userData, w = u.ruedas; antes.push([g, g.position.clone(), g.quaternion.clone(), g.visible, w && w.map(q => q.w.rotation.x), u.pi && !w && [u.pi.rotation.x, u.pd.rotation.x, u.bi.rotation.x, u.bd.rotation.x], u.sombra && u.sombra.visible]); let j = b.g[i] === g ? i : b.g.indexOf(g), m = i * DATOS; const o = j < 0 ? a : b; if (j < 0) j = i; j *= DATOS; const d = Math.hypot(a.n[m] - o.n[j], a.n[m + 2] - o.n[j + 2]), e = d > 12 ? 0 : k; g.position.set(mezcla(a.n[m], o.n[j], e), mezcla(a.n[m + 1], o.n[j + 1], e), mezcla(a.n[m + 2], o.n[j + 2], e)); g.quaternion.copy(Q1.set(a.n[m + 3], a.n[m + 4], a.n[m + 5], a.n[m + 6]).slerp(Q2.set(o.n[j + 3], o.n[j + 4], o.n[j + 5], o.n[j + 6]), e)); g.visible = a.n[m + 8] > .5; const f = mezcla(a.n[m + 7], o.n[j + 7], e); if (w) for (const q of w) q.w.rotation.x = f; else if (u.pi) { const s = Math.sin(f) * Math.min(1, d / CADA / 5) * .95; u.pi.rotation.x = u.bd.rotation.x = s; u.pd.rotation.x = u.bi.rotation.x = -s; } if (u.sombra) u.sombra.visible = g.position.y < Ciudad.suelo(g.position.x, g.position.z) + .4; });
    // Quien no salía en la cinta y ahora está en el mismo lugar se esconde
    for (const v of autos) if (!a.g.includes(v.g) && v.g.visible && Math.hypot(v.x - a.n[0], v.z - a.n[2]) < 14) { antes.push([v.g, v.g.position.clone(), v.g.quaternion.clone(), true]); v.g.visible = false; } if (carro ? jefe !== carro.g : jefe !== jugador.g) { const g = carro ? carro.g : jugador.g; if (!a.g.includes(g)) { antes.push([g, g.position.clone(), g.quaternion.clone(), g.visible]); g.visible = false; } }
    const letras = []; for (const [g] of antes) g.traverse(o => { if (o.isSprite && o.visible) { o.visible = false; letras.push(o); } }); // sin nombres encima
    r.dt = dt; pinta(dt); letras.forEach(o => { o.visible = true; }); for (const [g, p, q, v, w, u, s] of antes) { g.position.copy(p); g.quaternion.copy(q); g.visible = v; if (w) g.userData.ruedas.forEach((o, i) => { o.w.rotation.x = w[i]; }); if (u) { const e = g.userData;[e.pi.rotation.x, e.pd.rotation.x, e.bi.rotation.x, e.bd.rotation.x] = u; } if (s !== undefined) g.userData.sombra.visible = s; }
    $('rp-barra').style.width = lim((r.t - r.ini) / (r.fin - r.ini), 0, 1) * 100 + '%';
  }
  function camaraRepe() {
    const r = R, [a, b, k] = buscar(r.clip, r.t), x = mezcla(a.n[0], b.n[0], k), y = mezcla(a.n[1], b.n[1], k) + 1, z = mezcla(a.n[2], b.n[2], k), f = lugarDe(buscar(r.clip, Math.min(r.fin, r.t + .35))[1]).clone(), t = lugarDe(buscar(r.clip, Math.max(r.ini, r.t - .35))[0]).clone(), largo = (r.fin - r.ini) / Math.max(2, Math.round((r.fin - r.ini) / 1.9));
    if (Math.hypot(f.x - t.x, f.z - t.z) > .5) { const n = Math.atan2(f.x - t.x, f.z - t.z); r.rumbo = r.rumbo === undefined ? n : r.rumbo + J.difAng(n, r.rumbo) * suave(6, r.dt); } if (r.rumbo === undefined) r.rumbo = jugador.a || 0;
    let corte = false; if (r.plano < 0 || r.t - r.cambio > largo) { r.plano++; r.cambio = r.t; corte = true; const p = buscar(r.clip, Math.min(r.fin, r.t + largo * .55))[0]; r.punto.copy(lugarDe(p)); r.rumboP = r.rumbo; }
    const pl = r.orden[r.plano % r.orden.length], m = (a.g[0].userData.ruedas ? 1 : .62) * (camara.aspect < 1 ? 1.3 : 1); A.set(x, y, z); PLANOS[pl](B, A, pl === 2 ? r.rumboP : r.rumbo, lim((r.t - r.cambio) / largo, 0, 1), m, r.punto); despeja(B, x, y, z); if (corte || !r.mira) { camara.position.copy(B); r.mira = new THREE.Vector3(x, y, z); } else { camara.position.lerp(B, suave(9, r.dt)); r.mira.lerp(A.set(x, y, z), suave(14, r.dt)); } camara.lookAt(r.mira); const fov = pl === 2 ? 44 : 54; if (camara.fov !== fov) { camara.fov = fov; camara.updateProjectionMatrix(); } seguirSol(x, z);
  }
  function otraVez() { if (!R) return; Object.assign(R, { t: R.ini, cambio: R.ini, plano: -1, acabo: false, mira: null, rumbo: undefined }); R.orden.push(R.orden.shift()); ver('rp-fin', false); if (!R.blob) grabar(); }
  function cerrarRepe() { if (!R) return; pararGrabar(true); R = null; ver('repe', false); if (![...document.querySelectorAll('#resultado,#recuerdos,#menu')].some(p => !p.classList.contains('oculto'))) { ver('hud', true); J.botones(); } else if (!$('resultado').classList.contains('oculto')) ver('hud', true); cam.salta = true; camara.updateProjectionMatrix(); }

  // ---------- Grabar la repetición como un video (si el teléfono sabe) ----------
  const FORMATOS = ['video/mp4;codecs=avc1.42E01E', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'], formato = () => typeof MediaRecorder === 'undefined' || !render.domElement.captureStream ? '' : FORMATOS.find(f => MediaRecorder.isTypeSupported(f)) || '';
  function grabar() {
    pararGrabar(true); const f = formato(); if (!f || !R) return; try { const pista = render.domElement.captureStream(30), m = new MediaRecorder(pista, { mimeType: f, videoBitsPerSecond: 3e6 }), r = R, l = []; m.ondataavailable = e => { if (e.data && e.data.size) l.push(e.data); }; m.onstop = () => { pista.getTracks().forEach(q => q.stop()); if (rec && rec.m === m) rec = null; if (m.tirar || R !== r || !l.length) return; r.blob = new Blob(l, { type: f.split(';')[0] }); $('rp-guardar').disabled = false; $('rp-guardar').textContent = '💾 Guardar video'; }; m.start(500); rec = { m }; $('rp-guardar').disabled = true; $('rp-guardar').textContent = '⏳ Preparando…'; } catch (e) { rec = null; }
    ver('rp-guardar', !!rec);
  }
  function pararGrabar(tirar) { if (!rec) { ver('rp-guardar', !!(R && R.blob)); return; } const m = rec.m; if (tirar) m.tirar = true; if (m.state !== 'inactive') m.stop(); if (tirar) rec = null; }
  function mini(W = 240, H = 150) { const l = document.createElement('canvas'), o = render.domElement; l.width = W; l.height = H; const k = Math.max(W / o.width, H / o.height), w = W / k, h = H / k; l.getContext('2d').drawImage(o, (o.width - w) / 2, (o.height - h) / 2, w, h, 0, 0, W, H); return l.toDataURL('image/jpeg', .72); }

  // ---------- Modo foto ----------
  // Cada pose acomoda brazos y piernas: bi y bd son los brazos, pi y pd las piernas
  const POSES = [['🧍', 'Normal', () => {}], ['🙌', '¡Gané!', u => { u.bi.rotation.set(-2.9, 0, -.35); u.bd.rotation.set(-2.9, 0, .35); }], ['👋', 'Hola', u => { u.bd.rotation.set(-2.7, 0, .6); }], ['🦸', 'Súper', (u, g) => { g.position.y += .75; g.position.x -= Math.sin(g.rotation.y) * .95; g.position.z -= Math.cos(g.rotation.y) * .95; g.rotation.order = 'YXZ'; g.rotation.x += 1.15; u.bi.rotation.set(-3, 0, 0); u.bd.rotation.set(-3, 0, 0); u.pi.rotation.x = .15; u.pd.rotation.x = -.1; }], ['🤸', 'Salto', (u, g) => { g.position.y += .8; u.bi.rotation.set(-2.2, 0, -1); u.bd.rotation.set(-2.2, 0, 1); u.pi.rotation.set(-.9, 0, -.4); u.pd.rotation.set(.7, 0, .4); }], ['🕺', 'Baile', (u, g) => { g.rotation.z += .12; u.bi.rotation.set(-.4, 0, -1.4); u.bd.rotation.set(-2.7, 0, .7); u.pd.rotation.x = -.5; }], ['🧘', 'Zen', u => { u.bi.rotation.set(-1, 0, -.9); u.bd.rotation.set(-1, 0, .9); }], ['🏃', 'Corre', (u, g) => { g.rotation.x += .16; u.bi.rotation.x = -1.2; u.bd.rotation.x = 1; u.pi.rotation.x = 1; u.pd.rotation.x = -1.1; }]];
  const COLORES = [['🌈', 'Normal', ''], ['🔆', 'Brillante', 'saturate(1.55) contrast(1.08)'], ['🌇', 'Atardecer', 'sepia(.45) saturate(1.5) hue-rotate(-12deg)'], ['🎞️', 'Blanco y negro', 'grayscale(1) contrast(1.15)'], ['🧊', 'Frío', 'hue-rotate(18deg) saturate(1.1) brightness(1.06)'], ['📜', 'Antigua', 'sepia(.85) contrast(.95)'], ['👽', 'Loco', 'hue-rotate(120deg) saturate(1.5)']];
  const esquinas = l => (x, W, H) => { const s = Math.min(W, H) * .15; x.font = `${s}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';[[.07, .1, -.3], [.93, .1, .3], [.07, .9, .2], [.93, .9, -.2]].forEach(([a, b, g], i) => { x.save(); x.translate(Math.max(s * .7, Math.min(W - s * .7, W * a)), Math.max(s * .7, Math.min(H - s * .7, H * b))); x.rotate(g); x.fillText(l[i % l.length], 0, 0); x.restore(); }); };
  const borde = (c, k) => (x, W, H) => { const g = Math.min(W, H) * k; x.strokeStyle = c; x.lineWidth = g * 2; x.strokeRect(0, 0, W, H); };
  const MARCOS = [['⬜', 'Sin marco', () => {}], ['📷', 'Instantánea', (x, W, H) => { const g = Math.min(W, H) * .045; x.fillStyle = '#fff'; x.fillRect(0, 0, W, g); x.fillRect(0, 0, g, H); x.fillRect(W - g, 0, g, H); x.fillRect(0, H - g * 3, W, g * 3); }], ['⭐', 'Estrellas', (x, W, H) => { borde('#ffd23f', .025)(x, W, H); esquinas(['⭐', '🌟'])(x, W, H); }], ['🏁', 'Carreras', (x, W, H) => { const c = Math.min(W, H) / 22; for (let i = 0; i < W / c; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#fff' : '#17213a'; x.fillRect(i * c, j * c, c + 1, c + 1); x.fillRect(i * c, H - (j + 1) * c, c + 1, c + 1); } }], ['💖', 'Corazones', (x, W, H) => { borde('#ff8cb8', .025)(x, W, H); esquinas(['💖', '💛', '💙', '💜'])(x, W, H); }], ['🔥', 'Fuego', (x, W, H) => { const s = Math.min(W, H) * .13; x.font = `${s}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'bottom'; for (let i = 0; i < W / s; i++) x.fillText('🔥', s * (i + .5), H + s * .12); }], ['🎂', 'Fiesta', (x, W, H) => { borde('#9b5de5', .025)(x, W, H); esquinas(['🎈', '🎉', '🎂', '🎁'])(x, W, H); }], ['🚀', 'Espacio', (x, W, H) => { borde('#2b2f7a', .03)(x, W, H); esquinas(['🚀', '🪐', '🌙', '👽'])(x, W, H); }]];
  const lugar = () => (Ciudad.tema && Ciudad.tema.nombre) || 'Dylandia';
  function firma(x, W, H, m) { const g = Math.min(W, H), t = `${lugar()} · ${new Date().getDate()} de ${MESES[new Date().getMonth()]}`; x.font = `bold ${g * .042}px "Trebuchet MS",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const y = H - g * (m === 1 ? .068 : m === 3 ? .13 : m === 5 ? .17 : .055); if (m !== 1) { x.lineWidth = g * .012; x.strokeStyle = '#17213a'; x.lineJoin = 'round'; x.strokeText(t, W / 2, y); } x.fillStyle = m === 1 ? '#22304f' : '#fff'; x.fillText(t, W / 2, y); }
  function abrirFoto() {
    if (!libre() || (carrera && carrera.multi)) { Sonido.no(); return J.aviso('📸 Aquí no se puede. Prueba en un momento'); } const o = vehiculo() || jugador; J.soltar(); Paneles.cerrar(); Guia.esconder(); for (const id of ['resultado']) ver(id, false);
    F = { a: (o.a || 0) + .5, alto: .32, d: carro ? 9 : 5, pose: 0, marco: 0, color: 0, dedos: new Map(), pide: false }; const g = jugador.g, u = g.userData; base = [g.position.clone(), g.rotation.clone(), ['bi', 'bd', 'pi', 'pd'].map(k => u[k].rotation.clone())]; ver('hud', false); ver('camara', true); ver('fo-pose', !vehiculo() && !jugador.sentado); aplicar(); Sonido.aro();
  }
  function posar() { const g = jugador.g, u = g.userData; g.position.copy(base[0]); g.rotation.copy(base[1]);['bi', 'bd', 'pi', 'pd'].forEach((k, i) => u[k].rotation.copy(base[2][i])); if (F && F.pose) { for (const k of ['bi', 'bd', 'pi', 'pd']) u[k].rotation.set(0, 0, 0); POSES[F.pose][2](u, g); } }
  function aplicar() {
    posar(); render.domElement.style.filter = COLORES[F.color][2]; for (const [id, l, k] of [['fo-pose', POSES, F.pose], ['fo-marco', MARCOS, F.marco], ['fo-color', COLORES, F.color]]) { $(id).children[0].textContent = l[k][0]; $(id).children[1].textContent = l[k][1]; }
    const c = $('fo-dibujo'), k = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * k; c.height = innerHeight * k; const x = c.getContext('2d'); MARCOS[F.marco][2](x, c.width, c.height);
  }
  function camaraFoto() {
    const o = vehiculo() || jugador, y = o.y + (carro ? 1.1 : 1.35), r = F.d * (camara.aspect < 1 ? 1.35 : 1), h = Math.cos(F.alto) * r; B.set(o.x + Math.sin(F.a) * h, y + Math.sin(F.alto) * r, o.z + Math.cos(F.a) * h); if (Buceo.activo) B.y = lim(B.y, Buceo.fondo(B.x, B.z) + .6, -.6); else despeja(B, o.x, y, o.z); camara.position.copy(B); camara.lookAt(o.x, y, o.z); if (camara.fov !== 50) { camara.fov = 50; camara.updateProjectionMatrix(); } seguirSol(o.x, o.z);
  }
  function tomar() {
    F.pide = false; const o = render.domElement, k = Math.min(1, 1440 / Math.max(o.width, o.height)), W = Math.round(o.width * k), H = Math.round(o.height * k), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; try { x.filter = COLORES[F.color][2] || 'none'; } catch (e) { /* este teléfono la guarda sin color */ } x.drawImage(o, 0, 0, W, H); x.filter = 'none'; MARCOS[F.marco][2](x, W, H); firma(x, W, H, F.marco);
    const m = document.createElement('canvas'); m.width = 240; m.height = 150; const e = Math.max(240 / W, 150 / H); m.getContext('2d').drawImage(c, (W - 240 / e) / 2, (H - 150 / e) / 2, 240 / e, 150 / e, 0, 0, 240, 150); Sonido.foto(); const f = $('fo-flash'); f.classList.remove('ya'); void f.offsetWidth; f.classList.add('ya');
    c.toBlob(async b => { if (!b) return; const r = await meter({ tipo: 'foto', blob: b, mini: m.toDataURL('image/jpeg', .75), lugar: lugar() }); J.aviso(r === 'bien' ? '📸 ¡Guardada en tu álbum!' : r === 'lleno' ? '📒 El álbum está lleno. Borra una foto para guardar otra' : 'No se pudo guardar la foto'); $('fo-dice').textContent = r === 'bien' ? '✅ ¡Guardada en tu álbum!' : r === 'lleno' ? '📒 Álbum lleno: borra una' : 'No se pudo guardar'; setTimeout(() => { if (F) $('fo-dice').textContent = AYUDA; }, 2200); }, 'image/jpeg', .9);
  }
  const AYUDA = 'Mueve la cámara con el dedo';
  function cerrarFoto() { if (!F) return; F.pose = 0; posar(); F = null; base = null; render.domElement.style.filter = ''; ver('camara', false); ver('hud', true); J.botones(); cam.salta = true; }

  // ---------- El álbum ----------
  let bd = null; const abrirBD = () => bd || (bd = new Promise((si, no) => { const q = indexedDB.open('dylandia-recuerdos', 1); q.onupgradeneeded = () => q.result.createObjectStore('cosas', { keyPath: 'id' }); q.onsuccess = () => si(q.result); q.onerror = () => { bd = null; no(q.error); }; }));
  const pide = async (modo, f) => { const d = await abrirBD(); return new Promise((si, no) => { const t = d.transaction('cosas', modo), q = f(t.objectStore('cosas')); t.oncomplete = () => si(q.result); t.onerror = t.onabort = () => no(t.error); }); };
  const todo = async () => { try { return (await pide('readonly', s => s.getAll())).sort((a, b) => b.id - a.id); } catch (e) { return []; } };
  // Si es la primera foto o el primer video del día, da un poquito de experiencia
  async function meter(c) { try { const l = await todo(); if (l.filter(q => q.tipo === c.tipo).length >= TOPE[c.tipo]) return 'lleno'; await pide('readwrite', s => s.put({ ...c, id: Date.now(), fecha: new Date().toLocaleDateString('sv') })); const hoy = new Date().toLocaleDateString('sv'); if (J.guardado.fotoDia !== hoy) { J.guardado.fotoDia = hoy; Niveles.sumar('foto', 20); J.guardar(); } return 'bien'; } catch (e) { return 'mal'; } }
  let urls = []; const soltarUrls = () => { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; };
  async function album(id) {
    if (F) cerrarFoto(); J.soltar(); ver('menu', false); ver('recuerdos', true); const l = await todo(), c = $('re-cuerpo'), q = id && l.find(o => o.id === id); mirando = q ? q.id : null; soltarUrls(); $('re-titulo').textContent = q ? (q.tipo === 'foto' ? '📸 ' : '🎬 ') + q.lugar : '📸 Mis recuerdos'; ver('re-arriba', !q);
    if (q) {
      const u = URL.createObjectURL(q.blob), v = q.tipo === 'foto' ? Object.assign(new Image(), { src: u, alt: `Foto en ${q.lugar}` }) : Object.assign(document.createElement('video'), { src: u, controls: true, loop: true, muted: true, autoplay: true, playsInline: true }); urls.push(u); const f = nodo('div', 'fila'), a = nodo('a', 'ficha boton', '⬇️ Bajar al teléfono'), b = nodo('button', 'ficha boton', '🗑️ Borrar'); a.href = u; a.download = `dylandia-${q.fecha}-${String(q.id).slice(-5)}.${q.tipo === 'foto' ? 'jpg' : q.blob.type.includes('mp4') ? 'mp4' : 'webm'}`;
      b.onclick = async () => { if (!b.dataset.si) { b.dataset.si = 1; b.textContent = '🗑️ ¿Seguro? Toca otra vez'; return Sonido.aro(); } try { await pide('readwrite', s => s.delete(q.id)); } catch (e) { /* sigue ahí */ } Sonido.no(); album(); }; f.append(a, b); c.className = 'desliza una'; return c.replaceChildren(v, f);
    }
    c.className = 'desliza todas'; c.replaceChildren(...(l.length ? l.map(o => { const b = nodo('button', 're-carta'), i = Object.assign(new Image(), { src: o.mini, alt: `${o.tipo === 'foto' ? 'Foto' : 'Video'} en ${o.lugar}` }); b.append(i, nodo('small', '', `${o.tipo === 'foto' ? '📸' : '🎬'} ${o.lugar}`)); b.onclick = () => { Sonido.aro(); album(o.id); }; return b; }) : [nodo('p', '', 'Aquí quedan tus fotos y tus mejores jugadas. ¡Toma la primera!')]));
  }

  return {
    POSES, MARCOS, COLORES, PLANOS, abrirFoto, repetir, album, copia, paso, get foto() { return F; }, get repe() { return R; }, get epica() { return epica; }, get cinta() { return cinta; }, todo,
    // Las dos vistas (juego.js)
    pintarFoto(dt, dibuja) { camaraFoto(); dibuja(dt); if (F && F.pide) tomar(); }, camaraRepe, pintarRepe,
    alLlegar() { const c = copia(); $('b-repe').onclick = () => { ver('resultado', false); const fin = () => ver('resultado', true); R = null; repetir(c || copia(), 0, 'La llegada'); if (R) R.alCerrar = fin; else fin(); }; ver('b-repe', !!c); }, // al terminar una carrera
    preparar(j) {
      J = j; Paneles.alCerrar('camara', cerrarFoto); Paneles.alCerrar('repe', cerrarRepe); Paneles.alCerrar('recuerdos', soltarUrls); Motor.en('ciudad', () => { cinta.length = 0; epica = null; ver('b-epica', false); });
      $('b-fotos').onclick = () => album(); $('re-cerrar').onclick = () => { Sonido.aro(); if (mirando) return album(); soltarUrls(); ver('recuerdos', false); }; $('re-foto').onclick = () => { ver('recuerdos', false); abrirFoto(); }; $('re-repe').onclick = () => { const c = copia(); if (!c) return repetir(null); ver('recuerdos', false); repetir(c, 0, 'Lo que acaba de pasar'); };
      const cambia = (id, k, l) => { $(id).onclick = () => { F[k] = (F[k] + 1) % l.length; Sonido.aro(); aplicar(); }; }; cambia('fo-pose', 'pose', POSES); cambia('fo-marco', 'marco', MARCOS); cambia('fo-color', 'color', COLORES); $('fo-tomar').onclick = () => { if (F) F.pide = true; }; $('fo-cerrar').onclick = () => { Sonido.aro(); cerrarFoto(); }; $('fo-album').onclick = () => { cerrarFoto(); album(); };
      const d = $('fo-dibujo'); d.onpointerdown = e => { if (!F) return; F.dedos.set(e.pointerId, [e.clientX, e.clientY]); try { d.setPointerCapture(e.pointerId); } catch (x) { /* ya se levantó */ } }; d.onpointerup = d.onpointercancel = e => { if (F) F.dedos.delete(e.pointerId); };
      d.onpointermove = e => { const p = F && F.dedos.get(e.pointerId); if (!p) return; const l = [...F.dedos.values()], sep = () => l.length > 1 ? Math.hypot(l[0][0] - l[1][0], l[0][1] - l[1][1]) : 0, s0 = sep(), dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (l.length > 1) { const s1 = sep(); if (s0 > 10 && s1 > 10) lejos(s0 / s1); return; } F.a -= dx * .0075; F.alto = lim(F.alto + dy * .006, -.08, 1.3); }; const lejos = k => { F.d = lim(F.d * k, carro ? 4.5 : 2.2, carro ? 30 : 22); }; d.onwheel = e => { if (F) lejos(e.deltaY > 0 ? 1.1 : .9); }; $('fo-mas').onclick = () => { lejos(.8); Sonido.aro(); }; $('fo-menos').onclick = () => { lejos(1.25); Sonido.aro(); }; addEventListener('resize', () => { if (F) aplicar(); });
      $('b-epica').onclick = () => { if (epica && epica.clip) { const e = epica; epica = null; repetir(e.clip, e.en, e.que); } }; $('rp-ritmo').onclick = e => { const b = e.target.closest('button'); if (b) { Sonido.aro(); ritmo(+b.dataset.v); } }; $('rp-otra').onclick = () => { Sonido.aro(); otraVez(); };
      $('rp-cerrar').onclick = $('rp-seguir').onclick = () => { Sonido.aro(); const f = R && R.alCerrar; cerrarRepe(); if (f) f(); }; $('rp-guardar').onclick = async () => { if (!R || !R.blob) return; const b = $('rp-guardar'); b.disabled = true; const q = await meter({ tipo: 'video', blob: R.blob, mini: R.mini || '', lugar: R.que }); b.textContent = q === 'bien' ? '✅ ¡En tu álbum!' : q === 'lleno' ? '📒 Álbum lleno: borra un video' : 'No se pudo guardar'; q === 'bien' ? Sonido.fanfarria() : Sonido.no(); };
    },
    miniatura() { if (R && !R.mini && R.t > R.ini + (R.fin - R.ini) * .45) R.mini = mini(); }
  };
})();
