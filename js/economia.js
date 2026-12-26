'use strict';
// La economía de Dylandia: cuánto se gana y cuánto cuesta todo. TODO lo nuevo cobra y paga con estas reglas.
// 1. Un minuto de juego paga unas 40 monedas (RITMO), un poco más o menos según el esfuerzo (TIPOS) y la dificultad (DIF).
// 2. Perder siempre paga algo. Repetir lo mismo paga menos, pero nunca cero, y mañana vuelve a pagar completo.
// 3. Después de mucho jugar en un mismo día se gana más despacio (DIA): así descansar no hace perder nada.
// 4. Los diamantes se ganan pensando o logrando algo, nunca por pasar minutos.
// 5. Nada se compra con dinero de verdad, no hay cajas sorpresa pagadas ni apuestas, y a nadie se le quita lo que ya tiene.
// Los premios que se dan una sola vez (niveles, insignias, capítulos, regalos) no pasan por los frenos: usan LOGRO y J.ganar.
//
// Un juego nuevo:   J.ganar(Economia.premio(J.guardado, { que: 'mijuego', tipo: 'habilidad', minutos: 2, dificultad: 1, gano, grupo }));
// Uno con su propia tabla de pago:   J.ganar(Economia.cobra(J.guardado, 'mijuego', monedas));
// Algo nuevo en una tienda: su precio va dentro de una de las BANDAS.
const Economia = (() => {
  const RITMO = 40, DIF = [.8, 1, 1.25, 1.5], PUESTO = [1, .75, .55, .4], GRUPO = 1.25, MINIMO = 5; // DIF: fácil, normal, difícil y experto · PUESTO: del primero al cuarto o más
  const TIPOS = { carrera: 1, pensar: 1.1, habilidad: 1, trabajo: .9, calma: .8, familia: .8, paseo: .5 };
  const REPITE = [1, 1, .85, .7, .55]; // lo que paga la 1.ª, 2.ª, 3.ª… vez del día en el mismo juego
  const DIA = [[2000, 1], [4000, .6], [Infinity, .35]]; // hasta 2000 monedas del día pagan completo; de ahí a 4000, el 60 %
  const RETOS_LLENOS = 8; // los primeros retos del día dan todos sus diamantes; los demás, 1
  const BANDAS = { detalle: [5, 120], comun: [121, 600], raro: [601, 2400], epico: [2401, 7200], leyenda: [7201, 24000] }; // precios: un ratico, una tarde, varios días, semanas, el gran sueño
  const LOGRO = { chico: 2, medio: 5, grande: 10, enorme: 20 }; // diamantes por algo que se logra una sola vez
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), hoy = () => new Date().toLocaleDateString('sv');
  const datos = g => { let d = g.economia; if (!d || typeof d !== 'object' || d.dia !== hoy() || !d.q || typeof d.q !== 'object') d = g.economia = { dia: hoy(), n: 0, q: {}, r: 0 }; return d; };
  // Lo que vale una partida, sin frenos
  const base = ({ tipo, minutos, dificultad = 1, gano = true, puesto = gano ? 0 : 3, grupo = false }) => Math.max(MINIMO, Math.round(RITMO * (TIPOS[tipo] || 1) * lim(minutos, .25, 15) * DIF[lim(dificultad, 0, 3)] * PUESTO[lim(puesto, 0, 3)] * (grupo ? GRUPO : 1)));
  // Aplica los frenos del día a un pago y lo anota. Devuelve lo que se debe dar. Sin `que` no cuenta como repetir (lo que se juega en grupo). `cada`: cuántas cuentan como una (5 peces son una pesca)
  function cobra(g, que, n, cada = 1) {
    if (!(n > 0)) return 0; const d = datos(g), v = que ? d.q[que] = (d.q[que] || 0) + 1 : 1; let falta = n * REPITE[Math.min(Math.ceil(v / cada), REPITE.length) - 1], da = 0;
    for (const [tope, parte] of DIA) { const cabe = Math.min(falta, Math.max(0, tope - d.n)); da += cabe * parte; d.n += cabe; falta -= cabe; if (falta <= 0) break; }
    return Math.max(Math.min(MINIMO, Math.round(n)), Math.round(da));
  }
  const premio = (g, o) => cobra(g, o.que || o.tipo, base(o)), gemas = (g, n) => datos(g).r++ < RETOS_LLENOS ? n : 1;
  const repite = (g, que) => (datos(g).q[que] || 0) > 2; // ¿ya está pagando menos por repetirlo?
  return { RITMO, DIF, PUESTO, TIPOS, REPITE, DIA, RETOS_LLENOS, BANDAS, LOGRO, MINIMO, base, cobra, premio, gemas, repite };
})();
