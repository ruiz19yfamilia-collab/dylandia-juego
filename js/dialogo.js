'use strict';
// Letreros con personaje: `Dialogo.mostrar` hace una pregunta o cuenta algo y espera a que toquen un botón; `Dialogo.breve` muestra un texto corto que se va solo.
// Los textos son cortos (una o dos frases): los lee un niño.
const Dialogo = (() => {
  let reloj = 0; const abierto = () => !$('dialogo').classList.contains('oculto');
  // ops: [[texto, función, clase]]. Sin opciones sale un solo botón para seguir
  function mostrar({ ico, nombre, texto, ops = [['Seguir']] }) {
    soltarTodo(); $('dg-ico').textContent = ico; $('dg-nombre').textContent = nombre || ''; $('dg-texto').textContent = texto; $('dg-ops').className = ops.length > 3 ? 'muchas' : '';
    $('dg-ops').replaceChildren(...ops.map(([t, f, clase]) => { const b = document.createElement('button'); b.className = 'ficha boton ' + (clase || ''); b.textContent = t; b.onclick = () => { cerrar(); Sonido.aro(); if (f) f(); }; return b; })); ver('dialogo', true);
  }
  const cerrar = () => ver('dialogo', false);
  function breve(texto, seg) { $('cuento').textContent = texto; ver('cuento', true); clearTimeout(reloj); reloj = setTimeout(() => ver('cuento', false), (seg || Math.max(3, texto.length * .085)) * 1000); }
  const callar = () => { clearTimeout(reloj); ver('cuento', false); };
  if (typeof document !== 'undefined' && document.getElementById('ft-cerrar')) document.getElementById('ft-cerrar').onclick = () => ver('foto', false);
  return { mostrar, cerrar, abierto, breve, callar };
})();
