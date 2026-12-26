'use strict';
// 📊 Las estadísticas del muñeco: seis habilidades que suben al practicar. Se guardan en guardado.fuerza6 = { fuerza: puntos, … }.
// Ayudan un poquito y nunca cambian la velocidad de los vehículos ni la de correr: el ranking de tiempos sigue siendo justo.
// Una habilidad nueva: una fila en STATS y quién llama a sumar(). Un ejercicio nuevo: una fila en ENTRENOS (desafios.js) y su función en JUEGA (dojo.js u olimpo.js).
const Atleta = (() => {
  const TOPE = 20, NIVEL = 14, STATS = {
    fuerza: { ico: '💪', nombre: 'Fuerza', color: '#ee4266', da: 'Rompes tablas más fácil en el ring', como: 'Levanta pesas y lanza la pelota' },
    resistencia: { ico: '❤️', nombre: 'Resistencia', color: '#ff7a45', da: 'La energía te dura más', como: 'Corre a pie por la calle o en la trotadora' },
    agilidad: { ico: '⚡', nombre: 'Agilidad', color: '#e0a500', da: 'Saltas un poco más alto', como: 'Salta por ahí o salta la cuerda' },
    equilibrio: { ico: '🤸', nombre: 'Equilibrio', color: '#22a565', da: 'Te caes menos de la viga y del poste', como: 'Practica en la viga o en los postes del Dojo' },
    conduccion: { ico: '🚗', nombre: 'Conducción', color: '#2f7be0', da: 'El carro se daña menos y gasta menos gasolina', como: 'Maneja sin chocar o usa el simulador' },
    concentracion: { ico: '🧠', nombre: 'Concentración', color: '#8a4fd8', da: 'Una vida más en memoria y katas (nivel 5)', como: 'Resuelve retos y haz el ejercicio de memoria' }
  }, IDS = Object.keys(STATS);
  let J, pie = 0, rueda = 0, salto = 0, enPiso = true, pend = 0, dentro = false;
  const datos = () => { const g = J ? J.guardado : guardado; if (!g.fuerza6 || typeof g.fuerza6 !== 'object' || Array.isArray(g.fuerza6)) g.fuerza6 = {}; return g.fuerza6; };
  const puntos = k => { const n = +datos()[k]; return Number.isFinite(n) && n > 0 ? n : 0; }, deNivel = n => NIVEL * (n - 1) * (n - 1), nivelDe = p => Math.min(TOPE, 1 + Math.floor(Math.sqrt(p / NIVEL))), nivel = k => nivelDe(puntos(k));
  const total = () => IDS.reduce((s, k) => s + nivel(k), 0), avance = k => { const n = nivel(k); return n >= TOPE ? 1 : (puntos(k) - deNivel(n)) / (deNivel(n + 1) - deNivel(n)); };
  const parte = k => J ? (nivel(k) - 1) / (TOPE - 1) : 0; // de 0 a 1: cuánto ayuda
  // Suma puntos y avisa si subió de nivel. Devuelve el nivel nuevo, o 0
  function sumar(k, n, callado) {
    if (!J || !STATS[k] || !(n > 0)) return 0; const antes = nivel(k); datos()[k] = Math.round((puntos(k) + n) * 10) / 10; const ya = nivel(k); if (ya === antes) return 0; Niveles.sumar('habilidad', 20);
    J.guardar(); if (!callado) { const S = STATS[k], o = J.vehiculo || J.jugador; Sonido.compra(); J.aviso(`${S.ico} ¡${S.nombre} nivel ${ya}!`); J.estallido(o.x, o.y + 2.6, o.z, J.FIESTA, 14); } return ya;
  }
  // Lo que se practica jugando: correr, saltar y manejar sin chocar
  function paso(dt) {
    const v = J.vehiculo, c = J.carro, j = J.jugador; if (!J.jugando || Policia.preso()) return;
    if (c) { const f = Math.hypot(c.vx, c.vz); if (f > 6 && c.piso !== false && (rueda += f * dt) > 90) { rueda = 0; sumar('conduccion', 1); pend++; } }
    else if (!v && !j.sentado) { const m = Math.min(1, Math.hypot(J.ctl.x, J.ctl.y)); if (m > .5 && (pie += Energia.velocidad(1) * m * dt) > 25) { pie = 0; sumar('resistencia', 1); pend++; } salto -= dt; if (enPiso && !j.piso && j.vy > 4 && salto <= 0) { salto = 1.1; sumar('agilidad', 1); pend++; } enPiso = j.piso; }
    if (pend > 24) { pend = 0; J.guardar(); }
  }
  const choque = f => { if (f > 6) rueda = -120; }; // tras un choque hay que volver a manejar bien un rato

  // ---------- La ficha: se ve en el Menú y, dentro del gimnasio, se entrena desde ahí ----------
  const cosa = (t, c = '', txt = '') => { const q = document.createElement(t); q.className = c; q.textContent = txt; return q; };
  function abrir(gym) {
    dentro = !!gym; J.soltar(); ['menu', 'amigos', 'retos'].forEach(i => ver(i, false)); $('at-titulo').textContent = gym ? '🏋️ Gimnasio' : '📊 Mi muñeco'; $('at-texto').textContent = gym ? 'Escoge un ejercicio. ¡Cada vez que entrenas, subes!' : `Nivel total: ${total()}. Entrena en el gimnasio 🏋️ del mapa`;
    $('at-lista').replaceChildren(...IDS.map(k => { const S = STATS[k], n = nivel(k), d = cosa('div', 'stat'), t = cosa('div', 'datos'), b = cosa('div', 'medidor'), i = cosa('i'); d.style.setProperty('--c', S.color); i.style.width = Math.max(4, avance(k) * 100) + '%'; b.append(i); const h = cosa('div', 'nom'); h.append(cosa('b', '', S.nombre), cosa('strong', '', n >= TOPE ? '⭐ MÁXIMO' : `Nivel ${n}`)); t.append(h, b, cosa('small', '', S.da)); d.append(cosa('em', '', S.ico), t);
      const E = Desafios.ENTRENOS.find(q => q.stat === k); if (gym) { const x = cosa('button', 'grande', `${E.ico} ${E.nombre}`); x.onclick = () => entrenar(E.id); d.append(x); } else d.append(cosa('small', 'como', '👉 ' + S.como)); return d; }));
    ver('atleta', true); $('at-lista').scrollTop = 0;
  }
  const entrenar = id => { ver('atleta', false); Olimpo.jugarSolo(id); };
  const volver = () => { if (dentro && Ciudad.id === 'dilania') abrir(true); }; // al terminar un ejercicio se vuelve a la lista del gimnasio

  // ---------- El gimnasio de la ciudad (lo llama Lugares.construir) ----------
  function construir({ H, malla, letrero, locales, centro, cil }) {
    const L = LUGARES.gym, [x, z] = centro(L.cuadra), y = .2, A = Math.PI / 2, { g } = H; L.x = x; L.z = z + 16; const lado = f => [1, -1].flatMap(f);
    const p = [caja(43, .08, 43, 0, .04, 0, 0xe9edf7, null, -1), caja(11, .06, 8, 0, .09, 5, 0xffd23f, null, -1), caja(10, .08, 7, 0, .09, 5, 0xee4266, null, -1), caja(34, .3, 16, 0, .12, -11, 0x3b4a78, null, -1), caja(34, 8, .5, 0, 4, -18.9, 0xffffff, null, -1), caja(35, .8, 17, 0, 8.3, -11, 0xee4266, null, .15)];
    for (const s of [-1, 1]) { p.push(caja(.5, 8, 16, s * 16.8, 4, -11, 0xffd9df, null, -1), cil(.3, .3, 8, s * 7, 4, -3.2, 0xffffff)); Ciudad.edificios.push({ x0: x + s * 16.8 - .4, x1: x + s * 16.8 + .4, z0: z - 19.2, z1: z - 3, alto: 8 }); } Ciudad.edificios.push({ x0: x - 17, x1: x + 17, z0: z - 19.3, z1: z - 18.5, alto: 8 });
    for (let k = 0; k < 4; k++) p.push(caja(6, 4, .15, -11.4 + k * 7.6, 3.8, -18.5, 0xbfe6ff, null, -1)); // espejos
    p.push(...barra(cil, -11, 1.5, -14, 1), ...[0, 1, 2].flatMap(k => [caja(1.9, .4, 3.6, 0 + k * 3 - 3, .5, -14, 0x2b3350, null, .1), caja(1.6, .06, 3.2, k * 3 - 3, .73, -14, 0x55607f, null, -1), ...lado(s => [cil(.07, .07, 1.9, s * .8 + k * 3 - 3, 1.4, -15.5, 0xaab4c8)]), caja(1.8, .8, .2, k * 3 - 3, 2.3, -15.5, 0x3aa0ff, null, .06)]), caja(.6, 1.2, 6, 9.5, .9, -14, 0xc98a4b, null, .08), ...[0, 1, 2, 3].map(k => cil(.5, .5, .5, 14 - k * .1, .5 + k * .5, -9, [0xee4266, 0xffd23f, 0x3a86ff, 0x2fbf71][k])));
    Ciudad.edificios.push({ x0: x - 13, x1: x - 9, z0: z - 15, z1: z - 13, alto: 2 }, { x0: x - 4, x1: x + 4, z0: z - 16, z1: z - 12, alto: 1.8 }, { x0: x + 9, x1: x + 10, z0: z - 17, z1: z - 11, alto: 1.6 });
    malla(p, x, y, z); for (const [Z, a] of [[-2.4, 0], [-19.8, Math.PI]]) { const l = letrero('GIMNASIO', '#c22747', 14, 2.6); l.position.set(x, 10.2, z + Z); l.rotation.y = a; g.add(l); } const c = cartel('🏋️', 3.4); c.position.set(x, 13.6, z - 8); g.add(c); const v = crearPersona({ camisa: 0xee4266, pantalon: 0x22304f, piel: 0xb97a50, pelo: 0x2e221e, corto: true }); v.position.set(x + 5.5, y + .1, z + 1); g.add(v); locales.gente.push(v); for (const [X, Z] of [[17, 14], [-17, 14], [-17, 4]]) H.arbol(x + X, z + Z, 1);
    locales.push({ tipo: 'gym', nombre: 'Gimnasio', ico: '🏋️', boton: 'ENTRENAR', x, z: z + 5, y, r: 7 });
  }
  // Una barra con discos: ancha, para dibujarla en el piso, en la ciudad y en las manos
  const barra = (cil, x, y, z, s = 1) => { const A = Math.PI / 2; return [cil(.05 * s, .05 * s, 3 * s, x, y, z, 0xd3dae6, 10, [0, 0, A]), ...[1, -1].flatMap(k => [cil(.5 * s, .5 * s, .16 * s, x + k * 1.2 * s, y, z, 0xee4266, 22, [0, 0, A]), cil(.36 * s, .36 * s, .14 * s, x + k * 1.36 * s, y, z, 0x3a86ff, 20, [0, 0, A])])]; };
  return {
    STATS, TOPE, nivel, puntos, avance, parte, sumar, total, paso, choque, abrir, volver, construir, barra, nivelDe,
    // Cuánto ayuda cada una
    aguante: () => 1 + parte('resistencia') * .8, brinco: () => 1 + parte('agilidad') * .16, cuidado: () => 1 - parte('conduccion') * .35, ahorro: () => 1 - parte('conduccion') * .25,
    marcas: () => [{ ...LUGARES.gym, tipo: 'social' }],
    preparar(j) { J = j; $('b-atleta').onclick = () => abrir(false); $('at-cerrar').onclick = () => { dentro = false; ver('atleta', false); }; }
  };
})();
