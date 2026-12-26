'use strict';
// La tienda de Dylandia: carros, taller y ropa. Todos los precios del juego están aquí.
const ECONOMIA = {
  // Lo general (cuánto se gana por minuto, los frenos y las bandas de precios) está en economia.js. Aquí, lo propio de la ciudad y las tiendas.
  regaloDiario: 30, segundosMoneda: 60, primeraVictoria: 2, enGrupo: 15, regaloAmigos: 60, paseo: 4, multa: 15, multaParte: .03, multaTope: 60, // por cada estrella: 15 monedas más el 3 % de lo que lleves, sin pasar de 60: ahorrar no se castiga
  reparar: (precioCarro, dano) => Math.max(5, Math.round(dano * (20 + precioCarro * .05) / 5) * 5), // siempre se paga
  recargar: gastado => Math.max(5, Math.round(gastado * 20 / 5) * 5), // volver a llenar el blindaje
  podio: [150, 90, 50], marca: 20, // por subir al 1.º, 2.º o 3.º puesto del ranking de una pista, y por mejorar la marca estando ya entre los tres
  mejora: (precioCarro, nivel) => Math.round([20, 40, 80][nivel] * (1 + precioCarro / 500) / 5) * 5
};
const ESTANTES_R = { conjunto: { icono: '🎁', nombre: 'Conjuntos listos' }, ...ROPA }; // lo que se ve al comprar ropa
const Tienda = (() => {
  // Para agregar un carro: su modelo va en modelos.js y su precio aquí.
  const CATALOGO = [
    ['sedan', 0x00bbc9, 0], ['bici', 0xee4266, 30], ['vocho', 0x7fd6c2, 40], ['buggy', 0xff8c42, 60], ['taxi', 0xffc91f, 80], ['scooter', 0x7fd6c2, 90], ['camioneta', 0x2fbf71, 100], ['helados', 0xff9ec4, 120], ['bus', 0xffb81f, 150], ['van', 0xff8c42, 180], ['ambulancia', 0xf6f7fb, 320], ['policia', 0xf6f7fb, 200], ['dino', 0x2fbf71, 250],
    ['monstruo', 0x9b5de5, 300], ['limusina', 0x23252f, 350], ['cross', 0x2fbf71, 380], ['bomberos', 0xe0273c, 400], ['carreras', 0xee4266, 450], ['doble', 0xd8242f, 500], ['tiburon', 0x5d8fb8, 550], ['moto', 0xe5162c, 650], ['rayo', 0xffc21a, 700], ['formula', 0xe8263f, 900], ['cohete', 0xee4266, 1200], ['ovni', 0xaab6cc, 1500],
    ['cama', 0x3a86ff, 110], ['tenis', 0xee4266, 140], ['pato', 0xffd23f, 170], ['banera', 0x5fc9e8, 220], ['hamburguesa', 0xe0a050, 280], ['tren', 0xe0273c, 420], ['lapiz', 0xffc21a, 520], ['gato', 0xff9a3d, 620], ['guitarra', 0xe5162c, 850], ['caracol', 0x9b5de5, 1100], ['unicornio', 0xfff3fb, 1800], ['trineo', 0xd7263d, 950], ['pizza', 0xffb52e, 130], ['pina', 0xf5b81f, 190], ['helado', 0xff9ec4, 260], ['abeja', 0xffc91f, 360], ['osito', 0xee4266, 440], ['cocodrilo', 0x3fae4a, 580], ['control', 0x3a4160, 760], ['ballena', 0x3a86ff, 1300], ['castillo', 0xe9e2f5, 2600], // creativos (creativos.js)
    ['kart', 0xee4266, 75], ['cuatri', 0x2fbf71, 125], ['taco', 0xf5b94a, 155], ['tractor', 0x3fae4a, 165], ['dona', 0xff70a6, 210], ['safari', 0xd9b36a, 230], ['volqueta', 0xee4266, 270], ['balon', 0xffffff, 290], ['tortuga', 0x8fd45c, 320], ['casarodante', 0x26c6da, 340], ['mezcladora', 0xff8c42, 390], ['clasico', 0x5fd0c5, 460], ['excavadora', 0xffb81f, 480], ['cangrejo', 0xff5a3d, 540], ['panda', 0x2b2e3a, 640], ['pulpo', 0x9b5de5, 690], ['trueno', 0xff7a1a, 1000], ['avioneta', 0xee4266, 1400], ['relampago', 0x2f7bff, 2200], ['supernova', 0x3a1f6b, 6000], // más vehículos (flota.js)
    ['pulgamini', 0xffd23f, 135], ['cacharrin', 0x7fb069, 175], ['pulgaplaya', 0x26c6da, 330], ['cacharrote', 0xd9583b, 470], ['yarumo', 0x2f8f6f, 880], ['paramo', 0xe0b04a, 1150], ['yarumosol', 0xf4f7fb, 1700], ['paramodoble', 0x2f5fb8, 2100], ['zumbo', 0xffc21a, 3300], ['tizon', 0xd6201f, 4300], ['zumbogt', 0xff9a1a, 5700], ['tizonrs', 0x23252f, 6900], ['orovia', 0x3b1f5e, 9000], ['faraon', 0xf3efe4, 12500], ['nebulon', 0x2a1f7a, 17000], ['vialactea', 0xf7f9ff, 23000], // de las marcas (marcas.js)
    ['patineta', 0xee4266, 35], ['bmx', 0x2fbf71, 90], ['tandem', 0xff70a6, 130], ['tablon', 0xff8c42, 180], ['bicimonte', 0x2f7bff, 260], ['patiburon', 0x5d8fb8, 380], ['chopper', 0xe5162c, 520], ['bicidragon', 0x2fae5f, 950], ['patinave', 0x8f4fe8, 1600], // bicis y patinetas (bicis.js)
    ['cisne', 0xfffdf6, 60], ['balsa', 0xff8c42, 90], ['banana', 0xffd83d, 150], ['velero', 0x2f7bff, 240], ['pesquero', 0x2fbf71, 300], ['lancha', 0xee4266, 380], ['motoagua', 0x26c6da, 520], ['submarino', 0xffc91f, 900], ['galeon', 0xee4266, 1600], ['yate', 0x2f7bff, 3000], // barcos (barcos.js)
    ['flecha', 0xb6f01e, 4000], ['halcon', 0xe5162c, 5000], ['ciclon', 0x14c8ff, 7000], // superdeportivos: un sueño para ahorrar
    ['dragon', 0x2fae5f, 800], ['robot', 0xff6a2b, 900], ['pirata', 0xa8622f, 1000], ['galaxia', 0x3a1a8c, 1200, 0xff3fa4], ['diamante', 0x7fdcff, 1500, 0x2f9bff], ['cometa', 0x3a5cff, 1500, 0xffb01f], ['nube', 0xffffff, 1500, 0xff70d8] // únicos: se ganan con diamantes; el precio solo cuenta para el taller
  ].map(([tipo, color, precio, neon]) => ({ tipo, color, precio, serie: { mec: {}, asp: neon ? { neon: String(neon) } : {}, tiene: neon ? ['neon:' + neon] : [] } }));
  const paraTaller = precio => Math.min(precio, 1500); // el taller no se dispara con los carros más caros
  const PARTES = [
    ['motor', '⚙️', 'Motor', 'Más velocidad'], ['turbo', '💨', 'Turbo', 'Arranca más rápido'], ['llantas', '🛞', 'Llantas', 'Dobla mejor'], ['frenos', '🛑', 'Frenos', 'Frena antes'], ['nitro', '🔥', 'Nitro', 'Botón de súper velocidad'], ['blindaje', '🛡️', 'Blindaje', 'Salud extra: se gasta antes que el carro'], ['suspension', '🪨', 'Suspensión', 'Va más rápido por el pasto y la nieve'], ['iman', '🧲', 'Imán', 'Recoge monedas desde más lejos']
  ];
  const c = (l, precio) => l.map(([nombre, color]) => ({ id: String(color), nombre, color, precio }));
  const ASPECTO = {
    color: { icono: '🎨', nombre: 'Pintura', cosas: c([['Rojo', 0xee4266], ['Azul', 0x2f7bff], ['Verde', 0x2fbf71], ['Naranja', 0xff8c42], ['Morado', 0x8f4fe8], ['Rosa', 0xff70a6], ['Turquesa', 0x00bbc9], ['Blanco', 0xf4f1e8], ['Negro', 0x23252f], ['Lima', 0xa6e22e], ['Cielo', 0x8fd8ff], ['Menta', 0x9ff0cf], ['Coral', 0xff7f6b], ['Lavanda', 0xc9b0ff], ['Vino', 0x7a1f3d], ['Chocolate', 0x6b4028], ['Mostaza', 0xd9a514], ['Durazno', 0xffb88a], ['Petróleo', 0x0f5c6e], ['Gris', 0x7b8496], ['Fresa', 0xff4d7d], ['Bosque', 0x1f6b45]], 15).concat(c([['Plata', 0xb8c2d0], ['Oro', 0xffc21a], ['Cobre', 0xc8743a]], 60), c([['Esmeralda', 0x0fae6e], ['Rubí', 0xc8102e], ['Zafiro', 0x1846d8], ['Perla', 0xfdeef4], ['Amatista', 0x7a2be0]], 140)) },
    rines: { icono: '🛞', nombre: 'Rines', cosas: c([['Dorados', 0xffc21a], ['Rojos', 0xee4266], ['Azules', 0x2f7bff], ['Negros', 0x2b2e3a], ['Verdes', 0x6ee04a], ['Rosados', 0xff70a6], ['Morados', 0x9b5de5], ['Naranjas', 0xff8c42], ['Blancos', 0xffffff]], 20).concat(c([['Plata', 0xc9d3e2], ['Turquesa', 0x26e0d0], ['Lima', 0xb6f01e], ['Cobre', 0xc8743a], ['Coral', 0xff7f6b]], 45)) },
    aleron: { icono: '🪽', nombre: 'Alerón', cosas: [{ id: 'chico', nombre: 'Deportivo', ico: '➖', precio: 25 }, { id: 'grande', nombre: 'Gigante', ico: '🟰', precio: 45 }, { id: 'aletas', nombre: 'Aletas', ico: '🦈', precio: 45 }, { id: 'doble', nombre: 'Doble', ico: '⏫', precio: 80 }, { id: 'alas', nombre: 'Alas de avión', ico: '✈️', precio: 130 }, { id: 'motores', nombre: 'Motores cohete', ico: '🚀', precio: 220 }] },
    dibujo: { icono: '✨', nombre: 'Dibujos', cosas: [['llamas', 'Llamas', '🔥'], ['rayas', 'Rayas', '〰️'], ['rayo', 'Rayo', '⚡'], ['estrellas', 'Estrellas', '⭐'], ['cuadros', 'Carreras', '🏁'], ['ocho', 'Número 8', '🎱'], ['flores', 'Flores', '🌸', 40], ['corazones', 'Corazones', '❤️', 40], ['huellas', 'Huellas', '🐾', 40], ['caritas', 'Caritas', '😎', 45], ['notas', 'Música', '🎵', 45], ['dinos', 'Dinosaurios', '🦖', 60], ['planetas', 'Planetas', '🪐', 75], ['arco', 'Arcoíris', '🌈', 90], ['hielo', 'Fuego azul', '💠', 90], ['coronas', 'Coronas', '👑', 150], ['puntos', 'Puntos', '🟡'], ['zigzag', 'Zigzag', '📈', 40], ['balones', 'Balones', '⚽', 45], ['frutas', 'Frutas', '🍓', 45], ['dulces', 'Dulces', '🍩', 50], ['mariposas', 'Mariposas', '🦋', 50], ['selva', 'Selva', '🦁', 60], ['mar', 'Mar', '🐙', 60], ['tigre', 'Tigre', '🐯', 70], ['tiburones', 'Tiburones', '🦈', 75], ['espacio', 'Espacio', '🚀', 90]].map(([id, nombre, ico, precio = 30]) => ({ id, nombre, ico, precio })) },
    techo: { icono: '🎩', nombre: 'Adornos del techo', cosas: [['banderin', 'Banderín', '🏁', 35], ['maletas', 'Maletas', '🧳', 40], ['patito', 'Patito', '🦆', 45], ['orejas', 'Orejas', '🐱', 50], ['sombrero', 'Sombrero', '👒', 60], ['cachos', 'Cachos de reno', '🦌', 80], ['helice', 'Hélice', '🚁', 90], ['globos', 'Globos', '🎈', 100], ['estrella', 'Estrella', '⭐', 120], ['pastel', 'Pastel', '🎂', 130], ['disco', 'Bola de fiesta', '🪩', 160], ['corona', 'Corona real', '👑', 250]].map(([id, nombre, ico, precio]) => ({ id, nombre, ico, precio })) }, // TECHOS, en flota.js
    neon: { icono: '💡', nombre: 'Luces neón', cosas: c([['Azul', 0x2f9bff], ['Verde', 0x3dff5a], ['Rosa', 0xff3fa4], ['Morado', 0x9d4dff], ['Naranja', 0xff8a1f], ['Rojo', 0xff2a3a], ['Turquesa', 0x1fffe0], ['Blanco', 0xffffff], ['Dorado', 0xffd000]], 50) },
    estela: { icono: '☄️', nombre: 'Estela', cosas: [['burbujas', 'Burbujas', '🫧', 60], ['estrellas', 'Estrellas', '⭐', 80], ['flores', 'Pétalos', '🌸', 90], ['hielo', 'Hielo', '❄️', 110], ['fuego', 'Fuego', '🔥', 140], ['arcoiris', 'Arcoíris', '🌈', 260], ['oro', 'De oro', '🪙', 450], ['dulce', 'Algodón de azúcar', '🍭', 90], ['selva', 'Selva', '🌿', 90], ['mar', 'Mar', '🌊', 100], ['noche', 'Noche', '🌙', 130], ['lava', 'Lava', '🌋', 180]].map(([id, nombre, ico, precio]) => ({ id, nombre, ico, precio })) },
    humo: { icono: '💨', nombre: 'Humo de derrape', cosas: c([['Azul', 0x3aa0ff], ['Rosa', 0xff70c8], ['Verde', 0x5fe36a], ['Morado', 0xa66bff], ['Naranja', 0xff9a3d], ['Rojo', 0xff4d5e], ['Dorado', 0xffd23f], ['Negro', 0x2b2e3a]], 55).concat({ id: 'arco', nombre: 'Arcoíris', ico: '🌈', precio: 200 }) },
    bocina: { icono: '📣', nombre: 'Bocina', cosas: [['pato', 'Patito', '🦆', 30], ['perro', 'Perro', '🐶', 30], ['vaca', 'Vaca', '🐮', 40], ['tren', 'Tren', '🚂', 50], ['robot', 'Robot', '🤖', 60], ['fiesta', 'Fiesta', '🎉', 80], ['ovni', 'Extraterrestre', '👽', 90], ['cancion', 'Canción', '🎵', 120], ['rey', 'Trompetas de rey', '👑', 200], ['timbre', 'Timbre', '🛎️', 30], ['resorte', 'Resorte', '🌀', 40], ['gallo', 'Gallo', '🐓', 45], ['barco', 'Barco grande', '🚢', 55], ['elefante', 'Elefante', '🐘', 60], ['nave', 'Nave espacial', '🚀', 90], ['banda', 'Banda del pueblo', '🥁', 130]].map(([id, nombre, ico, precio]) => ({ id, nombre, ico, precio })) }
  };
  const $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v);
  let J, pestana = 'carros', n = 0, grupo = null, prueba = null, t = 0, brinco = 0, modelo = null, cual = '', enRefugio = false, soloGrupos = null, sitio = null; // sitio: el concesionario en el que se está comprando
  const vende = q => !sitio || (sitio.marca ? Marcas.por(sitio.marca).modelos.includes(q.tipo) : VENDE[sitio.vende](q)), estante = () => CATALOGO.filter(vende);

  const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(40, 1, .1, 100);
  escena.background = G.tex(8, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2d7fe0'); g.addColorStop(.45, '#8fd6fb'); g.addColorStop(1, '#e4f7ff'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  escena.add(new THREE.HemisphereLight(0xe8f4ff, 0xc9b99a, .5));
  const luz = new THREE.DirectionalLight(0xfff0d2, 1.25); luz.position.set(5, 10, 7); luz.castShadow = true; luz.shadow.mapSize.set(1024, 1024); luz.shadow.normalBias = .04; luz.shadow.radius = 5; escena.add(luz);
  const tarima = new THREE.Mesh(juntar([{ g: new THREE.CylinderGeometry(3.7, 4, .5, 64), p: [0, -.25, 0], c: 0xfffdf6 }, { g: new THREE.CylinderGeometry(3.3, 3.3, .04, 40), p: [0, .01, 0], c: 0xffc42e }]), matMate);
  tarima.receiveShadow = true; escena.add(tarima);

  // ---------- Lo que tiene el jugador ----------
  const ficha = tipo => J.guardado.carros[tipo], tengo = tipo => ficha(tipo) !== undefined, precioDe = tipo => paraTaller(CATALOGO.find(q => q.tipo === tipo).precio);
  const nuevaFicha = () => ({ mec: {}, asp: {}, tiene: [] });
  function migrar() { // las partidas viejas guardaban solo un número de mejoras
    const g = J.guardado;
    for (const k of Object.keys(g.carros)) if (typeof g.carros[k] === 'number') g.carros[k] = { ...nuevaFicha(), mec: { motor: g.carros[k] } };
    g.look = { ...Ropa.base(), ...g.look }; g.ropa = g.ropa || []; g.ganadas = g.ganadas || {}; g.mascotas = g.mascotas || []; if (!g.carros[g.actual]) g.actual = 'sedan';
  }
  const nivel = (tipo, p) => (ficha(tipo) && ficha(tipo).mec[p]) || 0;
  const mios = (barcos = false) => CATALOGO.filter(q => tengo(q.tipo) && !!TIPOS[q.tipo].barco === barcos && (!Mapas.ruedas() || RUEDITAS.includes(q.tipo)));
  const agua = () => Mapas.agua(), clave = () => agua() ? 'barco' : Mapas.ruedas() ? 'rueda' : 'actual', actual = () => J.guardado[clave()]; // en el mapa de agua, el favorito es un barco; en Ruedalandia, una bici o una patineta
  const aspecto = tipo => { const a = (ficha(tipo) || CATALOGO.find(q => q.tipo === tipo).serie).asp; return { color: +(a.color || CATALOGO.find(q => q.tipo === tipo).color), rines: a.rines ? +a.rines : null, aleron: a.aleron, dibujo: a.dibujo, estela: a.estela, bocina: a.bocina, techo: a.techo, humo: a.humo, neon: a.neon ? +a.neon : null }; };
  function datos(tipo) {
    const T = TIPOS[tipo], k = p => nivel(tipo, p);
    return { ...T, max: T.max * (1 + .08 * k('motor')), acel: T.acel * (1 + .05 * k('motor') + .14 * k('turbo')), agarre: T.agarre * (1 + .13 * k('llantas')), giro: T.giro * (1 + .05 * k('llantas')), freno: 34 * (1 + .22 * k('frenos')), peso: 1 + .35 * k('blindaje'), escudo: .5 * k('blindaje'), nitro: k('nitro'), todo: k('suspension'), iman: k('iman') };
  }

  // ---------- Pantalla ----------
  const gastado = () => Math.min(datos(auto()).escudo, J.gastado(auto())), arreglo = () => { const d = J.dano(auto()), g = gastado(); return (d > .03 ? ECONOMIA.reparar(precioDe(auto()), d) : 0) + (g > .03 ? ECONOMIA.recargar(g) : 0); };
  const auto = () => pestana === 'carros' ? CATALOGO[n].tipo : actual();
  const probado = () => { const l = { ...J.guardado.look }; if (!prueba) return l; if (grupo !== 'disfraz') l.disfraz = 'nada'; return grupo === 'conjunto' ? Ropa.ponSet(l, CONJUNTOS.find(c => c[0] === prueba.id)[3]) : Ropa.pon(l, grupo, prueba.id); };
  function verModelo(salta) {
    let clave, crea;
    if (pestana === 'ropa') { const l = probado(); clave = 'p' + JSON.stringify(l); crea = () => { const m = Ropa.crear(l); m.scale.setScalar(2.1); return m; }; }
    else if (pestana === 'mascotas') { const id = prueba ? prueba.id : J.guardado.mascota; clave = 'm' + id; crea = () => { if (!id || id === 'nada') return new THREE.Group(); const m = crearMascota(id); m.scale.setScalar(3.6); return m; }; }
    else { const a = aspecto(auto()); if (pestana === 'taller' && prueba) a[grupo] = prueba.id === 'nada' ? (grupo === 'color' ? CATALOGO.find(q => q.tipo === auto()).color : null) : prueba.color ?? prueba.id; const roto = pestana === 'taller' ? Carroceria.nivel(J.dano(auto())) : 0; clave = auto() + JSON.stringify(a) + roto; crea = () => { const m = crearCarro(auto(), a.color, a); Carroceria.lucir(m, roto); return m; }; }
    if (clave !== cual) { if (modelo) { if (modelo.userData.sano) Carroceria.sanar(modelo); liberar(modelo); } modelo = crea(); if (modelo.userData.barco) modelo.scale.setScalar({ velero: .74, galeon: .7, yate: .86, balsa: .95, pesquero: .95, motoagua: 1.4 }[auto()] || 1.1); else if (modelo.userData.abierto) modelo.scale.setScalar(1.35); else if (modelo.userData.dos) modelo.scale.setScalar(1.6); escena.add(modelo); cual = clave; if (salta) brinco = salta; }
  }
  const pinta = (id, texto, precio) => { const f = precio - J.guardado.monedas; $(id).innerHTML = `${texto} ${precio} 🪙${f > 0 ? `<small>Te faltan ${f}</small>` : ''}`; $(id).classList.toggle('falta', f > 0); };

  function mostrar() {
    const g = J.guardado, lado = pestana !== 'carros';
    $('tienda').classList.toggle('lado', lado); $('t-monedas').textContent = g.monedas;
    ver('t-panel', !lado); ver('t-lado', lado); const flechas = pestana === 'carros' || (pestana === 'taller' && mios(agua()).length > 1); ver('t-antes', flechas); ver('t-despues', flechas);
    verModelo(1);
    if (!lado) {
      const { tipo, precio } = CATALOGO[n], mio = tengo(tipo), T = datos(tipo);
      $('t-nombre').textContent = TIPOS[tipo].nombre; { const M = Marcas.de(tipo), q = $('t-marca'); ver('t-marca', !!M); if (M && q.dataset.t !== M.id) { const G = Marcas.gama(M); q.dataset.t = M.id; q.replaceChildren(Marcas.logo(M.id, 64), Object.assign(document.createElement('b'), { textContent: M.nombre }), Object.assign(document.createElement('span'), { textContent: `${G[2]} ${G[1]}` })); } }
      const barra = (nombre, v, tope, txt) => `<span>${nombre}</span><i class="barra"><i style="width:${Math.min(100, v / tope * 100)}%"></i></i><b>${txt}</b>`;
      $('t-barras').innerHTML = barra('Velocidad', T.max, 70, Math.round(T.max * 3.6) + ' km/h') + barra('Arranque', T.acel, 52, '') + barra('Manejo', T.agarre * T.giro, 42, '') + `<em class="siente">${Manejo.dice(tipo)}</em>`;
      const pu = puestos(tipo); $('t-nivel').textContent = `💺 ${pu} ${pu > 1 ? 'puestos' : 'puesto'} · ` + (mio ? (actual() === tipo ? TIPOS[tipo].barco ? '✅ Es tu barco favorito' : RUEDAS[tipo] || tipo === 'bici' ? '✅ Es tu favorita' : '✅ Es tu carro favorito' : '✅ Ya es tuyo') : `${estante().indexOf(CATALOGO[n]) + 1} de ${estante().length}`);
      $('t-usar').textContent = TIPOS[tipo].barco ? '⛵ USAR' : RUEDITAS.includes(tipo) ? '🛹 USAR' : '🚗 USAR'; ver('t-comprar', !mio); $('t-comprar').classList.toggle('unico', !!UNICOS[tipo]); ver('t-usar', mio); if (!mio && UNICOS[tipo]) { $('t-nivel').textContent = '💎 Carro único: no se compra, se gana'; $('t-comprar').classList.remove('falta'); $('t-comprar').innerHTML = (g.diamantes || 0) >= UNICOS[tipo] ? '🎁 ¡YA ES TUYO!<small>Míralo en Retos</small>' : `🧩 GANARLO<small>💎 ${g.diamantes || 0} de ${UNICOS[tipo]}</small>`; } else if (!mio) pinta('t-comprar', '🛒 COMPRAR', precio);
      return;
    }
    const gr = pestana === 'taller' ? { mecanica: { icono: '🔧', nombre: 'Mecánica' }, ...ASPECTO } : pestana === 'mascotas' ? { mascota: { icono: '🐾', nombre: 'Mascotas' } } : soloGrupos ? Object.fromEntries(soloGrupos.map(k => [k, ESTANTES_R[k]])) : ESTANTES_R; if (!gr[grupo]) grupo = Object.keys(gr)[0];
    if (DOS_RUEDAS.includes(auto()) && pestana === 'taller') { delete gr.aleron; delete gr.dibujo; if (CHASIS[auto()].sinRuedas) delete gr.rines; if (!gr[grupo]) grupo = 'mecanica'; }
    if (pestana === 'taller' && !conTecho(auto())) delete gr.techo; if (pestana === 'taller' && CHASIS[auto()].sinRuedas) delete gr.humo; if (!gr[grupo]) grupo = 'mecanica';
    if ((auto() === 'ovni' || agua()) && pestana === 'taller') { delete gr.rines; delete gr.aleron; delete gr.dibujo; if (!gr[grupo]) grupo = 'mecanica'; }
    $('t-grupos').innerHTML = Object.entries(gr).map(([k, v]) => `<button data-g="${k}" class="${k === grupo ? 'activa' : ''}" aria-label="${v.nombre}">${v.icono}</button>`).join(''); $('t-grupos').classList.toggle('oculto', Object.keys(gr).length < 2); { const c = $('t-grupos'), b = c.querySelector('.activa'); if (b) c.scrollLeft = b.offsetLeft - c.offsetLeft - c.clientWidth / 2 + b.offsetWidth / 2; }
    $('t-titulo').textContent = (pestana === 'taller' ? TIPOS[auto()].nombre + ' · ' : '') + gr[grupo].nombre;
    if (grupo === 'mecanica') {
      $('t-lista').className = 'desliza partes';
      const dn = J.dano(auto()), ge = gastado(), pr = arreglo();
      $('t-lista').innerHTML = (dn > .03 || ge > .03 ? `<button data-r="1" class="arreglo ${pr > g.monedas ? 'falta' : ''}"><em>🛠️</em><span><b>${dn > .03 ? 'Reparar todo' : 'Recargar blindaje'}</b><small>${dn > .03 ? `Daño: ${Math.round(dn * 100)} %${ge > .03 ? ' y blindaje' : ''}` : `Le queda ${Math.round((1 - ge / datos(auto()).escudo) * 100)} %`}</small></span><span class="der"><b>¡Ya!</b><small>${pr} 🪙</small></span></button>` : '') + PARTES.map(([id, ico, nombre, que]) => { if (agua() && id === 'llantas') [ico, nombre] = ['🧭', 'Timón']; if (agua() && id === 'frenos') [ico, nombre] = ['⚓', 'Ancla']; if (agua() && id === 'suspension') return '';
        const k = nivel(auto(), id), p = k < 3 ? ECONOMIA.mejora(precioDe(auto()), k) : 0;
        return `<button data-m="${id}" class="${k === 3 ? 'lleno' : p > g.monedas ? 'falta' : ''}"><em>${ico}</em><span><b>${nombre}</b><small>${que}</small></span><span class="der"><b>${'★'.repeat(k)}${'☆'.repeat(3 - k)}</b><small>${k === 3 ? '¡Al máximo!' : p + ' 🪙'}</small></span></button>`;
      }).join('');
      $('t-accion').textContent = 'Toca una pieza para mejorarla'; ver('t-comprar2', false); return;
    }
    const l = opciones(), puesto = actualDe();
    $('t-lista').className = 'desliza cosas';
    $('t-lista').innerHTML = l.map(o => `<button data-o="${o.id}" class="${(prueba ? prueba.id : puesto) === o.id ? 'activa' : ''}">${o.color !== undefined ? `<em class="color" style="background:#${o.color.toString(16).padStart(6, '0')}"></em>` : `<em>${o.ico}</em>`}<b>${o.nombre}</b><small>${o.id === puesto ? (pestana === 'mascotas' ? '✅ Contigo' : '✅ Puesto') : tiene(o) ? 'Tuyo' : o.precio ? o.precio + ' 🪙' : '¡Gratis!'}</small></button>`).join('');
    ver('t-comprar2', !!prueba); if (prueba) pinta('t-comprar2', '🛒 COMPRAR', prueba.precio);
    if (pestana === 'mascotas') {
      if (prueba) { if (prueba.precio) pinta('t-comprar2', '🐾 ADOPTAR', prueba.precio); else { $('t-comprar2').textContent = '🐾 ADOPTAR GRATIS'; $('t-comprar2').classList.remove('falta'); } }
      ver('t-comprar2', !!prueba && enRefugio);
      $('t-accion').textContent = !enRefugio ? 'Para adoptar, ve a un refugio 🐾 del mapa' : prueba ? '¿Adoptas a ' + prueba.nombre + '?' : J.guardado.mascotas.length ? 'Elige un amigo' : '¡Tu primera mascota es gratis!'; return;
    }
    $('t-accion').textContent = prueba ? (grupo === 'conjunto' ? `Ahorras ${Moda.valor(Moda.falta(CONJUNTOS.find(c => c[0] === prueba.id), g.ropa)) - prueba.precio} 🪙` : 'Probando: ' + prueba.nombre) : grupo === 'conjunto' ? 'Conjuntos listos y más baratos' : 'Toca algo para probarlo';
  }
  const opciones = () => pestana === 'mascotas' ? [{ id: 'nada', nombre: 'Sin mascota', ico: '🚫', precio: 0 }, ...ANIMALES.filter(q => q.precio > 0 || J.guardado.mascotas.includes(q.id)).map(q => ({ ...q, precio: J.guardado.mascotas.length ? q.precio : 0 }))] : pestana === 'ropa' && grupo === 'conjunto' ? CONJUNTOS.map(c => ({ id: c[0], nombre: c[1], ico: c[2], precio: Moda.precio(c, J.guardado.ropa) })) : pestana === 'ropa' ? ROPA[grupo].cosas.filter(q => q[2] >= 0 || J.guardado.ropa.includes(grupo + ':' + q[0])).map(([id, nombre, precio, x]) => ({ id, nombre, precio, ...(typeof x === 'number' ? { color: x } : { ico: x }) })) : [{ id: 'nada', nombre: grupo === 'color' || grupo === 'rines' ? 'Original' : 'Sin nada', ico: grupo === 'color' || grupo === 'rines' ? '🏭' : '🚫', precio: 0 }, ...ASPECTO[grupo].cosas.filter(q => !q.premio || (J.guardado.adornos || []).includes(grupo + ':' + q.id))];
  const actualDe = () => pestana === 'mascotas' ? J.guardado.mascota || 'nada' : grupo === 'conjunto' ? (CONJUNTOS.find(c => Moda.puesto(c, J.guardado.look)) || [])[0] : pestana === 'ropa' ? (grupo !== 'disfraz' && (J.guardado.look.disfraz || 'nada') !== 'nada' ? null : Ropa.lleva(J.guardado.look, grupo)) : ficha(auto()).asp[grupo] || 'nada';
  const tiene = o => pestana === 'mascotas' ? o.id === 'nada' || J.guardado.mascotas.includes(o.id) : !o.precio || (pestana === 'ropa' ? J.guardado.ropa : ficha(auto()).tiene).includes(grupo + ':' + o.id);
  function poner(o) {
    if (pestana === 'mascotas') { J.guardado.mascota = o.id === 'nada' ? null : o.id; J.mascota(); if (o.especie) Sonido.animal(o.especie); }
    else if (pestana === 'ropa') { const l = J.guardado.look; if (grupo !== 'disfraz') l.disfraz = 'nada'; if (grupo === 'conjunto') Ropa.ponSet(l, CONJUNTOS.find(c => c[0] === o.id)[3]); else Ropa.pon(l, grupo, o.id); J.vestir(); } else { const a = ficha(auto()).asp; if (o.id === 'nada') delete a[grupo]; else a[grupo] = o.id; J.mejorado(auto()); }
    prueba = null; J.guardar(); mostrar();
  }
  function pagar(precio, listo) {
    if (J.guardado.monedas < precio) { Sonido.no(); return false; }
    listo(); J.pagar(precio); Sonido.compra(); mostrar(); brinco = 1.6; return true;
  }
  function tocar(e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.g) { grupo = b.dataset.g; prueba = null; Sonido.aro(); mostrar(); $('t-lista').scrollTop = 0; }
    else if (b.dataset.r) pagar(arreglo(), () => J.arreglar(auto()));
    else if (b.dataset.m) { const p = b.dataset.m, k = nivel(auto(), p); if (k < 3) pagar(ECONOMIA.mejora(precioDe(auto()), k), () => { ficha(auto()).mec[p] = k + 1; J.mejorado(auto()); }); }
    else if (b.dataset.o) { const o = opciones().find(q => q.id === b.dataset.o), y = $('t-lista').scrollTop; if (tiene(o)) { const suena = grupo === 'bocina' && pestana === 'taller' && o.id !== 'nada'; poner(o); if (suena) Sonido.bocina(o.id); else Sonido.puerta(); } else { prueba = o; if (grupo === 'bocina' && pestana === 'taller') Sonido.bocina(o.id); else Sonido.aro(); mostrar(); } $('t-lista').scrollTop = y; }
  }
  function mover(d) {
    if (pestana === 'ropa' || pestana === 'mascotas') return; Sonido.aro(); prueba = null;
    if (pestana === 'carros') do n = (n + d + CATALOGO.length) % CATALOGO.length; while (!vende(CATALOGO[n]));
    else { const l = mios(agua()), i = l.findIndex(q => q.tipo === actual()); J.guardado[clave()] = l[(i + d + l.length) % l.length].tipo; J.guardar(); }
    mostrar();
  }
  const irA = p => { pestana = p; grupo = prueba = null; if (p === 'carros') n = Math.max(0, CATALOGO.indexOf(estante().find(q => !tengo(q.tipo)) || estante()[0])); mostrar(); };
  const cerrar = () => { prueba = null; ver('tienda', false); J.cerrar(); };

  return {
    CATALOGO, PARTES, ASPECTO, vale: (g, id) => ASPECTO[g].cosas.some(q => q.id === id) ? id : null, nivel, aspecto, datos, tengo, mios,
    precioMejora: (tipo, p) => ECONOMIA.mejora(precioDe(tipo), nivel(tipo, p)),
    mejorar(tipo, p) { const k = nivel(tipo, p), precio = ECONOMIA.mejora(precioDe(tipo), Math.min(2, k)); if (!tengo(tipo) || k >= 3 || J.guardado.monedas < precio) return false; ficha(tipo).mec[p] = k + 1; J.pagar(precio); J.mejorado(tipo); J.guardar(); return true; },
    preparar(j) {
      J = j; migrar();
      $('t-antes').onclick = () => mover(-1); $('t-despues').onclick = () => mover(1); $('t-cerrar').onclick = cerrar;
      $('t-grupos').onclick = $('t-lista').onclick = tocar;
      $('t-comprar').onclick = () => { const q = CATALOGO[n]; if (UNICOS[q.tipo] && !tengo(q.tipo)) { cerrar(); J.retos(); return; } if (!tengo(q.tipo)) pagar(q.precio, () => { J.guardado.carros[q.tipo] = nuevaFicha(); }); };
      $('t-comprar2').onclick = () => { const o = prueba; if (o) pagar(o.precio, () => { if (pestana === 'mascotas') J.guardado.mascotas.push(o.id); else if (grupo === 'conjunto') J.guardado.ropa.push(...Moda.falta(CONJUNTOS.find(c => c[0] === o.id), J.guardado.ropa).map(q => q.join(':'))); else (pestana === 'ropa' ? J.guardado.ropa : ficha(auto()).tiene).push(grupo + ':' + o.id); poner(o); }); };
      $('t-usar').onclick = () => { cerrar(); J.usar(CATALOGO[n].tipo); };
    },
    reparo: (tipo, dano) => ECONOMIA.reparar(paraTaller((CATALOGO.find(q => q.tipo === tipo) || { precio: 0 }).precio), dano),
    deSerie: tipo => tipo === 'sedan' && !Object.values(ficha('sedan').mec).some(Boolean) && !ficha('sedan').tiene.length,
    abierta: () => !$('tienda').classList.contains('oculto'),
    // Los carros se compran en los concesionarios y se mejoran en los talleres (talleres.js). La ropa se compra en sus locales (lugares.js) y las mascotas en los refugios
    abrir(p = 'carros', refugio = false, tipo = null, grupos = null, local = null) { enRefugio = refugio; soloGrupos = grupos; sitio = local; $('t-lugar').textContent = local ? `${local.ico} ${local.nombre}` : p === 'taller' ? '🔧 Taller' : ''; ver('tienda', true); cual = ''; irA(p); if (tipo) { n = CATALOGO.findIndex(q => q.tipo === tipo); mostrar(); brinco = 1.6; } },
    // Entrega los carros únicos que ya se alcanzaron con estos diamantes; devuelve el último nuevo
    regalar(t) { if (!tengo(t)) J.guardado.carros[t] = JSON.parse(JSON.stringify(CATALOGO.find(q => q.tipo === t).serie)); }, // carro único ganado (lo entrega premiar, en retos.js)
    tecla(e) { if (e.code === 'ArrowLeft') mover(-1); if (e.code === 'ArrowRight') mover(1); if (e.code === 'Escape') cerrar(); },
    pintar(render, dt) {
      t += dt; brinco = Math.max(0, brinco - dt * 2.2); G.t.value += dt;
      const w = innerWidth, h = innerHeight, vertical = h > w, lado = pestana !== 'carros', anim = pestana === 'mascotas', gente = pestana === 'ropa' || anim;
      modelo.rotation.y = (gente ? (grupo === 'espalda' ? Math.PI : 0) + Math.sin(t * .7) * .75 : t * .7) + brinco * brinco * 3; modelo.position.y = .03 + Math.abs(Math.sin(brinco * Math.PI)) * .7;
      if (anim) { if (modelo.userData.patas) { animarMascota(modelo, 1.6, dt); modelo.position.y += modelo.userData.alto; } }
      else if (gente) { animarPersona(modelo, 0, dt, false); const u = modelo.userData; u.bi.rotation.z = .12; u.bd.rotation.z = -.12; u.bi.rotation.x = Math.sin(t * 2) * .08; u.bd.rotation.x = -u.bi.rotation.x; }
      else if (modelo.userData.flota) modelo.userData.cuerpo.position.y = .5 + Math.sin(t * 2) * .12;
      camara.aspect = w / h; camara.fov = vertical ? 62 : 40; const largo = !gente && CHASIS[auto()].z > 1.7 ? 1.22 : !gente && RUEDITAS.includes(auto()) ? .74 : 1;
      camara.position.set(0, gente ? 4 : 4.6, (vertical ? (lado ? 17 : 12.5) : lado ? 17 : 16) * largo); camara.lookAt(0, vertical ? (gente ? 2 : .9) : gente ? 2.1 : 1.5, 0);
      if (vertical) camara.setViewOffset(w, h, 0, h * (lado ? .23 : .06), w, h); else camara.setViewOffset(w, h, lado ? w * .27 : 0, h * (lado ? .02 : h < 350 ? .2 : .14), w, h);
      render.render(escena, camara);
    }
  };
})();
