'use strict';
// Las etapas antes de un Gran Premio: votar el circuito → elegir carro → mejorarlo. 60 segundos cada una.
// Este archivo lo usan igual el servidor (con amigos) y el navegador (jugando solo). No toca la pantalla ni la red.
const Fases = (() => {
  const LISTA = ['votar', 'carro', 'mejora'], SEGUNDOS = 60;
  const dificultad = d => [0, 1, 2, 3].includes(d) ? d : 1; // qué tan buenos son los rivales (DIFICULTAD, en pilotos.js)
  const crear = (opciones, ahora, segundos = SEGUNDOS, dif = 1) => ({ dif: dificultad(dif), i: 0, segundos, fin: ahora + segundos * 1000, opciones, votos: {}, listos: [], pista: null });
  function votar(g, id, p) { if (g.i !== 0 || !g.opciones.includes(p) || g.listos.includes(id)) return false; g.votos[id] = p; return true; }
  function listo(g, id) { if (g.listos.includes(id) || (g.i === 0 && !g.votos[id])) return false; g.listos.push(id); return true; }
  // Gana el más votado; si hay empate (o nadie votó) decide la suerte
  function ganador(g, jug, suerte) {
    const n = {}; for (const id of jug) if (g.votos[id]) n[g.votos[id]] = (n[g.votos[id]] || 0) + 1;
    const top = Math.max(0, ...Object.values(n)), l = top ? Object.keys(n).filter(k => n[k] === top) : g.opciones; return l[Math.floor(suerte() * l.length)];
  }
  // Pasa a la etapa siguiente si se acabó el tiempo o si todos están listos. Devuelve 'cambio', 'arranca' o null
  function paso(g, jug, ahora, suerte = Math.random) {
    if (ahora < g.fin && !(jug.length && jug.every(id => g.listos.includes(id)))) return null;
    if (g.i === 0) g.pista = ganador(g, jug, suerte);
    g.i++; g.listos = []; g.fin = ahora + g.segundos * 1000; return g.i < LISTA.length ? 'cambio' : 'arranca';
  }
  const ver = (g, ahora) => ({ fase: LISTA[g.i], queda: Math.max(0, g.fin - ahora), votos: g.votos, listos: g.listos, pista: g.pista, dif: g.dif });
  return { LISTA, SEGUNDOS, dificultad, crear, votar, listo, paso, ver };
})();
if (typeof module !== 'undefined') module.exports = Fases;
