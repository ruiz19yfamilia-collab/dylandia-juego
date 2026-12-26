'use strict';
// 🎺 La banda del Gran Torneo: música original hecha aquí mismo, sin archivos de audio.
// Todo va por frases. Una frase dura exactamente lo que se le pida: así la melodía de la luz verde termina justo cuando el robot se voltea.
// Una canción: base (nota más baja, en MIDI), escala, melodía, bajo (grados de la escala; null es silencio) y golpes por frase. «timbre» es el sonido de la melodía.
const CANCIONES_T = {
  // Un porro alegre inventado para Dylandia: sube, baja y remata con dos golpecitos
  verde: { base: 67, escala: [0, 2, 4, 5, 7, 9, 11], timbre: 'square', melodia: [4, null, 6, 7, 9, 7, 6, null, 8, 6, 5, 3, 4, null, 11, 11], bajo: [0, null, 4, null, 3, null, 4, 4], bombo: 4, palmas: [2, 6, 10, 13, 14, 15] },
  galleta: { base: 72, escala: [0, 2, 4, 7, 9], timbre: 'triangle', compas: 4.4, melodia: [0, null, 3, null, 2, null, null, 4, 3, null, 1, null, 2, null, null, null], bajo: [0, null, null, 2, 1, null, null, 3], bombo: 0, palmas: [] },
  cuerda: { base: 57, escala: [0, 2, 3, 5, 7, 8, 10], timbre: 'sawtooth', compas: 2.6, melodia: [0, 0, null, 4, null, 0, 3, null, 0, 0, null, 6, 4, null, 3, 2], bajo: [0, 0, 5, 5, 3, 3, 4, 4], bombo: 8, palmas: [4, 12] },
  canicas: { base: 69, escala: [0, 3, 5, 7, 10], timbre: 'triangle', compas: 3.8, melodia: [0, null, 2, 3, null, 2, null, null, 4, null, 3, 1, null, 0, null, null], bajo: [0, null, 3, null, 2, null, 1, null], bombo: 2, palmas: [7, 15] },
  puente: { base: 64, escala: [0, 2, 3, 7, 9], timbre: 'sine', compas: 4, melodia: [0, null, null, 2, null, null, 4, null, 3, null, null, 1, null, null, 2, null], bajo: [0, null, 0, null, 3, null, 2, null], bombo: 4, palmas: [] },
  grupos: { base: 72, escala: [0, 2, 4, 5, 7, 9, 11], timbre: 'square', melodia: [0, 2, 4, 7, 6, 4, 2, 4, 5, 3, 1, 5, 4, 2, 0, null], bajo: [0, 4, 0, 4, 3, 5, 4, 4], bombo: 4, palmas: [2, 6, 10, 14] },
  corre: { base: 62, escala: [0, 2, 3, 5, 7, 8, 11], timbre: 'square', compas: 1.7, melodia: [0, null, 0, 1, 2, null, 1, null, 0, null, 0, 1, 4, null, 2, null], bajo: [0, 0, 0, 0, 5, 5, 4, 4], bombo: 8, palmas: [3, 7, 11, 15] },
  lazo: { base: 65, escala: [0, 2, 4, 7, 9], timbre: 'triangle', melodia: [0, null, 2, null, 3, null, 4, 3, 5, null, 4, null, 3, 2, null, 7], bajo: [0, null, 2, null, 3, null, 4, 5], bombo: 4, palmas: [12, 14] },
  final: { base: 60, escala: [0, 2, 3, 5, 7, 8, 10], timbre: 'sawtooth', compas: 2.4, melodia: [0, null, 4, 3, 4, null, 7, null, 6, 5, 4, null, 2, 3, 4, null], bajo: [0, 0, 0, 5, 5, 3, 4, 4], bombo: 8, palmas: [4, 12, 14] },
  pintura: { base: 65, escala: [0, 2, 4, 7, 9], timbre: 'square', compas: 2.7, melodia: [0, 2, null, 3, 4, null, 3, 2, 0, null, 5, 4, 3, null, 2, null], bajo: [0, 0, 3, 3, 1, 1, 4, 4], bombo: 4, palmas: [2, 6, 10, 14, 15] },
  globo: { base: 70, escala: [0, 2, 4, 6, 7, 9, 11], timbre: 'triangle', compas: 3.4, melodia: [0, null, 1, null, 2, null, 3, null, 4, null, 3, 4, 5, null, null, 2], bajo: [0, null, 4, null, 1, null, 4, null], bombo: 2, palmas: [4, 12] },
  baile: { base: 60, escala: [0, 3, 5, 7, 10], timbre: 'sawtooth', compas: 2.1, melodia: [0, null, 0, 2, null, 3, null, 2, 4, null, 3, null, 2, 0, null, 1], bajo: [0, 5, 0, 5, 3, 8, 4, 9], bombo: 4, palmas: [4, 12] },
  plato: { base: 63, escala: [0, 2, 4, 5, 7, 9, 10], timbre: 'square', compas: 3, melodia: [0, null, 2, 4, null, 6, 5, null, 4, null, 2, 1, null, 2, null, null], bajo: [0, 4, 0, 4, 3, 5, 4, 1], bombo: 4, palmas: [6, 14] },
  colores: { base: 68, escala: [0, 2, 4, 5, 7, 9, 11], timbre: 'square', compas: 2.4, melodia: [0, 4, 2, 4, 1, 4, 2, null, 5, null, 4, 3, 2, null, 4, null], bajo: [0, 0, 4, 4, 3, 3, 4, 4], bombo: 4, palmas: [3, 7, 11, 15] },
  resortera: { base: 67, escala: [0, 2, 4, 5, 7, 9, 11], timbre: 'triangle', compas: 2.6, melodia: [4, null, 4, 5, 6, null, 7, null, 5, null, 5, 6, 4, null, 2, null], bajo: [0, 2, 4, 2, 3, 5, 4, 4], bombo: 2, palmas: [4, 12, 14] },
  podio: { base: 67, escala: [0, 2, 4, 5, 7, 9, 11], timbre: 'square', compas: 3, melodia: [4, 4, 4, 7, null, 9, 8, 7, 4, null, 5, 6, 7, null, 11, null], bajo: [0, 0, 3, 3, 4, 4, 0, 0], bombo: 4, palmas: [2, 6, 10, 14] }
};
const Banda = (() => {
  let G2 = null, fondo = null, sig = 0, ruido = null; const hz = m => 440 * 2 ** ((m - 69) / 12), grado = (c, n) => c.base + 12 * Math.floor(n / c.escala.length) + c.escala[((n % c.escala.length) + c.escala.length) % c.escala.length];
  // Todo lo que suena pasa por un volumen propio, para poder callar la frase de golpe
  function mesa() { const a = Sonido.audio(); if (!a || a.ctx.state !== 'running') return null; if (!G2) { const g = a.ctx.createGain(), f = a.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 5200; g.connect(f); f.connect(a.salida); G2 = { g, C: a.ctx }; } return G2; }
  function nota(M, t, frec, dur, tipo, vol, hasta) { const o = M.C.createOscillator(), g = M.C.createGain(); o.type = tipo; o.frequency.setValueAtTime(frec, t); if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(M.g); o.start(t); o.stop(t + dur + .02); }
  function soplo(M, t, frec, dur, vol) { if (!ruido) { ruido = M.C.createBuffer(1, M.C.sampleRate * .3, M.C.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = M.C.createBufferSource(), f = M.C.createBiquadFilter(), g = M.C.createGain(); s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = frec; f.Q.value = .8; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f); f.connect(g); g.connect(M.g); s.start(t); s.stop(t + dur + .02); }
  // Toca una frase completa en «dura» segundos. apura: de 0 a 1, cuánto se acelera hacia el final
  function escribe(M, c, t0, dura, apura = 0) {
    const cu = k => t0 + dura * (apura ? k * (1 - apura) + apura * (1 - (1 - k) ** 1.6) : k), N = c.melodia.length, paso = dura / N;
    c.melodia.forEach((n, i) => { if (n !== null) { const m = grado(c, n); nota(M, cu(i / N), hz(m), paso * 1.7, c.timbre, c.timbre === 'triangle' || c.timbre === 'sine' ? .26 : .095); if (i % 4 === 0) nota(M, cu(i / N), hz(m - 12), paso * 1.6, 'triangle', .1); } });
    c.bajo.forEach((n, i) => { if (n !== null) nota(M, cu(i / c.bajo.length), hz(grado(c, n) - 24), dura / c.bajo.length * .9, 'triangle', .34); });
    for (let i = 0; i < c.bombo; i++) nota(M, cu(i / c.bombo), 125, .16, 'sine', .5, 46); for (const i of c.palmas) soplo(M, cu(i / N), 1700, .09, .24); for (let i = 0; i < N; i += 2) soplo(M, cu(i / N), 7600, .035, c.bombo ? .09 : .04);
  }
  function calla() { fondo = null; if (!G2) return; const { g, C } = G2, v = g; v.gain.cancelScheduledValues(C.currentTime); v.gain.setTargetAtTime(0, C.currentTime, .025); setTimeout(() => { try { v.disconnect(); } catch (e) { /* ya estaba suelto */ } }, 200); G2 = null; }
  return {
    CANCIONES_T, grado,
    // Una sola frase, que dura lo que se pida (luz verde, carrusel, cada vuelta del lazo)
    frase(id, dura, apura = 0) { calla(); const M = mesa(); if (M && dura > .4) escribe(M, CANCIONES_T[id], M.C.currentTime + .03, dura, apura); },
    // Una canción que se repite hasta que se calle
    fondo(id) { if (fondo && fondo.id === id) return; calla(); fondo = { id, vel: 1 }; sig = 0; }, velocidad(v) { if (fondo) fondo.vel = v; },
    // Tensión de la luz roja: dos latidos suaves cada segundo
    latido() { calla(); fondo = { id: 'latido', vel: 1 }; sig = 0; },
    calla, get suena() { return fondo ? fondo.id : ''; },
    paso() { if (!fondo) return; const M = mesa(); if (!M) return; const t = M.C.currentTime; if (sig < t) sig = t + .05; if (sig - t > .25) return; if (fondo.id === 'latido') { nota(M, sig, 78, .16, 'sine', .5, 42); nota(M, sig + .24, 66, .18, 'sine', .36, 38); sig += .95; return; } const c = CANCIONES_T[fondo.id], d = c.compas / fondo.vel; escribe(M, c, sig, d); sig += d; }
  };
})();
