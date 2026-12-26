'use strict';
// 🎨 La sala de colorear del Valle de los Fósiles: 12 dibujos de dinosaurios (dinos.js) para pintar con el dedo.
// La cubeta llena una parte de un toque; el crayón pinta sin salirse de la parte donde empezó; el borrador quita y ↩️ deshace.
// Todo se guarda solo. Los dibujos terminados se cuelgan en la sala, y el dinosaurio que pasea por el valle usa esos colores.
// Cómo se guarda: en guardado.dibujos va el color de cada parte ({ id: { c: 'aab.c', n, dia } }) y viaja con la cuenta.
// Los trazos del crayón pesan más: se quedan solo en este teléfono, en localStorage «dylandia-dibujos», y se vuelven a pintar en el mismo orden.
const COLORES_D = [ // la letra que se guarda sale del lugar en la lista: lo nuevo va AL FINAL
  ['Rojo', '#f0394a'], ['Naranja', '#ff8c2e'], ['Amarillo', '#ffd22e'], ['Verde claro', '#8fdc4f'], ['Verde', '#2f9e52'], ['Turquesa', '#23c4b8'], ['Celeste', '#7fd0ff'], ['Azul', '#2f6fe0'], ['Morado', '#8a4fe0'], ['Rosado', '#ff8fc0'],
  ['Fucsia', '#e03aa0'], ['Café', '#8a5530'], ['Arena', '#e8c48a'], ['Crema', '#fff0c4'], ['Gris', '#9aa3b5'], ['Negro', '#2f3142'], ['Blanco', '#ffffff'], ['Dorado', '#d99a1c']
];
const Colorear = (() => {
  const LLAVE = 'dylandia-dibujos', W = 800, A = 600, w2 = 400, a2 = 300, LLENO = .8, GRUESO = [16, 30], TOPE = 9000, LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', PREMIO_TODOS = [100, 10];
  const lienzo2 = (w, a) => { const c = document.createElement('canvas'); c.width = w; c.height = a; return c; }, hoy = () => new Date().toLocaleDateString('sv'), letra = i => String.fromCharCode(97 + i), deLetra = c => { const i = c ? c.charCodeAt(0) - 97 : -1; return COLORES_D[i] ? i : -1; };
  let J, T = null, util = 'cubeta', color = 0, trazo = null, sucio = false, mini = new Map(), grano = null;
  const datos = () => { const g = J.guardado; if (!g.dibujos || typeof g.dibujos !== 'object' || Array.isArray(g.dibujos)) g.dibujos = {}; return g.dibujos; }, ficha = id => { const d = datos(); let q = d[id]; if (!q || typeof q !== 'object' || typeof q.c !== 'string') q = d[id] = { c: '', n: 0, dia: '' }; return q; }, hecho = id => (datos()[id] || {}).n > 0;
  const locales = () => { try { const d = JSON.parse(localStorage.getItem(LLAVE)); return d && typeof d === 'object' && !Array.isArray(d) ? d : {}; } catch (e) { return {}; } };

  // ---------- Las partes del dibujo ----------
  // ids dice a qué parte pertenece cada punto (255: ninguna). Se dibuja en orden, así las de adelante tapan a las de atrás
  const partesDe = new Map();
  function partes(D) {
    let q = partesDe.get(D.id); if (q) return q; if (partesDe.size > 3) partesDe.clear(); const c = lienzo2(w2, a2), x = c.getContext('2d', { willReadFrequently: true }), ids = new Uint8Array(w2 * a2).fill(255); x.fillStyle = '#000';
    D.l.forEach((p, i) => { x.clearRect(0, 0, w2, a2); x.fill(Dinos.ruta(p[1])); const d = x.getImageData(0, 0, w2, a2).data; for (let k = 0; k < ids.length; k++) if (d[k * 4 + 3] > 127) ids[k] = i; }); const n = new Array(D.l.length).fill(0); for (const v of ids) if (v < 255) n[v]++;
    partesDe.set(D.id, q = { ids, n, m: [] }); return q;
  }
  function mascara(D, i) { const P = partes(D); if (P.m[i]) return P.m[i]; const c = lienzo2(w2, a2), x = c.getContext('2d'), I = x.createImageData(w2, a2); for (let k = 0; k < P.ids.length; k++) if (P.ids[k] === i) I.data[k * 4 + 3] = 255; x.putImageData(I, 0, 0); return P.m[i] = c; }
  // La textura de cera del crayón: huequitos siempre en el mismo sitio
  function cera() { if (grano) return grano; grano = lienzo2(W, A); const x = grano.getContext('2d'); x.fillStyle = 'rgba(0,0,0,.34)'; let s = 7; const z = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 9000; i++) x.fillRect(z() * W, z() * A, 1 + z() * 3, 1 + z() * 2); return grano; }

  // ---------- Pintar ----------
  // Lo que se hizo, en orden: { p: parte, c: color o -1 si borra, l: puntos o null si es cubeta, g: grueso }
  let paso3 = null; const mesa = () => paso3 = paso3 || lienzo2(W, A);
  function cubo(x, D, i, c) { const t = mesa(), q = t.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, A); q.drawImage(mascara(D, i), 0, 0, W, A); q.globalCompositeOperation = 'source-in'; q.fillStyle = COLORES_D[c][1]; q.fillRect(0, 0, W, A); x.drawImage(t, 0, 0); }
  // Un tramo del crayón, de un punto a otro: se pinta aparte, se recorta a su parte y se pega
  function tramo(x, D, o, a, b) {
    const R = GRUESO[o.g] || 16, x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) * 2 - R - 2)), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) * 2 - R - 2)), w = Math.min(W, Math.ceil(Math.max(a[0], b[0]) * 2 + R + 2)) - x0, h = Math.min(A, Math.ceil(Math.max(a[1], b[1]) * 2 + R + 2)) - y0; if (w <= 0 || h <= 0) return;
    const t = mesa(), q = t.getContext('2d'); q.save(); q.beginPath(); q.rect(x0, y0, w, h); q.clip(); q.globalCompositeOperation = 'source-over'; q.clearRect(x0, y0, w, h); q.lineCap = q.lineJoin = 'round'; q.lineWidth = R * 2 * (o.c < 0 ? 1.1 : 1); q.strokeStyle = o.c < 0 ? '#000' : COLORES_D[o.c][1]; q.beginPath(); q.moveTo(a[0] * 2, a[1] * 2); q.lineTo(b[0] * 2 + .01, b[1] * 2); q.stroke();
    if (o.p < 255) { q.globalCompositeOperation = 'destination-in'; q.drawImage(mascara(D, o.p), 0, 0, W, A); } if (o.c >= 0) { q.globalCompositeOperation = 'destination-out'; q.drawImage(cera(), 0, 0); } q.restore(); x.save(); if (o.c < 0) x.globalCompositeOperation = 'destination-out'; x.drawImage(t, x0, y0, w, h, x0, y0, w, h); x.restore();
  }
  const aplica = (x, D, o) => { if (!o.l) return cubo(x, D, o.p, o.c); if (o.l.length === 1) tramo(x, D, o, o.l[0], o.l[0]); for (let i = 1; i < o.l.length; i++) tramo(x, D, o, o.l[i - 1], o.l[i]); };
  // Guardar los trazos en poco espacio: tres letras por punto
  const num = v => LET.indexOf(v), punto = ([x, y]) => { const n = lim(Math.round(x), 0, 511) * 512 + lim(Math.round(y), 0, 511); return LET[n >> 12] + LET[n >> 6 & 63] + LET[n & 63]; };
  // Lo que quedó debajo de una cubeta más nueva ya no se ve: no se guarda
  const empaca = l => l.filter((o, i) => o.p === 255 || !l.some((q, k) => k > i && !q.l && q.p === o.p)).map(o => (o.l ? 'C' : 'F') + LET[Math.min(63, o.p)] + LET[o.c + 1] + (o.l ? LET[o.g] + o.l.map(punto).join('') : '')).join(',');
  function desempaca(t, D) {
    const r = []; if (typeof t !== 'string' || t.length > TOPE * 2) return r; for (const s of t.split(',')) { const p = num(s[1]), c = num(s[2]) - 1, P = p === 63 ? 255 : p; if (!/^[CF]/.test(s) || p < 0 || (P !== 255 && !D.l[P]) || c >= COLORES_D.length || c < -1) continue; if (s[0] === 'F') { if (c >= 0 && P < 255) r.push({ p: P, c, l: null }); continue; } const l = []; for (let i = 4; i + 2 < s.length; i += 3) { const n = num(s[i]) * 4096 + num(s[i + 1]) * 64 + num(s[i + 2]); if (n >= 0) l.push([n >> 9, n & 511]); } if (l.length) r.push({ p: P, c, l, g: num(s[3]) ? 1 : 0 }); }
    return r;
  }
  // Lo que hay guardado de un dibujo. Si en este teléfono no están los trazos, se pinta con el color de cada parte
  function guardados(D) { const q = datos()[D.id] || {}, l = locales()[D.id], c = typeof q.c === 'string' ? q.c : ''; if (l && l.c === c) return desempaca(l.t, D); return D.l.flatMap((_, i) => { const k = deLetra(c[i]); return k < 0 ? [] : [{ p: i, c: k, l: null }]; }); }
  function imagen(id, ancho = 256) {
    const D = Dinos.dibujo(id), c = lienzo2(ancho, ancho * .75), x = c.getContext('2d'), l = T && T.D.id === id ? T.l : guardados(D); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); if (l.length) { const g = lienzo2(W, A), q = g.getContext('2d'); for (const o of l) aplica(q, D, o); x.drawImage(g, 0, 0, c.width, c.height); g.width = 1; } x.lineJoin = 'round'; bordes(x, D, ancho); return c;
  }
  function bordes(x, D, ancho) { // las líneas de una parte no se ven si otra la tapa: cada borde borra lo de atrás
    const c = lienzo2(ancho, ancho * .75), q = c.getContext('2d'), k = ancho / 400; q.scale(k, k); q.lineJoin = 'round'; q.strokeStyle = '#2a2233'; for (const p of D.l) { const R = Dinos.ruta(p[1]); q.globalCompositeOperation = 'destination-out'; q.fill(R); q.globalCompositeOperation = 'source-over'; q.lineWidth = p[0] === 'f' ? 2.4 : 3.2; q.stroke(R); } x.drawImage(c, 0, 0); Dinos.lineas(x, D, ancho); }

  // Cuánto va de cada parte, y con qué color quedó
  function cuenta() {
    const P = partes(T.D), c = lienzo2(w2, a2), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(T.capa, 0, 0, w2, a2); const d = x.getImageData(0, 0, w2, a2).data, n = new Array(T.D.l.length).fill(0), t = new Array(n.length).fill(0); for (let k = 0; k < P.ids.length; k += 3) { const i = P.ids[k]; if (i < 255) { t[i]++; if (d[k * 4 + 3] > 90) n[i]++; } }
    const ult = new Array(n.length).fill(-1); for (const o of T.l) if (o.c >= 0 && o.p < 255) ult[o.p] = o.c; const lista = n.map((v, i) => t[i] && v / t[i] > .55 ? ult[i] : -1), hay = t.map((v, i) => v > 6 || P.n[i] > 20); return { c: lista.map(v => v < 0 ? '.' : letra(v)).join(''), van: lista.filter((v, i) => v >= 0 && hay[i]).length, de: hay.filter(Boolean).length };
  }
  function anota() { // se llama al terminar cada trazo
    const q = cuenta(), f = ficha(T.D.id); f.c = q.c; T.van = q; const l = locales(); l[T.D.id] = { c: q.c, t: empaca(T.l) }; try { localStorage.setItem(LLAVE, JSON.stringify(l)); } catch (e) { /* sin espacio: queda el color de cada parte */ } mini.delete(T.D.id); escribe('co-van', `${q.van}/${q.de}`); $('co-listo').classList.toggle('brilla', q.van / q.de >= LLENO); $('co-atras').disabled = !T.l.length; T.cambio = true;
  }
  function hazlo(o) { T.l.push(o); if (!o.l) aplica(T.capa.getContext('2d'), T.D, o); sucio = true; anota(); }
  function rehacer() { T.capa.getContext('2d').clearRect(0, 0, W, A); for (const o of T.l) aplica(T.capa.getContext('2d'), T.D, o); sucio = true; }

  // ---------- La mesa ----------
  function sentarse(id) {
    const D = Dinos.dibujo(id); if (!D) return; const l = guardados(D); T = { D, l, capa: lienzo2(W, A), tinta: lienzo2(W, A), van: { van: 0, de: 1 }, seguro: 0 }; bordes(T.tinta.getContext('2d'), D, W); rehacer(); ver('co-galeria', false); ver('co-mesa', true); $('co-lienzo').setAttribute('aria-label', 'Dibujo: ' + D.nombre); usar('cubeta'); elige(color); const q = T.van = cuenta(); escribe('co-van', `${q.van}/${q.de}`); $('co-listo').classList.toggle('brilla', q.van / q.de >= LLENO); $('co-atras').disabled = !l.length; $('co-nuevo').querySelector('small').textContent = 'Limpiar'; sucio = true; requestAnimationFrame(cuadro);
  }
  function cuadro() { if (!T || $('colorear').classList.contains('oculto')) return; if (sucio) { sucio = false; const x = $('co-lienzo').getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, A); x.drawImage(T.capa, 0, 0); x.drawImage(T.tinta, 0, 0); } requestAnimationFrame(cuadro); }
  function usar(u) { util = u; for (const k of ['cubeta', 'crayon', 'borra']) $('co-' + k).classList.toggle('activa', k === u); }
  function elige(i) { color = i; [...$('co-colores').children].forEach((b, k) => b.classList.toggle('activa', k === i)); if (util === 'borra') usar('cubeta'); }
  const donde = e => { const r = $('co-lienzo').getBoundingClientRect(); return [lim((e.clientX - r.left) / r.width * w2, 0, w2 - 1), lim((e.clientY - r.top) / r.height * a2, 0, a2 - 1)]; };
  // La parte que se tocó. Si el dedo cae en una muy chiquita o en el borde, sirve la más cercana
  const parteEn = (x, y) => partes(T.D).ids[Math.floor(y) * w2 + Math.floor(x)];
  function baja(e) {
    if (!T || trazo) return; const p = donde(e), i = parteEn(...p); seguro(false); if (i === 255) return;
    if (util === 'cubeta') { const u = [...T.l].reverse().find(o => o.p === i); if (u && !u.l && u.c === color) return; Sonido.tono(2 + color % 9); hazlo({ p: i, c: color, l: null }); return; }
    if (empaca(T.l).length > TOPE) { Sonido.no(); J.aviso('🖍️ ¡Ya tiene muchísimo crayón! Sigue con la cubeta'); return; }
    trazo = { id: e.pointerId, o: { p: util === 'borra' ? 255 : i, c: util === 'borra' ? -1 : color, l: [p], g: 0 } }; tramo(T.capa.getContext('2d'), T.D, trazo.o, p, p); sucio = true; try { $('co-lienzo').setPointerCapture(e.pointerId); } catch (x) { /* ya se levantó */ }
  }
  function mueve(e) { if (!trazo || e.pointerId !== trazo.id) return; const p = donde(e), l = trazo.o.l, u = l[l.length - 1]; if (Math.hypot(p[0] - u[0], p[1] - u[1]) < 4) return; tramo(T.capa.getContext('2d'), T.D, trazo.o, u, p); l.push(p); sucio = true; if (l.length % 6 === 0) Sonido.gesto(''); }
  function sube(e) { if (!trazo || e.pointerId !== trazo.id) return; const o = trazo.o; trazo = null; if (T) { T.l.push(o); anota(); } }
  function atras() { if (!T || !T.l.length) return; Sonido.aro(); T.l.pop(); rehacer(); anota(); }
  let tSeguro = 0; function seguro(v) { if (!T) return; T.seguro = v; clearTimeout(tSeguro); $('co-nuevo').querySelector('small').textContent = v ? '¿Seguro?' : 'Limpiar'; if (v) tSeguro = setTimeout(() => seguro(false), 3000); }
  function limpiar() { if (!T || !T.l.length) return; if (!T.seguro) { Sonido.aro(); return seguro(true); } seguro(false); Sonido.gesto(''); T.l = []; rehacer(); anota(); }

  // ---------- Terminar ----------
  // El premio se da una vez al día por dibujo, y la primera vez de cada uno da diamantes
  function terminar() {
    if (!T) return; const { D, van } = T, f = ficha(D.id), lleno = van.van / van.de >= LLENO; let t = ''; if (T.cambio) Fosiles.repinta(D.id);
    if (lleno && f.dia !== hoy()) {
      const primera = !f.n, plata = Economia.premio(J.guardado, { que: 'colorear', tipo: 'calma', minutos: .8 }); f.n = (f.n || 0) + 1; f.dia = hoy(); J.ganar(plata); Niveles.sumar('color', 15); let gem = primera ? Economia.LOGRO.chico : 0; t = `🎨 ¡Qué lindo te quedó! +${plata} 🪙`;
      if (primera && Dinos.DIBUJOS.every(q => hecho(q.id))) { gem += PREMIO_TODOS[1]; J.ganar(PREMIO_TODOS[0]); J.guardado.ropa = J.guardado.ropa || []; if (!J.guardado.ropa.includes('cabeza:boina-artista')) J.guardado.ropa.push('cabeza:boina-artista'); t = `🏆 ¡Pintaste los 12! +${plata + PREMIO_TODOS[0]} 🪙 y la Boina de artista`; } if (gem) { J.guardado.diamantes = (J.guardado.diamantes || 0) + gem; t += ` +${gem} 💎`; } pintarBolsa(); Sonido.fanfarria();
    } else { Sonido.aro(); t = lleno ? '🎨 ¡Quedó genial! Ya está colgado en la sala' : van.van ? `💾 Guardado. Te faltan ${van.de - van.van} partes por pintar` : ''; }
    J.guardar(); T = null; galeria(t || undefined);
  }
  // ---------- La galería ----------
  let filaC = [];
  function galeria(texto) {
    trazo = null; $('nv-asoma').classList.remove('ver'); ver('co-mesa', false); ver('co-galeria', true); const n = Dinos.DIBUJOS.filter(q => hecho(q.id)).length; $('co-texto').textContent = texto || (n === 12 ? '🏆 ¡Los pintaste todos! Puedes cambiarles los colores' : `Escoge un dibujo. Llevas ${n} de ${Dinos.DIBUJOS.length}`); filaC = [];
    $('co-lista').replaceChildren(...Dinos.DIBUJOS.map(D => { const b = document.createElement('button'), s = document.createElement('small'); b.className = 'co-hoja' + (hecho(D.id) ? ' lista' : ''); s.textContent = `${hecho(D.id) ? '⭐ ' : ''}${D.nombre}`; b.setAttribute('aria-label', 'Colorear: ' + D.nombre); const m = mini.get(D.id) || lienzo2(240, 180); if (!mini.has(D.id)) filaC.push([D.id, m]); b.append(m, s); b.onclick = () => { Sonido.aro(); sentarse(D.id); }; return b; })); requestAnimationFrame(miniaturas);
  }
  function miniaturas() { const q = filaC.shift(); if (!q || $('colorear').classList.contains('oculto')) return; q[1].getContext('2d').drawImage(imagen(q[0], 240), 0, 0); mini.set(q[0], q[1]); requestAnimationFrame(miniaturas); }
  function abrir() { J.soltar(); ver('colorear', true); galeria(); }
  function cerrar() { if (T && T.cambio) { Fosiles.repinta(T.D.id); J.guardar(); } T = null; trazo = null; ver('co-mesa', false); ver('co-galeria', true); }
  // Los colores del dinosaurio que pasea: el que más se usó en el cuerpo, la panza y los adornos
  function colores(d) {
    const q = J && datos()[d.id], D = Dinos.dibujo(d.id); if (!q || typeof q.c !== 'string' || !D) return d.color; return ['c', 'p', 'a'].map((k, n) => { const v = {}; D.l.forEach((p, i) => { const c = deLetra(q.c[i]); if (p[0] === k && c >= 0) v[c] = (v[c] || 0) + 1; }); const m = Object.keys(v).sort((a, b) => v[b] - v[a])[0]; return m === undefined ? d.color[n] : parseInt(COLORES_D[m][1].slice(1), 16); });
  }
  // El premio de pintarlos todos
  { const { FORMAS } = Ropa.piezas; ROPA.cabeza.cosas.push(['boina-artista', 'Boina de artista', PREMIO, '🎨']); FORMAS.cabeza['boina-artista'] = () => [{ g: new THREE.SphereGeometry(.44, 18, 10).scale(1.05, .34, 1), p: [.07, 2.02, 0], c: 0xd7263d, r: [0, 0, -.14] }, { g: new THREE.CylinderGeometry(.35, .36, .09, 18), p: [0, 1.92, 0], c: 0xa81a30 }, bola(.05, .1, 2.19, 0, 0xa81a30), bola(.07, -.2, 2.1, .3, 0xffd22e), bola(.06, .12, 2.08, .38, 0x4fb0ff), bola(.055, .36, 2.03, .26, 0x3ddc84)]; }

  return {
    abrir, sentarse, imagen, colores, empaca, desempaca, partes, terminar, get estado() { return T; }, elige, usar,
    preparar(j) {
      J = j; $('co-colores').replaceChildren(...COLORES_D.map(([n, c], i) => { const b = document.createElement('button'); b.style.setProperty('--c', c); b.setAttribute('aria-label', n); b.onclick = () => { Sonido.aro(); elige(i); }; return b; }));
      const L = $('co-lienzo'); L.onpointerdown = e => { e.preventDefault(); baja(e); }; L.onpointermove = e => { if (!trazo) return; const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const q of l.length ? l : [e]) mueve(q); }; L.onpointerup = L.onpointercancel = L.onlostpointercapture = sube;
      for (const k of ['cubeta', 'crayon', 'borra']) $('co-' + k).onclick = () => { Sonido.aro(); usar(k); }; $('co-atras').onclick = atras; $('co-nuevo').onclick = limpiar; $('co-listo').onclick = terminar; $('co-cerrar').onclick = () => { Sonido.aro(); cerrar(); ver('colorear', false); J.botones(); }; Paneles.alCerrar('colorear', cerrar);
    }
  };
})();
