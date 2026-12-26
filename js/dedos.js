'use strict';
// ☝️ Red de seguridad para los botones que se dejan apretados (acelerar, inflar, pescar, la guardia, el impulso…).
// En algunos teléfonos se pierde el aviso de «dedo arriba» y el botón se queda pegado. Aquí se anota cada dedo que baja;
// si ya no queda ninguno en la pantalla, o el juego deja de verse, a los que faltan se les avisa que se soltaron. No hay que llamarlo: basta con oír pointerup y pointercancel.
const Dedos = (() => {
  const abajo = new Map();
  const suelta = () => { for (const [id, el] of [...abajo]) { abajo.delete(id); el.dispatchEvent(new PointerEvent('pointercancel', { pointerId: id, bubbles: true })); } };
  addEventListener('pointerdown', e => { if (e.isTrusted) abajo.set(e.pointerId, e.target); }, true);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => abajo.delete(e.pointerId), true);
  for (const n of ['touchend', 'touchcancel']) addEventListener(n, e => { if (!e.touches.length && abajo.size) setTimeout(() => { if (!tocando) suelta(); }, 40); }, { capture: true, passive: true });
  let tocando = 0; for (const n of ['touchstart', 'touchend', 'touchcancel']) addEventListener(n, e => { tocando = e.touches.length; }, { capture: true, passive: true });
  addEventListener('blur', suelta); addEventListener('pagehide', suelta); document.addEventListener('visibilitychange', () => { if (document.hidden) suelta(); });
  return { suelta, get cuantos() { return abajo.size; } };
})();
