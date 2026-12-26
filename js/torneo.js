'use strict';
// 🏆 El Gran Torneo: pruebas de patio, una tras otra. Hay catorce y cada torneo salen distintas. Este archivo es el árbitro: lleva las etapas, los puntos y a los robots que completan el grupo.
// Lo usan el servidor (con amigos) y el teléfono (cuando se juega solo). El mapa está en patio.js y cómo se juega cada prueba, en pruebas3d.js.
// Regla de la casa: nadie se cae al vacío ni sale lastimado. Quien falla queda «fuera de la ronda», mira desde la tribuna y vuelve en la siguiente.
const Torneo = (() => {
  const reglas = typeof module !== 'undefined' ? require('./reglas.js') : Reglas;
  // dura: segundos para jugar. orden: si los tres primeros en llegar ganan puntos extra. mano: qué se hace con las manos; dos pruebas seguidas nunca piden lo mismo
  const PRUEBAS = {
    luz: { ico: '🚦', nombre: 'Luz roja, luz verde', como: 'Avanza cuando el robot esté de espaldas. Cuando se voltee, ¡quieto como estatua! Llega a la línea amarilla', dura: 62, orden: true, mano: 'correr' },
    galleta: { ico: '🍪', nombre: 'La galleta', como: 'Escoge una figura y sácala con el dedo, sin salirte de la línea. ¡Despacio, que se parte!', dura: 75, orden: true, mano: 'dibujar' },
    cuerda: { ico: '🪢', nombre: 'Tira y afloja', como: 'Toca ¡JALA! cuando la aguja llegue a lo verde. ¡El equipo que se quede sin piso cae a las pelotas!', dura: 48, mano: 'ritmo' },
    canicas: { ico: '🔵', nombre: 'Canicas', como: 'El robot esconde canicas en la mano. ¿Son par o impar? Termina con más canicas que él', dura: 70, mano: 'pensar' },
    puente: { ico: '🌉', nombre: 'Puente de cristal', como: 'En cada fila un cristal aguanta y el otro no. ¡Salta, mira cuál brilla y acuérdate!', dura: 85, orden: true, mano: 'saltar' },
    grupos: { ico: '🎠', nombre: 'El carrusel', como: 'Cuando pare la música sale un número. ¡Corre a una casita donde queden justo esos jugadores!', dura: 66, mano: 'correr' },
    lazo: { ico: '🤸', nombre: 'El lazo gigante', como: 'Cruza el puente y salta cada vez que pase el lazo. ¡Cuidado con el hueco!', dura: 70, orden: true, mano: 'saltar' },
    pintura: { ico: '🎨', nombre: 'La gran pintada', como: 'Camina y pinta el piso de tu color. ¡También encima de los demás! Los baldes pintan mucho más', dura: 45, mano: 'correr' },
    globo: { ico: '🎈', nombre: 'Infla el globo', como: 'Deja apretado para inflar y suelta antes de que reviente. Mientras más grande, más puntos', dura: 60, orden: true, mano: 'aguantar' },
    baile: { ico: '🕺', nombre: 'Copia el baile', como: 'Mira los pasos del robot bailarín. Después, desliza el dedo hacia los mismos lados', dura: 75, orden: true, mano: 'memoria' },
    plato: { ico: '🛸', nombre: 'El plato gigante', como: 'Es en equipo: caminen al lado que está más alto para que no se incline. ¡Ojo con las frutas que caen!', dura: 48, mano: 'equilibrio' },
    colores: { ico: '🌈', nombre: 'Piso de colores', como: 'Lee bien el letrero y corre a ese color. ¡Las otras baldosas se hunden!', dura: 62, mano: 'leer' },
    resortera: { ico: '🎯', nombre: 'La resortera', como: 'Estira hacia atrás con el dedo, apunta y suelta. ¡Tumba los blancos! Los que se mueven valen más', dura: 55, orden: true, mano: 'apuntar' },
    final: { ico: '👑', nombre: 'La corona', como: 'Cruza la primera parte saltando en un pie, esquiva a los robots y agarra la corona', dura: 80, orden: true, mano: 'saltar' }
  };
  // Las sorpresas: cambian un poquito la prueba, para que nunca sea igual. [id, dibujo, qué cambia]
  const SORPRESAS = {
    luz: [['hielo', '🧊', 'Piso de hielo: frena antes, porque te deslizas'], ['amague', '🤪', 'El robot hace amagos. ¡No te asustes!']],
    galleta: [['gira', '🌀', 'La galleta da vueltas despacito'], ['parpadea', '👻', 'La línea aparece y desaparece. ¡Acuérdate!']],
    cuerda: [['jabon', '🧼', 'Cuerda enjabonada: todo se mueve más rápido'], ['loca', '🤹', 'Lo verde cambia de lugar con cada jalón']],
    canicas: [['oro', '🌟', 'La canica dorada vale por dos. ¡Cuéntala bien!'], ['bailan', '💃', 'Las canicas no se quedan quietas']],
    puente: [['memoria', '🧠', 'El camino bueno se prende una sola vez, al empezar'], ['luna', '🌙', 'Gravedad de luna: saltas altísimo']],
    grupos: [['mareo', '😵', 'Sales mareado del carrusel'], ['noche', '🌃', '¡Se fue la luz!']],
    lazo: [['luna', '🌙', 'Gravedad de luna: saltas altísimo'], ['loco', '🥴', 'El lazo cambia de ritmo a cada vuelta']],
    pintura: [['lluvia', '🪣', 'Hay el doble de baldes de pintura'], ['hielo', '🧊', 'Piso de hielo: te deslizas']],
    globo: [['mudo', '🤫', 'El globo no tiembla antes de reventar. ¡Mira su color!'], ['gigante', '🐘', 'Globos gigantes: aguantan mucho más']],
    baile: [['espejo', '🪞', '¡Al revés! Haz siempre el lado contrario'], ['rapido', '⚡', 'El robot baila más rápido']],
    plato: [['jabon', '🧼', 'El plato está enjabonado'], ['lluvia', '🍉', 'Lluvia de frutas: caen muchas más']],
    colores: [['hielo', '🧊', 'Piso de hielo: te deslizas'], ['pocas', '🔍', 'Hay muy poquitas baldosas buenas']],
    resortera: [['viento', '💨', 'Sopla el viento: la pelota se va de lado'], ['luna', '🌙', 'Gravedad de luna: la pelota flota']],
    final: [['gigantes', '🐘', 'Los guardianes son gigantes, pero lentos'], ['hielo', '🧊', 'Piso de hielo: te deslizas']]
  };
  const TODAS = Object.keys(PRUEBAS), LISTA = [ // n: cuántas pruebas se juegan. Salen al azar de «pruebas» y la última siempre es la corona
    { id: 'z_torneo', ico: '🏆', nombre: 'El Gran Torneo', texto: 'Ocho pruebas, siempre distintas. ¡Tú escoges las puertas!', pruebas: TODAS, n: 8 },
    { id: 'z_corto', ico: '⚡', nombre: 'Torneo corto', texto: 'Cuatro pruebas sorpresa para jugar un rato', pruebas: TODAS, n: 4 },
    ...TODAS.map(k => ({ id: 'z_' + k, ico: PRUEBAS[k].ico, nombre: PRUEBAS[k].nombre, texto: 'Solo esta prueba, para practicar', pruebas: [k], n: 1, sola: true }))
  ].map(q => ({ ...q, olim: true, torneo: true, min: 2, max: 8, dura: 900 }));
  reglas.JUEGOS.push(...LISTA);
  const ficha = id => LISTA.find(q => q.id === id), TOTAL = 12, QUEDAN = 3, CUARTOS = 8, FILAS = 10, CAIDAS = 3; // TOTAL: jugadores contando robots · QUEDAN: robots que llegan a la final · CAIDAS: cuántas se perdonan
  const ROBOTS = ['Tuerca', 'Pixel', 'Chispa', 'Bombillo', 'Rosca', 'Bip', 'Latón', 'Motita', 'Cable', 'Pila', 'Turbo'];
  // El carácter de cada robot, de 0 a 1: qué tan listo es (adivina y se acuerda), qué tan rápido, qué tan valiente (va de primero y arriesga) y qué tan fuerte
  const CARACTER = [['cuidadoso', .85, .35, .1, .5], ['atrevido', .45, .95, 1, .35], ['alegre', .6, .7, .6, .3], ['inteligente', 1, .5, .4, .4], ['fuerte', .4, .4, .5, 1], ['veloz', .55, 1, .75, .25], ['tranquilo', .7, .25, .25, .8], ['curioso', .75, .6, .85, .3], ['bromista', .35, .75, .7, .5], ['paciente', .9, .3, .15, .6], ['campeón', .8, .85, .9, .7]].map(([rasgo, listo, rapido, valiente, fuerte]) => ({ rasgo, listo, rapido, valiente, fuerte }));
  const deQue = i => CARACTER[(-1 - i) % CARACTER.length];
  const entre = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- Lo que sale de un número secreto: igual en todos los teléfonos ----------
  const suerte = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // El semáforo: [cuándo se pone verde, cuándo se pone roja], en segundos
  function luces(q) { const r = suerte(q), l = []; let t = 1; while (t < 75) { const v = 2.3 + r() * 2.1; l.push([t, t + v]); t += v + 2 + r() * 1.3; } return l; }
  const verde = (l, T) => l.reduce((n, [a, b]) => n + entre(T - a, 0, b - a), 0); // cuántos segundos ha habido luz verde
  const buenas = q => { const r = suerte(q + 7); const l = []; while (l.length < FILAS) { const v = r() < .5 ? 0 : 1, n = l.length; l.push(n > 2 && l[n - 1] === v && l[n - 2] === v && l[n - 3] === v ? 1 - v : v); } return l; }; // qué cristal aguanta en cada fila: nunca más de tres seguidos del mismo lado
  // El lazo: en qué segundos pasa por el piso. Cada vez un poquito más rápido
  function pasadas(q, loco) { const l = [], r = suerte(q); let t = 3.4 + r() * .6, p = 2.7; while (t < 90) { l.push(t); t += loco ? p * (.82 + r() * .62) : p; p = Math.max(loco ? 2.4 : 1.95, p * .985); } return l; }
  // Piso de colores. Cada ronda: [cuándo sale el letrero, cuándo se hunde, cuándo vuelve, qué color vale, clase de letrero, número al azar]
  // Clases: 0 el nombre, 1 el nombre pintado de otro color, 2 «todos menos», 3 mezcla de dos colores y 4 una cosa de ese color
  const LADO_C = 6, TINTAS = ['ROJO', 'AZUL', 'AMARILLO', 'VERDE', 'MORADO'];
  function rondasC(q) { const r = suerte(q + 11), l = [], K = [0, 4, 1, 2, 3, 4, 1, 3]; let t = 2; K.forEach((k, n) => { const da = 5 - n * .2; l.push([t, t + da, t + da + 1.7, k === 3 ? 3 + Math.floor(r() * 2) : Math.floor(r() * 5), k, Math.floor(r() * 1000)]); t += da + 2.5; }); return l; }
  // De qué color es cada baldosa en la ronda n. Siempre hay varias del color que vale (menos con la sorpresa «pocas»)
  function pisoC(q, n, vale, pocas) { const r = suerte(q + n * 131 + 5), N = LADO_C * LADO_C, l = Array.from({ length: N }, (_, i) => i % 5); for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } if (pocas) { let hay = 0; for (let i = 0; i < N; i++) if (l[i] === vale && ++hay > 3) l[i] = (vale + 1 + i % 4) % 5; } return l; }
  const sirveC = (R, color) => R[4] === 2 ? color !== R[3] : color === R[3];
  // Las frutas del plato gigante: [cuándo cae, x, z, cuál, cuánto pesa]
  function frutas(q, lluvia) { const r = suerte(q + 23), l = []; let t = 4; while (t < 60) { const a = r() * 6.283, d = 4.5 + r() * 3.6; l.push([t, Math.cos(a) * d, Math.sin(a) * d, Math.floor(r() * 4), 3.4 + r() * 1.8]); t += (lluvia ? 1.9 : 3.4) - Math.min(.9, t * .018); } return l; }
  // La gran pintada: por dónde camina cada robot (en baldosas). Da vueltas cortas y sale igual en todas partes
  const LADO_P = 12, rutas = new Map();
  function rutaP(q, i, T) {
    const c = q + '|' + i; let R = rutas.get(c); if (!R) { if (rutas.size > 60) rutas.clear(); const r = suerte(q + i * 977); R = { r, l: [[r() * 11, r() * 11]] }; rutas.set(c, R); } const paso = 1.85 - deQue(i).rapido * .5, k = Math.max(0, Math.floor(T / paso)), u = Math.max(0, T / paso - k);
    while (R.l.length < k + 2) { const [x, z] = R.l[R.l.length - 1], a = R.r() * 6.283, d = 2 + R.r() * 1.8; R.l.push([entre(x + Math.cos(a) * d, 0, 11), entre(z + Math.sin(a) * d, 0, 11)]); } const [a, b] = [R.l[k], R.l[k + 1]]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[0] - a[0], b[1] - a[1])];
  }

  // ---------- Etapas: aviso → juega → tabla (una vez por prueba) → podio → fin ----------
  const prueba = g => g.lp[g.i], vivos = g => g.riv.filter(i => !(i in g.cai)), quien = g => [...g.jug, ...vivos(g)], todos = g => [...g.jug, ...g.riv];
  const mezcla = (g, l) => l.map(v => [g.azar(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]), dado = (g, n) => Math.floor(g.azar() * n), espera = (g, t, ms) => { g.hasta = t + ms * (g.corto ? .45 : 1); };
  function crear(id, jug, t, azar = Math.random, corto = 0) {
    const F = ficha(id); if (!F || !jug.length) return null; const n = F.sola ? Math.max(3, 8 - jug.length) : TOTAL - jug.length;
    const g = { id, olim: true, torneo: true, jug: [...jug], azar, corto, ini: t, ult: t, i: -1, p: {}, r: {}, b: {}, x: null, cai: {}, inv: [...jug], listos: [], lp: [], op: null, vo: {}, oro: F.sola ? -1 : 1 + Math.floor(azar() * (F.n - 2)), riv: ROBOTS.slice(0, n).map((_, k) => -1 - k) }; for (const q of todos(g)) g.p[q] = 0; aviso(g, t); return g;
  }
  // Cuántos robots se despiden en esta prueba, para que a la final lleguen unos pocos
  const cuota = g => { const F = ficha(g.id), v = vivos(g).length; return F.sola ? Math.min(2, v - 1) : g.i === F.n - 1 ? 0 : Math.max(0, Math.round((v - QUEDAN) / (F.n - 1 - g.i))); };
  // Qué pruebas pueden seguir: que no hayan salido y que no se jueguen con las manos igual que la anterior
  function puertas(g) { const F = ficha(g.id), n = g.lp.length; if (F.sola) return [F.pruebas[0]]; if (n >= F.n - 1) return ['final']; const l = mezcla(g, F.pruebas.filter(k => k !== 'final' && !g.lp.includes(k) && (!n || PRUEBAS[k].mano !== PRUEBAS[g.lp[n - 1]].mano))), a = l[0], b = l.find(k => PRUEBAS[k].mano !== PRUEBAS[a].mano); return b ? [a, b] : [a]; }
  // Gana la puerta con más votos; si empatan o nadie vota, decide la suerte
  function abre(g) { const op = g.op || puertas(g), v = [0, 0]; for (const i of g.jug) if (g.vo[i] !== undefined) v[g.vo[i]]++; g.lp.push(op.length < 2 ? op[0] : v[0] === v[1] ? op[dado(g, 2)] : op[v[0] > v[1] ? 0 : 1]); g.op = null; g.vo = {}; }
  // Una ayudita para las personas que van quedando atrás
  const ayudas = g => { if (!g.i || ficha(g.id).sola) return []; const o = orden(g).map(q => q[0]), h = o.filter(i => i > 0); return h.filter(i => o.indexOf(i) >= 6 || (h.length > 1 && i === h[h.length - 1] && g.p[h[0]] - g.p[i] >= 10)); };
  function aviso(g, t) { abre(g); g.i++; g.ay = ayudas(g); { const l = SORPRESAS[prueba(g)], F = ficha(g.id); g.so = g.azar() < (F.sola ? .5 : g.i ? .75 : .35) ? l[dado(g, l.length)][0] : ''; } g.f = 'aviso'; g.listos = []; g.salta = []; g.mirando = 0; g.r = {}; g.b = {}; g.q = 1 + dado(g, 1e6); g.cu = cuota(g); for (const i of quien(g)) g.r[i] = [0, 0]; g.x = ARMA[prueba(g)] ? ARMA[prueba(g)](g) : null; espera(g, t, 25000); }
  function juega(g, t) { const P = PRUEBAS[prueba(g)]; g.f = 'juega'; g.t0 = g.ult = t; g.d = g.corto || P.dura; g.hasta = t + g.d * 1000; if (PLAN[prueba(g)]) PLAN[prueba(g)](g); }
  function fuera(g, i, T) { if (!g.r[i] || g.r[i][0]) return; g.r[i] = [2, Math.round(T)]; if (g.jug.includes(i)) g.inv = g.inv.filter(j => j !== i); else if (g.cu > 0) { g.cu--; g.cai[i] = g.i; } }
  const pasa = (g, i, T) => { if (g.r[i] && !g.r[i][0]) g.r[i] = [1, Math.round(T)]; };
  // Puntos: 10 por pasar (los tres primeros en llegar, 5, 3 y 1 más) y 3 por jugar. En la final vale el doble
  function tabla(g, t) {
    if (g.pu && prueba(g) === 'puente') for (const i of vivos(g)) if (!g.r[i][0]) g.azar() < .55 + deQue(i).listo * .4 ? pasa(g, i, t - g.t0) : fuera(g, i, t - g.t0); // los que iban a mitad de camino
    const P = PRUEBAS[prueba(g)], k = (prueba(g) === 'final' && !ficha(g.id).sola) || g.i === g.oro ? 2 : 1; for (const i of Object.keys(g.r).map(Number)) if (!g.r[i][0]) CIERRA[prueba(g)] ? CIERRA[prueba(g)](g, i, t - g.t0) : fuera(g, i, t - g.t0);
    const l = Object.keys(g.r).map(Number).filter(i => g.r[i][0] === 1).sort((a, b) => g.r[a][1] - g.r[b][1]); for (const i of Object.keys(g.r).map(Number)) { const n = (g.r[i][0] === 1 ? 10 + (P.orden ? [5, 3, 1][l.indexOf(i)] || 0 : 0) : 3) * k; g.r[i][2] = n; g.p[i] += n; }
    // Si en esta prueba casi nadie falló, se despiden los robots con menos puntos
    if (!ficha(g.id).sola) for (const i of vivos(g).sort((a, b) => g.p[a] - g.p[b])) if (g.cu > 0) { g.cu--; g.cai[i] = g.i; }
    g.f = 'tabla'; g.listos = []; g.vo = {}; g.op = g.i + 1 < ficha(g.id).n ? puertas(g) : null; espera(g, t, 14000);
  }
  const orden = g => todos(g).sort((a, b) => g.p[b] - g.p[a] || (g.jug.includes(b) ? 1 : 0) - (g.jug.includes(a) ? 1 : 0)).map(i => [i, g.p[i]]); // en un empate va primero la persona

  // ---------- Qué hacen los robots: b[id] = [1 pasa o 2 falla, en qué milisegundo, un dato más] ----------
  // Los menos hábiles fallan más, pero siempre hay sorpresas
  const habiles = (g, k) => vivos(g).map(i => [deQue(i)[k] + g.azar() * .9, i]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  const reparte = (g, f, que = 'listo') => { const l = habiles(g, que), k = g.corto ? g.corto / PRUEBAS[prueba(g)].dura : 1; l.forEach((i, n) => { const q = f(n < g.cu ? 2 : 1, n, deQue(i)); g.b[i] = [q[0], Math.round(Math.min(q[1] * k, (g.d - 1.5)) * 1000), q[2] || 0]; }); };
  const PLAN = {
    luz: g => { const L = luces(g.q); reparte(g, (e, n, c) => { if (e === 2) return [2, L[1 + (n + dado(g, 2)) % 5][1] + .95]; const [a, b] = L[Math.min(L.length - 4, Math.round(8.4 - c.rapido * 3.6 + g.azar()))]; return [1, a + (b - a) * (.2 + g.azar() * .7)]; }); },
    galleta: g => reparte(g, (e, n, c) => [e, e === 2 ? 14 + g.azar() * 30 : 62 - c.rapido * 34 + g.azar() * 8]),
    canicas: g => reparte(g, e => [e, 26 + g.azar() * 38]),
    // En el puente los robots piensan de verdad (pasoPuente): los valientes van adelante y los cuidadosos esperan a ver qué cristal aguanta
    puente: g => { g.pu = {}; g.sabe = []; g.b = {}; vivos(g).map(i => [1 - deQue(i).valiente + g.azar() * .35, i]).sort((a, b) => a[0] - b[0]).forEach(([, i], n) => { g.pu[i] = { f: -1, t: (2200 + n * 3300) * (g.d / 85), cae: 0 }; }); },
    lazo: g => { const l = pasadas(g.q, g.so === 'loco'); reparte(g, (e, n, c) => { if (e === 2) return [2, l[3 + dado(g, 6)]]; const tf = 60 - c.valiente * 34 + g.azar() * 5, a = l.filter(p => p > 7 && p < tf - 18); return [1, tf, c.listo < .65 && a.length ? Math.round(a[a.length - 1] * 1000) : 0]; }, 'rapido'); },
    globo: g => reparte(g, (e, n, c) => [e, e === 2 ? 34 + g.azar() * 20 : 52 - c.valiente * 22 + g.azar() * 8]),
    baile: g => reparte(g, (e, n, c) => [e, e === 2 ? 18 + g.azar() * 34 : 64 - c.listo * 12 + g.azar() * 6]),
    resortera: g => reparte(g, (e, n, c) => [e, e === 2 ? 53 : 50 - c.listo * 20 + g.azar() * 6]),
    plato: g => reparte(g, e => [e, e === 2 ? 10 + g.azar() * 34 : PRUEBAS.plato.dura]),
    colores: g => { const R = rondasC(g.q); reparte(g, (e, n) => e === 2 ? [2, R[2 + (n + dado(g, 3)) % 6][1] + .9] : [1, R[7][2]]); },
    final: g => reparte(g, (e, n, c) => e === 2 ? [2, 20 + g.azar() * 30] : [1, 66 - c.rapido * 30 + g.azar() * 5], 'rapido')
  };

  // ---------- Pruebas que mueve el árbitro ----------
  const ARMA = {
    puente: () => ({ ro: [], bo: {} }), // ro: cristales rotos · bo[robot] = [fila, en qué milisegundo, lado, 0 salta, 1 duda o 2 se cae]
    // Dos equipos iguales. Las personas van juntas si caben; si alguien sobra, descansa y pasa
    cuerda(g) { const b = mezcla(g, vivos(g)), n = Math.floor((g.jug.length + b.length) / 2), h = mezcla(g, g.jug), A = h.slice(0, g.jug.length > 4 ? Math.ceil(g.jug.length / 2) : n), B = h.slice(A.length); for (const i of b) (A.length < n ? A : B.length < n ? B : (g.des = [i])).push(i); const des = todos(g).filter(i => g.r[i] && !A.includes(i) && !B.includes(i)); for (const i of des) pasa(g, i, 0); return { A, B, des, pos: 0, ca: {}, fu: Object.fromEntries(g.jug.map(i => [i, 30])) }; },
    grupos: () => ({ k: 0, m: 'gira', N: 0, c: {}, h: 0 }),
    // o: a quién le toca cada letra (A, B, C…) · t: una letra por baldosa · b: baldosas con balde · n: cuántos baldes han salido
    pintura: g => ({ o: quien(g), t: '.'.repeat(LADO_P * LADO_P), b: [], n: 0 })
  };
  const CIERRA = {
    cuerda: (g, i, T) => { const x = g.x, a = x.A.includes(i); (x.pos >= 0) === a ? pasa(g, i, T) : fuera(g, i, T); },
    pintura: (g, i, T) => { const l = cuantasP(g), n = l.length; l.findIndex(q => q[0] === i) < Math.max(1, Math.ceil(n * .6)) ? pasa(g, i, T) : fuera(g, i, T); },
    canicas: (g, i, T) => fuera(g, i, T), grupos: (g, i, T) => pasa(g, i, T)
  };
  // Cuánto se corre la cuerda (en metros) cuando va perdiendo un equipo de n, y en qué momento se queda sin piso el que va en el puesto k
  const PISO = { paso: 1.5, total: n => 1.7 + PISO.paso * (n - 1), cae: k => 1.4 + PISO.paso * k };
  function pasoCuerda(g, dt, T) {
    const x = g.x, viv = l => l.filter(i => !(i in x.ca)), va = Math.sign(x.pos), n = Math.max(x.A.length, x.B.length); if (x.fin) return false; for (const i in x.fu) x.fu[i] = Math.max(12, x.fu[i] - 21 * dt);
    // Los robots jalan por tandas, todos a la vez; cuando van perdiendo, los valientes sacan fuerzas
    const una = (i, pierde) => { if (i in x.ca) return i > 0 ? (x.fu[i] ?? 0) * .3 : 0; if (i > 0) return x.fu[i] ?? 30; const c = deQue(i); return 28 + c.fuerte * 12 + 9 * Math.max(0, Math.sin(T / 420)) + (pierde ? c.valiente * 7 : 0); };
    const f = (l, pierde) => l.reduce((s, i) => s + una(i, pierde), 0) / Math.max(1, l.length - .6 * (l.length - viv(l).length)); if (T > 1200) x.pos = entre(x.pos + (f(x.A, va < 0) - f(x.B, va > 0)) * dt * (g.so === 'jabon' ? .42 : .3) * (g.corto ? 2 : 1) * (1 + Math.max(0, T / 1000 - g.d * .5) * .16), -100, 100); // después de la mitad del tiempo cada jalón mueve más: así nunca queda empatado
   
    const m = Math.abs(x.pos) / 100 * PISO.total(n), l = x.pos > 0 ? x.B : x.A; l.forEach((i, k) => { if (!(i in x.ca) && m > PISO.cae(k)) x.ca[i] = Math.round(T); }); if (l.length && !viv(l).length) { x.fin = 1; x.pos = Math.sign(x.pos) * 100; g.hasta = g.t0 + T + 3200; } return true;
  }
  // ---------- La gran pintada ----------
  const letra = (g, i) => { const k = g.x.o.indexOf(i); return k < 0 ? '.' : String.fromCharCode(65 + k); };
  const cuantasP = g => g.x.o.filter(i => g.r[i]).map(i => { const c = letra(g, i); let n = 0; for (const q of g.x.t) if (q === c) n++; return [i, n]; }).sort((a, b) => b[1] - a[1]); // de más a menos
  function pinta(g, i, c, ancho = 0) {
    const x = g.x, L = LADO_P, X = c % L, Z = Math.floor(c / L), le = letra(g, i); if (le === '.') return false; const b = x.b.indexOf(c); if (b >= 0) { x.b.splice(b, 1); x.nb = g.ult + (g.so === 'lluvia' ? 1200 : 2600); ancho = 2; x.u = [i, c, (x.u ? x.u[2] : 0) + 1]; }
    let l = null; for (let a = -ancho; a <= ancho; a++) for (let d = -ancho; d <= ancho; d++) { if (Math.abs(a) + Math.abs(d) > (ancho === 2 ? 3 : 1)) continue; const p = X + a, q = Z + d; if (p < 0 || q < 0 || p >= L || q >= L || x.t[q * L + p] === le) continue; l = l || [...x.t]; l[q * L + p] = le; } if (l) x.t = l.join(''); return !!l || b >= 0;
  }
  function pasoPintura(g, T) {
    const x = g.x, L = LADO_P; let algo = false; const max = g.so === 'lluvia' ? 4 : 2; if (x.b.length < max && T > 2500 && g.ult >= (x.nb || 0)) { const c = dado(g, L * L); if (!x.b.includes(c)) { x.b.push(c); x.n++; x.nb = g.ult + (g.so === 'lluvia' ? 1200 : 2600); algo = true; } }
    for (const i of vivos(g)) { const [a, b] = rutaP(g.q, i, T / 1000), c = Math.round(b) * L + Math.round(a); if ((x.ya = x.ya || {})[i] !== c) { x.ya[i] = c; if (pinta(g, i, c)) algo = true; } } return algo;
  }
  // El puente de cristal: cada robot decide su salto con lo que ha visto. sabe[fila]: alguien ya la pasó
  function pasoPuente(g, T) {
    const x = g.x, k = g.d / 85, m = buenas(g.q); let algo = false;
    for (const i of vivos(g)) {
      const s = g.pu[i], c = deQue(i); if (!s || !g.r[i] || g.r[i][0] || T < s.t) continue; algo = true;
      if (s.va !== undefined) { // aterriza
        const fila = s.va, mal = fila < FILAS && s.lado !== m[fila]; s.va = undefined; if (fila >= FILAS) { pasa(g, i, T); continue; }
        if (mal) { const r = fila * 2 + s.lado; if (!x.ro.includes(r)) x.ro.push(r); s.cae++; x.bo[i] = [fila, Math.round(T), s.lado, 2]; s.f = -1; s.duda = 0; s.t = T + (3400 + g.azar() * 900) * k; if (s.cae > (c.listo > .7 ? 2 : 1)) fuera(g, i, T); continue; }
        g.sabe[fila] = 1; s.f = fila; s.duda = 0; s.t = T + (120 + g.azar() * 520 * (1.4 - c.rapido)) * k; continue;
      }
      const f = s.f + 1, visto = f >= FILAS || g.sabe[f] || x.ro.some(r => r >> 1 === f); if (Object.entries(g.pu).some(([o, q]) => +o !== i && !g.r[o]?.[0] && f < FILAS && (q.va === f || (q.va === undefined && q.f === f)))) { s.t = T + 260; continue; } // ya hay alguien en esa fila: espera
      if (!visto && !s.duda && g.azar() > c.valiente * .7) { s.duda = 1; x.bo[i] = [s.f, Math.round(T), s.lado || 0, 1]; s.t = T + (500 + g.azar() * 1500 * (1.2 - c.valiente)) * k; continue; }
      s.lado = f >= FILAS ? 0 : (visto && g.azar() < .86 + c.listo * .14) || g.azar() < c.listo * .6 ? m[f] : g.azar() < .5 ? 0 : 1; s.va = f; x.bo[i] = [f, Math.round(T + 200), s.lado, 0]; s.t = T + 780;
    } return algo;
  }
  // El carrusel: gira → corre → cierra, tres veces. c[id] es la casita de cada uno (−1: ninguna)
  const RONDAS = 3, DURA_G = { gira: 5500, corre: 12500, cierra: 3500 };
  const enCuarto = (g, c, solo) => Object.keys(g.x.c).map(Number).filter(i => g.x.c[i] === c && g.r[i] && g.r[i][0] !== 2 && (!solo || i < 0));
  function sorteaGrupos(g) {
    const x = g.x, H = g.jug.filter(i => !g.r[i][0]), B = mezcla(g, vivos(g).filter(i => !g.r[i][0])), cabe = n => { const r = Math.min(H.length, Math.floor(B.length / (n - 1))), h = H.length - r, b = B.length - r * (n - 1); return !h || Math.ceil(h / n) * n <= h + b; };
    const l = [2, 3, 4].filter(n => n !== x.N && cabe(n) && n <= H.length + B.length); x.N = l.length ? l[dado(g, l.length)] : 2; x.k++; x.c = {}; const q = mezcla(g, Array.from({ length: CUARTOS }, (_, i) => i)); let u = 0;
    for (let i = 0; i < H.length && B.length >= x.N - 1; i++) { for (let j = 0; j < x.N - 1; j++) x.c[B.pop()] = q[u]; u++; } while (B.length >= x.N && u < CUARTOS - 1) { for (let j = 0; j < x.N; j++) x.c[B.pop()] = q[u]; u++; } for (const i of B) x.c[i] = -1; for (const i of H) x.c[i] = -1;
  }
  function pasoGrupos(g, t) {
    const x = g.x, dur = m => DURA_G[m] * (g.corto ? .42 : 1); if (!x.h) x.h = t + dur('gira'); let cambio = false;
    if (x.m === 'corre') { // un robot cede el puesto si llega una persona, y los que sobran ayudan a completar cerca del final
      for (let c = 0; c < CUARTOS; c++) { const l = enCuarto(g, c), b = l.filter(i => i < 0), p = l.length - b.length; if (p && l.length > x.N && b.length) { x.c[b[0]] = -1; cambio = true; } }
      if (x.h - t < dur('corre') * .4) for (const i of vivos(g)) if (x.c[i] === -1 && g.r[i][0] !== 2) { const c = Array.from({ length: CUARTOS }, (_, k) => k).find(k => { const l = enCuarto(g, k); return l.length < x.N && l.some(j => j > 0); }); if (c !== undefined) { x.c[i] = c; cambio = true; } }
    }
    if (t < x.h) return cambio;
    if (x.m === 'gira') { sorteaGrupos(g); x.m = 'corre'; } else if (x.m === 'corre') { x.m = 'cierra'; const mal = Object.keys(x.c).map(Number).filter(i => x.c[i] < 0 || enCuarto(g, x.c[i]).length !== x.N); for (const i of mal) fuera(g, i, t - g.t0); }
    else { if (x.k >= RONDAS || !quien(g).some(i => g.r[i] && !g.r[i][0])) { tabla(g, t); return true; } x.m = 'gira'; x.c = {}; } x.h = t + dur(x.m); return true;
  }

  function paso(g, t) {
    const listos = g.jug.every(i => g.listos.includes(i)), dt = entre((t - g.ult) / 1000, 0, .5); g.ult = t;
    if (g.f === 'aviso') { if (listos && g.hasta - t > 3300) { g.hasta = t + 3300; return true; } if (t >= g.hasta) { juega(g, t); return true; } return false; }
    if (g.f === 'juega') {
      const T = t - g.t0, k = prueba(g); let algo = false; for (const i in g.b) if (g.r[i] && !g.r[i][0] && T >= g.b[i][1]) { g.b[i][0] === 1 ? pasa(g, +i, g.b[i][1]) : fuera(g, +i, g.b[i][1]); algo = true; }
      if (k === 'puente' && pasoPuente(g, T)) algo = true;
      if (k === 'pintura' && pasoPintura(g, T)) algo = true;
      if (k === 'cuerda' && pasoCuerda(g, dt, T)) algo = true; if (k === 'grupos') { if (pasoGrupos(g, t)) return true; }
      // Cuando todas las personas terminaron, queda un rato para mirar a los robots; con ⏭️ (todos) se pasa a lo que sigue
      if (k !== 'cuerda' && g.jug.every(i => g.r[i][0]) && !(k === 'grupos' && g.jug.some(i => g.r[i][0] === 1))) { const nadie = Object.values(g.r).every(q => q[0]), da = nadie || g.jug.every(i => g.salta.includes(i)) ? 2500 : g.mirando ? 1e9 : g.corto ? 5000 : 20000; g.mirando = 1; if (g.hasta - t > da) { g.hasta = t + da; algo = true; } if (k === 'grupos' && da === 2500 && g.x.h - t > 1200) { g.x.k = RONDAS; g.x.m = 'cierra'; g.x.h = t + 1200; } }
      if (t >= g.hasta && k !== 'grupos') { // lo que les faltaba a los robots se da por hecho
        for (const i in g.b) if (g.r[i] && !g.r[i][0]) g.b[i][0] === 1 ? pasa(g, +i, g.b[i][1]) : fuera(g, +i, g.b[i][1]); tabla(g, t); return true; } return algo;
    }
    if (g.f === 'tabla') { if (!listos && t < g.hasta) return false; if (g.i + 1 < ficha(g.id).n) aviso(g, t); else { g.f = 'podio'; g.listos = []; espera(g, t, 30000); } return true; }
    return t >= g.hasta || listos ? 'fin' : false;
  }
  // k: 1 = pasó, 2 = listo para seguir (v: número de prueba), 3 = queda fuera, 4 = jala (v: qué tan bien, 0 a 100), 6 = casita donde está, 7 = cristal que se rompió, 8 = fila que ya pasó (los robots miran y aprenden), 9 = ya terminó y quiere seguir, 10 = pinta una baldosa, 11 = puerta que escoge (0 o 1)
  function tocar(g, id, k, v) {
    if (!g.jug.includes(id) || !Number.isInteger(k) || !Number.isInteger(v)) return false; if (k === 2) { if (g.f === 'juega' || v !== g.i || g.listos.includes(id)) return false; g.listos.push(id); return true; }
    if (k === 11) { if (g.f !== 'tabla' || !g.op || g.op.length < 2 || (v !== 0 && v !== 1) || g.vo[id] !== undefined) return false; g.vo[id] = v; if (!g.listos.includes(id)) g.listos.push(id); return true; }
    if (k === 9 && g.f === 'juega' && g.r[id] && g.r[id][0] && !g.salta.includes(id)) { g.salta.push(id); return true; }
    if (g.f !== 'juega' || !g.r[id] || g.r[id][0]) return false; const T = g.ult - g.t0, p = prueba(g);
    if (k === 1 && !['cuerda', 'grupos', 'pintura'].includes(p) && T > 3000) { pasa(g, id, T); return true; } if (k === 3 && !['cuerda', 'grupos', 'pintura'].includes(p)) { fuera(g, id, T); return true; }
    if (k === 4 && p === 'cuerda' && v >= 0 && v <= 100) { const n = g.ult; g.jalo = g.jalo || {}; if (n - (g.jalo[id] || 0) < 350) return false; g.jalo[id] = n; g.x.fu[id] = entre(g.x.fu[id] + v * .42 - 8, 10, 100); return false; }
    if (k === 10 && p === 'pintura' && v >= 0 && v < LADO_P * LADO_P) { const n = g.ult; g.pin = g.pin || {}; const q = g.pin[id] = g.pin[id] || [n, 0]; if (n - q[0] > 1000) { q[0] = n; q[1] = 0; } return ++q[1] <= 12 && pinta(g, id, v, g.ay.includes(id) ? 1 : 0); }
    if (k === 6 && p === 'grupos' && g.x.m === 'corre' && v >= -1 && v < CUARTOS && g.x.c[id] !== v) { g.x.c[id] = v; return true; }
    if (k === 7 && p === 'puente' && v >= 0 && v < FILAS * 2 && !g.x.ro.includes(v) && buenas(g.q)[v >> 1] !== v % 2) { g.x.ro.push(v); return true; } if (k === 8 && p === 'puente' && v >= 0 && v < FILAS) g.sabe[v] = 1; return false;
  }
  function quitar(g, id) { for (const k of ['jug', 'listos', 'inv', 'salta']) g[k] = g[k].filter(i => i !== id); delete g.p[id]; delete g.r[id]; delete g.vo[id]; g.ay = (g.ay || []).filter(i => i !== id); if (g.x) { if (g.x.c) delete g.x.c[id]; if (g.x.A) { g.x.A = g.x.A.filter(i => i !== id); g.x.B = g.x.B.filter(i => i !== id); delete g.x.fu[id]; } } }
  function ver(g, id, t) {
    const x = g.x && { ...g.x, ...(g.x.h ? { h: Math.max(0, Math.round(g.x.h - t)) } : {}), ...(g.x.pos !== undefined ? { pos: Math.round(g.x.pos * 10) / 10, fu: undefined } : {}), ya: undefined, nb: undefined };
    return { j: g.id, ini: g.ini, f: g.f, i: g.i, p: prueba(g), q: g.q, so: g.so, ay: g.ay, ...(g.i === g.oro ? { oro: 1 } : {}), ...(g.f === 'tabla' && g.op ? { op: g.op, vo: g.vo } : {}), d: g.d || 0, s: Math.max(0, Math.ceil((g.hasta - t) / 1000)), e: g.f === 'juega' ? t - g.t0 : 0, l: todos(g).map(i => [i, g.p[i], ...(g.r[i] || [3, 0])]), b: g.b, x, li: g.listos, inv: g.inv, cai: Object.keys(g.cai).length, ...(g.f === 'podio' ? { o: orden(g) } : {}) };
  }
  return { PRUEBAS, SORPRESAS, TINTAS, LADO_C, LADO_P, rondasC, pisoC, sirveC, frutas, rutaP, cuantasP, TODAS, LISTA, ROBOTS, TOTAL, CUARTOS, FILAS, CAIDAS, RONDAS, DURA_G, ficha, suerte, luces, verde, buenas, pasadas, CARACTER, deQue, PISO, crear, paso, tocar, quitar, ver, orden, prueba, gano: () => true };
})();
if (typeof module !== 'undefined') module.exports = Torneo;
