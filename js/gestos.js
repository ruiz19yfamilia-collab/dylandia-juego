'use strict';
// Gestos, caritas, dibujos y frases para hablar con los amigos. Para agregar uno: una línea en GESTOS (precio 0 = gratis).
// tipo: 'cara' (un emoji), 'gesto' (mueve el cuerpo; se anima en MOVER), 'dibujo' (dos o tres emojis que juntos dicen algo) o 'frase' (texto corto).
// Comunicación segura: todo sale de esta lista y nadie puede escribir. Las frases son pocas a propósito: mejor una carita o un dibujo.
// El nombre corto (la clave) no puede pasar de 12 letras: es lo que viaja por la red.
const GESTOS = {
  hola: ['cara', '👋', 'Hola', 0], bien: ['cara', '👍', 'Muy bien', 0], risa: ['cara', '😂', 'Risa', 0], cool: ['cara', '😎', 'Genial', 15], amor: ['cara', '❤️', 'Corazón', 20], susto: ['cara', '😱', 'Susto', 15], piensa: ['cara', '🤔', 'Mmm', 15], dormido: ['cara', '😴', 'Sueño', 15], fiesta: ['cara', '🎉', 'Fiesta', 30], fuego: ['cara', '🔥', 'Fuego', 40], rey: ['cara', '👑', 'Corona', 100],
  feliz: ['cara', '😀', 'Feliz', 0], triste: ['cara', '😢', 'Triste', 0], perdon: ['cara', '🥺', 'Perdón', 0], sisi: ['cara', '✅', 'Sí', 0], nono: ['cara', '❌', 'No', 0], duda: ['cara', '❓', 'No entiendo', 0], abrazos: ['cara', '🤗', 'Abrazo', 0], ayuda: ['cara', '🆘', 'Ayuda', 0], bravo: ['cara', '👏', 'Bravo', 0], ganaste: ['cara', '🏆', 'Ganaste', 0], ojos: ['cara', '👀', 'Mira', 0], pausa: ['cara', '✋', 'Alto', 0], enojo: ['cara', '😤', 'Uf', 0], verguenza: ['cara', '😳', 'Qué pena', 0],
  guino: ['cara', '😉', 'Guiño', 10], lengua: ['cara', '😜', 'Broma', 10], enamorado: ['cara', '😍', 'Me encanta', 10], sorpresa: ['cara', '😮', 'Oh', 10], ricura: ['cara', '😋', 'Qué rico', 10], loco: ['cara', '🤪', 'Locura', 10], sudor: ['cara', '😅', 'Casi', 10], frio: ['cara', '🥶', 'Qué frío', 10], calor: ['cara', '🥵', 'Qué calor', 10], secreto: ['cara', '🤫', 'Silencio', 10], angel: ['cara', '😇', 'Angelito', 15], nerd: ['cara', '🤓', 'Listo', 15], fuerza: ['cara', '💪', 'Fuerza', 15], suerte: ['cara', '🍀', 'Suerte', 15], brillo: ['cara', '✨', 'Brillo', 15], musica: ['cara', '🎵', 'Música', 15],
  payaso: ['cara', '🤡', 'Payaso', 20], alien: ['cara', '👽', 'Marciano', 20], gato: ['cara', '😺', 'Gatito', 20], perro: ['cara', '🐶', 'Perrito', 20], mono: ['cara', '🙈', 'No miro', 20], popo: ['cara', '💩', 'Popó', 20], ovni: ['cara', '🛸', 'Platillo volador', 25], pizza: ['cara', '🍕', 'Pizza', 20], helado: ['cara', '🍦', 'Helado', 20], arcoiris: ['cara', '🌈', 'Arcoíris', 25], cohete: ['cara', '🚀', 'Cohete', 25], vaquero: ['cara', '🤠', 'Vaquero', 30], cerebro: ['cara', '🤯', 'Asombro', 30], unicornio: ['cara', '🦄', 'Unicornio', 40], dragon: ['cara', '🐲', 'Dragón', 50], estrella: ['cara', '🤩', 'Estrella', 50], diamante: ['cara', '💎', 'Diamante', 80],
  saluda: ['gesto', '🙋', 'Saludar', 0], aplaude: ['gesto', '👏', 'Aplaudir', 30], salta: ['gesto', '🤸', 'Saltitos', 40], venia: ['gesto', '🙇', 'Reverencia', 40], baila: ['gesto', '🕺', 'Bailar', 60], gira: ['gesto', '🌀', 'Girar', 60], robot: ['gesto', '🤖', 'Baile robot', 90], dinosaurio: ['gesto', '🦖', 'Dinosaurio', 90],
  celebra: ['gesto', '🙌', 'Celebrar', 0], siCuerpo: ['gesto', '🙂', 'Decir que sí', 0], noCuerpo: ['gesto', '🙅', 'Decir que no', 0], llama: ['gesto', '🤙', 'Ven acá', 0], senala: ['gesto', '👉', 'Señalar', 0], sienta: ['gesto', '🧘', 'Sentarse', 0], choca: ['gesto', '🖐️', 'Chócala', 0], abraza: ['gesto', '💞', 'Abrazar', 0],
  duerme: ['gesto', '💤', 'Dormir', 20], beso: ['gesto', '😘', 'Lanzar beso', 20], marcha: ['gesto', '🚶', 'Marchar', 20], tiembla: ['gesto', '🥶', 'Temblar', 20], ola: ['gesto', '🌊', 'Hacer la ola', 30], gallina: ['gesto', '🐔', 'Gallina', 30], ranita: ['gesto', '🐸', 'Ranita', 30], pinguino: ['gesto', '🐧', 'Pingüino', 30], elefante: ['gesto', '🐘', 'Elefante', 40], monito: ['gesto', '🐵', 'Monito', 40], nada: ['gesto', '🏊', 'Nadar', 40], cangrejo: ['gesto', '🦀', 'Cangrejo', 40],
  guitarra: ['gesto', '🎸', 'Guitarra', 50], tambor: ['gesto', '🥁', 'Tambores', 50], disco: ['gesto', '💃', 'Baile disco', 60], heroe: ['gesto', '🦸', 'Superhéroe', 70], parado: ['gesto', '🙃', 'Pararse de manos', 80], voltereta: ['gesto', '🤾', 'Voltereta', 90], trompo: ['gesto', '💫', 'Trompo', 100], gigante: ['gesto', '🍄', 'Gigante', 120], mini: ['gesto', '🐜', 'Chiquito', 120],
  dCarrera: ['dibujo', '🏁🚗💨', 'Carrera', 0], dVen: ['dibujo', '🙋➡️😀', 'Ven conmigo', 0], dComer: ['dibujo', '🍔🥤😋', 'A comer', 0], dEquipo: ['dibujo', '🤝⭐', 'Equipo', 0], dEspera: ['dibujo', '✋⏳', 'Espérame', 0], dGracias: ['dibujo', '🙏💛', 'Gracias', 0], dOtra: ['dibujo', '🔁😄', 'Otra vez', 0], dMapa: ['dibujo', '🗺️👀', 'A explorar', 0], dCasa: ['dibujo', '🏠🚪', 'Mi casa', 0], dTurno: ['dibujo', '👉🎲', 'Tu turno', 0], dJugar: ['dibujo', '🎮👨‍👩‍👧', 'Juguemos', 0], dAdios: ['dibujo', '👋🌙', 'Me voy', 0],
  dPlaya: ['dibujo', '🏖️🌊😎', 'A la playa', 10], dVolar: ['dibujo', '✈️☁️🗺️', 'A volar', 10], dBaile: ['dibujo', '🎶🕺💃', 'A bailar', 10], dMascota: ['dibujo', '🐶🦴❤️', 'Mi mascota', 10], dReto: ['dibujo', '🧩🧠💡', 'Un reto', 10], dRampa: ['dibujo', '🛹⤴️🤩', 'A las rampas', 10], dNavidad: ['dibujo', '🎅🎁🎄', 'Navidad', 15], dDragon: ['dibujo', '🐲🌈⛰️', 'Al valle', 15], dPolicia: ['dibujo', '🚓💨😅', 'Me persiguen', 15], dRoto: ['dibujo', '🚗🔧😢', 'Se me dañó', 15], dRico: ['dibujo', '🪙🪙🤑', 'Soy rico', 20], dMejor: ['dibujo', '💖👑✨', 'Eres lo máximo', 20],
  vamos: ['frase', '🏁', '¡Vamos a correr!', 0], ven: ['frase', '🙌', '¡Ven conmigo!', 0], buena: ['frase', '🌟', '¡Buena carrera!', 0], espera: ['frase', '✋', '¡Espérame!', 0], sube: ['frase', '🚌', '¡Súbete a mi carro!', 10], equipo: ['frase', '🤝', '¡Somos un equipo!', 10], otra: ['frase', '🔁', '¡Otra vez!', 10], gracias: ['frase', '💛', '¡Gracias!', 0]
};
const Gestos = (() => {
  const $ = id => document.getElementById(id), DURA = 3, S = Math.sin, PI = Math.PI; let J; const activos = new Map(); // quién → { id, t, s }
  const brazos = (u, x, z = 0) => { u.bi.rotation.x = u.bd.rotation.x = x; u.bi.rotation.z = z; u.bd.rotation.z = -z; }, piernas = (u, i, d = i) => { u.pi.rotation.x = i; u.pd.rotation.x = d; }, sube = (t, a = .35) => Math.min(1, t / a) * Math.min(1, Math.max(0, (DURA - t) / a)); // de 0 a 1 al empezar y otra vez a 0 al terminar
  // Cada gesto mueve brazos, piernas y cuerpo de la persona durante DURA segundos. En los brazos, x negativo es hacia adelante y arriba
  const MOVER = {
    saluda: (u, g, t) => { u.bd.rotation.x = -2.8; u.bd.rotation.z = S(t * 11) * .45; },
    aplaude: (u, g, t) => { const k = Math.abs(S(t * 10)); brazos(u, -1.5, -.2 - k * .4); },
    salta: (u, g, t) => { g.position.y += Math.abs(S(t * 7)) * .7; brazos(u, -2.8); },
    venia: (u, g, t) => { g.rotation.x = S(Math.min(1, t / 1.4) * PI) * .75; },
    baila: (u, g, t) => { g.position.y += Math.abs(S(t * 8)) * .18; g.rotation.y += S(t * 4) * .7; u.bi.rotation.x = -1.5 + S(t * 8) * 1.2; u.bd.rotation.x = -1.5 - S(t * 8) * 1.2; piernas(u, S(t * 8) * .5, -S(t * 8) * .5); },
    gira: (u, g, t) => { g.rotation.y += t * 9; brazos(u, 0, 1.5); },
    robot: (u, g, t) => { const q = Math.floor(t * 4) % 4; g.rotation.y += [0, .5, 0, -.5][q]; u.bi.rotation.x = [-1.57, 0, -1.57, -3][q]; u.bd.rotation.x = [0, -1.57, -3, -1.57][q]; },
    dinosaurio: (u, g, t) => { g.rotation.z = S(t * 6) * .16; g.rotation.x = .2; brazos(u, -1.3 + S(t * 12) * .15); piernas(u, S(t * 6) * .7, -S(t * 6) * .7); },
    celebra: (u, g, t) => { brazos(u, -2.7 + S(t * 14) * .25, .3); g.position.y += Math.abs(S(t * 9)) * .35; },
    siCuerpo: (u, g, t) => { g.rotation.x = Math.max(0, S(t * 8)) * .28; },
    noCuerpo: (u, g, t) => { g.rotation.y += S(t * 9) * .45; brazos(u, -1.2, -.7); },
    llama: (u, g, t) => { u.bd.rotation.x = -1.7 - Math.abs(S(t * 6)) * .9; },
    senala: (u, g, t) => { u.bd.rotation.x = -1.57 * sube(t) - S(t * 8) * .06; },
    sienta: (u, g, t) => { const k = sube(t); g.position.y -= .56 * k; piernas(u, -1.5 * k); u.pi.rotation.z = .3 * k; u.pd.rotation.z = -.3 * k; brazos(u, -.7 * k); },
    choca: (u, g, t) => { u.bd.rotation.x = -2.2 - Math.max(0, S(t * 7)) * .5; u.bi.rotation.x = .1; g.rotation.x = Math.max(0, S(t * 7)) * .14; },
    abraza: (u, g, t) => { const k = sube(t, .5); brazos(u, -1.45 * k, .65 - k * 1.15); g.rotation.z = S(t * 4) * .08; },
    duerme: (u, g, t) => { const k = sube(t, .5); g.rotation.x = -1.5 * k; g.position.y += .3 * k + S(t * 3) * .03; brazos(u, 0, .15); piernas(u, 0); },
    beso: (u, g, t) => { const q = t * 1.4 % 1; u.bd.rotation.x = q < .45 ? -2.3 : -2.3 + (q - .45) * 1.6; u.bd.rotation.z = q < .45 ? .55 : 0; },
    marcha: (u, g, t) => { const q = S(t * 9); piernas(u, -Math.max(0, q) * 1.3, -Math.max(0, -q) * 1.3); u.bi.rotation.x = q * .9; u.bd.rotation.x = -q * .9; },
    tiembla: (u, g, t) => { g.position.x += S(t * 60) * .025; brazos(u, -1.1, -.6); },
    ola: (u, g, t) => { const q = S(t * 4); u.bi.rotation.x = u.bd.rotation.x = 0; u.bi.rotation.z = 1.5 + q * .7; u.bd.rotation.z = -1.5 + q * .7; g.rotation.z = q * .12; },
    gallina: (u, g, t) => { brazos(u, 0, .5 + Math.abs(S(t * 14)) * .8); g.rotation.x = .15 + Math.max(0, S(t * 7)) * .3; piernas(u, S(t * 9) * .4, -S(t * 9) * .4); },
    ranita: (u, g, t) => { const q = Math.abs(S(t * 5)); g.position.y += q * .9 - .35 * (1 - q); piernas(u, -1.3 * (1 - q)); brazos(u, -.6 - q * 1.8); },
    pinguino: (u, g, t) => { brazos(u, 0, .45); g.rotation.z = S(t * 9) * .2; piernas(u, S(t * 9) * .25, -S(t * 9) * .25); },
    elefante: (u, g, t) => { u.bd.rotation.x = -1.5 - S(t * 3) * .9; u.bd.rotation.z = .35; u.bi.rotation.x = -1.9; u.bi.rotation.z = -.5; g.rotation.x = .15; },
    monito: (u, g, t) => { const q = S(t * 9); u.bi.rotation.z = .3 + (q > 0 ? 2.4 : .5); u.bd.rotation.z = -.3 - (q > 0 ? .5 : 2.4); g.position.y += Math.abs(q) * .25; g.rotation.z = q * .15; },
    nada: (u, g, t) => { const k = sube(t); g.rotation.x = 1.25 * k; g.position.y += .75 * k; u.bi.rotation.x = -t * 7; u.bd.rotation.x = -t * 7 - PI; piernas(u, S(t * 16) * .35, -S(t * 16) * .35); },
    cangrejo: (u, g, t) => { const q = S(t * 3), l = q * .55; g.position.x += Math.cos(g.rotation.y) * l; g.position.z -= S(g.rotation.y) * l; brazos(u, 0, 2.2 + S(t * 14) * .25); u.pi.rotation.z = .3; u.pd.rotation.z = -.3; },
    guitarra: (u, g, t) => { u.bi.rotation.x = -1.4; u.bi.rotation.z = .5; u.bd.rotation.x = -.9 + S(t * 18) * .3; u.bd.rotation.z = .5; g.rotation.x = -.12 + S(t * 6) * .12; },
    tambor: (u, g, t) => { u.bi.rotation.x = -1.2 + S(t * 16) * .5; u.bd.rotation.x = -1.2 - S(t * 16) * .5; g.rotation.x = .12; },
    disco: (u, g, t) => { const q = Math.floor(t * 3) % 2; u.bd.rotation.x = q ? -2.7 : -.3; u.bd.rotation.z = q ? -.5 : .6; u.bi.rotation.z = .7; g.rotation.y += q ? .3 : -.3; g.position.y += Math.abs(S(t * 9.4)) * .1; },
    heroe: (u, g, t) => { const k = sube(t, .5); g.position.y += 1.5 * k + S(t * 4) * .12; g.rotation.x = 1.2 * k; u.bd.rotation.x = -3.1 * k; piernas(u, .1); },
    parado: (u, g, t) => { const k = sube(t, .5); g.rotation.x = PI * k; g.position.y += 2.12 * k; brazos(u, -3.1 * k); piernas(u, S(t * 5) * .35 * k, -S(t * 5) * .35 * k); },
    voltereta: (u, g, t) => { const q = t * .75 % 1, k = Math.min(1, q / .75), a = -k * PI * 2; g.rotation.x = a; g.position.y += S(k * PI) * 1.3 + (1 - Math.cos(a)) * .9; brazos(u, -2.6 * S(k * PI)); piernas(u, -1.2 * S(k * PI)); },
    trompo: (u, g, t) => { const k = sube(t, .4); g.rotation.x = -1.45 * k; g.rotation.y += t * 13; g.position.y += .42 * k; piernas(u, -1.1 * k + S(t * 9) * .4, -1.1 * k - S(t * 9) * .4); brazos(u, 0, .9); },
    gigante: (u, g, t) => { g.scale.setScalar(1 + .9 * sube(t, .5)); brazos(u, 0, .9 + S(t * 6) * .2); },
    mini: (u, g, t) => { g.scale.setScalar(1 - .65 * sube(t, .5)); g.position.y += Math.abs(S(t * 12)) * .3; }
  };
  // Lo que sale volando con algunos: [colores, cuántos por segundo, cuánto sube]. Todos lo ven porque cada teléfono lo dibuja solo
  const ROSA = [0xff5f9e, 0xff8fb5, 0xff4d6d], ORO = [0xffd23f, 0xfff0a0, 0xffb01f], TODOS = [0xff4d6d, 0xffd83d, 0x3ddc84, 0x3aa0ff, 0xa66bff];
  const SALE = { amor: [ROSA, 10, 2], beso: [ROSA, 10, 2], abraza: [ROSA, 8, 2], enamorado: [ROSA, 8, 2], fiesta: [TODOS, 26, 5], celebra: [TODOS, 16, 4], arcoiris: [TODOS, 18, 3], unicornio: [TODOS, 14, 3], disco: [TODOS, 14, 3], fuego: [[0xff7a1a, 0xffd23f, 0xf04a24], 18, 3], dragon: [[0xff7a1a, 0xffd23f], 14, 3], brillo: [ORO, 16, 2], rey: [ORO, 14, 2], ganaste: [ORO, 16, 4], diamante: [[0x7fe3ff, 0xe8fbff], 16, 3], frio: [[0xffffff, 0xbfeaff], 12, 1], tiembla: [[0xffffff, 0xbfeaff], 10, 1], nada: [[0x7fd4ff, 0xffffff], 18, 3], cohete: [[0xffd23f, 0xb9bec9], 18, 1], heroe: [[0xffffff, 0x7fd4ff], 14, 1], gigante: [ORO, 12, 3], trompo: [TODOS, 14, 2] };
  const cache = {}, letras = t => [...new Intl.Segmenter('es', { granularity: 'grapheme' }).segment(t)].length;
  function globo(id) { // burbuja con el emoji, el dibujo o la frase; se reutiliza la textura
    const [tipo, ico, texto] = GESTOS[id], frase = tipo === 'frase', n = tipo === 'dibujo' ? Math.min(3, Intl.Segmenter ? letras(ico) : 3) : 1, ancho = frase ? 512 : 128 + (n - 1) * 80;
    const m = cache[id] = cache[id] || G.tex(ancho, 128, (x, w) => { x.clearRect(0, 0, w, 128); x.fillStyle = '#fffdf6'; x.strokeStyle = '#22304f'; x.lineWidth = 7; x.beginPath(); x.moveTo(w / 2 - 14, 98); x.lineTo(w / 2, 124); x.lineTo(w / 2 + 14, 98); x.fill(); x.stroke(); x.beginPath(); if (x.roundRect) x.roundRect(5, 5, w - 10, 96, 34); else x.rect(5, 5, w - 10, 96); x.stroke(); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#22304f'; x.font = frase ? 'bold 44px "Trebuchet MS",sans-serif' : '66px sans-serif'; x.fillText(frase ? texto : ico, w / 2, 56, w - 30); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, toneMapped: false, fog: false, depthTest: false, transparent: true })), alto = frase ? 1.05 : 1.35; s.userData.w = frase ? 4.2 : 1.35 * ancho / 128; s.userData.h = alto; s.renderOrder = 9; return s;
  }
  const quienEs = q => q === 'yo' ? J.jugador : Red.otros.get(q), enCarro = q => q === 'yo' ? J.vehiculo : (Red.otros.get(q) || {}).auto;
  function mostrar(quien, id) {
    if (!Object.prototype.hasOwnProperty.call(GESTOS, id)) return; quitar(quien); const s = globo(id); J.escena.add(s); activos.set(quien, { id, t: 0, s, sale: 0 }); Sonido.gesto(GESTOS[id][0]);
    // Dos amigos cerca con el mismo movimiento a la vez: ¡salen estrellas! Así «Chócala» y «Abrazar» son de verdad en pareja
    const yo = quienEs(quien); if (!yo || GESTOS[id][0] !== 'gesto') return;
    for (const [q, a] of activos) { const o = quienEs(q); if (q === quien || a.id !== id || !o || (q !== 'yo' && o.ciudad !== Ciudad.id) || (quien !== 'yo' && yo.ciudad !== Ciudad.id) || Math.hypot(o.x - yo.x, o.z - yo.z) > 7) continue; a.t = 0; J.estallido((o.x + yo.x) / 2, yo.y + 2.4, (o.z + yo.z) / 2, TODOS, 26, 4); if (q === 'yo' || quien === 'yo') { Sonido.aro(); J.aviso(id === 'choca' ? '🖐️ ¡Chócala!' : id === 'abraza' ? '💛 ¡Abrazo de amigos!' : '✨ ¡Al mismo tiempo!'); } }
  }
  function quieto(q) { const p = quienEs(q); if (!p || !p.g) return; const u = p.g.userData; p.g.rotation.set(0, p.a, 0, 'XYZ'); p.g.scale.setScalar(1); u.bi.rotation.z = u.bd.rotation.z = u.pi.rotation.z = u.pd.rotation.z = 0; }
  function quitar(q) { const a = activos.get(q); if (!a) return; J.escena.remove(a.s); a.s.material.dispose(); activos.delete(q); if (a.movio && !enCarro(q)) quieto(q); }
  // Después de mover a todos: pone la burbuja encima y anima el cuerpo
  function paso(dt) {
    for (const [q, a] of [...activos]) {
      a.t += dt; const o = q === 'yo' ? null : Red.otros.get(q); if (a.t > DURA || (q !== 'yo' && !o)) { quitar(q); continue; }
      const carro = enCarro(q), p = quienEs(q), g = p.g, w = a.s.userData, k = Math.min(1, a.t * 6) * Math.min(1, (DURA - a.t) * 5), D = Math.hypot(p.x - J.camara.position.x, p.z - J.camara.position.z), e = Math.max(1, D / 13) * k, aqui = q === 'yo' || (o.ciudad === Ciudad.id && !!o.red);
      a.s.visible = aqui; a.s.scale.set(w.w * e, w.h * e, 1); a.s.position.set(p.x, p.y + (carro ? 3.6 : a.id === 'gigante' || a.id === 'heroe' ? 4.6 : 3.3) + .5 * e, p.z);
      const m = MOVER[a.id]; if (m && carro && a.movio) { a.movio = false; g.scale.setScalar(1); } if (m && !carro && g.visible) { a.movio = true; g.rotation.set(0, p.a, 0, 'YXZ'); m(g.userData, g, a.t); }
      const f = SALE[a.id]; if (f && aqui && D < 60) for (a.sale += dt * f[1]; a.sale > 1; a.sale--) J.Particulas.lanzar(p.x + al(-.7, .7), p.y + (carro ? 2.4 : al(1, 2.3)), p.z + al(-.7, .7), al(-1, 1), f[2] * al(.6, 1.2), al(-1, 1), uno(f[0]), al(.1, .2), al(.6, 1.1), f[2] > 2.5 ? 7 : 1);
    }
  }
  const tengo = id => !GESTOS[id][3] || (J.guardado.gestos || []).includes(id);
  // Pestañas: ⭐ guarda los últimos que se usaron
  const PESTANAS = { usados: ['⭐', 'Los que más usas'], cara: ['😀', 'Caritas'], gesto: ['🕺', 'Movimientos'], dibujo: ['🚗💨', 'Dibujos'], frase: ['🔤', 'Frases'] }, USADOS = 15; let cual = '';
  const usados = () => (J.guardado.gestosUsados || []).filter(id => GESTOS[id] && tengo(id));
  function pintar() {
    if (!cual) cual = usados().length > 3 ? 'usados' : 'cara'; const monedas = J.guardado.monedas; $('g-monedas').textContent = monedas;
    $('g-tipos').replaceChildren(...Object.entries(PESTANAS).filter(([t]) => t !== 'usados' || usados().length).map(([t, [ico, nombre]]) => { const b = document.createElement('button'); b.className = 'ficha boton' + (t === cual ? ' activa' : ''); b.textContent = ico; b.setAttribute('aria-label', nombre); b.onclick = () => { cual = t; Sonido.aro(); pintar(); $('g-lista').parentNode.scrollTop = 0; }; return b; }));
    const ids = cual === 'usados' ? usados() : Object.keys(GESTOS).filter(id => GESTOS[id][0] === cual).sort((a, b) => GESTOS[a][3] - GESTOS[b][3]);
    $('g-lista').className = 'l-' + cual; $('g-lista').replaceChildren(...ids.map(id => {
      const [tipo, ico, texto, precio] = GESTOS[id], b = document.createElement('button'), mio = tengo(id); b.className = 'e-' + tipo + (mio ? '' : ' candado' + (precio > monedas ? ' falta' : '')); b.dataset.g = id; b.setAttribute('aria-label', texto + (mio ? '' : `: ${precio} monedas`)); b.append(tipo === 'frase' ? texto : ico); if (!mio) b.append(Object.assign(document.createElement('small'), { textContent: precio + ' 🪙' })); else if (tipo === 'gesto' || tipo === 'dibujo') b.append(Object.assign(document.createElement('small'), { textContent: texto }));
      b.onclick = () => { if (tengo(id)) return usar(id); if (precio > J.guardado.monedas) { Sonido.no(); J.aviso(`Te faltan ${precio - J.guardado.monedas} 🪙`); return; } (J.guardado.gestos = J.guardado.gestos || []).push(id); J.ganar(-precio); Sonido.compra(); pintar(); }; return b;
    }));
  }
  function usar(id) { if (!$('gestos').classList.contains('oculto')) { J.guardado.gestosUsados = [id, ...usados().filter(q => q !== id)].slice(0, USADOS); J.guardar(); } cerrar(); mostrar('yo', id); Red.enviar({ t: 'g', g: id }); }
  const cerrar = () => $('gestos').classList.add('oculto');
  return { mostrar, paso, cerrar, usar, activos, MOVER, SALE, preparar(j) { J = j; $('b-gestos').onclick = () => { if ($('gestos').classList.contains('oculto')) { pintar(); $('gestos').classList.remove('oculto'); } else cerrar(); }; $('g-cerrar').onclick = cerrar; } };
})();
