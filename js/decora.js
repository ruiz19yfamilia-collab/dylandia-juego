'use strict';
// Decorar la casa con el dedo: se ve desde arriba, se arrastran los muebles, se giran, se guardan y se compran más. Los muebles están en muebles.js.
// Se guarda en guardado.casas[id].m = [[mueble, x, z, giro]…] (medido desde el centro de la casa) y .k = { muro, piso, tela }.
// Lo que se quita no se pierde: queda en guardado.bodega = { mueble: cuántos } y sirve en cualquier casa. Las pinturas compradas van en guardado.pinturas.
const Decora = (() => {
  const $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v), X90 = Math.PI / 2, BORDE = 44, PASO_M = .25, lim9 = (v, a, b) => Math.max(a, Math.min(b, v)), GRUPOS_D = [...Object.entries(AMBIENTES).map(([k, q]) => [k, ...q]), ['pintura', '🎨', 'Colores'], ['bodega', '📦', 'Guardados']];
  let J, D = null, grupo = 'sala', duda = null, tDice = 0; const rayo = new THREE.Raycaster(), dedos = new Map(), V = new THREE.Vector3(), PISO = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const bodega = () => { const g = J.guardado; if (!g.bodega || typeof g.bodega !== 'object' || Array.isArray(g.bodega)) g.bodega = {}; return g.bodega; }, pinturas = () => { const g = J.guardado; if (!Array.isArray(g.pinturas)) g.pinturas = []; return g.pinturas; };
  const miles = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.'), dice = t => { $('dc-dice').textContent = t; $('dc-dice').classList.add('ve'); clearTimeout(tDice); tDice = setTimeout(() => $('dc-dice').classList.remove('ve'), 2600 + t.length * 30); };

  // ---------- Medidas: dónde cabe cada cosa ----------
  const cajas = {}; // lo que ocupa cada mueble visto desde arriba, sin girar
  function medida(p) { const id = p.q[0]; if (cajas[id]) return cajas[id]; const a = p.g.rotation.y, o = p.g.position.clone(); p.g.rotation.y = 0; p.g.position.set(0, 0, 0); p.g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(p.g); p.g.rotation.y = a; p.g.position.copy(o); return cajas[id] = { x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z }; }
  function zona(p, x = p.q[1], z = p.q[2], giro = p.q[3]) { let { x0, x1, z0, z1 } = medida(p); for (let i = 0; i < giro; i++) [x0, x1, z0, z1] = [z0, z1, -x1, -x0]; const X = D.t.dentro.cx + x, Z = D.t.dentro.cz + z; return { x0: X + x0, x1: X + x1, z0: Z + z0, z1: Z + z1 }; }
  const pisa = (a, b, m = 0) => a.x0 < b.x1 - m && a.x1 > b.x0 + m && a.z0 < b.z1 - m && a.z1 > b.z0 + m, plano = p => !!MUEBLERIA[p.q[0]][5];
  // ¿Cabe ahí? Devuelve '' o por qué no
  function problema(p, x, z, giro) {
    const r = zona(p, x, z, giro), A = D.t.dentro, donde = MUEBLERIA[p.q[0]][4], enCasa = r.x0 > A.x0 - .3 && r.x1 < A.x1 + .3 && r.z0 > A.z0 - .3 && r.z1 < A.z1 + .3, toca = pisa(r, { x0: A.x0 - .6, x1: A.x1 + .6, z0: A.z0 - .6, z1: A.z1 + .6 });
    if (toca && !enCasa) return 'Choca con la pared'; if (enCasa && donde === 'f') return 'Eso va en el jardín'; if (!enCasa && donde === 'd') return 'Eso va adentro de la casa';
    if (enCasa && !plano(p) && pisa(r, { x0: A.cx - 1.5, x1: A.cx + 1.5, z0: A.z1 - 1.8, z1: A.z1 })) return 'Tapa la puerta';
    if (!enCasa) { if (r.x0 < -BORDE || r.x1 > BORDE || r.z0 < -BORDE || r.z1 > BORDE) return 'Muy lejos'; for (const q of D.tapado) if (pisa(r, q)) return 'Ahí no cabe'; }
    if (!plano(p)) for (const o of D.l) if (o !== p && !plano(o) && pisa(r, zona(o), .06)) return 'Ya hay algo ahí'; return '';
  }
  // Lo que no se puede tapar afuera: el parqueadero, la piscina, los árboles, las torres y la entrada
  function tapados() {
    const l = [D.t.par, { x0: -3, x1: 3, z0: 32, z1: 46 }, { x0: -6.5, x1: 6.5, z0: 36.5, z1: 39.5 }, { x0: D.t.dentro.cx - 1.6, x1: D.t.dentro.cx + 1.6, z0: 6, z1: 9.5 }]; if (D.t.base.fuera.includes('piscina')) l.push({ x0: -34, x1: -16, z0: 14.5, z1: 31 });
    for (const a of Ciudad.arboles) l.push({ x0: a.x - a.r, x1: a.x + a.r, z0: a.z - a.r, z1: a.z + a.r }); for (const e of Ciudad.edificios) if (!e.mueble && !e.expo) l.push(e); return l;
  }

  // ---------- Los muebles en la escena ----------
  function poner(q) { const f = Casas.figura(D.t.C, q[0]), p = { q, g: f.g }; p.g.userData.dc = p; acomodar(p); D.l.push(p); return p; }
  function acomodar(p) { p.g.position.set(D.t.dentro.cx + p.q[1], 0, D.t.dentro.cz + p.q[2]); p.g.rotation.y = p.q[3] * X90; }
  function borrar(p) { D.l.splice(D.l.indexOf(p), 1); liberar(p.g); }
  function marca(p, mal) {
    if (!D.marca) { D.marca = new THREE.Mesh(new THREE.BoxGeometry(1, .06, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: .55, depthWrite: false })); D.t.H.g.add(D.marca); }
    D.marca.visible = !!p; if (!p) return; const r = zona(p); D.marca.position.set((r.x0 + r.x1) / 2, .16, (r.z0 + r.z1) / 2); D.marca.scale.set(r.x1 - r.x0 + .3, 1, r.z1 - r.z0 + .3); D.marca.material.color.set(mal ? 0xff3b4a : 0x3ddc84);
  }
  function elegir(p) { D.sel = p; marca(p); ver('dc-elige', !!p); if (p) $('dc-elige').setAttribute('aria-label', MUEBLERIA[p.q[0]][0]); }
  function guardar() { D.t.casa.m = D.l.map(p => p.q.slice()); D.cambio = true; J.guardar(); }
  // Busca un sitio libre cerca de lo que se está mirando
  function hueco(p) {
    const A = D.t.dentro, donde = MUEBLERIA[p.q[0]][4]; let cx = D.x - A.cx, cz = D.z - A.cz; const fuera = D.x < A.x0 || D.x > A.x1 || D.z < A.z0 || D.z > A.z1;
    if (donde === 'f' && !fuera) { cx = -A.cx; cz = 25 - A.cz; } else if (donde === 'd' && fuera) cx = cz = 0;
    for (let k = 0; k < 900; k++) { const R = Math.sqrt(k) * .75, a = k * 2.4, x = Math.round((cx + Math.sin(a) * R) / PASO_M) * PASO_M, z = Math.round((cz + Math.cos(a) * R) / PASO_M) * PASO_M; if (!problema(p, x, z, p.q[3])) return [x, z]; } return null;
  }
  function traer(id) {
    if (D.l.length >= Casas.MAX_M) { Sonido.no(); dice(`Caben ${Casas.MAX_M} cosas. Guarda alguna primero`); return false; }
    const p = poner([id, 0, 0, 0]), h = hueco(p); if (!h) { borrar(p); Sonido.no(); dice('No cabe. ¡Mueve o guarda algo primero!'); return false; }
    p.q[1] = h[0]; p.q[2] = h[1]; acomodar(p); elegir(p); D.irX = p.g.position.x; D.irZ = p.g.position.z; guardar(); Sonido.aro(); dice('Arrástralo a donde quieras'); return true;
  }

  // ---------- Botones ----------
  function girar() { const p = D && D.sel; if (!p) return; for (let k = 1; k < 4; k++) { const g = (p.q[3] + k) % 4; if (!problema(p, p.q[1], p.q[2], g)) { p.q[3] = g; acomodar(p); marca(p); guardar(); return Sonido.aro(); } } Sonido.no(); dice('Aquí no hay espacio para girarlo'); }
  function quitar() { const p = D && D.sel; if (!p) return; const id = p.q[0], b = bodega(); b[id] = (b[id] || 0) + 1; elegir(null); borrar(p); guardar(); Sonido.puerta(); dice(`📦 ${MUEBLERIA[id][0]}: lo tienes en Guardados`); pintarLista(); }
  function comprar(id) {
    const [nombre, ico, precio] = MUEBLERIA[id], b = bodega(), g = J.guardado; if (b[id] > 0) { if (traer(id)) { if (!--b[id]) delete b[id]; J.guardar(); pintarLista(); } return; }
    if (g.monedas < precio) { Sonido.no(); return dice(`${ico} Te faltan ${miles(precio - g.monedas)} 🪙`); } if (!duda || duda.id !== id || duda.t < Date.now()) { duda = { id, t: Date.now() + 5000 }; Sonido.aro(); dice(`¿${nombre} por ${miles(precio)} 🪙? Toca otra vez`); return pintarLista(); }
    duda = null; if (!traer(id)) return pintarLista(); J.ganar(-precio); J.guardar(); Sonido.compra(); pintarLista();
  }
  function pintar_(k, i) {
    const c = D.t.casa.k = D.t.casa.k && typeof D.t.casa.k === 'object' ? D.t.casa.k : {}, clave = k + ':' + i, tengo = !i || pinturas().includes(clave), g = J.guardado, nombre = `${PINTURAS[k][0]}: ${PINTURAS[k][2][i][0]}`; if ((c[k] || 0) === i) return;
    if (!tengo) { if (g.monedas < PRECIO_PINTURA) { Sonido.no(); return dice(`🎨 Te faltan ${PRECIO_PINTURA - g.monedas} 🪙`); } if (!duda || duda.id !== clave || duda.t < Date.now()) { duda = { id: clave, t: Date.now() + 5000 }; Sonido.aro(); dice(`¿${nombre} por ${PRECIO_PINTURA} 🪙? Toca otra vez`); return pintarLista(); } duda = null; pinturas().push(clave); J.ganar(-PRECIO_PINTURA); Sonido.compra(); }
    c[k] = i; if (!i) delete c[k]; Sonido.aro(); D.cambio = true; J.guardar(); rearmar(); dice(`🎨 ${nombre}`);
  }
  // Vuelve a construir la casa con los colores nuevos y sigue decorando en el mismo punto
  function rearmar() { const { x, z, h } = D; soltar_(); Casas.rehacer(); empezar(); Object.assign(D, { x, z, h, cambio: true }); D.irX = x; D.irZ = z; pintarLista(); }

  // ---------- La lista de abajo ----------
  const carta = (ico, nombre, pie, clase, f) => { const b = document.createElement('button'), e = document.createElement('em'), n = document.createElement('b'), s = document.createElement('small'); b.className = 'dc-c ' + clase; if (typeof ico === 'string') e.textContent = ico; else if (ico === null) e.textContent = '🏠'; else { e.className = 'tinta'; e.style.background = css(ico); } n.textContent = nombre; s.textContent = pie; b.append(e, n, s); b.onclick = f; return b; };
  function pintarLista() {
    if (!D) return; const g = J.guardado, b = bodega(), y = $('dc-lista').scrollLeft; $('dc-monedas').textContent = miles(g.monedas); const total = Object.values(b).reduce((s, v) => s + v, 0);
    $('dc-grupos').replaceChildren(...GRUPOS_D.map(([k, ico, n]) => { const q = document.createElement('button'); q.className = 'ficha boton' + (k === grupo ? ' activa' : ''); q.textContent = `${ico} ${n}${k === 'bodega' && total ? ` ${total}` : ''}`; q.onclick = () => { grupo = k; duda = null; Sonido.aro(); $('dc-lista').scrollLeft = 0; pintarLista(); }; return q; }));
    const mueble = id => { const [n, ico, p] = MUEBLERIA[id], hay = b[id] || 0, pide = duda && duda.id === id && duda.t > Date.now(); return carta(ico, n, hay ? `📦 Tienes ${hay}` : pide ? '¿Comprar?' : `${miles(p)} 🪙`, hay ? 'hay' : pide ? 'pide' : p > g.monedas ? 'falta' : '', () => comprar(id)); };
    let l; if (grupo === 'pintura') { const c = D.t.casa.k || {}; l = Object.entries(PINTURAS).flatMap(([k, [n, ico, q]]) => { const t = document.createElement('span'); t.className = 'dc-t'; t.textContent = `${ico} ${n}`; return [t, ...q.map(([m, color], i) => { const puesto = (c[k] || 0) === i, pide = duda && duda.id === k + ':' + i && duda.t > Date.now(); return carta(color === undefined ? null : color, m, puesto ? '✅' : !i || pinturas().includes(k + ':' + i) ? 'Tuyo' : pide ? '¿Comprar?' : PRECIO_PINTURA + ' 🪙', puesto ? 'hay' : pide ? 'pide' : '', () => pintar_(k, i)); })]; }); }
    else if (grupo === 'bodega') { l = Object.keys(b).filter(id => MUEBLERIA[id] && b[id] > 0).map(mueble); if (!l.length) { const t = document.createElement('span'); t.className = 'dc-t'; t.textContent = 'Aquí queda lo que guardes. ¡Nada se pierde!'; l = [t]; } }
    else l = Object.keys(MUEBLERIA).filter(id => MUEBLERIA[id][3] === grupo && (MUEBLERIA[id][2] !== PREMIO || b[id] > 0)).map(mueble);
    $('dc-lista').replaceChildren(...l); $('dc-lista').scrollLeft = y;
  }

  // ---------- El dedo ----------
  function apunta(e) { const r = $('dc-lienzo').getBoundingClientRect(); rayo.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, camara); }
  const enPiso = () => rayo.ray.intersectPlane(PISO, V) ? [V.x, V.z] : null;
  function tocado(x, z) { const h = rayo.intersectObjects(D.l.map(p => p.g), true).map(q => { let o = q.object; while (o && !o.userData.dc) o = o.parent; return o && o.userData.dc; }).filter(Boolean); return h.find(p => !plano(p)) || D.l.filter(p => { const r = zona(p), m = .25; return x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m; }).sort((a, b) => plano(a) - plano(b))[0] || h[0] || null; }
  function baja(e) {
    if (!D) return; e.preventDefault(); try { $('dc-lienzo').setPointerCapture(e.pointerId); } catch (x) { /* ya se levantó */ } dedos.set(e.pointerId, [e.clientX, e.clientY]); D.irX = undefined;
    if (dedos.size === 2) { soltarMueble(); D.mano = null; const [a, b] = [...dedos.values()]; D.pellizco = [Math.hypot(a[0] - b[0], a[1] - b[1]), D.h]; return; } if (dedos.size > 2) return;
    apunta(e); const q = enPiso(); if (!q) return; const p = tocado(q[0], q[1]); if (p) { elegir(p); D.lleva = { p, dx: p.q[1] - q[0], dz: p.q[2] - q[1], x: p.q[1], z: p.q[2], sx: e.clientX, sy: e.clientY, mal: '', movio: false }; } else { D.mano = { x: q[0], z: q[1], sx: e.clientX, sy: e.clientY, movio: false }; }
  }
  function mueve(e) {
    if (!D || !dedos.has(e.pointerId)) return; dedos.set(e.pointerId, [e.clientX, e.clientY]); if (D.pellizco && dedos.size > 1) { const [a, b] = [...dedos.values()]; D.h = lim9(D.pellizco[1] * D.pellizco[0] / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), 9, 70); return; }
    const L = D.lleva, M = D.mano, o = L || M; if (!o) return; if (!o.movio && Math.hypot(e.clientX - o.sx, e.clientY - o.sy) < 7) return; o.movio = true; apunta(e); const q = enPiso(); if (!q) return;
    if (L) { const x = Math.round((q[0] + L.dx) / PASO_M) * PASO_M, z = Math.round((q[1] + L.dz) / PASO_M) * PASO_M; L.p.q[1] = x; L.p.q[2] = z; L.mal = problema(L.p, x, z, L.p.q[3]); acomodar(L.p); L.p.g.position.y = .35; marca(L.p, L.mal); }
    else { D.x = lim9(D.x + M.x - q[0], -BORDE, BORDE); D.z = lim9(D.z + M.z - q[1], -BORDE, BORDE); mirar(); }
  }
  function soltarMueble() { const L = D && D.lleva; if (!L) return; D.lleva = null; if (L.mal) { L.p.q[1] = L.x; L.p.q[2] = L.z; Sonido.no(); dice(`${L.mal}. ¡Prueba en otro lugar!`); } acomodar(L.p); marca(L.p); if (L.movio && !L.mal) { guardar(); Sonido.aro(); } }
  function sube(e) { dedos.delete(e.pointerId); if (!D) return; if (dedos.size < 2) D.pellizco = null; if (D.lleva) soltarMueble(); else if (D.mano && !D.mano.movio) elegir(null); D.mano = null; }

  // ---------- La cámara, desde arriba ----------
  const mirar = () => { camara.position.set(D.x, D.h, D.z + D.h * .55); camara.up.set(0, 1, 0); camara.lookAt(D.x, 0, D.z + (camara.aspect < 1 ? .13 : .16) * D.h); camara.updateMatrixWorld(); };
  function pintarVista(dt) { if (!D) return; if (D.irX !== undefined) { const k = 1 - Math.exp(-6 * dt); D.x += (D.irX - D.x) * k; D.z += (D.irZ - D.z) * k; if (Math.abs(D.irX - D.x) + Math.abs(D.irZ - D.z) < .05) D.irX = undefined; } if (camara.fov !== 50) { camara.fov = 50; camara.updateProjectionMatrix(); } mirar(); seguirSol(D.x, D.z); }
  function encuadra() { const A = D.t.dentro, w = A.x1 - A.x0 + 2, l = A.z1 - A.z0 + 2, a = camara.aspect, t = 2 * Math.tan(25 * Math.PI / 180); D.x = A.cx; D.z = A.cz; D.h = lim9(Math.max(w / (t * a) * .92, l / t * (a < 1 ? 1.2 : 1.55)), 9, 70); }

  // ---------- Entrar y salir ----------
  function empezar() {
    const t = Casas.taller(); if (!t) return false; D = { t, l: [], sel: null, x: 0, z: 0, h: 20, tapado: [] }; for (const g of t.H.g.children.filter(o => o.userData.mueble)) liberar(g); Casas.destapar(true); D.tapado = tapados(); t.puestos.forEach(q => MUEBLERIA[q[0]] && poner(q.slice())); encuadra(); return true;
  }
  function soltar_() { if (!D) return; for (const p of [...D.l]) liberar(p.g); if (D.marca) { liberar(D.marca); } D = null; dedos.clear(); }
  function abrir() { if (D) return; if (!empezar()) { Sonido.no(); return J.aviso('🛋️ Para decorar entra a tu casa: ☰ Menú → 🏠 Casas'); } J.soltar(); $('hud').classList.add('oculto'); duda = null; ver('decora', true); elegir(null); pintarLista(); Sonido.puerta(); dice('Arrastra los muebles con el dedo'); }
  function cerrar() { if (!D) return; const c = D.cambio; soltar_(); ver('decora', false); $('hud').classList.remove('oculto'); if (Casas.taller()) { Casas.rehacer(); if (c) { Casas.avisar(); J.aviso('🏠 ¡Qué linda quedó tu casa!'); Sonido.fanfarria(); } } J.guardar(); J.botones(); }
  return {
    abrir, cerrar, camara: pintarVista, problema: (...a) => problema(...a), juego: () => J, get activo() { return !!D; }, get estado() { return D; },
    preparar(j) {
      J = j; const l = $('dc-lienzo'); l.addEventListener('pointerdown', baja); l.addEventListener('pointermove', mueve); for (const n of ['pointerup', 'pointercancel']) l.addEventListener(n, sube); l.addEventListener('wheel', e => { e.preventDefault(); if (D) D.h = lim9(D.h * (e.deltaY > 0 ? 1.1 : .9), 9, 70); }, { passive: false });
      $('dc-listo').onclick = cerrar; $('dc-gira').onclick = girar; $('dc-guarda').onclick = quitar; $('dc-mas').onclick = () => { if (D) D.h = Math.max(9, D.h * .8); }; $('dc-menos').onclick = () => { if (D) D.h = Math.min(70, D.h * 1.25); };
      $('dc-lugar').onclick = () => { if (!D) return; Sonido.aro(); const A = D.t.dentro, f = D.z > A.z1; D.irX = f ? A.cx : -4; D.irZ = f ? A.cz : 24; }; Paneles.alCerrar('decora', cerrar);
    }
  };
})();
