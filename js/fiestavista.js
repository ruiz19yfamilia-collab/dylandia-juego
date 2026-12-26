'use strict';
// 🎉 Cómo se ven los juegos de fiesta (las reglas están en fiesta.js). Cada función recibe lo que manda el servidor y dibuja en la misma hoja de los juegos de mesa.
const FiestaVista = (() => {
  const $ = id => document.getElementById(id), { el, toque, boton, manda, yo, nombre, letra, colorDe } = MesaVista.ayuda; let viendo = false, etapa = '';
  const suena = (k, f) => { if (k !== etapa) { etapa = k; viendo = false; f(); } };
  // Una ficha con el nombre y el color de alguien
  const persona = (id, extra = '', c = '') => { const b = el('button', '', 'quien ' + c), i = el('i', letra(id)); i.style.background = colorDe(id); b.append(i, el('b', nombre(id))); if (extra) b.append(el('small', extra)); return b; };
  // Lo secreto solo se ve mientras se deja el dedo encima: así no lo ve quien está al lado
  function secreto(titulo, texto, pie) {
    const b = el('button', '', 'secreto' + (viendo ? ' abierto' : '')), pon = v => { viendo = v; b.classList.toggle('abierto', v); }; b.type = 'button';
    const f = el('span', '', 'tapa'), d = el('span', '', 'dentro'); f.append(el('em', '🤫'), el('b', 'Deja el dedo aquí para ver'), el('small', 'Que nadie mire tu pantalla')); d.append(el('small', titulo), el('b', texto)); if (pie) d.append(el('small', pie)); b.append(f, d);
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) { /* no importa */ } pon(true); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => pon(false)); b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pon(true); } }); b.addEventListener('keyup', () => pon(false)); return b;
  }
  const lista = (l, x) => Array.isArray(l) && l.includes(x);

  MesaVista.VISTA.t_impostor = () => {
    const E = MesaVista.estado, t = $('ms-tabla'), B = $('ms-botones'), soyAnf = E.anf === yo(), listo = lista(E.ya, yo());
    const carta = () => E.soy ? secreto('🕵️ Tú eres', 'EL IMPOSTOR', E.pista ? `💡 Pista: ${E.pista}` : 'Escucha bien y disimula') : secreto('La palabra es', E.pal, E.ni > 1 ? `Hay ${E.ni} impostores` : 'Hay un impostor');
    suena(E.r + E.f + (E.f === 'dice' ? E.tu : ''), () => { if (E.f === 'mira') Sonido.fanfarria(); else if (E.f === 'dice' && E.tu === yo()) Sonido.estrella(); else if (E.f === 'vota') Sonido.tambor(); else if (E.f === 'revela') E.era ? Sonido.fanfarria() : Sonido.no(); else if (E.f === 'muestra') Sonido.estrella(); });
    if (E.f === 'opciones') {
      const caja = el('div', '', 'fz-opciones'), fila = (tit, k, l, va) => { const d = el('div', '', 'fz-grupo'), f = el('div', '', 'fz-fila'); f.append(...l.map(([v, n]) => { const b = toque(el('button', n, 'ficha boton' + (v === va ? ' activa' : '')), () => { if (soyAnf) { Sonido.aro(); manda(k, v); } }); b.disabled = !soyAnf; return b; })); d.append(el('b', tit), f); return d; };
      caja.append(el('small', '🕵️ Todos ven la misma palabra, menos el impostor. Por turnos dicen una pista en voz alta y al final votan quién es.'), fila('¿Cuántos impostores?', 0, Array.from({ length: E.max }, (_, i) => [i + 1, String(i + 1)]), E.op.n), fila('¿El impostor recibe una pista?', 1, [[1, '💡 Con pista'], [0, '🙈 Sin pista']], E.op.pista), fila('¿Cuántas rondas?', 4, [[1, '1'], [3, '3'], [5, '5']], E.op.rondas), fila('¿De qué son las palabras?', 2, [[-1, '🎲 De todo'], ...Fiesta.TEMAS.map((q, i) => [i, `${q.ico} ${q.nombre}`])], E.op.tema)); t.replaceChildren(caja); caja.scrollTop = MesaVista.VISTA.t_impostor.baja || 0; caja.onscroll = () => { MesaVista.VISTA.t_impostor.baja = caja.scrollTop; };
      if (soyAnf) B.append(boton('▶ ¡Repartir palabras!', () => manda(3), 'grande late')); return soyAnf ? 'Escoge cómo van a jugar' : `${nombre(E.anf)} está escogiendo cómo jugar`;
    }
    if (E.f === 'mira') { t.replaceChildren(carta()); if (!listo) B.append(boton('✅ Ya la vi', () => { Sonido.aro(); manda(0); })); return listo ? `Faltan ${E.orden.length - E.ya.length} por mirar` : `Ronda ${E.r} de ${E.n}. Mira tu tarjeta en secreto`; }
    if (E.f === 'dice') { const q = el('div', '', 'turno-f' + (E.tu === yo() ? ' yo' : '')); q.append(el('small', `Vuelta ${E.vuelta} de ${E.vueltas}`), persona(E.tu, '', 'gran')); t.replaceChildren(q, carta()); if (E.tu === yo()) B.append(boton('✅ Ya dije mi pista', () => { Sonido.aro(); manda(0); }, 'grande late')); return E.tu === yo() ? '👉 ¡Te toca! Di en voz alta UNA palabra que tenga que ver, sin decir la secreta' : `Escucha la pista de ${nombre(E.tu)}`; }
    if (E.f === 'habla') { t.replaceChildren(el('em', '💬', 'medio'), carta()); if (!listo) B.append(boton('🗳️ Ya quiero votar', () => { Sonido.aro(); manda(0); })); return `Hablen entre todos: ¿quién ${E.ni - E.hal.length > 1 ? 'será impostor' : 'es el impostor'}?${E.ya.length ? ` Quieren votar ${E.ya.length} de ${E.falta}` : ''}`; }
    if (E.f === 'vota') { const g = el('div', '', 'gente-f'); g.append(...E.cand.map(id => { const b = toque(persona(id, id === yo() ? 'Eres tú' : '', E.mio === id ? 'sel' : ''), () => { if (id !== yo()) { Sonido.aro(); manda(0, id); } }); b.disabled = id === yo(); return b; })); t.replaceChildren(g); return E.mio ? `Votaste por ${nombre(E.mio)}. Faltan ${E.orden.length - E.ya.length}` : E.des ? '¡Empate! Voten otra vez, solo entre estos' : '🗳️ ¿Quién crees que es el impostor?'; }
    const votos = () => { const d = el('div', '', 'votos-f'); d.append(...E.votos.map(([a, b]) => el('span', `${nombre(a)} ➜ ${nombre(b)}`))); return d; };
    if (E.f === 'revela') { t.replaceChildren(persona(E.saca, E.era ? '🕵️ ¡Sí era impostor!' : '😇 No era impostor', 'gran ' + (E.era ? 'malo' : 'bueno')), votos()); return E.era ? E.ni > E.hal.length ? '🎉 ¡Lo descubrieron! Pero todavía falta otro' : '🎉 ¡Lo descubrieron!' : '😅 ¡Se equivocaron!'; }
    if (E.f === 'adivina') { if (E.tu !== yo()) { t.replaceChildren(persona(E.tu, '🤔 Está pensando…', 'gran')); return `${nombre(E.tu)} tiene una última oportunidad: adivinar la palabra. ¡No se la digan!`; } const o = el('div', '', 'opciones-m'); o.append(...E.ops.map(([i, n]) => toque(el('button', n, 'opcion'), () => manda(0, i)))); t.replaceChildren(o); return '🕵️ ¡Última oportunidad! ¿Cuál era la palabra?'; }
    if (!E.res) { t.replaceChildren(el('em', '🕵️', 'medio')); return E.orden.length < 3 ? 'Se necesitan 3 jugadores o más' : ''; }
    const d = el('div', '', 'final-f'); d.append(el('small', 'La palabra era'), el('b', E.pal, 'pal'), el('small', E.eran.length > 1 ? 'Los impostores eran' : 'El impostor era')); const g = el('div', '', 'gente-f'); g.append(...E.eran.map(id => persona(id, '🕵️', 'malo'))); d.append(g, votos()); t.replaceChildren(d); if (E.f === 'muestra' && !listo) B.append(boton(E.r >= E.n ? '🏁 Terminar' : '▶ Otra palabra', () => { Sonido.aro(); manda(0); }));
    return { pillado: '🎉 ¡Descubrieron al impostor!', adivino: '😮 ¡Lo descubrieron, pero adivinó la palabra!', escapa: '🕵️ ¡Empate! El impostor se escapó', error: '🕵️ ¡El impostor los engañó a todos!' }[E.res];
  };
  return { secreto, persona, suena };
})();
