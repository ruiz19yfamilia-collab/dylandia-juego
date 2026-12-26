'use strict';
// Los paneles: todo lo que se abre encima del juego. Aquí no hay listas de nombres: cada panel se anota solo en index.html con data-panel.
//  · data-panel="pausa": detiene el mundo mientras está abierto y se cierra cuando empieza otra cosa (una carrera, una sala, un juego).
//  · data-panel="fijo": detiene el mundo, pero solo lo cierra quien juega (su cuenta, una invitación a una casa).
//  · data-panel="libre": el mundo sigue andando detrás. También se cierra cuando empieza otra cosa.
// Si al cerrarse hay que hacer algo más que esconderlo (parar un reloj, soltar un dibujo), su módulo lo dice con Paneles.alCerrar.
const Paneles = (() => {
  const todos = [...document.querySelectorAll('[data-panel]')], pausan = todos.filter(p => p.dataset.panel !== 'libre'), cierran = todos.filter(p => p.dataset.panel !== 'fijo'), extra = {};
  const ve = p => !p.classList.contains('oculto');
  return {
    abierto: () => pausan.some(ve), abiertos: () => todos.filter(ve).map(p => p.id), nombres: () => todos.map(p => p.id),
    alCerrar(id, f) { extra[id] = f; },
    // Cierra lo que esté abierto, menos los nombres que se le pidan dejar
    cerrar(...menos) { for (const p of cierran) if (ve(p) && !menos.includes(p.id)) { if (extra[p.id]) Motor.cuidar('cerrar ' + p.id, extra[p.id]); p.classList.add('oculto'); } }
  };
})();
