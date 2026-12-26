'use strict';
// 🏅 Desafíos: competencias de varias pruebas que terminan en un podio con medallas. Este archivo es el árbitro: lleva las etapas, los puntos y a los rivales.
// Lo usan el servidor (cuando se juega con amigos) y el teléfono (cuando se juega solo). Cómo se ve y se juega cada prueba está en olimpo.js.
// Para un desafío nuevo: una fila en LISTA con sus pruebas. Para una prueba nueva: una fila en PRUEBAS y su función en JUEGA (olimpo.js).
const Desafios = (() => {
  const reglas = typeof module !== 'undefined' ? require('./reglas.js') : Reglas, coma = (n, d = 1) => n.toFixed(d).replace('.', ',');
  // dura: segundos para jugar. corre: [muy rápido, muy lento] si lo que vale es el tiempo. marca: cómo se dice el resultado (de 0 a 1000)
  const pts = s => `${Math.round(s)} puntos`, PRUEBAS = {
    cien: { ico: '🏃', nombre: '100 metros', como: 'Toca 👈 y 👉, uno y otro, ¡lo más rápido que puedas!', dura: 40, corre: [11, 34] },
    salto: { ico: '🦘', nombre: 'Salto largo', como: 'Toca SALTAR lo más cerca de la línea blanca, sin pasarte. Tienes 3 saltos', dura: 45, marca: s => coma(2 + s * .0068, 2) + ' m' },
    lanza: { ico: '🏐', nombre: 'Lanzar la pelota', como: 'Toca para escoger la altura y toca otra vez para la fuerza. Tienes 2 tiros', dura: 45, marca: s => Math.round(8 + s * .072) + ' m' },
    vallas: { ico: '🚧', nombre: 'Carrera con vallas', como: 'Corres solo. ¡Toca SALTAR antes de cada valla!', dura: 36, corre: [11.5, 26] },
    calculo: { ico: '➕', nombre: 'Cuentas veloces', como: 'Resuelve todas las cuentas que puedas. ¡Cada vez son más difíciles!', dura: 40, marca: pts },
    memoria: { ico: '🎨', nombre: 'Memoria de colores', como: 'Mira los colores que se prenden y repítelos en el mismo orden', dura: 55, marca: pts },
    intruso: { ico: '🔍', nombre: 'El diferente', como: 'Todos los dibujos son iguales, menos uno. ¡Encuéntralo!', dura: 35, marca: pts },
    logica: { ico: '🧩', nombre: '¿Qué sigue?', como: 'Mira la fila y descubre qué dibujo o número va después', dura: 50, marca: pts },
    luz: { ico: '🚦', nombre: 'Luz verde', como: 'Espera… ¡y toca apenas se ponga verde! Son 5 veces', dura: 35, marca: pts },
    burbujas: { ico: '🔵', nombre: 'Revienta burbujas', como: 'Revienta las burbujas de colores. Las doradas valen más. ¡No toques las nubes!', dura: 30, marca: pts },
    ritmo: { ico: '🥁', nombre: 'Sigue el ritmo', como: 'Toca cada tambor cuando la nota llegue a la raya', dura: 34, marca: pts },
    mvallas: { ico: '🐾', nombre: 'Troncos y charcos', como: 'Tu mascota corre sola. ¡Toca SALTAR antes de cada tronco!', dura: 36, corre: [11.5, 26], mascota: true },
    mdisco: { ico: '🥏', nombre: 'Atrapa el disco', como: 'Toca SALTAR cuando el disco pase sobre tu mascota. Son 5 discos', dura: 38, marca: pts, mascota: true },
    mhuesos: { ico: '🦴', nombre: 'Lluvia de galletas', como: 'Toca 👈 y 👉 para recoger galletas y esquivar los charcos', dura: 32, marca: pts, mascota: true },
    cuenta: { ico: '🚀', nombre: 'Cuenta regresiva', como: 'Toca los números del 15 al 1, en orden, para que despegue el cohete', dura: 45, corre: [9, 40] },
    estrellas: { ico: '⭐', nombre: 'Camino de estrellas', como: 'Toca 👈 y 👉 para juntar estrellas y esquivar las rocas', dura: 32, marca: pts },
    luna: { ico: '🌙', nombre: 'Aterriza en la luna', como: 'Deja apretado IMPULSO para frenar. ¡Aterriza suavecito! Tienes 2 intentos', dura: 50, marca: pts },
    // La exhibición del ring. Se juegan en dojo.js. El combate 1 contra 1 va aparte: combate.js y duelo.js
    kata: { ico: '🥋', nombre: 'Copia el kata', como: 'Mira las figuras del maestro y repítelas en el mismo orden', dura: 60, marca: pts },
    tablas: { ico: '🪵', nombre: 'Rompe las tablas', como: 'Toca KIAI cuando la aguja llegue a lo verde. ¡Cada vez hay más tablas!', dura: 45, marca: pts },
    patada: { ico: '🎈', nombre: 'Patada voladora', como: 'El globo se mece. Toca PATADA un poquito antes de que pase por el centro', dura: 50, marca: pts },
    poste: { ico: '🦩', nombre: 'Equilibrio en el poste', como: 'Si te vas a un lado, toca el otro. ¡Quédate derecho!', dura: 32, marca: pts },
    // El gimnasio
    pesas: { ico: '🏋️', nombre: 'Pesas', como: 'Toca ARRIBA cuando la aguja pase por lo verde. Son 10 veces', dura: 45, marca: pts },
    trota: { ico: '🏃', nombre: 'Trotadora', como: 'Toca 👈 y 👉 para trotar. Mantén la aguja en lo verde', dura: 36, marca: pts },
    cuerda: { ico: '🪢', nombre: 'Saltar la cuerda', como: 'Toca SALTAR justo antes de que la cuerda pase por tus pies', dura: 32, marca: pts },
    viga: { ico: '🤸', nombre: 'Viga', como: 'Si te vas a un lado, toca el otro. ¡No te caigas!', dura: 32, marca: pts },
    volante: { ico: '🏎️', nombre: 'Simulador de manejo', como: 'Toca 👈 y 👉 para juntar estrellas y esquivar los conos', dura: 32, marca: pts }
  };
  // Qué habilidad del muñeco sube con cada prueba (atleta.js)
  const SUBE = { cien: 'resistencia', salto: 'agilidad', lanza: 'fuerza', vallas: 'resistencia', calculo: 'concentracion', memoria: 'concentracion', intruso: 'concentracion', logica: 'concentracion', luz: 'agilidad', burbujas: 'agilidad', ritmo: 'concentracion', cuenta: 'concentracion', estrellas: 'conduccion', luna: 'conduccion', kata: 'concentracion', tablas: 'fuerza', patada: 'agilidad', poste: 'equilibrio', pesas: 'fuerza', trota: 'resistencia', cuerda: 'agilidad', viga: 'equilibrio', volante: 'conduccion' };
  for (const k in PRUEBAS) if (PRUEBAS[k].corre) { const [a, b] = PRUEBAS[k].corre; PRUEBAS[k].marca = s => s <= 100 ? 'no llegó' : coma(b - s / 1000 * (b - a)) + ' s'; }
  const LISTA = [
    // mezcla: cada vez se sortean tantas pruebas, y ninguna del mismo desafío. No cuenta para la Corona de campeones
    { id: 'd_sorpresa', ico: '🎲', nombre: 'Copa sorpresa', color: 0xff7a3d, texto: 'Cinco pruebas al azar. ¡Nunca es igual!', mezcla: 5, pruebas: [] },
    { id: 'd_fisica', ico: '🏅', nombre: 'Olimpiadas físicas', color: 0xffb02e, texto: 'Corre, salta y lanza en el gran estadio', pruebas: ['cien', 'salto', 'lanza', 'vallas'] },
    { id: 'd_mente', ico: '🧠', nombre: 'Olimpiadas de inteligencia', color: 0xa66bff, texto: 'Cuentas, memoria, lógica y buen ojo', pruebas: ['calculo', 'memoria', 'intruso', 'logica'] },
    { id: 'd_reflejos', ico: '⚡', nombre: 'Copa de los reflejos', color: 0x3aa0ff, texto: '¿Quién tiene los dedos más rápidos?', pruebas: ['luz', 'burbujas', 'ritmo'] },
    { id: 'd_mascotas', ico: '🐾', nombre: 'Olimpiadas de mascotas', color: 0x3ddc84, texto: 'Tu mascota compite. Si no tienes, te prestan una', pruebas: ['mvallas', 'mdisco', 'mhuesos'] },
    { id: 'd_espacio', ico: '🚀', nombre: 'Misión espacial', color: 0xff5a8a, texto: 'Despega, junta estrellas y llega a la luna', pruebas: ['cuenta', 'estrellas', 'luna'] },
    { id: 'd_marcial', ico: '🥋', nombre: 'Gran Exhibición marcial', color: 0xe0364a, texto: 'En el ring del Dojo, con jurados y en vivo', pruebas: ['kata', 'tablas', 'patada', 'poste'] }
  ].map(q => ({ ...q, olim: true, dura: 300 }));
  { const m = LISTA.find(q => q.mezcla); m.pruebas = LISTA.filter(q => q !== m && q.id !== 'd_marcial').flatMap(q => q.pruebas); }
  reglas.JUEGOS.push(...LISTA);
  // Ejercicios del gimnasio: una sola prueba, sin rivales ni podio. No están en LISTA ni se juegan en red
  const ENTRENOS = [['g_pesas', 'pesas'], ['g_trota', 'trota'], ['g_cuerda', 'cuerda'], ['g_viga', 'viga'], ['g_volante', 'volante'], ['g_memoria', 'memoria']].map(([id, p]) => ({ id, ico: PRUEBAS[p].ico, nombre: p === 'memoria' ? 'Memoria' : p === 'volante' ? 'Simulador' : p === 'cuerda' ? 'Cuerda' : PRUEBAS[p].nombre, stat: SUBE[p], pruebas: [p], entreno: true, olim: true }));
  // Rivales para completar cuatro: su número es −1, −2… según la fila
  const RIVALES = [
    { nombre: 'Leo', mascota: 'simba', look: { cabeza: 'gorra-azul', camisa: 'verde', piel: 'e', pelo: 'negro' } }, { nombre: 'Mía', mascota: 'michi', look: { cabeza: 'nada', peinado: 'coletas', camisa: 'morada', piel: 'a', pelo: 'rojizo' } },
    { nombre: 'Tomás', mascota: 'pecas', look: { cabeza: 'audifonos', camisa: 'naranja', piel: 'c', pelo: 'cafe' } }, { nombre: 'Luna', mascota: 'copo', look: { cabeza: 'flores', peinado: 'largo', camisa: 'azul', piel: 'd', pelo: 'negro' } },
    { nombre: 'Samu', mascota: 'salti', look: { cabeza: 'nada', peinado: 'crespo', camisa: 'roja', piel: 'f', pelo: 'negro' } }, { nombre: 'Vale', mascota: 'zorri', look: { cabeza: 'lana', peinado: 'largo', camisa: 'arcoiris', piel: 'c', pelo: 'rubio' } }
  ];
  const PUNTOS = [10, 7, 5, 4, 3, 3, 2, 2], NIVELES = [260, 370, 480, 600, 720], ficha = id => LISTA.find(q => q.id === id) || ENTRENOS.find(q => q.id === id), entre = (v, a, b) => Math.max(a, Math.min(b, v));
  const quien = g => [...g.jug, ...g.riv.map(r => r.id)], prueba = g => PRUEBAS[g.lista[g.i]];
  // Para que no sea siempre igual: el orden cambia cada vez y una prueba, nunca la primera, es dorada y da el doble
  const revuelve = (l, azar) => l.map(q => [azar(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  const sorteo = (f, azar) => f.entreno ? [...f.pruebas] : !f.mezcla ? revuelve(f.pruebas, azar) : revuelve(LISTA.filter(q => !q.mezcla && q.id !== 'd_marcial'), azar).slice(0, f.mezcla).map(q => q.pruebas[Math.floor(azar() * q.pruebas.length)]);
  const espera = (g, t, ms) => { g.hasta = t + ms * (g.corto ? .5 : 1); };

  function crear(id, jug, t, azar = Math.random, corto = 0, nivel = 2) {
    if (!ficha(id) || !jug.length) return null; const l = RIVALES.map((_, i) => [azar(), -1 - i]).sort((a, b) => a[0] - b[0]).slice(0, ficha(id).entreno ? 0 : Math.max(0, 4 - jug.length));
    const lista = sorteo(ficha(id), azar), g = { id, olim: true, lista, oro: lista.length > 1 ? 1 + Math.floor(azar() * (lista.length - 1)) : -1, jug: [...jug], azar, corto, ini: t, i: -1, p: {}, suma: {}, r: {}, listos: [], riv: l.map(([, n], k) => ({ id: n, extra: [90, 0, -120][k] || 0 })), nivel: entre(Math.floor(nivel) || 0, 0, 4) };
    for (const q of quien(g)) g.p[q] = g.suma[q] = 0; aviso(g, t); g.fin = t + 9e5; return g;
  }
  function aviso(g, t) { g.i++; g.f = 'aviso'; g.listos = []; g.r = {}; for (const q of quien(g)) g.r[q] = [0, -1]; g.q = 1 + Math.floor(g.azar() * 1e6); espera(g, t, 12000); }
  function juega(g, t) {
    const P = prueba(g), d = g.corto || P.dura; g.f = 'juega'; g.t0 = t; g.hasta = t + (d + 4) * 1000;
    for (const r of g.riv) { r.s = Math.round(entre(NIVELES[g.nivel] + r.extra + (g.azar() - .5) * 260, P.corre ? 130 : 60, 960)); r.d = P.corre ? P.corre[1] - r.s / 1000 * (P.corre[1] - P.corre[0]) : P.dura * (.72 + g.azar() * .26); if (g.corto) r.d = d * .9; }
  }
  function tabla(g, t) { // reparte puntos según el puesto; quien empata recibe lo mismo
    const P = prueba(g); for (const r of g.riv) if (g.r[r.id][1] < 0) g.r[r.id] = [P.corre ? 1000 : r.s, r.s]; for (const id of g.jug) if (g.r[id][1] < 0) g.r[id][1] = P.corre ? Math.round(g.r[id][0] * .1) : g.r[id][0];
    for (const id of quien(g)) { const k = quien(g).filter(o => g.r[o][1] > g.r[id][1]).length; g.r[id][2] = (PUNTOS[k] || 2) * (g.i === g.oro ? 2 : 1); g.p[id] += g.r[id][2]; g.suma[id] += g.r[id][1]; } g.f = 'tabla'; g.listos = []; espera(g, t, 12000);
  }
  // Orden final: [[id, puntos], …]. Si empatan en puntos, decide lo que sumaron en las pruebas
  const orden = g => quien(g).sort((a, b) => g.p[b] - g.p[a] || g.suma[b] - g.suma[a]).map(id => [id, g.p[id]]);
  function paso(g, t) {
    const todos = g.jug.every(i => g.listos.includes(i));
    if (g.f === 'aviso') { if (todos && g.hasta - t > 3300) { g.hasta = t + 3300; return true; } if (t >= g.hasta) { juega(g, t); return true; } return false; }
    if (g.f === 'juega') {
      const P = prueba(g); for (const r of g.riv) { const u = entre((t - g.t0) / 1000 / r.d, 0, 1); g.r[r.id] = [Math.round(P.corre ? 1000 * Math.pow(u, 1.06) : r.s * u), u >= 1 ? r.s : -1]; }
      if (g.jug.every(i => g.r[i][1] >= 0) && g.hasta - t > 2600) g.hasta = t + (g.riv.every(r => g.r[r.id][1] >= 0) ? 900 : 2600); if (t >= g.hasta) tabla(g, t); return true;
    }
    if (g.f === 'tabla') { if (ficha(g.id).entreno) return false; if (!todos && t < g.hasta) return false; if (g.i + 1 < g.lista.length) aviso(g, t); else { g.f = 'podio'; g.listos = []; g.hasta = t + 25000; } return true; }
    return t >= g.hasta ? 'fin' : false;
  }
  // k: 0 = cómo va (0 a 1000), 1 = terminó con ese resultado, 2 = listo para seguir
  function tocar(g, id, k, v) {
    if (!g.jug.includes(id) || !Number.isInteger(k) || !Number.isInteger(v)) return false; if (k === 2) { if ((g.f !== 'aviso' && g.f !== 'tabla') || v !== g.i || g.listos.includes(id)) return false; g.listos.push(id); return true; }
    if (g.f !== 'juega' || g.r[id][1] >= 0 || v < 0 || v > 1000) return false; if (k === 1) { g.r[id][1] = v; if (!prueba(g).corre) g.r[id][0] = v; else if (v > 100) g.r[id][0] = 1000; return true; } if (k === 0) g.r[id][0] = v; return false; // lo que avanza se cuenta en el próximo paso
  }
  function quitar(g, id) { g.jug = g.jug.filter(i => i !== id); g.listos = g.listos.filter(i => i !== id); delete g.p[id]; delete g.suma[id]; delete g.r[id]; }
  const ver = (g, id, t) => ({ j: g.id, ini: g.ini, f: g.f, i: g.i, p: g.lista[g.i], n: g.lista.length, ...(g.i === g.oro ? { oro: 1 } : {}), q: g.q, s: Math.max(0, Math.ceil((g.hasta - t) / 1000)), l: quien(g).map(i => [i, g.p[i], ...g.r[i]]), li: g.listos, ...(g.f === 'podio' ? { o: orden(g) } : {}) });
  return { LISTA, ENTRENOS, SUBE, PRUEBAS, RIVALES, PUNTOS, NIVELES, ficha, crear, paso, tocar, quitar, ver, orden, gano: () => true };
})();
if (typeof module !== 'undefined') module.exports = Desafios;
