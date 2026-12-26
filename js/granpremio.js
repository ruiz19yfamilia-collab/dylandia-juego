'use strict';
// Pantalla del Gran Premio: votar circuito, elegir carro y mejorarlo antes de correr.
// Solo muestra lo que dicen las etapas (fases.js). Jugando solo las lleva este archivo; con amigos las lleva el servidor.
const GranPremio = (() => {
  const $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v), YO = 1;
  const ENTRADA = { id: 'gp', nombre: 'Gran Premio' }, FANTASIA = { id: 'gpf', nombre: 'Carreras de fantasía' }, PRO = { id: 'gpp', nombre: 'Fórmula Dylandia' }, NIVELES = ['Fácil', 'Media', 'Difícil', 'Experto'], orden = r => NIVELES.indexOf(r.nivel.split(' ')[0]), de = q => [...(q && q.id === 'gpp' ? PistasPro.LISTA : q && q.id === 'gpf' ? Fantasia.LISTA : Circuitos.LISTA)].sort((a, b) => orden(a) - orden(b)).map(r => r.id); // de la más fácil a la más difícil
  const PRESTADOS = ['carreras', 'buggy', 'cross']; // para quien todavía no tiene un carro rápido
  // Ajuste gratis: vale solo para esta carrera
  const AJUSTES = {
    veloz: ['🏎️', 'Alas bajas', '+6 % de velocidad', T => ({ max: T.max * 1.06 })],
    curva: ['🛞', 'Llantas blandas', '+15 % de manejo', T => ({ agarre: T.agarre * 1.15, giro: T.giro * 1.06 })],
    salida: ['🚀', 'Motor despierto', '+20 % de arranque', T => ({ acel: T.acel * 1.2 })]
  };
  let J, g = null, solo = null, fin = 0, reloj = 0, antes = '', tipo = null, ajuste = null, segundo = -1; const fotos = {};
  const pro = () => !!g && (Circuitos.por(g.pista || g.opciones[0]) || {}).pro, tinta = t => Monoplazas.es(t) ? { color: Monoplazas.EQUIPOS[t].pinta[0] } : Tienda.aspecto(t); let cartaLiga = false;
  const datos = t => Tienda.tengo(t) ? Tienda.datos(t) : TIPOS[t];
  const barras = T => T.pro ? Object.fromEntries(Object.entries(Monoplazas.barras(T)).map(([k, v]) => [k, Math.max(.08, Math.min(1, v))])) : ({ velocidad: Math.min(1, T.max / 70), arranque: Math.min(1, T.acel / 52), manejo: Math.min(1, T.agarre * T.giro / 42) });
  const abierto = () => !$('gp').classList.contains('oculto');

  // Foto de cada carro, hecha una sola vez con el mismo dibujante del juego
  let estudio = null;
  function foto(t) {
    const asp = tinta(t), roto = Carroceria.nivel(Tienda.tengo(t) ? J.guardado.danos[t] : 0), clave = t + JSON.stringify(asp) + roto; if (fotos[clave]) return fotos[clave]; const W = 240, H = 140;
    if (!estudio) { const e = new THREE.Scene(), s = new THREE.DirectionalLight(0xfff0d8, 2); s.position.set(5, 9, 7); e.add(new THREE.HemisphereLight(0xffffff, 0xc9b99a, 1.1), s); estudio = { e, c: new THREE.PerspectiveCamera(30, W / H, .1, 60), rt: new THREE.WebGLRenderTarget(W, H, { samples: 4, encoding: THREE.sRGBEncoding }) }; }
    const { e, c, rt } = estudio, m = crearCarro(t, asp.color, asp), k = TIPOS[t].pro ? 1.08 : CHASIS[t].z > 1.7 ? 1.35 : CHASIS[t].dos ? .62 : 1; m.rotation.y = .75; Carroceria.lucir(m, roto); e.add(m); c.position.set(0, 3.6 * k, 12 * k); c.lookAt(0, 1.05 * Math.max(1, k), 0);
    const R = J.render, col = R.getClearColor(new THREE.Color()).clone(), al = R.getClearAlpha(); R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); R.render(e, c); const px = new Uint8Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, px); R.setRenderTarget(null); R.setClearColor(col, al); e.remove(m);
    const l = document.createElement('canvas'); l.width = W; l.height = H; const x = l.getContext('2d'), im = x.createImageData(W, H); for (let y = 0; y < H; y++) im.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); x.putImageData(im, 0, 0); return fotos[clave] = l.toDataURL();
  }
  function dibujo(r) { const l = document.createElement('canvas'); l.width = l.height = 150; const x = l.getContext('2d'), ESC = r.pro ? 64 / Math.max(...r.p.flat().map(Math.abs)) : .385, q = v => 75 + v * ESC, T = { ...CIUDADES[r.base], ...(r.tema || {}) }, h = c => '#' + c.toString(16).padStart(6, '0'); x.fillStyle = h(T.pasto); x.beginPath(); x.roundRect ? x.roundRect(0, 0, 150, 150, 18) : x.rect(0, 0, 150, 150); x.fill(); if (r.carriles) x.fillStyle = '#fff'; const via = () => { x.beginPath(); r.p.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](q(p[0]), q(p[1]))); x.closePath(); x.stroke(); }; x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.lineWidth = 12; via(); x.strokeStyle = '#3b4157'; x.lineWidth = 8; via(); if (r.vuelos) { x.strokeStyle = '#ffd23f'; x.lineWidth = 8; for (const v of r.vuelos) { x.beginPath(); x.moveTo(q(v.x), q(v.z)); x.lineTo(q(v.x + v.dx * r.cae), q(v.z + v.dz * r.cae)); x.stroke(); } } x.font = '24px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🏁', q(r.p[0][0]), q(r.p[0][1])); return l; }
  const nodo = (tag, clase, texto) => Object.assign(document.createElement(tag), { className: clase || '', textContent: texto || '' });

  // ---------- Pintar ----------
  function pintar() {
    if (!g) return; const yo = solo ? YO : Red.yo(), listo = g.listos.includes(yo), i = Fases.LISTA.indexOf(g.fase), r = Circuitos.por(g.pista);
    $('gp-titulo').textContent = [`🗳️ Voten: hay ${g.opciones.length} 👇`, '🚗 Elige tu carro', '🔧 Prepara tu carro'][i]; if (solo && !i) $('gp-titulo').textContent = `🏁 Elige: hay ${g.opciones.length} 👇`;
    $('gp-pasos').innerHTML = ['Circuito', 'Carro', 'Mejoras'].map((t, k) => `<i class="${k === i ? 'aqui' : k < i ? 'hecho' : ''}">${k < i ? '✓' : k + 1}<span> ${t}</span></i>`).join('');
    $('gp-pista').textContent = r ? `${r.ico} ${r.nombre}: ${r.pista}${i === 1 ? ` ${Circuitos.PIDE[r.pide][1]} 👀` : ''}` : 'Cada circuito es distinto: fíjate en sus curvas y sus rectas.';
    // Dificultad: jugando solo la escoges tú; con amigos, quien armó la carrera
    if (pro() && i === 2) $('gp-titulo').textContent = '🛞 Prepara tu carrera'; if (pro() && i === 1) $('gp-pista').textContent = `${r.ico} ${r.pista}`; if (pro() && i === 0) $('gp-pista').textContent = Pilotos.DIFICULTAD[g.dif].nombre;
    ver('gp-dif', i === 0); ver('gp-pista', i > 0); if (i === 0) { const manda = !!solo || Red.anfitrion(); $('gp-dif').replaceChildren(nodo('b', '', 'Rivales'), ...Pilotos.DIFICULTAD.map((q, k) => { const b = nodo('button', k === g.dif ? 'activa' : '', `${q.ico} ${q.nombre}`); b.setAttribute('aria-pressed', k === g.dif); b.disabled = !manda || listo; b.onclick = () => { Sonido.aro(); J.guardado.dificultad = k; J.guardar(); if (solo) { solo.dif = k; leer(); } else Red.enviar({ t: 'dif', d: k }); }; return b; })); }
    const lista = $('gp-lista'), y = lista.scrollTop; lista.className = 'desliza ' + g.fase; lista.replaceChildren(...[circuitos, carros, mejoras][i](yo, listo)); if (antes === g.fase) lista.scrollTop = y; antes = g.fase;
    const b = $('gp-listo'); b.textContent = listo ? '✅ ¡Listo! Esperando…' : '¡LISTO!'; b.disabled = listo || (i === 0 && !g.votos[yo]); $('gp-monedas').textContent = J.guardado.monedas;
    $('gp-gente').replaceChildren(...(solo ? [] : Red.sala().map(id => { const e = nodo('span', g.listos.includes(id) ? 'si' : '', (g.listos.includes(id) ? '✅ ' : '⏳ ') + Red.nombre(id)); e.style.borderColor = Red.tinte(id); return e; })));
  }
  // La carta del campeonato: diez carreras seguidas que se guardan de una en una
  function cartaCampeonato(yo, listo) { const L = Formula.liga(), r = Circuitos.por(Formula.ORDEN()[L.i]), b = nodo('button', 'gp-pista gp-liga' + (cartaLiga ? ' activa' : '')), t = Formula.tabla(), p = t.findIndex(q => q[0] === 'TÚ'); b.disabled = listo; b.append(nodo('em', '', '🏆'), nodo('b', '', 'Campeonato'), nodo('small', '', `Carrera ${L.i + 1} de ${Formula.ORDEN().length}: ${r.ico} ${r.nombre}`), nodo('small', '', L.i ? `Vas ${p + 1}º con ${Formula.puntosMios()} puntos` : '¡Corre las 10 pistas y sé campeón!')); b.onclick = () => { Sonido.aro(); cartaLiga = true; Fases.votar(solo, YO, r.id); leer(); }; return b; }
  function circuitos(yo, listo) {
    return [...(solo && pro() ? [cartaCampeonato(yo, listo)] : []), ...g.opciones.map(id => { const r = Circuitos.por(id), b = nodo('button', 'gp-pista' + (g.votos[yo] === id && !cartaLiga ? ' activa' : '')), v = nodo('div', 'votos'); b.disabled = listo;
      b.append(dibujo(r), nodo('b', '', `${r.ico} ${r.nombre}`), nodo('small', '', r.pro ? r.nivel : `${r.nivel} · ${r.vueltas} ${r.vueltas > 1 ? 'vueltas' : 'vuelta'}`), nodo('small', '', Ranking.mejor(id) || `Premio: ${Math.round(r.premio * Pilotos.DIFICULTAD[g.dif].premio)} 🪙`), v);
      if (!solo) for (const [q, p] of Object.entries(g.votos)) if (p === id) { const e = nodo('i', '', Red.nombre(+q)[0]); e.style.background = Red.tinte(+q); v.append(e); }
      b.onclick = () => { Sonido.aro(); cartaLiga = false; if (solo) { Fases.votar(solo, YO, id); leer(); } else Red.enviar({ t: 'voto', p: id }); }; return b; })];
  }
  const disponibles = () => pro() ? Monoplazas.ids : [...Tienda.mios().map(q => q.tipo).sort((a, b) => datos(b).max - datos(a).max), ...PRESTADOS.filter(t => !Tienda.tengo(t))];
  const roto = t => Monoplazas.es(t) ? !Monoplazas.abierto(t, J.guardado) : Tienda.tengo(t) && (J.guardado.danos[t] || 0) >= 1;
  function carros(yo, listo) {
    const r = Circuitos.por(g.pista);
    return disponibles().map(t => { const b = nodo('button', 'gp-carro' + (t === tipo ? ' activa' : '')), im = new Image(), v = barras(datos(t)), d = nodo('div', 'gp-barras'); b.disabled = listo; im.src = foto(t); im.alt = ''; im.draggable = false;
      d.innerHTML = Object.entries({ velocidad: '🏎️', arranque: '🚀', manejo: '🛞' }).map(([k, e]) => `<span class="${k === r.pide ? 'clave' : ''}">${e}<i class="barra"><i style="width:${v[k] * 100}%"></i></i></span>`).join('');
      b.append(im, nodo('b', '', (Monoplazas.es(t) ? Monoplazas.EQUIPOS[t].ico + ' ' : '') + TIPOS[t].nombre), d, nodo('small', '', Monoplazas.es(t) ? (roto(t) ? '🔒 ' : '') + Monoplazas.EQUIPOS[t].dice : roto(t) ? '🔧 No anda: arréglalo en un taller' : !Tienda.tengo(t) ? '🤝 Prestado' : (J.guardado.danos[t] || 0) > .35 ? '🔧 Va dañado' : '✅ Tuyo'));
      if (roto(t)) b.classList.add('cerrado'); b.onclick = () => { if (roto(t)) return Sonido.no(); tipo = t; Sonido.puerta(); pintar(); if (pro()) { J.guardado.monoplaza = t; J.guardar(); $('gp-pista').textContent = `${Monoplazas.EQUIPOS[t].ico} ${TIPOS[t].nombre}: ${Monoplazas.EQUIPOS[t].dice}`; return; } const mejor = Math.max(...disponibles().filter(q => !roto(q)).map(q => barras(datos(q))[r.pide])), mia = barras(datos(t))[r.pide]; $('gp-pista').textContent = mia > mejor * .85 ? `👍 ¡Buena elección! Tiene mucho de lo que pide este circuito: ${Circuitos.PIDE[r.pide][0].toLowerCase()}.` : `Se puede, pero compara la barra de ${Circuitos.PIDE[r.pide][0]} con las de los otros carros 🤔`; }; return b; });
  }
  // Fórmula: llantas para salir y, jugando solo, cuántas vueltas y si hay clasificación
  function prepararPro(listo) { const f = [], o = Formula.opc, op = (clase, act, ico, n, que, h) => { const b = nodo('button', 'gp-ajuste' + (act ? ' activa' : '') + clase); b.disabled = listo; b.append(nodo('em', '', ico), nodo('b', '', n), nodo('small', '', que)); b.onclick = () => { h(); Sonido.llave(); pintar(); }; f.push(b); };
    f.push(nodo('b', 'sub', '🛞 ¿Con qué llantas sales?')); for (const id of ['blanda', 'media', 'dura']) { const q = Monoplazas.GOMAS[id]; op('', o.goma === id, q.ico, q.nombre, q.dice, () => { o.goma = id; }); } if (!solo) { f.push(nodo('b', 'sub', '🏁 Son 5 vueltas. Con BOXES cambias las llantas')); return f; }
    f.push(nodo('b', 'sub', '🏁 ¿Cuántas vueltas?')); for (const n of Formula.VUELTAS) op('', o.vueltas === n, { 3: '🙂', 5: '😎', 8: '🔥' }[n], n + ' vueltas', { 3: 'Corta, sin parar', 5: 'Puedes parar en pits', 8: 'Hay que parar en pits' }[n], () => { o.vueltas = n; });
    f.push(nodo('b', 'sub', '⏱️ ¿Cómo sales?')); op(' ancho', o.clasi, '⏱️', 'Clasificar', 'Una vuelta solo: el más rápido sale de primero', () => { o.clasi = true; }); op(' ancho', !o.clasi, '🏁', 'Correr ya', 'Sales de sexto', () => { o.clasi = false; }); return f; }
  function mejoras(yo, listo) {
    const l = [], im = new Image(), caja = nodo('div', 'gp-mio'); im.src = foto(tipo); im.alt = ''; const v = barras({ ...datos(tipo), ...(ajuste ? AJUSTES[ajuste][3](datos(tipo)) : {}) }), d = nodo('div', 'gp-barras'); d.innerHTML = Object.entries({ velocidad: '🏎️ Velocidad', arranque: '🚀 Arranque', manejo: '🛞 Manejo' }).map(([k, e]) => `<span class="${k === Circuitos.por(g.pista).pide ? 'clave' : ''}"><b>${e}</b><i class="barra"><i style="width:${v[k] * 100}%"></i></i></span>`).join('');
    caja.append(im, nodo('b', '', TIPOS[tipo].nombre), d); l.push(caja); const zona = nodo('div', 'gp-taller'); l.push(zona); zona.append(nodo('b', 'sub', '🎁 Elige UN ajuste gratis para esta carrera'));
    if (pro()) { zona.replaceChildren(...prepararPro(listo)); return l; }
    for (const [id, [ico, n, que]] of Object.entries(AJUSTES)) { const b = nodo('button', 'gp-ajuste' + (ajuste === id ? ' activa' : '')); b.disabled = listo; b.append(nodo('em', '', ico), nodo('b', '', n), nodo('small', '', que)); b.onclick = () => { ajuste = id; Sonido.llave(); pintar(); }; zona.append(b); }
    if (!Tienda.tengo(tipo)) { zona.append(nodo('b', 'sub', '🤝 Es prestado: las mejoras para siempre son para tus propios carros')); return l; }
    zona.append(nodo('b', 'sub', '⭐ Mejoras para siempre'));
    for (const [id, ico, n, que] of Tienda.PARTES) { const k = Tienda.nivel(tipo, id), p = k < 3 ? Tienda.precioMejora(tipo, id) : 0, b = nodo('button', 'gp-ajuste' + (k === 3 ? ' lleno' : p > J.guardado.monedas ? ' falta' : '')); b.disabled = listo || k === 3; b.append(nodo('em', '', ico), nodo('b', '', n + ' ' + '★'.repeat(k) + '☆'.repeat(3 - k)), nodo('small', '', k === 3 ? '¡Al máximo!' : `${que} · ${p} 🪙`)); b.onclick = () => { if (Tienda.mejorar(tipo, id)) { Sonido.compra(); pintar(); } else { Sonido.no(); $('gp-pista').textContent = `Te faltan ${p - J.guardado.monedas} 🪙 para ${n}`; } }; zona.append(b); }
    return l;
  }

  // ---------- Etapas ----------
  function poner(estado) {
    const nueva = !g || g.fase !== estado.fase; g = { opciones: solo ? solo.opciones : de(), ...estado }; fin = performance.now() + estado.queda; segundo = -1;
    if (nueva) { if (g.fase === 'votar') tipo = ajuste = null; if (g.fase !== 'votar' && !tipo && pro()) { const a = J.guardado.monoplaza; tipo = a && Monoplazas.es(a) && !roto(a) ? a : 'mplobo'; } if (g.fase !== 'votar' && !tipo) { const a = J.guardado.actual; tipo = roto(a) || Tienda.deSerie(a) ? disponibles().find(t => !roto(t)) : a; } Sonido.fanfarria(); }
    if (!abierto()) { J.soltar(); ver('gp', true); } pintar(); latir();
  }
  const leer = () => poner(Fases.ver(solo, performance.now()));
  function latir() {
    clearInterval(reloj); const tic = () => {
      if (!abierto()) return clearInterval(reloj);
      if (solo) { const q = Fases.paso(solo, [YO], performance.now()); if (q === 'cambio') return leer(); if (q === 'arranca') { const r = Circuitos.por(solo.pista); if (r.pro) { Formula.nueva(); Formula.opc.liga = cartaLiga; } cerrar(); return J.correr(r); } }
      const s = Math.max(0, Math.ceil((fin - performance.now()) / 1000)); if (s !== segundo) { segundo = s; $('gp-reloj').textContent = s; $('gp-reloj').classList.toggle('urge', s <= 10); if (s <= 5 && s > 0) Sonido.bip(false); }
    }; reloj = setInterval(tic, 200); tic();
  }
  function cerrar() { clearInterval(reloj); ver('gp', false); solo = null; g = null; }

  return { foto, dibujo,
    ENTRADA, FANTASIA, PRO, mirando: () => g && (g.pista || g.votos[solo ? YO : Red.yo()] || g.opciones[0]), opciones: de, es: r => r === ENTRADA || r === FANTASIA || r === PRO, abierto, cerrar, recibir: poner,
    abrir(cual, liga) { cartaLiga = false; solo = Fases.crear(de(cual), performance.now(), undefined, J.guardado.dificultad); g = null; if (liga) { cartaLiga = true; Fases.votar(solo, YO, Formula.ORDEN()[Formula.liga().i]); } leer(); },
    // El carro con el que se corre: { tipo, propio, retoque(T) }
    elegido(r) { if (r && r.pro) { const t = Monoplazas.es(tipo) && !roto(tipo) ? tipo : 'mplobo'; return { tipo: t, propio: false, color: Monoplazas.EQUIPOS[t].pinta[0], retoque: T => ({ ...T }) }; } if (Monoplazas.es(tipo)) tipo = null; const t = tipo && !roto(tipo) ? tipo : disponibles().find(q => !roto(q)), a = ajuste; return { tipo: t, propio: Tienda.tengo(t), retoque: T => a ? { ...T, ...AJUSTES[a][3](T) } : T }; },
    preparar(j) {
      J = j;
      $('gp-listo').onclick = () => { Sonido.aro(); if (solo) { Fases.listo(solo, YO); if (abierto()) latir(); } else Red.enviar({ t: 'listo' }); };
      $('gp-salir').onclick = () => { if (!solo) Red.salirSala(); cerrar(); J.volver(); };
    }
  };
})();
