'use strict';
// 🎉 Más juegos de fiesta: mímica, palabra prohibida, ¿quién soy?, ¿quién de nosotros? y verdades y retos. Se juegan hablando, en la misma sala.
// Aquí están las palabras y las reglas (mesa.js explica crear, paso, tocar, ver y sale). Cómo se ven está en fiestamasvista.js. Todo amable: nada que dé pena o moleste a alguien.
const FiestaMas = (() => {
  const nodo = typeof module !== 'undefined', M = nodo ? require('./mesa.js') : Mesa, F = nodo ? require('./fiesta.js') : Fiesta, { dado, mezcla, hasta, da, espera, acaba, avisa } = M.ayuda;
  const MIMICA = ['Lavarse los dientes', 'Volar una cometa', 'Montar en bicicleta', 'Pescar', 'Bailar', 'Tocar guitarra', 'Tocar piano', 'Nadar', 'Dormir', 'Cepillar un gato', 'Pasear un perro', 'Abrir un regalo', 'Comer espagueti', 'Comer helado', 'Hacer una torta', 'Barrer', 'Lavar platos', 'Planchar', 'Tender la cama', 'Manejar un bus', 'Jugar fútbol', 'Jugar tenis', 'Lanzar una bola de nieve', 'Hacer un muñeco de nieve', 'Tomarse una selfi', 'Leer un libro', 'Escribir una carta', 'Hablar por teléfono', 'Subir una escalera', 'Remar en un bote', 'Montar a caballo', 'Saltar lazo', 'Inflar un globo', 'Soplar las velas', 'Tener frío', 'Tener calor', 'Caminar en la Luna', 'Buscar las llaves', 'Pelar un banano', 'Hacer palomitas', 'Pintar una pared', 'Regar las plantas', 'Ponerse los zapatos', 'Peinarse', 'Cargar algo pesado', 'Caminar contra el viento', 'Estar en un trancón', 'Picarle un mosquito', 'Estornudar', 'Robot', 'Mono', 'Canguro', 'Pingüino', 'Elefante', 'Gallina', 'Serpiente', 'Pirata', 'Papá Noel', 'Reno', 'Superhéroe', 'Zombi con sueño', 'Mago', 'Director de orquesta', 'Astronauta', 'Bebé', 'Estatua', 'Montaña rusa', 'Ascensor', 'Lavadora', 'Reloj'];
  // [palabra, lo que no se puede decir]
  const PROHIBIDA = [['Navidad', 'Regalo', 'Diciembre', 'Árbol'], ['Playa', 'Arena', 'Mar', 'Sol'], ['Pizza', 'Queso', 'Redonda', 'Italia'], ['Perro', 'Guau', 'Mascota', 'Animal'], ['Colegio', 'Profesor', 'Estudiar', 'Niños'], ['Helado', 'Frío', 'Cono', 'Dulce'], ['Avión', 'Volar', 'Cielo', 'Viajar'], ['Fútbol', 'Balón', 'Gol', 'Cancha'], ['Cama', 'Dormir', 'Cobija', 'Cuarto'], ['Zapato', 'Pie', 'Media', 'Caminar'], ['Nevera', 'Frío', 'Cocina', 'Comida'], ['Cumpleaños', 'Torta', 'Velas', 'Años'], ['Lluvia', 'Agua', 'Paraguas', 'Nube'], ['Elefante', 'Trompa', 'Grande', 'Gris'], ['Luna', 'Noche', 'Cielo', 'Redonda'], ['Bicicleta', 'Pedal', 'Ruedas', 'Casco'], ['Abuela', 'Mamá', 'Familia', 'Nietos'], ['Celular', 'Llamar', 'Pantalla', 'Aplicación'], ['Chocolate', 'Dulce', 'Café', 'Comer'], ['Doctor', 'Hospital', 'Enfermo', 'Curar'], ['Libro', 'Leer', 'Páginas', 'Cuento'], ['Música', 'Canción', 'Oír', 'Bailar'], ['Gato', 'Miau', 'Bigotes', 'Ratón'], ['Piscina', 'Nadar', 'Agua', 'Clavado'], ['Bombero', 'Fuego', 'Manguera', 'Rojo'], ['Sueño', 'Dormir', 'Noche', 'Soñar'], ['Huevo', 'Gallina', 'Desayuno', 'Cáscara'], ['Tren', 'Vagón', 'Riel', 'Estación'], ['Reloj', 'Hora', 'Tiempo', 'Minutos'], ['Vaca', 'Leche', 'Muu', 'Finca'], ['Cine', 'Película', 'Pantalla', 'Palomitas'], ['Sopa', 'Caliente', 'Cuchara', 'Plato'], ['Espejo', 'Verse', 'Reflejo', 'Baño'], ['Jabón', 'Lavar', 'Manos', 'Espuma'], ['Pirata', 'Barco', 'Tesoro', 'Parche'], ['Globo', 'Inflar', 'Fiesta', 'Aire'], ['Dinosaurio', 'Extinto', 'Grande', 'Huesos'], ['Taxi', 'Carro', 'Pagar', 'Conductor'], ['Foto', 'Cámara', 'Sonreír', 'Selfi'], ['Arepa', 'Maíz', 'Queso', 'Desayuno'], ['Circo', 'Payaso', 'Carpa', 'Mago'], ['Robot', 'Máquina', 'Metal', 'Humano'], ['Escalera', 'Subir', 'Bajar', 'Escalón'], ['Vacaciones', 'Descansar', 'Viajar', 'Colegio'], ['Fantasma', 'Susto', 'Sábana', 'Blanco'], ['Nieve', 'Frío', 'Blanca', 'Muñeco'], ['Limón', 'Ácido', 'Verde', 'Jugo'], ['Banano', 'Amarillo', 'Mono', 'Fruta']];
  const VERDADES = ['¿Cuál es el mejor regalo que has recibido?', '¿Qué comida no te gusta para nada?', '¿Qué te da mucha risa?', '¿Cuál fue tu mejor día de este año?', '¿Qué superpoder te gustaría tener?', '¿A qué le tenías miedo cuando eras más pequeño?', '¿Qué canción te sabes completa?', '¿Qué te gusta más de tu familia?', '¿Cuál es tu dulce favorito?', '¿Qué harías si fueras presidente por un día?', '¿Qué animal te gustaría ser?', '¿Qué fue lo más chistoso que te pasó en el colegio o el trabajo?', '¿A dónde te gustaría viajar?', '¿Qué quieres aprender el próximo año?', '¿A quién de esta sala le darías las gracias y por qué?', '¿Qué es lo primero que haces al despertar?', '¿Cuál es tu película favorita?', '¿Qué haces cuando nadie te ve?', '¿Qué cosa siempre se te pierde?', '¿Qué comerías todos los días?', '¿Cuál es tu recuerdo más bonito de Navidad?', '¿Qué apodo te gustaría tener?', '¿Qué te da pereza hacer?', '¿Qué trabajo te gustaría tener por un día?', '¿Qué cosa haces mejor que nadie?', '¿Con qué personaje te gustaría cenar?', '¿Qué invento le hace falta al mundo?', '¿Cuál ha sido tu mejor travesura?', '¿Qué te hace sentir valiente?', '¿Qué deseo pides para esta familia?'];
  const RETOS = ['Canta un pedacito de un villancico', 'Baila 15 segundos sin música', 'Habla como robot hasta tu próximo turno', 'Imita a alguien de la familia con cariño', 'Haz reír a alguien sin tocarlo', 'Camina como pingüino por la sala', 'Di un trabalenguas dos veces', 'Dale un abrazo a quien tú quieras', 'Di algo bonito de cada persona', 'Haz tu mejor cara chistosa', 'Cuenta un chiste', 'Quédate como estatua hasta contar 20', 'Imita tres animales seguidos', 'Habla cantando durante un minuto', 'Haz como si fueras un presentador de noticias', 'Aplaude con los codos', 'Cuenta de 20 a 1 sin equivocarte', 'Inventa un poema de dos líneas', 'Desfila como modelo', 'Haz el sonido de una motosierra, un gallo y un tren', 'Para en un solo pie mientras todos cuentan 15', 'Di los días de la semana al revés', 'Actúa como si estuvieras en cámara lenta', 'Haz una declaración de amor a una cuchara', 'Sirve de mesero: pregúntale a alguien qué quiere tomar', 'Ríete como Papá Noel', 'Escribe tu nombre en el aire con la nariz', 'Haz un comercial de un zapato', 'Tómense una foto todos juntos', 'Enseña un paso de baile y que todos lo repitan'];
  // ¿Quién de nosotros…? Solo cosas simpáticas
  const QUIEN = ['se ríe más duro?', 'come más dulce?', 'se levanta más tarde?', 'baila mejor?', 'canta en la ducha?', 'pierde siempre las llaves?', 'sería el mejor astronauta?', 'se haría amigo de un extraterrestre?', 'llora con las películas?', 'da los mejores abrazos?', 'cuenta los mejores chistes?', 'se comería la última empanada?', 'se quedaría dormido en el cine?', 'ganaría una carrera de costales?', 'adoptaría diez perros?', 'sería famoso en internet?', 'cocina más rico?', 'es más paciente?', 'se pierde aunque tenga mapa?', 'habla hasta dormido?', 'sería el mejor detective?', 'abriría un regalo antes de tiempo?', 'viviría feliz en la playa?', 'sería capaz de cruzar la selva?', 'toma más fotos?', 'es más ordenado?', 'se disfrazaría en cualquier momento?', 'inventaría una máquina loca?', 'gana casi siempre en los juegos?', 'ayuda más en la casa?', 'le tiene miedo a una cucaracha?', 'sería el mejor profesor?', 'se subiría primero a la montaña rusa?', 'guarda más cosas viejas?', 'sería un buen superhéroe?', 'se come lo que dejan los demás?', 'llega siempre temprano?', 'haría reír a una estatua?', 'sabe más canciones?', 'podría vivir sin celular?'];
  const PERSONAJES = F.TEMAS.filter(q => ['Animales', 'Comida', 'Oficios', 'Personajes'].includes(q.nombre)).flatMap(q => q.l.map(p => [p[0], `${q.ico} ${q.nombre}`]));

  // Saca una carta que no haya salido
  const nueva = (g, total) => { let l = hasta(total).filter(i => !g.us.includes(i)); if (!l.length) { g.us = []; l = hasta(total); } const i = l[dado(g, l.length)]; g.us.push(i); return i; };
  const fila = (g, max) => { const o = mezcla(g, g.jug); g.cola = []; for (let i = 0; i < (g.jug.length <= max ? 2 : 1); i++) g.cola.push(...o); g.n = g.cola.length; g.r = 0; };

  // ---------- Una persona actúa o explica y los demás adivinan ----------
  // Etapas: listo (¿quién sigue?) → actua (con reloj; salen palabras hasta que se acabe) → muestra → siguiente persona
  const SEG = 75, adivinen = (cartas, alReves) => {
    const A = {
      crear(g, t) { g.us = []; fila(g, 4); A.turno(g, t); },
      turno(g, t) { if (g.r >= g.n || !g.cola.length) return acaba(g, t); g.r++; g.va = g.cola.shift(); g.pasa = 0; g.hechas = []; g.f = 'listo'; espera(g, t, 40000); },
      arranca(g, t) { g.c = nueva(g, cartas.length); g.f = 'actua'; espera(g, t, SEG * 1000); },
      paso(g, t) { if (t < g.hasta) return false; if (g.f === 'listo') A.arranca(g, t); else if (g.f === 'actua') { g.f = 'muestra'; espera(g, t, 7000); } else A.turno(g, t); return true; },
      tocar(g, id, k, v, t) {
        if (g.f === 'listo') { if (id !== g.va || k) return false; A.arranca(g, t); return true; } if (g.f !== 'actua') return false; const manda = alReves ? id !== g.va : id === g.va; if (!manda) return false;
        if (k === 0) { if (alReves) { if (v !== g.c) return false; da(g, g.va, 2); } else { if (v === g.va || !g.jug.includes(v)) return false; da(g, v, 2); da(g, g.va, 1); } g.hechas.push([g.c, alReves ? g.va : v]); avisa(g, 'acierto', alReves ? g.va : v); g.c = nueva(g, cartas.length); return true; }
        if (k === 1 && v === g.c && g.pasa < 3) { g.pasa++; g.c = nueva(g, cartas.length); avisa(g, 'otrapal', g.va); return true; } return false; // v es la carta que se veía: así dos toques a la vez no se saltan dos
      },
      sale(g, id, t) { g.cola = g.cola.filter(i => i !== id); g.n = g.r + g.cola.length; if (g.va === id) A.turno(g, t); },
      ver: (g, id) => ({ va: g.va, tu: g.f === 'fin' ? 0 : g.va, r: g.r, n: g.n, al: alReves ? 1 : 0, pasa: 3 - g.pasa, hechas: g.hechas.length, ...(g.f === 'actua' && (id === g.va) !== !!alReves ? { c: g.c, car: cartas[g.c] } : {}), ...(g.f === 'muestra' ? { lista: g.hechas.map(([c, i]) => [cartas[c][0], i]) } : {}) })
    }; return A;
  };

  // ---------- ¿Quién de nosotros? ----------
  const RONDAS = 10, quien = {
    crear(g, t) { g.us = []; g.r = 0; g.v = {}; if (g.jug.length < 3) return acaba(g, t); quien.ronda(g, t); },
    ronda(g, t) { if (g.r >= RONDAS) return acaba(g, t); g.r++; g.v = {}; g.q = nueva(g, QUIEN.length); g.f = 'piensa'; espera(g, t, 30000); },
    paso(g, t) {
      if (g.f === 'piensa' && (t >= g.hasta || g.jug.every(i => g.v[i]))) { const n = {}; for (const v of Object.values(g.v)) n[v] = (n[v] || 0) + 1; const m = Math.max(0, ...Object.values(n)); g.mas = m ? Object.keys(n).map(Number).filter(i => n[i] === m) : []; for (const i of g.jug) if (g.mas.includes(g.v[i])) da(g, i, 1); g.votos = Object.entries(g.v).map(([a, b]) => [+a, b]); g.f = 'muestra'; espera(g, t, 8000); return true; }
      if (t < g.hasta) return false; quien.ronda(g, t); return true;
    },
    tocar(g, id, k, v) { if (g.f !== 'piensa' || k || !g.jug.includes(v) || g.v[id] === v) return false; g.v[id] = v; return true; },
    sale(g, id, t) { if (g.jug.length < 3) { avisa(g, 'pocos'); return acaba(g, t); } for (const i in g.v) if (g.v[i] === id) delete g.v[i]; if (g.votos) g.votos = g.votos.filter(q => !q.includes(id)); if (g.mas) g.mas = g.mas.filter(i => i !== id); },
    ver: (g, id) => ({ q: g.q === undefined ? '' : QUIEN[g.q], r: g.r, n: RONDAS, mio: g.v[id] || 0, ya: Object.keys(g.v).map(Number), ...(g.f === 'muestra' ? { mas: g.mas, votos: g.votos } : {}) })
  };

  // ---------- Verdades y retos ----------
  const retos = {
    crear(g, t) { g.us = []; g.us2 = []; fila(g, 6); retos.turno(g, t); },
    turno(g, t) { if (!g.cola.length) return acaba(g, t); g.r++; g.va = g.cola.shift(); g.ap = []; g.c = -1; g.cambia = 1; g.f = 'escoge'; espera(g, t, 30000); },
    saca(g) { const u = g.us; if (g.k) { g.us = g.us2; g.c = nueva(g, RETOS.length); g.us2 = g.us; g.us = u; } else g.c = nueva(g, VERDADES.length); },
    cierra(g, t) { da(g, g.va, 1 + Math.min(3, g.ap.length)); g.f = 'muestra'; espera(g, t, 4500); return true; },
    paso(g, t) { if (t < g.hasta) return false; if (g.f === 'escoge') { g.k = dado(g, 2); retos.saca(g); g.f = 'hace'; espera(g, t, 120000); } else if (g.f === 'hace') retos.cierra(g, t); else retos.turno(g, t); return true; },
    tocar(g, id, k, v, t) {
      if (g.f === 'escoge') { if (id !== g.va || (k !== 0 && k !== 1)) return false; g.k = k; retos.saca(g); g.f = 'hace'; espera(g, t, 120000); return true; }
      if (g.f !== 'hace') return false; if (id !== g.va) { if (k !== 2 || g.ap.includes(id)) return false; g.ap.push(id); avisa(g, 'aplauso', id); return true; }
      if (k === 4 && g.cambia) { g.cambia = 0; retos.saca(g); return true; } return k === 3 && retos.cierra(g, t);
    },
    sale(g, id, t) { g.cola = g.cola.filter(i => i !== id); g.ap = g.ap.filter(i => i !== id); g.n = g.r + g.cola.length; if (g.va === id) retos.turno(g, t); },
    ver: g => ({ va: g.va, tu: g.f === 'fin' ? 0 : g.va, r: g.r, n: g.n, k: g.k || 0, carta: g.c < 0 ? '' : (g.k ? RETOS : VERDADES)[g.c], ap: g.ap, cambia: g.cambia })
  };

  M.agregar([
    { id: 't_mimica', fiesta: true, max: 12, dura: 3600, ico: '🎭', nombre: 'Mímica', texto: 'Actúa la palabra sin hablar. ¡Los demás la adivinan!' },
    { id: 't_prohibida', fiesta: true, max: 12, dura: 3600, ico: '🤐', nombre: 'Palabra prohibida', texto: 'Explica la palabra sin decir las tres que están prohibidas' },
    { id: 't_quiensoy', fiesta: true, max: 12, dura: 3600, ico: '🤔', nombre: '¿Quién soy?', texto: 'Todos saben quién eres, menos tú. Pregunta y te dicen sí o no' },
    { id: 't_quienes', fiesta: true, min: 3, max: 12, dura: 3600, ico: '👉', nombre: '¿Quién de nosotros?', texto: '¿Quién se ríe más duro? Voten todos a la vez. De 3 a 12' },
    { id: 't_verdad', fiesta: true, max: 12, dura: 3600, ico: '🎤', nombre: 'Verdades y retos', texto: 'Escoge una pregunta amable o un reto chistoso. ¡Gana aplausos!' }
  ], { t_mimica: adivinen(MIMICA.map(q => [q])), t_prohibida: adivinen(PROHIBIDA), t_quiensoy: adivinen(PERSONAJES, true), t_quienes: quien, t_verdad: retos });
  return { MIMICA, PROHIBIDA, VERDADES, RETOS, QUIEN, PERSONAJES };
})();
if (typeof module !== 'undefined') module.exports = FiestaMas;
