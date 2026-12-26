'use strict';
// Cómo se ven mímica, palabra prohibida, ¿quién soy?, ¿quién de nosotros? y verdades y retos. Las reglas están en fiestamas.js.
const FiestaMasVista = (() => {
  const $ = id => document.getElementById(id), { el, toque, boton, manda, yo, nombre } = MesaVista.ayuda, { persona, suena } = FiestaVista, V = MesaVista.VISTA, pon = (...l) => $('ms-tabla').replaceChildren(...l);
  const COMO = { t_mimica: 'Actúa sin hablar. No vale señalar cosas ni hacer sonidos', t_prohibida: 'Explica la palabra sin decir las que están tachadas', t_quiensoy: 'Pregunta cosas que se contesten con sí o no' };
  const tarjeta = (titulo, texto, extra) => { const c = el('div', '', 'tarj-f'); c.append(el('small', titulo), el('b', texto)); if (extra) c.append(extra); return c; }, gente = l => { const g = el('div', '', 'gente-f'); g.append(...l); return g; };

  function adivinen() {
    const E = MesaVista.estado, mia = E.va === yo(), B = $('ms-botones'); suena(E.j + E.r + E.f, () => { if (E.f === 'actua') Sonido.fanfarria(); else if (E.f === 'listo' && mia) Sonido.estrella(); else if (E.f === 'muestra') Sonido.tambor(); });
    if (E.f === 'fin') { pon(el('em', Reglas.ficha(E.j).ico, 'medio')); return ''; }
    if (E.f === 'listo') { const d = el('div', '', 'turno-f' + (mia ? ' yo' : '')); d.append(el('small', `Turno ${E.r} de ${E.n}`), persona(E.va, '', 'gran')); pon(d, el('p', COMO[E.j], 'como-f')); if (mia) B.append(boton('▶️ ¡Listo!', () => { Sonido.aro(); manda(0); }, 'grande late')); return mia ? '👉 ¡Te toca! Prepárate' : `Sigue ${nombre(E.va)}`; }
    if (E.f === 'muestra') { const c = el('div', '', 'lista-f'); c.append(...E.lista.map(([p, i]) => el('span', `✅ ${p}${E.al ? '' : ` (${nombre(i)})`}`))); pon(el('b', E.lista.length ? `¡${E.lista.length} ${E.lista.length === 1 ? 'palabra' : 'palabras'}!` : '¡Buen intento!', 'medio-t'), c); return '⏰ ¡Tiempo!'; }
    const pasar = () => { if (E.pasa) B.append(boton(`⏭️ Otra palabra (${E.pasa})`, () => { Sonido.aro(); manda(1, E.c); }, 'ficha boton')); };
    if (E.al) { // ¿Quién soy?: la palabra la ven los demás
      if (mia) { pon(el('em', '🤔', 'medio'), el('b', '¿Quién soy?', 'medio-t'), el('p', '¿Soy un animal? ¿Soy grande? ¿Me comen?', 'como-f')); return `Pregunta en voz alta. Llevas ${E.hechas}`; }
      pon(tarjeta(`${nombre(E.va)} es`, E.car[0], el('small', E.car[1]))); B.append(boton('✅ ¡Adivinó!', () => { Sonido.moneda(); manda(0, E.c); })); pasar(); return `Contesten solo sí o no. No le digan a ${nombre(E.va)}`;
    }
    if (!mia) { pon(el('em', Reglas.ficha(E.j).ico, 'medio'), el('b', '¡Adivinen en voz alta!', 'medio-t')); return `${E.j === 't_mimica' ? 'Actúa' : 'Explica'} ${nombre(E.va)}. Llevan ${E.hechas}`; }
    let no = null; if (E.car.length > 1) { no = el('div', '', 'prohibe-f'); no.append(...E.car.slice(1).map(q => el('s', q))); }
    pon(tarjeta(E.car.length > 1 ? 'Explica' : 'Actúa', E.car[0], no), el('small', '¿Quién la adivinó? Toca su nombre'), gente(E.orden.filter(i => i !== yo()).map(i => toque(persona(i), () => { Sonido.moneda(); manda(0, i); })))); pasar(); return 'Que nadie mire tu pantalla';
  }
  V.t_mimica = V.t_prohibida = V.t_quiensoy = adivinen;

  V.t_quienes = () => {
    const E = MesaVista.estado; suena(E.j + E.r + E.f, () => { if (E.f === 'muestra') Sonido.fanfarria(); else if (E.f === 'piensa') Sonido.aro(); }); if (!E.q) { pon(el('em', '👉', 'medio')); return E.orden.length < 3 ? 'Se necesitan 3 jugadores o más' : ''; } const p = el('b', `¿Quién de nosotros ${E.q}`, 'pregunta-f');
    if (E.f === 'piensa') { pon(p, gente(E.orden.map(i => toque(persona(i, '', E.mio === i ? 'sel' : ''), () => { Sonido.aro(); manda(0, i); })))); return E.mio ? `Votaste. Faltan ${E.orden.length - E.ya.length}` : `Pregunta ${E.r} de ${E.n}. ¡Vota!`; }
    if (!E.mas) { pon(p); return ''; } const v = {}; for (const [, b] of E.votos) v[b] = (v[b] || 0) + 1; const g = gente(E.mas.map(i => persona(i, `${v[i]} ${v[i] === 1 ? 'voto' : 'votos'}`, 'gran bueno'))); g.classList.add('centro-f'); const l = el('div', '', 'votos-f'); l.append(...E.votos.map(([a, b]) => el('span', `${nombre(a)} ➜ ${nombre(b)}`)));
    pon(p, g, l); return !E.mas.length ? 'Nadie votó' : E.mas.includes((E.votos.find(q => q[0] === yo()) || [])[1]) ? '🎉 ¡Pensaste como la mayoría! +1' : 'Esta vez pensaron distinto';
  };

  V.t_verdad = () => {
    const E = MesaVista.estado, mia = E.va === yo(), B = $('ms-botones'); suena(E.j + E.r + E.f, () => { if (E.f === 'escoge' && mia) Sonido.estrella(); else if (E.f === 'hace') Sonido.tambor(); else if (E.f === 'muestra') Sonido.fanfarria(); });
    if (E.f === 'escoge') { const d = el('div', '', 'turno-f' + (mia ? ' yo' : '')); d.append(el('small', `Turno ${E.r} de ${E.n}`), persona(E.va, '', 'gran')); pon(d); if (mia) B.append(boton('💬 Verdad', () => { Sonido.aro(); manda(0); }), boton('🤪 Reto', () => { Sonido.aro(); manda(1); }, 'ficha boton guarda')); return mia ? '👉 ¡Te toca! ¿Verdad o reto?' : `${nombre(E.va)} está escogiendo`; }
    if (E.f === 'fin') { pon(el('em', '🎤', 'medio')); return ''; }
    pon(tarjeta(`${E.k ? '🤪 Reto' : '💬 Verdad'} para ${mia ? 'ti' : nombre(E.va)}`, E.carta), el('b', `👏 ${E.ap.length}`, 'medio-t')); if (E.f === 'muestra') return `¡Bravo! +${1 + Math.min(3, E.ap.length)} ⭐`;
    if (mia) { B.append(boton('✅ ¡Ya!', () => { Sonido.aro(); manda(3); })); if (E.cambia) B.append(boton('🔄 Otra carta', () => { Sonido.aro(); manda(4); }, 'ficha boton')); return 'Si no te gusta, cámbiala'; }
    if (!E.ap.includes(yo())) B.append(boton('👏 ¡Aplaudir!', () => { Sonido.moneda(); manda(2); }, 'grande late')); return `¡Anima a ${nombre(E.va)}!`;
  };
  return {};
})();
