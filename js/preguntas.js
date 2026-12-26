'use strict';
// 📚 Las preguntas de la Gran Trivia. Las usan el teléfono (jugar solo) y el servidor (con amigos). El árbitro es trivia.js.
// Una pregunta nueva es una línea en su materia: nivel|pregunta|correcta|falsa|falsa|falsa|dato (el dato se puede dejar sin poner).
// Niveles: 1 fácil (primeros años de escuela), 2 medio, 3 difícil, 4 experto. Un dibujo grande va al principio entre corchetes: [🐘]¿Qué animal es?
// La correcta va siempre primero: el juego las revuelve. Solo hechos que no cambian: nada de récords, precios ni «el actual». Nada violento.
const Preguntas = (() => {
  const MATERIAS = [ // [id, dibujo, nombre, color]
    ['mate', '➕', 'Matemáticas', '#3a86ff'], ['ciencia', '🔬', 'Ciencias', '#12a594'], ['natura', '🐾', 'Naturaleza', '#3fae49'], ['geo', '🌍', 'Geografía', '#1f9fd0'], ['historia', '🏛️', 'Historia', '#b7791f'], ['lengua', '📖', 'Lenguaje', '#e0457b'],
    ['ingles', '💬', 'Inglés', '#7a4fe0'], ['arte', '🎨', 'Arte', '#f0702e'], ['musica', '🎵', 'Música', '#c23fc2'], ['deporte', '⚽', 'Deportes', '#d8382f'], ['cultura', '💡', 'Cultura general', '#d99a00']
  ];
  const TEXTO = {
    ciencia: `1|¿Qué estrella nos da luz y calor de día?|El Sol|La Luna|Marte|La Estrella Polar|El Sol es una estrella, la más cercana a la Tierra
1|¿En qué se convierte el agua cuando se congela?|Hielo|Vapor|Arena|Aire
1|¿Con qué parte del cuerpo olemos?|La nariz|La oreja|La rodilla|La mano
1|¿Cuántos dedos tienes en las dos manos?|10|8|12|5
1|¿Qué usamos para ver de lejos las estrellas?|Un telescopio|Un microscopio|Un termómetro|Una regla
1|[🧲]¿Qué atrae un imán?|Cosas de hierro|Papel|Madera|Vidrio
1|¿Qué órgano late dentro del pecho?|El corazón|El estómago|El cerebro|El pulmón
1|¿Qué planeta es nuestra casa?|La Tierra|Júpiter|Saturno|Venus
1|¿Qué sale en el cielo cuando hay sol y lluvia?|Un arcoíris|Un eclipse|Un cometa|Una nevada
1|¿Con qué se mide la temperatura?|Un termómetro|Una balanza|Un reloj|Una brújula
2|¿Cuál es el planeta más grande del sistema solar?|Júpiter|Saturno|La Tierra|Neptuno|Dentro de Júpiter cabrían más de mil Tierras
2|¿Cuántos planetas tiene el sistema solar?|8|9|7|10|Plutón se llama ahora «planeta enano»
2|¿Qué gas respiramos para vivir?|Oxígeno|Helio|Hidrógeno|Neón
2|¿A cuántos grados hierve el agua al nivel del mar?|100 °C|50 °C|0 °C|200 °C
2|¿Qué planeta se conoce como el planeta rojo?|Marte|Venus|Mercurio|Urano
2|¿Qué fuerza hace que las cosas caigan al suelo?|La gravedad|El magnetismo|La fricción|La electricidad
2|¿Cuánto tarda la Tierra en dar una vuelta sobre sí misma?|Un día|Un mes|Un año|Una hora
2|¿Cuál es el órgano más grande del cuerpo humano?|La piel|El hígado|El cerebro|El pulmón
2|¿Qué órgano manda las órdenes a todo el cuerpo?|El cerebro|El corazón|El riñón|El estómago
2|¿Qué planeta tiene los anillos más grandes?|Saturno|Marte|Mercurio|Venus
3|¿Cuántos huesos tiene un adulto, más o menos?|206|106|306|506|Un bebé nace con más: algunos se unen al crecer
3|¿Cuál es la fórmula del agua?|H₂O|CO₂|O₂|NaCl
3|¿Qué viaja más rápido?|La luz|El sonido|Un avión|Un cohete|Por eso ves el relámpago antes de oír el trueno
3|¿Cuál es el planeta más cercano al Sol?|Mercurio|Venus|Marte|La Tierra
3|¿Qué parte de la célula guarda el ADN?|El núcleo|La membrana|La pared|El citoplasma
3|¿Cuál es el hueso más largo del cuerpo?|El fémur|El húmero|La tibia|El radio|Está en el muslo
3|¿Cómo se llama el paso de líquido a gas?|Evaporación|Fusión|Condensación|Solidificación
3|¿Qué gas toman las plantas del aire para hacer su alimento?|Dióxido de carbono|Oxígeno|Helio|Metano
3|¿Cómo se llama nuestra galaxia?|Vía Láctea|Andrómeda|Orión|Pegaso
3|¿Qué parte de la sangre lleva el oxígeno?|Los glóbulos rojos|Los glóbulos blancos|Las plaquetas|El plasma
4|¿Cuál es el símbolo químico del oro?|Au|Or|Ag|Go|Viene de su nombre en latín: aurum
4|¿Cuál es el elemento más abundante del universo?|Hidrógeno|Oxígeno|Hierro|Carbono
4|¿En qué unidad se mide la fuerza?|Newton|Vatio|Voltio|Julio
4|¿Qué científica ganó dos premios Nobel, de Física y de Química?|Marie Curie|Ada Lovelace|Rosalind Franklin|Jane Goodall
4|¿Quién propuso la teoría de la relatividad?|Albert Einstein|Isaac Newton|Galileo Galilei|Nikola Tesla
4|¿Qué parte de la célula produce su energía?|La mitocondria|El ribosoma|El núcleo|La vacuola
4|¿Cuál es el hueso más pequeño del cuerpo?|El estribo|La rótula|El yunque|La falange|Está dentro del oído
4|¿Cuál es el metal que es líquido a temperatura ambiente?|Mercurio|Plomo|Aluminio|Cobre
4|¿Cuál es el planeta más caliente del sistema solar?|Venus|Mercurio|Marte|Júpiter|Sus nubes atrapan el calor
4|¿Qué partícula del átomo tiene carga negativa?|El electrón|El protón|El neutrón|El núcleo`,
    natura: `1|[🦒]¿Qué animal tiene el cuello más largo?|La jirafa|El caballo|El elefante|El oso
1|[🐝]¿Qué hacen las abejas con el néctar de las flores?|Miel|Leche|Queso|Seda
1|¿Qué animal dice «muuu»?|La vaca|El perro|El pato|La oveja
1|¿Dónde viven los peces?|En el agua|En los árboles|En la arena seca|En las nubes
1|[🐛]¿En qué se convierte esta oruga?|En mariposa|En pájaro|En ratón|En pez
1|¿Cuántas patas tiene una araña?|8|6|4|10
1|¿Qué comen los conejos?|Plantas|Peces|Carne|Piedras
1|¿Qué parte de la planta está bajo la tierra?|La raíz|La flor|La hoja|El fruto
1|¿Qué animal duerme colgado cabeza abajo?|El murciélago|El gato|El caballo|El pingüino
1|¿De dónde salen los pollitos?|De un huevo|De una flor|De un capullo|De una semilla
2|¿Cuál es el animal más grande del mundo?|La ballena azul|El elefante|La jirafa|El tiburón ballena|Su corazón pesa casi como un piano
2|¿Cuántas patas tienen los insectos?|6|8|4|10
2|¿Qué animal cambia de color según su ánimo o la luz?|El camaleón|El león|El conejo|El búho
2|¿Cuál es el animal terrestre más rápido?|El guepardo|El león|El caballo|La liebre
2|¿Qué ave no puede volar pero nada muy bien?|El pingüino|El águila|El colibrí|El loro
2|¿Qué guarda el camello en su joroba?|Grasa|Agua|Aire|Arena|La usa cuando no encuentra comida
2|¿Cómo se llaman los animales que solo comen plantas?|Herbívoros|Carnívoros|Omnívoros|Insectívoros
2|¿Qué es una ballena?|Un mamífero|Un pez|Un reptil|Un anfibio|Respira aire y le da leche a su cría
2|¿Cómo se llama el proceso en que las plantas hacen su alimento con luz?|Fotosíntesis|Digestión|Evaporación|Germinación
2|¿Qué pájaro puede volar hacia atrás?|El colibrí|El pato|La paloma|El cóndor
3|¿Cuántos corazones tiene un pulpo?|3|1|2|5|Y su sangre es azul
3|¿Qué mamífero pone huevos?|El ornitorrinco|El murciélago|El delfín|El canguro
3|¿Cuál es el único mamífero que vuela de verdad?|El murciélago|La ardilla voladora|El colugo|El petauro|Los otros solo planean
3|¿Qué es una araña?|Un arácnido|Un insecto|Un crustáceo|Un molusco
3|¿Qué comen los osos panda casi siempre?|Bambú|Peces|Miel|Hormigas
3|¿Cuál es el ave más grande del mundo?|El avestruz|El cóndor|El emú|El águila
3|¿Cómo se llama el sueño largo de algunos animales en invierno?|Hibernación|Migración|Metamorfosis|Camuflaje
3|¿Qué caballito de mar lleva los huevos en su bolsa?|El papá|La mamá|La abuela|Ninguno
3|¿De qué árbol sale la bellota?|Del roble|Del pino|De la palmera|Del manzano
3|¿Cómo se llama un grupo de lobos?|Manada|Cardumen|Enjambre|Bandada
4|¿Cuántos brazos y tentáculos suma un calamar?|10|8|6|12|Tiene 8 brazos y 2 tentáculos
4|¿Qué pigmento da el color verde a las plantas?|La clorofila|La melanina|La hemoglobina|El caroteno
4|¿Qué estudia un ornitólogo?|Las aves|Los insectos|Los peces|Los hongos
4|¿A qué grupo pertenece el ajolote?|Anfibios|Reptiles|Peces|Mamíferos|Puede volver a formar sus patas
4|¿Qué animal tiene las huellas tan únicas que parecen humanas?|El koala|El perro|El oso|El canguro
4|¿Qué son los corales?|Animales|Plantas|Rocas|Hongos
4|¿A qué grupo pertenecen los hongos?|Son su propio reino|Son plantas|Son animales|Son minerales
4|¿Qué parte de la flor produce el polen?|El estambre|El pistilo|El sépalo|El cáliz
4|¿Cómo se llama el animal que come plantas y carne?|Omnívoro|Herbívoro|Carnívoro|Frugívoro
4|¿Cuál es el pariente vivo más cercano de los dinosaurios?|Las aves|Los lagartos|Las tortugas|Las ranas`,
    geo: `1|¿Qué hay en un mapa pintado de azul?|Agua|Montañas|Desiertos|Ciudades
1|¿Cómo se llama un pedazo de tierra rodeado de agua?|Isla|Volcán|Valle|Desierto
1|¿Qué forma tiene la Tierra?|Casi una bola|Un cubo|Un plato|Un triángulo
1|¿Por dónde sale el Sol?|Por el este|Por el oeste|Por el norte|Por el sur
1|[🌋]¿Cómo se llama esta montaña que echa lava?|Volcán|Glaciar|Colina|Cañón
1|¿Dónde hace mucho frío y viven pingüinos?|En la Antártida|En el Sahara|En el Caribe|En el Amazonas
2|¿Cuál es el océano más grande?|El Pacífico|El Atlántico|El Índico|El Ártico
2|¿Cuál es el río más caudaloso del mundo?|El Amazonas|El Nilo|El Misisipi|El Danubio
2|¿En qué continente está Egipto?|África|Asia|Europa|América
2|¿Qué línea divide la Tierra en norte y sur?|El ecuador|El meridiano|El trópico|La brújula
2|¿Cuál es la montaña más alta sobre el nivel del mar?|El Everest|El Aconcagua|El Kilimanjaro|El Mont Blanc
2|¿En qué país está la Torre Eiffel?|Francia|Italia|España|Alemania
2|¿Qué país tiene forma de bota?|Italia|Grecia|Portugal|Japón
2|¿En qué país están las pirámides de Guiza?|Egipto|México|Perú|India
3|¿Cuál es el país más grande del mundo?|Rusia|Canadá|China|Brasil
3|¿Cuál es el país más pequeño del mundo?|Ciudad del Vaticano|Mónaco|Andorra|Malta
3|¿Cuál es el desierto caliente más grande?|El Sahara|El Gobi|El Atacama|El Kalahari
3|¿En qué país está Machu Picchu?|Perú|Bolivia|Ecuador|Chile
3|¿Qué cordillera recorre el oeste de Suramérica?|Los Andes|Los Alpes|El Himalaya|Los Pirineos
3|¿Qué canal une el Atlántico con el Pacífico?|El de Panamá|El de Suez|El de Corinto|El de Kiel
3|¿En qué país está el Taj Mahal?|India|China|Turquía|Irán
3|¿Qué idioma se habla en Brasil?|Portugués|Español|Francés|Inglés
4|¿Cuál es el lago más profundo del mundo?|El Baikal|El Titicaca|El Victoria|El Superior|Está en Rusia y guarda muchísima agua dulce
4|¿Qué estrecho separa Europa de África?|El de Gibraltar|El de Bering|El de Magallanes|El de Ormuz
4|¿Cuál es la isla más grande del mundo?|Groenlandia|Madagascar|Borneo|Nueva Guinea
4|¿Cuál es el salto de agua más alto del mundo?|El Salto Ángel|Las cataratas del Niágara|Las cataratas del Iguazú|Las cataratas Victoria|Está en Venezuela y mide casi un kilómetro
4|¿Qué ciudad está en dos continentes?|Estambul|Atenas|El Cairo|Moscú
4|¿Cuál es el punto más hondo del mar?|La fosa de las Marianas|La fosa de Puerto Rico|El mar Muerto|El mar Rojo
4|¿Cuál es la montaña más alta de América?|El Aconcagua|El Chimborazo|El Denali|El Huascarán
4|¿Qué país tiene más habitantes que hablan español?|México|España|Argentina|Colombia`,
    historia: `1|¿Qué animales enormes vivieron hace millones de años?|Los dinosaurios|Los elefantes|Las ballenas|Los osos
1|¿Dónde vivían los reyes hace mucho tiempo?|En castillos|En cohetes|En submarinos|En iglús
1|¿Con qué escribía la gente antes del bolígrafo?|Con una pluma de ave|Con un teclado|Con un pincel de agua|Con una tiza de luz
1|¿Quién viajaba en barcos de vela buscando tierras nuevas?|Los exploradores|Los astronautas|Los pilotos|Los taxistas
1|¿Qué se usaba para alumbrar antes de los bombillos?|Velas|Linternas|Pantallas|Focos
1|¿En qué viajaba la gente antes de los carros?|A caballo|En avión|En moto|En tren bala
1|[🗿]¿De qué están hechas estas estatuas antiguas de la Isla de Pascua?|De piedra|De madera|De plástico|De hielo
1|¿Cómo se llamaban los dueños de barcos con bandera de calavera, en los cuentos?|Piratas|Bomberos|Cocineros|Pintores
2|¿Quién llegó a América en 1492?|Cristóbal Colón|Marco Polo|Fernando de Magallanes|Américo Vespucio
2|¿Quiénes construyeron las pirámides de Guiza?|Los egipcios|Los romanos|Los griegos|Los vikingos
2|¿Cómo se llamaban los tres barcos de Colón?|Niña, Pinta y Santa María|Sol, Luna y Estrella|Rosa, Clara y Paz|Norte, Sur y Este
2|¿Quién fue la primera persona en pisar la Luna?|Neil Armstrong|Yuri Gagarin|Buzz Aldrin|Laika|Fue en 1969
2|¿Cómo se llamaban los reyes del antiguo Egipto?|Faraones|Emperadores|Presidentes|Zares
2|¿Qué pueblo construyó Machu Picchu?|Los incas|Los mayas|Los aztecas|Los romanos
2|¿Qué inventó Johannes Gutenberg en Europa?|La imprenta moderna|El teléfono|El avión|La rueda
2|¿Qué navegantes del norte usaban barcos largos llamados drakkar?|Los vikingos|Los griegos|Los incas|Los persas
2|¿Qué usaban los egipcios para escribir?|Jeroglíficos|Letras chinas|Notas musicales|Números romanos
3|¿Quién fue la primera persona en viajar al espacio?|Yuri Gagarin|Neil Armstrong|John Glenn|Buzz Aldrin|Le dio una vuelta a la Tierra en 1961
3|¿Dónde nacieron los Juegos Olímpicos?|En Grecia|En Roma|En Egipto|En Francia
3|¿Qué pueblo tuvo su capital en Tenochtitlan?|Los aztecas|Los incas|Los mayas|Los muiscas
3|¿Qué hermanos volaron el primer avión con motor, en 1903?|Los Wright|Los Lumière|Los Grimm|Los Montgolfier
3|¿Qué lengua hablaban los antiguos romanos?|Latín|Griego|Italiano|Árabe
3|¿Qué ciudad romana quedó cubierta por la ceniza del Vesubio?|Pompeya|Atenas|Cartago|Troya
3|¿Quién pintó el techo de la Capilla Sixtina?|Miguel Ángel|Leonardo da Vinci|Rafael|Botticelli
3|¿Qué muro cayó en Alemania en 1989?|El Muro de Berlín|La Gran Muralla|El Muro de Adriano|La muralla de Ávila
3|¿Qué líder de Sudáfrica fue su primer presidente negro?|Nelson Mandela|Martin Luther King|Mahatma Gandhi|Kofi Annan
3|¿A qué liberador le decían «El Libertador» en Suramérica?|Simón Bolívar|José de San Martín|Bernardo O’Higgins|Miguel Hidalgo
4|¿Qué viajero contó en un libro sus viajes a China en el siglo XIII?|Marco Polo|Vasco da Gama|James Cook|Hernando de Soto
4|¿Qué piedra ayudó a entender los jeroglíficos?|La piedra Rosetta|La piedra del Sol|La piedra lunar|La piedra de Ica
4|¿Quién terminó la primera vuelta al mundo en barco?|Juan Sebastián Elcano|Cristóbal Colón|Vasco da Gama|Francis Drake|Magallanes la empezó, pero no llegó al final
4|¿En qué año empezó la Revolución francesa?|1789|1492|1810|1914
4|¿Qué civilización inventó la escritura cuneiforme?|Los sumerios|Los griegos|Los romanos|Los celtas
4|¿Quién fue la última reina del antiguo Egipto?|Cleopatra|Nefertiti|Hatshepsut|Isis
4|¿Qué ruta unía China con Europa para comerciar?|La Ruta de la Seda|La Ruta del Sol|El Camino del Inca|La Vía Apia
4|¿Qué pueblo de América usaba el número cero hace siglos?|Los mayas|Los taínos|Los guaraníes|Los mapuches
4|¿Cómo se llamaba el primer satélite artificial, de 1957?|Sputnik 1|Apolo 11|Explorer 1|Voyager 1
4|¿En qué siglo cae el año 1850?|Siglo XIX|Siglo XVIII|Siglo XX|Siglo XVII`,
    lengua: `1|¿Con qué letra empieza «elefante»?|E|L|A|F
1|¿Cuál de estas es una vocal?|U|M|S|T
1|¿Qué palabra rima con «gato»?|Pato|Perro|Casa|Luna
1|¿Qué es lo contrario de «grande»?|Pequeño|Alto|Gordo|Fuerte
1|¿Cuántas vocales hay en el abecedario?|5|3|7|10
1|¿Qué palabra está bien escrita?|Zapato|Sapato|Zapto|Çapato
1|¿Qué signo ponemos al final de una oración?|El punto|La coma|El guion|La tilde
1|¿Cuántas sílabas tiene «ca-sa»?|2|1|3|4
1|¿Cuál es el plural de «flor»?|Flores|Flors|Florees|Florez
1|¿Qué es lo contrario de «día»?|Noche|Tarde|Mañana|Sol
2|¿Cuántas sílabas tiene «mariposa»?|4|3|5|2
2|¿Cuál es el plural de «lápiz»?|Lápices|Lápizes|Lápizs|Lapicero
2|¿Cuál de estas palabras es un verbo?|Correr|Mesa|Azul|Rápido
2|¿Cuál de estas palabras es un adjetivo?|Bonito|Cantar|Perro|Ayer
2|¿Qué palabra es sinónimo de «feliz»?|Contento|Triste|Cansado|Serio
2|¿Qué palabra está bien escrita?|Había|Avía|Habia|Abía
2|¿Cuál es el aumentativo de «perro»?|Perrote|Perrito|Perrera|Perruno
2|¿Cuántas letras tiene el abecedario en español?|27|26|28|30|La ñ también cuenta
2|¿Qué es lo contrario de «valiente»?|Cobarde|Fuerte|Amable|Veloz
2|¿Cómo se llama el que escribe un libro?|Autor|Actor|Lector|Editorial
3|¿Quién escribió «Don Quijote de la Mancha»?|Miguel de Cervantes|Lope de Vega|Gabriel García Márquez|Pablo Neruda
3|¿Qué tipo de palabra es «rápidamente»?|Adverbio|Adjetivo|Sustantivo|Verbo
3|¿Qué palabra es esdrújula?|Música|Ratón|Árbol|Papel
3|¿Qué palabra es aguda?|Camión|Lápiz|Mesa|Pájaro
3|¿Cuál es el sustantivo colectivo de «abejas»?|Enjambre|Manada|Jauría|Rebaño
3|¿Quién escribió «El principito»?|Antoine de Saint-Exupéry|Julio Verne|Charles Perrault|Hans Christian Andersen
3|¿Qué figura es «tus ojos son como estrellas»?|Símil|Metáfora|Hipérbole|Onomatopeya|Usa la palabra «como» para comparar
3|¿Qué palabra está bien escrita?|Exhibir|Exibir|Eshibir|Exhivir
3|¿Cuál es el sujeto en «El gato duerme»?|El gato|Duerme|El|Gato duerme
3|¿Qué es «¡pum!» o «guau»?|Una onomatopeya|Una metáfora|Un adverbio|Un prefijo
4|¿Quién escribió «Cien años de soledad»?|Gabriel García Márquez|Mario Vargas Llosa|Julio Cortázar|Isabel Allende
4|¿Quién escribió «La vuelta al mundo en ochenta días»?|Julio Verne|Mark Twain|Emilio Salgari|Robert Louis Stevenson
4|¿Qué palabra es un palíndromo?|Reconocer|Conocer|Recordar|Repetir|Se lee igual al derecho y al revés
4|¿Cuántos versos tiene un soneto?|14|10|8|16
4|¿Qué figura es «te lo dije un millón de veces»?|Hipérbole|Símil|Personificación|Antítesis
4|¿Cuál es el participio correcto de «escribir»?|Escrito|Escribido|Escribiendo|Escribiera
4|¿Qué significa «efímero»?|Que dura muy poco|Que es muy grande|Que da miedo|Que brilla mucho
4|¿Qué poeta chilena ganó el Premio Nobel?|Gabriela Mistral|Alfonsina Storni|Juana de Ibarbourou|Violeta Parra
4|¿Qué son «baca» y «vaca»?|Homófonas|Sinónimas|Antónimas|Parónimas|Suenan igual y significan cosas distintas
4|¿En qué obra aparece el personaje Sancho Panza?|Don Quijote|La Odisea|El lazarillo|Platero y yo`,
    ingles: `1|¿Qué significa «Hello»?|Hola|Adiós|Gracias|Por favor
1|¿Qué significa «Thank you»?|Gracias|De nada|Perdón|Hola
1|¿Qué número es «seven»?|7|6|8|3
1|¿Qué número es «three»?|3|13|2|5
2|¿Qué día es «Monday»?|Lunes|Martes|Domingo|Viernes
2|¿Qué significa «How are you?»|¿Cómo estás?|¿Quién eres?|¿Dónde vives?|¿Cuántos años tienes?
2|¿Qué mes es «January»?|Enero|Junio|Julio|Febrero
2|Completa: «I ___ a student»|am|is|are|be
3|¿Cuál es el pasado de «go»?|Went|Goed|Gone to|Going
3|¿Cuál es el plural de «child»?|Children|Childs|Childes|Childrens
3|Completa: «She ___ like pizza»|doesn’t|don’t|isn’t|not
3|¿Qué significa «I am hungry»?|Tengo hambre|Tengo sed|Estoy enojado|Tengo sueño
3|¿Cuál es el plural de «mouse» (el animal)?|Mice|Mouses|Mices|Mousen
4|¿Cuál es el pasado de «buy»?|Bought|Buyed|Brought|Buy
4|¿Qué significa «It’s raining cats and dogs»?|Llueve muchísimo|Hay muchas mascotas|Hace mucho calor|Caen animales
4|¿Qué significa «a piece of cake»?|Que es muy fácil|Que es muy caro|Que está rico|Que es pequeño
4|Completa: «If I ___ you, I would study»|were|am|will be|be
4|¿Qué significa «actually»?|En realidad|Actualmente|Activamente|Ahora mismo
4|¿Qué significa «library»?|Biblioteca|Librería|Libreta|Libertad`,
    arte: `1|¿Qué color sale al mezclar azul y amarillo?|Verde|Morado|Naranja|Rosado
1|¿Qué color sale al mezclar rojo y amarillo?|Naranja|Verde|Morado|Café
1|¿Qué color sale al mezclar rojo y azul?|Morado|Verde|Naranja|Gris
1|¿Con qué se pinta un cuadro?|Con un pincel|Con un martillo|Con una cuchara|Con una escoba
1|¿Qué color sale al mezclar rojo y blanco?|Rosado|Verde|Negro|Azul
1|¿Cómo se llama doblar papel para hacer figuras?|Origami|Collage|Mosaico|Grafiti
1|¿Qué se hace con plastilina?|Figuras|Música|Sopa|Fotos
1|¿Dónde se ponen los cuadros para que todos los vean?|En un museo|En un garaje|En una piscina|En un hospital
2|¿Cuáles son los colores primarios de la pintura?|Rojo, azul y amarillo|Verde, morado y naranja|Blanco, negro y gris|Rosado, café y verde
2|¿Quién pintó «La Mona Lisa»?|Leonardo da Vinci|Pablo Picasso|Vincent van Gogh|Frida Kahlo
2|¿Quién pintó «La noche estrellada»?|Vincent van Gogh|Claude Monet|Salvador Dalí|Diego Rivera
2|¿Cómo se llama un cuadro que un artista hace de sí mismo?|Autorretrato|Paisaje|Bodegón|Mural
2|¿Cómo se llama una pintura muy grande hecha en una pared?|Mural|Retrato|Boceto|Acuarela
2|¿Qué artista hace estatuas?|El escultor|El pintor|El poeta|El fotógrafo
2|¿Qué pintora mexicana se pintó muchas veces con flores en el pelo?|Frida Kahlo|Remedios Varo|Tarsila do Amaral|Leonora Carrington
2|¿Qué pintura se mezcla con agua y queda transparente?|Acuarela|Óleo|Cera|Carbón
3|¿En qué museo está «La Mona Lisa»?|El Louvre|El Prado|El Británico|El Hermitage
3|¿Qué artista pintaba relojes que se derriten?|Salvador Dalí|Joan Miró|Claude Monet|Henri Matisse
3|¿Quién hizo la escultura de «David» en mármol, de más de 5 metros?|Miguel Ángel|Donatello|Auguste Rodin|Bernini
3|¿Cómo se llama un cuadro de frutas y objetos quietos?|Bodegón|Retrato|Fresco|Friso
3|¿Qué artista colombiano hacía figuras muy redondas?|Fernando Botero|Diego Rivera|Oswaldo Guayasamín|Joaquín Torres García
3|¿Qué arquitecto diseñó la Sagrada Familia, en Barcelona?|Antoni Gaudí|Le Corbusier|Oscar Niemeyer|Gustave Eiffel
3|¿Cómo se llama hacer una imagen con muchas piedritas de colores?|Mosaico|Collage|Grabado|Boceto
3|¿Quién pintó muchas veces los nenúfares de su jardín?|Claude Monet|Edvard Munch|Rembrandt|Goya
4|¿Quién pintó el «Guernica»?|Pablo Picasso|Salvador Dalí|Francisco de Goya|Joan Miró
4|¿Quién pintó «Las meninas»?|Diego Velázquez|Francisco de Goya|El Greco|Murillo
4|¿Quién pintó «El grito»?|Edvard Munch|Vincent van Gogh|Gustav Klimt|Paul Cézanne
4|¿Quién pintó «La joven de la perla»?|Johannes Vermeer|Rembrandt|Rafael|Botticelli
4|¿Quién hizo la escultura «El pensador»?|Auguste Rodin|Miguel Ángel|Donatello|Constantin Brancusi
4|¿De qué movimiento fue Pablo Picasso uno de los creadores?|Cubismo|Impresionismo|Barroco|Romanticismo
4|¿Quién pintó «El nacimiento de Venus»?|Sandro Botticelli|Leonardo da Vinci|Tiziano|Caravaggio
4|¿Cuál es el color complementario del azul en la pintura?|Naranja|Verde|Rojo|Morado`,
    musica: `1|[🥁]¿Cómo se toca este instrumento?|Golpeándolo|Soplando|Con un arco|Pisándolo
1|[🎸]¿Qué instrumento es?|Guitarra|Piano|Flauta|Tambor
1|[🎹]¿Qué instrumento tiene teclas blancas y negras?|El piano|La trompeta|El violín|La maraca
1|¿Qué nota sigue: do, re, mi…?|Fa|Sol|La|Si
1|¿Cómo se llama quien canta?|Cantante|Bailarín|Pintor|Mago
1|[🎺]¿Cómo suena este instrumento?|Soplando|Golpeándolo|Jalando cuerdas|Agitándolo
1|¿Qué instrumento se agita y tiene semillas adentro?|La maraca|El piano|El violín|El arpa
1|¿Cómo se llama un grupo de personas que cantan juntas?|Un coro|Un equipo|Una fila|Una banda de goma
2|¿Cuántas notas musicales hay de do a si?|7|5|8|10
2|¿Cuántas cuerdas tiene una guitarra clásica?|6|4|8|5
2|¿Quién dirige a los músicos de una orquesta?|El director|El árbitro|El solista|El público
2|¿Con qué se toca el violín?|Con un arco|Con baquetas|Con un martillo|Soplando
2|¿A qué familia pertenece la flauta?|Viento|Cuerda|Percusión|Teclado eléctrico
2|¿A qué familia pertenece el tambor?|Percusión|Viento|Cuerda|Metal
2|¿Cuántas cuerdas tiene un violín?|4|6|5|8
2|¿De qué país es el tango?|Argentina y Uruguay|México|Cuba|España
3|¿Qué compositor siguió creando música aunque quedó sordo?|Beethoven|Mozart|Vivaldi|Chopin
3|¿Quién compuso «Las cuatro estaciones»?|Antonio Vivaldi|Johann Sebastian Bach|Beethoven|Verdi
3|¿Cuántas teclas tiene un piano normal?|88|66|100|72
3|¿De qué país es la samba?|Brasil|Colombia|Cuba|Portugal
3|¿Qué instrumento es típico del mariachi?|La trompeta|La gaita|El acordeón de botones|El sitar
3|¿Cómo se llaman las cinco líneas donde se escribe la música?|Pentagrama|Partitura|Compás|Clave
3|¿De qué país viene la cumbia?|Colombia|Argentina|Chile|España
3|¿Qué instrumento es más grave?|El contrabajo|El violín|La viola|El violonchelo
4|¿Quién compuso el ballet «El lago de los cisnes»?|Chaikovski|Mozart|Stravinski|Bach
4|¿Quién compuso la ópera «La flauta mágica»?|Mozart|Rossini|Wagner|Verdi
4|¿Qué significa «forte» en una partitura?|Tocar fuerte|Tocar lento|Tocar suave|Parar
4|¿Cuántos tiempos de negra dura una redonda?|4|2|1|8
4|¿Qué instrumento inventó Adolphe Sax?|El saxofón|El clarinete|La tuba|El oboe
4|¿A qué familia de instrumentos pertenece el saxofón?|Viento madera|Viento metal|Percusión|Cuerda|Es de metal, pero suena con una lengüeta de caña
4|¿Qué significa «allegro»?|Rápido y alegre|Muy lento|Suave|En silencio
4|¿Cuántas sinfonías terminó Beethoven?|9|5|12|41`,
    deporte: `1|[⚽]¿Con qué parte del cuerpo se juega casi siempre al fútbol?|Con los pies|Con las orejas|Con los codos|Con la espalda
1|[🏀]¿Dónde hay que meter este balón?|En la canasta|En la portería|En un hoyo|En la piscina
1|¿Quién puede agarrar el balón con las manos en el fútbol?|El portero|El delantero|El defensa|Nadie
1|[🏊]¿Dónde se practica la natación?|En una piscina|En una cancha|En la nieve|En una pista de carros
1|¿Qué medalla gana el primer lugar?|Oro|Plata|Bronce|Madera
1|[🎾]¿Con qué se golpea la pelota de tenis?|Con una raqueta|Con un bate|Con un palo de golf|Con el pie
1|¿Qué hay que hacer antes de un deporte?|Calentar|Dormir|Comer mucho|Ver televisión
1|¿Qué saca el árbitro para expulsar a un jugador de fútbol?|Tarjeta roja|Tarjeta verde|Una bandera azul|Un globo
2|¿Cuántos jugadores tiene un equipo de fútbol en la cancha?|11|10|9|12
2|¿Cuántos jugadores tiene un equipo de baloncesto en la cancha?|5|6|7|11
2|¿Cada cuántos años son los Juegos Olímpicos de verano?|4|2|5|10
2|¿Cuántos aros tiene la bandera olímpica?|5|4|6|7
2|¿Cuánto dura un partido de fútbol, sin contar el tiempo extra?|90 minutos|60 minutos|45 minutos|120 minutos
2|¿En qué deporte se usa un bate y se corre por bases?|Béisbol|Tenis|Golf|Voleibol
2|¿Cuántos jugadores tiene un equipo de voleibol en la cancha?|6|5|7|11
2|¿Qué deporte se juega con caballos, torres y una reina?|Ajedrez|Polo|Damas|Dominó
3|¿Cuántos kilómetros mide una maratón, más o menos?|42|21|10|100|Son 42 kilómetros y 195 metros
3|¿Qué país ganó el primer Mundial de fútbol, en 1930?|Uruguay|Brasil|Argentina|Italia
3|¿De qué país viene el judo?|Japón|China|Corea del Sur|Brasil
3|¿Cuánto vale un tiro libre encestado en baloncesto?|1 punto|2 puntos|3 puntos|4 puntos
3|¿En qué deporte se hace un «hoyo en uno»?|Golf|Billar|Bolos|Tenis
3|¿Cuántos pinos hay que tumbar en los bolos?|10|9|12|6
3|¿Qué color de camiseta lleva el líder del Tour de Francia?|Amarilla|Verde|Roja|Rosada
3|¿En qué deporte se usa un «puck» o disco?|Hockey sobre hielo|Rugby|Bádminton|Críquet
4|¿En qué ciudad fueron los primeros Juegos Olímpicos modernos, en 1896?|Atenas|París|Londres|Roma
4|¿Cuántas pruebas tiene el decatlón?|10|7|12|5
4|¿Cuántos jugadores tiene un equipo de rugby clásico (rugby unión)?|15|11|13|7
4|¿Cómo se llama ganar los cuatro torneos grandes de tenis?|Grand Slam|Hat trick|Strike|Birdie
4|¿Qué deportes tiene el triatlón?|Nadar, pedalear y correr|Correr, saltar y lanzar|Remar, nadar y trepar|Esquiar, correr y nadar
4|¿Quién fue la primera gimnasta en sacar un 10 en unos Olímpicos?|Nadia Comaneci|Simone Biles|Larisa Latynina|Olga Korbut|Fue en Montreal, en 1976
4|¿Qué país es la cuna del taekwondo?|Corea|Japón|Tailandia|China
4|¿Cuánto mide la pista de una vuelta de atletismo?|400 metros|200 metros|800 metros|1000 metros`,
    cultura: `1|¿Cuántos días tiene una semana?|7|5|6|10
1|¿Cuántos meses tiene un año?|12|10|11|24
1|¿Qué color del semáforo dice «pare»?|Rojo|Verde|Amarillo|Azul
1|¿Qué mes viene después de marzo?|Abril|Mayo|Febrero|Junio
1|¿Qué día va antes del domingo?|Sábado|Lunes|Viernes|Jueves
1|¿Quién apaga los incendios?|Los bomberos|Los panaderos|Los pilotos|Los cantantes
1|¿De qué se hace el queso?|De leche|De harina|De arena|De arroz
1|¿Qué perdió la Cenicienta en la escalera?|Un zapato|Un sombrero|Un anillo|Una llave
1|¿A quién le crece la nariz cuando dice mentiras?|A Pinocho|A Peter Pan|A Aladino|Al Gato con Botas
1|¿Qué hay que ponerse siempre en el carro?|El cinturón|Unos patines|Un paracaídas|Una capa
2|¿Cuántos minutos tiene una hora?|60|100|30|24
2|¿Cuántos días tiene un año bisiesto?|366|365|364|360
2|¿Cuántos años tiene un siglo?|100|10|50|1000
2|¿Cuántos colores se nombran en el arcoíris?|7|5|6|10
2|¿De qué fruta se hace el vino?|De la uva|De la manzana|De la pera|De la mora
2|¿De qué semilla sale el chocolate?|Del cacao|Del café|Del maní|Del trigo
2|¿Qué aparato señala siempre hacia el norte?|La brújula|El reloj|La balanza|El termómetro
2|¿Cómo se llama el niño que no quería crecer y volaba?|Peter Pan|Pinocho|Hansel|Pulgarcito
2|¿Qué país es famoso por inventar la pizza?|Italia|México|China|Grecia
2|¿Cuántas horas tiene un día?|24|12|20|48
3|¿Qué significa la «www» de una página de internet?|World Wide Web|World Web Win|Wide Web World|Web World Wide
3|¿Quién inventó el bombillo práctico que se vendió por todo el mundo?|Thomas Edison|Alexander Graham Bell|Albert Einstein|Guillermo Marconi
3|¿Cuántos años tiene una década?|10|100|5|20
3|¿Cómo se llama el dios griego del rayo?|Zeus|Poseidón|Hades|Apolo
3|¿De qué país viene el sushi?|Japón|China|Tailandia|Corea del Sur
3|¿Cuál es la moneda de Japón?|El yen|El yuan|El won|El dólar
3|¿Qué plato español lleva arroz, azafrán y mariscos o pollo?|Paella|Gazpacho|Tortilla|Fabada
3|¿Cómo se llama el héroe griego que tenía una fuerza enorme?|Heracles|Ulises|Perseo|Orfeo|Los romanos le decían Hércules
3|¿Cuál es el metal del que se hacen casi todas las latas de refresco?|Aluminio|Oro|Plomo|Cobre
3|¿Cuántos bits tiene un byte?|8|2|10|16
4|¿Quién es considerada la primera programadora de la historia?|Ada Lovelace|Marie Curie|Grace Hopper|Hipatia|Escribió instrucciones para una máquina en 1843
4|¿Cómo se llama el mensajero de los dioses griegos, con alas en los pies?|Hermes|Ares|Apolo|Hefesto
4|¿En qué ciudad se entrega el Premio Nobel de la Paz?|Oslo|Estocolmo|Ginebra|París
4|¿Cuál es la moneda del Reino Unido?|La libra esterlina|El euro|La corona|El franco
4|¿Qué número romano es «XL»?|40|60|90|15
4|¿Qué número romano es «MMXX»?|2020|2200|1920|2002
4|¿Qué especia es el estigma seco de una flor?|El azafrán|La canela|La pimienta|El comino
4|¿Qué ciencia estudia las monedas antiguas?|Numismática|Filatelia|Heráldica|Cartografía
4|¿Qué torre italiana está inclinada?|La de Pisa|La de Venecia|La de Roma|La de Milán
4|¿Cuántos lados tiene un dodecágono?|12|10|20|11`
  };

  // ---------- Tablas que arman preguntas solas ----------
  const CAPITALES = [ // [país, capital, nivel]
    ['Francia', 'París', 1], ['Italia', 'Roma', 1], ['España', 'Madrid', 1], ['Japón', 'Tokio', 1], ['Colombia', 'Bogotá', 1], ['Perú', 'Lima', 1], ['Argentina', 'Buenos Aires', 1], ['Chile', 'Santiago', 1], ['Ecuador', 'Quito', 1], ['Venezuela', 'Caracas', 1], ['Cuba', 'La Habana', 1], ['el Reino Unido', 'Londres', 1],
    ['Alemania', 'Berlín', 2], ['Portugal', 'Lisboa', 2], ['Grecia', 'Atenas', 2], ['Egipto', 'El Cairo', 2], ['China', 'Pekín', 2], ['Rusia', 'Moscú', 2], ['Uruguay', 'Montevideo', 2], ['Paraguay', 'Asunción', 2], ['Estados Unidos', 'Washington D. C.', 2], ['Brasil', 'Brasilia', 2], ['Canadá', 'Ottawa', 2], ['Costa Rica', 'San José', 2], ['Honduras', 'Tegucigalpa', 2], ['Nicaragua', 'Managua', 2], ['República Dominicana', 'Santo Domingo', 2],
    ['Austria', 'Viena', 3], ['Polonia', 'Varsovia', 3], ['Suecia', 'Estocolmo', 3], ['Noruega', 'Oslo', 3], ['Finlandia', 'Helsinki', 3], ['Dinamarca', 'Copenhague', 3], ['Irlanda', 'Dublín', 3], ['Hungría', 'Budapest', 3], ['Bélgica', 'Bruselas', 3], ['Turquía', 'Ankara', 3], ['Australia', 'Canberra', 3], ['India', 'Nueva Delhi', 3], ['Corea del Sur', 'Seúl', 3], ['Marruecos', 'Rabat', 3], ['Tailandia', 'Bangkok', 3], ['República Checa', 'Praga', 3], ['Suiza', 'Berna', 3],
    ['Nueva Zelanda', 'Wellington', 4], ['Kenia', 'Nairobi', 4], ['Nigeria', 'Abuya', 4], ['Vietnam', 'Hanói', 4], ['Mongolia', 'Ulán Bator', 4], ['Islandia', 'Reikiavik', 4], ['Bulgaria', 'Sofía', 4], ['Croacia', 'Zagreb', 4], ['Serbia', 'Belgrado', 4], ['Eslovenia', 'Liubliana', 4], ['Etiopía', 'Adís Abeba', 4], ['Senegal', 'Dakar', 4], ['Nepal', 'Katmandú', 4], ['Filipinas', 'Manila', 4], ['Pakistán', 'Islamabad', 4], ['Jamaica', 'Kingston', 4], ['Surinam', 'Paramaribo', 4], ['Letonia', 'Riga', 4], ['Estonia', 'Tallin', 4], ['Lituania', 'Vilna', 4]
  ];
  // Banderas que se dibujan solas (concurso.js). [país, nivel, clase, colores, partes]: h franjas acostadas, v paradas, c cruz nórdica, o círculo, + cruz suiza. Entran solo las que no llevan escudo
  const BANDERAS = {
    co: ['Colombia', 1, 'h', ['#fcd116', '#003893', '#ce1126'], [2, 1, 1]], jp: ['Japón', 1, 'o', ['#ffffff', '#bc002d']], fr: ['Francia', 1, 'v', ['#0055a4', '#ffffff', '#ef4135']], it: ['Italia', 1, 'v', ['#009246', '#ffffff', '#ce2b37']], de: ['Alemania', 1, 'h', ['#000000', '#dd0000', '#ffce00']], ch: ['Suiza', 1, '+', ['#d52b1e', '#ffffff']],
    se: ['Suecia', 2, 'c', ['#006aa7', '#fecc00']], dk: ['Dinamarca', 2, 'c', ['#c8102e', '#ffffff']], fi: ['Finlandia', 2, 'c', ['#ffffff', '#003580']], ua: ['Ucrania', 2, 'h', ['#0057b7', '#ffd700']], be: ['Bélgica', 2, 'v', ['#000000', '#fdda24', '#ef3340']], ie: ['Irlanda', 2, 'v', ['#169b62', '#ffffff', '#ff883e']], ru: ['Rusia', 2, 'h', ['#ffffff', '#0039a6', '#d52b1e']], nl: ['Países Bajos', 2, 'h', ['#ae1c28', '#ffffff', '#21468b']],
    at: ['Austria', 3, 'h', ['#ed2939', '#ffffff', '#ed2939']], pl: ['Polonia', 3, 'h', ['#ffffff', '#dc143c']], ro: ['Rumania', 3, 'v', ['#002b7f', '#fcd116', '#ce1126']], hu: ['Hungría', 3, 'h', ['#ce2939', '#ffffff', '#477050']], ng: ['Nigeria', 3, 'v', ['#008751', '#ffffff', '#008751']], bg: ['Bulgaria', 3, 'h', ['#ffffff', '#00966e', '#d62612']],
    ee: ['Estonia', 4, 'h', ['#0072ce', '#000000', '#ffffff']], lt: ['Lituania', 4, 'h', ['#fdb913', '#006a44', '#c1272d']], am: ['Armenia', 4, 'h', ['#d90012', '#0033a0', '#f2a800']], ci: ['Costa de Marfil', 4, 'v', ['#f77f00', '#ffffff', '#009e60']], ml: ['Malí', 4, 'v', ['#14b53a', '#fcd116', '#ce1126']], gn: ['Guinea', 4, 'v', ['#ce1126', '#fcd116', '#009460']], ga: ['Gabón', 4, 'h', ['#009e60', '#fcd116', '#3a75c4']], bd: ['Bangladés', 4, 'o', ['#006a4e', '#f42a41']]
  };
  const PALABRAS = [ // [español, inglés, nivel, dibujo]
    ['perro', 'dog', 1, '🐶'], ['gato', 'cat', 1, '🐱'], ['pájaro', 'bird', 1, '🐦'], ['pez', 'fish', 1, '🐟'], ['casa', 'house', 1, '🏠'], ['sol', 'sun', 1, '☀️'], ['manzana', 'apple', 1, '🍎'], ['libro', 'book', 1, '📕'], ['rojo', 'red', 1], ['azul', 'blue', 1], ['verde', 'green', 1], ['amarillo', 'yellow', 1], ['agua', 'water', 1, '💧'], ['árbol', 'tree', 1, '🌳'], ['leche', 'milk', 1, '🥛'], ['carro', 'car', 1, '🚗'],
    ['caballo', 'horse', 2, '🐴'], ['ventana', 'window', 2, '🪟'], ['hermano', 'brother', 2], ['hermana', 'sister', 2], ['lluvia', 'rain', 2, '🌧️'], ['nieve', 'snow', 2, '❄️'], ['escuela', 'school', 2, '🏫'], ['silla', 'chair', 2, '🪑'], ['zapato', 'shoe', 2, '👟'], ['pan', 'bread', 2, '🍞'], ['queso', 'cheese', 2, '🧀'], ['cocina', 'kitchen', 2], ['mono', 'monkey', 2, '🐵'], ['estrella', 'star', 2, '⭐'], ['llave', 'key', 2, '🔑'], ['lápiz', 'pencil', 2, '✏️'],
    ['mariposa', 'butterfly', 3, '🦋'], ['puente', 'bridge', 3, '🌉'], ['bosque', 'forest', 3, '🌲'], ['cuchara', 'spoon', 3, '🥄'], ['tijeras', 'scissors', 3, '✂️'], ['paraguas', 'umbrella', 3, '☂️'], ['tortuga', 'turtle', 3, '🐢'], ['abeja', 'bee', 3, '🐝'], ['rodilla', 'knee', 3], ['cielo', 'sky', 3], ['trueno', 'thunder', 3], ['fresa', 'strawberry', 3, '🍓'], ['zanahoria', 'carrot', 3, '🥕'], ['ballena', 'whale', 3, '🐳'],
    ['berenjena', 'eggplant', 4, '🍆'], ['libélula', 'dragonfly', 4], ['escalera de mano', 'ladder', 4, '🪜'], ['hombro', 'shoulder', 4], ['aguja', 'needle', 4], ['terremoto', 'earthquake', 4], ['ardilla', 'squirrel', 4, '🐿️'], ['nutria', 'otter', 4, '🦦'], ['erizo', 'hedgehog', 4, '🦔'], ['faro', 'lighthouse', 4], ['tobillo', 'ankle', 4], ['conocimiento', 'knowledge', 4], ['desarrollo', 'development', 4], ['ola', 'wave', 4, '🌊']
  ];

  // Cada línea se vuelve una pregunta. Su número sale del texto: así se sabe cuáles ya salieron
  const numero = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 2147483647; return h; };
  const BANCO = Object.entries(TEXTO).flatMap(([m, t]) => t.split('\n').map(l => { const [n, p, ok, a, b, c, dato] = l.split('|'), d = p.match(/^\[(.+?)\](.*)$/u); return { m, n: +n, img: d ? d[1] : '', t: d ? d[2] : p, ok, mal: [a, b, c], dato: dato || '', id: numero(m + p + ok) }; }));
  const toma = (l, n, z, menos = []) => { const r = l.filter(x => !menos.includes(x)), s = []; while (s.length < n && r.length) s.push(r.splice(Math.floor(z() * r.length), 1)[0]); return s; };
  for (const [pais, cap, n] of CAPITALES) BANCO.push({ m: 'geo', n, img: '', t: `¿Cuál es la capital de ${pais}?`.replace('de el ', 'del '), ok: cap, arma: z => toma(CAPITALES.filter(q => q[2] === n).map(q => q[1]), 3, z, [cap]), dato: '', id: numero('cap' + pais) });
  for (const [k, [pais, n]] of Object.entries(BANDERAS)) BANCO.push({ m: 'geo', n, img: 'b:' + k, t: '¿De qué país es esta bandera?', ok: pais, arma: z => toma(Object.values(BANDERAS).filter(q => q[1] === n).map(q => q[0]), 3, z, [pais]), dato: '', id: numero('ban' + k) });
  for (const [es, en, n, d] of PALABRAS) { const otras = k => z => toma(PALABRAS.filter(q => q[2] === n).map(q => q[k]), 3, z, [k ? en : es]); BANCO.push({ m: 'ingles', n, img: d || '', t: `¿Cómo se dice «${es}» en inglés?`, ok: en, arma: otras(1), dato: '', id: numero('en' + es) }); if (!d) BANCO.push({ m: 'ingles', n, img: '', t: `¿Qué significa «${en}» en español?`, ok: es, arma: otras(0), dato: '', id: numero('es' + es) }); }

  // Las de matemáticas se inventan en el momento: nunca se acaban
  function cuenta(n, z) {
    const d = (a, b) => a + Math.floor(z() * (b - a + 1)), F = ['🍎', '⭐', '🎈', '🐟', '🍪', '🚗'], q = (t, v, cerca = [1, 2, 3, 10], fin = '', img = '', dato = '') => { const s = new Set([v]); for (let i = 0; s.size < 4 && i < 60; i++) { const k = cerca[Math.floor(z() * cerca.length)], x = v + (z() < .5 ? -k : k); if (x >= 0 || v < 0) s.add(x); } for (let i = 1; s.size < 4; i++) s.add(v + i); const f = x => `${x}${fin}`.replace('-', '−'), l = [...s]; return { t, img, ok: f(v), mal: l.slice(1).map(f), dato }; };
    const T = [
      [() => { const a = d(3, 10), b = d(2, 9); return q(`¿Cuánto es ${a} + ${b}?`, a + b); }, () => { const a = d(8, 18), b = d(2, 7); return q(`¿Cuánto es ${a} − ${b}?`, a - b); }, () => { const k = d(4, 9), f = F[d(0, 5)]; return q('¿Cuántos hay?', k, [1, 2], '', f.repeat(k)); }, () => { const a = d(2, 10); return q(`¿Cuál es el doble de ${a}?`, a * 2, [1, 2, 3]); }, () => { const a = d(1, 6), p = d(1, 3), l = [0, 1, 2, 3].map(i => a + i * p); return q(`¿Qué número sigue? ${l.join(', ')}…`, a + 4 * p, [1, 2, 3]); }, () => { const a = d(5, 12), b = d(1, 4), f = F[d(0, 5)]; return q(`Tienes ${a} ${f} y regalas ${b}. ¿Cuántos te quedan?`, a - b, [1, 2, 3]); }, () => { const l = toma(Array.from({ length: 80 }, (_, i) => i + 11), 4, z), v = Math.max(...l); return { t: '¿Cuál número es el mayor?', img: '', ok: '' + v, mal: l.filter(x => x !== v).map(String), dato: '' }; }],
      [() => { const a = d(3, 9), b = d(3, 9); return q(`¿Cuánto es ${a} × ${b}?`, a * b, [a, b, 1, 2]); }, () => { const a = d(24, 68), b = d(13, 31); return q(`¿Cuánto es ${a} + ${b}?`, a + b, [1, 2, 10]); }, () => { const a = d(45, 95), b = d(12, 38); return q(`¿Cuánto es ${a} − ${b}?`, a - b, [1, 2, 10]); }, () => { const [t, v] = [['un triángulo', 3], ['un cuadrado', 4], ['un pentágono', 5], ['un hexágono', 6], ['un octágono', 8]][d(0, 4)]; return q(`¿Cuántos lados tiene ${t}?`, v, [1, 2, 3]); }, () => { const a = d(2, 6), b = d(3, 9); return q(`Hay ${a} cajas con ${b} colores cada una. ¿Cuántos colores hay?`, a * b, [a, b, 1]); }, () => { const a = d(6, 40) * 2; return q(`¿Cuál es la mitad de ${a}?`, a / 2, [1, 2, 5, 10]); }],
      [() => { const a = d(4, 12), b = d(4, 12); return q(`¿Cuánto es ${a * b} ÷ ${a}?`, b, [1, 2, 3]); }, () => { const a = d(3, 9), b = d(2, 9), c = d(2, 9); return q(`¿Cuánto es ${a} + ${b} × ${c}?`, a + b * c, [a, b, c, 1], '', '', 'Primero se multiplica y después se suma'); }, () => { const p = [10, 25, 50, 20][d(0, 3)], a = d(2, 15) * 20; return q(`¿Cuánto es el ${p} % de ${a}?`, a * p / 100, [5, 10, 2]); }, () => { const a = d(4, 12), b = d(3, 9); return q(`Un rectángulo mide ${a} por ${b} metros. ¿Cuál es su área?`, a * b, [a, b, 2], ' m²'); }, () => { const [f, k, m] = [['la tercera parte', 3, 1], ['la cuarta parte', 4, 1], ['tres cuartos', 4, 3], ['dos tercios', 3, 2]][d(0, 3)], a = d(3, 12) * k; return q(`¿Cuánto ${m > 1 ? 'son' : 'es'} ${f} de ${a}?`, a / k * m, [1, 2, 3, k]); }, () => { const a = d(12, 25), b = d(3, 9); return q(`¿Cuánto es ${a} × ${b}?`, a * b, [a, b, 10]); }],
      [() => { const a = d(11, 19); return q(`¿Cuánto es ${a}²?`, a * a, [a, 10, 2, 20]); }, () => { const a = d(7, 20); return q(`¿Cuál es la raíz cuadrada de ${a * a}?`, a, [1, 2, 3]); }, () => { const x = d(3, 12), a = d(2, 7), b = d(2, 20); return q(`Si ${a}x + ${b} = ${a * x + b}, ¿cuánto vale x?`, x, [1, 2, 3]); }, () => { const P = [23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97], N = [21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93], v = P[d(0, P.length - 1)]; return { t: '¿Cuál de estos números es primo?', img: '', ok: '' + v, mal: toma(N, 3, z).map(String), dato: 'Un primo solo se divide entre 1 y él mismo' }; }, () => { const a = d(3, 12), b = d(13, 25); return q(`¿Cuánto es ${a} − ${b}?`, a - b, [1, 2, 10]); }, () => { const p = [15, 30, 35, 45, 60, 75][d(0, 5)], a = d(2, 9) * 40; return q(`¿Cuánto es el ${p} % de ${a}?`, a * p / 100, [6, 10, 20, 4]); }, () => { const n = d(5, 10); return q(`¿Cuánto es 2 a la ${n}?`, 2 ** n, [2, 4, 8, 16], '', '', 'Es 2 multiplicado por sí mismo muchas veces'); }]
    ][n - 1]; return { m: 'mate', n, id: 0, ...T[d(0, T.length - 1)]() };
  }
  // Una pregunta lista: con sus cuatro respuestas revueltas. vistas: las que ya salieron (se repiten solo si no queda otra)
  function saca(m, n, z = Math.random, vistas = new Set()) {
    const l = BANCO.filter(q => q.m === m && q.n === n), libres = l.filter(q => !vistas.has(q.id)); if (m !== 'mate' && !l.length) return null; const de = libres.length ? libres : l, q = m === 'mate' ? cuenta(n, z) : de[Math.floor(z() * de.length)], o = toma([q.ok, ...(q.arma ? q.arma(z) : q.mal)], 4, z);
    if (q.id) vistas.add(q.id); return { m, n, id: q.id, t: q.t, img: q.img, dato: q.dato, o, ok: o.indexOf(q.ok) };
  }
  return { MATERIAS, BANCO, BANDERAS, CAPITALES, PALABRAS, materia: id => MATERIAS.find(q => q[0] === id), saca };
})();
if (typeof module !== 'undefined') module.exports = Preguntas;
