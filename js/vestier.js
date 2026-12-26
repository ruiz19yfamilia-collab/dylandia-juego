'use strict';
// 👗 El vestier: un cuarto de la casa con espejo donde uno se cambia y viste a su mascota.
// Solo muestra lo que ya es de uno (o es gratis): aquí no se compra nada. Lo que se vende sigue en las tiendas del mapa.
// También guarda tres pintas favoritas completas en guardado.pintas = [look, look, look].
const Vestier = (() => {
  const $ = id => document.getElementById(id), DONDE = { cabeza: ['🎀', 'Cabeza'], ojos: ['😎', 'Ojos'], cuello: ['🧣', 'Cuello'], espalda: ['🎒', 'Espalda'] }, NO = ['disfraz', 'piel', 'pelo'], X90 = Math.PI / 2;
  // El cuarto mide 6 × 9 y queda pegado a la casa, sobre el lado del camino
  const Z = { x0: -2.8, x1: 3.3, z0: -6.6, z1: 2.4, x: .25, z: -3.4 };
  let J, de = 'yo', grupo = 'pintas', dir = 0;
  const g = () => J.guardado, abierto = () => !$('vestier').classList.contains('oculto'), decir = t => { $('ve-texto').textContent = t; };
  const pintas = () => { if (!Array.isArray(g().pintas)) g().pintas = []; return g().pintas; }, mio = (k, q) => !q[2] || (g().ropa || []).includes(k + ':' + q[0]);
  const conjuntos = () => CONJUNTOS.filter(c => Object.entries(c[3]).every(([k, id]) => { const q = ROPA[k].cosas.find(x => x[0] === id); return q && mio(k, q); }));

  // ---------- Lo que hay en cada pestaña: [clave, dibujo, nombre] ----------
  function grupos() {
    if (de === 'mascota') return [['cual', '🐾', 'Mis mascotas'], ...(g().mascota ? Object.entries(DONDE).map(([k, [i, n]]) => [k, i, n]) : [])];
    return [['pintas', '⭐', 'Mis pintas'], ...(conjuntos().length ? [['conjunto', '🎁', 'Conjuntos'] ] : []), ...Object.entries(ROPA).map(([k, v]) => [k, v.icono, v.nombre]), ['juguete', '🧸', 'Juguetes']];
  }
  const tarjeta = (ico, nombre, pie, activa, f, color) => { const b = document.createElement('button'), e = document.createElement('em'), n = document.createElement('b'), s = document.createElement('small'); if (activa) b.className = 'activa'; if (color === undefined) e.textContent = ico; else { e.className = 'color'; e.style.background = '#' + color.toString(16).padStart(6, '0'); } n.textContent = nombre; s.textContent = pie; b.append(e, n, s); b.onclick = f; return b; };
  function cosas() {
    const G = g(), L = G.look, D = (L.disfraz || 'nada') !== 'nada';
    if (de === 'mascota') {
      if (grupo === 'cual') return [tarjeta('🚫', 'Ninguna', G.mascota ? 'Hoy voy solo' : '✅ Así voy', !G.mascota, () => mascotaNueva(null)), ...ANIMALES.filter(a => (G.mascotas || []).includes(a.id)).map(a => tarjeta(a.ico, a.nombre, G.mascota === a.id ? '✅ Contigo' : 'Tuya', G.mascota === a.id, () => mascotaNueva(a.id)))];
      const r = Mimos.puesto(G.mascota); return Object.entries(ROPA_M).filter(([id, q]) => q[0] === grupo && (G.petCosas || []).includes(id)).map(([id, q]) => tarjeta(q[1], q[2], r[grupo] === id ? '✅ Puesto' : 'Tuyo', r[grupo] === id, () => mascotaPone(id, r[grupo] === id)));
    }
    if (grupo === 'pintas') return [0, 1, 2].flatMap(i => { const p = pintas()[i], n = ['Favorita 1', 'Favorita 2', 'Favorita 3'][i]; return p ? [tarjeta(['🌟', '💫', '✨'][i], n, 'Ponérmela', false, () => { ponerPinta(p); decir('⭐ ¡Lista en un segundo!'); }), tarjeta('💾', 'Cambiar la ' + (i + 1), 'Guardar la de hoy', false, () => guardarPinta(i))] : [tarjeta('➕', n, 'Guardar la de hoy', false, () => guardarPinta(i))]; });
    if (grupo === 'conjunto') return conjuntos().map(c => tarjeta(c[2], c[1], Moda.puesto(c, L) ? '✅ Puesto' : 'Tuyo', Moda.puesto(c, L), () => { L.disfraz = 'nada'; Object.assign(L, c[3]); vestido(`${c[2]} ¡${c[1]}!`); }));
    if (grupo === 'juguete') return [tarjeta('🚫', 'Manos libres', L.juguete ? 'Guardarlo' : '✅ Así voy', !L.juguete, () => { L.juguete = undefined; vestido('🚫 Manos libres'); }), ...JUGUETES.filter(q => (G.juguetes || []).includes(q[0])).map(q => tarjeta(q[1], q[2], L.juguete === q[0] ? '✅ Lo llevas' : 'Tuyo', L.juguete === q[0], () => { L.juguete = q[0]; vestido(`${q[1]} ${q[4]}`); }))];
    const hoy = D && !NO.includes(grupo) ? null : L[grupo] || ROPA[grupo].base;
    return ROPA[grupo].cosas.filter(q => mio(grupo, q)).map(q => tarjeta(q[3], q[1], hoy === q[0] ? '✅ Puesto' : 'Tuyo', hoy === q[0], () => { if (!NO.includes(grupo)) L.disfraz = 'nada'; L[grupo] = q[0]; vestido(q[0] === 'nada' ? '👌 Listo' : `¡${q[1]}!`); }, typeof q[3] === 'number' ? q[3] : undefined));
  }
  function pintar(arriba) {
    const G = grupos(), y = $('ve-lista').scrollTop; if (!G.some(q => q[0] === grupo)) grupo = G[0][0]; for (const k of ['yo', 'mascota']) { $('ve-' + k).classList.toggle('activa', de === k); $('ve-' + k).setAttribute('aria-pressed', de === k); }
    const x = $('ve-grupos').scrollLeft; $('ve-grupos').replaceChildren(...G.map(([k, i, n]) => { const b = document.createElement('button'); b.textContent = i; b.setAttribute('aria-label', n); if (k === grupo) b.className = 'activa'; b.onclick = () => { grupo = k; Sonido.aro(); pintar(true); decir(n); }; return b; })); $('ve-grupos').scrollLeft = x;
    const l = cosas(); $('ve-lista').replaceChildren(...l); $('ve-lista').scrollTop = arriba ? 0 : y;
    if (l.length < 2 && !['pintas', 'conjunto', 'cual'].includes(grupo)) { const p = document.createElement('p'); p.textContent = de === 'mascota' ? 'Aquí saldrá lo que compres para tu mascota. Tócala y entra a 🎀 Ropa' : 'Aquí saldrá lo que compres o ganes'; $('ve-lista').append(p); }
  }
  function vestido(t) { J.vestir(); J.guardar(); Sonido.puerta(); J.estallido(J.jugador.x, J.jugador.y + 1.6, J.jugador.z, J.FIESTA, 8, 3); decir(t); pintar(); }
  // Una pinta guardada puede tener algo que ya no exista: eso se queda como estaba
  function ponerPinta(p) { const L = g().look; for (const k of Object.keys(ROPA)) { const q = ROPA[k].cosas.find(x => x[0] === (p[k] || ROPA[k].base)); if (q && mio(k, q)) L[k] = q[0]; } L.juguete = (g().juguetes || []).includes(p.juguete) ? p.juguete : undefined; vestido('⭐'); }
  function guardarPinta(i) { const L = g().look, p = {}; for (const k of [...Object.keys(ROPA), 'juguete']) if (L[k] !== undefined) p[k] = L[k]; const l = pintas(); while (l.length < i) l.push(null); l[i] = p; J.guardar(); Sonido.estrella(); decir('💾 ¡Pinta guardada!'); pintar(); }
  function sentar() { if (!mascota) return; Object.assign(mascota, { x: J.jugador.x - 1.25, z: J.jugador.z + .35, y: J.jugador.y, a: dir }); mascota.queda = true; }
  function mascotaNueva(id) { g().mascota = id; J.guardar(); J.mascota(); sentar(); const a = ANIMALES.find(q => q.id === id); if (a) Sonido.animal(a.especie); decir(a ? `${a.ico} ¡${a.nombre} va contigo!` : 'Hoy vas solo'); pintar(); }
  function mascotaPone(id, quita) { const G = g(), r = { ...Mimos.puesto(G.mascota) }, q = ROPA_M[id]; if (quita) delete r[q[0]]; else r[q[0]] = id; G.petRopa = G.petRopa || {}; G.petRopa[G.mascota] = r; J.guardar(); J.mascota(); sentar(); Sonido.puerta(); if (mascota) Mimos.truco(mascota, 'vuelta'); decir(quita ? 'Guardado para después' : `${q[1]} ¡Qué elegancia!`); pintar(); }

  function abrir() { if (!Casas.aqui() || J.vehiculo) return; J.soltar(); const j = J.jugador; dir = 0; Object.assign(j, { x: Z.x, z: Z.z, y: Ciudad.suelo(Z.x, Z.z), a: 0, vy: 0 }); sentar(); de = 'yo'; grupo = 'pintas'; ver('hud', false); ver('vestier', true); decir('Todo esto es tuyo. ¿Qué te pones hoy?'); pintar(true); Sonido.puerta(); }
  function cerrar() { ver('vestier', false); ver('hud', true); if (mascota) mascota.queda = false; J.cam.giro = Math.PI; J.cam.salta = true; J.botones(); }
  // La cámara va donde estaría el espejo de cuerpo entero, corrida para que el panel no tape a nadie
  function camara(dt) {
    const c = J.camara, v = innerHeight > innerWidth, j = J.jugador, m = de === 'mascota' && mascota, D = m ? (v ? 4.6 : 3.5) : v ? 5.6 : 4.3, px = m ? mascota.x : j.x - (v ? .4 : .3), s = v ? 0 : 1.75 * Math.min(1, c.aspect / 2.1) * (m ? .9 : 1.1), y = j.y + (m ? .6 : 1.05);
    j.g.rotation.y = j.a = Math.sin(J.tiempo * .7) * .3; if (mascota && !mascota.truco) mascota.a = 0; c.position.set(px + s, y + .75, j.z + D); c.lookAt(px + s, y - (v ? D * (m ? .24 : .2) : 0), j.z); if (Math.abs(c.fov - 52) > .1) { c.fov = 52; c.updateProjectionMatrix(); }
  }

  // ---------- El cuarto (lo llama casas.js al construir la casa) ----------
  function construir({ H, A, C, muro, choca, caj, cil, brillo, ALTO }) {
    const { x0, x1, z0, z1 } = Z, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, l = z1 - z0, rosa = C.alfombra, oro = 0xffc21a, p = [], luz = [];
    H.malla([caj(w + .6, .1, l + .6, cx, 0, cz, 0xb0b7c6), caj(w, .12, l, cx, .01, cz, 0xf3e6d8), cil(1.9, 1.9, .05, Z.x, .08, Z.z + 1.4, rosa, null, 28), cil(1.55, 1.55, .055, Z.x, .08, Z.z + 1.4, 0xfffaf0, null, 28)]).castShadow = false;
    const D = { x0, x1, z0, z1, cx, cz }, pared = (q, eje, pos) => muro(q, eje, pos, D);
    pared([caj(w + .3, ALTO, .3, cx, ALTO / 2, z0, C.muro)], 'z', z0); choca(cx, z0, w, .3, 1.68); for (const x of [x0, x1]) { pared([caj(.3, ALTO, l + .3, x, ALTO / 2, cz, C.muro)], 'x', x); choca(x, cz, .3, l, 1.68); }
    pared([...[-1, 1].map(s => caj(1.5, ALTO, .3, cx + s * (w / 2 - .75), ALTO / 2, z1, C.muro)), caj(w, .7, .34, cx, ALTO - .35, z1, C.muro), ...[-1, 1].map(s => caj(.35, 2.6, .2, cx + s * 1.45, 1.35, z1 + .15, rosa))], 'z', z1); for (const s of [-1, 1]) choca(cx + s * (w / 2 - .75), z1, 1.5, .3, 1.68);
    // Espejo con bombillos, tarima redonda y perchero con la ropa que uno tiene
    p.push(cil(1.15, 1.25, .16, Z.x, .1, Z.z, oro, null, 28), cil(1.05, 1.05, .18, Z.x, .11, Z.z, 0xffffff, null, 28), caj(2.9, 3, .16, Z.x, 1.62, z0 + .26, oro)); luz.push(caj(2.55, 2.65, .04, Z.x, 1.62, z0 + .36, 0xcdeeff), caj(.35, 2.3, .02, Z.x - .75, 1.62, z0 + .39, 0xf2fbff)); for (let k = 0; k < 7; k++) for (const s of [-1, 1]) luz.push(bola(.09, Z.x + s * 1.38, .4 + k * .41, z0 + .42, 0xfff0b0));
    const tonos = ROPA.camisa.cosas.filter(q => mio('camisa', q)).map(q => { const c = Ropa.piezas.CAMISAS[q[0]]; return c ? c[0] : q[3]; }).filter(c => typeof c === 'number'), T = tonos.length ? tonos : [0xffc83d, 0x3a86ff, 0xee4266];
    p.push(cil(.05, .05, 4.4, x1 - .75, 2, cz - .4, 0x8d99b5, [X90, 0, 0], 8), ...[-2.6, 1.8].map(z => cil(.05, .07, 2, x1 - .75, 1, cz + z, 0x8d99b5, null, 8))); for (let k = 0; k < 9; k++) { const z = cz - 2.3 + k * .46; p.push(caja(.72, .8, .16, x1 - .75, 1.42, z, T[k % T.length], null, .05), caja(1.02, .22, .14, x1 - .75, 1.7, z, T[k % T.length], null, .05)); } choca(x1 - .75, cz - .4, .9, 4.4, 1.6);
    // Zapatos y sombreros
    p.push(caj(.6, .12, 2.8, x0 + .5, .5, z0 + 2.4, 0xc98850), caj(.6, .12, 2.8, x0 + .5, 1.2, z0 + 2.4, 0xc98850), caj(.6, .12, 2.8, x0 + .5, 1.9, z0 + 2.4, 0xc98850), ...[-1.4, 1.4].map(d => caj(.6, 2, .1, x0 + .5, 1, z0 + 2.4 + d, 0xa8683a))); for (let k = 0; k < 8; k++) p.push(caja(.42, .2, .2, x0 + .52, (k < 4 ? .66 : 1.36), z0 + 1.35 + (k % 4) * .7, [0xee4266, 0xffffff, 0x3a86ff, 0x2b2e3a, 0x2fbf71, 0xffd23f, 0xff70a6, 0x9b5de5][k], null, .07)); for (let k = 0; k < 3; k++) { const z = z0 + 1.5 + k * .9, c = [0xee4266, 0xf0c274, 0x7a3fd0][k]; p.push(cil(.34, .34, .05, x0 + .52, 1.99, z, c, null, 18), k === 2 ? { g: new THREE.ConeGeometry(.22, .62, 14), p: [x0 + .52, 2.3, z], c } : cil(.19, .23, .26, x0 + .52, 2.13, z, c, null, 16)); } choca(x0 + .5, z0 + 2.4, .7, 2.9, 1.6);
    // El rincón de la mascota: cama, plato, huella y moños
    const mx = x0 + 1.05, mz = z1 - 1.5; p.push(cil(.85, .95, .3, mx, .2, mz, rosa, null, 22), cil(.65, .65, .32, mx, .22, mz, 0xfffaf0, null, 22), cil(.24, .3, .16, mx + 1.35, .14, mz + .5, 0x3a86ff, null, 16), cil(.2, .2, .17, mx + 1.35, .15, mz + .5, 0x8a5230, null, 16), bola(.2, x0 + .24, 1.7, mz, 0x7a4a2a), ...[-.26, 0, .26].map(d => bola(.09, x0 + .24, 1.98 - Math.abs(d) * .3, mz + d, 0x7a4a2a))); choca(mx, mz, 1.5, 1.5, .4);
    H.malla(p); brillo(H.malla(luz)); const t = [C.plano ? caj(w + .9, .4, l + .9, cx, ALTO + .2, cz, C.techo) : { ...perfil([[-l / 2 - .5, 0], [l / 2 + .5, 0], [0, 1.9]], w + .8, C.techo, .06), p: [cx, ALTO, cz] }];
    D.techo = [H.malla(t)]; D.rotulo = H.rotulo('👗 VESTIER', '#c2387e', cx, ALTO - .32, z1 + .35, 0, 3.6); H.malla([caj(3.2, .06, 6, cx, .021, z1 + 3, 0xe9dcc3)]).castShadow = false;
    A.local({ tipo: 'reto', pie: true, nombre: 'Vestier', ico: '👗', boton: 'CAMBIARME', x: Z.x, z: Z.z + .8, r: 3.2, marca: 'sitio', usar: abrir }); return D;
  }
  return { construir, abrir, cerrar, abierto, camara, grupos, cosas, Z, get de() { return de; }, preparar(j) { J = j; $('ve-cerrar').onclick = cerrar; for (const k of ['yo', 'mascota']) $('ve-' + k).onclick = () => { de = k; grupo = k === 'yo' ? 'pintas' : 'cual'; Sonido.aro(); decir(k === 'yo' ? '¿Qué te pones hoy?' : g().mascota ? '¿Cómo la vestimos?' : 'Escoge quién te acompaña'); pintar(true); }; Paneles.alCerrar('vestier', cerrar); } };
})();
