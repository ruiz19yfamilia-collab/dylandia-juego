'use strict';
// 🦉 El juego aprende de quien juega: anota qué le sale bien y qué le cuesta, y con eso escoge las misiones del búho (el repaso de retos.js, anunciado por eventos.js).
// Reglas simples, sin internet y sin inteligencia artificial: cada reto y cada materia de la Trivia llevan una nota de 0 a 1 que se mueve un poco con cada respuesta.
// Se guarda en guardado.aprende = { t: { tema: [veces, nota, último día] }, dias: { día: { área: [bien, total] } }, off: 1 si un adulto lo apagó }.
// Son datos de un niño: no salen de la casa, no van en el ranking ni a otros jugadores, y solo los ve un adulto (papas.js), siempre en positivo.
const AREAS_A = { // área: [dibujo, nombre, idea para hacer en casa]
  numeros: ['🔢', 'Números', 'Cuenten monedas juntos o repartan una fruta en partes iguales.'], leer: ['📖', 'Leer y hablar', 'Lean un cuento corto antes de dormir y pregunten: «¿qué pasará después?».'],
  logica: ['🧠', 'Pensar con lógica', 'Jueguen a adivinar qué sigue: cuchara, tenedor, cuchara…'], memoria: ['🃏', 'Memoria', 'Pongan cinco cosas en la mesa, tapen una y adivinen cuál falta.'], espacio: ['🧭', 'Espacio y figuras', 'Armen un mapa de la casa y escondan un tesoro.'],
  mundo: ['🌍', 'El mundo', 'Miren juntos un mapa o busquen un animal que no conozcan.'], naturaleza: ['🌿', 'Naturaleza', 'Siembren un fríjol en algodón y mírenlo crecer.'], musica: ['🥁', 'Música y ritmo', 'Sigan una canción con las palmas o con una cuchara.'],
  cuerpo: ['🤸', 'Cuerpo y atención', 'Jueguen a las estatuas o a «Simón manda».'], sentir: ['💛', 'Emociones', 'En la cena, cada uno cuenta algo que lo alegró y algo que le costó.'], amigos: ['🤝', 'Convivir', 'Escojan juntos una ayuda para alguien de la familia.']
};
const DE_AREA = { cuentas: 'numeros', balanza: 'numeros', reloj: 'numeros', caja: 'numeros', numero: 'numeros', menor: 'numeros', cubos: 'espacio', lectura: 'leer', acertijos: 'leer', palabras: 'leer', contrarios: 'leer', frase: 'leer', verdad: 'mundo', sopa: 'leer', aventura: 'leer', detective: 'logica', logica: 'logica', codigo: 'logica', apagar: 'logica', torre: 'logica', sudoku: 'logica', intruso: 'logica', robot: 'espacio', laberinto: 'espacio', giro: 'espacio', brujula: 'espacio', trazo: 'espacio', memoria: 'memoria', parejas: 'memoria', emociones: 'sentir', calma: 'sentir', amigos: 'amigos', acuerdo: 'amigos', ritmo: 'musica', turno: 'cuerpo', moverse: 'cuerpo', natura: 'naturaleza', tesoro: 'leer', taxi: 'leer', pedido: 'numeros',
  'm:mate': 'numeros', 'm:ciencia': 'naturaleza', 'm:natura': 'naturaleza', 'm:geo': 'mundo', 'm:historia': 'mundo', 'm:lengua': 'leer', 'm:ingles': 'leer', 'm:arte': 'mundo', 'm:musica': 'musica', 'm:deporte': 'cuerpo', 'm:cultura': 'mundo' };
// Lo que enseña el búho: [el truco, la pista corta para cuando se equivoca]
const TRUCOS_B = {
  cuentas: ['Cuando compras, sumas lo que cuesta cada cosa. Cuando te devuelven, restas: lo que diste menos lo que vale. ¡Puedes usar los dedos!', 'Busca qué te preguntan: ¿juntar o quitar?'],
  balanza: ['Empieza por la línea que tiene una sola fruta repetida. Si 🍎 + 🍎 = 8, cada una vale la mitad: 4. Después usa ese número en la otra línea.', 'Primero la línea de frutas iguales.'],
  reloj: ['La aguja corta y roja dice la hora. La larga y azul dice los minutos: cada número vale 5. Si la larga está en el 3, son 15 minutos.', 'Corta: hora. Larga: minutos, de 5 en 5.'],
  caja: ['Empieza por la moneda más grande que quepa. Después llena lo que falta con las pequeñas.', 'Primero la grande, después las pequeñas.'],
  numero: ['Mira el número al que debes llegar. ¿Está lejos? Prueba a multiplicar. ¿Está cerca? Prueba a sumar o a restar.', 'Prueba dos números y mira cuánto falta.'],
  menor: ['Compara de a dos. Entre números de dos cifras, mira primero la de la izquierda: 31 es menor que 42 porque 3 es menor que 4.', 'Busca primero el más pequeño de todos.'],
  cubos: ['Cuenta por pisos, de abajo hacia arriba. Debajo de un cubo alto siempre hay otros que lo sostienen, aunque no se vean.', 'Los de arriba tienen cubos escondidos debajo.'],
  lectura: ['Lee una vez completo. Después lee la pregunta y vuelve a buscar en el cuento la parte que la responde.', 'La respuesta está en el cuento: vuelve a leerlo.'],
  acertijos: ['Lee cada pista y piensa en algo que cumpla TODAS, no solo una. Descarta las que fallen en alguna.', '¿Cuál cumple todas las pistas?'],
  palabras: ['Mira el dibujo y di la palabra en voz alta, despacio. ¿Con qué sonido empieza? Esa es la primera letra.', 'Di la palabra despacio: ¿cómo empieza?'],
  contrarios: ['Un contrario es lo opuesto: si algo no es grande, es pequeño. Prueba así: «No es… es…».', 'Di: «No es… es…» con cada opción.'],
  frase: ['Casi todas las frases empiezan con quién: «El perro…». Después viene qué hace: «…corre». Y al final, cómo o dónde.', '¿Quién? ¿Qué hace? ¿Dónde?'],
  verdad: ['Pregúntate: ¿lo he visto?, ¿tiene sentido? Cuidado con «siempre» y «nunca»: a veces esconden una mentira.', 'Piensa en un ejemplo que lo compruebe.'],
  sopa: ['Busca la primera letra de la palabra. Cuando la encuentres, mira a su alrededor si está la segunda.', 'Busca la primera letra y mira alrededor.'],
  detective: ['Lee pista por pista y ve quitando a los que no pueden ser. El que queda es la respuesta.', 'Quita a los que no pueden ser.'],
  logica: ['Mira qué cambia de uno al siguiente. ¿Se repite un grupo? ¿Crece siempre igual? Dilo en voz alta y oirás el patrón.', 'Dilo en voz alta: ¿qué se repite?'],
  codigo: ['Cada intento te da una pista. Cambia solo una cosa a la vez: así sabes qué fue lo que ayudó.', 'Cambia solo una cosa en cada intento.'],
  apagar: ['Cada luz cambia también a sus vecinas. Empieza arriba y ve apagando fila por fila, tocando justo debajo de las encendidas.', 'Toca debajo de la luz que quieres apagar.'],
  torre: ['Para mover el disco grande, primero hay que quitarle los pequeños de encima. Déjalos en el palo del medio.', 'Primero, los pequeños al palo que sobra.'],
  sudoku: ['Busca la fila que tenga más figuras puestas. La que falta es la única que no está repetida.', '¿Qué figura falta en esa fila?'],
  intruso: ['Pregúntate para qué sirve cada cosa o de qué familia es. Tres se parecen y una no.', '¿Qué tienen en común las otras tres?'],
  robot: ['Pon el dedo en el robot y camina con él cuadro por cuadro. Cada cuadro es una flecha.', 'Sigue el camino con el dedo, cuadro por cuadro.'],
  laberinto: ['Empieza por la salida y vuelve hacia atrás: casi siempre hay menos caminos para confundirse.', 'Prueba a mirar desde la salida.'],
  giro: ['Escoge una punta de la figura y síguela mientras gira, como la aguja de un reloj.', 'Sigue una sola punta mientras gira.'],
  brujula: ['El norte está arriba y el sur, abajo. El este está a la derecha y el oeste, a la izquierda.', 'Norte arriba, este a la derecha.'],
  trazo: ['Mira primero las esquinas y los rincones: tienen menos entradas. Pasa por ellos antes de que queden encerrados.', 'No dejes rincones solos.'],
  memoria: ['Di los colores en voz baja mientras se prenden: «rojo, azul, azul». Repetirlos ayuda a la memoria.', 'Dilos en voz baja en orden.'],
  parejas: ['Al mirar las cartas, inventa una historia: «el perro está al lado de la pizza». Así es más fácil recordarlas.', 'Recuerda qué había al lado.'],
  emociones: ['Mira qué pasó y piensa: «¿cómo me sentiría yo?». La cara, la voz y el cuerpo también dan pistas.', '¿Cómo te sentirías tú?'],
  amigos: ['Ponte en los zapatos del otro. La mejor idea casi siempre es la que deja bien a los dos.', '¿Cuál deja bien a los dos?'],
  acuerdo: ['Los pasos para hacer las paces: me calmo, digo cómo me siento, escucho y buscamos una solución para los dos.', 'Me calmo, lo digo, escucho y arreglo.'],
  calma: ['Cuando sientas enojo o nervios, respira por la nariz contando hasta tres y bota el aire como si apagaras una vela.', 'Despacio, como apagando una vela.'],
  ritmo: ['Di el ritmo con la boca antes de tocar: «tan, tan, …, tan». Los silencios también se cuentan.', 'Di «tan» en cada tambor.'],
  turno: ['Mira la pelota, no el botón. Prepárate cuando esté en el amigo que va antes de ti.', 'Espera a que llegue a tu carita.'],
  moverse: ['Mientras te mueves, repite en tu cabeza el nombre de cada movimiento: así recuerdas el orden.', 'Repite los movimientos en orden.'],
  natura: ['Piensa dónde vive cada ser y qué necesita: agua, luz, comida y un lugar seguro. Todo está conectado.', '¿Qué necesita para vivir?']
};
const TRUCO_MATERIA = ['Lee la pregunta completa y quita primero las respuestas que sabes que no son. Entre las que quedan es más fácil escoger.', 'Quita las que sabes que no son.'];

const Aprende = (() => {
  const CIUDAD = ['aventura', 'tesoro', 'taxi', 'pedido'], SUAVE = .34, CUESTA = .55, VISTAS = 3, DIAS = 21; let ultimos = [];
  const objeto = v => !!v && typeof v === 'object' && !Array.isArray(v), dia = (t = Date.now()) => new Date(t).toLocaleDateString('sv');
  const vale = t => Object.prototype.hasOwnProperty.call(DE_AREA, t);
  const datos = g => { if (!objeto(g.aprende)) g.aprende = {}; const a = g.aprende; if (!objeto(a.t)) a.t = {}; if (!objeto(a.dias)) a.dias = {}; return a; };
  const de = (g, t) => { const l = datos(g).t[t]; return Array.isArray(l) && l.every(v => typeof v === 'number' || typeof v === 'string') ? l : [0, .7, '']; };
  // bien: 1 a la primera, .6 con ayuda, 0 si no salió
  function anota(g, t, bien) {
    if (!vale(t)) return; const a = datos(g), [n, v] = de(g, t); a.t[t] = [Math.min(999, n + 1), +(v + (bien - v) * SUAVE).toFixed(3), dia()];
    const h = a.dias[dia()] = objeto(a.dias[dia()]) ? a.dias[dia()] : {}, k = DE_AREA[t], l = Array.isArray(h[k]) ? h[k] : h[k] = [0, 0]; if (bien > 0) l[0]++; l[1]++; const viejos = Object.keys(a.dias).sort(); while (viejos.length > DIAS) delete a.dias[viejos.shift()];
  }
  const leCuesta = g => Object.keys(datos(g).t).filter(t => vale(t) && !CIUDAD.includes(t) && de(g, t)[0] >= VISTAS && de(g, t)[1] < CUESTA).sort((a, b) => de(g, a)[1] - de(g, b)[1]);
  // Qué proponer: casi siempre algo que le cuesta (de los cuatro primeros); a veces, algo que casi no ha jugado, para probar de todo. { t, n: nivel, nuevo }
  function elige(g, nivel, azar = Math.random) {
    const uno = l => l[Math.floor(azar() * l.length)], libre = t => !ultimos.includes(t), c = leCuesta(g).filter(libre).slice(0, 4), area = k => Object.keys(DE_AREA).filter(t => DE_AREA[t] === k).reduce((s, t) => s + de(g, t)[0], 0);
    let t = '', nuevo = false; if (c.length && azar() < .7) t = uno(c); else { const l = Object.keys(TRUCOS_B).filter(libre), menos = [...new Set(l.map(q => DE_AREA[q]))].sort((a, b) => area(a) - area(b) || azar() - .5).slice(0, 3), k = uno(menos); t = uno(l.filter(q => DE_AREA[q] === k)); nuevo = true; }
    ultimos = [...ultimos, t].slice(-4); return { t, n: nuevo ? Math.max(1, Math.min(2, nivel(t) - 1)) : Math.max(1, nivel(t) - 1), nuevo };
  }
  // Para el adulto: por área, cuánto ha practicado y cómo va (0 sin datos, 1 creciendo, 2 bien, 3 muy bien)
  function resumen(g) {
    const a = datos(g), desde = dia(Date.now() - 6 * 864e5); return Object.entries(AREAS_A).map(([k, [ico, nombre, idea]]) => { const l = Object.keys(a.t).filter(t => DE_AREA[t] === k).map(t => de(g, t)), n = l.reduce((s, q) => s + q[0], 0), v = n ? l.reduce((s, q) => s + q[0] * q[1], 0) / n : 0; let sem = 0; for (const [d, h] of Object.entries(a.dias)) if (d >= desde && objeto(h) && Array.isArray(h[k])) sem += +h[k][1] || 0; return { k, ico, nombre, idea, n, sem, va: n < VISTAS ? 0 : v < CUESTA ? 1 : v < .8 ? 2 : 3 }; });
  }
  const truco = t => TRUCOS_B[t] || TRUCO_MATERIA;
  return { anota, datos, de, leCuesta, elige, resumen, truco, activo: g => !datos(g).off, apagar: (g, si) => { if (si) datos(g).off = 1; else delete datos(g).off; }, borrar: g => { const o = datos(g).off; g.aprende = o ? { off: 1 } : {}; ultimos = []; } };
})();
