'use strict';
// Rejilla espacial: parte el mapa en cuadros de 12 metros y recuerda qué edificios y árboles toca cada uno.
// Así un choque revisa solo lo que tiene cerca y no los cientos de cosas del mapa.
const Rejilla = (() => {
  const LADO = 12, N = 100, MEDIO = N * LADO / 2, MARGEN = 3, VACIO = { edificios: [], arboles: [] }; let celdas = [];
  const cual = v => Math.floor((v + MEDIO) / LADO), dentro = i => Math.max(0, Math.min(N - 1, i));
  function meter(que, o, x0, x1, z0, z1) {
    for (let i = dentro(cual(x0 - MARGEN)); i <= dentro(cual(x1 + MARGEN)); i++) for (let j = dentro(cual(z0 - MARGEN)); j <= dentro(cual(z1 + MARGEN)); j++) { const k = i * N + j; (celdas[k] = celdas[k] || { edificios: [], arboles: [] })[que].push(o); }
  }
  return {
    MARGEN, // nadie puede preguntar por algo más grande que esto (radio del carro + holgura)
    armar() { celdas = []; for (const e of Ciudad.edificios) meter('edificios', e, e.x0, e.x1, e.z0, e.z1); for (const a of Ciudad.arboles) meter('arboles', a, a.x - a.r, a.x + a.r, a.z - a.r, a.z + a.r); },
    cerca(x, z) { const i = cual(x), j = cual(z); return (i >= 0 && j >= 0 && i < N && j < N && celdas[i * N + j]) || VACIO; }
  };
})();
