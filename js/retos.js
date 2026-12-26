'use strict';
// Juegos mentales de Dylandia: lectura, palabras, memoria, cuentas, lógica y tesoros con pistas.
// Aparecen como favores que piden los vecinos (❓) y también en el menú, en Retos.
// Cada reto resuelto da diamantes 💎, y con ellos se ganan los carros únicos (UNICOS, en modelos.js).
// Para agregar una lectura: [historia, pregunta, respuesta buena, mala, mala]. {n} es el nombre del jugador.
const LECTURAS = [
  [ // Nivel 1
    ['Canelo es un perro café. Le gusta dormir debajo del carro rojo.', '¿Dónde duerme Canelo?', 'Debajo del carro', 'En la cama', 'En el parque'],
    ['Ana compró un helado de fresa. Hacía mucho calor y se derritió.', '¿Por qué se derritió el helado?', 'Porque hacía calor', 'Porque era de fresa', 'Porque se cayó'],
    ['El bus amarillo lleva a los niños a la escuela. Sale muy temprano.', '¿A dónde van los niños?', 'A la escuela', 'A la playa', 'Al aeropuerto'],
    ['Leo tiene dos gatos. Uno es negro y el otro es blanco.', '¿Cuántos gatos tiene Leo?', 'Dos', 'Uno', 'Tres'],
    ['La policía encendió la sirena. Un carro iba demasiado rápido.', '¿Por qué sonó la sirena?', 'Un carro iba muy rápido', 'Había una fiesta', 'Se perdió un perro'],
    ['Copo es un conejo blanco. Salta mucho cuando ve zanahorias.', '¿Qué pone contento a Copo?', 'Las zanahorias', 'La lluvia', 'Los carros'],
    ['Nina lavó su carro. Después llovió y se ensució otra vez.', '¿Qué pasó después de lavar el carro?', 'Llovió', 'Nina lo vendió', 'Se dañó'],
    ['En Villa Nieve hace frío. La gente usa gorro y bufanda.', '¿Qué usa la gente en Villa Nieve?', 'Gorro y bufanda', 'Traje de baño', 'Gafas de sol']
  ],
  [ // Nivel 2
    ['Tito quería ganar la carrera. Aceleró tanto en la curva que se salió de la pista. Rex, que iba más despacio, llegó primero.', '¿Por qué perdió Tito?', 'Tomó la curva muy rápido', 'Se quedó sin gasolina', 'Rex lo empujó'],
    ['Lola la tortuga salió a pasear a las ocho. Llegó al parque a las doce, justo para el almuerzo. "¡Qué rápido vine hoy!", dijo.', '¿A qué hora llegó Lola al parque?', 'A las doce', 'A las ocho', 'De noche'],
    ['El mecánico revisó el carro de Luna. El motor estaba bien y las llantas también. Pero los frenos no servían.', '¿Qué hay que arreglar?', 'Los frenos', 'Las llantas', 'El motor'],
    ['Coco encontró una billetera en la calle. Pudo quedarse con el dinero, pero buscó a su dueño y se la devolvió.', '¿Cómo es Coco?', 'Honesto', 'Miedoso', 'Perezoso'],
    ['Sombra es un gato que no sale cuando llueve. Hoy Sombra está mirando por la ventana y no quiere salir.', '¿Cómo está el día?', 'Está lloviendo', 'Hace mucho sol', 'Es de noche'],
    ['Para ir a Dunas, {n} pagó 60 monedas. En el desierto vio cactus, arena y palmeras. Lo que más le gustó fueron los cactus.', '¿Qué le gustó más?', 'Los cactus', 'El avión', 'Las palmeras'],
    ['El camión de bomberos pasó sin sirena. Los bomberos iban riendo y comiendo pizza. Ya habían apagado el fuego.', '¿Por qué iban tranquilos?', 'Ya habían terminado', 'Se perdieron', 'No tenían agua'],
    ['Primero, Paco el loro aprendió a decir "hola". Luego aprendió "gracias". Ayer aprendió a decir "¡más galletas!".', '¿Qué aprendió primero?', 'Hola', 'Gracias', 'Más galletas']
  ],
  [ // Nivel 3
    ['Nadie entendía por qué el panadero dejaba cada noche un pan en la puerta. Una mañana, un perrito flaco ya no estaba tan flaco, y movía la cola cada vez que veía al panadero.', '¿Para quién era el pan?', 'Para el perrito', 'Para un ladrón', 'Para el panadero'],
    ['Nina y Turbo hicieron una apuesta: quien llegara de último lavaría los dos carros. El domingo, Turbo pasó toda la tarde con un balde y una esponja mientras Nina comía helado.', '¿Quién ganó la carrera?', 'Nina', 'Turbo', 'Empataron'],
    ['En Ciudad Neón siempre es de noche. Por eso las flores no crecen en los jardines, y los niños las dibujan con luces de colores en las paredes.', '¿Por qué dibujan flores?', 'Porque allí no crecen', 'Porque es una tarea', 'Porque no les gustan'],
    ['Luna guardó 10 monedas cada semana. Sus amigos gastaban todo en dulces y se reían de ella. A los dos meses, Luna estrenó una bicicleta y se la prestó a todos.', '¿Qué enseña esta historia?', 'Ahorrar vale la pena', 'Los dulces son malos', 'No hay que tener amigos'],
    ['El piloto miró las nubes negras y dijo: "Hoy nos quedamos en tierra". Algunos pasajeros se enojaron. Una hora después cayó una tormenta con rayos.', '¿Por qué hizo bien el piloto?', 'Cuidó a los pasajeros', 'Quería descansar', 'El avión estaba dañado'],
    ['Zorri escondió su comida en tres lugares: bajo el árbol, detrás de la fuente y junto a la rampa. Una ardilla encontró la del árbol y la lluvia se llevó la de la rampa.', '¿Dónde queda comida?', 'Detrás de la fuente', 'Bajo el árbol', 'Junto a la rampa'],
    ['Rex decía que no necesitaba ayuda de nadie. Pero cuando su carro se quedó en el barro, seis amigos lo empujaron. Desde ese día, Rex siempre lleva una cuerda por si alguien la necesita.', '¿Qué aprendió Rex?', 'A ayudar a los demás', 'A manejar en barro', 'A no salir de casa'],
    ['—¿Trajiste el paraguas? —preguntó mamá. {n} miró sus zapatos mojados, su pelo chorreando y sonrió con vergüenza.', '¿Trajo el paraguas?', 'No, y se mojó', 'Sí, lo tenía', 'No llovió']
  ],
  [ // Nivel 4: experto. La respuesta no está escrita: hay que deducirla
    ['Cuando Marta llegó, la vela estaba apagada, pero todavía salía humo. La ventana estaba cerrada y no había nadie en el cuarto.', '¿Qué sabe Marta?', 'Alguien estuvo ahí hace poco', 'La vela nunca se usó', 'El viento apagó la vela'],
    ['Tres hermanos comparten un paraguas. El mayor siempre llega con el hombro izquierdo mojado, la menor con el derecho y el del medio, seco.', '¿Dónde camina el del medio?', 'En el centro', 'A la izquierda', 'Adelante'],
    ['El reloj de la plaza se adelanta 10 minutos. Nico lo miró: marcaba las 4:05. Su bus sale a las 4:00 en punto.', '¿Alcanza Nico el bus?', 'Sí, son las 3:55', 'No, ya se fue', 'No, son las 4:15'],
    ['Doña Rosa vende más paraguas cuando hay sol. «La gente compra tranquila», dice. «Cuando llueve, nadie sale a la calle».', '¿Por qué vende poco cuando llueve?', 'Porque la gente no sale', 'Porque se le acaban', 'Porque son caros'],
    ['Lucas encontró huellas en la nieve que iban hasta un árbol y ahí terminaban. No había huellas de regreso.', '¿Qué animal pudo ser?', 'Un gato que trepó', 'Un perro que volvió', 'Un pez'],
    ['La abuela le puso sal al café y azúcar a la sopa. Nadie dijo nada, pero todos pidieron agua. Ella probó, se rio y guardó los dos frascos iguales en lugares distintos.', '¿Por qué se equivocó?', 'Los frascos eran iguales', 'No sabía cocinar', 'Quería hacer una broma'],
    ['Pablo corre más que Inés. Inés corre más que Tomás. Sara corre menos que Tomás, pero nunca se rinde.', '¿Quién llega de tercero?', 'Tomás', 'Inés', 'Sara'],
    ['—Es el mejor regalo que me han dado —dijo Leo, y lo dejó en el cajón sin abrirlo bien. Su hermana lo miró y entendió todo.', '¿Qué entendió su hermana?', 'Que no le gustó', 'Que le encantó', 'Que no era para él']
  ]
];
// Acertijos: [pregunta, buena, mala, mala]
const ACERTIJOS = [
  [
    ['Tengo tres luces y nunca hablo, pero todos los carros me hacen caso.', 'El semáforo', 'La bocina', 'La linterna'],
    ['Soy blanca y fría. Caigo del cielo y conmigo haces un muñeco.', 'La nieve', 'La lluvia', 'La arena'],
    ['Tengo muchos dientes, pero no muerdo. Te ayudo con el pelo.', 'El peine', 'El cocodrilo', 'La gorra'],
    ['Salto muy alto y llevo a mi bebé en una bolsa de mi barriga.', 'El canguro', 'La rana', 'El conejo'],
    ['Me abres cuando llueve y me cierras cuando sale el sol.', 'El paraguas', 'La ventana', 'La bota'],
    ['Voy de flor en flor y hago algo muy dulce.', 'La abeja', 'La mariposa', 'El pastelero'],
    ['Salgo de noche. A veces soy redonda y a veces parezco una uña.', 'La luna', 'El sol', 'La nube'],
    ['Llevo mi casa en la espalda y camino despacio.', 'El caracol', 'El perro', 'El camión']
  ], [
    ['Mientras más le quitas, más grande se hace.', 'Un hoyo', 'Un globo', 'Un pastel'],
    ['Tengo agujas, pero no sé coser. Siempre te digo la hora.', 'El reloj', 'El cactus', 'El calendario'],
    ['Tengo hojas y no soy árbol. Tengo lomo y no soy caballo.', 'El libro', 'La lechuga', 'El burro'],
    ['Te sigo todo el día y hago lo mismo que tú. En la oscuridad desaparezco.', 'Tu sombra', 'Tu perro', 'Tu espejo'],
    ['Me mojo mientras te seco.', 'La toalla', 'El jabón', 'El sol'],
    ['Tengo ciudades sin casas y ríos sin agua.', 'El mapa', 'El desierto', 'El barco'],
    ['Si dices mi nombre, me rompes.', 'El silencio', 'El vidrio', 'El huevo'],
    ['Viajo por todo el mundo sin salir de la esquina del sobre.', 'La estampilla', 'El cartero', 'El avión']
  ], [
    ['En una carrera adelantas al que va segundo. ¿En qué puesto quedas?', 'Segundo', 'Primero', 'Tercero'],
    ['El papá de Ana tiene tres hijas: Lala, Lela y…', 'Ana', 'Lila', 'Lola'],
    ['¿Qué pesa más: un kilo de plumas o un kilo de hierro?', 'Pesan igual', 'El hierro', 'Las plumas'],
    ['Un tren eléctrico va hacia el norte. El viento sopla hacia el sur. ¿Hacia dónde va su humo?', 'No echa humo', 'Hacia el sur', 'Hacia el norte'],
    ['Hay tres manzanas y tú te llevas dos. ¿Cuántas manzanas tienes?', 'Dos', 'Una', 'Tres'],
    ['Algunos meses tienen 31 días. ¿Cuántos meses tienen 28 días?', 'Todos', 'Uno', 'Seis'],
    ['Un gallo pone un huevo en la punta del techo. ¿Hacia qué lado rueda?', 'Los gallos no ponen huevos', 'Hacia la derecha', 'Hacia la izquierda'],
    ['Si ayer fue lunes, ¿qué día será mañana?', 'Miércoles', 'Martes', 'Jueves']
  ],
  [
    ['Un caracol sube 3 metros de día y resbala 2 de noche. El pozo mide 5 metros. ¿En qué día sale?', 'El tercero', 'El quinto', 'El segundo'],
    ['Tienes un fósforo y entras a un cuarto con una vela, una lámpara y una estufa. ¿Qué enciendes primero?', 'El fósforo', 'La vela', 'La estufa'],
    ['Dos padres y dos hijos comen un huevo cada uno. Solo comen 3 huevos. ¿Cómo es posible?', 'Son abuelo, papá e hijo', 'Uno no comió', 'Un huevo era doble'],
    ['¿Qué número sigue siendo igual si lo pones de cabeza?', '8', '7', '4'],
    ['Lo compras para comer, pero nunca te lo comes.', 'El plato', 'El pan', 'La sopa'],
    ['Cinco máquinas hacen 5 juguetes en 5 minutos. ¿Cuánto tardan 100 máquinas en hacer 100 juguetes?', '5 minutos', '100 minutos', '20 minutos'],
    ['Un ladrillo pesa 1 kilo más medio ladrillo. ¿Cuánto pesa el ladrillo?', '2 kilos', '1 kilo y medio', '3 kilos'],
    ['Es tuyo, pero los demás lo usan más que tú.', 'Tu nombre', 'Tu cama', 'Tu zapato'],
    ['Mientras más hay, menos ves.', 'La oscuridad', 'La luz', 'Las ventanas']
  ]
];
// Aventuras: una historia por escenas. Cada escena es [texto, pregunta, buena, mala, mala]
const AVENTURAS = [
  { nombre: '🐉 El huevo del dragón', e: [
    ['En el parque, {n} encuentra un huevo enorme y tibio. Al lado hay una nota: «Mi bebé nace cuando tiene calor. No lo mojes».', '¿Qué haces con el huevo?', 'Lo abrigo con una manta', 'Lo lavo en la fuente', 'Lo meto en hielo'],
    ['¡Crac! Nace un dragoncito verde con mucha hambre. Pero arruga la nariz con todo lo que pica y con todo lo que está frío.', '¿Qué le das de comer?', 'Un pan calentito', 'Un helado', 'Un chile picante'],
    ['Quiere volver con su mamá. Ella dejó huellas: 1 en la calle, 2 en el puente, 4 en la playa…', '¿Cuántas huellas habrá en la montaña?', '8', '5', '6'],
    ['En la montaña hay tres cuevas. La de la izquierda está llena de telarañas. De la del centro sale humo. En la de la derecha hay agua.', '¿Dónde vive la mamá dragona?', 'En la del centro', 'En la izquierda', 'En la derecha']
  ], fin: 'La mamá dragona abraza a su bebé y te lleva a volar por encima de las nubes. ¡Gracias, {n}!' },
  { nombre: '🤖 El robot sin memoria', e: [
    ['Un robot está sentado en la acera. «Olvidé mi nombre», dice. En su espalda está escrito al revés: IBOT.', '¿Cómo se llama el robot?', 'TOBI', 'BOTI', 'TIBO'],
    ['Tobi casi no tiene energía. Su manual dice: «Primero abre la tapa. Después conecta el cable. Al final, aprieta el botón verde».', 'Ya abriste la tapa. ¿Qué sigue?', 'Conectar el cable', 'Apretar el botón', 'Cerrar la tapa'],
    ['«Mi casa no es roja y tampoco es la más alta», recuerda Tobi. Ves una casa roja, una torre azul altísima y una casita amarilla.', '¿Cuál es la casa de Tobi?', 'La casita amarilla', 'La casa roja', 'La torre azul'],
    ['La puerta pide un número secreto: «Es mayor que 10, es menor que 15 y termina en 2».', '¿Cuál es el número?', '12', '14', '22']
  ], fin: 'La puerta se abre y la inventora de Tobi salta de alegría. «¡Gracias, {n}! Sin ti no habría vuelto a casa».' },
  { nombre: '🏴‍☠️ El mapa del pirata', e: [
    ['Dentro de una botella, {n} encuentra un mapa. Dice: «Camina hacia donde sale el sol».', '¿Hacia dónde caminas?', 'Hacia el este', 'Hacia el oeste', 'Hacia el norte'],
    ['Un loro cuida el puente. «Solo pasa quien me diga un animal que vuela y no tiene plumas».', '¿Qué le respondes?', 'El murciélago', 'La gallina', 'El águila'],
    ['El loro te da tres llaves: una de oro, una de plata y una de madera. El mapa dice: «La llave buena no brilla».', '¿Cuál usas?', 'La de madera', 'La de oro', 'La de plata'],
    ['¡Se abre el cofre! Hay 12 monedas de chocolate para repartir igual entre tú, el loro y el pirata.', '¿Cuántas le tocan a cada uno?', '4', '6', '3']
  ], fin: 'El pirata se ríe tan fuerte que se le cae el sombrero. «¡{n}, desde hoy eres de mi tripulación!».' },
  { nombre: '🚀 Perdidos en el espacio', e: [
    ['Tu nave tiene tres botones. El cartel dice: «El rojo apaga todo. El azul abre la puerta. El verde enciende el motor».', 'Quieres despegar. ¿Cuál aprietas?', 'El verde', 'El rojo', 'El azul'],
    ['Por la ventana ves un planeta con anillos, uno rojo y uno azul con nubes blancas. Quieres saludar a tu familia.', '¿A cuál planeta saludas?', 'Al azul con nubes', 'Al rojo', 'Al de los anillos'],
    ['Un marciano te habla. En su idioma, «zip zip» es hola y «zip zop» es gracias. Te acaba de regalar una piedra brillante.', '¿Qué le dices?', 'Zip zop', 'Zip zip', 'Zop zop'],
    ['Para volver necesitas llenar 3 tanques. Cada tanque se llena con 5 estrellas.', '¿Cuántas estrellas necesitas?', '15', '8', '10']
  ], fin: 'Aterrizas en Dylandia justo a la hora de la cena. En tu bolsillo, la piedra todavía brilla.' }
];
const PALABRAS = [
  [['GATO', '🐱'], ['LUNA', '🌙'], ['PERRO', '🐶'], ['LLAVE', '🔑'], ['BUS', '🚌'], ['FLOR', '🌸'], ['PATO', '🦆'], ['ROJO', '🔴'], ['NIEVE', '❄️'], ['QUESO', '🧀']],
  [['RUEDA', '🛞'], ['CONEJO', '🐰'], ['ESTRELLA', '⭐'], ['CAMIÓN', '🚚'], ['HELADO', '🍦'], ['TESORO', '💰'], ['CACTUS', '🌵'], ['BOMBERO', '🧑‍🚒'], ['ZAPATO', '👟'], ['AVIÓN', '✈️']],
  [['SEMÁFORO', '🚦'], ['BICICLETA', '🚲'], ['DINOSAURIO', '🦕'], ['TORTUGA', '🐢'], ['PARAGUAS', '☂️'], ['MARIPOSA', '🦋'], ['CAMPEÓN', '🏆'], ['MECÁNICO', '🧑‍🔧'], ['PALMERA', '🌴'], ['COHETE', '🚀']],
  [['HELICÓPTERO', '🚁'], ['ASTRONAUTA', '🧑‍🚀'], ['CALABAZA', '🎃'], ['MURCIÉLAGO', '🦇'], ['TELESCOPIO', '🔭'], ['UNICORNIO', '🦄'], ['PINGÜINO', '🐧'], ['SAXOFÓN', '🎷'], ['HAMBURGUESA', '🍔'], ['AMBULANCIA', '🚑']]
];
// Pistas de tesoros: de clara a difícil. Hay que leerlas para saber a dónde ir.
const PISTAS = {
  parque: ['El tesoro está en un parque. Busca cerca de la fuente de agua.', 'Ve donde hay muchos árboles y flores, y el agua sale de una piedra.', 'Allí el agua baila y no es el mar. Las bancas descansan, aunque nunca trabajan.'],
  refugio: ['El tesoro está en el refugio de animales. Mira cerca de los corrales.', 'Ve donde los animales esperan a que alguien los lleve a casa.', 'Unos ladran, otros maúllan, y todos sueñan con lo mismo: una familia.'],
  aeropuerto: ['El tesoro está en el aeropuerto, cerca del avión.', 'Ve donde se compran pasajes para otras ciudades.', 'Tiene una torre muy alta y un pájaro de metal que duerme en el suelo.'],
  rampas: ['El tesoro está en la plaza de las rampas, justo en el centro.', 'Ve donde los carros pueden saltar por el aire. Son cuatro y son anaranjadas.', 'Aquí los carros aprenden a volar, pero solo un ratico.'],
  playa: ['El tesoro está en la playa. Maneja hasta la orilla del mar.', 'Ve donde se acaba la ciudad y empieza la arena.', 'Llegan una tras otra, hacen espuma y se van. Espéralas donde termina el camino.']
};
// Detective experto: tres hablan y solo una frase es verdad. Se prueba con cada culpable hasta que quede un caso con una sola solución
function casoDificil(mezcla, uno) {
  const G = [['Ana', 'Beto', 'Caro'], ['Lila', 'Memo', 'Nico'], ['Sofi', 'Tomás', 'Vale']]; for (;;) {
    const q = mezcla(uno(G)), dicen = q.map(yo => { const otros = q.filter(p => p !== yo), o = uno(otros); return uno([{ t: 'Yo no fui', v: c => c !== yo }, { t: `Fue ${o}`, v: c => c === o }, { t: `${o} no fue`, v: c => c !== o }, { t: 'Fui yo', v: c => c === yo }]); }), casos = q.filter(c => dicen.filter(f => f.v(c)).length === 1); if (casos.length !== 1 || new Set(dicen.map(f => f.t)).size < 2) continue;
    return { quienes: q, dicen, culpable: casos[0], texto: `Alguien se comió ${uno(['el pastel', 'la pizza', 'las galletas'])}. ¡Solo UNO dice la verdad!\n${q.map((n, i) => `${n}: «${dicen[i].t}».`).join('\n')}` };
  }
}
const Retos = (() => {
  const $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v), dado = n => Math.floor(Math.random() * n), uno = l => l[dado(l.length)];
  const mezcla = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  const TIPOS_R = { // [dibujo, nombre, qué se hace, grupo]; hay más en juegos.js
    aventura: ['🐉', 'Aventuras', 'Tú decides qué pasa', 'leer'], acertijos: ['🦉', 'Acertijos', 'Adivina qué es', 'leer'], detective: ['🕵️', 'Detective', 'Sigue las pistas', 'pensar'],
    tesoro: ['🗺️', 'Tesoro escondido', 'Lee la pista y búscalo', 'ciudad'], lectura: ['📖', 'Cuentos', 'Lee y responde', 'leer'], palabras: ['🔤', 'Letras locas', 'Arma la palabra', 'leer'],
    memoria: ['🚦', 'Semáforo loco', 'Repite los colores', 'pensar'], cuentas: ['🍦', 'La tienda', 'Ayuda con las cuentas', 'numeros'], logica: ['🧠', '¿Qué sigue?', 'Descubre el orden', 'pensar'], ...MODOS_MAS
  };
  // ---------- Diamantes y carros únicos ----------
  const ICO = { dragon: '🐉', robot: '🤖', pirata: '🏴‍☠️', galaxia: '🌌', diamante: '👑', cometa: '☄️', nube: '☁️' }, hoy = () => new Date().toLocaleDateString('sv');
  let ganado = null, castillo = null, sigue = null, fianza = null, resuelto = false;
  // El primer reto de cada clase vale doble cada día: así conviene variar
  function gemas(t, n) { const d = datos(t), g = J.guardado; if (d.hoy !== hoy()) { d.hoy = hoy(); if (TIPOS_R[t]) n = Economia.gemas(g, n); n *= 2; if (TIPOS_R[t]) retoDelDia(); } else if (TIPOS_R[t]) n = Economia.gemas(g, n); g.diamantes = (g.diamantes || 0) + n; if (TIPOS_R[t]) logro(t); else premiar(); J.guardar(); contar(); return n; }
  // Cada reto ganado acerca a su premio (PREMIO_RETO, en premios.js). «familia» junta todos los retos en familia
  const veces = t => Math.floor((J.guardado.logros || {})[t]) || 0;
  function logro(t) { Atleta.sumar('concentracion', 15); if (t !== 'familia') Niveles.sumar('reto', 30); if (!PREMIO_RETO[t]) return; const g = J.guardado, l = g.logros = g.logros || {}; l[t] = veces(t) + 1; premiar(); if (veces(t) === VECES_RETO(t) && !recibido(claveR(t))) noticias.unshift(`${PREMIO_RETO[t][3]} ¡Ganaste: ${PREMIO_RETO[t][2]}!`); }
  // Lo ganado fuera de la pantalla de retos se cuenta con un aviso
  const contar = () => setTimeout(() => { if (noticias.length && $('reto').classList.contains('oculto')) J.aviso(leerNoticias()); }, 3200);
  // Cofre del día: tres retos distintos en un mismo día
  const PARA_COFRE = 3, distintosHoy = () => Object.keys(TIPOS_R).filter(t => datos(t).hoy === hoy()).length;
  function retoDelDia() { const g = J.guardado; if (g.cofreDia === hoy() || distintosHoy() < PARA_COFRE) return; g.cofreDia = hoy(); g.diamantes = (g.diamantes || 0) + 3; J.ganar(30); noticias.push('🎁 ¡Cofre del día! +3 💎 +30 🪙'); }
  // Entrega los premios (premios.js) que ya se alcanzaron: los del camino de diamantes y los de cada reto
  let noticias = [], grupoP = 'camino'; const listaP = () => (J.guardado.premios = J.guardado.premios || []), recibido = k => listaP().includes(k), claveR = t => 'r:' + t;
  const DONDE = { ropa: '👕 Está en tu ropa: póntelo en una tienda de ropa', mascota: '🐾 Es tuya: llámala en un refugio de animales', juguete: '🧸 Está con tus juguetes: búscalo en la juguetería', adorno: '🔧 Pónselo a cualquiera de tus carros en un taller', monedas: '🪙 Ya están en tu bolsa', casa: '🏠 Es tuya: entra por el Menú, en Casas' };
  // Lo que ya se ganó y falta entregar: primero lo de los retos y luego el camino, en orden. Se entrega todo enseguida: lo ganado nunca espera
  const porAbrir = () => { const g = J.guardado, n = g.diamantes || 0; return [...Object.entries(PREMIO_RETO).filter(([t]) => veces(t) >= VECES_RETO(t) && !recibido(claveR(t))).map(([t, p]) => [claveR(t), ...p]), ...[...Maestria.rachas(g), ...Maestria.lista(g, TODOS_R)].filter(p => p.van >= p.n && !recibido(p.clave)).map(p => [p.clave, ...p.premio]), ...[...PREMIOS.filter(p => n >= p[0] && !recibido(p[0])), ...Object.entries(UNICOS).filter(([t, k]) => n >= k && !g.carros[t]).map(([t, k]) => [k, 'carro', t, TIPOS[t].nombre, ICO[t]])].sort((a, b) => a[0] - b[0])]; };
  // Lo que pide una casa de premio: [dibujo, cuánto, cuánto lleva]
  const TODOS_R = Object.keys(TIPOS_R), paraCasa = id => { const p = PREMIOS.find(q => q[1] === 'casa' && q[2] === id), g = J.guardado; if (p) return ['💎', p[0], g.diamantes || 0]; const m = Maestria.lista(g, TODOS_R).pop(); return ['🎓', m.n, m.van]; };
  // Anota que ganó ese reto en ese nivel (maestria.js)
  function domino(t, n) { if (!TIPOS_R[t]) return; if (Maestria.anota(J.guardado, TODOS_R, t, n)) noticias.push(`🎓 ¡Dominaste ${TIPOS_R[t][1]} en ${NIVELES_M[Math.min(3, n - 1)][1]}!`); }
  function premiar() {
    const g = J.guardado, l = porAbrir(), uno = l.length === 1; // si llegan varios juntos no se cambia lo que lleva puesto
    for (const [k, clase, que, nombre, ico] of l) {
      if (clase === 'carro') { Tienda.regalar(que); ganado = que; noticias.push(`${ico} ¡Carro único: ${nombre}!`); continue; }
      listaP().push(k); const [a, b] = String(que).split(':');
      if (clase === 'monedas') J.ganar(que);
      else if (clase === 'ropa') { if (!g.ropa.includes(que)) g.ropa.push(que); if (uno) { if (a !== 'disfraz') g.look.disfraz = 'nada'; Ropa.pon(g.look, a, b); J.vestir(); } }
      else if (clase === 'mascota') { if (!g.mascotas.includes(que)) g.mascotas.push(que); if (uno) { g.mascota = que; J.mascota(); } }
      else if (clase === 'adorno') { g.adornos = g.adornos || []; if (!g.adornos.includes(que)) g.adornos.push(que); }
      else if (clase === 'casa') { Casas.regalar(que); castillo = que; }
      else { g.juguetes = g.juguetes || []; if (!g.juguetes.includes(que)) g.juguetes.push(que); if (uno) { g.look.juguete = que; J.vestir(); } }
      noticias.push(clase === 'casa' ? `${ico} ¡PREMIO MAYOR: ${nombre}!` : `${ico} ¡Premio único: ${nombre}!`);
    }
    if (l.length > 3) noticias = [`${l.some(p => p[1] === 'casa') ? '👑 ¡PREMIO MAYOR! ' : ''}🎁 ¡${l.length} premios nuevos! ${l.map(p => p[4]).slice(0, 12).join(' ')}`]; if (l.length) J.guardar(); return l.length;
  }
  const leerNoticias = () => { const t = noticias.join(' '); noticias = []; return t; };
  // Letrero para las pantallas de retos y premios: el aviso de siempre queda detrás de ellas
  let tDice = 0; const dice = t => { $('r-aviso').textContent = t; ver('r-aviso', true); clearTimeout(tDice); tDice = setTimeout(() => ver('r-aviso', false), Math.max(2600, t.length * 55)); };
  // Al abrir los retos se entregan los premios que estaban esperando (o los nuevos que ya se habían alcanzado)
  function alDia() { const antes = ganado; premiar(); ganado = antes; castillo = null; if (noticias.length) { J.guardar(); dice(leerNoticias()); Sonido.fanfarria(); } }
  const GRUPOS_P = { camino: '💎 Diamantes', reto: '🏅 Retos', maestro: '🎓 Maestría', racha: '🔥 Rachas' };
  // Las tarjetas de cada grupo: { clave, n, van, clase, nombre, ico, ya, sub, carro, t, k }
  function tarjetas(q) {
    const g = J.guardado, gemas = g.diamantes || 0, de = p => ({ clave: p.clave, n: p.n, van: p.van, k: p.k, clase: p.premio[0], nombre: p.premio[2], ico: p.premio[3], ya: recibido(p.clave) });
    if (q === 'camino') return [...PREMIOS.map(p => ({ n: p[0], van: gemas, clase: p[1], nombre: p[3], ico: p[4], ya: recibido(p[0]) })), ...Object.entries(UNICOS).map(([t, n]) => ({ n, van: gemas, nombre: TIPOS[t].nombre, ico: ICO[t], ya: !!g.carros[t], carro: t }))].sort((a, b) => a.n - b.n);
    if (q === 'reto') return Object.entries(PREMIO_RETO).map(([t, p]) => ({ t, n: VECES_RETO(t), van: veces(t), clase: p[0], nombre: p[2], ico: p[3], ya: recibido(claveR(t)), sub: t === 'familia' ? '👨‍👩‍👧 Retos en familia' : TIPOS_R[t].slice(0, 2).join(' ') }));
    if (q === 'racha') return Maestria.rachas(g).map(p => ({ ...de(p), sub: `${p.n} aciertos seguidos` }));
    return Maestria.lista(g, TODOS_R).map(p => ({ ...de(p), sub: p.k < 0 ? '👑 ¡Todo, en las cuatro dificultades!' : `${NIVELES_M[p.k][0]} ${p.n} retos en ${NIVELES_M[p.k][1]}` }));
  }
  // Abre un reto que falta dominar en esa dificultad (o, para el premio mayor, en la primera que no esté completa)
  function practicar(k) {
    const g = J.guardado, n = k < 0 ? Maestria.siguiente(g, TODOS_R) : k, l = Maestria.falta(g, TODOS_R, n), libres = l.filter(t => !falta(t) && !(Ciudad.circuito && ['tesoro', 'taxi', 'pedido'].includes(t))); if (!l.length) return; if (!libres.length) { Sonido.no(); return dice('⏳ Los que faltan están descansando. ¡Vuelve en un ratico!'); }
    g.retoDif = n + 1; J.guardar(); ver('premios', false); deLista = true; deVecino = null; intentar(uno(libres)); if ($('reto').classList.contains('oculto')) abrir();
  }
  function verPremios() {
    alDia(); const g = J.guardado.diamantes || 0, todas = Object.keys(GRUPOS_P).map(tarjetas), total = todas.flat().length, tengo = todas.flat().filter(p => p.ya).length, l = todas[Object.keys(GRUPOS_P).indexOf(grupoP)], camino = grupoP === 'camino'; let sigueYa = grupoP === 'reto';
    $('pr-grupos').replaceChildren(...Object.entries(GRUPOS_P).map(([k, t]) => boton(t, 'ficha boton' + (k === grupoP ? ' activa' : ''), () => { grupoP = k; Sonido.aro(); ver('r-aviso', false); verPremios(); if (k !== 'camino') $('pr-lista').scrollTop = 0; })));
    $('pr-lista').replaceChildren(...l.map(p => {
      const d = document.createElement('button'), prox = !p.ya && !sigueYa, van = Math.min(p.n, p.van); if (prox) sigueYa = true; d.className = 'destino' + (p.ya ? ' aqui' : '') + (p.carro ? ' especial' : '') + (p.clase === 'casa' ? ' mayor' : '') + (prox ? ' prox' : ''); if (p.k >= 0) d.style.setProperty('--m', NIVELES_M[p.k][2]);
      d.innerHTML = `<em>${p.ico}</em><b>${p.nombre}</b>${p.sub ? `<small>${p.sub}</small>` : p.clase === 'casa' ? '<small>👑 ¡Premio mayor!</small>' : ''}${!p.ya && !p.t && !camino ? `<i class="barra-p"><u style="width:${van / p.n * 100}%"></u></i>` : ''}<span>${p.ya ? '✅ Tuyo' : p.t ? `${'🟣'.repeat(van)}${'⚪'.repeat(p.n - van)}` : `${camino ? '💎 ' : ''}${van} de ${p.n}`}</span>`;
      d.onclick = () => { if (p.carro) { salir(); J.verCarro(p.carro); } else if (p.ya) { Sonido.aro(); dice(DONDE[p.clase]); } else if (p.t === 'familia') { salir(); $('b-refam').click(); } else if (p.t) { const s = falta(p.t); if (s) { Sonido.no(); dice(`⏳ Ese reto descansa: vuelve en ${hora(s)}`); } else { ver('premios', false); deLista = true; deVecino = null; intentar(p.t); if ($('reto').classList.contains('oculto')) abrir(); } } else if (p.k !== undefined) practicar(p.k); else { Sonido.aro(); dice(camino ? `💎 Te faltan ${p.n - g}. ¡Cada reto te da más!` : `🔥 Acierta ${p.n} retos seguidos a la primera. Vas en ${Maestria.racha(J.guardado).n}`); } }; return d;
    }));
    $('pr-texto').textContent = { camino: `Tienes ${g} 💎 y ${tengo} de ${total} premios`, reto: 'Toca uno para jugar su reto', maestro: 'Gana los retos en cada dificultad. Toca uno para practicar', racha: `Tu racha va en ${Maestria.racha(J.guardado).n || 0} 🔥 · Tu mejor racha: ${Maestria.racha(J.guardado).max || 0}` }[grupoP]; ver('retos', false); ver('premios', true); const q = $('pr-lista').querySelector('.prox'); if (q && camino) q.scrollIntoView({ block: 'center' });
  }
  // Los diamantes también se ganan fuera de los retos: apenas alcanzan para un premio, se entrega ahí mismo
  let jugando = 0;
  function relojPremio() {
    if (!$('inicio').classList.contains('oculto') || ++jugando < 4 || J.carrera() || !$('reto').classList.contains('oculto') || !porAbrir().length) return; const se = id => !$(id).classList.contains('oculto');
    if (se('premios')) verPremios(); else if (se('retos')) { alDia(); pintarMeta(); } else if (!menuAbierto()) { const a = ganado; premiar(); ganado = a; castillo = null; J.aviso(leerNoticias()); Sonido.fanfarria(); }
  }
  // Lo próximo por ganar: primero los carros únicos y, si ya los tiene todos, el siguiente premio del camino
  function pintarMeta() {
    const g = J.guardado.diamantes || 0, t = Object.keys(UNICOS).find(q => !J.guardado.carros[q]), l = [...PREMIOS.filter(p => p[1] !== 'monedas').map(p => [p[0], `${p[4]} ${p[3]}`]), ...Object.entries(UNICOS).map(([q, n]) => [n, `${ICO[q]} ${TIPOS[q].nombre}`, q])].sort((a, b) => a[0] - b[0]), i = l.findIndex(q => q[0] > g), q = l[i], desde = i > 0 ? l[i - 1][0] : 0;
    $('u-que').textContent = q ? q[2] ? 'Tu próximo carro único' : 'Tu próximo premio único' : 'Camino de diamantes'; $('u-nombre').textContent = q ? q[1] : '🏆 ¡Lo ganaste todo!'; $('u-cuenta').textContent = q ? `💎 ${g} de ${q[0]}` : `💎 ${g}`;
    $('u-barra').style.width = (q ? Math.max(4, Math.min(100, (g - desde) / (q[0] - desde) * 100)) : 100) + '%'; ver('u-ver', !!t); if (t) { $('u-ver').textContent = q && q[2] ? '👀 Verlo' : `👀 ${ICO[t]}`; $('u-ver').setAttribute('aria-label', 'Ver ' + TIPOS[t].nombre); } $('u-ver').onclick = () => { salir(); J.verCarro(t); };
    $('mt-meta').textContent = q ? `${q[1].split(' ')[0]} 💎 ${g} de ${q[0]}` : `💎 ${g}`;
  }
  let R = null; // el repaso del búho: { t, n, i, de, bien }
  let J, deLista = false, deUna = false, tipo = '', deVecino = null, fallos = 0, tesoro = null, turno = 0; const vecinos = [], cofres = [];
  const datos = t => { const m = J.guardado.mente = J.guardado.mente || {}; return m[t] = m[t] || { n: 1, r: 0, f: 0, v: [] }; };
  // La dificultad se escoge en la pantalla de Retos: 0 = automática (sube cuando va bien y baja si cuesta), 1 a 4 = fija
  const DIFICULTAD = ['🪄 Automático', '🙂 Fácil', '😎 Medio', '🔥 Difícil', '🧠 Experto'], TOPE = 4, elegida = () => { const n = J.guardado.retoDif; return Number.isInteger(n) && n > 0 && n <= TOPE ? n : 0; }, nivel = t => R ? R.n : (t !== 'aventura' && elegida()) || Math.min(TOPE, datos(t).n);
  const estrellas = t => t === 'aventura' ? '★'.repeat(datos(t).n) + '☆'.repeat(3 - datos(t).n) : nivel(t) === TOPE ? '🧠 Experto' : '★'.repeat(nivel(t)) + '☆'.repeat(TOPE - nivel(t));
  // Lo que recibe cada juego: sus datos, con el nivel que toca
  const vista = t => t === 'aventura' ? datos(t) : new Proxy(datos(t), { get: (d, k) => k === 'n' ? nivel(t) : d[k] });
  const conNombre = t => t.replace(/\{n\}/g, J.guardado.nombre || 'Campeón');
  // Elige sin repetir hasta agotar la lista
  function sinRepetir(t, l) { const d = datos(t), n = nivel(t), marca = i => n + '.' + i; let q = l.map((_, i) => i).filter(i => !d.v.includes(marca(i))); if (!q.length) { d.v = d.v.filter(k => !k.startsWith(n + '.')); q = l.map((_, i) => i); } const i = uno(q); d.v.push(marca(i)); return l[i]; }

  // ---------- Espera al fallar: hay que leer, no adivinar ----------
  // Al fallar, ese reto descansa un rato. Si se falla varias veces seguidas, descansa más
  const ESPERA = [45, 90, 180], hora = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const falta = t => { const s = Math.ceil(((datos(t).hasta || 0) - Date.now()) / 1000); return s > 0 && s <= ESPERA[2] ? s : 0; };
  function descansar(t) { const g = J.guardado, s = fianza ? ESPERA[0] : ESPERA[Math.min(2, g.fallosSeguidos || 0)]; g.fallosSeguidos = (g.fallosSeguidos || 0) + 1; datos(t).hasta = Date.now() + s * 1000; if (fianza) datos('fianza').hasta = datos(t).hasta; }
  function intentar(t) { const s = falta(t); if (s) { Sonido.no(); return; } if (Ciudad.circuito && ['tesoro', 'taxi', 'pedido'].includes(t)) { Sonido.no(); J.aviso('🏙️ Ese reto se hace en Dylandia. ¡Vuelve en avión!'); return; } jugar(t); }
  function pintarEspera() {
    if (!J) return; if (!$('retos').classList.contains('oculto')) $('l-retos').querySelectorAll('button').forEach(b => { const s = falta(b.dataset.t), i = b.querySelector('i'); b.classList.toggle('espera', !!s); i.textContent = s ? '⏳ ' + hora(s) : b.dataset.e; });
    if (!$('reto').classList.contains('oculto') && !sigue) { const s = falta(tipo); $('q-otro').disabled = !!s; $('q-otro').textContent = s ? `⏳ Otra vez en ${hora(s)}` : 'Otro'; }
    const s = falta('fianza'), b = $('c-reto'); b.disabled = !!s; b.textContent = s ? `⏳ Otro reto en ${hora(s)}` : '🧩 Resolver un reto: ¡gratis!';
  }

  // ---------- Pantallas ----------
  const boton = (txt, clase, f) => { const b = document.createElement('button'); b.className = clase; b.textContent = txt; b.onclick = f; return b; };
  function pantalla(t, texto, pregunta) {
    const [ico, nombre] = TIPOS_R[t] || nombreR(t); $('q-titulo').textContent = R ? `🦉 ${nombre}${R.i ? ` · ${R.i} de ${R.de}` : ''}` : ico + ' ' + (deVecino ? deVecino.nombre + ' te necesita' : nombre);
    $('q-texto').className = ''; $('q-texto').textContent = texto; $('q-pregunta').textContent = pregunta || ''; $('q-zona').className = ''; $('q-zona').replaceChildren(); $('q-pie').textContent = ''; $('q-pie').className = ''; $('q-seguir').textContent = 'Seguir'; $('q-otro').textContent = 'Otro'; sigue = null; $('q-otro').disabled = false; deUna = false; ver('q-seguir', false); ver('q-otro', false); ver('retos', false); ver('reto', true);
  }
  function opciones(l, buena, clase = '', porque = null, gana = null) {
    deUna = true; $('q-zona').className = 'opciones ' + clase;
    $('q-zona').replaceChildren(...mezcla([...new Set(l)]).map(o => { const b = boton(o, 'opcion', () => { if (b.disabled) return; if (o === buena) { b.classList.add('bien'); if (gana) { Sonido.aro(); return gana(); } acierto(porque); } else { b.classList.add('mal'); b.disabled = true; if (fallo(o => buena) && porque) $('q-pie').textContent = `${buena}. ${porque} ¡La próxima la logras!`; } }); return b; }));
  }
  const cerrarZona = () => $('q-zona').querySelectorAll('button').forEach(b => { b.disabled = true; });
  function acierto(extra) {
    if (R) return aciertoR(extra);
    resuelto = true; J.guardado.fallosSeguidos = 0; cerrarZona(); if (seguidas) fallos--; const d = datos(tipo), n = nivel(tipo), base = 6 + n * 3, premio = Economia.cobra(J.guardado, 'r:' + tipo, fallos ? Math.ceil(base / 2) : base); Aprende.anota(J.guardado, tipo, fallos ? .6 : 1);
    if (!fallos) { d.f = 0; if (!elegida() && ++d.r >= 3 && d.n < TOPE) { d.n++; d.r = 0; } } else d.r = 0; const pts = Puntos.sumar(tipo, n * 10 / (fallos ? 2 : 1)), van = fallos ? 0 : Maestria.acierta(J.guardado); domino(tipo, n);
    const g = gemas(tipo, (fallos ? 1 : 2) + (n > 3 ? 1 : 0)); J.ganar(premio); Sonido.fanfarria(); $('q-pie').className = 'bien'; $('q-pie').textContent = uno(['¡Muy bien!', '¡Eso es!', '¡Excelente!', '¡Qué inteligente!']) + (extra ? ' ' + extra : '') + ` +${g} 💎 +${premio} 🪙 +${pts} ⭐` + (van > 2 ? ` · 🔥 Racha de ${van}` : ''); fin();
  }
  function fallo(cual) {
    if (R) return falloR(cual);
    Sonido.no(); fallos++; const d = datos(tipo); d.r = 0; $('q-pie').className = 'mal';
    if (fallos < 2 && !deUna) { $('q-pie').textContent = 'Casi. ¡Inténtalo otra vez!'; return false; } // con opciones hay una sola oportunidad: si no, se adivina tocando
    if (!elegida() && ++d.f >= 2 && d.n > 1) { d.n--; d.f = 0; } // si se le hace difícil, baja el nivel
    Aprende.anota(J.guardado, tipo, 0); Maestria.falla(J.guardado); descansar(tipo); cerrarZona(); $('q-pie').textContent = 'La respuesta era: ' + cual() + '. ¡La próxima la logras!'; fin(); return true;
  }
  function fin() { pintarEspera(); if (resuelto && PREMIO_RETO[tipo] && veces(tipo) < VECES_RETO(tipo) && !fianza) $('q-pie').textContent += ` · 🎁 ${veces(tipo)} de ${VECES_RETO(tipo)}`; if (noticias.length) $('q-pie').textContent += ' ' + leerNoticias(); J.guardar(); ver('q-seguir', true); ver('q-otro', !deVecino && !ganado && !castillo && !fianza); if (fianza) $('q-seguir').textContent = resuelto ? '🔓 ¡Salir libre!' : 'Volver'; else if (castillo) $('q-seguir').textContent = `${CASAS[castillo].ico} ¡Ver mi premio!`; else if (ganado) { $('q-seguir').textContent = '🎁 ¡Ver mi carro nuevo!'; } if (deVecino) { irse(deVecino); } }
  // ---------- 🦉 El repaso del búho (lo anuncia eventos.js) ----------
  // Un truco para aprender y tres preguntas de un nivel más fácil, con pistas. No hay espera, no cuenta para la racha y siempre hay premio
  const nombreR = t => { const m = Preguntas.materia(t.slice(2)); return m ? [m[1], m[2]] : ['🦉', 'Misión del búho']; }, PASOS_R = 3;
  const pregunta = t => { const m = Preguntas.materia(t.slice(2)), n = R.n, q = Preguntas.saca(m[0], n, Math.random, R.vistas); pantalla(t, `${q.img ? q.img + ' ' : ''}${q.t}`, ''); opciones(q.o, q.o[q.ok], '', q.dato || null); };
  function repasar(t, n) { J.soltar(); salir(); R = { t, n, i: 0, de: PASOS_R, bien: 0, vistas: new Set() }; deLista = false; tipo = t; pantalla(t, Aprende.truco(t)[0], '¿Lo probamos? Si no sale, el búho te da una pista.'); boton2('¡Vamos! ▶', otraR); }
  const boton2 = (txt, f) => { sigue = f; $('q-otro').textContent = txt; $('q-otro').disabled = false; ver('q-otro', true); };
  function otraR() { R.i++; fallos = 0; seguidas = false; resuelto = false; tipo = R.t; turno++; if (R.t.startsWith('m:')) pregunta(R.t); else JUEGOS[R.t](vista(R.t)); }
  function aciertoR(extra) { cerrarZona(); if (seguidas) fallos--; R.bien++; Aprende.anota(J.guardado, R.t, fallos ? .6 : 1); Sonido.fanfarria(); $('q-pie').className = 'bien'; $('q-pie').textContent = uno(['¡Muy bien!', '¡Eso es!', '¡Vas muy bien!', '¡Lo lograste!']) + (extra ? ' ' + extra : ''); pasoR(); }
  function falloR(cual) {
    Sonido.no(); fallos++; $('q-pie').className = 'mal'; if (fallos < 2) { $('q-pie').textContent = '💡 ' + Aprende.truco(R.t)[1]; return false; }
    Aprende.anota(J.guardado, R.t, 0); cerrarZona(); $('q-pie').textContent = `Era: ${cual()}. Ya lo sabes para la próxima 💪`; pasoR(); return true;
  }
  function pasoR() { J.guardar(); boton2(R.i < R.de ? 'Siguiente ▶' : '¡Terminar! 🎁', R.i < R.de ? otraR : finR); }
  function finR() {
    const g = J.guardado, bien = R.bien, t = R.t, n = Economia.premio(g, { que: 'repaso', tipo: 'pensar', minutos: 2, dificultad: 0 }), d = Economia.gemas(g, 2); Atleta.sumar('concentracion', 10); Niveles.sumar('reto', 20); R.i = 0; pantalla(t, bien > 2 ? '¡Las tres! El búho está muy orgulloso de ti. 🦉💛' : bien ? '¡Buen trabajo! Cada intento hace más fuerte tu cerebro. 🦉' : '¡Gracias por intentarlo! Así se aprende: probando. El búho vuelve otro día. 🦉', '');
    $('q-pie').className = 'bien'; $('q-pie').textContent = `+${d} 💎 +${n} 🪙`; g.diamantes = (g.diamantes || 0) + d; J.ganar(n); R = null; premiar(); if (noticias.length) $('q-pie').textContent += ' ' + leerNoticias(); J.guardar(); Sonido.fanfarria(); ver('q-seguir', true);
  }
  function salir() { R = null; turno++; fianza = null; ver('reto', false); ver('retos', false); ver('premios', false); deVecino = null; }
  // Reto para salir de la cárcel: avisa si se resolvió
  function pedirFianza(f) { fianza = f; resuelto = false; const l = ['acertijos', 'detective', 'cuentas', 'logica', 'palabras', 'lectura', 'contrarios', 'balanza', 'reloj', 'intruso'], libres = l.filter(t => !falta(t)); jugar(uno(libres.length ? libres : l)); }
  // Al terminar un reto abierto desde la lista se vuelve a la lista. Si empieza una misión por la ciudad, se sale a buscarla
  function volver() { const lista = deLista && !fianza && !ganado && !castillo && !deVecino && !(tipo === 'tesoro' && tesoro) && !(mision && mision.t === tipo); cerrar(); if (lista) abrir(); }
  function cerrar() {
    if (fianza) { const f = fianza; fianza = null; salir(); f(resuelto); return; }
    const g = ganado, c = castillo; ganado = castillo = null; salir(); if (c) Casas.estrenar(c); else if (g) J.verCarro(g);
  }

  // ---------- Los juegos ----------
  const JUEGOS = {
    lectura(d) { const [h, p, b, x, y] = sinRepetir('lectura', LECTURAS[d.n - 1]); pantalla('lectura', conNombre(h), p); opciones([b, x, y], b); },
    cuentas(d) {
      let t, b; const k = dado(3), cosa = uno([['un helado', 'helados'], ['una pizza', 'pizzas'], ['un pan', 'panes'], ['un globo', 'globos']]);
      if (d.n > 3) {
        if (k === 0) { const n = 2 + dado(4), p = 3 + dado(6), m = 2 + dado(3), v = 2 + dado(5), T = n * p + m * v, c = T + 1 + dado(20); t = `Tienes ${c} monedas. Compras ${n} ${cosa[1]} a ${p} cada uno y ${m} jugos a ${v} cada uno. ¿Cuánto te queda?`.replace(cosa[1] === 'pizzas' ? 'cada uno y' : '~', 'cada una y'); b = c - T; }
        else if (k === 1) { const v = 2 * (8 + dado(30)), q = 3 + dado(9); t = `Un casco vale ${v} monedas y hoy está a mitad de precio. También compras un pito de ${q}. ¿Cuánto pagas?`; b = v / 2 + q; }
        else { const n = 3 + dado(4), c = 3 + dado(7), s = 1 + dado(n - 1); t = `Hay ${n * c + s} monedas para repartir igual entre ${n} amigos. ¿Cuántas sobran?`; b = s; }
      }
      else if (d.n === 1) { const a = 2 + dado(7), q = 1 + dado(9); if (k) { t = `Quieres ${cosa[0]}. Cuesta ${a + q} monedas y tienes ${a}. ¿Cuántas te faltan?`; b = q; } else { t = `Encontraste ${a} monedas en la calle y luego ${q} en el parque. ¿Cuántas tienes?`; b = a + q; } }
      else if (d.n === 2) { const n = 2 + dado(3), p = 2 + dado(5); if (k === 0) { t = `Compras ${n} ${cosa[1]}. Cada uno vale ${p} monedas. ¿Cuánto pagas?`.replace(cosa[1] === 'pizzas' ? 'Cada uno' : '~', 'Cada una'); b = n * p; } else { const v = 11 + dado(15), c = Math.ceil((v + 1) / 10) * 10; t = `Una gorra cuesta ${v} monedas y pagas con ${c}. ¿Cuánto te devuelven?`; b = c - v; } }
      else { const n = 2 + dado(4), p = 3 + dado(5), c = Math.ceil((n * p + 1) / 10) * 10; if (k) { t = `Compras ${n} ${cosa[1]} a ${p} monedas y pagas con ${c}. ¿Cuánto te devuelven?`; b = c - n * p; } else { const g = 5 * (2 + dado(4)), f = g * (2 + dado(3)); t = `Quieres una llanta de ${f} monedas. Cada carrera te da ${g}. ¿Cuántas carreras necesitas?`; b = f / g; } }
      const l = new Set([b]); while (l.size < 4) { const v = b + uno([-3, -2, -1, 1, 2, 3, 10, 5]); if (v > 0) l.add(v); }
      pantalla('cuentas', t); opciones([...l].map(String), String(b), 'cortas');
    },
    logica(d) {
      const E = mezcla(['🚗', '🚕', '🚓', '🚌', '🐶', '🐱', '⭐', '🌵', '🍦']), k = dado(2); let l, b, mal;
      if (d.n > 3) { const f = uno([(a => { const f = [a, a + 1]; while (f.length < 6) f.push(f[f.length - 1] + f[f.length - 2]); return f; })(1 + dado(4)), (a => { const f = [a]; while (f.length < 6) f.push(f[f.length - 1] * 2 + 1); return f; })(1 + dado(3)), (a => [0, 1, 2, 3, 4, 5].map(i => (i + a) ** 2))(1 + dado(3)), ((a, c) => [a, c, a + 2, c - 3, a + 4, c - 6])(1 + dado(6), 20 + dado(9)), (a => [a, a * 2, a * 2 - 1, (a * 2 - 1) * 2, (a * 2 - 1) * 2 - 1, ((a * 2 - 1) * 2 - 1) * 2])(3 + dado(3))]); l = f.slice(0, 5); b = f[5]; mal = [b + 1, Math.max(0, b - 2), b + 3]; }
      else if (d.n === 1) { const p = k ? [0, 1] : [0, 0, 1]; l = Array.from({ length: 6 }, (_, i) => E[p[i % p.length]]); b = E[p[6 % p.length]]; mal = [E[0], E[1], E[2]]; }
      else if (d.n === 2) { if (k) { const p = uno([[0, 1, 2], [0, 1, 1, 2], [0, 0, 1, 1]]), n = 7 + dado(2); l = Array.from({ length: n }, (_, i) => E[p[i % p.length]]); b = E[p[n % p.length]]; mal = [E[0], E[1], E[2], E[3]]; } else { const s = uno([2, 3, 5, 10]), a = s * (1 + dado(3)); l = [0, 1, 2, 3].map(i => a + s * i); b = a + s * 4; mal = [b + 1, b - 1, b + s]; } }
      else { const f = uno([(a => [a, a * 2, a * 4, a * 8, a * 16])(1 + dado(3)), (a => [a, a + 1, a + 3, a + 6, a + 10])(1 + dado(4)), (a => [a, a - 4, a - 8, a - 12, a - 16])(20 + dado(9)), (a => [a, a + 5, a + 3, a + 8, a + 6])(2 + dado(5))]); l = f.slice(0, 4); b = f[4]; mal = [b + 2, Math.max(0, b - 3), b + 1]; }
      pantalla('logica', l.join('  ') + '  ❔', '¿Qué va en el signo ❔?'); $('q-texto').classList.add('gigante'); opciones([b, ...mal].map(String), String(b), 'cortas');
    },
    palabras(d) {
      const [w, ico] = sinRepetir('palabras', PALABRAS[d.n - 1]); let letras; do letras = mezcla([...w]); while (letras.join('') === w);
      pantalla('palabras', ico, 'Toca las letras en orden'); $('q-texto').classList.add('gigante'); const z = $('q-zona'), hueco = document.createElement('div'), caja = document.createElement('div'), puestas = []; z.className = 'letras'; hueco.className = 'huecos'; caja.className = 'fichas'; z.append(hueco, caja);
      const pinta = () => hueco.replaceChildren(...[...w].map((_, i) => boton(puestas[i] ? puestas[i].textContent : '', 'hueco', () => { if (!puestas[i]) return; puestas.splice(i).forEach(b => { b.style.visibility = ''; }); pinta(); })));
      caja.append(...letras.map(l => { const b = boton(l, 'letra', () => { puestas.push(b); b.style.visibility = 'hidden'; Sonido.tono(puestas.length); pinta(); if (puestas.length < w.length) return; if (puestas.map(q => q.textContent).join('') === w) { hueco.classList.add('bien'); acierto(); } else if (!fallo(() => w)) { puestas.splice(0).forEach(q => { q.style.visibility = ''; }); pinta(); } }); return b; })); pinta();
    },
    memoria(d) {
      const reves = d.n > 3, n = reves ? 5 : 2 + d.n + (d.r > 1 ? 1 : 0), sec = Array.from({ length: n }, () => dado(4)), T = ++turno; let i = 0, oye = false;
      pantalla('memoria', 'Mira bien el orden de las luces…', ''); const z = $('q-zona'); z.className = 'luces';
      const bs = ['Rojo', 'Amarillo', 'Verde', 'Azul'].map((c, k) => { const b = boton(c, 'luz l' + k, () => { if (!oye) return; prende(k); if (k === sec[reves ? n - 1 - i : i]) { if (++i === n) { oye = false; acierto(); } } else { oye = false; if (!fallo(() => (reves ? [...sec].reverse() : sec).map(q => ['rojo', 'amarillo', 'verde', 'azul'][q]).join(', '))) setTimeout(muestra, 1100); } }); return b; }); z.append(...bs);
      const prende = k => { bs[k].classList.add('on'); Sonido.tono(k * 2 + 1); setTimeout(() => bs[k].classList.remove('on'), 330); };
      const muestra = () => { if (T !== turno) return; i = 0; $('q-texto').textContent = 'Mira bien el orden de las luces…'; sec.forEach((k, q) => setTimeout(() => T === turno && prende(k), 500 + q * 620)); setTimeout(() => { if (T === turno) { oye = true; $('q-texto').textContent = reves ? '¡Ahora tú, pero AL REVÉS! Empieza por el último color.' : '¡Ahora tú! Toca los colores en el mismo orden.'; } }, 600 + n * 620); };
      muestra();
    },
    acertijos(d) { const [p, b, x, y] = sinRepetir('acertijos', ACERTIJOS[d.n - 1]); pantalla('acertijos', p, d.n < 3 ? '¿Qué soy?' : d.n > 3 ? 'Este es para expertos' : 'Piénsalo bien, tiene truco'); opciones([b, x, y], b); },
    // Sospechosos con cosas distintas; cada pista descarta algunos hasta que queda uno
    detective(d) {
      if (d.n > 3) { const c = casoDificil(mezcla, uno); pantalla('detective', c.texto, '¿Quién fue?'); $('q-texto').classList.add('lineas'); opciones(c.quienes, c.culpable, 'cortas'); return; }
      const R = [d.n === 2 ? [['🐶', 'el perro'], ['🐱', 'el gato'], ['🐰', 'el conejo']] : [['🐶', 'el perro'], ['🐱', 'el gato']], [['🎩', 'sombrero'], ['🧢', 'gorra']], [['🚗', 'rojo'], ['🚙', 'azul']]].slice(0, d.n === 3 ? 3 : 2);
      const quien = R.map(l => uno(l)), si = [q => `Fue ${q}.`, q => `Llevaba ${q}.`, q => `Se fue en un carro ${q}.`], no = [q => `No fue ${q}.`, q => `No llevaba ${q}.`, q => `Su carro no era ${q}.`];
      const pistas = R.map((l, i) => { const otros = l.filter(q => q !== quien[i]).map(q => q[1]); return dado(3) || (i === 0 && l.length > 2) ? (otros.length > 1 ? `No fue ${otros[0]} ni ${otros[1]}.` : no[i](otros[0])) : si[i](quien[i][1]); });
      const todos = R.reduce((a, l) => a.flatMap(q => l.map(v => q + v[0])), ['']), b = quien.map(q => q[0]).join('');
      pantalla('detective', `¡Alguien se comió ${uno(['el pastel', 'la pizza', 'las galletas', 'el helado gigante'])}! ${mezcla(pistas).join(' ')}`, '¿Quién fue?'); opciones(todos, b, 'cortas');
    },
    aventura(d) {
      d.hechas = d.hechas || []; if (d.i === undefined) { d.i = AVENTURAS.findIndex((_, i) => !d.hechas.includes(i)); if (d.i < 0) d.i = dado(AVENTURAS.length); d.e = 0; }
      const A = AVENTURAS[d.i], [t, q, b, x, y] = A.e[d.e], paso = d.e + 1; pantalla('aventura', conNombre(t), q); $('q-titulo').textContent = `${A.nombre} · ${paso} de ${A.e.length}`; $('q-zona').className = 'opciones';
      $('q-zona').replaceChildren(...mezcla([b, x, y]).map(o => { const bt = boton(o, 'opcion', () => {
        if (o !== b) { bt.classList.add('mal'); Sonido.no(); cerrarZona(); descansar('aventura'); $('q-pie').className = 'mal'; $('q-pie').textContent = 'Mmm, eso no funcionó. Tu aventura te espera aquí mismo: lee la historia con calma 👀'; fin(); return; }
        bt.classList.add('bien'); J.guardado.fallosSeguidos = 0; cerrarZona(); Sonido.aro(); $('q-pie').className = 'bien'; $('q-pie').textContent = '¡Funcionó!'; sigue = () => { if (++d.e < A.e.length) jugar('aventura'); else finAventura(d, A); }; $('q-otro').textContent = 'Continuar ▶'; ver('q-otro', true); J.guardar();
      }); return bt; }));
    },
    tesoro(d) {
      if (!tesoro) { mision = null; const l = Object.keys(PISTAS).filter(k => k !== d.u && (k !== 'playa' || d.n > 0)), lugar = uno(l); d.u = lugar; tesoro = { lugar, texto: PISTAS[lugar][Math.min(3, d.n) - 1], premio: 12 + d.n * 6 }; ponerCofres(); }
      pantalla('tesoro', tesoro.texto, 'Lee la pista, piensa qué lugar es y ve a buscar el cofre.'); $('q-pie').textContent = 'Premio: ' + tesoro.premio + ' 🪙 · Puedes leerla otra vez con el botón 📜'; if (deVecino) irse(deVecino); ver('q-seguir', true); J.guardar();
    }
  };
  function finAventura(d, A) {
    const nueva = !d.hechas.includes(d.i), monedas = nueva ? 25 : 8; if (nueva) d.hechas.push(d.i); domino('aventura', Math.min(3, d.n)); d.n = Math.min(3, 1 + Math.floor(d.hechas.length / 2)); delete d.i; const g = gemas('aventura', nueva ? 5 : 2);
    pantalla('aventura', conNombre(A.fin), ''); $('q-titulo').textContent = A.nombre + ' · Fin'; $('q-pie').className = 'bien'; $('q-pie').textContent = `¡Lo lograste! +${g} 💎 +${monedas} 🪙`; J.ganar(monedas); Sonido.fanfarria(); fin();
  }
  // ---------- Misiones por la ciudad (taxi y domicilios) ----------
  let mision = null, seguidas = false;
  const PAGA = { taxi: 14, pedido: 16 };
  // Lo que usan los juegos de juegos.js
  const K = {
    pantalla: (t, a, b) => pantalla(t, a, b), opciones, acierto, fallo: c => fallo(c), boton, sinRepetir, mezcla, dado, uno, get zona() { return $('q-zona'); }, get texto() { return $('q-texto'); },
    unaVez() { fallos = Math.max(fallos, 1); seguidas = true; }, fallitos() { fallos = Math.max(1, fallos); }, turno: () => ++turno, sigue: T => T === turno,
    mision(t, crea) { if (mision && mision.t === t) return mision; if (!crea) return null; tesoro = null; quitarCofres(); return mision = { t, ...crea() }; },
    finMision(m) { $('q-zona').className = ''; $('q-zona').replaceChildren(); $('q-pie').className = ''; $('q-pie').textContent = `Premio: 3 💎 y ${PAGA[m.t] + nivel(m.t) * 6} 🪙 · Vuelve a leer con el botón 📜`; if (deVecino) irse(deVecino); $('q-seguir').textContent = '¡Vamos!'; ver('q-otro', false); ver('q-seguir', true); J.guardar(); }
  };
  for (const [t, f] of Object.entries(JUEGOS_MAS)) JUEGOS[t] = d => f(d, K);
  function pasoMision(x, z) {
    if (!mision || J.carrera() || !lugarDe(mision.k).some(q => q && Math.hypot(q.x - x, q.z - z) < (mision.k === 'playa' ? 40 : 25))) return;
    const m = mision, d = datos(m.t), p = PAGA[m.t] + nivel(m.t) * 6; mision = null; Puntos.sumar(m.t, nivel(m.t) * 10); domino(m.t, nivel(m.t)); if (!elegida() && ++d.r >= 2 && d.n < 3) { d.n++; d.r = 0; } const g = gemas(m.t, 3); J.ganar(p); J.fiesta(x, 3, z); J.aviso(`${m.t === 'taxi' ? '🚕 ¡Llegaron!' : '📦 ¡Entregado!'} ${m.quien} te da las gracias. +${g} 💎 +${p} 🪙 ${leerNoticias()}`); Sonido.fanfarria(); J.guardar(); if (ganado) cerrar();
  }
  let grupoR = 'pensar';
  function jugar(t) { tipo = t; fallos = 0; seguidas = false; resuelto = false; if (t !== 'memoria') turno++; JUEGOS[t](vista(t)); }
  function abrir() {
    J.soltar(); alDia(); deVecino = null; deLista = true; $('gr-retos').replaceChildren(...Object.entries(GRUPOS_RETO).map(([g, n]) => boton(n, 'ficha boton' + (g === grupoR ? ' activa' : ''), () => { grupoR = g; Sonido.aro(); abrir(); })), boton(DIFICULTAD[elegida()], 'ficha boton dif-r', () => { J.guardado.retoDif = (elegida() + 1) % (TOPE + 1); J.guardar(); Sonido.aro(); abrir(); J.aviso(`Dificultad: ${DIFICULTAD[elegida()]}`); })); { const n = distintosHoy(), ya = J.guardado.cofreDia === hoy(); $('cofre-dia').textContent = ya ? '🎁 ¡Cofre de hoy abierto! Vuelve mañana' : `🎁 Cofre: ${'🟣'.repeat(Math.min(n, PARA_COFRE))}${'⚪'.repeat(Math.max(0, PARA_COFRE - n))} Haz ${PARA_COFRE} retos distintos`; }
    $('l-retos').replaceChildren(...Object.entries(TIPOS_R).filter(q => q[1][3] === grupoR).map(([t, [ico, nombre, que]]) => { const b = document.createElement('button'), doble = datos(t).hoy !== hoy(); b.className = 'destino'; b.dataset.t = t; b.dataset.e = estrellas(t); b.innerHTML = `<em>${ico}</em><b>${nombre}</b><small>${que}</small><i>${estrellas(t)}</i>${doble ? '<u>x2 💎</u>' : ''}${PREMIO_RETO[t] ? `<s>${recibido(claveR(t)) ? '🏅' : veces(t) >= VECES_RETO(t) ? '⏳ 🎁' : `🎁 ${veces(t)}/${VECES_RETO(t)}`}</s>` : ''}<span class="mae">${NIVELES_M.map((q, k) => Maestria.existe(t, k) ? `<q style="--m:${q[2]};--v:${Math.min(1, Maestria.lleva(J.guardado, t, k) / PIDE_M[k])}"></q>` : '').join('')}</span>`; b.onclick = () => intentar(t); return b; })); pintarMeta(); ver('retos', true); pintarEspera();
  }

  // ---------- En la ciudad ----------
  const NOMBRES = ['Doña Rosa', 'Don Pepe', 'Sofi', 'Mateo', 'La abuela Lila', 'Tomás', 'Valentina', 'El profe Hugo'];
  const centro = k => k.split(',').map(v => nodo(+v) + PASO / 2);
  function sitios(lugar) {
    if (lugar === 'parque') return PARQUES.map(k => { const [x, z] = centro(k); return [x + 9.5, z]; });
    if (lugar === 'refugio') return Ciudad.refugios.map(r => [r.x + 8, r.z - 3]);
    if (lugar === 'aeropuerto') return [[Ciudad.aeropuerto.x + 9, Ciudad.aeropuerto.z + 1]];
    if (lugar === 'rampas') return [centro(PLAZA_RAMPAS)];
    return Ciudad.playas || [];
  }
  function quitarCofres() { cofres.forEach(c => J.borrar(c)); cofres.length = 0; }
  function ponerCofres() {
    quitarCofres(); if (!tesoro) return;
    for (const [x, z] of sitios(tesoro.lugar)) { const m = new THREE.Mesh(juntar([caja(1.5, .8, 1, 0, .4, 0, 0x9a5b2e, null, .06), { g: new THREE.CylinderGeometry(.5, .5, 1.5, 14, 1, false, 0, Math.PI), r: [0, 0, Math.PI / 2], p: [0, .78, 0], c: 0xb06a35 }, caja(.16, .95, 1.06, .5, .45, 0, 0xffc91f), caja(.16, .95, 1.06, -.5, .45, 0, 0xffc91f), caja(.3, .34, .12, 0, .75, .54, 0xffc91f)]), matMate); m.position.set(x, Ciudad.suelo(x, z), z); m.castShadow = true; J.escena.add(m); cofres.push(m); }
  }
  function irse(v) { v.espera = 25; v.g.visible = v.c.visible = false; deVecino = v; }
  function ubicar(v) {
    const [px, pz] = J.pos(); let x, z, n = 0;
    do { x = nodo(dado(NODOS - 1)) + PASO / 2 + uno([-23.3, 23.3]); z = nodo(dado(NODOS - 1)) + PASO / 2 + uno([-23.3, 23.3]); } while (++n < 40 && (Math.hypot(x - px, z - pz) < 25 || vecinos.some(o => o !== v && Math.hypot(o.x - x, o.z - z) < 60)));
    v.x = x; v.z = z; v.nombre = uno(NOMBRES); v.espera = 0; v.g.position.set(x, .2, z); v.c.position.set(x, 3.4, z); v.g.visible = v.c.visible = true;
  }
  function crearVecinos() {
    const looks = [[0xff70a6, 0x5b7f5a, 0xffd9b8, 0x9b9b9b, true], [0x2fbf71, 0x35507a, 0xb97a50, 0x2e221e, false], [0xffd23f, 0x7a4a32, 0xe8b48a, 0xc4552d, true]];
    for (const [camisa, pantalon, piel, pelo, largo] of looks) { const v = { g: crearPersona({ camisa, pantalon, piel, pelo, largo }), c: cartel('❓', 1.5), x: 999, z: 999 }; J.escena.add(v.g, v.c); vecinos.push(v); ubicar(v); }
  }
  const cerca = () => { const [x, z, enCarro] = J.pos(); return vecinos.find(v => !v.espera && Math.hypot(v.x - x, v.z - z) < (enCarro ? 7.5 : 4)); };
  function ayudar() {
    const v = cerca(); if (!v) return; J.soltar(); deLista = false; deVecino = v;
    // Más tesoros y lecturas; del resto, lo que lleve más atrasado
    if (mision && Math.random() < .3) mision = null; const r = Math.random(), otros = Object.keys(TIPOS_R).filter(t => !['aventura', 'tesoro', 'lectura', 'taxi', 'pedido'].includes(t) && !falta(t)).sort((a, b) => datos(a).n - datos(b).n || Math.random() - .5);
    jugar(!tesoro && !mision && r < .36 ? uno(['tesoro', 'taxi', 'pedido'].filter(t => !falta(t))) : (r < .52 && !falta('lectura')) || !otros.length ? 'lectura' : otros[dado(Math.min(6, otros.length))]);
  }
  function paso(dt, t) {
    const [x, z] = J.pos(); pasoMision(x, z);
    for (const v of vecinos) {
      if (v.espera) { v.espera -= dt; if (v.espera <= 0) ubicar(v); continue; }
      const d = Math.hypot(v.x - x, v.z - z); v.g.visible = v.c.visible = d < 120 && !J.carrera(); if (!v.g.visible) continue;
      v.c.position.y = 3.3 + Math.sin(t * 3) * .15; if (d < 30) v.g.rotation.y = Math.atan2(x - v.x, z - v.z); animarPersona(v.g, 0, dt, false); if (d < 14) { v.g.userData.bd.rotation.x = -2.7; v.g.userData.bd.rotation.z = Math.sin(t * 9) * .4; }
    }
    cofres.forEach((c, i) => { c.rotation.y = Math.sin(t * 2 + i) * .3; });
    if (tesoro && !J.carrera() && cofres.some(c => Math.hypot(c.position.x - x, c.position.z - z) < 3.6)) {
      const p = tesoro.premio, d = datos('tesoro'), c = cofres.find(q => Math.hypot(q.position.x - x, q.position.z - z) < 3.6); J.fiesta(c.position.x, c.position.y + 1.5, c.position.z); tesoro = null; quitarCofres(); domino('tesoro', nivel('tesoro')); if (++d.r >= 2 && d.n < 3) { d.n++; d.r = 0; } const g = gemas('tesoro', 3); J.ganar(p); J.aviso(`💰 ¡Encontraste el tesoro! +${g} 💎 +${p} 🪙 ${leerNoticias()}`); Sonido.fanfarria(); J.guardar(); if (ganado) { J.aviso(`🎁 ¡Ganaste: ${TIPOS[ganado].nombre}!`); cerrar(); }
    }
  }
  return {
    repasar, repasando: () => !!R, paraCasa, domino, abrir, ayudar, cerca, paso, vecinos, pintarMeta, gemas, fianza: pedirFianza, entregar() { if (ganado || castillo) cerrar(); }, logro(t) { logro(t); contar(); }, veces, alDia, porAbrir, verPremios, datos: t => datos(t), nivel, DIFICULTAD, jugar, salir, TIPOS_R, get tesoro() { return tesoro; }, get mision() { return mision; }, cofres, falta,
    noticias: leerNoticias, ciudadNueva() { mision = null; vecinos.forEach(ubicar); ponerCofres(); },
    preparar(j) { J = j; crearVecinos(); setInterval(() => { pintarEspera(); relojPremio(); }, 500); $('b-puntos').onclick = Puntos.abrir; $('b-retos').onclick = abrir; $('b-ayudar').onclick = ayudar; $('b-pista').onclick = () => { J.soltar(); deLista = false; deVecino = null; jugar(mision ? mision.t : 'tesoro'); }; $('b-premios').onclick = verPremios; $('pr-cerrar').onclick = () => { ver('premios', false); abrir(); }; $('q-seguir').onclick = $('q-cerrar').onclick = volver; $('x-retos').onclick = cerrar; $('q-otro').onclick = () => sigue ? sigue() : intentar(tipo); }
  };
})();
