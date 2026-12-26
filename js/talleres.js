'use strict';
// Concesionarios (donde se compran los vehículos) y talleres (donde se arreglan, mejoran y pintan). Son lugares de la ciudad: no hay botón de tienda.
// Para agregar otro: una línea en LUGARES (lugares.js) con su cuadra y otra en SITIOS. La cuadra no puede ser parque, plaza ni refugio en ninguna ciudad (pruebas/revisar.js lo revisa).
const VENDE = { // qué vehículos vende cada concesionario
  barcos: q => !!TIPOS[q.tipo].barco, // en el puerto de Archipiélago Azul (mapas.js)
  ruedas: q => RUEDITAS.includes(q.tipo), // en Ruedalandia (ruedas.js)
  motos: q => DOS_RUEDAS.includes(q.tipo) && !RUEDAS[q.tipo], lujo: q => !VENDE.barcos(q) && !DOS_RUEDAS.includes(q.tipo) && (!!UNICOS[q.tipo] || q.precio >= 700), carros: q => !DOS_RUEDAS.includes(q.tipo) && !VENDE.lujo(q) && !VENDE.barcos(q)
};
const Talleres = (() => {
  const SITIOS = {
    carros: { tipo: 'carros', color: 0x2f7bff, muestra: [['camioneta', 0x2fbf71], ['taxi', 0xffc91f], ['mezcladora', 0xff8c42]] },
    motos: { tipo: 'carros', color: 0x2fbf71, muestra: [['cross', 0x2fbf71], ['bici', 0xee4266], ['moto', 0xe5162c]] },
    lujo: { tipo: 'carros', color: 0x8f4fe8, muestra: [['supernova', 0x3a1f6b], ['ciclon', 0x14c8ff], ['flecha', 0xb6f01e]] },
    taller: { tipo: 'taller', color: 0xff8c42 }, taller2: { tipo: 'taller', color: 0xee4266 }
  };
  let vitrina = [];
  function construir({ H, malla, letrero, locales, centro, cil }) { // la llama Lugares.construir
    vitrina = []; const { g } = H, y = .2, css3 = c => '#' + c.toString(16).padStart(6, '0');
    for (const [k, q] of Object.entries(SITIOS)) {
      const L = LUGARES[k], [x, z] = centro(L.cuadra), c = q.color; L.x = x; L.z = z + 14; // la marca del mapa queda en la entrada
      const rot = (texto, X, Y, Z, w, h, giro = 0) => { const l = letrero(texto, css3(c), w, h); l.position.set(x + X, Y, z + Z); l.rotation.y = giro; g.add(l); };
      const muro = (x0, x1, z0, z1, alto) => Ciudad.edificios.push({ x0: x + x0, x1: x + x1, z0: z + z0, z1: z + z1, alto });
      // Patio de asfalto con la zona amarilla para entrar, también manejando
      const p = [caja(43, .08, 43, 0, .04, 0, q.tipo === 'taller' ? 0x8b93a5 : 0xdfe5f0, null, -1), caja(11, .06, 8, 0, .09, 3, 0xffd23f, null, -1), caja(10, .08, 7, 0, .09, 3, 0x4a5163, null, -1)]; for (let i = 0; i < 3; i++) for (const s of [-1, 1]) p.push(caja(1.9, .05, .5, s * .7, .15, 5 - i * 1.5, 0xffd23f, [0, s * -.6, 0], -1));
      for (const X of [-20, 20]) for (let i = 0; i < 4; i++) p.push(cil(.07, .07, 4, X, 2, -14 + i * 10, 0xffffff, 6), caja(1.6, .9, .06, X + .8, 3.5, -14 + i * 10, [0xee4266, 0xffd23f, 0x3a86ff, 0x2fbf71][i], null, -1));
      if (q.tipo === 'carros') {
        p.push(caja(32, .5, 13, 0, 7.6, -13, c, null, .15), caja(31, .3, 12, 0, 7.95, -13, 0xffffff, null, .1), caja(31, 7.4, .4, 0, 3.7, -19, 0xf6f8fc, null, -1), caja(31, .5, 12, 0, .2, -13, 0xffffff, null, -1)); for (const X of [-15.4, -8, 8, 15.4]) p.push(cil(.28, .28, 7.4, X, 3.7, -7.2, 0xffffff)); // techo sobre columnas
        for (const s of [-1, 1]) p.push(caja(.4, 7.4, 12, s * 15.4, 3.7, -13, 0xbfe0f5, null, -1), caja(7.2, 4.8, .15, s * 11.7, 2.9, -7.2, 0xbfe0f5, null, -1)); p.push(caja(4, 1.2, 1.4, 0, 1, -15, c, null, .15), caja(4.4, .2, 1.8, 0, 1.7, -15, 0xffffff, null, -1)); muro(-15.8, 15.8, -19.4, -7, 8);
        q.muestra.forEach(([t, color], i) => { const X = (i - 1) * 13, Z = i === 1 ? 15 : 8, m = crearCarro(t, color); p.push(cil(3.6, 3.8, .5, X, .3, Z, 0xffffff, 32), cil(3.2, 3.2, .1, X, .56, Z, c, 32)); m.position.set(x + X, y + .62, z + Z); g.add(m); vitrina.push(m); Ciudad.arboles.push({ x: x + X, z: z + Z, r: 3.7, alto: 3 }); });
        rot(L.nombre.toUpperCase(), 0, 9.6, -6.6, 22, 3.2); rot(L.nombre.toUpperCase(), 0, 9.6, -19.6, 22, 3.2, Math.PI);
      } else {
        p.push(caja(30, .6, 14, 0, 7.4, -13, c, null, .15), caja(30, 7, .5, 0, 3.6, -19.6, 0xe9edf5, null, -1), caja(.5, 7, 13.4, -14.8, 3.6, -13, 0xe9edf5, null, -1), caja(.5, 7, 13.4, 14.8, 3.6, -13, 0xe9edf5, null, -1), caja(.5, 7, 13.4, 5, 3.6, -13, 0xe9edf5, null, -1), caja(9.8, 7, .5, 9.9, 3.6, -6.4, 0xe9edf5, null, -1), caja(5, 2.6, .2, 11, 3.4, -6.1, 0x3d6ea8, null, -1), caja(1.8, 3.4, .2, 6.9, 1.8, -6.1, 0x7a4a32, null, -1));
        for (const X of [-10, 0]) { p.push(caja(6.4, .1, 11, X, .12, -12.6, 0x5c6478, null, -1)); for (const s of [-1, 1]) p.push(caja(.5, 4.4, .7, X + s * 2.9, 2.2, -13, 0xffd23f, null, -1), caja(.7, .16, 5.4, X + s * 1, i2(X), -13, 0x3b4157, null, -1)); }
        for (let i = 0; i < 3; i++) for (let j = 0; j < 4 - i; j++) p.push({ g: new THREE.TorusGeometry(.62, .3, 8, 18), r: [Math.PI / 2, 0, 0], p: [17.4 + (i % 2) * 1.7, .35 + j * .55, -4 + i * 1.9], c: 0x2b2e3a }); p.push(caja(3, 1.5, 1.1, -5, .9, -18.4, 0xe5313f, null, .08), ...[0, 1, 2].map(i => caja(2.6, .1, .05, -5, .5 + i * .42, -17.82, 0xffffff, null, -1)));
        // Llave gigante: se ve desde lejos
        p.push(cil(.3, .4, 7, -17.6, 3.5, 10, 0xffffff), caja(1.1, 5.4, .8, -17.6, 9.6, 10, 0xd3dae6, null, .2), { g: new THREE.TorusGeometry(1.5, .6, 10, 20, 4.4), r: [0, 0, 2.5], p: [-17.6, 13.3, 10], c: 0xd3dae6 }); Ciudad.arboles.push({ x: x - 17.6, z: z + 10, r: .7 });
        const m = crearCarro(k === 'taller' ? 'vocho' : 'carreras', k === 'taller' ? 0x7fd6c2 : 0xffd23f); m.position.set(x - 10, y + i2(-10) + .1, z - 13); g.add(m); muro(-15.2, 15.2, -20, -6.2, 8);
        rot('TALLER', 0, 9.4, -5.9, 13, 2.5); rot('TALLER', 0, 9.4, -20.1, 13, 2.5, Math.PI);
      }
      malla(p, x, y, z); const v = crearPersona({ camisa: c, pantalon: 0x35507a, piel: H.elige([0xffd9b8, 0xe8b48a, 0xb97a50, 0x7c4c30]), pelo: H.elige([0x2e221e, 0x6b3f22, 0xe3b04b]), largo: H.rnd() < .5 }); v.position.set(x + 7.4, y + .1, z - 3); g.add(v);
      locales.push({ tipo: q.tipo, vende: k, nombre: L.nombre, ico: L.ico, x, z: z + 3, y, r: q.tipo === 'taller' ? 7 : 6 }); (locales.gente = locales.gente || []).push(v);
    }
  }
  const i2 = X => X ? 2 : .4; // altura del elevador: uno arriba con un carro y otro abajo
  const marcas = () => Object.keys(SITIOS).map(k => ({ ...LUGARES[k], tipo: 'auto' }));
  // El más cercano de una clase ('carros' o 'taller')
  function cerca(tipo) { const o = vehiculo() || jugador, l = Object.keys(SITIOS).filter(k => tipo === 'taller' ? SITIOS[k].tipo === 'taller' : k === 'carros').map(k => LUGARES[k]); return l.sort((a, b) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(b.x - o.x, b.z - o.z))[0]; }
  return { SITIOS, construir, marcas, cerca, paso(dt) { for (const m of vitrina) { m.visible = Math.hypot(m.position.x - camara.position.x, m.position.z - camara.position.z) < 150; m.rotation.y += dt * .5; } } };
})();
