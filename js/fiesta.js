'use strict';
// 🎉 Juegos de fiesta: grandes y niños juntos en la misma sala de la casa, cada uno con su teléfono. Se habla en voz alta; el juego lleva los secretos, los turnos y los votos.
// Son juegos de mesa (mesa.js explica crear, paso, tocar, ver y sale). Cómo se ven está en fiestavista.js.
const Fiesta = (() => {
  const M = typeof module !== 'undefined' ? require('./mesa.js') : Mesa, { dado, mezcla, da, espera, acaba, avisa } = M.ayuda;

  // ---------- Palabras del impostor: [palabra, pista para el impostor] ----------
  // La pista ayuda un poquito, pero no debe decir la palabra. Nada feo ni de miedo
  const TEMAS = [
    { ico: '🎄', nombre: 'Navidad', l: [['Árbol de Navidad', 'Se adorna'], ['Papá Noel', 'Es un personaje'], ['Pesebre', 'Se arma en familia'], ['Villancico', 'Se canta'], ['Natilla', 'Se come'], ['Buñuelo', 'Es redondo'], ['Regalo', 'Es una sorpresa'], ['Reno', 'Es un animal'], ['Trineo', 'Se desliza'], ['Muñeco de nieve', 'Tiene frío'], ['Estrella', 'Brilla'], ['Luces de colores', 'Se encienden'], ['Cena de Nochebuena', 'Hay mucha comida'], ['Carta al Niño Dios', 'Se escribe'], ['Vela', 'Da luz'], ['Galleta de jengibre', 'Es dulce'], ['Reyes Magos', 'Son tres'], ['Campana', 'Suena'], ['Corona de la puerta', 'Es redonda'], ['Novena', 'Dura varios días'], ['Bota navideña', 'Se cuelga'], ['Chimenea', 'Da calor']] },
    { ico: '🐾', nombre: 'Animales', l: [['Perro', 'Vive en casas'], ['Gato', 'Es suave'], ['Elefante', 'Es enorme'], ['Jirafa', 'Es alta'], ['Pingüino', 'Camina gracioso'], ['Delfín', 'Vive en el agua'], ['Mariposa', 'Tiene colores'], ['Tortuga', 'No tiene afán'], ['León', 'Es fuerte'], ['Loro', 'Tiene plumas'], ['Canguro', 'Salta'], ['Abeja', 'Trabaja mucho'], ['Pulpo', 'Tiene muchos brazos'], ['Vaca', 'Vive en el campo'], ['Conejo', 'Tiene orejas largas'], ['Murciélago', 'Sale de noche'], ['Cocodrilo', 'Tiene dientes'], ['Oso panda', 'Come plantas'], ['Hormiga', 'Es chiquita'], ['Caballo', 'Corre rápido'], ['Búho', 'Tiene ojos grandes'], ['Ballena', 'Nada']] },
    { ico: '🍕', nombre: 'Comida', l: [['Pizza', 'Se comparte'], ['Helado', 'Está frío'], ['Arepa', 'Se come al desayuno'], ['Hamburguesa', 'Se come con las manos'], ['Empanada', 'Tiene relleno'], ['Sopa', 'Está caliente'], ['Chocolate', 'Es dulce'], ['Sandía', 'Es una fruta'], ['Huevo frito', 'Se hace en sartén'], ['Papas fritas', 'Son crujientes'], ['Espagueti', 'Es largo'], ['Palomitas de maíz', 'Se comen viendo algo'], ['Tamal', 'Viene envuelto'], ['Queso', 'Sale de la leche'], ['Aguacate', 'Es verde'], ['Torta de cumpleaños', 'Es para celebrar'], ['Limonada', 'Se toma'], ['Pan', 'Sale del horno'], ['Perro caliente', 'Lleva salsa'], ['Arroz', 'Son muchos'], ['Banano', 'Tiene cáscara'], ['Café', 'Huele rico']] },
    { ico: '🏖️', nombre: 'Lugares', l: [['Playa', 'Hay arena'], ['Colegio', 'Van muchos niños'], ['Cine', 'Está oscuro'], ['Aeropuerto', 'La gente lleva maletas'], ['Hospital', 'Hay que hacer silencio'], ['Piscina', 'Uno se moja'], ['Biblioteca', 'Hay estantes'], ['Estadio', 'Hay mucha gente'], ['Supermercado', 'Se lleva un carrito'], ['Zoológico', 'Se camina mucho'], ['Parque de diversiones', 'Se hace fila'], ['Montaña', 'Es alta'], ['Peluquería', 'Hay espejos'], ['Restaurante', 'Se pide'], ['Circo', 'Hay aplausos'], ['Museo', 'No se toca'], ['Finca', 'Queda lejos de la ciudad'], ['Panadería', 'Huele rico'], ['Ascensor', 'Es pequeño'], ['Gimnasio', 'La gente se cansa'], ['Selva', 'Hay ruidos'], ['La Luna', 'Está lejos']] },
    { ico: '🔑', nombre: 'Cosas', l: [['Paraguas', 'Se abre'], ['Televisor', 'Se prende'], ['Almohada', 'Es blanda'], ['Cepillo de dientes', 'Se usa todos los días'], ['Bicicleta', 'Tiene ruedas'], ['Espejo', 'Es liso'], ['Reloj', 'Tiene números'], ['Escoba', 'Es larga'], ['Globo', 'Se infla'], ['Tijeras', 'Cortan'], ['Guitarra', 'Suena'], ['Nevera', 'Está en la cocina'], ['Gafas de sol', 'Van en la cara'], ['Balón', 'Rebota'], ['Mochila', 'Se carga'], ['Celular', 'Tiene pantalla'], ['Llave', 'Es de metal'], ['Cámara', 'Guarda recuerdos'], ['Escalera', 'Sirve para subir'], ['Zapato', 'Viene en par'], ['Jabón', 'Resbala'], ['Avión de papel', 'Se dobla']] },
    { ico: '👩‍🚀', nombre: 'Oficios', l: [['Bombero', 'Es valiente'], ['Médico', 'Ayuda a la gente'], ['Profesor', 'Explica'], ['Cocinero', 'Usa gorro'], ['Astronauta', 'Viaja'], ['Payaso', 'Hace reír'], ['Futbolista', 'Entrena'], ['Cantante', 'Usa micrófono'], ['Piloto', 'Lleva uniforme'], ['Veterinario', 'Cuida'], ['Pintor', 'Se ensucia'], ['Dentista', 'Usa guantes'], ['Carpintero', 'Usa herramientas'], ['Mago', 'Tiene secretos'], ['Peluquero', 'Usa tijeras'], ['Granjero', 'Madruga'], ['Detective', 'Hace preguntas'], ['Fotógrafo', 'Mira con cuidado'], ['Taxista', 'Conoce la ciudad'], ['Pescador', 'Tiene paciencia'], ['Bailarina', 'Tiene equilibrio'], ['Mesero', 'Lleva cosas']] },
    { ico: '⭐', nombre: 'Personajes', l: [['Cenicienta', 'Perdió algo'], ['Pinocho', 'Es de cuento'], ['Superman', 'Tiene poderes'], ['Dinosaurio', 'Ya no existe'], ['Pirata', 'Busca algo'], ['Sirena', 'Nada'], ['Dragón', 'Es de fantasía'], ['Robot', 'Es de metal'], ['Princesa', 'Vive en un castillo'], ['Extraterrestre', 'Viene de lejos'], ['Caperucita Roja', 'Lleva una canasta'], ['Los tres cerditos', 'Son hermanos'], ['Ratón Pérez', 'Llega de noche'], ['Peter Pan', 'Vuela'], ['Mickey Mouse', 'Es famoso'], ['Batman', 'Usa capa'], ['Spider-Man', 'Usa traje'], ['Blancanieves', 'Tiene amigos'], ['Unicornio', 'Es mágico'], ['Hada madrina', 'Concede deseos'], ['Lobo feroz', 'Sopla'], ['El Chavo', 'Vive en una vecindad']] },
    { ico: '🧠', nombre: 'Difíciles', l: [['Vacaciones', 'Todos las esperan'], ['Internet', 'No se puede tocar'], ['Boda', 'Hay fiesta'], ['Sueño', 'Pasa de noche'], ['Trancón', 'Da rabia'], ['Selfi', 'Hay que sonreír'], ['Secreto', 'Se guarda'], ['Lunes', 'Vuelve siempre'], ['Vergüenza', 'Se siente'], ['Mudanza', 'Hay muchas cajas'], ['Eclipse', 'Pasa pocas veces'], ['Rumor', 'Se riega'], ['Sombra', 'Te sigue'], ['Karaoke', 'Algunos sufren'], ['Siesta', 'Es corta'], ['Contraseña', 'Se olvida'], ['Eco', 'Se repite'], ['Mala suerte', 'Nadie la quiere'], ['Cosquillas', 'Dan risa'], ['Ahorro', 'Crece poco a poco'], ['Chisme', 'Se cuenta bajito'], ['Suegra', 'Es de la familia']] }
  ];
  const MIN = 3, VUELTAS = 2, maxImp = n => Math.max(1, Math.min(4, Math.floor((n - 1) / 2))), mitad = g => Math.floor(g.jug.length / 2) + 1;

  // ---------- El impostor ----------
  // Etapas: opciones → mira (cada uno su palabra) → dice (por turnos) → habla → vota → revela → (vota otra vez | adivina) → muestra → siguiente ronda
  const I = {
    ronda(g, t) {
      g.r++; const T = g.op.tema < 0 ? dado(g, TEMAS.length) : g.op.tema; let l = TEMAS[T].l.map((_, i) => T * 100 + i).filter(i => !g.us.includes(i)); if (!l.length) { g.us = []; l = TEMAS[T].l.map((_, i) => T * 100 + i); }
      g.pal = l[dado(g, l.length)]; g.us.push(g.pal); g.imp = mezcla(g, g.jug).slice(0, Math.min(g.op.n, maxImp(g.jug.length))); g.eran = [...g.imp]; g.hal = []; g.votos = []; g.saca = 0; g.adi = 0; g.res = ''; g.ok = []; g.des = false; g.gan = {};
      const o = mezcla(g, g.jug); if (g.imp.includes(o[0]) && dado(g, 3)) o.push(o.shift()); g.cola = []; for (let i = 0; i < VUELTAS; i++) g.cola.push(...o); // casi nunca empieza el impostor: sería muy difícil para él
      g.f = 'mira'; espera(g, t, 40000);
    },
    dice(g, t) { g.ok = []; if (!g.cola.length) return I.habla(g, t, 90000); g.f = 'dice'; espera(g, t, 45000); },
    habla(g, t, ms) { g.f = 'habla'; g.ok = []; espera(g, t, ms); },
    vota(g, t, cand = g.jug) { g.f = 'vota'; g.ok = []; g.v = {}; g.cand = [...cand]; espera(g, t, 45000); },
    cuenta(g, t) {
      const n = {}; for (const [i, v] of Object.entries(g.v)) { n[v] = (n[v] || 0) + 1; if (g.eran.includes(v) && !g.eran.includes(+i)) g.gan[i] = 1; } g.votos = Object.entries(g.v).map(([i, v]) => [+i, v]); const m = Math.max(0, ...Object.values(n)), l = Object.keys(n).map(Number).filter(i => n[i] === m);
      if (l.length === 1) { g.saca = l[0]; g.des = false; if (g.imp.includes(l[0])) { g.imp = g.imp.filter(i => i !== l[0]); g.hal.push(l[0]); } g.f = 'revela'; return espera(g, t, 7000); }
      if (!g.des && l.length > 1) { g.des = true; return I.vota(g, t, l); } g.saca = 0; I.cierra(g, t, 'escapa');
    },
    sigue(g, t) { if (!g.eran.includes(g.saca)) return I.cierra(g, t, 'error'); if (g.imp.length) return I.habla(g, t, 45000); g.adi = g.saca; const T = Math.floor(g.pal / 100), l = TEMAS[T].l.map((_, i) => T * 100 + i).filter(i => i !== g.pal); g.ops = mezcla(g, [g.pal, ...mezcla(g, l).slice(0, 5)]); g.f = 'adivina'; espera(g, t, 40000); },
    // Puntos: descubrirlos a todos da 2 a cada uno (y 1 más por haber votado bien); escapar da 4 al impostor; adivinar la palabra, 2
    cierra(g, t, res) { g.res = res; for (const i of g.jug) if (!g.eran.includes(i)) { if (g.gan[i]) da(g, i, 1); if (['pillado', 'adivino'].includes(res)) da(g, i, 2); } else if (['escapa', 'error'].includes(res)) { if (!g.hal.includes(i)) da(g, i, 4); } else if (res === 'adivino' && i === g.adi) da(g, i, 2); g.ok = []; g.f = 'muestra'; espera(g, t, 25000); },
    otra(g, t) { if (g.r >= g.op.rondas) acaba(g, t); else I.ronda(g, t); },
    listo(g, id) { if (g.ok.includes(id)) return false; g.ok.push(id); return true; }
  };
  const impostor = {
    crear(g, t) { g.op = { n: 1, pista: 1, tema: -1, rondas: 3 }; g.us = []; g.r = 0; g.ok = []; g.eran = []; g.imp = []; g.hal = []; g.cola = []; g.votos = []; g.f = 'opciones'; espera(g, t, 120000); if (g.jug.length < MIN) acaba(g, t); },
    paso(g, t) {
      if (t < g.hasta) return false;
      ({ opciones: I.ronda, mira: I.dice, dice: () => { g.cola.shift(); I.dice(g, t); }, habla: I.vota, vota: I.cuenta, revela: I.sigue, adivina: () => I.cierra(g, t, 'pillado'), muestra: I.otra })[g.f](g, t); return true;
    },
    tocar(g, id, k, v, t) {
      if (g.f === 'opciones') {
        if (id !== g.anf) return false; const o = g.op; if (k === 0 && v >= 1 && v <= maxImp(g.jug.length)) o.n = v; else if (k === 1 && (v === 0 || v === 1)) o.pista = v; else if (k === 2 && v >= -1 && v < TEMAS.length) o.tema = v; else if (k === 4 && [1, 3, 5].includes(v)) o.rondas = v; else if (k === 3) I.ronda(g, t); else return false; return true;
      }
      if (g.f === 'mira') { if (!I.listo(g, id)) return false; if (g.ok.length >= g.jug.length) I.dice(g, t); return true; }
      if (g.f === 'dice') { if (id !== g.cola[0]) return false; g.cola.shift(); I.dice(g, t); return true; }
      if (g.f === 'habla') { if (!I.listo(g, id)) return false; if (g.ok.length >= mitad(g)) I.vota(g, t); return true; }
      if (g.f === 'vota') { if (k || v === id || !g.cand.includes(v) || g.v[id] === v) return false; g.v[id] = v; if (g.jug.every(i => g.v[i])) I.cuenta(g, t); return true; }
      if (g.f === 'adivina') { if (id !== g.adi || !g.ops.includes(v)) return false; g.dijo = v; I.cierra(g, t, v === g.pal ? 'adivino' : 'pillado'); return true; }
      if (g.f === 'muestra') { if (!I.listo(g, id)) return false; if (g.ok.length >= mitad(g)) I.otra(g, t); return true; }
      return false;
    },
    sale(g, id, t) {
      if (g.anf === id) g.anf = g.jug[0]; g.op.n = Math.min(g.op.n, maxImp(g.jug.length)); if (g.jug.length < MIN) { avisa(g, 'pocos'); return acaba(g, t); } if (g.f === 'opciones' || g.f === 'muestra') return;
      g.ok = g.ok.filter(i => i !== id); const iba = g.cola[0] === id; g.cola = g.cola.filter(i => i !== id);
      if (g.eran.includes(id)) { avisa(g, 'imposale'); g.r--; return I.ronda(g, t); } // se fue un impostor: se reparte otra palabra
      if (g.f === 'dice' && (iba || !g.cola.length)) return I.dice(g, t); if (g.f === 'vota') { g.cand = g.cand.filter(i => i !== id); for (const i in g.v) if (g.v[i] === id) delete g.v[i]; if (g.cand.length < 2) return I.vota(g, t); }
    },
    ver(g, id) {
      const jugando = g.r > 0 && g.f !== 'opciones', fin = g.f === 'muestra' || g.f === 'fin', soy = g.eran.includes(id), p = jugando ? TEMAS[Math.floor(g.pal / 100)].l[g.pal % 100] : null, sabe = i => TEMAS[Math.floor(i / 100)].l[i % 100][0];
      return {
        anf: g.anf, op: g.op, max: maxImp(g.jug.length), r: g.r, n: g.op.rondas, marca: 1, ya: g.f === 'vota' ? Object.keys(g.v).map(Number) : g.ok, falta: mitad(g), ni: g.eran.length, hal: g.hal,
        ...(jugando ? { soy: soy ? 1 : 0, pal: soy && !fin ? '' : p[0], pista: soy && g.op.pista ? p[1] : '' } : {}), tu: g.f === 'dice' ? g.cola[0] : g.f === 'adivina' ? g.adi : 0, vuelta: VUELTAS - Math.ceil(g.cola.length / Math.max(1, g.jug.length)) + 1, vueltas: VUELTAS,
        ...(g.f === 'vota' ? { cand: g.cand, mio: g.v[id] || 0, des: g.des ? 1 : 0 } : {}), ...(g.f === 'revela' ? { saca: g.saca, era: g.eran.includes(g.saca) ? 1 : 0, votos: g.votos } : {}), ...(g.f === 'adivina' ? { ops: g.ops.map(i => [i, sabe(i)]) } : {}), ...(fin && jugando ? { res: g.res, eran: g.eran, votos: g.votos } : {})
      };
    }
  };

  M.agregar([
    { id: 't_impostor', fiesta: true, min: MIN, max: 12, dura: 3600, ico: '🕵️', nombre: 'El impostor', texto: 'Todos saben la palabra secreta, menos el impostor. ¡Descúbranlo! De 3 a 12' }
  ], { t_impostor: impostor });
  return { TEMAS, maxImp };
})();
if (typeof module !== 'undefined') module.exports = Fiesta;
