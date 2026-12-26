'use strict';
// La hora del día y las estaciones del mapa principal. Salen del reloj del teléfono: por eso todos ven lo mismo al mismo tiempo.
// Un día del juego dura MINUTOS minutos y cada día es una estación. Solo cambia la ciudad que tenga `vive: true` en CIUDADES.
const Clima = (() => {
  const MINUTOS = 10;
  // Qué parte del día se ve en cada momento: [hasta qué parte del día (0 a 1), hora en que termina]
  const RITMO = [[0, 6], [.3, 12], [.58, 17], [.7, 20], [.95, 29], [1, 30]];
  // [hora, cielo abajo, cielo medio, cielo arriba, mar cerca, mar lejos, niebla, color del sol, fuerza, luz de arriba, luz de abajo, fuerza, qué tan de noche]
  const NOCHE = [0x2f3778, 0x171e55, 0x080c28, 0x2a5aa4, 0x0f2058, 0x2a3166, 0xaab8ff, .55, 0x9aa8ff, 0x5a557f, .9, 1], DIA = [0xcdeefc, 0x66c2fa, 0x2175e0, 0x5ce0db, 0x0f85cc, 0xcdeefc, 0xffe9c2, 1.75, 0xcfe6ff, 0xb59f7c, .72, 0];
  const HORAS = [[0, ...NOCHE], [4.9, ...NOCHE], [6.2, 0xffd3ae, 0xf5b0bd, 0x6f95dc, 0x92dad8, 0x3d90c4, 0xf9d0b8, 0xffbd90, 1.15, 0xffdfd4, 0xa58f92, .72, .12], [8.3, ...DIA], [16.4, ...DIA], [18.2, 0xffc890, 0xff9880, 0x5d63b4, 0xe8b49a, 0x4d72ac, 0xffc296, 0xffa060, 1.25, 0xffd4b6, 0x8d7584, .72, .3], [20, ...NOCHE], [24, ...NOCHE]];
  const ESTACIONES = [
    { id: 'primavera', ico: '🌸', nombre: 'la primavera', dice: '¡Todo florece!', copas: [0xff9ec7, 0xffc2dc, 0x8fd44a, 0x6ccb45, 0xffe3ef], matas: [0x6ccb45, 0xff9ec7, 0x8fd44a], pasto: 0x7ed957, parque: 0x86e05c, acera: 0xd9ccb8, techo: 0xd8d3ca, flores: true, cae: [0xffb3d1, 0xffffff], agarre: 1 },
    { id: 'verano', ico: '☀️', nombre: 'el verano', dice: '¡A la playa!', copas: VERDES, matas: [0x4cb84a, 0x37a35f, 0x6ccb45], pasto: 0x6fc94a, parque: 0x74d64f, acera: 0xd9ccb8, techo: 0xd8d3ca, flores: true, agarre: 1 },
    { id: 'otono', ico: '🍂', nombre: 'el otoño', dice: '¡Caen las hojas!', copas: [0xe8622c, 0xf39a2b, 0xd9402f, 0xf2c23a, 0xb8722f], matas: [0xd98a2b, 0xc9632f, 0xb99a3a], pasto: 0xc2b04c, parque: 0xc8b250, acera: 0xd6c4a6, techo: 0xd2c6b4, flores: false, cae: [0xe8762c, 0xf2b63a], agarre: 1 },
    { id: 'invierno', ico: '❄️', nombre: 'el invierno', dice: '¡Cuidado, la calle resbala!', copas: [0xffffff, 0xe4f2ea, 0xcfe6dc, 0xf3f8fe], matas: [0xffffff, 0xe6eff5], pasto: 0xeef5fc, parque: 0xf3f8fe, acera: 0xe9eff7, techo: 0xffffff, flores: false, nieve: true, agarre: .72 }
  ];
  let fijo = null, puesta = -1, espera = 0, chapa = ''; const A = new THREE.Color(), B = new THREE.Color(), sol0 = SOL.clone();
  const reloj = () => { const d = Date.now() / 60000 / MINUTOS, n = Math.floor(d); return fijo ? [fijo[0], fijo[1]] : [horaDe(d - n), n % 4]; };
  function horaDe(f) { for (let i = 1; i < RITMO.length; i++) if (f <= RITMO[i][0]) { const [a, h] = RITMO[i - 1], [b, k] = RITMO[i]; return (h + (k - h) * (f - a) / (b - a)) % 24; } return 6; }
  const parte = h => h < 5.2 || h >= 19.4 ? ['🌙', 'Noche'] : h < 7.2 ? ['🌅', 'Amanecer'] : h < 12 ? ['🌤️', 'Mañana'] : h < 17 ? ['☀️', 'Tarde'] : ['🌇', 'Atardecer'];
  // Mezcla los colores de dos horas
  function luz(h) { let i = 1; while (HORAS[i][0] < h) i++; const a = HORAS[i - 1], b = HORAS[i], k = (h - a[0]) / (b[0] - a[0]); return a.map((v, n) => n === 0 ? h : [8, 11, 12].includes(n) ? v + (b[n] - v) * k : mezcla2(v, b[n], k)); }
  const mezcla2 = (a, b, k) => { let r = 0; for (const s of [16, 8, 0]) { const p = a >> s & 255, q = b >> s & 255; r |= Math.round(p + (q - p) * k) << s; } return r; };
  function pintarEstacion(e) {
    const E = ESTACIONES[e], T = Ciudad.tema, V = Ciudad.vivo; puesta = e; Object.assign(T, { agarre: E.agarre, nieve: !!E.nieve, pasto: E.pasto, parque: E.parque });
    const tinte = (l, colores) => { for (const m of l) { for (let i = 0; i < m.count; i++) m.setColorAt(i, A.set(colores[(i * 7 + (i >> 2)) % colores.length])); m.instanceColor.needsUpdate = true; } };
    tinte(V.copas, E.copas); tinte(V.arbustos, E.matas); for (const k of ['pasto', 'parque', 'acera', 'techo']) V[k].forEach(m => m.color.set(E[k])); V.flores.forEach(m => { m.count = E.flores ? m.userData.total : 0; }); V.matas.forEach(m => { m.count = E.nieve ? 0 : m.userData.total; });
    nevada.visible = !!E.nieve; caida.visible = !!E.cae; if (E.cae) { caida.material.uniforms.c1.value.copy(rgb(E.cae[0])); caida.material.uniforms.c2.value.copy(rgb(E.cae[1])); }
  }
  function pintarHora(h) {
    const L = luz(h), T = Ciudad.tema, n = L[12]; G.ponerClima({ cielo: L.slice(1, 4), mar: L.slice(4, 6) }); G.clima.noche.value = n; escena.fog.color.set(L[6]); sol.color.set(L[7]); sol.intensity = L[8]; ambiente.color.set(L[9]); ambiente.groundColor.set(L[10]); ambiente.intensity = L[11]; T.noche = n > .5; T.mar = L.slice(4, 6);
    nubes.material.color.copy(A.set(0xffffff).lerp(B.set(0x40407a), n)); nubes.material.emissive.copy(A.set(L[1]).multiplyScalar(.75).lerp(B.set(0x1a1a48), n)); matCarro.envMapIntensity = .72 - .38 * n;
    // El sol sale por un lado y se esconde por el otro; de noche alumbra la luna
    const a = lim((h - 5.4) / 14, 0, 1) * Math.PI, luna = lim(h > 12 ? (h - 19) / 1.2 : (5.6 - h) / .8, 0, 1); SOL.set(Math.cos(a) * .8, .3 + Math.sin(a) * .62, .42).lerp(vLuna, luna).normalize();
    for (const q of Ciudad.vivo.luces) { if (q.m.emissiveMap) { q.m.emissiveIntensity = n; q.m.reflectivity = q.r + (.07 - q.r) * n; } else { q.m.opacity = q.o * n; q.malla.forEach(m => { m.visible = n > .04; }); } }
  }
  const vLuna = new THREE.Vector3(-.35, .75, .4).normalize();
  const caida = G.caida(escena); caida.visible = false;
  function chapita(h, e) { const p = parte(h), t = `${p[0]}${ESTACIONES[e].ico}`; if (t === chapa) return; chapa = t; $('hora').textContent = t; $('hora').setAttribute('aria-label', `${p[1]}, ${ESTACIONES[e].id === 'otono' ? 'otoño' : ESTACIONES[e].id}`); }
  function poner() { const [h, e] = reloj(); pintarEstacion(e); pintarHora(h); chapita(h, e); }
  return {
    ESTACIONES, HORAS, RITMO, horaDe, luz, parte, reloj, texto: () => { const [h, e] = reloj(), p = parte(h); return `${p[0]} ${p[1]} · ${ESTACIONES[e].ico} ${ESTACIONES[e].nombre.split(' ')[1].replace(/^./, c => c.toUpperCase())}`; },
    // Al llegar a un mapa (la llama montarCiudad). En los que no cambian, el sol vuelve a su sitio
    llegar() { caida.visible = false; $('hora').classList.toggle('oculto', !Ciudad.vivo); if (Ciudad.vivo) poner(); else { SOL.copy(sol0); puesta = -1; } },
    paso(dt) {
      if (!Ciudad.vivo || (espera -= dt) > 0) return; espera = .25; const [h, e] = reloj(); if (e !== puesta) { pintarEstacion(e); pintarPlano(); const E = ESTACIONES[e]; if (!carrera) { aviso(`${E.ico} ¡Llegó ${E.nombre}! ${E.dice}`); Sonido.aro(); } } pintarHora(h); chapita(h, e);
    },
    fijar(h, e) { fijo = h == null ? null : [h, e]; if (Ciudad.vivo) poner(); } // para probar: Clima.fijar(21, 3) = noche de invierno; Clima.fijar() vuelve al reloj
  };
})();
guardado.ciudad = 'dilania'; montarCiudad('dilania'); // siempre se empieza en casa; a los otros mapas se va en avión
