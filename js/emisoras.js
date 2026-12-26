'use strict';
// La radio de los vehículos. El botón 📻 pasa de una emisora a otra y al final la apaga. Los pasajeros oyen la del que maneja.
// Todas las canciones son originales y se escriben igual que en musica.js. Para una emisora nueva: una fila en EMISORAS.
const ELECTRONICAS = [
  { nombre: 'Neón de medianoche', ico: '🌃', bpm: 126, tono: 57, escala: 'menor', estilo: 'electro', forma: 'iAABBCBAB',
    A: { acordes: [1, 6, 3, 7], mel: ['1 . 5 . 3 . 5 .', '6 . 3 . 1 . 3 .', '5 . 3 . 7 . 5 .', '7 . 4 . 2 . 4 .', '1 . 5 . 8 . 5 .', '6 . 8 . 6 . 3 .', '7 . 5 . 3 . 5 .', '4 . 2 . 7 . - -'] },
    B: { acordes: [1, 6, 3, 7], mel: ['8 8 . 7 8 . 5 .', '6 6 . 5 6 . 3 .', '5 5 . 3 5 . 7 .', '7 . 5 . 4 . 2 .', '8 8 . 7 8 . 10 .', '8 8 . 7 6 . 3 .', '5 5 . 7 5 . 3 .', '2 . 4 . 7 . - -'] },
    C: { acordes: [6, 7, 1, 1], calma: true, mel: ['8 . . . 6 . . .', '7 . . . 9 . . .', '8 . . . 5 . . .', '3 . . . 5 . - -'] } },
  { nombre: 'Cohete de luz', ico: '🚀', bpm: 130, tono: 60, escala: 'mayor', estilo: 'electro', forma: 'iABBCBBA',
    A: { acordes: [6, 4, 1, 5], mel: ['6 . 3 . 6 . 8 .', '6 . 4 . 1 . 4 .', '5 . 3 . 5 . 8 .', '7 . 5 . 2 . 5 .', '6 . 8 . 10 . 8 .', '6 . 8 . 6 . 4 .', '5 . 8 . 5 . 3 .', '2 . 5 . 7 . - -'] },
    B: { acordes: [6, 4, 1, 5], mel: ['10 . 10 9 8 . 6 .', '8 . 8 7 6 . 4 .', '5 . 5 6 8 . 5 .', '9 . 8 . 7 . 5 .', '10 . 10 9 8 . 6 .', '8 . 8 7 6 . 8 .', '10 . 8 . 5 . 8 .', '7 . 7 . 9 . - -'] },
    C: { acordes: [4, 5, 6, 6], calma: true, mel: ['6 . . . 8 . . .', '7 . . . 5 . . .', '8 . . . 10 . . .', '6 . . . 3 . - -'] } },
  { nombre: 'Robot bailarín', ico: '🤖', bpm: 120, tono: 55, escala: 'menor', estilo: 'electro', forma: 'iAABACBB',
    A: { acordes: [1, 1, 4, 7], mel: ['1 - 1 3 - 3 1 -', '5 - 5 3 - 1 - -', '4 - 4 6 - 6 4 -', '7 - 4 2 - 4 - -', '1 - 1 3 - 3 5 -', '8 - 5 3 - 5 - -', '4 - 6 8 - 6 4 -', '2 - 4 7 - - - -'] },
    B: { acordes: [6, 7, 1, 1], mel: ['8 . 6 . 3 . 6 .', '9 . 7 . 4 . 7 .', '10 . 8 . 5 . 8 .', '8 . 5 . 3 . - -', '8 . 6 . 8 . 10 .', '9 . 7 . 9 . 11 .', '10 . 8 . 10 . 12 .', '8 . 5 . 8 . - -'] },
    C: { acordes: [4, 6, 7, 1], calma: true, mel: ['6 . . . 4 . . .', '3 . . . 6 . . .', '4 . . . 7 . . .', '8 . . . 5 . - -'] } }
];
const ROCANROL = [
  { nombre: 'Motor de trueno', ico: '⚡', bpm: 138, tono: 57, escala: 'menor', estilo: 'rock', forma: 'iAABCBB',
    A: { acordes: [1, 1, 7, 6], mel: ['1 1 . 3 4 . 3 .', '1 . 3 . 5 . 3 .', '2 2 . 4 2 . 0 .', '1 . 3 . 6 . - -', '1 1 . 3 4 . 5 .', '8 . 5 . 3 . 5 .', '7 7 . 4 7 . 9 .', '8 . 6 . 3 . - -'] },
    B: { acordes: [6, 7, 1, 1], mel: ['8 . 8 . 6 . 8 .', '9 . 9 . 7 . 9 .', '10 . 8 . 5 . 8 .', '10 . 9 . 8 . - -'] },
    C: { acordes: [4, 7, 3, 6], mel: ['6 . 4 . 8 . 6 .', '7 . 4 . 9 . 7 .', '7 . 5 . 10 . 7 .', '8 . 6 . 3 . - -'] } },
  { nombre: 'Llantas calientes', ico: '🛞', bpm: 150, tono: 52, escala: 'mayor', estilo: 'rock', forma: 'iABABCBB',
    A: { acordes: [1, 4, 1, 5], mel: ['5 . 5 6 5 . 3 .', '6 . 6 8 6 . 4 .', '5 . 5 6 5 . 3 .', '2 . 2 3 5 . - -', '8 . 8 9 8 . 5 .', '6 . 6 8 6 . 4 .', '5 . 3 . 1 . 3 .', '2 . 5 . 7 . - -'] },
    B: { acordes: [4, 5, 1, 6], mel: ['8 . 6 . 8 . 6 .', '9 . 7 . 9 . 7 .', '10 . 8 . 10 . 8 .', '10 . 8 . 6 . - -'] },
    C: { acordes: [2, 4, 5, 5], mel: ['6 . 4 . 2 . 4 .', '8 . 6 . 4 . 6 .', '9 . 7 . 5 . 7 .', '5 . 7 . 9 . - -'] } }
];
const TRANQUILAS = [
  { nombre: 'Nubes de algodón', ico: '☁️', bpm: 78, tono: 60, escala: 'mayor', estilo: 'calma', forma: 'iAABCAB',
    A: { acordes: [4, 5, 3, 6], mel: ['6 . . 8 6 . . .', '5 . . 7 5 . . .', '5 . . 7 5 . 3 .', '3 . . 1 3 . - -'] },
    B: { acordes: [2, 5, 1, 1], mel: ['4 . 6 . 4 . . .', '5 . 7 . 9 . . .', '8 . 5 . 3 . . .', '1 . 3 . 5 . - -'] },
    C: { acordes: [4, 1, 2, 5], mel: ['8 . . . 6 . . .', '5 . . . 3 . . .', '4 . . . 6 . . .', '7 . . . 5 . - -'] } },
  { nombre: 'Paseo con lluvia', ico: '🌧️', bpm: 84, tono: 57, escala: 'menor', estilo: 'calma', forma: 'iABACB',
    A: { acordes: [1, 6, 4, 7], mel: ['5 . 3 . 5 . . .', '3 . 1 . 3 . . .', '4 . 6 . 8 . . .', '7 . 4 . 2 . - -'] },
    B: { acordes: [6, 7, 1, 1], mel: ['8 . 6 . 3 . . .', '7 . 9 . 7 . . .', '8 . 5 . 3 . . .', '1 . 3 . 5 . - -'] },
    C: { acordes: [4, 1, 6, 7], mel: ['6 . . . 4 . . .', '5 . . . 3 . . .', '6 . . . 8 . . .', '9 . . . 7 . - -'] } }
];
const EMISORAS = [
  { ico: '⚡', nombre: 'Neón FM', tipo: 'Electrónica', vol: .33, lista: ELECTRONICAS }, { ico: '☀️', nombre: 'Dylandia Pop', tipo: 'Pop y tropical', vol: .5, lista: CANCIONES },
  { ico: '🎸', nombre: 'Radio Motor', tipo: 'Rock', vol: .38, lista: ROCANROL }, { ico: '☁️', nombre: 'Nube FM', tipo: 'Música tranquila', vol: .8, lista: TRANQUILAS }
];
const Radio = (() => {
  const musica = crearMusica(CANCIONES); let J, puesta = 0, dicha = '';
  const mia = () => { const n = J.guardado.radio; return Number.isInteger(n) && n > 0 && n <= EMISORAS.length ? n : 0; }; // 0 = apagada
  function paso() {
    const n = J.jugando ? J.carro ? mia() : pasajero ? pasajero.ra || 0 : 0 : 0, suena = n && !Musica.sonando && !Tienda.abierta() && !Policia.preso(); // cerca de La Disco manda la música de La Disco
    if (n && n !== puesta) { puesta = n; musica.poner(EMISORAS[n - 1].lista); }
    musica.volumen(suena ? EMISORAS[n - 1].vol : 0); $('b-radio').classList.toggle('activa', !!mia());
    const c = musica.cancion.nombre; if (suena && dicha !== c) { dicha = c; J.aviso(`📻 ${EMISORAS[n - 1].nombre} · ${musica.cancion.ico} ${c}`); } if (!n) dicha = '';
  }
  function cambiar() { const n = (mia() + 1) % (EMISORAS.length + 1); J.guardado.radio = n; J.guardar(); Sonido.llave(); dicha = musica.cancion.nombre; if (n) { const e = EMISORAS[n - 1]; J.aviso(`📻 ${e.ico} ${e.nombre}: ${e.tipo}`); } else J.aviso('📻 Radio apagada'); paso(); if (n) dicha = musica.cancion.nombre; }
  return { paso, cambiar, mia, musica, preparar(j) { J = j; $('b-radio').onclick = cambiar; } };
})();
