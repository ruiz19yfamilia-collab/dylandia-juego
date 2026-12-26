'use strict';
// Jugar juntos en la red de casa: ver a los demás, invitarse y correr la misma carrera.
const Red = (() => {
  const $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v);
  const TINTES = ['#ff3fa4', '#2f9bff', '#ffd23f', '#3dd65a', '#ff8a1f', '#9d4dff', '#26d3d3', '#ff5050'];
  let J, ws = null, yo = 0, nombre = '', salas = [], ultimaInfo = '', reloj = 0, antes = null, invitacion = null, tInv, ahora = 0, invitados = {}, quiere = false, intentos = 0, modo = 'equipo';
  let verJ = ''; // la versión con la que abrió esta página
  const otros = new Map();
  const enviar = m => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };
  const activa = () => !!(ws && ws.readyState === 1 && yo), miSala = () => salas.find(s => s.jug.includes(yo)), ruta = id => J.rutas.find(r => r.id === id) || Circuitos.MIAS.find(r => r.id === id);
  const nombreDe = id => id === yo ? nombre + ' (tú)' : (otros.get(id) || {}).nombre || '…', tinte = id => TINTES[id % TINTES.length];

  // Solo: sin conexión. Multijugador: se conecta y muestra quién está
  function empezar(n, multi) { nombre = n; if (multi) { quiere = true; intentos = 0; conectar(n); ver('amigos', true); } pintar(); }
  function dejar() { quiere = false; ver('amigos', false); ver('sala', false); if (ws) ws.close(); pintar(); }
  function conectar(n) {
    if (!quiere || (ws && ws.readyState < 2)) return;
    nombre = n; if (!/^http/.test(location.protocol)) return;
    try { ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/red'); } catch (e) { return; }
    ws.onopen = () => { ultimaInfo = ''; Amistad.soy(); mandarInfo(); };
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } recibir(m); };
    onpagehide = () => ws && ws.close(); // al cerrar o cambiar de página, avisar de una vez
    ws.onclose = () => { if (salaGP && GranPremio.abierto()) { GranPremio.cerrar(); J.aviso('Se cortó la conexión'); } salaGP = 0; yo = 0; intentos++; salas = []; [...otros.keys()].forEach(quitar); Prestados.solo(); Casas.solo(); Rescate.olvidar(); Familia.acabar(); Amistad.solo(); pintar(); J.desconectado(); if (quiere) setTimeout(() => conectar(nombre), 5000); };
  }
  function mandarInfo() { const i = J.info(), k = JSON.stringify(i); if (k !== ultimaInfo) { ultimaInfo = k; enviar({ t: 'yo', nombre, info: i }); } }

  let salaGP = 0; // sala en la que estamos preparando un Gran Premio
  const AJENA = { nombre: 'Una pista dibujada', ico: '🎨' }, lugar = id => (Object.prototype.hasOwnProperty.call(CIUDADES, id) ? CIUDADES[id] : Circuitos.por(id) || (/^x_/.test(id) ? AJENA : undefined)); // x_: la dibujó alguien de la familia (editor.js)
  const falta = id => /^x_/.test(id) && !Circuitos.por(id);
  // ---------- Los demás ----------
  const limpio = a => ({ color: +a.color || 0xee4266, rines: +a.rines || null, neon: +a.neon || null, aleron: Tienda.vale('aleron', a.aleron), dibujo: Tienda.vale('dibujo', a.dibujo), estela: Tienda.vale('estela', a.estela), techo: Tienda.vale('techo', a.techo), humo: a.humo === 'arco' ? 'arco' : +a.humo || null });
  function quitar(id) { const o = otros.get(id); if (!o) return; Prestados.quitar(o); liberar(o.g); if (o.auto) J.quitarAuto(o.auto); if (o.pet) liberar(o.pet.g); otros.delete(id); }
  function poner(m) {
    let o = otros.get(m.id); const i = m.info || {}, nuevo = !o;
    if (nuevo) { o = { id: m.id, get ciudad() { return (this.donde === Isla.ID && !Isla.misma(this)) || (this.donde === Casas.ID && !Casas.misma(this)) ? 'otra-isla' : this.donde; }, x: 0, y: -50, z: 0, a: 0, vx: 0, vz: 0, s: 0, red: null, g: new THREE.Group() }; otros.set(m.id, o); }
    o.amigo = !!m.am; o.nombre = String(m.nombre).slice(0, 12); Niveles.amigo(o, i.niv, i.aur); o.look = i.look || {}; o.sen = +i.sen || 0; o.ra = lim(Math.floor(+i.ra) || 0, 0, EMISORAS.length); o.dn = lim(Math.floor(+i.dn) || 0, 0, 4); o.donde = lugar(i.ciudad) ? i.ciudad : 'dilania'; o.obras = Math.max(0, Math.floor(+i.obras) || 0); o.cum = !!i.cum; o.dueno = Math.max(0, Math.floor(+i.due) || 0);
    const kl = JSON.stringify([i.look, o.nombre, o.niv]); if (kl !== o.kl) { o.kl = kl; liberar(o.g); o.g = Ropa.crear(i.look || {}); const l = o.l1 = J.letrero(o.nombre + Niveles.sobre(o.niv), tinte(o.id)); l.position.y = .55 + 2.2 * o.g.userData.alto; o.g.add(l); J.escena.add(o.g); }
    const c = Object.prototype.hasOwnProperty.call(TIPOS, i.carro) ? i.carro : null, kc = JSON.stringify([c, i.asp, o.nombre, o.niv]);
    if (kc !== o.kc) { o.kc = kc; if (o.auto) J.quitarAuto(o.auto); o.auto = null; if (c) { const a = limpio(i.asp || {}); o.auto = J.nuevoAuto(c, a.color, o.x, o.z, o.a, 'remoto', a); o.auto.quien = o; o.l2 = J.letrero(o.nombre + Niveles.sobre(o.niv), tinte(o.id)); o.auto.g.add(o.l2); } }
    { // pasajeros: no se ven a pie; su nombre viaja con el carro. En moto se ve sentado
      const ant = o.pas; o.pas = +i.pas || 0; if (o.auto && o.auto.g.userData.dos && !o.auto.g.userData.piloto) sentar(o.auto.g, o.auto.tipo, Ropa.crear(i.look || {}));
      if (o.pas && o.pas !== ant) { const n = o.pas === yo ? null : otros.get(o.pas); J.aviso(o.pas === yo ? `💺 ¡${o.nombre} se subió contigo!` : `💺 ${o.nombre} va con ${n ? n.nombre : 'un amigo'}`); if (o.pas === yo) Sonido.puerta(); }
    }
    const km = JSON.stringify([i.mascota, i.mr]); if (km !== o.km) { o.km = km; if (o.pet) liberar(o.pet.g); o.pet = null; if (i.mascota) { o.pet = { x: o.x, y: 0, z: o.z, a: 0, g: crearMascota(i.mascota, i.mr) }; J.escena.add(o.pet.g); } }
    Prestados.poner(o, i.est, limpio);
    if (nuevo && !m.q) J.aviso('👋 ¡' + o.nombre + ' entró a Dylandia!'); // q: ya estaba jugando y apenas ahora se ve
  }
  // Lleva un carro o persona hacia lo último que llegó por la red
  function suavizar(v, dt) {
    const r = v.red; if (!r) return; const e = Math.min(.25, ahora - r.t), x = r.x + r.vx * e, z = r.z + r.vz * e, k = Math.hypot(x - v.x, z - v.z) > 14 ? 1 : 1 - Math.exp(-13 * dt);
    v.x += (x - v.x) * k; v.z += (z - v.z) * k; v.y += (r.y - v.y) * k; v.a += Math.atan2(Math.sin(r.a - v.a), Math.cos(r.a - v.a)) * k; v.vx = r.vx; v.vz = r.vz; v.s = r.s;
  }
  function recibir(m) {
    const c = J.carrera(), mia = c && c.multi && c.multi.sala === m.sala;
    if (m.t === 'hola') { if (verJ && m.ver && m.ver !== verJ) J.aviso('🔄 ¡Hay cosas nuevas! Recarga la página cuando termines'); verJ = verJ || m.ver || ''; yo = m.id; m.l.forEach(poner); pintar(); }
    else if (m.t === 'quien') { poner(m); pintar(); }
    else if (m.t === 'adios') { const o = otros.get(m.id); if (o && !m.q) J.aviso('👋 ' + o.nombre + ' se fue'); Casas.seFue(m.id); quitar(m.id); Prestados.recibir(m); pintar(); }
    else if (m.t === 'e') for (const [id, x, y, z, a, vx, vz, s, ro, vo] of m.l) { const o = otros.get(id); if (o) o.red = { x, y, z, a, vx, vz, s, ro: ro || 0, vo: vo || 0, t: ahora }; }
    else if (m.t === 'salas') { salas = m.l; pintar(); if (salas.some(q => falta(q.pista))) Editor.traer().then(pintar); }
    else if (m.t === 'amistad') { Amistad.recibir(m); pintar(); }
    else if (m.t === 'pista') Editor.nueva(m);
    else if ((m.t === 'invita' || m.t === 'arranca') && /^x_/.test(m.pista) && !m.ya) Editor.traer().then(() => recibir({ ...m, ya: 1 }));
    else if (m.t === 'invita') invitar(m);
    else if (m.t === 'cerrada') { J.aviso('Esa carrera ya empezó o está llena'); ver('sala', false); }
    else if (m.t === 'arranca') { modo = m.modo; const r = ruta(m.pista); ver('invitacion', false); if (r) J.empezar(r, { sala: m.sala, modo: m.modo, semilla: m.semilla, dif: m.dif, jugadores: m.jug, yo, anfitrion: m.anfitrion === yo }, Object.prototype.hasOwnProperty.call(CIUDADES, m.ciudad) ? m.ciudad : 'dilania'); }
    else if (m.t === 'anfitrion') { if (mia && m.id === yo) J.serAnfitrion(); }
    else if (m.t === 'bots') { if (mia && !c.multi.anfitrion) m.l.forEach(([x, y, z, a, vx, vz, s], i) => { if (c.rivales[i]) c.rivales[i].red = { x, y, z, a, vx, vz, s, t: ahora }; }); }
    else if (m.t === 'g') { const o = otros.get(m.id); const g = String(m.g); if (o && o.ciudad === J.ciudad()) { if (g.startsWith('t:')) Tropiezos.recibir(o, g.slice(2)); else if (g.startsWith('m:')) { if (o.pet) Mimos.truco(o.pet, g.slice(2)); } else Gestos.mostrar(m.id, g); } }
    else if (m.t === 'gp') { salaGP = m.sala; ver('sala', false); GranPremio.recibir(m); }
    else if (m.t === 'auxilio' || m.t === 'rescate' || m.t === 'pagado') Rescate.recibir(m);
    else if (m.t === 'casa') Casas.recibir(m);
    else if (m.t === 'mapa') Aldea.recibir(m);
    else if (m.t === 'cosa') Parque.recibir(m);
    else if (m.t === 'juego') Familia.recibir(m);
    else if (m.t === 'toma' || m.t === 'da' || m.t === 'devuelve') Prestados.recibir(m);
    else if (m.t === 'orden' && mia) J.orden(m.l);
  }
  function paso(dt) {
    ahora += dt; if (!activa()) return;
    if ((reloj -= dt) <= 0) {
      reloj = .066; mandarInfo(); const p = J.pose(), d = antes ? Math.max(.03, ahora - antes.t) : 1, R = v => Math.round(v * 100) / 100;
      const vx = p.vx ?? (antes ? (p.x - antes.x) / d : 0), vz = p.vz ?? (antes ? (p.z - antes.z) / d : 0); antes = { x: p.x, z: p.z, t: ahora };
      enviar({ t: 'e', e: [p.x, p.y, p.z, p.a, Math.abs(vx) < 90 ? vx : 0, Math.abs(vz) < 90 ? vz : 0, p.s, ...(p.ro || p.vo ? [p.ro, p.vo] : [])].map(R) });
      const c = J.carrera(); if (c && c.multi && c.multi.anfitrion && c.rivales.length) enviar({ t: 'bots', l: c.rivales.map(v => [v.x, v.y, v.z, v.a, v.vx, v.vz, v.s].map(R)) });
    }
    for (const o of otros.values()) {
      if (!o.red || o.ciudad !== J.ciudad()) { o.g.visible = false; if (o.auto) { o.auto.g.visible = false; o.auto.x = 9999; } if (o.pet) o.pet.g.visible = false; continue; }
      const cam = J.camara.position, cerca = Math.hypot(o.x - cam.x, o.z - cam.z) > 6.5 && !Familia.oculto(o.id); o.l1.visible = cerca; if (o.auto) o.l2.visible = cerca; // pegado a la cámara taparía todo
      suavizar(o, dt); o.g.visible = !o.auto && !o.pas; const vel = Math.hypot(o.vx, o.vz);
      if (o.auto) { const v = o.auto; v.g.visible = true; v.dir = Math.max(-1, Math.min(1, -Math.atan2(Math.sin(o.a - v.a), Math.cos(o.a - v.a)) * 6)); Object.assign(v, { x: o.x, y: o.y, z: o.z, a: o.a, vx: o.vx, vz: o.vz }); for (const [k, q] of [['rolido', o.red.ro], ['voltea', o.red.vo]]) v[k] = q ? (v[k] || 0) + (q - (v[k] || 0)) * (1 - Math.exp(-14 * dt)) : 0; J.pintarAuto(v, dt); }
      else { o.g.position.set(o.x, o.y, o.z); o.g.rotation.set(0, o.a, 0); enderezar(o.g); { const alto = o.y - Ciudad.suelo(o.x, o.z); if (!o.sen) Tropiezos.inercia(o.g, vel, dt); animarPersona(o.g, vel, dt, alto > .35 && !o.sen); if (!o.sen) { Parque.pose(o, o.g); Tropiezos.ver(o, o.g, dt); } if (Mapas.nadando(o) && !Buceo.amigo(o, vel)) { o.g.position.y -= 1.05; Mapas.bracear(o.g, vel); } if (o.sen === 1) Lugares.pose(o.g); else if (o.sen) { Disco.pose(o.g, o.sen); o.bailo = true; } else if (o.bailo) { o.bailo = false; Disco.quieto(o.g); } Lugares.paracaidas(o.g, alto > (Ciudad.tema.paracaidas || 4) && !o.sen); } }
      if (o.pet) { o.pet.g.visible = !o.auto && !o.pas && o.y > -1.2; if (o.auto) { o.pet.x = o.x; o.pet.z = o.z; } else seguirMascota(o.pet, o.x, o.y, o.z, o.a, dt); }
    }
  }

  // ---------- Invitaciones y sala ----------
  function invitar(m) {
    const c = J.carrera(), r = ruta(m.pista); if (!r || J.volando() || Policia.preso() || (c && c.multi && c.fase !== 'fin')) return; const T = CIUDADES[m.ciudad];
    invitacion = m; $('i-texto').textContent = `${r.texto ? r.ico : '🏁'} ¡${m.de} te invita a ${r.texto ? 'jugar' : 'correr'} "${r.nombre}"${T && !r.olim && m.ciudad !== J.ciudad() ? ' en ' + T.ico + ' ' + T.nombre : ''}!`; ver('invitacion', true); Sonido.fanfarria(); clearTimeout(tInv); tInv = setTimeout(() => ver('invitacion', false), 15000);
  }
  const unirse = id => { Familia.acabar(); entrarSala(id); };
  const entrarSala = id => { J.prepararSala(); enviar({ t: 'unir', sala: id }); ver('sala', true); };
  const crear = (r, m = modo) => { J.prepararSala(); invitados = {}; modo = m || 'equipo'; enviar({ t: 'crear', pista: r.id, modo, ...(r.trivia ? { op: Concurso.opciones() } : GranPremio.es(r) ? { op: GranPremio.opciones(r), dif: J.dificultad() } : {}) }); ver('sala', true); };
  const boton = (txt, clase, f) => { const b = document.createElement('button'); b.className = clase; b.textContent = txt; b.onclick = f; return b; };
  const fila = (id, extra) => { const d = document.createElement('div'); d.className = 'persona'; const p = document.createElement('i'); p.style.background = tinte(id); const n = document.createElement('b'); n.textContent = nombreDe(id); d.append(p, n); if (extra) d.append(extra); return d; };
  function pintar() {
    Amistad.pintar(!!yo);
    const s = miSala(), abiertas = salas.filter(q => !q.corre && q !== s && ruta(q.pista));
    $('salas-abiertas').replaceChildren(...abiertas.slice(0, 2).map(q => boton(`🙋 Anotarme: ${ruta(q.pista).nombre}, de ${q.de || nombreDe(q.anfitrion)} (${q.jug.length}/${ruta(q.pista).max || 8})`, 'ficha boton', () => unirse(q.id))));
    $('a-texto').textContent = !yo ? (intentos ? 'No se pudo conectar. Sigo intentando…' : 'Conectando…') : [...otros.values()].some(o => o.amigo) ? 'Elige una carrera para invitar a tus amigos' : Amistad.hayGente() ? 'En el mapa solo ves a tus amigos. Mándales una solicitud 🤝' : 'Para jugar juntos, abran esta dirección en otro teléfono de la casa: ' + location.host;
    if (!s || s.corre || !ruta(s.pista)) { if (!$('sala').classList.contains('oculto') && !s && salas.length === 0) $('s-lista').replaceChildren(); return; }
    const mio = s.anfitrion === yo; const juego = ruta(s.pista).texto ? ruta(s.pista) : null; $('s-titulo').textContent = `${juego ? juego.ico : '🏁'} ${ruta(s.pista).nombre}`; ver('s-modos', !juego); $('s-van').textContent = juego ? 'Van a jugar' : 'Van a correr'; const faltan = juego ? (juego.min || 2) - s.jug.length : 0; $('s-empezar').textContent = faltan > 1 ? `⏳ Faltan ${faltan}` : faltan > 0 ? '⏳ Falta alguien' : '🏁 ¡EMPEZAR!'; $('s-empezar').disabled = faltan > 0; $('s-lista').replaceChildren(...s.jug.map(id => fila(id, id === s.anfitrion ? Object.assign(document.createElement('span'), { textContent: '👑' }) : null)));
    for (const b of document.querySelectorAll('#s-modos button')) { b.classList.toggle('activa', b.dataset.m === s.modo); b.disabled = !mio; }
    $('s-explica').textContent = juego ? juego.trivia ? Concurso.resumen(s.op) : juego.texto : s.modo === 'equipo' ? 'Si cualquiera de ustedes llega primero, ¡ganan todos!' : 'Cada uno corre por su cuenta';
    const libres = [...otros.values()].filter(o => o.amigo && !s.jug.includes(o.id)).map(o => o.id);
    $('s-invitar').replaceChildren(...libres.map(id => fila(id, boton(invitados[id] ? '✉️ Enviada' : '✉️ INVITAR', 'mini', () => { invitados[id] = 1; enviar({ t: 'invitar', a: id }); Sonido.aro(); pintar(); }))));
    $('s-sub').textContent = libres.length ? 'Invita a tus amigos' : s.jug.length > 1 ? 'Ya están todos' : 'Primero agrega amigos en ☰ Menú → 👥 Amigos'; ver('s-empezar', mio); $('s-espera').textContent = mio ? '' : `Esperando a que ${nombreDe(s.anfitrion)} empiece…`;
  }
  return {
    yo: () => activa() ? yo : 0, nombre: id => nombreDe(id), anfitrion: () => { const s = miSala(); return !!s && s.anfitrion === yo; }, sala: () => (miSala() || { jug: [] }).jug, salirSala() { const q = miSala(); if (q) enviar({ t: 'salgo', sala: q.id }); }, volverSala: id => { J.prepararSala(); enviar({ t: 'unir', sala: id }); ver('sala', true); }, enviar, limpio, activa, suavizar, paso, crear, lugar, otros, tinte, enVivo: () => activa() ? salas.filter(s => s.corre && !s.jug.includes(yo) && (ruta(s.pista) || {}).torneo) : [], hayAmigos: () => activa() && otros.size > 0,
    preparar(j) {
      J = j;
      $('i-si').onclick = () => { ver('invitacion', false); unirse(invitacion.sala); }; $('i-no').onclick = () => ver('invitacion', false);
      $('s-empezar').onclick = () => enviar({ t: 'empezar' }); $('s-salir').onclick = () => { const s = miSala(); if (s) enviar({ t: 'salgo', sala: s.id }); ver('sala', false); };
      $('s-modos').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { modo = b.dataset.m; Sonido.aro(); enviar({ t: 'modo', modo }); } };
      $('b-amigos').onclick = () => { J.soltar(); if (!quiere) empezar(nombre, true); pintar(); ver('amigos', true); }; $('a-solo').onclick = dejar; $('a-cerrar').onclick = () => ver('amigos', false); $('a-carreras').onclick = () => { ver('amigos', false); J.menuCarreras(); };
    },
    empezar,
    // Los otros humanos que corren conmigo
    corredores() { const c = J.carrera(); if (!c || !c.multi) return []; const ids = new Set(c.multi.jugadores.map(q => q.id)), s = salas.find(q => q.id === c.multi.sala); return [...otros.values()].filter(o => ids.has(o.id) && o.auto && (!s || s.jug.includes(o.id))); }
  };
})();
