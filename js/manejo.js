'use strict';
// El carácter de cada vehículo: qué se siente al manejarlo. Solo cambia lo que maneja un jugador; los rivales y la policía usan NEUTRO,
// así la dificultad no cambia. La velocidad máxima NO se toca aquí (está en TIPOS): los tiempos del ranking deben seguir siendo justos.
// Un vehículo nuevo: agrega su nombre en QUIEN. Si no está, maneja como «normal».
const Manejo = (() => {
  // vol: qué tan rápido responde el timón · curva: cuánto se pone tieso al ir rápido · gira: giro · pega: agarre · suelta: agarre que queda al girar duro (1 = no derrapa)
  // sale / sigue: empuje al arrancar y ya andando · rueda: cuánto lo frena soltar el gas · freno · pasto: velocidad fuera de la pista · nieve: cuánto le afecta el piso resbaloso (0 a 1)
  // cab / bal: cuánto cabecea y se ladea · res: qué tan dura es la suspensión · amor: qué tan rápido deja de rebotar · cae: cuánto se hunde al caer
  const NEUTRO = { vol: 0, curva: .38, gira: 1, pega: 1, suelta: .45, sale: 1, sigue: 1, rueda: .7, freno: 1, pasto: .5, nieve: 1, cab: 0, bal: 1, res: 90, amor: 9, cae: 0 };
  const E = (ico, dice, q) => ({ ...NEUTRO, vol: 11, cab: .0024, cae: .035, ico, dice, ...q });
  const ESTILOS = {
    normal:     E('🙂', 'Fácil y parejo', {}),
    pesado:     E('🐘', 'Pesado: arranca lento y nada lo para', { vol: 4.2, curva: .5, gira: .94, pega: 1.15, suelta: .85, sale: .5, sigue: 1.22, rueda: .32, freno: .72, nieve: .55, cab: .0036, bal: 2.4, res: 38, amor: 4.5, cae: .03 }),
    furgon:     E('📦', 'Alto: se ladea en las curvas', { vol: 6.5, curva: .44, pega: 1.05, suelta: .65, sale: .76, sigue: 1.12, rueda: .5, freno: .86, nieve: .8, cab: .0034, bal: 2.6, res: 46, amor: 5 }),
    deportivo:  E('🏎️', 'Ágil: responde al instante', { vol: 17, curva: .32, gira: 1.04, pega: 1.08, suelta: .55, sale: 1.14, sigue: .95, rueda: .8, freno: 1.2, nieve: 1.1, cab: .0014, bal: .7, res: 170, amor: 15, cae: .02 }),
    pegado:     E('🧲', 'Pegado al piso: no derrapa', { vol: 22, curva: .2, gira: 1.04, pega: 1.4, suelta: .95, sale: 1, sigue: 1.02, rueda: 1, freno: 1.5, pasto: .38, nieve: 1.35, cab: .0009, bal: .35, res: 260, amor: 20, cae: .012 }),
    monoplaza:  E('🏁', 'De carreras: frena tarde y dobla pegado', { vol: 20, curva: .6, gira: 1, pega: 1.3, suelta: .85, sale: 1.1, sigue: 1.15, rueda: .9, freno: 1.25, pasto: .42, nieve: 1, cab: .0008, bal: .3, res: 280, amor: 22, cae: .01 }),
    resbalon:   E('🧼', 'Resbaloso: ¡derrapa en todas!', { vol: 12, curva: .22, gira: 1.12, pega: .6, suelta: .4, rueda: .55, freno: .9, nieve: .7, bal: 1.6, res: 70, amor: 6 }),
    terreno:    E('🏔️', 'Todoterreno: le gusta el pasto y la nieve', { vol: 9, gira: 1.03, suelta: .5, sale: 1.24, sigue: .9, rueda: .75, pasto: .66, nieve: .15, cab: .0042, bal: 2.1, res: 40, amor: 3.4, cae: .06 }),
    saltarin:   E('🤸', 'Blandito: rebota como un colchón', { vol: 10, gira: 1.04, pega: .92, suelta: .5, rueda: .6, nieve: .9, cab: .005, bal: 2.4, res: 52, amor: 2, cae: .075 }),
    flota:      E('🛸', 'Flota: se desliza suavecito', { vol: 8, curva: .26, gira: 1.1, pega: .5, suelta: .8, sale: 1.05, rueda: .3, freno: .85, pasto: .85, nieve: 0, cab: .003, bal: 2.6, res: 26, amor: 5, cae: .02 }),
    cohete:     E('🚀', 'Cohete: empieza suave y luego ¡zum!', { vol: 10, curva: .46, sale: .62, sigue: 1.34, rueda: .4, freno: .95, suelta: .6, cab: .0036, bal: 1.1, res: 80, amor: 7 }),
    bici:       E('🚲', 'Livianita: gira en un pedacito', { vol: 15, curva: .2, gira: 1.12, suelta: .9, sale: 1.1, rueda: 1, pasto: .8, nieve: .8, bal: 1, res: 140, amor: 10 }),
    patineta:   E('🛹', 'Rueda suavecito y gira en un pedacito', { vol: 13, curva: .18, gira: 1.14, pega: .9, suelta: .8, sale: 1.1, rueda: .55, pasto: .6, nieve: .9, cab: .003, bal: 1, res: 120, amor: 9 }),
    motoneta:   E('🛵', 'Suave: se mete por donde sea', { vol: 13, curva: .28, gira: 1.05, suelta: .8, rueda: .85, bal: .9, res: 110, amor: 8 }),
    moto:       E('🏍️', 'Nerviosa: arranca de una y se acuesta', { vol: 18, curva: .34, gira: 1.06, pega: 1.05, suelta: .8, sale: 1.4, sigue: .88, rueda: .9, freno: 1.2, nieve: 1.2, cab: .004, bal: 1.25, res: 130, amor: 9 }),
    cross:      E('🤘', 'Saltarina: feliz en la tierra', { vol: 15, curva: .3, gira: 1.08, suelta: .45, sale: 1.3, sigue: .9, pasto: .7, nieve: .3, cab: .0055, bal: 1.1, res: 48, amor: 3, cae: .07 }),
    remo:       E('🦢', 'Tranquilo: se deja llevar por el agua', { vol: 3.6, curva: .2, sale: .9, sigue: 1.1, rueda: .3, suelta: .9, cab: .005, bal: 1.4, res: 14, amor: 1.8 }),
    lancha:     E('🌊', 'Saltona: levanta la nariz y vuela', { vol: 8, curva: .3, gira: 1.05, pega: .85, suelta: .6, sale: 1.12, sigue: .95, rueda: .55, cab: .008, bal: 1.35, res: 30, amor: 2.6, cae: .06 }),
    motoagua:   E('💦', 'Traviesa: gira y salpica', { vol: 13, curva: .24, gira: 1.12, pega: .72, suelta: .5, sale: 1.15, sigue: .93, rueda: .8, cab: .007, bal: 1.5, res: 40, amor: 3, cae: .06 }),
    navio:      E('⚓', 'Enorme: hay que girar con tiempo', { vol: 2.2, curva: .3, gira: 1.02, pega: .8, suelta: .95, sale: .55, sigue: 1.2, rueda: .2, freno: .7, cab: .003, bal: 1.3, res: 9, amor: 1.6 })
  };
  const QUIEN = {
    monoplaza: 'mpcondor mptigre mplobo mpzorro mpdelfin mpcolibri mplince mpbuho mpquetzal mppanda mpdragon mpcorona',
    pesado: 'bus doble bomberos limusina tren ballena castillo volqueta mezcladora casarodante', furgon: 'cacharrote van helados ambulancia helado hamburguesa', deportivo: 'yarumosol zumbo tizon tizonrs policia carreras rayo tiburon flecha halcon ciclon gato control guitarra clasico panda', pegado: 'zumbogt nebulon vialactea formula diamante robot lapiz kart relampago',
    resbalon: 'banera pato pizza dino dona trueno', terreno: 'pulgaplaya paramo paramodoble faraon monstruo buggy camioneta cocodrilo cuatri tractor safari excavadora tortuga cangrejo', saltarin: 'cacharrin cama tenis osito pina taco balon pulpo', flota: 'orovia ovni trineo unicornio galaxia abeja nube', cohete: 'cohete dragon caracol pirata cometa avioneta supernova',
    bici: 'bici bmx tandem bicimonte chopper bicidragon', patineta: 'patineta tablon patiburon patinave', motoneta: 'scooter', moto: 'moto', cross: 'cross', remo: 'cisne balsa velero', lancha: 'lancha banana', motoagua: 'motoagua', navio: 'pesquero submarino galeon yate'
  };
  const de = {}; for (const [e, l] of Object.entries(QUIEN)) for (const t of l.split(' ')) de[t] = ESTILOS[e];
  const estilo = t => de[t] || ESTILOS.normal;
  // La suspensión: un resorte que se inclina al acelerar, frenar y girar, y se hunde al caer. Solo es para que se vea; no cambia por dónde va
  function resorte(v, f, dt) {
    const M = estilo(v.tipo), s = v.sus = v.sus || { a: 0, va: 0, b: 0, vb: 0, y: 0, vy: 0, f, giro: 0 }; if (dt <= 0) return s; dt = Math.min(dt, .05); const ac = lim((f - s.f) / dt, -45, 45); s.f = f; s.ac = mezcla(s.ac || 0, v.piso === false ? 0 : ac, suave(9, dt));
    if (v.hundir) { s.vy -= Math.min(v.hundir, 16) * M.cae * 6; v.hundir = 0; } const pasos = dt > .025 ? 2 : 1, h = dt / pasos, q = v.t.barco || v.g.userData.dos ? 0 : -(v.vol ?? v.dir) * lim(f / 26, -1, 1) * -.034 * M.bal;
    for (let i = 0; i < pasos; i++) { s.va += ((-s.ac * M.cab - s.a) * M.res - s.va * M.amor) * h; s.a += s.va * h; s.vb += ((q - s.b) * M.res - s.vb * M.amor) * h; s.b += s.vb * h; s.vy += (-s.y * M.res - s.vy * M.amor) * h; s.y = lim(s.y + s.vy * h, -.24, .3); } return s;
  }
  return { NEUTRO, ESTILOS, QUIEN, estilo, resorte, dice: t => `${estilo(t).ico} ${estilo(t).dice}` };
})();
