'use strict';
// Los trabajos de Dylandia: qué se hace en cada uno. El motor (gente, paradas, preguntas, paga) está en trabajos.js.
// Para un trabajo nuevo: una fila en OFICIOS con su `turno`. Un turno es una lista de pasos; cada `yield` espera a que el jugador lo termine:
//   k.ir(sitio, {ico, texto})   llegar a un lugar (en vehículo hay que frenar; `pie: true` = caminando)
//   k.suben(gente) · k.bajan(gente, sitio)   la gente sube al vehículo o se baja
//   k.pregunta({ico, quien, texto, opciones: [[dibujo, texto], …], por})   la PRIMERA opción es la correcta (salen mezcladas). Devuelve true si acertó de una
//   k.faena(nombre, {ico, titulo, como, …})   un minijuego de faenas.js. Paga de 3 a 9 monedas y devuelve de 1 a 3 estrellas
//   k.toca({ico, texto, n, cada})   tocar un botón n veces · k.espera(segundos, f)
// y sin esperar: k.paga(monedas), k.di(texto), k.persona(sitio), k.cosa(piezas, x, z), k.sitio(min, max), k.junto(x, z). k.nivel va de 1 a 3.
const NOMBRES_T = ['Doña Rosa', 'Don Pepe', 'Sofi', 'Mateo', 'La abuela Lila', 'El profe Hugo', 'Valentina', 'Tomás', 'Camila', 'Nico', 'Doña Marta', 'Samuel', 'Luna', 'Don Julio'];
// [cara, qué le pasa, [dibujo, qué hacer], por qué]
const PACIENTES = [
  ['🤒', 'Me siento caliente y sin ganas de jugar.', ['🌡️', 'Tomarle la temperatura'], 'El termómetro dice si hay fiebre.'],
  ['🤕', 'Me caí del patín y me raspé la rodilla.', ['🩹', 'Lavar con agua y poner una curita'], 'Primero se lava y después se tapa.'],
  ['🤧', '¡Achís! No paro de estornudar.', ['🧻', 'Darle un pañuelo y descanso'], 'El pañuelo evita contagiar a los demás.'],
  ['🥱', 'Anoche jugué hasta muy tarde y se me cierran los ojos.', ['🛌', 'Dormir temprano hoy'], 'Dormir bien da energía.'],
  ['🥵', 'Jugué al sol toda la tarde y tengo mucha sed.', ['💧', 'Sombra y mucha agua'], 'Con calor el cuerpo pide agua.'],
  ['🦷', 'Me molesta una muela. Hace días no me cepillo.', ['🪥', 'Cepillarse y visitar al dentista'], 'Los dientes se cepillan tres veces al día.'],
  ['🥶', 'Salí sin saco y estoy temblando.', ['🧣', 'Una bufanda y una cobija'], 'La cobija guarda el calor del cuerpo.'],
  ['😵‍💫', 'Di mil vueltas en la noria y todo se mueve.', ['🪑', 'Sentarse quieto y respirar despacio'], 'El mareo pasa con un rato de calma.'],
  ['😖', 'Me duele la barriga. ¡Comí seis helados seguidos!', ['🍵', 'Descansar y tomar algo tibio'], 'La barriga también necesita descanso.'],
  ['🤓', 'Las letras del tablero se ven borrosas.', ['👓', 'Revisarle los ojos'], 'Unas gafas ayudan a ver clarito.'],
  ['😣', 'Corrí sin calentar y me duele la pierna.', ['🧊', 'Ponerle frío y descansar'], 'Antes de correr hay que estirar.'],
  ['😢', 'No me duele nada… es que extraño a mi abuela.', ['🫂', 'Un abrazo y llamar a la abuela'], 'La tristeza también se cuida.'],
  ['🙉', 'Me entró agua de la piscina en el oído.', ['🙃', 'Inclinar la cabeza y secar con toalla'], 'El agua sale sola. ¡Nada de palitos!'],
  ['😩', 'Un zancudo me picó y me rasco y me rasco.', ['🧴', 'Una crema y no rascarse más'], 'Si no te rascas, se quita más rápido.']
];
const LOCURAS = [['🎺', 'Tocar la trompeta'], ['🌶️', 'Comer mucho ají'], ['🎢', 'Subir a la montaña rusa'], ['🍭', 'Comer diez chupetas'], ['📺', 'Ver televisión toda la noche'], ['🎩', 'Ponerle un sombrero al revés'], ['🐸', 'Saltar como una rana'], ['🥁', 'Tocar tambor en su oreja'], ['🧦', 'Ponerle medias en las manos'], ['🎈', 'Inflar cien globos']];
const ANTOJOS = [ // lo que muestra la mascota y lo que quiere
  ['saca la lengua y respira rápido', ['💧', 'Agua fresca']], ['te trae una pelota y mueve la cola', ['🎾', 'Jugar a la pelota']], ['mira tu bolsillo y se relame', ['🦴', 'Una galleta']],
  ['se rasca la espalda contra un árbol', ['🤚', 'Que le rasquen la espalda']], ['bosteza y se echa en el pasto', ['😴', 'Descansar un ratico']], ['tiembla un poquito de frío', ['🧥', 'Su saco calientito']], ['se esconde de un ruido fuerte', ['🫂', 'Un abrazo y calma']], ['tiene las patas llenas de barro', ['🛁', 'Que le limpien las patas']]
];
// Qué se hace con cada antojo: [faena, datos, dónde va el dibujo de la mascota]
const MIMOS_T = {
  '💧': ['llena', { ico: '💧', titulo: 'Sirve su agua', como: 'Deja apretado y suelta cuando llegue a lo verde', forma: 'vaso' }, 'con'], '🎾': ['llena', { ico: '🎾', titulo: 'Lanza la pelota', como: 'Deja apretado y suelta en lo verde', forma: 'fuerza', con: '🎾', vuela: true, veces: 3 }], '🦴': ['atrapa', { ico: '🦴', titulo: '¡Lluvia de galletas!', como: 'Mueve el plato para atraparlas', cosas: ['🦴', '🦴', '🦴', '🦴', '🦴'], color: '#4db8ff' }, 'con'],
  '🤚': ['frota', { ico: '🤚', titulo: 'Ráscale la espalda', como: 'Frota donde le pica', con: '🤚', mancha: '#ffb36b', n: 5 }, 'sobre'], '🛁': ['frota', { ico: '🛁', titulo: 'Quítale el barro', como: 'Frota con la esponja', con: '🧽', espuma: '#bfeaff', n: 7 }, 'sobre'], '🫂': ['pulso', { ico: '🫂', titulo: 'Cálmalo con cariño', como: 'Toca cuando el aro llegue al corazón', lento: true, n: 4 }], '🧥': ['venda', { ico: '🧥', titulo: 'Ponle su saco', como: 'Pasa el dedo por los números, en orden', con: '🧶', tela: '#ee4266' }, 'dibujo']
};
const ENCARGOS = [['🍕', 'una pizza'], ['🍦', 'un helado'], ['🧸', 'un oso de peluche'], ['🌹', 'unas flores'], ['📚', 'unos libros'], ['🎂', 'una torta'], ['🍔', 'una hamburguesa'], ['⚽', 'un balón'], ['🎁', 'un regalo'], ['🥕', 'unas zanahorias']];
const SABORES = [['🍓', 'fresa', '#ff7f9f'], ['🍫', 'chocolate', '#7a4a32'], ['🍋', 'limón', '#e6ec5a'], ['🥥', 'coco', '#fbf7ec'], ['🍇', 'uva', '#a06be0']];
const CANECAS = { v: ['🟩', 'Verde: restos de comida'], b: ['⬜', 'Blanca: se puede reciclar'], n: ['⬛', 'Negra: ya no se aprovecha'] };
const BASURA = [['🍌', 'la cáscara de banano', 'v'], ['🍎', 'el corazón de la manzana', 'v'], ['🥚', 'las cáscaras de huevo', 'v'], ['🍂', 'las hojas secas', 'v'], ['📦', 'la caja de cartón limpia', 'b'], ['🧴', 'la botella de plástico', 'b'], ['📰', 'el periódico viejo', 'b'], ['🥫', 'la lata vacía', 'b'], ['🫙', 'el frasco de vidrio', 'b'], ['🧻', 'el papel higiénico usado', 'n'], ['🧽', 'la esponja vieja y sucia', 'n'], ['🍬', 'el papel pegajoso de un dulce', 'n']];
const FLORES_T = [['🌷', 0xff5c8a], ['🌻', 0xffc21a], ['🌼', 0xffffff], ['🌹', 0xe5313f], ['🪻', 0x8f5be8]];
// Paradas del bus: [esquina i, esquina j, dirección, metros]. El bus da la vuelta siempre girando a la derecha
const PARADAS_BUS = [[5, 5, 2, 36], [3, 5, 2, 34], [2, 5, 3, 30], [2, 3, 3, 40], [2, 2, 0, 44], [4, 2, 0, 34], [5, 2, 1, 40], [5, 4, 1, 24]];

// Cómo se cura cada cosa: el dibujo de lo que hay que hacer (el de PACIENTES) → la faena
const CURAS = {
  '🌡️': ['llena', { ico: '🤒', titulo: 'Toma la temperatura', como: 'Deja apretado y suelta cuando llegue a lo verde', forma: 'termo', con: '🌡️' }],
  '🩹': ['venda', { ico: '🩹', titulo: 'Pon la venda', como: 'Pasa el dedo por los números, en orden', con: '🩹' }],
  '🫧': ['frota', { ico: '🧽', titulo: 'Lava la tierra', como: 'Frota con el dedo hasta que quede limpio', sobre: '🦵', con: '🧽', espuma: '#bfeaff' }],
  '🧻': ['atrapa', { ico: '🤧', titulo: '¡Achís! Atrapa los estornudos', como: 'Mueve el pañuelo para atraparlos', cosas: ['🦠', '💨', '🦠', '💨', '🦠'], con: '🧻', arriba: '🤧', color: '#ffffff' }],
  '🛌': ['pulso', { ico: '🥱', titulo: 'Respiren juntos', como: 'Toca cuando el aro llegue a la luna', lento: true, n: 4, dato: '🌙' }, '🌙'],
  '💧': ['llena', { ico: '💧', titulo: 'Sirve el agua', como: 'Deja apretado y suelta cuando llegue a lo verde', forma: 'vaso', con: '🚰' }],
  '🪥': ['frota', { ico: '🪥', titulo: 'Cepilla la muela', como: 'Frota con el dedo todas las manchas', sobre: '🦷', con: '🪥', mancha: '#d8b84a', fondo: '#ffd3dc' }],
  '🧣': ['venda', { ico: '🧣', titulo: 'Abrígalo bien', como: 'Pasa el dedo por los números, en orden', con: '🧣', tela: '#ee4266', cuello: true }],
  '🪑': ['pulso', { ico: '😵‍💫', titulo: 'Respiren despacio', como: 'Toca cuando el aro llegue al centro', lento: true, n: 4, dato: '🍃' }, '🍃'],
  '🍵': ['llena', { ico: '🍵', titulo: 'Prepara algo tibio', como: 'Ni frío ni caliente: suelta en lo verde', forma: 'termo', con: '🍵' }],
  '👓': ['rayos', { ico: '👓', titulo: 'Encuentra las figuras', como: 'Mueve el lente y quédate encima de cada una', hay: ['🔺', '🔵', '⭐'], cara: '🤓' }],
  '🧊': ['llena', { ico: '🧊', titulo: 'Pon el frío justo', como: 'Deja apretado y suelta cuando llegue a lo verde', forma: 'fuerza', con: '🧊' }],
  '🫂': ['pulso', { ico: '🫂', titulo: 'Un abrazo con calma', como: 'Toca cuando el aro llegue al corazón', lento: true, n: 4 }],
  '🙃': ['frota', { ico: '🙉', titulo: 'Seca el oído', como: 'Frota suavecito con la toalla', sobre: '👂', con: '🧻', mancha: '#5cc8ff', n: 5 }],
  '🧴': ['frota', { ico: '🧴', titulo: 'Echa la crema', como: 'Frota con el dedo cada roncha', sobre: '💪', con: '🧴', mancha: '#ff8f8f', n: 5 }],
  '❤️': ['busca', { ico: '🩺', titulo: 'Escucha el corazón', como: 'Mueve el estetoscopio: mientras más cerca, más fuerte late' }],
  '🫁': ['busca', { ico: '🩺', titulo: 'Escucha los pulmones', como: 'Mueve el estetoscopio hasta oírlos fuerte', que: '🫁', cara: '😷' }],
  '🔦': ['rayos', { ico: '🔦', titulo: 'Mira con los rayos X', como: '¡Se tragó unos juguetes! Quédate encima de cada uno', hay: ['🪙', '🔑', '🧸'] }],
  '🛏️': ['camilla', { ico: '🧑‍⚕️', titulo: 'Lleva la camilla', como: 'Si un lado se levanta, deja apretada su flecha' }]
};
const curar = (k, que, mas) => { const [f, d, centro] = CURAS[que]; return k.faena(f, { ...d, ...(centro ? { centro } : {}), ...mas }); };
// Los llamados del paramédico: [qué pasó, lo que hay que hacer en orden, cómo se cuenta en el hospital]
const LLAMADOS = [['se torció el tobillo', ['🧊', '🩹'], 'Tobillo torcido: frío y venda'], ['tiene fiebre', ['🌡️', '💧'], 'Fiebre: termómetro y agua'], ['se mareó con el calor', ['❤️', '💧'], 'Mareo por calor: sombra y agua'], ['se raspó las rodillas', ['🫧', '🩹'], 'Raspón: lavar y vendar'], ['tiene mucha tos', ['🫁', '🍵'], 'Tos: oír los pulmones y algo tibio'], ['se tragó unos juguetes', ['❤️', '🔦'], 'Juguetes en la barriga: rayos X']];

const OFICIOS = {
  bus: { ico: '🚌', nombre: 'Busetero', que: 'Lleva gente de parada en parada', vehiculo: 'bus',
    *turno(k) {
      const S = PARADAS_BUS.map(q => k.parada(...q)), N = S.length, espera = S.map((s, i) => { if (i === N - 1) return []; const n = 1 + k.dado(2 + (k.nivel > 1)); return Array.from({ length: n }, (_, q) => Object.assign(k.persona(s, q - (n - 1) / 2), { baja: Math.min(N - 1, i + 1 + k.dado(3)) })); }), van = []; S.forEach(s => k.letrero('🚏', s));
      const cuenta = k.nivel > 1 ? 2 + k.dado(4) : -1; let llevo = 0;
      for (let i = 0; i < N; i++) {
        yield k.ir(S[i], { ico: '🚏', texto: `Parada ${i + 1} de ${N} · van ${van.length} 👥`, avance: i / N });
        const taza = van.length ? k.llega() : '', antes = van.length, bajan = van.filter(p => p.baja === i), suben = espera[i]; bajan.forEach(p => van.splice(van.indexOf(p), 1));
        if (bajan.length) { yield k.bajan(bajan, S[i]); llevo += bajan.length; k.paga(bajan.length * 5); } if (suben.length) { yield k.suben(suben); van.push(...suben); }
        k.aviso(`${suben.length ? `⬆️ Suben ${suben.length} ` : ''}${bajan.length ? `⬇️ Bajan ${bajan.length} ` : ''}· Van ${van.length} 👥${taza ? ' ' + taza : ''}`); if (van.length) k.viaje();
        if (i === cuenta && suben.length) { const n = van.length, x = new Set([n]); while (x.size < 3) x.add(Math.max(0, n + 1 + k.dado(4) - 3)); if (yield k.pregunta({ ico: '🚌', quien: 'La central de buses pregunta', texto: `Iban ${antes}. ${bajan.length ? `Se bajaron ${bajan.length} y se` : 'Se'} subieron ${suben.length}. ¿Cuántas personas van ahora?`, opciones: [...x].map(v => ['', String(v)]), por: `Ahora van ${n}.` })) k.paga(5); }
      }
      return `Llevaste a ${llevo} personas`;
    } },
  taxi: { ico: '🚕', nombre: 'Taxista', que: 'Lleva a cada quien a donde necesita', vehiculo: 'taxi',
    *turno(k) {
      const N = 4; let usado = '';
      for (let i = 0; i < N; i++) {
        const s = k.sitio(70, 190), p = k.persona(s); p.llama = true; yield k.ir(s, { ico: '🙋', texto: `Recoge a ${p.nombre}`, avance: i / N }); p.llama = false; yield k.suben([p]);
        const claves = Object.keys(DESTINOS).filter(q => q !== usado && lugarDe(q).some(l => l && Math.hypot(l.x - s.x, l.z - s.z) > 100)), d = usado = k.uno(claves), nombre = q => (lugarDe(q)[0] || {}).nombre || { aeropuerto: 'Aeropuerto', refugio: 'Refugio de animales' }[q] || 'Bolos Gigantes', ico = q => ({ aeropuerto: '✈️', refugio: '🐾', bolos: '🎳', trucos: '🛹' })[q] || LUGARES[q].ico;
        if (k.nivel > 1) { const otros = k.mezcla(Object.keys(DESTINOS).filter(q => q !== d)).slice(0, 2); if (yield k.pregunta({ ico: '🚕', quien: p.nombre + ' dice', texto: `«${DESTINOS[d][k.nivel - 1]}»`, opciones: [d, ...otros].map(q => [ico(q), nombre(q)]), por: `Era: ${nombre(d)}.` })) k.paga(3); }
        const l = lugarDe(d).filter(Boolean).sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z))[0], f = k.junto(l.x, l.z), largo = Math.hypot(f.x - s.x, f.z - s.z); k.viaje();
        yield k.ir(f, { ico: ico(d), texto: `${p.nombre}: «${k.nivel > 1 ? '¡Sí, allá!' : DESTINOS[d][0]}»`, avance: (i + .5) / N }); yield k.bajan([p], f); k.paga(9 + largo / 28); k.propina(p.nombre);
      }
      return `Hiciste ${N} viajes`;
    } },
  domicilio: { ico: '🛵', nombre: 'Domicilios', que: 'Entrega cada pedido a su dueño', vehiculo: 'scooter',
    *turno(k) {
      const N = k.nivel > 1 ? 4 : 3, L = LUGARES[k.uno(['comercio', 'feria', 'disco'])], s = k.junto(L.x, L.z), t = k.persona(s); t.nombre = 'La tienda'; yield k.ir(s, { ico: '🏪', texto: `Recoge los pedidos en ${L.nombre}`, avance: 0 });
      const cosas = k.mezcla(ENCARGOS).slice(0, N), quien = k.mezcla(NOMBRES_T).slice(0, N); yield k.pregunta({ ico: '📦', quien: 'Mira bien y recuerda', texto: cosas.map((c, i) => `${quien[i]}: ${c[0]} ${c[1]}`).join('\n'), opciones: [['👍', '¡Listo, me acuerdo!']] });
      for (let i = 0; i < N; i++) {
        const c = k.sitio(80, 200), p = k.persona(c, 0, quien[i]); p.llama = true; yield k.ir(c, { ico: '📦', texto: `Lleva el pedido de ${quien[i]}`, avance: (i + .5) / (N + .5) }); p.llama = false;
        const bien = yield k.pregunta({ ico: '🛵', quien: `${quien[i]} pregunta`, texto: '¡Hola! ¿Cuál es mi pedido?', opciones: [cosas[i], ...k.mezcla(cosas.filter(q => q !== cosas[i]))].map(q => [q[0], q[1][0].toUpperCase() + q[1].slice(1)]), por: `${quien[i]} pidió ${cosas[i][1]}.` });
        k.alegra(p, cosas[i][0]); k.paga(bien ? 20 : 14); yield k.espera(1);
      }
      return `Entregaste ${N} pedidos`;
    } },
  mascotas: { ico: '🐕', nombre: 'Paseador de mascotas', que: 'Sácalas a caminar y cuídalas', pie: true,
    *turno(k) {
      const o = k.jugador, casa = k.junto(o.x, o.z), p = k.persona(casa), n = k.nivel > 1 ? 3 : 2; yield k.ir(casa, { ico: '🏠', texto: `${p.nombre} te espera con sus mascotas`, pie: true, r: 7, acera: true, avance: 0 });
      const l = k.mezcla(ANIMALES.filter(a => ['perro', 'gato', 'conejo', 'cerdito', 'tortuga'].includes(a.especie))).slice(0, n); k.correas(l.map(a => a.id)); k.aviso(`🐾 Hoy paseas a ${l.map(a => a.nombre).join(' y ')}`);
      const ganas = k.mezcla(ANTOJOS).slice(0, 3), S = k.parques(3);
      for (let i = 0; i < 3; i++) {
        yield k.ir(S[i], { ico: ['🌳', '⛲', '🌳'][i], texto: `Paseen hasta el parque ${i + 1} de 3`, pie: true, r: 9, avance: (i + .5) / 4 }); const a = l[i % n], [q, bien] = ganas[i];
        const ok = yield k.pregunta({ ico: a.ico || '🐾', quien: a.nombre + ' te mira', texto: `${a.nombre} ${q}. ¿Qué quiere?`, opciones: [bien, ...k.mezcla(ANTOJOS.filter(x => x[1] !== bien)).slice(0, k.nivel).map(x => x[1])], por: `Quería: ${bien[1].toLowerCase()}.` });
        const m = MIMOS_T[bien[0]]; if (m) yield k.faena(m[0], { ...m[1], ...(m[2] ? { [m[2]]: a.ico || '🐾' } : {}) }); Sonido.animal(a.especie); k.corazones(bien[0]); k.paga(ok ? 12 : 8); yield k.espera(1.2);
      }
      yield k.ir(casa, { ico: '🏠', texto: `Llévalas de vuelta con ${p.nombre}`, pie: true, r: 7, acera: true, avance: .9 }); k.correas([]); k.alegra(p, '🥰'); k.paga(12); yield k.espera(1.2);
      return `Paseaste a ${n} mascotas felices`;
    } },
  doctor: { ico: '🩺', nombre: 'Doctor o doctora', que: 'Cuida a los pacientes del hospital', pie: true, hospital: true,
    *turno(k) {
      const camas = k.camas(), N = Math.min(4, camas.length), l = k.mezcla(PACIENTES).slice(0, N), P = l.map((q, i) => k.paciente(camas[i], q[0]));
      for (let i = 0; i < N; i++) {
        const [cara, dice, bien, por] = l[i]; yield k.ir(camas[i], { ico: cara, texto: `Atiende a ${P[i].nombre}`, pie: true, r: 3.4, avance: i / N });
        const mal = k.mezcla(LOCURAS).slice(0, 2); if (k.nivel > 1) mal[0] = k.uno(PACIENTES.filter(q => q[2] !== bien && ['🪥', '👓', '🩹', '🙃'].includes(q[2][0])))[2];
        const ok = yield k.pregunta({ ico: cara, quien: P[i].nombre + ' dice', texto: `«${dice}»`, opciones: [bien, ...mal], por }); if (i === 1) yield curar(k, '❤️', { cara }); yield curar(k, bien[0]); k.aviso('💚 ' + por); k.cura(P[i], bien[0]); k.paga(ok ? 12 : 8); yield k.espera(1.6);
      }
      return `Atendiste a ${N} pacientes`;
    } },
  ambulancia: { ico: '🚑', nombre: 'Paramédico', que: 'Atiende en la calle y lleva al hospital', vehiculo: 'ambulancia', hospital: true,
    *turno(k) {
      const N = 3, H = LUGARES.hospital, f = k.junto(H.x, H.z), casos = k.mezcla(LLAMADOS); let est = 0;
      for (let i = 0; i < N; i++) {
        const [que, pasos, cuento] = casos[i], s = k.sitio(110, 240, [f.x, f.z]), p = k.persona(s); k.cara(p, '🤕'); yield k.ir(s, { ico: '🤕', texto: `${p.nombre} ${que}. ¡Ve por ${p.nombre}!`, avance: i / N, sirena: true });
        for (const q of pasos) est += yield curar(k, q); k.cara(p, '🙂'); est += yield curar(k, '🛏️'); yield k.suben([p]); k.viaje();
        yield k.ir(f, { ico: '🏥', texto: 'Al hospital, suavecito y sin golpes', avance: (i + .5) / N, sirena: true }); k.cara(p, '😊'); yield k.bajan([p], f);
        if (yield k.pregunta({ ico: '🧑‍⚕️', quien: 'El hospital pregunta', texto: `¿Qué le pasó a ${p.nombre} y qué hiciste?`, opciones: [['📋', cuento], ...k.mezcla(LLAMADOS.filter(q => q !== casos[i])).slice(0, k.nivel > 1 ? 2 : 1).map(q => ['📋', q[2]])], por: '¡Gran trabajo en equipo!' })) k.paga(5); k.paga(8); k.propina(p.nombre);
      }
      return `Atendiste a ${N} pacientes y ganaste ${est} ⭐`;
    } },
  bombero: { ico: '🚒', nombre: 'Bombero', que: 'Rescata gatitos y apaga fogatas', vehiculo: 'bomberos',
    *turno(k) {
      const l = k.mezcla(['gato', 'fuego', 'fuego', 'sed', 'gato']).slice(0, 4);
      for (let i = 0; i < l.length; i++) {
        const s = k.sitio(80, 210), q = k.escena(l[i], s), T = { gato: ['🐱', 'Un gatito no puede bajar del árbol'], fuego: ['🔥', 'Dejaron una fogata prendida'], sed: ['🌻', 'Las flores tienen mucha sed'] }[l[i]];
        yield k.ir(s, { ico: T[0], texto: T[1], avance: i / l.length, sirena: true }); if (l[i] === 'gato') { yield k.faena('llena', { ico: '🪜', titulo: 'Sube la escalera', como: 'Deja apretado y suelta a la altura del gatito', forma: 'fuerza', con: '🐱', veces: 2 }); q.cada(.5, 1); yield k.faena('atrapa', { ico: '🐱', titulo: '¡Ahí bajan!', como: 'Mueve la manta para que caigan suavecito', cosas: ['🧶', '🐟', '🧶', '🐱'], arriba: '🌳' }); }
        else if (l[i] === 'fuego') yield k.faena('manguera', { ico: '💦', titulo: 'Apaga las llamas', como: 'Deja el dedo sobre el fuego para echarle agua' }); else yield k.faena('riega', { ico: '🚿', titulo: 'Dales agua', como: 'Deja apretada la flor que tenga sed 💧' }); q.cada(1, 9); q.fin(); k.paga(11); yield k.espera(1.6);
      }
      return `Hiciste ${l.length} rescates`;
    } },
  heladero: { ico: '🍦', nombre: 'Heladero', que: 'Sirve cada helado como lo piden', vehiculo: 'helados',
    *turno(k) {
      const N = 5;
      for (let i = 0; i < N; i++) {
        const s = k.sitio(60, 150), p = k.persona(s); p.llama = true; yield k.ir(s, { ico: '🍦', texto: `${p.nombre} quiere un helado`, avance: i / N }); p.llama = false;
        const [A, B, C] = k.mezcla(SABORES), a = 1 + k.dado(2), b = 1 + k.dado(k.nivel > 1 ? 2 : 1), bola = q => `${q} ${q > 1 ? 'bolas' : 'bola'}`, fila = [...Array(a).fill(A), ...Array(b).fill(B)];
        const est = yield k.faena('torre', { ico: '🍦', titulo: `${p.nombre}: ${bola(a)} de ${A[1]} y encima ${bola(b)} de ${B[1]}`, como: 'Escoge el sabor y toca arriba para soltar la bola', fila, sabores: k.mezcla([A, B, C]) }); let extra = 0;
        if (k.nivel > 1) { const v = (a + b) * (k.nivel > 2 ? 3 : 2), paga = Math.ceil((v + 1) / 5) * 5, d = paga - v; if (yield k.pregunta({ ico: '🪙', quien: 'La cuenta', texto: `Cuesta ${v} monedas y ${p.nombre} paga con ${paga}. ¿Cuánto le devuelves?`, opciones: [d, d + 1, d > 1 ? d - 1 : d + 2].map(q => ['', q + ' 🪙']), por: `${paga} − ${v} = ${d}` })) extra = 4; }
        k.alegra(p, '🍦'); k.paga(5 + est + extra); yield k.espera(1);
      }
      return `Serviste ${N} helados`;
    } },
  reciclaje: { ico: '♻️', nombre: 'Reciclador', que: 'Recoge y pon todo en su caneca', vehiculo: 'camioneta', color: 0x2fbf71,
    *turno(k) {
      const N = 4, l = k.mezcla(BASURA); let j = 0;
      for (let i = 0; i < N; i++) {
        const s = k.sitio(70, 170), q = k.escena('basura', s); yield k.ir(s, { ico: '🗑️', texto: `Montón de basura ${i + 1} de ${N}`, avance: i / N }); yield k.toca({ ico: '🧤', texto: 'RECOGE', n: 5, cada: q.cada }); const n = 4 + k.nivel, cosas = Array.from({ length: n }, () => l[j++ % l.length]); yield k.faena('clasifica', { ico: '♻️', titulo: 'Cada cosa a su caneca', como: 'Arrastra cada cosa a su caneca, o toca la caneca', cosas, canecas: CANECAS });
        q.fin(); k.paga(10); yield k.espera(.8);
      }
      return `Dejaste ${N} calles limpias`;
    } },
  jardin: { ico: '🌷', nombre: 'Jardinero', que: 'Siembra flores en los parques', pie: true,
    *turno(k) {
      const S = k.parques(3);
      for (let i = 0; i < 3; i++) {
        yield k.ir(S[i], { ico: '🌱', texto: `Siembra en el jardín ${i + 1} de 3`, pie: true, r: 6, avance: i / 3 }); const [A, B, C] = k.mezcla(FLORES_T), base = k.nivel === 1 ? [A, B] : k.nivel === 2 ? k.uno([[A, B, B], [A, A, B]]) : k.uno([[A, B, C], [A, B, B, C]]), largo = base.length * 2 + (k.nivel > 2 ? 1 : 0), fila = Array.from({ length: largo }, (_, q) => base[q % base.length]), sigue = base[largo % base.length];
        const toda = [...fila, sigue], dibujos = toda.map(q => q[0]); yield k.faena('siembra', { ico: '🌱', titulo: '¿Cuál flor sigue?', como: 'Mira cómo se repite y completa la fila', fila: dibujos, faltan: Math.min(3, toda.length - base.length), opciones: k.mezcla([A, B, C]).map(q => q[0]) });
        const q = k.escena('flores', S[i], toda.map(x => x[1])); yield k.faena('riega', { ico: '🚿', titulo: 'Riega el jardín', como: 'Deja apretada la flor que tenga sed 💧', flores: [A[0], B[0]] }); q.cada(1, 9); q.fin(); k.paga(12); yield k.espera(1);
      }
      return 'Dejaste 3 jardines florecidos';
    } }
};
