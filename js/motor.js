'use strict';
// El motor: no sabe nada de Dylandia. Lleva tres cosas que usa todo el juego.
//  · Sistemas: una lista ordenada de partes que avanzan en cada paso (autos, carrera, policía, gente…).
//  · Vistas: quién dibuja la pantalla. Gana la primera de la lista que esté activa (tienda, celda, vuelo, juego…).
//  · Eventos: una parte avisa que algo pasó y las demás se enteran sin conocerse entre sí.
const Motor = (() => {
  const sistemas = [], vistas = [], oyentes = {}, fallas = new Map(); let midiendo = false, alFallar = null;
  // Si una parte falla, las demás siguen. La falla se cuenta y se avisa una sola vez en la consola
  function falla(nombre, e) {
    const k = nombre + ': ' + (e && e.message || e), n = (fallas.get(k) || 0) + 1; fallas.set(k, n);
    if (n > 1) return; console.error('Falló «' + nombre + '»', e); if (alFallar) alFallar(k + detalle(e));
  }
  const detalle = e => ' ' + String(e && e.stack || '').split('\n').slice(1, 4).map(l => l.trim().replace(/https?:\/\/[^/]+/, '')).join(' < ');
  // Lo que falla fuera de los pasos (al tocar un botón, en una espera) también se cuenta
  addEventListener('error', e => falla('página', e.error || e.message)); addEventListener('unhandledrejection', e => falla('espera', e.reason));
  const cuidar = (nombre, f, ...datos) => { try { return f(...datos); } catch (e) { falla(nombre, e); } };
  const correr = (s, dt) => {
    try {
      if (s.si && !s.si()) return;
      if (!midiendo) return s.paso(dt);
      const t = performance.now(); s.paso(dt); s.ms = (s.ms || 0) * .95 + (performance.now() - t) * .05;
    } catch (e) { falla(s.nombre, e); }
  };
  return {
    // { nombre, paso(dt), si() } — "si" es opcional: cuándo le toca
    sistema: s => { sistemas.push(s); }, vista: v => { vistas.push(v); },
    paso(dt) { for (const s of sistemas) if (!s.siempre) correr(s, dt); },
    // Los que llevan siempre: true avanzan aunque el mundo esté detenido (la red, la radio)
    pasoSiempre(dt) { for (const s of sistemas) if (s.siempre) correr(s, dt); },
    dibujar(dt, real) { for (const v of vistas) try { if (v.si()) { v.pintar(dt, real); return v; } } catch (e) { falla('vista ' + v.nombre, e); } }, // si una vista falla dibuja la que sigue
    en(evento, f) { (oyentes[evento] = oyentes[evento] || []).push(f); },
    avisar(evento, dato) { for (const f of oyentes[evento] || []) cuidar('evento ' + evento, f, dato); },
    // Prepara los módulos en orden, dándoles lo que pueden usar del juego
    conectar(modulos, mundo) { for (const n in modulos) cuidar('preparar ' + n, () => modulos[n].preparar(mundo)); },
    cuidar, fallas: () => Object.fromEntries(fallas),
    alFallar(f) { alFallar = f; for (const k of fallas.keys()) f(k); }, // a quién contarle cada falla nueva
    // Para buscar qué parte va lenta: Motor.medir(true), jugar un rato y Motor.tiempos()
    medir: v => { midiendo = v; }, tiempos: () => Object.fromEntries(sistemas.map(s => [s.nombre, +(s.ms || 0).toFixed(3)])),
    nombres: () => ({ sistemas: sistemas.map(s => s.nombre), vistas: vistas.map(v => v.nombre) })
  };
})();
