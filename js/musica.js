'use strict';
// Las canciones de La Disco. Son originales y se tocan nota por nota con instrumentos hechos aquí (guitarra, bajo, piano, acordeón, tambores y un coro).
// Para agregar una canción: una entrada en CANCIONES. La melodía va en corcheas (8 por compás): número = nota de la escala (1 a 7, 8 = el 1 de arriba, 0 = el 7 de abajo), '.' = sigue sonando, '-' = silencio.
const CANCIONES = [
  { nombre: 'Sol en la pista', ico: '☀️', bpm: 112, tono: 60, escala: 'mayor', estilo: 'pop', forma: 'iAABBCAB',
    A: { acordes: [1, 5, 6, 4], mel: ['3 . 3 4 5 . 3 .', '2 . 2 3 2 . 0 .', '1 . 1 2 3 . 1 .', '1 . 1 2 1 . - -', '3 . 3 4 5 . 3 .', '5 . 4 3 2 . 0 .', '1 . 2 3 6 . 3 .', '4 . 3 2 1 . - -'] },
    B: { acordes: [1, 5, 6, 4], coro: true, mel: ['5 . 5 6 5 3 . 1', '2 . 2 3 5 . - -', '6 . 6 7 6 3 . 1', '4 . 4 5 6 . 5 4', '5 . 5 6 8 . 7 6', '7 . 5 . 2 3 2 .', '3 . 3 4 3 1 . 1', '4 . 3 2 1 . - -'] },
    C: { acordes: [4, 5, 6, 6], mel: ['4 . 6 . 8 . 6 .', '5 . 7 . 9 . 7 .', '8 . 6 . 3 . 6 .', '6 . 7 . 8 . - -'] } },
  { nombre: 'Cumbia de la luna', ico: '🌙', bpm: 96, tono: 57, escala: 'menor', estilo: 'cumbia', forma: 'iABABCAB',
    A: { acordes: [1, 1, 5, 5, 5, 5, 1, 1], mel: ['- 1 3 5 5 . 4 3', '5 . 4 3 1 . - -', '- 2 4 5 5 . 4 2', '5 . 4 2 0 . - -', '- 2 4 5 7 . 5 4', '5 4 2 0 2 . - -', '- 0 1 3 5 . 3 1', '3 . 2 . 1 . - -'] },
    B: { acordes: [4, 1, 5, 1], coro: true, mel: ['6 . 6 . 4 . 6 .', '5 . 5 . 3 . - -', '5 . 5 4 2 . 4 .', '3 . 2 . 1 . - -', '8 . 6 . 4 . 6 .', '5 . 8 . 5 3 . -', '7 . 5 4 2 . 0 .', '1 . 1 . 1 . - -'] },
    C: { acordes: [6, 7, 1, 1], mel: ['6 . 8 . 6 8 6 .', '7 . 9 . 7 9 7 .', '8 . 5 . 3 . 5 .', '1 . 3 . 1 . - -'] } },
  { nombre: 'Patio con sabor', ico: '🌴', bpm: 104, tono: 62, escala: 'mayor', estilo: 'patio', forma: 'iAABCABB',
    A: { acordes: [1, 4, 5, 4], mel: ['5 5 . 3 5 . 6 5', '4 4 . 1 4 . 6 4', '5 5 . 2 5 . 7 5', '6 . 4 . 1 . - -', '5 5 . 3 5 . 8 5', '6 6 . 4 6 . 8 6', '7 . 5 . 2 . 5 .', '4 . 1 . 4 . - -'] },
    B: { acordes: [6, 4, 1, 5], coro: true, mel: ['8 . 8 7 6 . 3 .', '6 . 6 5 4 . 1 .', '3 . 3 4 5 . 8 .', '7 . 5 . 5 . - -', '8 . 8 7 6 . 8 .', '6 . 8 . 6 . 4 .', '5 . 3 . 1 . 3 .', '2 . 0 . 2 . - -'] },
    C: { acordes: [2, 5, 1, 6], mel: ['4 . 2 . 6 . 4 .', '5 . 2 . 7 . 5 .', '8 . 5 . 3 . 5 .', '6 . 3 . 1 . - -'] } }
];
// Cada aparato que toca (La Disco, la radio de los carros) es una copia con su propia lista de canciones
const crearMusica = lista => {
  const ESCALAS = { mayor: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10] };
  const semis = (c, n) => ESCALAS[c.escala][((n - 1) % 7 + 7) % 7] + 12 * Math.floor((n - 1) / 7); // nota de la escala → semitonos
  // El quinto acorde de las canciones menores lleva la nota "que quiere volver a casa"
  const acorde = (c, n) => { const r = [n, n + 2, n + 4].map(q => semis(c, q)); if (c.escala === 'menor' && n === 5) r[1]++; return r; };
  const nota = (c, n, ac) => semis(c, n) + (c.escala === 'menor' && ac === 5 && ((n - 1) % 7 + 7) % 7 === 6 ? 1 : 0), hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let C = null, salida = null, eco, ruidoB, cuerdas = null, cual = 0, desde = 0, sig = 0, reloj = null, sonando = false, volumen = 0;

  function montar(ctx, destino) {
    C = ctx; salida = C.createGain(); salida.gain.value = 0; const comp = C.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; salida.connect(comp); comp.connect(destino);
    const R = C.sampleRate, ir = C.createBuffer(2, R * 1.3, R); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); }
    const cv = C.createConvolver(), ge = C.createGain(); cv.buffer = ir; ge.gain.value = .32; eco = C.createGain(); eco.gain.value = 1; eco.connect(cv); cv.connect(ge); ge.connect(salida);
    ruidoB = C.createBuffer(1, R, R); { const d = ruidoB.getChannelData(0); for (let i = 0; i < R; i++) d[i] = Math.random() * 2 - 1; }
    // Cuerda pulsada: un golpe de ruido que da vueltas y se va suavizando, como una guitarra de verdad
    cuerdas = [40, 52, 64, 76].map(m => { const N = Math.round(R / hz(m)), largo = Math.floor(R * 2.2), b = C.createBuffer(1, largo, R), d = b.getChannelData(0); let a = 0; for (let i = 0; i < N; i++) { a = a * .45 + (Math.random() * 2 - 1) * .55; d[i] = a; } for (let i = N; i < largo; i++) d[i] = (d[i - N] * .5 + (i > N ? d[i - N - 1] : 0) * .5) * .9975; let p = 0; for (let i = 0; i < N * 4; i++) p = Math.max(p, Math.abs(d[i])); for (let i = 0; i < largo; i++) d[i] /= p; return { m, b, f: R / (N + .5) }; });
  }
  // ---------- Instrumentos ----------
  const sube = (g, t, v, ataque, dur, suelta) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.setValueAtTime(v, t + Math.max(ataque, dur - suelta)); g.gain.linearRampToValueAtTime(.0001, t + dur); };
  const canal = (e = .25) => { const g = C.createGain(); g.connect(salida); if (e) { const s = C.createGain(); s.gain.value = e; g.connect(s); s.connect(eco); } return g; };
  function cuerda(m, t, dur, v, brillo = 4200, e = .3) { const q = cuerdas.reduce((a, b) => (Math.abs(b.m - m) < Math.abs(a.m - m) ? b : a)), s = C.createBufferSource(), f = C.createBiquadFilter(), g = canal(e); s.buffer = q.b; s.playbackRate.value = hz(m) / q.f; f.type = 'lowpass'; f.frequency.value = brillo; g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + dur * .75); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(g); s.start(t); s.stop(t + dur + .02); }
  function piano(m, t, dur, v) { const o = C.createOscillator(), mo = C.createOscillator(), mg = C.createGain(), g = canal(.35), f = hz(m); o.frequency.value = f; mo.frequency.value = f * 2; mg.gain.setValueAtTime(f * 1.3, t); mg.gain.exponentialRampToValueAtTime(f * .08, t + .5); mo.connect(mg); mg.connect(o.frequency); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + Math.max(.25, dur * 1.3)); o.connect(g); for (const q of [o, mo]) { q.start(t); q.stop(t + Math.max(.25, dur * 1.3) + .02); } }
  function acordeon(m, t, dur, v) { const f = C.createBiquadFilter(), g = canal(.3); f.type = 'lowpass'; f.frequency.value = 2300; f.Q.value = .6; sube(g, t, v, .025, dur, .05); f.connect(g); for (const d of [-7, 7]) { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = d; o.connect(f); o.start(t); o.stop(t + dur + .02); } }
  // Coro: varias voces que cantan "aaa". Los tres filtros imitan la forma de la boca
  function coro(m, t, dur, v) {
    const g = canal(.55), pre = C.createGain(), vib = C.createOscillator(), vg = C.createGain(); vib.frequency.value = 5.3; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(14, t + Math.min(.35, dur)); vib.connect(vg); sube(g, t, v, .05, dur + .06, .09);
    for (const [fr, q, k] of [[760, 7, 1], [1250, 9, .55], [2700, 11, .22]]) { const b = C.createBiquadFilter(), bg = C.createGain(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = q; bg.gain.value = k; pre.connect(b); b.connect(bg); bg.connect(g); }
    for (const d of [-11, 2, 10]) { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = d; vg.connect(o.detune); o.connect(pre); o.start(t); o.stop(t + dur + .1); } vib.start(t); vib.stop(t + dur + .1);
  }
  function golpe(t, f0, f1, dur, v, e = .05) { const o = C.createOscillator(), g = canal(e); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * .45); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); o.start(t); o.stop(t + dur); }
  function soplo(t, tipo, fr, q, dur, v, e = .1) { const s = C.createBufferSource(), f = C.createBiquadFilter(), g = canal(e); s.buffer = ruidoB; f.type = tipo; f.frequency.value = fr; f.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(g); s.start(t, Math.random() * .7); s.stop(t + dur); }
  const bombo = (t, v = 1) => golpe(t, 130, 44, .3, .95 * v), caja2 = (t, v = 1) => { soplo(t, 'bandpass', 1900, .7, .17, .55 * v, .3); golpe(t, 230, 165, .12, .32 * v); }, plato = (t, v = 1, d = .045) => soplo(t, 'highpass', 7800, .7, d, .2 * v), guacharaca = (t, v, d) => soplo(t, 'bandpass', 5200, 1.6, d, .34 * v), conga = (t, alta, v = 1) => golpe(t, alta ? 390 : 250, alta ? 330 : 205, .2, .5 * v, .25), palmas = (t, v = 1) => { for (const k of [0, .012, .026]) soplo(t + k, 'bandpass', 1300, 1.1, .1, .38 * v, .4); };

  // Sintetizador: dos ondas un poco desafinadas y un filtro que se cierra
  function sinte(ms, t, dur, v, corte = 2600, e = .3, ataque = .006, tipo = 'sawtooth', dobles = [-8, 8]) { const f = C.createBiquadFilter(), g = canal(e); f.type = 'lowpass'; f.Q.value = 3; f.frequency.automationRate = 'k-rate'; // calcular el filtro por bloques: mucho más liviano para el teléfono
    f.frequency.setValueAtTime(corte, t); f.frequency.exponentialRampToValueAtTime(Math.max(180, corte * .3), t + dur); sube(g, t, v, ataque, dur, Math.min(.06, dur * .3)); f.connect(g); for (const m of [].concat(ms)) for (const d of dobles) { const o = C.createOscillator(); o.type = tipo; o.frequency.value = hz(m); o.detune.value = d; o.connect(f); o.start(t); o.stop(t + dur + .02); } }
  // Guitarra eléctrica: la raíz y la quinta pasan por un amplificador que las satura
  let curva = null;
  function electrica(ms, t, dur, v, corte = 2600) { if (!curva) { curva = new Float32Array(512); for (let i = 0; i < 512; i++) curva[i] = Math.tanh((i / 255.5 - 1) * 5); } const w = C.createWaveShaper(), f = C.createBiquadFilter(), g = canal(.18); w.curve = curva; f.type = 'lowpass'; f.frequency.value = corte; sube(g, t, v, .008, dur, .05); w.connect(f); f.connect(g); for (const m of ms) { const o = C.createOscillator(), k = C.createGain(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = Math.random() * 8 - 4; k.gain.value = .5; o.connect(k); k.connect(w); o.start(t); o.stop(t + dur + .02); } }

  // ---------- Tocar ----------
  const compases = c => [...c.forma].flatMap(p => (p === 'i' ? [['i', 0], ['i', 1]] : c[p].mel.map((_, k) => [p, k])));
  // Toca una semicorchea: `n` es el número de paso desde que empezó la canción
  function tocar(c, n, t0) {
    const s = 60 / c.bpm / 4, l = compases(c), i = n % 16, [parte, k] = l[Math.floor(n / 16) % l.length], intro = parte === 'i', P = intro ? c.A : c[parte], ac = P.acordes[k % P.acordes.length], notas = acorde(c, ac), base = c.tono, fuerte = i === 0 ? 1 : i % 4 === 0 ? .92 : .8;
    const t = Math.max(C.currentTime, t0 + (i % 4 === 2 && c.estilo === 'patio' ? s * .14 : 0) + (Math.random() - .5) * .008), al2 = () => .9 + Math.random() * .2, ultimo = !intro && k === P.mel.length - 1;
    if (c.estilo === 'pop') {
      if (i % 8 === 0 || (i === 10 && k % 2)) bombo(t); if (i % 8 === 4 && (!intro || k)) { caja2(t); if (parte === 'B') palmas(t, .8); } if (i % 2 === 0) plato(t, (i % 4 === 2 ? 1 : .6) * al2(), i === 14 ? .16 : .045);
      if (!intro) { if ([0, 6, 8, 14].includes(i)) cuerda(base - 24 + (notas[0] > 6 ? notas[0] - 12 : notas[0]) + (i === 14 ? 7 : 0), t, s * 3, .62, 900, 0); if ([0, 3, 6, 10, 12].includes(i)) notas.forEach((q, z) => cuerda(base - 12 + q, t + z * .012, s * 3.4, .17 * al2() * fuerte, 3600)); if (i === 0) notas.forEach(q => piano(base + q, t, s * 14, .055)); }
    } else if (c.estilo === 'cumbia') {
      guacharaca(t, i % 4 === 0 ? 1 : i % 4 === 2 ? .75 : i % 4 === 3 ? .5 : 0.01, i % 4 === 0 ? .12 : .05); if (i % 8 === 0) bombo(t, .8); if (i % 4 === 2) conga(t, true, .8 * al2()); if (i === 7 || i === 14 || i === 15) conga(t, false, .8); if (i === 4 || i === 12) caja2(t, .28);
      if (!intro || k) { if (i === 0) cuerda(base - 24 + notas[0], t, s * 5, .72, 1000, 0); if (i === 6 || i === 10) cuerda(base - 24 + notas[i === 6 ? 1 : 2], t, s * 3, .62, 1000, 0); if (i % 4 === 2) notas.forEach(q => cuerda(base + q, t, s * 1.6, .17 * al2(), 3200)); }
    } else if (c.estilo === 'electro') {
      const q = !!P.calma, bajo = base - 24 + (notas[0] > 6 ? notas[0] - 12 : notas[0]);
      if (!q) { if (i % 4 === 0) golpe(t, 155, 43, .3, 1); if (i % 8 === 4 && (!intro || k)) palmas(t, .9); if (i % 4 === 2) plato(t, 1.1, .11);  if (!intro && i % 4) sinte(bajo + (i % 8 === 7 ? 12 : 0), t, s * .9, .42, 700, 0, .006, 'sawtooth', [0]); }
      else if (k === P.mel.length - 1) { if (i % (i < 8 ? 2 : 1) === 0) caja2(t, .2 + i * .035); if (i === 0) for (let z = 0; z < 8; z++) soplo(t + z * s * 2, 'bandpass', 700 + z * 750, 1.2, s * 2.2, .05 + z * .02, .3); }
      if (i % 4 === 0) sinte(notas.map(z => base + z), t + (q ? 0 : s * .7), s * (q ? 4 : 3.2), q ? .07 : .09, q ? 1500 : 2300, .3, q ? .05 : s * .9, 'sawtooth', [0]); // el acorde "respira" con el bombo
      if (parte === 'B' || q) sinte(base + 12 + notas[[0, 1, 2, 1][i % 4]] + (i % 8 > 3 ? 12 : 0), t, s * .8, .055, 3400, .5, .004, 'square', [0]);
    } else if (c.estilo === 'rock') {
      const bajo = base - 12 + (notas[0] > 7 ? notas[0] - 12 : notas[0]); if (i === 0 || i === 8 || i === 10 || (i === 6 && k % 2)) bombo(t); if (i % 8 === 4) caja2(t, 1.1); if (i % 2 === 0) plato(t, i % 4 ? .7 : 1.1, parte === 'B' ? .13 : .05); if (i === 0 && k === 0) soplo(t, 'highpass', 5200, .6, 1, .32, .3);
      if (!intro || k) { if (i % 2 === 0) { if (i % 4 === 0) cuerda(bajo - 12, t, s * 3.8, .6, 900, 0); if (parte === 'B' ? i % 8 === 0 : true) electrica([bajo, bajo + 7], t, parte === 'B' ? s * 7.6 : s * (i % 4 ? 1.1 : 1.8), .14 * fuerte, parte === 'B' ? 2900 : 1700); } }
    } else if (c.estilo === 'calma') {
      const sw = i % 4 === 2 ? s * .35 : 0; if (i === 0 || i === 10) bombo(t, .6); if (i % 8 === 4) caja2(t, .35); if (i % 2 === 0) plato(t + sw, .35 * al2());
      if (i === 0) { [...notas, semis(c, ac + 6)].forEach((z, y) => piano(base - 12 + z, t + y * .035, s * 15, .075)); cuerda(base - 24 + (notas[0] > 6 ? notas[0] - 12 : notas[0]), t, s * 7, .5, 700, 0); } if (i === 10) cuerda(base - 24 + (notas[0] > 6 ? notas[0] - 12 : notas[0]), t, s * 4, .38, 700, 0);
    } else {
      if (i === 0 || i === 6 || i === 8) bombo(t, i === 6 ? .7 : 1); if (i === 4 || i === 12) { caja2(t, .75); palmas(t, .6); } if (i % 2 === 0) plato(t, .75 * al2()); if ([3, 6, 11, 14].includes(i)) conga(t, i % 2 === 0, .75 * al2());
      if (!intro || k) { if ([0, 3, 6, 10, 12].includes(i)) cuerda(base - 24 + [notas[0], notas[0], notas[2], notas[0], notas[1]][[0, 3, 6, 10, 12].indexOf(i)] - (notas[0] > 6 ? 12 : 0), t, s * 2.4, .62, 1100, 0); if ([2, 6, 8, 11, 14].includes(i)) notas.forEach((q, z) => piano(base + q, t + z * .004, s * 1.8, .085 * al2())); }
    }
    if (ultimo && i >= 12 && c.estilo !== 'calma' && !P.calma) caja2(t, .35 + (i - 12) * .15); // redoble para pasar a la otra parte
    if (intro || i % 2) return;
    const m = P.mel[k].split(' '), x = m[i / 2]; if (x === '.' || x === '-') return; let largo = 1; while (m[i / 2 + largo] === '.') largo++; const M = base + 12 + nota(c, +x, ac), dur = largo * s * 2 * .94;
    if (c.estilo === 'electro') sinte(M, t, Math.max(.16, dur * .9), .15, P.calma ? 2200 : 4200, .5); else if (c.estilo === 'rock') electrica([M], t, dur, .13, 3400); else if (c.estilo === 'calma') piano(M, t, dur * 1.4, .15); else if (c.estilo === 'cumbia') acordeon(M, t, dur, .15); else if (c.estilo === 'pop') cuerda(M, t, Math.max(.35, dur * 1.2), .5, 5200, .45); else { piano(M, t, dur * 1.2, .22); cuerda(M, t, Math.max(.3, dur), .22, 4200, .4); }
    if (P.coro) { coro(M - 12, t, dur, .3); coro(base + notas.reduce((a, b) => (Math.abs(b - (M - base - 16)) < Math.abs(a - (M - base - 16)) ? b : a)), t, dur, .13); }
  }
  function turno() {
    if (!C || !sonando) return; if (C.currentTime - desde > 0 && sig === 0) desde = C.currentTime + .1;
    let c = lista[cual], s = 60 / c.bpm / 4; if (desde + sig * s < C.currentTime - .4) desde = C.currentTime + .05 - sig * s; // la pestaña estuvo dormida
    while (desde + sig * s < C.currentTime + .28) { tocar(c, sig, desde + sig * s); if (++sig >= compases(c).length * 16) { desde += sig * s + .9; sig = 0; cual = (cual + 1) % lista.length; c = lista[cual]; s = 60 / c.bpm / 4; break; } }
  }
  return {
    // Cambia la lista (otra emisora) y empieza por una canción al azar
    poner(l) { lista = l; cual = Math.floor(Math.random() * l.length); sig = 0; if (C) desde = C.currentTime + .15; },
    compases, acorde, nota,
    // v = qué tan fuerte se oye (0 a 1); con 0 deja de tocar
    volumen(v) {
      if (!C) { const a = Sonido.audio(); if (!a || !v) return; montar(a.ctx, a.salida); }
      if (Math.abs(v - volumen) > .01 || (!v && volumen)) { volumen = v; salida.gain.setTargetAtTime(v * .85, C.currentTime, .25); }
      if (v > 0 && !sonando) { sonando = true; sig = 0; desde = C.currentTime + .1; reloj = setInterval(turno, 70); } else if (!v && sonando) { sonando = false; clearInterval(reloj); }
    },
    // En qué golpe va la canción (con decimales): lo usan las luces y los bailarines
    golpe() { return C && sonando ? Math.max(0, C.currentTime - desde) / 60 * lista[cual].bpm : performance.now() / 1000 * 1.8; },
    get cancion() { return lista[cual]; }, get sonando() { return sonando; },
    // Para revisar una canción sin oírla: la toca entera en memoria
    async grabar(n, seg) { const a = [C, salida, eco, ruidoB, cuerdas], o = new OfflineAudioContext(2, 44100 * seg, 44100); montar(o, o.destination); salida.gain.value = .85; const c = lista[n], s = 60 / c.bpm / 4; for (let i = 0; .1 + i * s < seg; i++) tocar(c, i, .1 + i * s); [C, salida, eco, ruidoB, cuerdas] = a; return o.startRendering(); }
  };
};
const Musica = crearMusica(CANCIONES);
