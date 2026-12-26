'use strict';
// Cómo se ven Buscaminas y 21. Las reglas están en mesamas.js.
const MesaMasVista = (() => {
  const $ = id => document.getElementById(id), { el, toque, boton, rejilla, manda, yo, nombre, mio, colorDe, letra, turnoDe, ancho, repinta } = MesaVista.ayuda, V = MesaVista.VISTA, E = () => MesaVista.estado; let marca = false, juego = 0;

  function opciones(e) {
    const mando = e.anf === yo(), c = el('div', '', 'fz-opciones'), f = el('div', '', 'fz-fila'), T = $('ms-tabla');
    f.append(...MesaMas.NIVELES.map((n, i) => { const b = el('button', n.nombre, 'ficha boton' + (e.op === i ? ' activa' : '')); b.disabled = !mando; b.onclick = () => { Sonido.aro(); manda(0, i); }; return b; }));
    c.append(el('b', '¿Qué tan difícil?'), f, el('small', '🔢 Cada número dice cuántos globos de agua hay en las casillas que lo tocan.'), el('small', e.solo ? '🚩 Marca donde creas que hay un globo. Tienes 3 oportunidades.' : '👆 Destapar da 1 ⭐. 🚩 Encontrar un globo da 3 ⭐ y sigues jugando. Si te mojas, pierdes 2.')); T.replaceChildren(c);
    if (mando) $('ms-botones').append(boton('▶️ ¡A jugar!', () => { Sonido.aro(); manda(1); }, 'grande late')); return mando ? 'Escoge el nivel' : `${nombre(e.anf)} está escogiendo el nivel`;
  }
  V.t_minas = () => {
    const e = E(); if (juego !== e.ini) { juego = e.ini; marca = false; } if (e.f === 'opciones') return opciones(e);
    const h = ancho(), cols = h ? e.w : e.h, filas = h ? e.h : e.w, puede = mio() && e.f === 'juega', empezo = e.tab.some(v => v >= 0), l = [];
    for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
      const i = h ? f * e.w + c : c * e.w + f, v = e.tab[i], b = el('button', v > 0 && v < 9 ? v : { 9: '💦', 10: '🚩', 11: '🎈', 12: '❌' }[v] || '', 'mina ' + (v === -1 || v === 10 ? 'tapa-m' : v === 9 ? 'agua-m' : 'libre-m n' + v) + (i === e.ult ? ' ult-m' : ''));
      b.setAttribute('aria-label', `Fila ${f + 1}, columna ${c + 1}: ${v === -1 ? 'tapada' : v < 9 ? v : { 9: 'globo reventado', 10: 'marcada', 11: 'globo', 12: 'marca equivocada' }[v]}`);
      l.push(toque(b, () => { if (!puede || (v !== -1 && v !== 10)) return; if (v === 10 && !(e.solo && marca)) return Sonido.no(); if (marca && !empezo) { Sonido.no(); return; } Sonido.aro(); manda(marca ? 1 : 0, i); }));
    }
    $('ms-tabla').replaceChildren(rejilla(cols, filas, l, 'campo-m')); $('ms-extra').append(el('b', `🎈 ${e.quedan}`), ...(e.solo ? [el('b', '💛'.repeat(e.vidas) + '🤍'.repeat(MesaMas.VIDAS - e.vidas))] : []));
    if (e.f === 'juega' && (mio() || e.solo)) $('ms-botones').append(...[['👆 Destapar', false], ['🚩 Marcar', true]].map(([t, q]) => { const b = boton(t, () => { marca = q; Sonido.aro(); repinta(); }, 'ficha boton modo-m' + (marca === q ? ' activa' : '')); b.setAttribute('aria-pressed', marca === q); return b; }));
    if (e.f === 'fin') return ''; if (!empezo) return turnoDe('Toca cualquier casilla'); return e.solo ? marca ? 'Toca donde creas que hay un globo' : 'Toca una casilla sin globo' : turnoDe(marca ? '¿Dónde hay un globo?' : 'Destapa una casilla');
  };

  const PALO = ['♥', '♠', '♦', '♣'], CARA = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' }, NOM = ['corazones', 'picas', 'diamantes', 'tréboles'], RES = ['Esta vez no', '🤝 Empate +1', '🎉 ¡Ganó! +2', '🌟 ¡21 perfecto! +3'];
  const carta = q => { const c = el('span', '', 'c21' + (!q ? ' reves' : q[0] % 2 ? '' : ' roja')); if (q) { c.append(el('b', CARA[q[1]] || q[1]), el('i', PALO[q[0]])); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${{ 1: 'As', 11: 'Jota', 12: 'Reina', 13: 'Rey' }[q[1]] || q[1]} de ${NOM[q[0]]}`); } else c.append(el('b', '?')); return c; };
  const zona = (t, cartas, s, c) => { const z = el('div', '', 'zona21 ' + c), l = el('div', '', 'fila21' + (cartas.length > 5 ? ' juntas' : '')); l.append(...cartas.map(carta)); z.append(el('b', `${t}: ${s}`), l); return z; };
  V.t_21 = () => {
    const e = E(), r = Object.fromEntries(e.res), fin = e.f === 'muestra' || e.f === 'fin', mia = e.mia.length ? r[yo()] : 0, listo = e.ya.includes(yo()), t = el('div', '', 'mesa21');
    t.append(zona(e.f === 'pide' ? '🏦 La banca muestra' : '🏦 La banca', e.f === 'pide' ? [...e.ban, null] : e.ban, e.s2, 'banca21'), zona('🙂 Tú', e.mia, e.s1 > 21 ? `${e.s1}, te pasaste` : e.s1, 'mia21' + (fin && mia > 1 ? ' gana21' : '')));
    if (e.otros.length) { const o = el('div', '', 'otros21'); o.append(...e.otros.map(([id, l, s]) => { const p = el('span', '', fin && r[id] > 1 ? 'gana21' : ''), i = el('i', letra(id)); i.style.background = colorDe(id); p.append(i, el('b', nombre(id)), el('small', s > 21 ? `${s} 🙈` : `${l.length} cartas: ${s}`)); return p; })); t.append(o); }
    $('ms-tabla').replaceChildren(t); if (e.f === 'pide' && !listo) $('ms-botones').append(boton('🃏 Otra carta', () => { Sonido.puerta(); manda(0); }), boton('✋ Me quedo', () => { Sonido.aro(); manda(1); }, 'ficha boton guarda'));
    if (e.f === 'fin') return ''; if (e.f === 'muestra') return RES[mia] ? RES[mia].replace('¡Ganó!', '¡Ganaste!') : ''; if (e.f === 'banca') return '🏦 Juega la banca…'; return listo ? e.s1 > 21 ? '🙈 Te pasaste de 21. ¡La próxima!' : e.s1 === 21 ? '🌟 ¡Tienes 21!' : '✋ Te quedaste. Espera a los demás' : `Ronda ${e.r} de ${e.n}. Tienes ${e.s1}. Te ${21 - e.s1 === 1 ? 'falta 1' : 'faltan ' + (21 - e.s1)} para 21`;
  };
  return {};
})();
