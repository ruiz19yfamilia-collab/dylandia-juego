// Todos los sonidos se fabrican aquí con Web Audio: no hay archivos de audio.
const Sonido = (() => {
  let sirenaVol, ctx, salida, salidaM, fuerza = 1, fuerzaM = 1, motor, motorVol, filtro, derrape, ruidoBuf;

  // El iPhone calla la página de dos formas: con el interruptor de silencio (aunque el volumen esté arriba) y al volver de otra aplicación, hasta que haya un toque.
  // Por eso se le pide sonar como un video, se deja andando una pista callada, y cada toque revisa que el sonido siga despierto
  const IPHONE = /iP(hone|ad|od)/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let callada = null, lejos = false;
  function pistaCallada() {
    const n = 4000, v = new DataView(new ArrayBuffer(44 + n * 2)), pon = (i, t) => [...t].forEach((c, k) => v.setUint8(i + k, c.charCodeAt(0))); pon(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); pon(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); pon(36, 'data'); v.setUint32(40, n * 2, true);
    const a = new Audio(URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }))); a.loop = true; a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); a.disableRemotePlayback = true; return a;
  }
  const seguro = p => { if (p && p.catch) p.catch(() => {}); };
  function despierta() {
    if (!ctx || lejos) return; if (ctx.state !== 'running') seguro(ctx.resume()); if (!IPHONE) return; if (!fuerza && !fuerzaM) { if (callada) callada.pause(); return; } // sin volumen no se le quita la música a nadie
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) {} if (!callada) callada = pistaCallada(); if (callada.paused) seguro(callada.play());
  }
  if (typeof addEventListener === 'function') for (const n of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(n, despierta, { capture: true, passive: true });

  function iniciar() {
    if (ctx) { despierta(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    salida = ctx.createGain(); salida.gain.value = .5 * fuerza; salida.connect(ctx.destination); salidaM = ctx.createGain(); salidaM.gain.value = .5 * fuerzaM; salidaM.connect(ctx.destination); // efectos y música van por aparte
    ruidoBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruidoBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    motor = ctx.createOscillator(); motor.type = 'sawtooth'; motor.frequency.value = 50;
    filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 300;
    motorVol = ctx.createGain(); motorVol.gain.value = 0;
    motor.connect(filtro); filtro.connect(motorVol); motorVol.connect(salida); motor.start();

    const so = ctx.createOscillator(), lfo = ctx.createOscillator(), prof = ctx.createGain();
    so.type = 'triangle'; so.frequency.value = 780; lfo.frequency.value = 0.9; prof.gain.value = 190;
    sirenaVol = ctx.createGain(); sirenaVol.gain.value = 0;
    lfo.connect(prof); prof.connect(so.frequency); so.connect(sirenaVol); sirenaVol.connect(salida); so.start(); lfo.start();

    const s = ctx.createBufferSource(); s.buffer = ruidoBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 3;
    derrape = ctx.createGain(); derrape.gain.value = 0;
    s.connect(f); f.connect(derrape); derrape.connect(salida); s.start(); despierta();
  }

  function nota(frec, dur, tipo = 'square', vol = 0.15, retraso = 0, hasta = frec) {
    if (!ctx) return;
    const t = ctx.currentTime + retraso, o = ctx.createOscillator(), g = ctx.createGain();
    const v = 0.95 + Math.random() * 0.1;
    o.type = tipo;
    o.frequency.setValueAtTime(frec * v, t);
    o.frequency.exponentialRampToValueAtTime(hasta * v, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(salida); o.start(t); o.stop(t + dur);
  }

  function ruido(dur, frec, vol) {
    if (!ctx) return;
    const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruidoBuf; f.type = 'lowpass'; f.frequency.value = frec * (0.9 + Math.random() * 0.2);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(salida); s.start(t); s.stop(t + dur);
  }

  return {
    iniciar,
    // De 0 a 1: efectos y música (los cambia Configuración)
    volumenes(e, m) { fuerza = e; fuerzaM = m; if (salida) { salida.gain.value = .5 * e; salidaM.gain.value = .5 * m; } },
    audio: () => ctx && { ctx, salida: salidaM }, // para musica.js
    pausar(v) { lejos = v; if (!ctx) return; if (v) { seguro(ctx.suspend()); if (callada) callada.pause(); } else despierta(); },
    // rev: 0..1, patina: 0..1
    motor(encendido, rev, patina, agudo) { // agudo: los monoplazas suenan más finito y con más cambios
      if (!ctx) return;
      const t = ctx.currentTime, marcha = (rev * (agudo ? 6.999 : 3.999)) % 1, k = agudo ? 2.5 : 1;
      motor.frequency.setTargetAtTime((45 + rev * 70 + marcha * 45) * k, t, agudo ? .035 : .06);
      filtro.frequency.setTargetAtTime((250 + rev * 900) * (agudo ? 1.5 : 1), t, 0.08);
      motorVol.gain.setTargetAtTime(encendido ? 0.1 + rev * 0.06 : 0, t, 0.08);
      derrape.gain.setTargetAtTime(patina * 0.25, t, 0.05);
    },
    moneda() { nota(988, 0.08); nota(1319, 0.25, 'square', 0.13, 0.07); },
    mordisco() { ruido(.09, 1900, .35); setTimeout(() => ruido(.07, 1300, .28), 90); },
    resbala() { nota(1100, .42, 'sine', .22, 0, 260); nota(150, .16, 'triangle', .35, .4, 70); }, // cuando alguien se resbala
    boing(k = 1) { nota(190, .1, 'triangle', .3 * k, 0, 420); nota(420, .28, 'sine', .28 * k, .08, 170); },
    salto() { nota(280, 0.2, 'sine', 0.3, 0, 620); },
    puerta() { ruido(0.12, 500, 0.9); nota(110, 0.1, 'triangle', 0.4, 0.02, 60); },
    sirena(v) { if (ctx) sirenaVol.gain.setTargetAtTime(v * 0.2, ctx.currentTime, 0.15); },
    choque(f, k = 1) { ruido(0.3, 900, Math.min(1, 0.3 + f) * k); nota(90, 0.2, 'triangle', 0.4 * k, 0, 40); if (f > 0.12) { ruido(0.12, 5000, 0.5 * k); nota(1900, 0.18, 'square', 0.05 * k, 0.01, 700); } },
    estrella() { nota(880, 0.12, 'square', 0.16); nota(660, 0.12, 'square', 0.16, 0.12); nota(880, 0.2, 'square', 0.16, 0.24); },
    pito(tipo) {
      if (tipo === 'helados') [659, 784, 880, 784, 659, 523, 587, 659].forEach((n, i) => nota(n, 0.3, 'sine', 0.3, i * 0.18));
      else if (tipo === 'dino') { nota(170, 0.9, 'sawtooth', 0.35, 0, 55); nota(230, 0.8, 'square', 0.12, 0.05, 70); ruido(0.8, 700, 0.5); }
      else if (tipo === 'cohete') { ruido(1, 2200, 0.7); nota(200, 0.9, 'sawtooth', 0.12, 0, 1100); }
      else if (tipo === 'policia') for (let i = 0; i < 4; i++) { nota(650, 0.28, 'triangle', 0.3, i * 0.5, 950); nota(950, 0.25, 'triangle', 0.3, i * 0.5 + 0.25, 650); }
      else if (RUEDITAS.includes(tipo)) [0, .13, .26].forEach(t => nota(2093, .3, 'sine', .28, t));
      else if (DOS_RUEDAS.includes(tipo)) { nota(620, .22, 'square', .12); nota(620, .22, 'square', .12, .28); }
      else if (tipo === 'bus' || tipo === 'doble') { nota(233, .7, 'sawtooth', .2); nota(294, .7, 'sawtooth', .18); }
      else { nota(392, 0.4, 'sawtooth', 0.13); nota(494, 0.4, 'sawtooth', 0.13); }
    },
    bocina(id) {
      const s = (l, tipo = 'triangle', v = .3, largo = .16) => l.forEach(([n, t, f]) => nota(n, largo, tipo, v, t, f));
      ({ orquesta: () => { s([[392, 0], [523, .14], [659, .28], [784, .42], [659, .6], [1047, .76]], 'triangle', .3, .2); s([[196, 0], [262, .28], [330, .6], [392, .76]], 'sawtooth', .08, .4); }, pato: () => s([[520, 0, 330], [560, .2, 340]], 'sawtooth', .2), perro: () => s([[420, 0, 200], [440, .22, 190]], 'sawtooth', .24, .13), vaca: () => { nota(150, .9, 'sawtooth', .24, 0, 118); nota(226, .8, 'triangle', .2, .04, 176); }, tren: () => [0, .55].forEach(t => [440, 554, 659].forEach(n => nota(n, t ? .7 : .35, 'square', .07, t))), robot: () => s([[700, 0], [350, .1], [900, .2], [500, .3], [1200, .4]], 'square', .12, .09), fiesta: () => s([[523, 0], [659, .1], [784, .2], [1047, .3], [784, .42], [1047, .52]], 'square', .13, .15), ovni: () => { nota(300, .8, 'sine', .3, 0, 1400); nota(1400, .7, 'sine', .22, .6, 260); }, cancion: () => s([[392, 0], [392, .16], [440, .32], [392, .48], [523, .64], [494, .84]], 'triangle', .34, .2), rey: () => s([[392, 0], [392, .15], [392, .3], [523, .45], [659, .75], [784, 1.05]], 'sawtooth', .16, .3), timbre: () => s([[1568, 0], [1568, .22]], 'sine', .3, .5), resorte: () => { nota(160, .3, 'triangle', .35, 0, 620); nota(620, .35, 'triangle', .3, .28, 200); nota(240, .25, 'triangle', .22, .62, 480); }, gallo: () => { nota(620, .14, 'sawtooth', .16, 0, 760); nota(760, .14, 'sawtooth', .16, .17, 640); nota(700, .2, 'sawtooth', .18, .34, 980); nota(980, .6, 'sawtooth', .18, .54, 520); }, barco: () => { nota(98, 1.3, 'sawtooth', .26); nota(147, 1.3, 'sawtooth', .16); nota(196, 1.2, 'square', .06, .05); }, elefante: () => { nota(300, .3, 'sawtooth', .2, 0, 560); nota(560, .7, 'sawtooth', .2, .28, 380); nota(850, .6, 'square', .05, .3, 600); }, nave: () => { nota(1200, .25, 'sine', .25, 0, 300); nota(300, .5, 'sine', .28, .25, 1700); nota(1700, .4, 'sine', .18, .7, 1500); }, banda: () => { s([[392, 0], [523, .18], [523, .36], [659, .54], [587, .72], [523, .9], [784, 1.1]], 'square', .13, .17); [0, .36, .72, 1.1].forEach(t => nota(95, .16, 'triangle', .45, t, 55)); }, magia: () => s([[1047, 0], [1319, .08], [1568, .16], [2093, .24], [1760, .4], [2093, .5], [2637, .6]], 'sine', .22, .32), taxi: () => { s([[494, 0], [494, .14]], 'square', .13, .11); s([[523, .34], [659, .48], [784, .62], [1047, .76], [784, .92], [1047, 1.06]], 'triangle', .32, .17); } }[id] || (() => {}))();
    },
    compra() { [784, 988, 1175, 1568].forEach((n, i) => nota(n, i === 3 ? 0.5 : 0.12, 'square', 0.15, i * 0.09)); },
    no() { nota(200, 0.15, 'triangle', 0.35); nota(150, 0.25, 'triangle', 0.35, 0.13); },
    animal(e) { if (e === 'perro' || e === 'zorro') { nota(420, .1, 'sawtooth', .2, 0, 200); nota(440, .12, 'sawtooth', .2, .2, 190); } else if (e === 'gato') nota(620, .45, 'triangle', .3, 0, 380); else if (e === 'dino') nota(190, .5, 'sawtooth', .25, 0, 80); else if (e === 'cerdito') { nota(210, .12, 'sawtooth', .2, 0, 150); nota(230, .15, 'sawtooth', .2, .16, 140); } else [0, .11, .22].forEach(t => nota(1500, .08, 'sine', .22, t, 2100)); },
    avion(seg) { nota(70, seg, 'sawtooth', .16, 0, 190); nota(420, seg, 'sine', .06, 0, 1300); },
    tono(k) { nota([262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047][Math.min(10, k)], .28, 'triangle', .28); },
    campana(i) { const f = [523, 587, 659, 698, 784, 880, 988, 1047][i] || 523; nota(f, 1.3, 'sine', .34); nota(f * 2.76, .5, 'sine', .08); nota(f * 5.4, .2, 'sine', .04); },
    foto() { ruido(.06, 4200, .7); setTimeout(() => ruido(.08, 2600, .6), 110); },
    llave() { nota(900 + Math.random() * 300, .05, 'square', .12); nota(2300, .04, 'sine', .1, .03); },
    chicle() { nota(300, .25, 'sine', .4, 0, 90); nota(160, .3, 'sine', .35, .16, 420); },
    tambor() { for (let i = 0; i < 9; i++) nota(120, .09, 'triangle', .25 + i * .02, i * .07, 70); nota(82, .9, 'sawtooth', .3, .68, 60); nota(164, .8, 'square', .14, .68, 120); },
    reja() { ruido(.5, 3800, .8); nota(1450, .5, 'square', .07, 0, 900); nota(2170, .6, 'triangle', .14, .02, 1900); nota(70, .4, 'triangle', .5, 0, 40); },
    gesto(t) { if (t === 'frase') { nota(620, .08, 'triangle', .3); nota(820, .1, 'triangle', .3, .08); } else nota(500, .16, 'sine', .35, 0, 1000); },
    publico(k = 1) { if (!ctx) return; const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruidoBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = .7; g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.35 * k, t + .5); g.gain.linearRampToValueAtTime(.001, t + 3.2); s.connect(f); f.connect(g); g.connect(salida); s.start(t); s.stop(t + 3.3); for (let i = 0; i < 6; i++) nota(700 + Math.random() * 700, .35, 'sine', .05 * k, .2 + Math.random() * 1.8, 1500); },
    melodia(l) { for (const [f, t, d] of l) nota(f, d * 1.25, 'triangle', .3, t); }, // [[frecuencia, cuándo, cuánto]…]
    aro() { nota(660, 0.1, 'triangle', 0.35); nota(990, 0.2, 'triangle', 0.35, 0.08); },
    bip(fin) { nota(fin ? 880 : 440, fin ? 0.6 : 0.2, 'square', 0.18); },
    fanfarria() { [523, 659, 784, 1047, 784, 1047].forEach((n, i) => nota(n, i === 5 ? 0.7 : 0.16, 'square', 0.16, i * 0.14)); },
    final() { [523, 587, 659, 784].forEach((n, i) => nota(n, 0.25, 'triangle', 0.3, i * 0.16)); }
  };
})();
