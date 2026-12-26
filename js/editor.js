'use strict';
// El editor de pistas: se dibuja con el dedo, se le pone lugar, saltos y adornos, se corre, se pasea y se comparte con la familia.
// La geometría y las listas están en trazo.js. En el teléfono viven en guardado.pistas; las compartidas, en el servidor (pistas.js).
// Un adorno nuevo: una fila al final de Trazo.ADORNOS, su dibujo en ICONO y su forma en FORMAS. Un lugar nuevo: al final de Trazo.LUGARES y una fila en LUGAR.
const Editor = (() => {
  const $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v), T = Trazo, MAX = 12, PI = Math.PI;
  const tema = id => (Circuitos.por(id) || {}).tema || {};
  // [dibujo, nombre, ciudad base, colores]
  const LUGAR = { isla: ['🏝️', 'Isla', 'dilania', () => ({})], nieve: ['❄️', 'Nieve', 'nieve', () => ({})], arena: ['🏜️', 'Desierto', 'dunas', () => ({})], noche: ['🌃', 'Noche', 'neon', () => ({})], dulce: ['🍭', 'Dulces', 'dilania', () => tema('f_dulce')], luna: ['🚀', 'Espacio', 'neon', () => tema('f_luna')], fuego: ['🌋', 'Lava', 'dilania', () => tema('f_dragon')], dino: ['🦕', 'Selva', 'dilania', () => tema('f_dino')], mar: ['🐳', 'Fondo del mar', 'dilania', () => tema('f_mar')], juguete: ['🧸', 'Juguetes', 'dilania', () => tema('f_juguete')] };
  const CENTRO = { '': ['🚫', 'Nada'], faro: ['🗼', 'Faro'], flor: ['🌸', 'Flor'], montana: ['🏔️', 'Montaña'], molino: ['🌬️', 'Molino'], piramide: ['🔺', 'Pirámide'], rueda: ['🎡', 'Noria'], hielo: ['🧊', 'Cristales'], volcan: ['🌋', 'Volcán'], torre: ['📡', 'Antena'], copa: ['🏆', 'Copa'] };
  const ICONO = { arcoiris: ['🌈', 'Arcoíris'], estrella: ['⭐', 'Estrella'], palmera: ['🌴', 'Palmera'], paleta: ['🍭', 'Paleta'], globos: ['🎈', 'Globos'], castillo: ['🏰', 'Castillo'], dino: ['🦕', 'Dino'], cohete: ['🚀', 'Cohete'], muneco: ['⛄', 'Muñeco'] };
  const NIVEL = ['Fácil 😀', 'Media 😎', 'Difícil 🔥', 'Experto 🤯'], ESC = 1.3, TAM = 480; // el lienzo mide 480 y la isla casi todo eso
  let J, E = null, familia = [], paseo = null, estrellas = [], dedo = null, viendo = null, avisado = '';
  const mias = () => (Array.isArray(J.guardado.pistas) ? J.guardado.pistas : J.guardado.pistas = []), esMia = id => mias().some(q => q.d.id === id), quien = () => J.guardado.nombre || 'Jugador';
  const nodo = (tag, clase, texto) => Object.assign(document.createElement(tag), { className: clase || '', textContent: texto ?? '' }), css = c => '#' + c.toString(16).padStart(6, '0');
  const boton = (t, clase, f) => { const b = nodo('button', clase, t); b.onclick = f; return b; };

  // ---------- De lo guardado a un circuito que el juego sabe correr ----------
  function armar(d, de) {
    const [ico] = T.NOMBRES[d.n[0]], [lico, lnom, base, color] = LUGAR[T.LUGARES[d.l]], p = T.trazar(T.puntos(d)), f = T.ficha(p);
    const r = { id: d.id, d, de, mia: true, circuito: true, nombre: T.nombre(d), ico, nivel: NIVEL[f.nivel], base, vueltas: d.v, reto: [.99, .98, .97, .96][f.nivel], vel: [28, 28, 27, 26][f.nivel], premio: Math.max(10, Math.min(45, Math.round(f.largo * d.v / 60))), pide: f.nivel > 1 ? 'manejo' : 'velocidad', pista: `La dibujó ${de}. ${lico} ${lnom}`, puntos: T.puntos(d), centro: T.CENTROS[d.c], tema: color(), p, ficha: f };
    preparaRuta(r); return r;
  }
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // Pone en Circuitos.MIAS las propias y las de la familia. La que no cambió se deja como está
  function juntar_() {
    const l = [...mias().map(q => [q.d, quien()]), ...familia.filter(q => !esMia(q.d.id)).map(q => [q.d, q.de])], hay = new Map(Circuitos.MIAS.map(r => [r.id, r]));
    Circuitos.MIAS.splice(0, Circuitos.MIAS.length, ...l.map(([d, de]) => { const r = hay.get(d.id); return r && r.de === de && igual(r.d, d) ? r : armar(d, de); }));
  }
  const compartida = id => familia.find(q => q.d.id === id);
  async function pedir(m) {
    try { const q = await fetch('/pistas', m ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) } : {}), d = await q.json().catch(() => null); if (q.ok && Array.isArray(d)) { familia = d.map(o => ({ ...o, d: T.revisar(o.d) })).filter(o => o.d); juntar_(); return 'bien'; } return d && d.que || 'mal'; } catch (e) { return 'red'; }
  }
  const traer = () => pedir();
  const secreto = () => J.guardado.pistasK || (J.guardado.pistasK = [...crypto.getRandomValues(new Uint8Array(15))].map(v => 'abcdefghijklmnopqrstuvwxyz234567'[v & 31]).join('')); // con esto el servidor sabe que la pista es de este teléfono
  async function compartir(r, callado) {
    if (!esMia(r.id) || (callado && compartida(r.id) && igual(compartida(r.id).d, r.d))) return true; const q = await pedir({ op: 'pon', d: r.d, nombre: quien(), k: secreto() }); J.guardar(); if (callado) return q === 'bien';
    q === 'bien' ? Sonido.fanfarria() : Sonido.no(); J.aviso(q === 'bien' ? '📣 ¡Listo! Tu familia ya la puede correr' : q === 'llena' ? '🎨 Ya compartiste muchas. Deja de compartir una' : 'No se pudo compartir. Intenta otra vez en un momento'); pintar(); return q === 'bien';
  }
  // Alguien compartió una pista
  async function nueva(m) { await traer(); const r = Circuitos.por(m.id); if (r && !esMia(m.id) && !carrera) J.aviso(`🎨 ${r.de} dibujó una pista: ${r.nombre}`); if (!$('pistas').classList.contains('oculto')) pintar(); }
  function llegar(r, seg) { if (compartida(r.id)) pedir({ op: 'tiempo', id: r.id, nombre: quien(), seg: Math.round(seg * 100) / 100 }); }

  // ---------- Mis pistas ----------
  function carta(r) {
    const b = nodo('button', 'pi-carta'), q = compartida(r.id); b.append(GranPremio.dibujo(r), nodo('b', '', `${r.ico} ${r.nombre}`), nodo('small', '', esMia(r.id) ? (q ? '📣 Compartida' : r.nivel) : `De ${r.de}`)); b.onclick = () => { Sonido.aro(); viendo = r.id; pintar(); }; return b;
  }
  function pintar() {
    const c = $('pi-cuerpo'), r = viendo && Circuitos.por(viendo); if (!r) viendo = null; $('pi-titulo').textContent = r ? `${r.ico} ${r.nombre}` : '🎨 Mis pistas'; c.className = 'desliza ' + (r ? 'una' : 'todas'); if (r) return ficha(c, r);
    const llena = mias().length >= MAX, n = boton('', 'pi-carta pi-nueva', () => llena ? (Sonido.no(), J.aviso(`Ya tienes ${MAX} pistas. Borra una para dibujar otra`)) : abrir()); n.append(nodo('em', '', '✏️'), nodo('b', '', 'Dibujar una pista'), nodo('small', '', `Tienes ${mias().length} de ${MAX}`));
    const l = Circuitos.MIAS, otras = l.filter(q => !esMia(q.id)); c.replaceChildren(n, ...l.filter(q => esMia(q.id)).map(carta), ...(otras.length ? [nodo('h3', '', '👨‍👩‍👧 De la familia'), ...otras.map(carta)] : []));
  }
  function ficha(c, r) {
    const mia = esMia(r.id), q = compartida(r.id), rec = q && q.rec, yo = J.guardado.records[r.id], d = nodo('div', 'pi-datos'), b = nodo('div', 'pi-botones');
    d.append(nodo('span', '', `${r.nivel} · ${r.ficha.largo} metros · ${r.vueltas} ${r.vueltas > 1 ? 'vueltas' : 'vuelta'}`), nodo('span', '', `La dibujó ${r.de}${q && mia ? ' · 📣 Compartida' : ''}`), nodo('span', '', rec ? `🏆 Récord: ${rec[0]}, ${reloj(rec[1])}` : yo ? `⭐ Tu mejor tiempo: ${reloj(yo)}` : '🏁 Nadie la ha corrido todavía'));
    b.append(boton('🏁 Correr', 'grande', () => { ver('pistas', false); elegir(r); }), boton('🚗 Pasear', 'grande claro', () => pasear(r)));
    if (mia) b.append(boton('✏️ Cambiar', 'ficha boton', () => abrir(r.d)), boton(q ? '🔒 Dejar de compartir' : '📣 Compartir', 'ficha boton', () => q ? pedir({ op: 'quita', id: r.id, k: secreto() }).then(v => { v === 'bien' ? Sonido.aro() : Sonido.no(); pintar(); }) : compartir(r)), boton('🗑️ Borrar', 'ficha boton', e => borrar_(r, e.target)));
    else b.append(boton('✏️ Hacer una copia', 'ficha boton', () => mias().length >= MAX ? (Sonido.no(), J.aviso(`Ya tienes ${MAX} pistas. Borra una primero`)) : abrir(r.d, true)));
    const m = nodo('div', 'pi-una'), t = nodo('div', 'pi-lado'); t.append(d, b); m.append(mapa(r.d, 480), t); c.replaceChildren(m);
  }
  function borrar_(r, b) { // hay que tocar dos veces
    if (!b.dataset.si) { b.dataset.si = 1; b.textContent = '🗑️ ¿Seguro? Toca otra vez'; b.classList.add('ojo'); Sonido.aro(); return; }
    if (compartida(r.id)) pedir({ op: 'quita', id: r.id, k: secreto() }).then(pintar); J.guardado.pistas = mias().filter(q => q.d.id !== r.id); delete J.guardado.records[r.id]; if (J.guardado.ultima === r.id) J.guardado.ultima = ''; J.guardar(); familia = familia.filter(q => q.d.id !== r.id); viendo = null; juntar_(); Sonido.no(); pintar();
  }
  function mostrar(id) { J.soltar(); viendo = id || null; ver('menu-carreras', false); ver('pistas', true); pintar(); traer().then(() => { if (!$('pistas').classList.contains('oculto')) pintar(); }); }

  // ---------- Dibujar ----------
  function mapa(d, tam) { const l = document.createElement('canvas'); l.width = l.height = tam; const x = l.getContext('2d'); x.scale(tam / TAM, tam / TAM); plano(x, d, d.p.length ? T.trazar(T.puntos(d)) : null); return l; }
  const q = v => TAM / 2 + v * ESC;
  // Pinta la isla con la pista, los saltos y los adornos
  function plano(x, d, p, raya) {
    const L = LUGAR[T.LUGARES[d.l]], C = { ...CIUDADES[L[2]], ...L[3]() }; x.fillStyle = css(C.mar[0]); x.fillRect(0, 0, TAM, TAM); x.fillStyle = css(C.arena); x.beginPath(); x.roundRect ? x.roundRect(4, 4, TAM - 8, TAM - 8, 40) : x.rect(4, 4, TAM - 8, TAM - 8); x.fill(); x.fillStyle = css(C.pasto); x.beginPath(); x.roundRect ? x.roundRect(12, 12, TAM - 24, TAM - 24, 34) : x.rect(12, 12, TAM - 24, TAM - 24); x.fill();
    x.lineJoin = x.lineCap = 'round'; x.textAlign = 'center'; x.textBaseline = 'middle'; const via = () => { x.beginPath(); p.forEach((o, i) => x[i ? 'lineTo' : 'moveTo'](q(o[0]), q(o[1]))); x.closePath(); x.stroke(); };
    if (p) {
      x.strokeStyle = '#fff'; x.lineWidth = 27; via(); x.strokeStyle = css(C.calle); x.lineWidth = 21; via(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2; x.setLineDash([9, 12]); via(); x.setLineDash([]);
      const N = p.length, rumbo = i => { const a = p[(i - 1 + N) % N], b = p[(i + 1) % N]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }, en = (i, f) => { x.save(); x.translate(q(p[i][0]), q(p[i][1])); x.rotate(rumbo(i)); f(); x.restore(); };
      if (d.c) { const s = Epicas.sitio((a, b) => T.lejos(p, a, b)); if (s) { x.font = `${Math.round(26 + s[3] * 16)}px sans-serif`; x.fillText(CENTRO[T.CENTROS[d.c]][0], q(s[1]), q(s[2])); } }
      en(0, () => { for (let a = 0; a < 2; a++) for (let b = 0; b < 6; b++) { x.fillStyle = (a + b) % 2 ? '#fff' : '#1b1e28'; x.fillRect(a * 5 - 5, b * 4 - 12, 5, 4); } }); en(12, () => { x.fillStyle = '#ffd23f'; x.beginPath(); x.moveTo(9, 0); x.lineTo(-5, 8); x.lineTo(-5, -8); x.fill(); }); // la salida y hacia dónde se corre
      for (const s of d.r) en(s, () => { x.fillStyle = '#ff8c42'; x.strokeStyle = '#22304f'; x.lineWidth = 2; x.beginPath(); x.rect(-8, -11, 16, 22); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(6, 0); x.lineTo(-4, 7); x.lineTo(-4, -7); x.fill(); });
    }
    for (const [k, a, b] of d.a) { x.font = (k === 1 ? 22 : 30) + 'px sans-serif'; x.fillText(ICONO[T.ADORNOS[k]][0], q(a), q(b)); }
    if (raya && raya.length > 1) { x.strokeStyle = '#ffd23f'; x.lineWidth = 16; x.beginPath(); raya.forEach((o, i) => x[i ? 'lineTo' : 'moveTo'](o[0], o[1])); x.stroke(); }
    if (!p && !raya) { x.fillStyle = 'rgba(23,33,58,.82)'; x.font = 'bold 30px "Trebuchet MS",sans-serif'; x.fillText('Dibuja aquí tu pista', TAM / 2, TAM / 2 - 22); x.font = '22px "Trebuchet MS",sans-serif'; x.fillText('Haz una vuelta sin levantar el dedo', TAM / 2, TAM / 2 + 16); }
  }
  const PASOS = [['traza', '✏️', 'Dibujar'], ['lugar', '🎨', 'Lugar'], ['cosas', '🧩', 'Adornos'], ['nombre', '🏷️', 'Nombre']];
  const letras = () => 'x_' + [...crypto.getRandomValues(new Uint8Array(8))].map(v => String.fromCharCode(97 + v % 26)).join(''), dado = n => Math.floor(Math.random() * n);
  function abrir(d, copia) {
    E = { d: d ? JSON.parse(JSON.stringify(d)) : { id: letras(), n: [dado(T.NOMBRES.length), dado(T.APODOS.length)], l: 0, c: 0, v: 2, p: [], r: [], a: [] }, paso: d ? 'lugar' : 'traza', pincel: 'salto', antes: [], p: null }; if (copia) E.d.id = letras(); medir(); ver('pistas', false); ver('editor', true); decir(d ? '¡Cámbiale lo que quieras!' : 'Dibuja una vuelta con el dedo. ¡Yo te arreglo las curvas!'); lado(); lienzo();
  }
  function medir() { E.p = E.d.p.length ? T.trazar(T.puntos(E.d)) : null; E.C = E.p && T.dobla(E.p); }
  const decir = t => { $('ed-dice').textContent = t; };
  const lienzo = raya => plano($('ed-lienzo').getContext('2d'), E.d, raya ? null : E.p, raya);
  const recordar = () => { E.antes.push(JSON.stringify(E.d)); if (E.antes.length > 30) E.antes.shift(); };
  function deshacer() { if (!E.antes.length) return Sonido.no(); E.d = JSON.parse(E.antes.pop()); medir(); Sonido.aro(); lado(); lienzo(); }
  // El trazo nuevo reemplaza la pista; los adornos que ya no caben se quitan
  function poner(puntos) {
    recordar(); E.d.p = puntos.flat(); E.d.r = []; medir(); const l = []; for (const [k, x, z] of E.d.a) if (T.cabeAdorno(E.p, k, x, z, l)) l.push([k, x, z]); E.d.a = l; const f = T.ficha(E.p); Sonido.fanfarria(); decir(`¡Qué pista! ${f.largo} metros y ${f.curvas < 2 ? 'una curva' : f.curvas + ' curvas'} · ${NIVEL[f.nivel]}`); lado(); lienzo();
  }
  function lado() {
    const c = $('ed-lado'), hay = !!E.p; $('ed-pasos').replaceChildren(...PASOS.map(([id, i, t]) => { const b = boton('', E.paso === id ? 'activa' : '', () => { if (!hay && id !== 'traza') { Sonido.no(); return decir('Primero dibuja la pista ✏️'); } E.paso = id; Sonido.aro(); decir({ traza: 'Dibuja otra vez si quieres cambiar el camino', lugar: '¿Dónde queda tu pista?', cosas: 'Escoge algo y toca el mapa para ponerlo', nombre: '¿Cómo se llama tu pista?' }[id]); lado(); }); b.append(nodo('em', '', i), nodo('span', '', t)); b.setAttribute('aria-pressed', E.paso === id); return b; }));
    $('ed-guardar').disabled = !hay; $('ed-atras').disabled = !E.antes.length; const op = (act, ico, t, f, sub) => { const b = boton('', 'ed-op' + (act ? ' activa' : ''), f); b.append(nodo('em', '', ico), nodo('span', '', t)); if (sub) b.append(nodo('small', '', sub)); b.setAttribute('aria-pressed', !!act); return b; }, pon = f => () => { recordar(); f(); Sonido.aro(); lado(); lienzo(); }, grupo = (t, ...l) => { const g = nodo('div', 'ed-grupo'); g.append(...l); return [nodo('b', 'ed-sub', t), g]; };
    if (E.paso === 'traza') c.replaceChildren(op(false, '🎲', '¡Sorpréndeme!', () => poner(T.sorpresa()), 'Una pista al azar'), op(false, '🧽', 'Borrar todo', pon(() => { E.d.p = []; E.d.r = []; E.d.a = []; medir(); decir('Dibuja una vuelta con el dedo'); })), ...(hay ? [op(false, '🔄', 'Al revés', pon(() => { const l = T.puntos(E.d); E.d.p = [l[0], ...l.slice(1).reverse()].flat(); const N = E.p.length; medir(); E.d.r = E.d.r.map(s => (N - s) % N).filter((s, i, a) => T.cabeSalto(E.p, E.C, s, a.slice(0, i))); decir('Ahora se corre para el otro lado'); }), 'Cambia hacia dónde se corre')] : []));
    else if (E.paso === 'lugar') c.replaceChildren(...grupo('¿Dónde queda?', ...T.LUGARES.map((k, i) => op(E.d.l === i, LUGAR[k][0], LUGAR[k][1], pon(() => { E.d.l = i; })))), ...grupo('En el centro', ...T.CENTROS.map((k, i) => op(E.d.c === i, CENTRO[k][0], CENTRO[k][1], pon(() => { E.d.c = i; if (i && !Epicas.sitio((a, b) => T.lejos(E.p, a, b))) decir('No hay campo para algo tan grande'); })))));
    else if (E.paso === 'cosas') c.replaceChildren(op(E.pincel === 'salto', '🛫', 'Rampa', () => { E.pincel = 'salto'; Sonido.aro(); lado(); decir('Toca una recta de la pista'); }, `${E.d.r.length} de ${T.MAX_RAMPAS}`), ...T.ADORNOS.map((k, i) => op(E.pincel === i, ICONO[k][0], ICONO[k][1], () => { E.pincel = i; Sonido.aro(); lado(); decir(i === 0 ? 'Va encima de la pista: ¡pasas por debajo!' : i === 1 ? 'Escóndelas. ¡Quien pasee las tiene que buscar!' : 'Toca el pasto para ponerlo'); })), op(E.pincel === 'quita', '🧽', 'Quitar', () => { E.pincel = 'quita'; Sonido.aro(); lado(); decir('Toca lo que quieras quitar'); }));
    else { const [i, j] = E.d.n, g = T.NOMBRES[i][2], nom = nodo('div', 'ed-nombre', `${T.NOMBRES[i][0]} ${T.nombre(E.d)}`); c.replaceChildren(nom, op(false, '🎲', 'Otro nombre', pon(() => { E.d.n = [dado(T.NOMBRES.length), dado(T.APODOS.length)]; })), ...grupo('Primera palabra', ...T.NOMBRES.map((n, k) => op(k === i, n[0], n[1], pon(() => { E.d.n[0] = k; })))), ...grupo('Segunda palabra', ...T.APODOS.map((n, k) => op(k === j, '', n[g], pon(() => { E.d.n[1] = k; })))), ...grupo('¿Cuántas vueltas?', ...[1, 2, 3].map(n => op(E.d.v === n, String(n), n > 1 ? 'vueltas' : 'vuelta', pon(() => { E.d.v = n; }))))); }
  }
  // Toque en el mapa con un adorno en la mano
  function tocar(px, py) {
    const x = Math.round((px - TAM / 2) / ESC), z = Math.round((py - TAM / 2) / ESC); let s = 0, m = 1e9; E.p.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < m) { m = d; s = i; } }); const no = t => { Sonido.no(); decir(t); };
    if (E.pincel === 'quita') { const i = E.d.a.findIndex(o => Math.hypot(o[1] - x, o[2] - z) < 13), j = E.d.r.findIndex(o => Math.hypot(E.p[o][0] - x, E.p[o][1] - z) < 13); if (i < 0 && j < 0) return no('Ahí no hay nada que quitar'); recordar(); i >= 0 ? E.d.a.splice(i, 1) : E.d.r.splice(j, 1); }
    else if (E.pincel === 'salto') { if (E.d.r.length >= T.MAX_RAMPAS) return no('Ya pusiste todas las rampas'); if (m > 22) return no('Las rampas van sobre la pista'); let en = -1; for (let k = 0; k < 14 && en < 0; k++) for (const u of [s + k, s - k]) if (T.cabeSalto(E.p, E.C, u, E.d.r)) { en = u; break; } if (en < 0) return no(E.d.r.some(o => Math.abs(o - s) < 42) ? 'Muy cerca de otra rampa' : 'Aquí no: busca una recta larga, lejos de la salida'); recordar(); E.d.r.push(en); }
    else { const k = E.pincel; let a = x, b = z; if (k === 0) { if (m > 22) return no('El arcoíris va sobre la pista'); [a, b] = E.p[s].map(Math.round); } if (E.d.a.length >= T.MAX_ADORNOS) return no(`Ya pusiste ${T.MAX_ADORNOS} adornos. ¡Quedó llenísima!`); if (!T.cabeAdorno(E.p, k, a, b, E.d.a)) return no(m < 18 && k > 1 ? 'Muy cerca de la pista: ponlo en el pasto' : 'Ahí no cabe. Prueba un poco más allá'); recordar(); E.d.a.push([k, a, b]); }
    Sonido.puerta(); lado(); lienzo();
  }
  function guardarPista() {
    if (!E.p) return; const d = T.revisar(E.d); if (!d) { Sonido.no(); return decir('Algo no quedó bien. Dibújala otra vez, por favor'); } const l = mias(), i = l.findIndex(o => o.d.id === d.id), hoy = new Date().toLocaleDateString('sv');
    if (i >= 0) { if (!igual([l[i].d.p, l[i].d.v, l[i].d.r], [d.p, d.v, d.r])) delete J.guardado.records[d.id]; l[i].d = d; } else l.unshift({ d }); if (J.guardado.pistaDia !== hoy) { J.guardado.pistaDia = hoy; Niveles.sumar('dibujo', 40); }
    juntar_(); J.guardar(); const r = Circuitos.por(d.id); if (compartida(d.id)) compartir(r, true); E = null; Sonido.fanfarria(); ver('editor', false); mostrar(d.id);
  }

  // ---------- En el mapa ----------
  const cil = (a, b, h, x, y, z, c, r, n = 12) => ({ g: new THREE.CylinderGeometry(a, b, h, n), p: [x, y, z], c, r }), cono = (a, h, x, y, z, c, r, n = 12) => ({ g: new THREE.ConeGeometry(a, h, n), p: [x, y, z], c, r }), BANDAS = [0xff4d5e, 0xff9f3d, 0xffe14d, 0x4fd877, 0x4aa8ff, 0xa66bff];
  const FORMAS = {
    arcoiris: () => [...BANDAS.map((c, i) => ({ g: new THREE.TorusGeometry(17.5 - i * .75, .42, 6, 30, PI), p: [0, 0, 0], c })), ...[-1, 1].flatMap(s => [bola(2.4, s * 15.6, 1, 0, 0xffffff), bola(1.8, s * 18, .7, .6, 0xffffff), bola(1.7, s * 13.8, .7, -.4, 0xffffff)])],
    palmera: () => [cil(.35, .6, 7, .3, 3.5, 0, 0xa5713f, [0, 0, -.09]), ...[0, 1, 2, 3, 4, 5].map(k => ({ g: new THREE.BoxGeometry(4.4, .16, 1.1).translate(2, 0, 0).rotateZ(-.42), r: [0, k * PI / 3, 0], p: [.6, 7.1, 0], c: k % 2 ? 0x3fae5a : 0x57c96f })), bola(.4, .9, 6.6, .4, 0x7a4a2a), bola(.4, .2, 6.6, -.4, 0x7a4a2a)],
    paleta: () => [cil(.28, .28, 6, 0, 3, 0, 0xffffff), ...[2.9, 2.2, 1.4, .7].map((a, i) => cil(a, a, .9 + i * .16, 0, 7.6, 0, i % 2 ? 0xffffff : [0xff5d8f, 0, 0xff8cb8][i], [PI / 2, 0, 0], 24))],
    globos: () => [[0, 9, 0], [1.7, 8, .6], [-1.6, 8.2, -.5], [.6, 7, -1.4], [-.5, 7.2, 1.4]].flatMap(([x, y, z], i) => [{ g: new THREE.SphereGeometry(1.25, 14, 10).scale(1, 1.18, 1), p: [x, y, z], c: BANDAS[i] }, cil(.05, .05, y - 1.4, x / 2, (y - 1.2) / 2, z / 2, 0xffffff, [-z / y, 0, x / y], 5)]),
    castillo: () => [caja(9, 4.4, 9, 0, 2.2, 0, 0xe9e2f5, null, .1), caja(2.4, 3, .5, 0, 1.5, 4.5, 0x8a5a34, null, .1), ...[-1, 1].flatMap(a => [-1, 1].flatMap(b => [cil(1.4, 1.6, 7, a * 4.4, 3.5, b * 4.4, 0xd6cbef), cono(1.9, 3, a * 4.4, 8.4, b * 4.4, 0xee4266)])), cil(1.8, 2, 9, 0, 6, 0, 0xf4effc), cono(2.4, 3.6, 0, 12.2, 0, 0x7a3fe0), ...[-3, -1, 1, 3].map(x => caja(1, .9, .9, x, 4.8, 4.1, 0xd6cbef, null, -1))],
    dino: () => [{ g: new THREE.SphereGeometry(2.3, 16, 12).scale(1.45, 1, 1), p: [0, 3.7, 0], c: 0x4fbf6b }, cil(.55, 1.1, 5.4, 3.6, 6.4, 0, 0x4fbf6b, [0, 0, -.42]), { g: new THREE.SphereGeometry(1, 12, 10).scale(1.35, 1, 1), p: [5.1, 9, 0], c: 0x4fbf6b }, cono(1.1, 5.4, -4.7, 2.9, 0, 0x4fbf6b, [0, 0, 1.85]), ...[[1.6, 1.1], [1.6, -1.1], [-1.6, 1.1], [-1.6, -1.1]].map(([x, z]) => cil(.62, .7, 2.6, x, 1.3, z, 0x3da658)), ...[-2, -1, 0, 1].map(k => cono(.5, 1.1, k * 1.1, 6, 0, 0xffb13d, null, 4)), ...[.62, -.62].flatMap(z => [bola(.2, 5.6, 9.4, z, 0x1b1e28)])],
    cohete: () => [cil(1.5, 1.7, 7, 0, 5, 0, 0xffffff, null, 18), cono(1.5, 3, 0, 10, 0, 0xee4266, null, 18), cil(1.74, 1.74, .6, 0, 3, 0, 0xee4266, null, 18), { g: new THREE.TorusGeometry(.7, .16, 8, 18), p: [0, 7, 1.45], c: 0xffd23f }, bola(.62, 0, 7, 1.15, 0x4aa8ff, 2), ...[0, 1, 2].map(k => ({ g: new THREE.BoxGeometry(.3, 2.8, 1.9).translate(0, 1.7, 2), r: [0, k * 2 * PI / 3, 0], p: [0, 0, 0], c: 0x3a86ff })), cono(1, 1.7, 0, .7, 0, 0xffb13d, [PI, 0, 0])],
    muneco: () => [bola(2.1, 0, 1.8, 0, 0xffffff, 2), bola(1.5, 0, 4.6, 0, 0xffffff, 2), bola(1.05, 0, 6.7, 0, 0xffffff, 2), cono(.2, 1.1, 0, 6.7, 1.4, 0xff8c42, [PI / 2, 0, 0]), ...[-.36, .36].map(x => bola(.14, x, 7, .92, 0x1b1e28)), cil(1.2, 1.2, .2, 0, 7.6, 0, 0x2b3350), cil(.8, .8, 1.3, 0, 8.3, 0, 0x2b3350), { g: new THREE.TorusGeometry(1.05, .24, 8, 18), r: [PI / 2, 0, 0], p: [0, 5.75, 0], c: 0xee4266 }, ...[-1, 1].map(s => cil(.09, .12, 2.6, s * 2.2, 5.2, 0, 0x7a4a2a, [0, 0, -s * 1], 6))]
  };
  const giro = (r, x, z) => { let m = 1e9, s = 0; r.p.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < m) { m = d; s = i; } }); const e = r.en(s * 2); return Math.atan2(e.dx, e.dz); };
  function construir({ g, r, copias, T: C }) {
    estrellas = []; for (const [i, k] of T.ADORNOS.entries()) {
      const l = r.d.a.filter(o => o[0] === i); if (!l.length) continue;
      if (k === 'estrella') { const geo = juntar([formaEstrella(1.5, 0, 0, 0, 0xffffff, .5)]), mat = new THREE.MeshLambertMaterial({ color: 0xffd23f, emissive: 0xa86a00 }); for (const [, x, z] of l) { const m = new THREE.Mesh(geo, mat); m.position.set(x, 2, z); g.add(m); estrellas.push({ x, z, m, ya: false }); } continue; }
      copias(juntar(FORMAS[k]()), matMate, l.map(([, x, z]) => ({ x, z, r: k === 'arcoiris' ? giro(r, x, z) : (x * 7 + z * 3) % 6 })), true); for (const [, x, z] of l) if (k !== 'arcoiris') Ciudad.arboles.push({ x, z, r: { castillo: 6.4, dino: 2.8, cohete: 1.9, muneco: 2 }[k] || .8 }); else { const a = giro(r, x, z); for (const s of [-1, 1]) Ciudad.arboles.push({ x: x + Math.cos(a) * s * 15.6, z: z - Math.sin(a) * s * 15.6, r: 2.2 }); }
    }
  }
  const tapa = (r, x, z) => r.d.a.some(o => Math.hypot(o[1] - x, o[2] - z) < (o[0] === 1 ? 4 : o[0] === 0 ? 19 : 9));

  // ---------- Pasear: la pista sin carrera, para mirarla, saltar y buscar las estrellas ----------
  const paseando = () => !!paseo && !carrera && Ciudad.id === paseo.r.id;
  function dejar() { if (!paseo) return; quitarSaltos(paseo.saltos); paseo = null; }
  function alInicio() { const e = paseo.r.en(-8), o = carro || jugador; Object.assign(o, { x: e.x, z: e.z, y: 0, a: Math.atan2(e.dx, e.dz), vx: 0, vz: 0, vy: 0, giroV: 0 }); if (carro) carro.piso = true; cam.giro = o.a; cam.salta = true; }
  function pasear(r) {
    if (pasajero) bajarDeAmigo(); Policia.soltar(); dejar(); jugador.sentado = null; Lugares.ciudadNueva(); Paneles.cerrar(); entrarCircuito(r); paseo = { r, saltos: Circuitos.saltos(r).map(p => [p.x, p.z, p.dx, p.dz]).map(ponerSalto) }; RUTAS.forEach(o => o.marca.visible = false); for (const e of estrellas) { e.ya = false; e.m.visible = true; } alInicio(); Circuitos.luz(0); ver('hud', true); botones(); avisado = '';
    J.aviso(estrellas.length ? `🚗 ¡A pasear! Busca ${estrellas.length > 1 ? `las ${estrellas.length} estrellas` : 'la estrella'}` : `🚗 ¡A pasear por ${r.nombre}!`);
  }
  function salir() { const id = paseo && paseo.r.id; dejar(); ver('menu', false); salirCircuito(); ver('hud', true); botones(); if (id) mostrar(id); }
  function paso(dt) {
    const o = carro || jugador; for (const e of estrellas) { if (e.ya) continue; e.m.rotation.y += dt * 2; e.m.position.y = 2 + Math.sin(tiempo * 3 + e.x) * .25; if (Math.hypot(e.x - o.x, e.z - o.z) > (carro ? 3.6 : 2.4) || o.y > 5) continue; e.ya = true; e.m.visible = false; Sonido.aro(); estallido(e.x, 2.5, e.z, FIESTA, 20, 6); const n = estrellas.filter(v => v.ya).length; if (n < estrellas.length) J.aviso(`⭐ ${n} de ${estrellas.length}`); else { Sonido.fanfarria(); J.aviso('🌟 ¡Encontraste todas las estrellas!'); } }
  }

  // ---------- Conectar ----------
  function preparar(j) {
    J = j; J.guardado.pistas = mias().map(o => ({ d: o && T.revisar(o.d) })).filter(o => o.d).slice(0, MAX); juntar_(); Motor.en('ciudad', () => { if (paseo && Ciudad.id !== paseo.r.id) dejar(); }); Paneles.alCerrar('editor', () => { E = null; dedo = null; });
    $('b-mias').onclick = () => mostrar(); $('pi-cerrar').onclick = () => { Sonido.aro(); if (viendo) { viendo = null; return pintar(); } ver('pistas', false); abrirMenu(); };
    $('ed-salir').onclick = () => { if (E && E.antes.length && !$('ed-salir').dataset.si) { $('ed-salir').dataset.si = 1; setTimeout(() => { delete $('ed-salir').dataset.si; }, 4000); Sonido.no(); return decir('¿Salir sin guardar? Toca la ✖️ otra vez'); } delete $('ed-salir').dataset.si; const id = E && esMia(E.d.id) ? E.d.id : null; E = null; ver('editor', false); mostrar(id); };
    $('ed-guardar').onclick = guardarPista; $('ed-atras').onclick = deshacer; const l = $('ed-lienzo'), donde = e => { const c = l.getBoundingClientRect(); return [(e.clientX - c.left) / c.width * TAM, (e.clientY - c.top) / c.height * TAM]; };
    l.onpointerdown = e => { if (!E || dedo) return; e.preventDefault(); if (E.paso !== 'traza') return E.paso === 'cosas' ? tocar(...donde(e)) : undefined; dedo = { id: e.pointerId, l: [donde(e)] }; try { l.setPointerCapture(e.pointerId); } catch (x) { /* el dedo ya se levantó */ } };
    l.onpointermove = e => { if (!dedo || !E || e.pointerId !== dedo.id) return; const p = donde(e), u = dedo.l[dedo.l.length - 1]; if (Math.hypot(p[0] - u[0], p[1] - u[1]) < 4 || dedo.l.length > 3000) return; dedo.l.push(p); lienzo(dedo.l); };
    l.onpointerup = l.onpointercancel = e => { if (!dedo || e.pointerId !== dedo.id) return; const r = dedo.l; dedo = null; if (!E) return; let L = 0; for (let i = 1; i < r.length; i++) L += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); if (L < 260 || r.length < 8) { if (L > 20) { Sonido.no(); decir('Muy cortita. Dibuja una vuelta más grande'); } return lienzo(); } const s = T.arreglar(r); if (!s) { Sonido.no(); decir('No alcancé a ver la vuelta. Prueba otra vez'); return lienzo(); } poner(s); };
    setTimeout(traer, 3000);
  }
  return { LUGAR, CENTRO, ICONO, FORMAS, preparar, mostrar, abrir, traer, nueva, compartir, llegar, construir, tapa, pasear, paseando, salir, dejar, alInicio, paso, get estado() { return E; }, get estrellas() { return estrellas; }, get paseo() { return paseo; } };
})();
