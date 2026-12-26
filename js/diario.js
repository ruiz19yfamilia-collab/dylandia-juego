'use strict';
// 📅 Hoy: algo nuevo cada día. El reto del día (sale igual para todos porque se saca de la fecha), el álbum de sellos y las fechas especiales.
// Faltar un día nunca quita nada: los sellos se quedan esperando. Un reto nuevo es una fila en RETOS_DIA; una fecha especial, una fila en FECHAS.
// Lo de cada uno queda en guardado.diario = { dia, medalla, sello, sellos, cumple: [día, mes], fechas: { id: año } }.
const domingo = (a, mes, n) => { const d = new Date(a, mes - 1, 1); return 1 + (7 - d.getDay()) % 7 + (n - 1) * 7; }, sabado = (a, mes, n) => { const d = new Date(a, mes - 1, 1); return 1 + (6 - d.getDay() + 7) % 7 + (n - 1) * 7; }, ultimoSabado = (a, mes) => { const f = new Date(a, mes, 0); return f.getDate() - (f.getDay() + 1) % 7; };
const FECHAS = [ // de y a: [mes, día], o una función del año. adorno: los dibujos que se recogen alrededor del parque del centro
  { id: 'nuevo', ico: '🎆', nombre: 'Año Nuevo', de: [1, 1], a: [1, 2], dice: '¡Feliz año! Que este sea el mejor de todos.', adorno: ['🎆', '🎉', '🥳'], regalo: [100, 5] },
  { id: 'reyes', ico: '👑', nombre: 'Día de Reyes', de: [1, 6], a: [1, 7], dice: 'Los Reyes Magos te dejaron un regalo.', adorno: ['👑', '🐪', '⭐'], regalo: [60, 3] },
  { id: 'amistad14', ico: '💌', nombre: 'Día del cariño', de: [2, 14], a: [2, 14], dice: 'Dale un abrazo a alguien de tu familia.', adorno: ['💖', '💌', '🌹'], regalo: [60, 3] },
  { id: 'agua', ico: '💧', nombre: 'Día del Agua', de: [3, 22], a: [3, 22], dice: 'Cierra la llave mientras te cepillas.', adorno: ['💧', '🐟', '🌊'], regalo: [40, 2] },
  { id: 'tierra', ico: '🌎', nombre: 'Día de la Tierra', de: [4, 22], a: [4, 22], dice: 'Siembra algo o recoge una basurita hoy.', adorno: ['🌎', '🌱', '🌳'], regalo: [40, 2] },
  { id: 'nino', ico: '🧸', nombre: 'Día del Niño', de: y => [4, ultimoSabado(y, 4)], a: y => [4, ultimoSabado(y, 4)], dice: '¡Hoy es tu día! A jugar se dijo.', adorno: ['🧸', '🎈', '🍭'], regalo: [120, 6] },
  { id: 'mama', ico: '💐', nombre: 'Día de la Madre', de: y => [5, domingo(y, 5, 2)], a: y => [5, domingo(y, 5, 2)], dice: 'Dile a tu mamá cuánto la quieres.', adorno: ['💐', '🌷', '💖'], regalo: [60, 3] },
  { id: 'papa', ico: '👔', nombre: 'Día del Padre', de: y => [6, domingo(y, 6, 3)], a: y => [6, domingo(y, 6, 3)], dice: 'Invita a tu papá a una carrera.', adorno: ['👔', '🏆', '💙'], regalo: [60, 3] },
  { id: 'luna', ico: '🌙', nombre: 'Día de la Luna', de: [7, 20], a: [7, 20], dice: 'Un día como hoy, unas personas caminaron en la Luna.', adorno: ['🌙', '🚀', '👩‍🚀'], regalo: [40, 2] },
  { id: 'perro', ico: '🐶', nombre: 'Día del Perro', de: [8, 26], a: [8, 26], dice: 'Consiente a tu mascota.', adorno: ['🐶', '🦴', '🐾'], regalo: [40, 2] },
  { id: 'amigos', ico: '🤝', nombre: 'Amor y Amistad', de: y => [9, sabado(y, 9, 3)], a: y => [9, sabado(y, 9, 3)], dice: 'Juega hoy con un amigo.', adorno: ['🤝', '💛', '🍬'], regalo: [60, 3] },
  { id: 'disfraz', ico: '🎃', nombre: 'Fiesta de disfraces', de: [10, 28], a: [10, 31], dice: 'Ponte tu disfraz más chistoso.', adorno: ['🎃', '🍬', '🦇'], regalo: [80, 4] },
  { id: 'velitas', ico: '🕯️', nombre: 'Noche de las Velitas', de: [12, 7], a: [12, 8], dice: 'Prende una velita con tu familia y pide un deseo.', adorno: ['🕯️', '🏮', '✨'], regalo: [60, 3] },
  { id: 'navidad', ico: '🎄', nombre: 'Navidad', de: [12, 24], a: [12, 26], dice: '¡Feliz Navidad! Hay un regalo con tu nombre.', adorno: ['🎄', '🎁', '🔔'], regalo: [120, 6] },
  { id: 'fin', ico: '🎇', nombre: 'Fin de año', de: [12, 30], a: [12, 31], dice: 'Cuenta al revés con tu familia: ¡3, 2, 1!', adorno: ['🎇', '🍇', '🎉'], regalo: [80, 4] }
];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], REGALO_CUMPLE = [300, 15];
// El reto del día. pasos(azar) devuelve pasos de mision.js; medalla(M, e) dice cómo salió: 3 oro, 2 plata, 1 bronce
const RETOS_DIA = [
  { id: 'lluvia', ico: '🍬', nombre: 'Lluvia de dulces', texto: 'Recoge todos los que puedas en 75 segundos', pasos: z => { const [ico, que] = z.uno([['🍬', 'dulces'], ['🍓', 'fresas'], ['🎈', 'globos'], ['🧁', 'ponquecitos'], ['🌻', 'girasoles'], ['⭐', 'estrellas']]); return [{ t: 'junta', n: 26, ico, que, en: z.uno([[0, 0], [70, 70], [-70, 0]]), r: 58, g: z() * 6, seg: 75 }]; }, medalla: (M, e) => e.n >= 20 ? 3 : e.n >= 12 ? 2 : 1, meta: '🥇 20 · 🥈 12' },
  { id: 'vuelta', ico: '🏎️', nombre: 'Vuelta relámpago', texto: 'Busca un carro y pasa por los aros lo más rápido que puedas', pasos: z => { let [i, j] = [2 + z.n(4), 2 + z.n(4)]; const p = [], c = k => (k - 3.5) * 70; let d = z.n(4); const V = [[1, 0], [0, 1], [-1, 0], [0, -1]]; for (let k = 0; k < 9; k++) { const l = [d, (d + 1) % 4, (d + 3) % 4].filter(q => { const a = i + V[q][0], b = j + V[q][1]; return a >= 1 && b >= 1 && a <= 6 && b <= 6; }); d = z.uno(l); p.push([c(i) + V[d][0] * 35, c(j) + V[d][1] * 35]); i += V[d][0]; j += V[d][1]; } return [{ t: 'ruta', como: 'carro', p }]; }, medalla: (M, e) => M.fallos ? 1 : e.va < e.tope * .55 ? 3 : e.va < e.tope * .78 ? 2 : 1, meta: 'Entre más rápido, mejor medalla' },
  { id: 'preguntas', ico: '🦉', nombre: 'La ronda de preguntas', texto: 'Cinco personajes te esperan, cada uno con una pregunta', pasos: z => { const q = z.revuelve(['candil', 'coral', 'duna', 'pluma', 'rulo', 'nieve', 'rebote', 'sofi', 'bambu', 'nube', 'chispin']).slice(0, 5), T = z.revuelve(['acertijos', 'contrarios', 'intruso', 'acertijos', 'lectura']); return q.map((k, i) => { const P = RetosFamilia.pregunta(T[i], 1 + Math.floor(i / 2), 1 + z.n(1e5)); return { t: 'acertijo', q: k, en: [Math.cos(i * 1.4) * (22 + i * 9), 20 + Math.sin(i * 1.4) * (22 + i * 9)], x: `${P.t} ${P.p}`, op: P.op, ay: P.por || 'Léela otra vez con calma.' }; }); }, medalla: M => M.fallos ? M.fallos < 3 ? 2 : 1 : 3, meta: '🥇 sin equivocarte' },
  { id: 'memoria', ico: '🧠', nombre: 'Memoria de elefante', texto: 'Tres filas de dibujos, cada una más larga', pasos: z => { const l = z.revuelve(['🍎', '🚗', '🐶', '⭐', '🌙', '🎈', '🐸', '🍕', '⚽', '🌈']); return [4, 5, 6].map((n, i) => ({ t: 'orden', q: ['pluma', 'rebote', 'chispin'][i], en: [[10, 24], [34, 48], [-20, 48]][i], x: 'Míralos bien:', l: l.slice(i, i + n) })); }, medalla: M => M.fallos ? M.fallos < 3 ? 2 : 1 : 3, meta: '🥇 sin equivocarte' },
  { id: 'escondidos', ico: '🔎', nombre: 'Tres cosas perdidas', texto: 'Encuéntralas siguiendo el frío y el caliente', pasos: z => z.revuelve([['🔑', 'la llave'], ['🧦', 'la media'], ['🪀', 'el yoyo'], ['👓', 'las gafas'], ['🧩', 'la ficha'], ['🎒', 'la maleta']]).slice(0, 3).map(([ico, que], i) => { const c = [[0, 0], [70, 0], [0, 70]][i], a = z() * 6.28; return { t: 'busca', ico, que, en: [[c[0] + Math.cos(a) * 18, c[1] + Math.sin(a) * 18]], area: c }; }), medalla: M => M.seg < 75 ? 3 : M.seg < 140 ? 2 : 1, meta: '🥇 en menos de 75 segundos' }
];

const Diario = (() => {
  const MEDALLA = ['', '🥉', '🥈', '🥇'], PAGA = [0, 20, 35, 50]; let J, adornos = [], torta = null, soplada = false, t = 0, mira = 0;
  const hoy = () => new Date().toLocaleDateString('sv'), numero = (s = hoy()) => { const [a, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, d) / 864e5); };
  function datos() { const g = J.guardado; let d = g.diario; if (!d || typeof d !== 'object' || Array.isArray(d)) d = g.diario = {}; if (d.dia !== hoy()) { d.dia = hoy(); d.medalla = 0; d.sello = 0; d.adornos = []; } if (!Array.isArray(d.adornos)) d.adornos = []; d.sellos = Math.max(0, Math.floor(+d.sellos) || 0); if (!d.fechas || typeof d.fechas !== 'object') d.fechas = {}; return d; }
  // Suerte que sale de la fecha: todos los teléfonos sacan lo mismo
  function suerte(n) { let s = (n * 48271 + 11) % 2147483647; const z = () => (s = s * 16807 % 2147483647) / 2147483647; z(); z(); z.n = k => Math.floor(z() * k); z.uno = l => l[z.n(l.length)]; z.revuelve = l => l.map(v => [z(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]); return z; }
  const reto = (n = numero()) => RETOS_DIA[(n * 3 + Math.floor(n / 5)) % RETOS_DIA.length], pasos = (n = numero()) => reto(n).pasos(suerte(n)).map(p => ({ m: 'dilania', ...p }));

  // ---------- Fechas ----------
  const dato = (f, y) => typeof f === 'function' ? f(y) : f, dia365 = (m, d) => m * 100 + d;
  function fechas(cuando = new Date()) { const y = cuando.getFullYear(), k = dia365(cuando.getMonth() + 1, cuando.getDate()); return FECHAS.filter(f => k >= dia365(...dato(f.de, y)) && k <= dia365(...dato(f.a, y))); }
  function proxima() { const n = new Date(), base = new Date(n.getFullYear(), n.getMonth(), n.getDate()), l = []; for (const f of FECHAS) for (const y of [n.getFullYear(), n.getFullYear() + 1]) { const [m, d] = dato(f.de, y), q = Math.round((new Date(y, m - 1, d) - base) / 864e5); if (q > 0) l.push([q, f]); } return l.sort((a, b) => a[0] - b[0])[0]; }
  const miCumple = () => { const c = datos().cumple, n = new Date(); return Array.isArray(c) && c[0] === n.getDate() && c[1] === n.getMonth() + 1; };
  const cumplen = () => [...(miCumple() ? [J.guardado.nombre || 'Tú'] : []), ...[...Red.otros.values()].filter(o => o.cum).map(o => o.nombre)];

  // ---------- El reto ----------
  function jugar() {
    const R = reto(); ver('hoy', false); ver('menu', false); ver('hud', true); J.soltar(); Mision.empezar({ id: 'hoy', titulo: `Hoy: ${R.nombre}`, puntos: true, personas: Historia.personas, pasos: pasos(), alFin: terminar, alTocar: abrir, alSalir: () => J.aviso('📅 El reto de hoy te espera en Menú → Hoy') }); J.botones(); if (Ciudad.id !== 'dilania') Mision.viajar();
  }
  function terminar(e) {
    const d = datos(), M = Mision.activa, R = reto(), m = lim(R.medalla(M, e || {}), 1, 3), antes = d.medalla || 0; Mision.parar(); const paga = Math.max(0, PAGA[m] - PAGA[antes]), nuevo = !d.sello; if (m > antes) d.medalla = m; let extra = '';
    if (paga) J.ganar(paga); if (!antes) Niveles.sumar('hoy', 50); if (m === 3 && antes < 3) { J.guardado.diamantes = (J.guardado.diamantes || 0) + 1; extra = ' +1 💎'; } if (nuevo) extra += '. ' + sellar(); pintarBolsa(); J.guardar(); Sonido.fanfarria(); const o = J.vehiculo || J.jugador; estallido(o.x, o.y + 3, o.z, FIESTA, 40, 7);
    Dialogo.mostrar({ ico: MEDALLA[m], nombre: `¡Medalla de ${['', 'bronce', 'plata', 'oro'][m]}!`, texto: `${paga ? `+${paga} 🪙${extra}` : m === antes ? 'Igualaste tu medalla de hoy.' : `Tu mejor medalla de hoy es ${MEDALLA[antes]}`}${m < 3 ? ' ¿Vas por el oro?' : ' ¡Mañana hay otro reto!'}`, ops: m < 3 ? [['🔁 Otra vez', jugar, 'activa'], ['Listo']] : [['¡Genial!', null, 'activa']] });
  }
  // Un sello por día. A los 4 y a los 7 hay regalo, y empieza otra página del álbum
  function sellar() { const d = datos(); d.sello = 1; d.sellos++; const k = d.sellos % 7; if (k === 4) { J.guardado.diamantes = (J.guardado.diamantes || 0) + 3; return '¡4 sellos! +3 💎'; } if (!k) { J.ganar(150); J.guardado.diamantes = (J.guardado.diamantes || 0) + 7; return '¡Página completa! +150 🪙 +7 💎'; } return `Sello ${k} de 7`; }

  // ---------- Adornos de la fecha en la ciudad ----------
  const ADORNOS_DIA = 16, PAGA_ADORNO = 2, PAGA_TODOS = [30, 3]; // recogerlos todos da monedas y diamantes, una vez al día
  function quitarAdornos() { adornos.forEach(Mision.quitar); adornos = []; if (torta) { Mision.quitar(torta); torta = null; } }
  function adornar() {
    quitarAdornos(); if (Ciudad.id !== 'dilania') return; const l = fechas(), c = cumplen(), que = c.length ? ['🎈', '🎂', '🎉', '🎁'] : l.length ? l[0].adorno : null; soplada = false; if (!que) return;
    const ya = datos().adornos; // van a la altura de la mano, por la acera del parque, cada uno en su rayito de luz
    for (let i = 0; i < ADORNOS_DIA; i++) { if (ya.includes(i)) continue; const k = i % 4 * 13 - 19.5, [x, z, y] = Mision.libre(...[[k, -27], [27, k], [-k, 27], [-27, -k]][i >> 2], 1.2, true), g = new THREE.Group(), s = cartel(que[i % que.length], 2.3), h = Mision.luz(0, 0, 0, 0xffe27a, .8); h.scale.y = .12; s.position.y = 1.9; g.add(s, h); g.position.set(x, y, z); g.userData.i = i; g.userData.ico = que[i % que.length]; J.escena.add(g); adornos.push(g); } if (c.length) ponerTorta();
  }
  function recoger(g) {
    const d = datos(), p = g.position; if (d.adornos.includes(g.userData.i)) return; d.adornos.push(g.userData.i); adornos.splice(adornos.indexOf(g), 1); estallido(p.x, p.y + 2, p.z, FIESTA, 12, 4); Mision.quitar(g); J.ganar(PAGA_ADORNO);
    if (d.adornos.length < ADORNOS_DIA) { Sonido.estrella(); J.aviso(`${g.userData.ico} ¡${d.adornos.length} de ${ADORNOS_DIA}! +${PAGA_ADORNO} 🪙`); } else { J.ganar(PAGA_TODOS[0]); J.guardado.diamantes = (J.guardado.diamantes || 0) + PAGA_TODOS[1]; pintarBolsa(); Sonido.fanfarria(); J.aviso(`🎉 ¡Los recogiste todos! +${PAGA_TODOS[0]} 🪙 y +${PAGA_TODOS[1]} 💎`); } J.guardar();
  }
  function ponerTorta() { // una torta gigante con velas junto al parque del centro
    const [x, z, y] = Mision.libre(12, 26, 3, true), p = [[3, 1.4, .7, 0xff9fc6], [2.3, 1.2, 2, 0xfff6e2], [1.6, 1.1, 3.15, 0x9fe0ff]].flatMap(([R, h, Y, c]) => [{ g: new THREE.CylinderGeometry(R, R, h, 30), p: [0, Y, 0], c }, ...Array.from({ length: 12 }, (_, i) => bola(R * .15, Math.sin(i * .5236) * R * .94, Y + h / 2, Math.cos(i * .5236) * R * .94, 0xffffff, 1))]); for (let i = 0; i < 5; i++) p.push({ g: new THREE.CylinderGeometry(.09, .09, .8, 8), p: [Math.sin(i * 1.257) * .9, 4.1, Math.cos(i * 1.257) * .9], c: [0xee4266, 0x3a86ff, 0xffd23f, 0x2fbf71, 0x9b5de5][i] });
    torta = new THREE.Group(); const m = new THREE.Mesh(juntar(p), matMate); m.castShadow = true; torta.add(m); const f = new THREE.Group(); for (let i = 0; i < 5; i++) { const s = cartel('🔥', .55); s.position.set(Math.sin(i * 1.257) * .9, 4.75, Math.cos(i * 1.257) * .9); f.add(s); } torta.add(f); torta.userData.f = f; torta.position.set(x, y, z); J.escena.add(torta); Ciudad.arboles.push({ x, z, r: 3 });
  }
  const CANCION = [[392, 0, .3], [392, .3, .2], [440, .55, .5], [392, 1.1, .5], [523, 1.65, .5], [494, 2.2, .9], [392, 3.3, .3], [392, 3.6, .2], [440, 3.85, .5], [392, 4.4, .5], [587, 4.95, .5], [523, 5.5, .9], [392, 6.6, .3], [392, 6.9, .2], [784, 7.15, .5], [659, 7.7, .5], [523, 8.25, .5], [494, 8.8, .5], [440, 9.35, .8], [698, 10.4, .3], [698, 10.7, .2], [659, 10.95, .5], [523, 11.5, .5], [587, 12.05, .5], [523, 12.6, 1.1]];
  function celebrar() {
    if (soplada || !torta) return; soplada = true; const q = cumplen().join(' y '), T = torta, p = T.position, d = datos(), mio = miCumple(); Sonido.melodia(CANCION);
    Cine.empezar({ seg: 14.5, camara: Cine.vuelta(p.x, p.y + 2.8, p.z, 11, 3, 0, 5), textos: [[0, '🎂', '', `¡Feliz cumpleaños, ${q}!`], [6.5, '🎶', '', '¡Que los cumplas feliz!'], [11.5, '🌬️', '', '¡Pide un deseo y sopla las velas!']], paso(dt, s) { if (s > 13 && T.userData.f.visible) { T.userData.f.visible = false; Sonido.salto(); Sonido.publico(1); } if (Math.random() < .3) estallido(p.x + al(-6, 6), p.y + al(5, 9), p.z + al(-6, 6), FIESTA, 5, 3); }, fin() {
      if (!mio) return J.aviso(`🎉 ¡Dale un abrazo a ${q}!`); const y = new Date().getFullYear(); if (d.fechas.cumple === y) return J.aviso('🎂 ¡Feliz cumpleaños!'); d.fechas.cumple = y; J.ganar(REGALO_CUMPLE[0]); J.guardado.diamantes = (J.guardado.diamantes || 0) + REGALO_CUMPLE[1]; pintarBolsa(); J.guardar(); Sonido.fanfarria(); Dialogo.mostrar({ ico: '🎁', nombre: `¡Feliz cumpleaños, ${J.guardado.nombre || 'campeón'}!`, texto: `Todo Dylandia te hizo un regalo: +${REGALO_CUMPLE[0]} 🪙 y +${REGALO_CUMPLE[1]} 💎`, ops: [['¡Gracias!', null, 'activa']] }); } });
  }
  function paso(dt) {
    t += dt; if (!J.jugando) return; if ((mira -= dt) < 0) { mira = 3; const clave = Ciudad.id + hoy() + cumplen().join(); if (clave !== paso.clave) { paso.clave = clave; adornar(); saludo(); } }
    { const o = J.vehiculo || J.jugador, r = J.vehiculo ? 3.6 : 2; for (const g of [...adornos]) { const s = g.children[0], q = 2.3 * (1 + Math.sin(t * 4 + g.userData.i) * .08); s.position.y = 1.9 + Math.sin(t * 2.2 + g.userData.i) * .22; s.scale.set(q, q, 1); if (Math.hypot(o.x - g.position.x, o.z - g.position.z) < r && Math.abs((o.y || 0) - g.position.y) < 3) recoger(g); } } if (torta) { const o = J.jugador; torta.userData.f.children.forEach((s, i) => s.scale.setScalar(.55 + Math.sin(t * 12 + i) * .06)); if (!soplada && !J.vehiculo && !Mision.ocupado() && Math.hypot(o.x - torta.position.x, o.z - torta.position.z) < 6) celebrar(); }
  }
  function saludo() { const c = cumplen(), l = fechas(), k = c.join() + (l[0] ? l[0].id : ''); if (!k || k === saludo.ya || Ciudad.id !== 'dilania') return; saludo.ya = k; setTimeout(() => { if (Mision.ocupado()) return; Sonido.fanfarria(); J.aviso(c.length ? `🎂 ¡Hoy cumple ${c.join(' y ')}! Hay torta en el centro` : `${l[0].ico} ¡${l[0].nombre}! Recoge los dibujos del parque y abre tu regalo en Menú → Hoy`); if (torta && !destino) irHacia({ x: torta.position.x, z: torta.position.z, ico: '🎂', nombre: 'La torta' }); }, 2600); }

  // ---------- La pantalla ----------
  const nodo7 = (e, x = '', c = '') => { const q = document.createElement(e); if (x) q.textContent = x; if (c) q.className = c; return q; }, porCobrar = () => fechas().filter(f => datos().fechas[f.id] !== new Date().getFullYear());
  const botonMenu = () => { const d = datos(), n = !d.medalla || porCobrar().length > 0; $('n-hoy').textContent = porCobrar().length ? '¡Hay un regalo!' : d.medalla ? `Reto de hoy ${MEDALLA[d.medalla]}` : '¡Reto nuevo!'; $('b-hoy').classList.toggle('nuevo', n); };
  function abrir() { J.soltar(); ver('menu', false); pintar(); ver('hoy', true); }
  function pintar() {
    const d = datos(), R = reto(), n = new Date(), l = fechas(); $('ho-fecha').textContent = `📅 ${n.getDate()} de ${MESES[n.getMonth()]}`; $('ho-reto-ico').textContent = R.ico; $('ho-reto').textContent = R.nombre; $('ho-que').textContent = R.texto; $('ho-meta').textContent = d.medalla ? `Tu medalla: ${MEDALLA[d.medalla]}` : R.meta; $('ho-jugar').textContent = d.medalla ? '🔁 Jugar otra vez' : '▶ ¡Jugar!';
    const k = d.sellos % 7, lleno = d.sellos > 0 && !k && d.sello ? 7 : k; $('ho-sellos').replaceChildren(...Array.from({ length: 7 }, (_, i) => nodo7('i', i < lleno ? '🌟' : i === 3 ? '💎' : i === 6 ? '🎁' : String(i + 1), i < lleno ? 'si' : ''))); $('ho-sellos-t').textContent = d.sello ? '¡Ya tienes el sello de hoy!' : 'Haz el reto de hoy y gana un sello';
    const F = $('ho-fiesta'); F.replaceChildren(); const pon = (ico, tit, txt, bot, f) => { const q = nodo7('div', '', 'fecha'), s = nodo7('span'); s.append(nodo7('b', tit), nodo7('small', txt)); q.append(nodo7('em', ico), s); if (bot) { const b = nodo7('button', bot, 'ficha boton'); b.onclick = f; q.append(b); } F.append(q); };
    for (const f of l) { const ya = d.fechas[f.id] === n.getFullYear(); pon(f.ico, `¡Hoy es ${f.nombre}!`, f.dice, ya ? '' : '🎁 Abrir', () => { d.fechas[f.id] = n.getFullYear(); J.ganar(f.regalo[0]); J.guardado.diamantes = (J.guardado.diamantes || 0) + f.regalo[1]; pintarBolsa(); J.guardar(); Sonido.compra(); Sonido.fanfarria(); pintar(); $('ho-fecha').textContent = `🎁 ¡+${f.regalo[0]} 🪙 y +${f.regalo[1]} 💎!`; }); }
    if (!l.length) { const [q, f] = proxima(); pon(f.ico, f.nombre, q === 1 ? '¡Es mañana! Habrá regalo' : `Faltan ${q} días. Habrá regalo`); }
    const c = d.cumple; pon('🎂', c ? miCumple() ? '¡Hoy es tu cumpleaños!' : `Tu cumpleaños: ${c[0]} de ${MESES[c[1] - 1]}` : '¿Cuándo cumples años?', c ? miCumple() ? 'Busca la torta en el centro de Dylandia' : 'Ese día habrá fiesta en la ciudad' : 'Dinos el día y te hacemos una fiesta', c ? '✏️' : 'Decir', escoger);
  }
  function escoger() { // el cumpleaños: solo día y mes, y se queda en la partida
    const d = datos(), c = d.cumple || [1, 1], F = $('ho-fiesta'), q = nodo7('div', '', 'fecha escoge'), a = nodo7('select'), b = nodo7('select'), ok = nodo7('button', '✅ Listo', 'ficha boton'); a.setAttribute('aria-label', 'Día'); b.setAttribute('aria-label', 'Mes'); for (let i = 1; i < 32; i++) a.append(new Option(i, i)); MESES.forEach((m, i) => b.append(new Option(m, i + 1))); a.value = c[0]; b.value = c[1]; q.append(nodo7('em', '🎂'), a, nodo7('span', 'de'), b, ok); F.replaceChildren(q);
    ok.onclick = () => { d.cumple = [Math.min(+a.value, new Date(2024, +b.value, 0).getDate()), +b.value]; J.guardar(); Sonido.compra(); pintar(); };
  }
  return { reto, pasos, numero, fechas, proxima, suerte, datos, abrir, jugar, paso, botonMenu, adornar, celebrar, miCumple, cumplen, sellar, MEDALLA, preparar(j) { J = j; $('b-hoy').onclick = abrir; $('ho-cerrar').onclick = () => { ver('hoy', false); J.botones(); }; $('ho-jugar').onclick = () => { Sonido.aro(); jugar(); }; } };
})();
