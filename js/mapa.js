'use strict';
// El mapa redondo de la esquina (se toca para agrandarlo, se puede esconder) y el mapa grande con todos los lugares marcados.
// Para marcar un lugar nuevo: agregarlo en `marcasMapa`.
const MEDIA_M = 345, EM = 1.5, LADO_M = 945, planoMapa = document.createElement('canvas'); planoMapa.width = planoMapa.height = LADO_M * EM; // medio mapa en metros, puntos por metro y lado de todo el dibujo (el Barrio de los Sabios llega hasta x = 578)
const VISTA_M = () => Ciudad.circuito ? { x: 0, z: 0, m: (Ciudad.circuito.sala ? SALAS[Ciudad.circuito.sala].R + 6 : Ciudad.circuito.mapa ? Math.min(MEDIA_M, Ciudad.borde + 12) : MEDIA_M) + 5 } : { x: 143, z: 20, m: 442 }; // lo que se ve en el mapa grande: el centro y medio lado
const css = c => '#' + c.toString(16).padStart(6, '0');
function pintarPlano() {
  const T = Ciudad.tema, x = planoMapa.getContext('2d'), q = v => (v + MEDIA_M) * EM, K = Ciudad.circuito, B = Ciudad.borde, cuadro = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(q(a), q(b), w * EM, h * EM); };
  cuadro(-MEDIA_M, -MEDIA_M, LADO_M, LADO_M, css(T.mar[1])); if (!K) Barrio.pintar(x, q, EM, T); cuadro(-B - 10, -B - 10, B * 2 + 20, B * 2 + 20, css(T.arena)); if (!K) cuadro(-PLAYA.x - 3, B - 8, PLAYA.x * 2 + 6, PLAYA.z1 - B + 11, css(T.arena)); cuadro(-B + 3, -B + 3, B * 2 - 6, B * 2 - 6, css(T.pasto));
  if (K && K.mapa) return Mapas.pintarPlano(x, q, EM);
  if (K && K.mega) { const c = (l, f) => { x.fillStyle = f; x.beginPath(); x.arc(q(l[0]), q(l[1]), l[2] * EM, 0, 7); x.fill(); }; cuadro(-B + 3, -B + 3, B * 2 - 6, B * 2 - 6, '#8fe6cf'); for (const [a, b, w, h, k] of [[-10, -315, 20, 630, '#6f5bd8'], [-159, -305, 18, 440, '#ff8a5c'], [-278, -305, 16, 270, '#3a9be8'], [142, -290, 16, 520, '#3dbf8a'], [254, -290, 16, 520, '#e86aa6'], [-280, 284, 560, 16, '#5a6bd0'], [-280, -304, 560, 16, '#5a6bd0'], [122, -260, 56, 200, '#ffd83d'], [246, -252, 32, 184, '#4fb4ff']]) cuadro(a, b, w, h, k); c([235, 40, 50], '#ff9a3d'); c([235, 40, 26], '#ffd83d'); c([-235, 215, 50], '#c7567a'); c([-235, 215, 14], '#ff9a2e'); for (const p of MegaPista.CAMAS) c([...p, 8], '#8f4fe8'); cuadro(-31, -243, 62, 62, '#9b5de5'); return; }
  if (K) { x.lineJoin = 'round'; for (const [c, w] of [['#ffffff', 22], ['#565b6b', 18]]) { x.strokeStyle = c; x.lineWidth = w * EM; x.beginPath(); K.p.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](q(p[0]), q(p[1]))); x.closePath(); x.stroke(); } return; }
  cuadro(-PLAYA.x, PLAYA.z0, PLAYA.x * 2, PLAYA.z1 - PLAYA.z0, css(T.arena)); cuadro(-MITAD - 9, -MITAD - 9, MITAD * 2 + 18, MITAD * 2 + 18, '#565b6b');
  const deLugar = Object.fromEntries(Object.values(LUGARES).filter(l => l.cuadra).map(l => [l.cuadra, '#ffb3cf']));
  for (let i = 0; i < NODOS - 1; i++) for (let j = 0; j < NODOS - 1; j++) { const k = i + ',' + j; cuadro(nodo(i) + 9, nodo(j) + 9, 52, 52, deLugar[k] || (PARQUES.includes(k) || REFUGIOS.includes(k) ? css(T.parque) : k === PLAZA_RAMPAS || k === '6,3' ? '#ff8c42' : k === AEROPUERTO ? '#9fb4d6' : T.noche ? '#8f8cb5' : T.nieve ? '#c9d6e6' : '#e6dfd1')); }
  for (const z of Acrobacias.ZONAS) if (!z.cuadra) cuadro(z.x - 5, Math.min(z.z, z.z + z.dz * z.largo), 10, z.largo, '#3a86ff');
  x.fillStyle = '#565b6b'; for (const p of Barrio.PUERTAS) x.fillRect(q(p[0]), q(p[1] - 7), 26 * EM, 14 * EM); // las dos entradas del barrio, por encima del pasto
}
pintarPlano(); Motor.en('ciudad', pintarPlano);
// Todo lo que sale en el mapa, por grupos
function marcasMapa() {
  if (MegaPista.aqui()) return MegaPista.marcas(); if (Mapas.aqui()) return Mapas.marcas();
  const [rx, rz] = PLAZA_RAMPAS.split(',').map(v => nodo(+v) + PASO / 2);
  return [...Lugares.marcas(), ...Acrobacias.marcas(), { tipo: 'truco', ico: '🛹', nombre: 'Plaza de rampas', x: rx, z: rz }, { tipo: 'sitio', ico: '✈️', nombre: 'Aeropuerto', x: Ciudad.aeropuerto.x, z: Ciudad.aeropuerto.z }, ...Ciudad.refugios.map((r, i) => ({ tipo: 'sitio', ico: '🐾', nombre: 'Refugio de animales ' + (i + 1), x: r.x, z: r.z })), ...RUTAS.map(r => ({ tipo: 'carrera', ico: '🏁', nombre: r.nombre, x: r.p[0][0], z: r.p[0][1] })), ...Retos.vecinos.filter(v => !v.espera).map(v => ({ tipo: 'vecino', ico: '❓', nombre: v.nombre + ' necesita ayuda', x: v.x, z: v.z }))];
}

// ---------- Destino: un camino de luz lleva hasta el lugar elegido (guia.js) ----------
let destino = null;
const flechaD = { visible: false }; // si se está guiando a un destino. El camino de luz y la flecha los dibuja guia.js
function irHacia(m) { destino = m && { x: m.x, z: m.z, ico: m.ico, nombre: m.nombre }; if (m) aviso(`${m.ico} Sigue el camino de luz: ${m.nombre}`); }
const quitarDestino = () => { if (!destino) return; destino = null; flechaD.visible = false; ver('b-destino', false); Sonido.aro(); aviso('✖️ Quitaste la marca'); };
$('b-destino').onclick = quitarDestino;
function pasoDestino() {
  const ve = flechaD.visible = !!destino && !carrera && (Ciudad.libre() || MegaPista.aqui()) && !vuelo; ver('b-destino', ve && !destino.trabajo); if (!ve) return; const o = vehiculo() || jugador, d = Math.hypot(destino.x - o.x, destino.z - o.z);
  if (d < 13 && !destino.trabajo) { aviso(`${destino.ico} ¡Llegaste! ${destino.nombre}`); Sonido.aro(); destino = null; ver('b-destino', false); return; }
  escribe('n-destino', `${destino.ico} ${d > 60 ? Math.round(d / 5) * 5 : Math.round(d)} m`);
}
Motor.en('ciudad', () => { destino = null; });

// ---------- Mapa pequeño ----------
const xm = $('mapa').getContext('2d');
const rumboMapa = o => Math.PI - o.a;
function dibujaYo(x, a, b, giro, k = 1) { x.save(); x.translate(a, b); x.rotate(giro); x.scale(k, k); x.fillStyle = '#ee4266'; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, -17); x.lineTo(12, 13); x.lineTo(0, 7); x.lineTo(-12, 13); x.closePath(); x.fill(); x.stroke(); x.restore(); }
function pintarMapa() {
  if ($('mapa').classList.contains('oculto')) return;
  const o = vehiculo() || jugador, q = (x, z) => [130 + (x - o.x) * EM, 130 + (z - o.z) * EM];
  xm.fillStyle = css(Ciudad.tema.mar[1]); xm.fillRect(0, 0, 260, 260); xm.drawImage(planoMapa, ...q(-MEDIA_M, -MEDIA_M));
  const pt = (x, z, r, c) => { const [a, b] = q(x, z); xm.fillStyle = c; xm.strokeStyle = '#22304f'; xm.lineWidth = 3; xm.beginPath(); xm.arc(a, b, r, 0, 7); xm.fill(); xm.stroke(); };
  // Un dibujo; con `borde`, si está lejos se queda en la orilla del mapa
  const icono = (t, x, z, borde, aro) => { let [a, b] = q(x, z); const d = Math.hypot(a - 130, b - 130); if (d > 106) { if (!borde) return; a = 130 + (a - 130) / d * 106; b = 130 + (b - 130) / d * 106; } if (aro) xm.strokeText(t, a, b); xm.fillStyle = '#000'; xm.fillText(t, a, b); };
  if (carrera) {
    xm.strokeStyle = '#ffd23f'; xm.lineWidth = 9; xm.beginPath(); carrera.r.p.forEach((p, i) => xm[i ? 'lineTo' : 'moveTo'](...q(...p))); xm.closePath(); xm.stroke();
    carrera.rivales.forEach(v => pt(v.x, v.z, 8, '#' + v.color.toString(16).padStart(6, '0'))); pt(arco.position.x, arco.position.z, 10, '#fff');
  } else {
    autos.forEach(v => { if (v.modo === 'libre') pt(v.x, v.z, v.propio ? 9 : 6, v.propio ? '#ff70a6' : '#fff'); });
    xm.font = '30px sans-serif'; xm.textAlign = 'center'; xm.textBaseline = 'middle';
    autos.forEach(v => { if (v.modo === 'patrulla' && !v.retiro) pt(v.x, v.z, 11, Math.floor(tiempo * 5) % 2 ? '#ff2e3f' : '#2f6bff'); });
    const lejos = m => Math.hypot(m.x - o.x, m.z - o.z), l = marcasMapa(), orilla = new Set(['auto', 'social', 'truco', 'vecino', 'carrera', 'sitio', 'trabajo'].map(t => l.filter(m => m.tipo === t).sort((a, b) => lejos(a) - lejos(b))[0])); // en la orilla, solo el más cercano de cada clase
    l.forEach(m => icono(m.ico, m.x, m.z, orilla.has(m)));
    if (destino) { let [a, b] = q(destino.x, destino.z); const d = Math.hypot(a - 130, b - 130); if (d > 104) { a = 130 + (a - 130) / d * 104; b = 130 + (b - 130) / d * 104; } xm.strokeStyle = '#ff3fa4'; xm.lineWidth = 6; xm.beginPath(); xm.arc(a, b, 20, 0, 7); xm.stroke(); xm.fillStyle = '#000'; xm.fillText(destino.ico, a, b); }
  }
  const tm = Trabajos.marcaMapa(); if (tm && destino && !destino.trabajo) icono(tm[0], tm[1], tm[2], true);
  for (const [x, z, c] of Familia.esquinas()) pt(x, z, 9, c);
  xm.font = '32px sans-serif'; xm.textAlign = 'center'; xm.textBaseline = 'middle'; Familia.marcas().forEach(m => { const l = m[0].length === 1; if (l) { xm.font = 'bold 40px sans-serif'; xm.lineWidth = 9; xm.strokeStyle = '#fff'; } xm.fillStyle = '#22304f'; icono(m[0], m[1], m[3], true, l); if (l) xm.font = '32px sans-serif'; });
  // Amigos: círculo de color con su inicial; si están lejos, en el borde
  for (const o of Red.otros.values()) if (o.red && o.ciudad === Ciudad.id && !Familia.oculto(o.id)) {
    let [a, b] = q(o.x, o.z); const d = Math.hypot(a - 130, b - 130); if (d > 104) { a = 130 + (a - 130) / d * 104; b = 130 + (b - 130) / d * 104; }
    xm.fillStyle = Red.tinte(o.id); xm.strokeStyle = '#fff'; xm.lineWidth = 4; xm.beginPath(); xm.arc(a, b, 16, 0, 7); xm.fill(); xm.stroke(); xm.fillStyle = '#17213a'; xm.font = 'bold 21px sans-serif'; xm.textAlign = 'center'; xm.textBaseline = 'middle'; xm.fillText(o.nombre[0].toUpperCase(), a, b + 1);
  }
  dibujaYo(xm, 130, 130, rumboMapa(o));
}

// ---------- Mapa grande ----------
const Plano = (() => {
  const l = $('p-lienzo'), x = l.getContext('2d'), LADO = 900; l.width = l.height = LADO; let zoom = 1, cx = 0, cz = 0, suelto = false, marcas = [], dedo = null, movio = 0;
  const abierto = () => !$('plano').classList.contains('oculto'), VE = () => VISTA_M().m * 2 / zoom, aLienzo = (X, Z) => [(X - cx) / VE() * LADO + LADO / 2, (Z - cz) / VE() * LADO + LADO / 2];
  function centrar(X, Z) { const V = VISTA_M(), m = V.m - VE() / 2; cx = lim(X, V.x - m, V.x + m); cz = lim(Z, V.z - m, V.z + m); }
  function abrir() { if (carrera || !(Ciudad.libre() || MegaPista.aqui()) || vuelo) return; soltarTodo(); marcas = marcasMapa(); zoom = 1; centrar(0, 0); suelto = false; $('p-titulo').textContent = Ciudad.vivo ? `${Ciudad.tema.ico} ${Ciudad.tema.nombre} · ${Clima.texto()}` : `${Ciudad.tema.ico} ${Ciudad.tema.nombre}`; lista(); ver('plano', true); pintar(); }
  function lista() {
    const o = vehiculo() || jugador, G4 = [['auto', 'Carros, talleres y gasolina'], ['social', 'Paseo y compras'], ['saber', 'Para explorar por dentro'], ['trabajo', 'Trabajos'], ['truco', 'Acrobacias'], ['sitio', 'Otros lugares'], ['vecino', 'Vecinos'], ['carrera', 'Carreras']], f = [];
    if (destino && !destino.trabajo) { const b = document.createElement('button'); b.className = 'quita'; b.innerHTML = '<em>✖️</em><span></span>'; b.children[1].textContent = `Ya no quiero ir a ${destino.nombre}`; b.onclick = () => { quitarDestino(); lista(); pintar(); }; f.push(b); }
    for (const [t, n] of G4) { if (!marcas.some(q => q.tipo === t)) continue; const h = document.createElement('b'); h.textContent = n; f.push(h); for (const m of marcas.filter(q => q.tipo === t).sort((a, b) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(b.x - o.x, b.z - o.z))) { const b = document.createElement('button'); b.innerHTML = `<em>${m.ico}</em><span></span><small>${Math.round(Math.hypot(m.x - o.x, m.z - o.z))} m</small>`; b.children[1].textContent = m.nombre; b.onclick = () => ir(m); f.push(b); } }
    $('p-lista').replaceChildren(...f);
  }
  const ir = m => { ver('plano', false); irHacia(m); };
  function pintar() {
    if (!abierto()) return; const k = LADO / VE(), o = vehiculo() || jugador; x.fillStyle = css(Ciudad.tema.mar[1]); x.fillRect(0, 0, LADO, LADO); const [a, b] = aLienzo(-MEDIA_M, -MEDIA_M); x.drawImage(planoMapa, a, b, LADO_M * k, LADO_M * k);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const m of [...marcas].sort((p, q) => (p.tipo === 'social') - (q.tipo === 'social'))) { const [u, v] = aLienzo(m.x, m.z), g = m.tipo === 'social' ? 52 : 38; x.fillStyle = '#fffdf6'; x.strokeStyle = '#22304f'; x.lineWidth = 4; x.beginPath(); x.arc(u, v, g * .66, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#000'; x.font = `${g}px sans-serif`; x.fillText(m.ico, u, v + 3); if (m.tipo === 'social' || zoom > 1) { x.font = `bold ${m.tipo === 'social' ? 38 : 28}px "Trebuchet MS",sans-serif`; x.lineWidth = 7; x.lineJoin = 'round'; x.strokeStyle = '#22304f'; const w = x.measureText(m.nombre).width / 2, U = lim(u, w + 8, LADO - w - 8), Vv = v + g * .66 + 17 > LADO - 8 ? v - g * .66 - 16 : v + g * .66 + 17; x.strokeText(m.nombre, U, Vv); x.fillStyle = '#fff'; x.fillText(m.nombre, U, Vv); } }
    for (const p of Red.otros.values()) if (p.red && p.ciudad === Ciudad.id && !Familia.oculto(p.id)) { const [u, v] = aLienzo(p.x, p.z); x.fillStyle = Red.tinte(p.id); x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.arc(u, v, 24, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#17213a'; x.font = 'bold 30px sans-serif'; x.fillText(p.nombre[0].toUpperCase(), u, v + 2); }
    if (destino) { const [u, v] = aLienzo(destino.x, destino.z); x.strokeStyle = '#ff3fa4'; x.lineWidth = 9; x.beginPath(); x.arc(u, v, 42, 0, 7); x.stroke(); }
    const [u, v] = aLienzo(o.x, o.z); dibujaYo(x, u, v, rumboMapa(o), 1.7);
  }
  const punto = e => { const c = l.getBoundingClientRect(); return [(e.clientX - c.left) / c.width * LADO, (e.clientY - c.top) / c.height * LADO]; };
  l.addEventListener('pointerdown', e => { dedo = [e.pointerId, e.clientX, e.clientY]; movio = 0; l.setPointerCapture(e.pointerId); });
  l.addEventListener('pointermove', e => { if (!dedo || e.pointerId !== dedo[0]) return; const dx = e.clientX - dedo[1], dy = e.clientY - dedo[2]; movio += Math.abs(dx) + Math.abs(dy); if (zoom > 1) { const k = VE() / l.getBoundingClientRect().width; centrar(cx - dx * k, cz - dy * k); pintar(); } dedo[1] = e.clientX; dedo[2] = e.clientY; });
  l.addEventListener('pointerup', e => { if (!dedo) return; dedo = null; if (movio > 12) return; const [a, b] = punto(e), m = marcas.map(q => { const [u, v] = aLienzo(q.x, q.z); return [Math.hypot(u - a, v - b), q]; }).sort((p, q) => p[0] - q[0])[0]; if (m && m[0] < 62) ir(m[1]); });
  const acercar = z => { zoom = lim(z, 1, 3); const o = vehiculo() || jugador; const ya = suelto; suelto = zoom > 1; centrar(ya ? cx : o.x, ya ? cz : o.z); pintar(); };
  $('p-mas').onclick = () => acercar(zoom + 1); $('p-menos').onclick = () => zoom === 1 ? ver('plano', false) : acercar(zoom - 1); $('p-cerrar').onclick = () => ver('plano', false);
  $('mapa').onclick = abrir; const mini = v => { guardado.sinMapa = v; guardar(); verMini(); }, verMini = () => { ver('mapa', !guardado.sinMapa); $('b-mapa').textContent = guardado.sinMapa ? '🗺️' : '➖'; $('b-mapa').setAttribute('aria-label', guardado.sinMapa ? 'Mostrar el mapa' : 'Esconder el mapa'); $('b-mapa').classList.toggle('solo', !!guardado.sinMapa); }; $('b-mapa').onclick = () => mini(!guardado.sinMapa); verMini();
  return { abrir, pintar, abierto };
})();
