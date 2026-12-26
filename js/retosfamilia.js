'use strict';
// 🧠 Retos en familia: pensar juntos, por invitación. El servidor lleva los turnos (reglas.js); aquí se arman las preguntas y se dibujan.
// La pregunta sale de los bancos de retos.js y juegos.js con un número al azar (s) que es igual para todos: así ven lo mismo sin mandarla por la red.
// La opción 0 siempre es la correcta y se barajan al mostrarlas.
const RetosFamilia = (() => {
  let E = null, clave = '', num = 1, listo = false, botones = [], fase = ''; const yo = () => Red.yo(), panel = 'retofam';
  const nombre = id => id === yo() ? 'Tú' : (Red.otros.get(id) || {}).nombre || '…', el = (t, txt, c = '') => Object.assign(document.createElement(t), { textContent: txt, className: c });
  const conNombre = t => t.replace(/\{n\}/g, (window.JUEGO && JUEGO.guardado.nombre) || 'Campeón');
  function mezclar(l, s) { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { s = (s * 48271 + 11) % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const FIGURAS = ['🐶', '🍎', '🚗', '⭐', '🎈', '🌵', '🐟', '⚽', '🍕', '🦋', '🎁', '🌙', '🐸', '🍓', '🚀', '👑'], VER_FILA = 7; // segundos que se ve la fila
  const IGUALES = [['¿Qué comemos hoy?', '🍕 Pizza', '🍔 Hamburguesa', '🌮 Tacos'], ['¿A dónde vamos de paseo?', '🏖️ La playa', '⛰️ La montaña', '🎡 El parque'], ['Una mascota para la casa', '🐶 Perro', '🐱 Gato', '🐹 Hámster'], ['El mejor postre', '🍦 Helado', '🍰 Torta', '🍫 Chocolate'], ['Un superpoder', '🦅 Volar', '👻 Ser invisible', '⚡ Ser muy rápido'], ['¿Qué carro llevamos?', '🏎️ Uno de carreras', '🚐 Uno grande', '🛸 Uno que vuele'], ['El mejor momento del día', '🌅 La mañana', '☀️ La tarde', '🌙 La noche'], ['¿Qué hacemos en la lluvia?', '🎬 Ver una peli', '💦 Saltar charcos', '🎲 Jugar en la mesa'], ['Un color para la casa', '🔵 Azul', '🟢 Verde', '🟡 Amarillo'], ['Un instrumento', '🥁 Batería', '🎸 Guitarra', '🎹 Piano'], ['Un animal gigante', '🐘 Elefante', '🐋 Ballena', '🦕 Dinosaurio'], ['¿Quién es más divertido?', '🤡 Un payaso', '🐵 Un mono', '🦜 Un loro'], ['Una fruta', '🍓 Fresa', '🍌 Banano', '🥭 Mango'], ['¿Qué deporte jugamos?', '⚽ Fútbol', '🏀 Baloncesto', '🏊 Natación'], ['Un viaje', '🚀 Al espacio', '🌊 Al fondo del mar', '🌴 A la selva'], ['El mejor desayuno', '🥞 Panqueques', '🍳 Huevos', '🥣 Cereal'], ['Un disfraz', '🏴‍☠️ Pirata', '🤖 Robot', '🧙 Mago'], ['¿Qué construimos?', '🏰 Un castillo', '🚢 Un barco', '🌳 Una casa en el árbol']];
  const BANCO = {
    // Una fila de dibujos que se esconde; luego se pregunta por uno
    memoria: (n, s) => { const l = mezclar(FIGURAS, s), fila = l.slice(0, 4 + n), k = s % fila.length, sigue = n > 0 && s % 2 === 1 && k < fila.length - 1, buena = fila[sigue ? k + 1 : k], otras = fila.filter(q => q !== buena && !(sigue && q === fila[k])); return { fila, t: '¿Se acuerdan de la fila?', p: sigue ? `¿Qué dibujo iba justo después de ${fila[k]}?` : `¿Qué dibujo iba de ${k === fila.length - 1 ? 'último' : ['primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto'][k]}?`, op: [buena, ...mezclar(otras, s + 7).slice(0, 2), l[10]], emojis: true }; },
    igual: (n, s) => { const [t, ...op] = IGUALES[s % IGUALES.length]; return { t, p: 'Toca tu favorita, ¡sin decir nada!', op }; },
    lectura: (n, s) => { const [h, p, ...op] = LECTURAS[n][s % LECTURAS[n].length]; return { t: conNombre(h), p, op }; },
    acertijos: (n, s) => { const [t, ...op] = ACERTIJOS[n][s % ACERTIJOS[n].length]; return { t, p: n < 2 ? '¿Qué es?' : 'Piénsenlo bien, tiene truco', op }; },
    contrarios: (n, s) => { const [t, ...op] = CONTRARIOS[n][s % CONTRARIOS[n].length]; return { t, p: '¿Cuál es su contrario?', op, grande: true }; },
    verdad: (n, s) => { const [t, v, por] = VERDADES[n][s % VERDADES[n].length], op = ['👍 Verdad', '👎 Mentira']; return { t, p: '¿Es verdad o es mentira?', op: v ? op : op.reverse(), por }; },
    intruso: (n, s) => { const [g, b, por] = INTRUSOS[n][s % INTRUSOS[n].length]; return { t: 'Cuatro van juntos y uno se coló.', p: '¿Quién es el intruso?', op: [b, ...[...new Intl.Segmenter('es').segment(g)].map(q => q.segment)], por: 'Porque ' + por + '.', emojis: true }; }
  };
  const pregunta = (tipo, nivel, s) => BANCO[tipo](nivel - 1, s);
  // Detectives: a cada uno le toca una pista distinta
  const RASGO = [['🐶 perro', '🐱 gato', '🐰 conejo', '🐸 rana'], ['🎩 sombrero', '🧢 gorra', '👑 corona'], ['🚗 rojo', '🚙 azul', '🚕 amarillo']], PISTA = [q => `Era: ${q}`, q => `En la cabeza llevaba: ${q}`, q => `Se fue en un carro: ${q}`];
  const pistasMias = (ids, id, r) => { const l = [...ids].sort((a, b) => a - b), i = l.indexOf(id), n = l.length; if (i < 0) return []; const k = (i + r) % n; return n >= 3 ? [k % 3] : [0, 1, 2].filter(q => q % n === k); };
  const sospechoso = q => q.map((v, i) => RASGO[i][v].split(' ')[0]).join('');

  const manda = (v, l = 1) => Red.enviar({ t: 'resp', r: E.r, v, l });
  function armar() { // una pregunta nueva
    const z = $('rf-zona'), id = E.j; botones = []; listo = false; fase = ''; num = 1; z.replaceChildren(); z.className = ''; $('rf-texto').className = ''; $('rf-pregunta').textContent = ''; $('rf-pie').textContent = ''; $('rf-pie').className = '';
    if (id === 'r_suma') {
      $('rf-texto').textContent = `Entre todos deben sumar ${E.q.meta}.`; $('rf-pregunta').textContent = `Son ${E.q.n} números del 1 al 9. ` + (E.q.no ? `El ${E.q.no} está prohibido. ` : '') + (E.q.dif ? 'Nadie puede repetir número. ' : '') + '¡Hablen entre ustedes!';
      z.className = 'suma'; const n = el('b', '1'), cambia = k => { if (E.f !== 'piensa') return; num = Math.max(1, Math.min(9, num + k)); n.textContent = num; listo = false; Sonido.tono(num); manda(num, 0); }, b = (t, f, c) => { const q = el('button', t, c); q.onclick = f; return q; };
      z.append(b('−', () => cambia(-1), 'ficha boton'), n, b('+', () => cambia(1), 'ficha boton'), b('✅ ¡Listo!', () => { if (E.f !== 'piensa') return; listo = !listo; Sonido.aro(); manda(num, listo ? 1 : 0); }, 'grande')); return;
    }
    if (id === 'r_orden') { z.className = 'suma'; const n = el('b', (E.q.m[yo()] || [0, '…'])[1]), b = el('button', '👆 ¡Sigo yo!', 'grande'); n.id = 'rf-num'; b.onclick = () => { if (E.f === 'piensa') { Sonido.aro(); manda(0); } }; z.append(n, b); $('rf-texto').textContent = 'Este es tu número. Digan los suyos y toquen el botón del menor al mayor.'; if (E.q.nivel > 2) $('rf-pregunta').textContent = '¡Ojo! Primero hay que sumar.'; return; }
    let q; if (id === 'r_pistas') { q = { t: '¿Quién se comió el pastel?', p: '', op: E.q.op.map(sospechoso), emojis: true }; } else if (id === 'r_memoria' || id === 'r_igual') q = pregunta(id.slice(2), E.q.nivel, E.q.s); else q = pregunta(E.q.tipo, id === 'r_saber' ? Math.max(1, Math.min(4, Retos.nivel(E.q.tipo) || 1)) : E.q.nivel, E.q.s);
    z.dataset.por = q.por || ''; z.dataset.bien = q.op[0]; z.dataset.fila = q.fila ? q.fila.join(' ') : ''; z.dataset.p = q.p; $('rf-texto').textContent = q.t; if (q.grande) $('rf-texto').className = 'gigante'; $('rf-pregunta').textContent = q.p; z.className = 'opciones' + (q.emojis ? ' cortas' : '');
    for (const [i, o] of mezclar(q.op.map((t, i) => [i, t]), E.q.s)) { const b = el('button', o, 'opcion' + (q.emojis ? ' dibujo' : '')), v = el('i', '', 'votos'); b.append(v); b.onclick = () => { if (E.f !== 'piensa' || (id === 'r_saber' && E.v.some(w => w[0] === yo()))) return; Sonido.aro(); manda(i); }; z.append(b); botones.push([i, b, v]); }
  }
  function pintar() {
    const f = Reglas.ficha(E.j), equipo = !!f.equipo, mio = E.v.find(q => q[0] === yo()), muestra = E.f === 'muestra', ids = E.p.map(q => q[0]);
    $('rf-titulo').textContent = `${f.ico} ${f.nombre} · ${E.r} de ${E.n}`; $('rf-reloj').textContent = muestra ? '' : `⏱️ ${E.s}`; $('rf-marca').textContent = equipo ? `Entre todos: ${'🟢'.repeat(E.b)}${'⚪'.repeat(Math.max(0, E.meta - E.b))}` : [...E.p].sort((a, b) => b[1] - a[1]).map(([id, n]) => `${nombre(id)} ${n}`).join(' · ');
    if (E.j === 'r_pistas') $('rf-pregunta').textContent = `🔎 Tu pista${ids.length < 3 ? 's' : ''}: ${pistasMias(ids, yo(), E.r).map(i => PISTA[i](RASGO[i][E.q.op[0][i]])).join('. ')}. ¡Cuéntala, que cada uno tiene otra!`;
    const fila = $('rf-zona').dataset.fila, mira = E.j === 'r_memoria' && E.f === 'piensa' && E.s > f.dura - VER_FILA; if (E.j === 'r_memoria') { $('rf-texto').textContent = mira || muestra ? fila : '¿Se acuerdan de la fila?'; $('rf-texto').className = mira || muestra ? 'fila-f' : ''; $('rf-pregunta').textContent = mira ? '👀 ¡Mírenla bien! Ya se va a esconder' : $('rf-zona').dataset.p; $('rf-zona').style.visibility = mira ? 'hidden' : ''; } else $('rf-zona').style.visibility = '';
    const buena = E.j === 'r_igual' ? (E.ok ? E.q.van : -1) : 0;
    for (const [i, b, v] of botones) {
      const l = E.v.filter(q => q[1] === i && ((equipo && E.j !== 'r_igual') || muestra || q[0] === yo())); v.replaceChildren(...l.map(([id]) => { const c = el('u', nombre(id).slice(0, 1).toUpperCase()); c.style.background = Red.tinte(id); return c; })); b.classList.toggle('mia', !!mio && mio[1] === i); b.classList.toggle('bien', muestra && i === buena); b.classList.toggle('mal', muestra && i !== buena && E.j !== 'r_igual' && !!mio && mio[1] === i); b.disabled = muestra;
    }
    if (E.j === 'r_suma') { $('rf-gente').replaceChildren(...ids.map(id => { const q = E.v.find(w => w[0] === id), c = el('span', `${nombre(id)}: ${id === yo() ? num : q ? q[1] : 1}${q && q[2] ? ' ✅' : ''}`); c.style.borderColor = Red.tinte(id); return c; })); const m = $('rf-zona').querySelector('.grande'); if (m) { listo = !!(mio && mio[2]); m.textContent = listo ? '⏳ Esperando…' : '✅ ¡Listo!'; } }
    else if (E.j === 'r_orden') { $('rf-gente').replaceChildren(...ids.map(id => { const q = E.v.find(w => w[0] === id), c = el('span', `${nombre(id)}${q ? `: ${(E.q.m[id] || [''])[0]} ✅` : muestra ? `: ${(E.q.m[id] || [''])[0]}` : ' 🤔'}`); c.style.borderColor = Red.tinte(id); return c; })); const m = $('rf-zona').querySelector('.grande'); if (m) { m.disabled = muestra || !!mio; m.textContent = mio ? '✅ ¡Ya!' : '👆 ¡Sigo yo!'; } }
    else $('rf-gente').replaceChildren();
    const pie = $('rf-pie'); if (muestra) { if (fase !== 'muestra') { const bien = equipo ? E.ok : !!mio && mio[1] === 0, por = $('rf-zona').dataset.por; pie.className = bien ? 'bien' : 'mal'; bien ? Sonido.fanfarria() : Sonido.no(); pie.textContent = (E.j === 'r_igual' ? bien ? '💞 ¡Pensaron igual!' : '😄 ¡Cada uno piensa distinto, y está bien!' : E.j === 'r_orden' && !bien ? '🔢 Casi. ¡La próxima sale!' : bien ? equipo ? '🎉 ¡Lo lograron juntos! ' : '🎉 ¡Muy bien! ' : E.j === 'r_suma' ? `Se acabó el tiempo. ¡La próxima sale!` : `Era: ${$('rf-zona').dataset.bien}. `) + (E.j === 'r_suma' || E.j === 'r_igual' || E.j === 'r_orden' ? '' : por || ''); } }
    else { pie.className = ''; const faltan = ids.filter(id => !E.v.some(q => q[0] === id && (E.j !== 'r_suma' || q[2]))); pie.textContent = E.j === 'r_orden' ? E.av ? `🙃 ${E.av === yo() ? 'Te adelantaste' : nombre(E.av) + ' se adelantó'}. ¡Empiecen otra vez! (${E.q.falla} de 3)` : mio ? `⏳ Falta ${faltan.map(nombre).join(', ')}` : '¿Quién tiene el número más pequeño?' : E.j === 'r_igual' && mio ? `⏳ Falta ${faltan.map(nombre).join(', ')}` : E.j === 'r_suma' ? E.av === 'sale' ? '👋 Alguien salió. ¡Hay una suma nueva!' : E.av === 'no' ? `🚫 El ${E.q.no} está prohibido. ¡Cámbienlo!` : E.av === 'rep' ? '🙃 Hay números repetidos. ¡Cambien uno!' : E.av ? `Van ${E.av}. ¡Ajusten sus números!` : 'Cuando estén de acuerdo, todos tocan «Listo»' : !mio ? equipo ? 'Hablen y toquen todos la misma respuesta' : 'Lee con calma: no gana el más rápido' : faltan.length ? `⏳ Falta ${faltan.map(nombre).join(', ')}` : equipo ? '🤔 No todos piensan igual. ¡Pónganse de acuerdo!' : ''; }
    fase = E.f;
  }
  return {
    get activo() { return !!E; }, pregunta, pistasMias, RASGO, IGUALES,
    recibir(m) { E = { ...m, p: m.p || [], v: m.v || [] }; const k = m.sala + '.' + m.r + '.' + m.ini + '.' + (m.q && m.q.n || 0); if (k !== clave) { clave = k; armar(); } ver(panel, true); pintar(); },
    cerrar() { E = null; clave = ''; ver(panel, false); }
  };
})();
