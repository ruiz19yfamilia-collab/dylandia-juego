'use strict';
// 🥊 El combate en la pantalla: el panel del ring, los botones, el marcador, los golpes de mentira y la entrega de cintas. El árbitro es combate.js y el lugar es el ring de estadio.js.
// Solo se entra desde el ring de la Isla Dojo. Es deporte: casco, guantes y saludo; nadie sale lastimado.
const Duelo = (() => {
  const C = Combate, E3 = Estadio, ID = C.ID, { esf, cil } = E3.piezas, X90 = Math.PI / 2, lim5 = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ROJO = 0xe5263f, AZUL = 0x2468e0, AN = ['👏', '📣', '🎉', '💪'];
  let J, E = null, YO = 1, sala = 0, solo = null, visto = 0, reloj = 0, clave = '', vi = 0, fin3 = null, cobro = null, luces = [], M = null, gt = 0, hablo = 0, dir = 0, pide = 0, seg = -1, arbi = null, tiembla = 0, nivelR = 0;
  const cosa = (t, c = '', txt = '', f = null) => { const q = document.createElement(t); q.className = c; q.textContent = txt; if (f) q.onclick = f; return q; };
  const datos = () => { const g = J.guardado; g.cinta = lim5(Math.floor(+g.cinta) || 0, 0, C.CINTAS.length - 1); return g; }, nombre = id => id < 0 ? C.RIVALES[-1 - id].nombre : id === YO ? 'Tú' : Red.nombre(id);
  const tocar = (k, v) => { if (solo) C.tocar(solo, YO, k, v); else Red.enviar({ t: 'mesa', k, v }); }, juego = () => E && E.q.includes(YO), espejo = () => E && E.q[1] === YO ? -1 : 1; // cada quien se ve siempre a la izquierda
  const grito = (t, c = '') => { const g = $('ol-grito'); g.textContent = t; g.className = c; void g.offsetWidth; g.classList.add('sale'); gt = 1.3; }, narra = k => { $('ol-vivo').textContent = '🔴 EN VIVO  🎙️ ' + DICE[k][Math.floor(Math.random() * DICE[k].length)]; hablo = 5; };
  const DICE = {
    saludo: ['Primero el saludo. ¡Eso es respeto!', 'Se saludan como grandes campeones'], toque: ['¡Buen toque! Los jurados lo anotan', '¡Qué rapidez!', '¡Punto! El público aplaude'], fuerte: ['¡Tremenda patada! Y ya se levanta', '¡Se sentó, sonrió y arriba otra vez!'], tapa: ['¡Qué buena guardia!', 'Con la guardia arriba no hay punto'],
    kiai: ['¡Ahí va el súper KIAI!'], oro: ['¡Empate! El próximo toque gana'], entre: ['El que respira, piensa mejor', 'Los jurados miran cada toque', 'Saludos a las familias que nos ven', 'Casco, guantes y mucho respeto', 'Descansar también es parte del juego'], ronda: ['¡Qué ronda! A tomar agua'], gana: ['¡Se dan la mano! Así se hace']
  };

  // ---------- El panel del ring ----------
  function abrir() {
    J.soltar(); limpiaTodo(); const g = datos(), n = g.cinta, tope = n >= C.RIVALES.length, r = C.RIVALES[Math.min(n, C.RIVALES.length - 1)]; $('ri-texto').textContent = `Tienes la cinta ${C.CINTAS[n][0].toLowerCase()} 🥋${tope ? ' ¡Eres maestro del Dojo!' : ''}`;
    $('ri-cintas').replaceChildren(...C.CINTAS.map(([t, c], k) => { const s = cosa('span', 'cintita' + (k <= n ? ' ya' : '') + (k === n ? ' hoy' : '')); s.style.setProperty('--c', '#' + c.toString(16).padStart(6, '0')); s.append(cosa('i'), cosa('small', '', t)); return s; }));
    const carta = (ico, t, x, ...b) => { const d = cosa('div', 'plan'), f = cosa('div', 'fila'); f.append(...b); d.append(cosa('em', '', ico), cosa('b', '', t), cosa('small', '', x), f); return d; };
    $('ri-lista').replaceChildren(
      carta('🥊', '1 contra 1', tope ? 'Defiende tu cinta contra el maestro Bambú' : `Gánale a ${r.nombre} y ganas la cinta ${C.CINTAS[n + 1][0].toLowerCase()}`, cosa('button', 'grande', `▶ Contra ${r.nombre}`, () => jugarSolo(Math.min(n, C.RIVALES.length - 1))), ...(n ? [cosa('button', 'grande claro', '😊 Practicar', () => jugarSolo(Math.floor(Math.random() * Math.min(n, C.RIVALES.length))))] : [])),
      carta('👥', 'Con amigos', 'Uno contra uno. Si son más, el que gana se queda', cosa('button', 'grande', '👥 Invitar', () => { if (!Red.hayAmigos()) { Sonido.no(); $('ri-texto').textContent = '👥 No hay amigos conectados. ¡Practica con un rival!'; return; } ver('ring', false); Familia.salir(); Red.crear(Reglas.ficha(ID)); })),
      carta('🥋', 'Gran Exhibición', 'Katas, tablas, patadas y equilibrio', cosa('button', 'grande claro', '▶ Entrar', () => { ver('ring', false); Olimpo.abrir('d_marcial'); })));
    ver('ring', true); $('ri-lista').scrollTop = 0;
  }
  const limpiaTodo = () => { Paneles.cerrar('olimpo'); ver('invitacion', false); };
  function jugarSolo(n) { Familia.salir(); cerrar(); Red.salirSala(); YO = 1; J.soltar(); limpiaTodo(); nivelR = n; solo = C.crear(ID, [YO], Date.now(), Math.random, 0, n); Sonido.fanfarria(); recibir({ ...C.ver(solo, YO, Date.now()), sala: 0 }); }

  // ---------- Entrar, recibir y salir ----------
  const mia = () => C.empaca(C.HABIL.map(k => Atleta.nivel(k) - 1));
  function look(id) { let l = {}; if (id === YO) l = J.guardado.look; else if (id < 0) l = C.RIVALES[-1 - id].look; else { const o = Red.otros.get(id); try { l = JSON.parse(o.kl)[0]; } catch (_) { /* aún no llegan sus datos */ } } return { ...l, cabeza: 'nada', disfraz: 'nada' }; } // el casco va en la cabeza
  function recibir(m) {
    if (m.sala) { YO = Red.yo(); solo = null; } visto = 0; sala = m.sala || 0; const nuevo = !E || E.ini !== m.ini; E = m;
    if (nuevo) { clave = ''; vi = 0; cobro = fin3 = null; limpiaTodo(); ver('hud', false); ver('olimpo', true); $('olimpo').classList.add('vivo', 'duelo'); E3.armar(ID, E.l.map(([id]) => ({ id, yo: id === YO, nombre: nombre(id), look: look(id), mascota: 'canelo' }))); E3.anima(1.5); Sonido.publico(.8); tocar(5, mia()); vi = E.ev.length ? E.ev[E.ev.length - 1][0] : 0; }
    const hay = new Set(E.l.map(q => q[0])); for (const q of E3.lista) q.g.visible = hay.has(q.id); // quien se fue ya no está
    for (const [n, que, id, v] of E.ev) if (n > vi) { vi = n; suceso(que, id, v); } const k = E.f + E.i + '-' + E.n; if (k !== clave) { clave = k; etapa(); } marcador();
  }
  function cerrar() { solo = null; if (!E) return; E = null; fin3 = null; M = null; dir = 0; for (const i of ['ol-zona', 'ol-botones', 'ol-carta']) $(i).replaceChildren(); $('ol-botones').className = $('ol-zona').className = ''; $('ol-dato').textContent = ''; ver('ol-carta', false); $('olimpo').dataset.z = $('olimpo').dataset.f = ''; $('olimpo').classList.remove('vivo', 'duelo'); E3.cerrar(); ver('olimpo', false); ver('hud', true); J.botones(); J.cam.salta = true; }
  function salir(avisa) { if (!E) return; if (!solo && E.f !== 'fin') Red.enviar({ t: 'salgo', sala }); cerrar(); if (avisa) J.aviso('👋 ¡Vuelve cuando quieras!'); }
  function final() { if (!E) return; E.f = 'fin'; if (cobro) botonesFin(); else cerrar(); }

  // ---------- Los muñecos: casco, guantes, botines, peto y cinta ----------
  function viste(q, col, cinta) {
    if (q.traje) q.traje.forEach(m => { m.geometry.dispose(); m.parent.remove(m); }); const u = q.per.userData, l = q.traje = [], pon = (p, d) => { const m = new THREE.Mesh(juntar(p), matMate); d.add(m); l.push(m); }, B = 0xffffff;
    pon([{ g: new THREE.SphereGeometry(.44, 20, 10, 0, 6.2832, 0, 1.42).scale(1, .9, 1), p: [0, 1.82, -.03], c: col }, ...[1, -1].map(s => caja(.13, .5, .5, s * .36, 1.68, -.05, col, null, .06)), caja(.66, .5, .16, 0, 1.7, -.34, col, null, .07), caja(.5, .09, .14, 0, 2.0, .34, B, null, .04), caja(.44, .1, .14, 0, 1.44, .23, col, null, .05), // casco
      caja(.64, .5, .46, 0, 1.17, 0, col, null, .1), { g: new THREE.CylinderGeometry(.13, .13, .04, 20), p: [0, 1.2, .23], c: B, r: [X90, 0, 0] }, // peto
      caja(.6, .1, .42, 0, .9, 0, cinta, null, .03), ...[1, -1].map(s => caja(.08, .3, .05, s * .08, .74, .22, cinta, [0, 0, s * .28], .015))], q.per); // cinta
    for (const k of ['bi', 'bd']) pon([esf(.2, .2, .22, 0, -.6, .02, col), esf(.09, .1, .1, k === 'bi' ? -.13 : .13, -.55, .1, col), cil(.13, .13, .12, 0, -.42, 0, B)], u[k]); for (const k of ['pi', 'pd']) pon([caja(.32, .22, .48, 0, -.69, .05, col, null, .1), cil(.16, .16, .1, 0, -.52, 0, B)], u[k]);
  }
  const G5 = C.GOLPES, suaveP = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), FIJO = [0, 0, 0];
  // Cómo se pone el cuerpo según lo que hace. e = [x, estado, segundos, guardia, aire, súper, puntos]
  function posa(q, dt) {
    q.pose = u => { const e = q.e, st = e[1], t = q.t, p = q.per, fr = E.f; let y = 0; p.position.y = 0;
      if (fr === 'saludo' || fr === 'aviso' || fr === 'gana') { const b = fr === 'saludo' ? Math.sin(lim5(q.ts / 1.5) * Math.PI) : fr === 'gana' ? Math.sin(lim5(q.ts / 1.4) * Math.PI) : 0; p.rotation.x = b * .55; u.bi.rotation.x = u.bd.rotation.x = fr === 'aviso' ? -.35 : -b * .55; if (fr === 'gana' && q.ts > 1.6 && q.id === E.w) { u.bi.rotation.x = u.bd.rotation.x = -2.9 + Math.sin(q.ts * 9) * .2; p.position.y = Math.abs(Math.sin(q.ts * 6)) * .22; } q.y = 0; return; }
      if (fr === 'ronda') { u.bi.rotation.x = u.bd.rotation.x = q.id === E.gr ? -2.8 : -.3; q.y = 0; return; }
      const bote = Math.sin(q.ts * 9 + q.i * 2) * .03; p.position.y = .02 + bote; u.bi.rotation.x = -1.35 + bote * 2; u.bd.rotation.x = -1.6 - bote * 2; u.bi.rotation.z = -.22; u.bd.rotation.z = .22; u.pi.rotation.x += .22; u.pd.rotation.x -= .22; p.rotation.x = .08;
      if (e[3]) { u.bi.rotation.x = u.bd.rotation.x = -2.15; u.bi.rotation.z = -.42; u.bd.rotation.z = .42; p.rotation.x = .2; p.position.y -= .04; }
      if (st === 1) { const k = t < G5[0].prep ? suaveP(t / G5[0].prep) : 1 - suaveP((t - G5[0].prep) / G5[0].fin), b = q.zur ? 'bi' : 'bd'; u[b].rotation.x = -1.6; u[b].rotation.z = 0; u[b].position.z = k * .42; p.rotation.x = .08 + k * .16; p.rotation.y = (q.zur ? -1 : 1) * k * .4; }
      else if (st === 2) { const k = t < G5[1].prep ? suaveP(t / G5[1].prep) : 1 - suaveP((t - G5[1].prep) / G5[1].fin); u.pd.rotation.x = -k * 1.65; u.pi.rotation.x = k * .15; p.rotation.x = -k * .34; u.bi.rotation.x = -1; u.bd.rotation.x = .2 * k - .6; }
      else if (st === 3) { const T = G5[2].prep, k = lim5(t / T), h = Math.sin(lim5(t / (T + .25)) * Math.PI); y = h * 1.05; u.pd.rotation.x = -k * 1.6; u.pi.rotation.x = k * .9; u.bi.rotation.x = -2.6; u.bd.rotation.x = -.3; p.rotation.x = -h * .3; }
      else if (st === 4) { const k = 1 - lim5(t / .42); p.rotation.x = -.42 * k; u.bi.rotation.x = u.bd.rotation.x = -1 - k * .6; }
      else if (st === 5) { const k = t < .22 ? suaveP(t / .22) : t > .85 ? 1 - suaveP((t - .85) / .28) : 1; p.position.y = -.6 * k; u.pi.rotation.x = u.pd.rotation.x = -1.45 * k; u.pi.rotation.z = .18 * k; u.pd.rotation.z = -.18 * k; p.rotation.x = -.22 * k; u.bi.rotation.x = u.bd.rotation.x = .5 * k - .3; }
      if (st !== 1) u.bi.position.z = u.bd.position.z = 0; q.y = y; };
  }
  function coloca() { // quiénes combaten y quiénes miran desde el borde
    let n = 0; const s = espejo(); for (const q of E3.lista) { const k = E.q.indexOf(q.id); q.baila = false; q.vel = 0; q.per.userData.bi.position.z = q.per.userData.bd.position.z = 0; if (k < 0) { q.pose = null; q.x = 13.4 + (n % 2) * 1.2; q.y = -1.2; q.z = -2 + n++ * 1.7; q.a = -X90; q.baila = true; q.fuera = true; continue; } q.fuera = false; q.e = E.c[k]; q.t = 0; q.ts = 0; q.x = E.c[k][0] * s; q.y = 0; q.z = 0; q.a = (k ? -X90 : X90) * s; viste(q, k ? AZUL : ROJO, cintaDe(q.id)); posa(q); }
  }
  const cintaDe = id => id === YO ? C.CINTAS[datos().cinta][1] : id < 0 ? C.CINTAS[Math.min(7, -id - 1 + (C.RIVALES[-1 - id].maestro ? 1 : 0))][1] : 0xffffff;

  // ---------- Etapas ----------
  const ver5 = (...q) => { $('ol-carta').replaceChildren(...q); ver('ol-carta', q.length > 0); }, vs = () => E.q.map((id, k) => (k ? '🔵 ' : '🔴 ') + nombre(id)).join('  ·  ');
  function listo(t) { const b = cosa('button', 'grande', t, () => { b.disabled = true; b.textContent = '⏳ Esperando…'; Sonido.aro(); tocar(2, 0); }); return b; }
  function etapa() {
    const f = E.f; $('olimpo').dataset.f = f; $('olimpo').dataset.z = f === 'pelea' || f === 'saludo' ? 'combate' : ''; ver5(); seg = -1; soltarDir(); if (f !== 'pelea') { $('ol-botones').replaceChildren(); $('ol-botones').className = ''; }
    if (f === 'podio') return podio(); if (f === 'aviso' || f === 'saludo') { E3.limpiar(false); luces = []; coloca(); arbi = Dojo.sensei(); arbi.position.set(0, 0, -3.2); E3.meter(arbi); arbi.t = 0; } camara(); if (f !== 'pelea') E3.lista.forEach(q => { if (!q.fuera) q.ts = 0; });
    if (f === 'aviso') {
      const y = juego(), aj = cosa('div', 'ayudas'); if (y) for (const [i, t] of [['👊', 'Puño: 1 punto, rápido'], ['🦵', 'Patada: 2 puntos, llega lejos'], ['🛡️', 'Guardia: deja apretado y no te anotan'], ['💥', 'Súper KIAI: 3 puntos, cuando se llene']]) { const d = cosa('span'); d.append(cosa('em', '', i), cosa('small', '', t)); aj.append(d); }
      ver5(cosa('small', 'num', E.i ? '¡Siguiente combate!' : `Gana quien haga ${C.META} puntos`), cosa('h2', '', vs()), ...(y ? [aj, listo('🙇 ¡Listo!')] : [cosa('p', '', 'Tú miras desde la tribuna. ¡Anímalos! Ya casi te toca'), ...(E.co.length || !y ? [listo('👍 ¡Listo!')] : [])]), cosa('b', 'cuenta'));
    } else if (f === 'saludo') { armaMarca(); grito(E.me > 1 ? `Ronda ${E.n}` : '¡Al combate!'); narra('saludo'); Sonido.campana(3); }
    else if (f === 'pelea') { if (!M) armaMarca(); if (juego()) controles(); else gradas(); grito('¡YA!'); Sonido.bip(true); E3.anima(1.2); }
    else if (f === 'ronda') {
      const g = E.gr, mio = juego(); narra('ronda'); Sonido.campana(5); E3.anima(1.4); if (g === YO) { Sonido.fanfarria(); E3.confeti(0, 4, 0, 50); } const k = E.q.indexOf(YO), pt = E.c.map(q => q[6]);
      const nt = Dojo.notas(lim5(pt[k < 0 ? 0 : k] / C.META) * 1000, E.i * 7 + E.n + 3); E3.notas(nt); const li = E.q.map((id, i) => cosa('p', 'marcan', `${i ? '🔵' : '🔴'} ${nombre(id)}: ${pt[i]} ${pt[i] === 1 ? 'punto' : 'puntos'}`));
      ver5(cosa('h2', '', !g ? '🤝 ¡Empate!' : g === YO ? '🎉 ¡Ganaste la ronda!' : mio ? '👏 ¡Buena ronda!' : `👏 Ronda para ${nombre(g)}`), ...li, cosa('p', 'jueces', Dojo.JURADOS.map((q, i) => `${q.ico} ${nt[i].toFixed(1).replace('.', ',')}`).join('   ')), ...(E.me > 1 ? [cosa('p', 'van', `Rondas: ${E.r[0]} a ${E.r[1]}`)] : []));
    } else if (f === 'gana') { narra('gana'); const w = E.w; Sonido.fanfarria(); E3.anima(1.8); E3.confeti((E3.de(w) || { x: 0 }).x, 3, 0, 60, 6); ver5(cosa('h2', '', w === YO ? '🏆 ¡Ganaste el combate!' : `🏆 ¡Ganó ${nombre(w)}!`), cosa('p', '', '🙇 Se saludan y se dan la mano'), ...(E.co.length ? [cosa('p', 'van', `Sigue: ${nombre(E.co[0])}`)] : [])); }
  }
  // De lado, como en la televisión. Se acerca o se aleja según lo separados que estén
  function camara() {
    const q = E.f === 'pelea' || E.f === 'saludo'; E3.foto('duelo', (V, T, v3) => { const l = E3.lista.filter(o => !o.fuera && o.g.visible), a = l[0] ? l[0].x : 0, b = l[1] ? l[1].x : 0, m = (a + b) / 2, d = Math.abs(a - b), s = tiembla * Math.sin(performance.now() * .06) * .12; if (q) { V.set(m * .8, 2.5 + s, v3 ? 8.6 + d * 1.25 : 6.3 + d * .62); T.set(m * .8, v3 ? .3 : 1.05 + s, 0); } else { V.set(m + (v3 ? 0 : 3), 2.8, v3 ? 11.5 : 10); T.set(m + (v3 ? 0 : 3.1), v3 ? -.7 : 1.4, 0); } });
  }

  // ---------- El marcador ----------
  function armaMarca() {
    const lado = k => { const id = E.q[k], d = cosa('div', 'esquina ' + (k ? 'azul' : 'roja')), n = cosa('b', 'nom', nombre(id)), p = cosa('strong', '', '0'), a = cosa('i', 'aire'), s = cosa('i', 'super'), ro = cosa('span', 'rondas'), A = cosa('div', 'tubo'), S = cosa('div', 'tubo s'); A.append(a); S.append(s); d.append(n, ro, p, A, S); return { d, p, a, s, ro, S, k }; };
    const o = espejo() < 0 ? [1, 0] : [0, 1], l = o.map(lado), r = cosa('b', 'crono', ''), z = $('ol-zona'); z.className = 'marca'; z.replaceChildren(l[0].d, r, l[1].d); l[1].d.classList.add('der'); M = { l, r };
  }
  const pon = (e, k, v) => { if (e[k] !== v) e[k] = v; };
  function marcador() {
    if (E.f === 'aviso') { const cu = $('ol-carta').querySelector('.cuenta'); if (cu) cu.textContent = `Empieza en ${E.s}`; }
    if (E.f === 'pelea' && E.s !== seg) { seg = E.s; if (E.s <= 5 && E.s > 0) Sonido.bip(false); }
    $('ol-titulo').textContent = '🥊 Combate'; $('ol-gente').replaceChildren(); $('ol-reloj').textContent = ''; if (!M) return;
    for (const q of M.l) { const e = E.c[q.k], pt = '' + e[6]; if (q.p.textContent !== pt) { q.p.textContent = pt; q.p.classList.remove('late'); void q.p.offsetWidth; if (e[6]) q.p.classList.add('late'); } q.a.style.width = e[4] * 100 + '%'; q.s.style.width = e[5] * 100 + '%'; q.S.classList.toggle('lleno', e[5] >= 1); pon(q.ro, 'textContent', E.me > 1 ? '⭐'.repeat(E.r[q.k]) : ''); }
    pon(M.r, 'textContent', E.oro ? '⚡' : E.f === 'pelea' ? '' + E.s : '🔔'); M.r.classList.toggle('poco', E.f === 'pelea' && (E.s <= 5 || !!E.oro)); const b = $('ol-botones').querySelector('.kiai'); if (b) { const y = E.c[E.q.indexOf(YO)]; b.classList.toggle('lleno', y[5] >= 1); $('ol-botones').querySelectorAll('.usa').forEach((x, i) => x.classList.toggle('sin', y[4] < G5[i].aire)); }
  }

  // ---------- Los botones ----------
  const mueve = v => { v *= espejo(); if (v === dir) return; dir = v; tocar(0, v); }, soltarDir = () => { if (dir) { dir = 0; if (E && E.f === 'pelea') tocar(0, 0); } };
  function boton(txt, clase, baja, sube, aria) { const b = cosa('button', 'golpe ' + clase, txt); b.setAttribute('aria-label', aria); b.addEventListener('pointerdown', e => { e.preventDefault(); if (!E || E.f !== 'pelea') return; try { b.setPointerCapture(e.pointerId); } catch (_) { /* sin dedo de verdad */ } b.classList.add('ap'); baja(); }); for (const q of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(q, () => { if (!b.classList.contains('ap')) return; b.classList.remove('ap'); if (sube) sube(); }); return b; }
  const ataca = k => { const y = E.c[E.q.indexOf(YO)]; if (k === 2 ? y[5] < 1 : y[4] < G5[k].aire) { Sonido.no(); grito(k === 2 ? '¡Aún no se llena!' : '😮‍💨 ¡Respira!', 'chico'); return; } const q = E3.yo(); q.zur = !q.zur; tocar(1, k); };
  function controles() {
    const z = $('ol-botones'), a = cosa('div', 'pie'), b = cosa('div', 'mano'); z.className = 'combate'; let der = false, izq = false; const va = () => mueve(der - izq);
    a.append(boton('👈', 'ir', () => { izq = true; va(); }, () => { izq = false; va(); }, 'Atrás'), boton('👉', 'ir', () => { der = true; va(); }, () => { der = false; va(); }, 'Adelante')); b.append(boton('💥', 'kiai', () => ataca(2), null, 'Súper KIAI'), boton('🛡️', 'guarda', () => tocar(3, 1), () => tocar(3, 0), 'Guardia'), boton('👊', 'usa', () => ataca(0), null, 'Puño'), boton('🦵', 'usa', () => ataca(1), null, 'Patada')); z.replaceChildren(a, b);
  }
  function gradas() { const z = $('ol-botones'); z.className = 'combate gradas'; z.replaceChildren(...AN.map((t, k) => boton(t, 'fan', () => { if (performance.now() < pide) return; pide = performance.now() + 950; tocar(6, k); }, null, 'Animar'))); }
  const TECLA = { ArrowLeft: 0, ArrowRight: 1, KeyA: 2, KeyS: 3, KeyD: 4, KeyF: 5 }; // en computador: flechas; S guardia, D puño, F patada, A súper
  function tecla(e, baja) { if (!E || E.f !== 'pelea' || TECLA[e.code] === undefined || e.repeat) return; const b = $('ol-botones').querySelectorAll('button')[TECLA[e.code]]; if (b) { e.preventDefault(); b.dispatchEvent(new PointerEvent(baja ? 'pointerdown' : 'pointerup')); } }

  // ---------- Lo que va pasando ----------
  function suceso(que, id, v) {
    const q = E3.de(id), o = q && E3.lista.find(x => !x.fuera && x !== q); if (que === 'toque' && q && o) { const x = (q.x + o.x) / 2; Sonido.chicle(); Sonido.moneda(); E3.confeti(x, 1.4, .4, 4 + v * 5, 2 + v); E3.anima(.5 + v * .35); tiembla = v * .5; if (arbi) { arbi.t = 1; arbi.l = q.x < o.x; } suma(`+${v}`, id); if (v > 1) narra('fuerte'); else if (hablo < 3) narra('toque'); if (v === 3) grito('💥 ¡KIAAAI!'); }
    else if (que === 'tapa' && q) { Sonido.puerta(); chispa(q); if (id === YO) grito('🛡️ ¡Bien tapado!', 'chico'); if (hablo < 2.5) narra('tapa'); } else if (que === 'aire') Sonido.gesto(''); else if (que === 'kiai') { Sonido.gesto('cara'); narra('kiai'); E3.anima(1); } else if (que === 'oro') { grito('⚡ ¡Punto de oro!'); narra('oro'); Sonido.fanfarria(); }
    else if (que === 'anima') { E3.anima(1.3); if (q) { const c = cartel(AN[v] || '👏', 1.6); c.position.set((Math.random() - .5) * 6, 3.4, -2); E3.meter(c); luces.push({ m: c, t: 0, sube: 1.2, dura: 1.4 }); } }
  }
  function suma(t, id) { const q = E3.de(id), s = letrero(t, id === E.q[0] ? '#ff9aa8' : '#9cc4ff'); s.scale.multiplyScalar(1.5); s.position.set(q.x, 2, .9); E3.meter(s); luces.push({ m: s, t: 0, sube: 1.3, dura: .9 }); }
  function chispa(q) { const m = E3.nuevo([{ g: new THREE.TorusGeometry(.62, .06, 6, 26), p: [0, 0, 0], c: 0xffe67a }], q.x + Math.sin(q.a) * .7, 1.35, 0); luces.push({ m, t: 0, sube: 0, crece: 1.5, dura: .3 }); }

  // ---------- El final ----------
  function podio() {
    $('ol-zona').replaceChildren(); $('ol-zona').className = ''; M = null; for (const q of E3.lista) { q.fuera = false; q.pose = null; q.per.userData.bi.position.z = q.per.userData.bd.position.z = 0; } const o = E.o, k = o.findIndex(q => q[0] === YO); cobro = premiar(k); luces = []; Sonido.tambor();
    fin3 = E3.podio(o, (n, q) => { Sonido.campana(7 - n * 2); if (!n) { Sonido.fanfarria(); Sonido.publico(1); } grito(`${['🥇', '🥈', '🥉'][n]} ${q.yo ? '¡TÚ!' : q.nombre}`, 'oro' + n); }); fin3.listo = false;
  }
  function premiar(k) {
    const g = datos(), gano = k === 0; let n = Economia.cobra(J.guardado, 'ring', gano ? 45 : 25), cinta = 0; if (!g.duelos || typeof g.duelos !== 'object') g.duelos = { g: 0, n: 0 }; g.duelos.n++; if (gano) g.duelos.g++;
    if (solo && gano && nivelR === g.cinta && g.cinta < C.CINTAS.length - 1) { cinta = ++g.cinta; n += cinta * 20 + (cinta === C.CINTAS.length - 1 ? 300 : 0); } J.ganar(n); Niveles.sumar('ring', gano ? 55 : 35); const h = gano ? 8 : 6, sube = ['agilidad', 'fuerza', 'equilibrio'].map(s => [s, Atleta.sumar(s, h, true)]); J.guardar(); return { n, cinta, h, sube };
  }
  function cartaFin() {
    E3.aparte(); const k = E.o.findIndex(q => q[0] === YO), c = cobro, extra = []; if (c.cinta) { const [t, col] = C.CINTAS[c.cinta], d = cosa('div', 'gana cintota'); d.style.setProperty('--c', '#' + col.toString(16).padStart(6, '0')); d.append(cosa('em', '', '🥋'), cosa('b', '', `¡Cinta ${t.toLowerCase()}!`), cosa('small', '', c.cinta === C.CINTAS.length - 1 ? '¡Eres maestro del Dojo!' : `Ahora te espera ${C.RIVALES[c.cinta].nombre}`)); extra.push(d); }
    ver5(cosa('h2', '', k === 0 ? '🏆 ¡Campeón del ring!' : '👏 ¡Buen combate!'), cosa('p', '', `Ganas ${c.n} 🪙`), ...extra, ...(k && !extra.length ? [cosa('p', 'van', ['Consejo: tapa y responde con un puño', 'Consejo: aléjate para que falle y ataca', 'Consejo: guarda aire para el final'][Math.floor(Math.random() * 3)])] : []), cosa('p', 'sube', `⚡💪🤸 +${c.h} de práctica`), cosa('div', 'fila')); botonesFin(); if (c.cinta) { Sonido.compra(); E3.confeti(0, 6, E3.PZ + 2, 60, 7); }
  }
  function botonesFin() { const f = $('ol-carta').querySelector('.fila'); if (!f) return; const s = sala, l = [cosa('button', 'grande', '✅ Listo', () => { const v = !!solo; salir(); if (v && Dojo.aqui()) abrir(); })]; if (solo) l.unshift(cosa('button', 'grande claro', cobro.cinta && cobro.cinta < C.RIVALES.length ? '▶ Siguiente' : '🔁 Otra vez', () => jugarSolo(cobro.cinta && cobro.cinta < C.RIVALES.length ? cobro.cinta : nivelR))); else if (E.f === 'fin') l.unshift(cosa('button', 'grande claro', '🔁 Otra vez', () => { cerrar(); Red.volverSala(s); })); f.replaceChildren(...l); }

  // ---------- En cada cuadro ----------
  function pintar(render, real) {
    const dt = Math.min(.05, real); if ((hablo -= dt) <= 0) narra('entre'); if (gt > 0 && (gt -= dt) <= 0) $('ol-grito').className = ''; tiembla = Math.max(0, tiembla - dt * 4);
    if (solo && E.f !== 'fin') { if ((reloj -= real) <= 0) { reloj = .03; const t = Date.now(), r = C.paso(solo, t); if (r === 'fin') final(); else recibir({ ...C.ver(solo, YO, t), sala: 0 }); } } else if (!solo && E.f !== 'fin' && (visto += real) > 8) { cerrar(); J.aviso('📡 Se perdió la conexión con el combate'); return; }
    if (!E) return; if (E.f !== 'podio' && E.f !== 'fin') { const s = espejo(); for (const q of E3.lista) { const k = E.q.indexOf(q.id); if (k < 0 || q.fuera || !q.e) continue; const e = E.c[k]; q.t = e[1] !== q.e[1] || e[2] < q.e[2] ? e[2] : e === q.e ? q.t + dt : Math.max(q.t + dt, e[2]); q.e = e; q.ts += dt; const x0 = q.x; q.x += (e[0] * s - q.x) * (1 - Math.exp(-18 * dt)); q.vel = e[1] ? 0 : Math.min(5, Math.abs(q.x - x0) / Math.max(dt, .001)); } }
    if (arbi && E.f !== 'podio' && E.f !== 'fin') { const l = E3.lista.filter(q => !q.fuera && q.g.visible), u = arbi.userData; animarPersona(arbi, 0, dt, false); if (l[1]) arbi.position.x += ((l[0].x + l[1].x) / 2 - arbi.position.x) * (1 - Math.exp(-3 * dt)); arbi.t = Math.max(0, arbi.t - dt); const k = arbi.t > 0 ? 1.9 : .12; u.bi.rotation.z = arbi.l ? .12 : k; u.bd.rotation.z = arbi.l ? -k : -.12; } // el árbitro señala a quien hizo el punto
    for (const l of luces) { l.t += dt; l.m.position.y += (l.sube || 0) * dt; if (l.crece) l.m.scale.setScalar(1 + l.t / l.dura * l.crece); if (l.t > l.dura && !l.f) { l.f = 1; E3.quitar(l.m); } } luces = luces.filter(l => !l.f);
    if (fin3 && fin3(dt) && !fin3.listo) { fin3.listo = true; cartaFin(); } E3.pintar(render, dt);
  }
  return { ID, DICE, abrir, jugarSolo, recibir, final, cerrar, salir, pintar, get activo() { return !!E; }, get estado() { return E; }, get cinta() { return C.CINTAS[datos().cinta]; }, tocar,
    preparar(j) { J = j; $('ri-cerrar').onclick = () => ver('ring', false); addEventListener('keydown', e => tecla(e, true)); addEventListener('keyup', e => tecla(e, false)); } };
})();
