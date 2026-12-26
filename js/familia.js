'use strict';
// 🎲 Juegos en familia: se invita como a una carrera y solo juegan los que aceptan. Los demás siguen en lo suyo y no ven nada.
// Las reglas y los puntos están en reglas.js y los lleva el servidor; aquí se dibuja y se avisa. Al final todos los que jugaron ganan monedas.
const Familia = (() => {
  let solo = '', grupo = 'fiesta', J, E = null, sala = 0, visto = 0, seg = -1, estrella = null, rayo = null; const cosas = new Map(), esquinas = new Map();
  const Mas = E => RobotsVista.es(E) ? RobotsVista : FamiliaMas, solitario = id => { solo = id; (Reglas.ficha(id).robots ? RobotsSolo : MesaSolo).iniciar(id); }; // los juegos con dibujo propio están en familiamas.js y robotsvista.js
  const yo = () => Red.yo() || (E && E.solo ? 1 : 0), aqui = () => !!E && E.c === Ciudad.id && !carrera && !vuelo, nombre = id => id === yo() ? 'Tú' : (Red.otros.get(id) || {}).nombre || '…', es = id => !!E && E.j === id;
  const mia = () => es('j_estrella') && E.d === yo() && !!yo(), busco = () => es('j_escondidas') && E.b.includes(yo()), reloj2 = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const cuento = () => aqui() && busco() && E.cuenta > 0, quieto = () => cuento() || (aqui() && FamiliaMas.congelado(E)), pista = () => E.s % 25 < 4; // cada 25 segundos los que buscan ven a todos en el mapa un momento
  const oculto = id => aqui() && busco() && !E.b.includes(id) && id in Object.fromEntries(E.p) && !(E.cuenta <= 0 && pista());

  // ---------- Dibujos ----------
  const brillo = (c, e = .4) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e }), COL = [0xff4d6d, 0x3aa0ff, 0xffd83d, 0x3ddc84, 0xa66bff, 0xff9a3d];
  function armar() {
    const f = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .62 : 1.4; f[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } f.closePath();
    const g = new THREE.ExtrudeGeometry(f, { depth: .4, bevelEnabled: true, bevelSize: .14, bevelThickness: .14, bevelSegments: 2 }); g.translate(0, 0, -.2); estrella = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xffd23f, emissive: 0xffa800, emissiveIntensity: .55 }));
    rayo = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 60, 14, 1, true).translate(0, 30, 0), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: .32, depthWrite: false, side: THREE.DoubleSide }));
    for (const m of [estrella, rayo]) { m.visible = false; J.escena.add(m); }
  }
  const geoGema = new THREE.OctahedronGeometry(1.2).scale(.85, 1.15, .85), geoGlobo = new THREE.SphereGeometry(1.35, 18, 14).scale(1, 1.18, 1), geoDisco = new THREE.CircleGeometry(8.4, 36).rotateX(-Math.PI / 2), geoLuz = new THREE.CylinderGeometry(.5, .5, 40, 10, 1, true).translate(0, 20, 0);
  function ponerCosas() { if (Mas(E).es(E)) return Mas(E).dibujar(E); // tesoros y globos: los que ya no están en la lista los recogió alguien
    const hay = new Set((E.l || []).map(q => q[0])), globo = es('j_globos'); for (const [k, m] of cosas) if (!hay.has(k)) { if (aqui()) { J.estallido(m.position.x, m.position.y, m.position.z, [m.userData.c, 0xffffff], 16, 6); const o = vehiculo() || jugador; if (Math.hypot(o.x - m.position.x, o.z - m.position.z) < 12) globo ? Sonido.salto() : Sonido.moneda(); } J.escena.remove(m); cosas.delete(k); }
    for (const [k, x, z] of E.l || []) if (!cosas.has(k)) { const c = COL[k % 6], m = new THREE.Mesh(globo ? geoGlobo : geoGema, brillo(c, .35)); m.castShadow = true; m.userData.c = c; m.position.set(x, Ciudad.suelo(x, z) + 2, z); const l = new THREE.Mesh(geoLuz, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide })); l.position.y = -2; m.add(l); J.escena.add(m); cosas.set(k, m); }
  }
  function ponerEsquinas() { for (const [k, id] of E.q || []) { let m = esquinas.get(k); if (!m) { m = new THREE.Mesh(geoDisco, new THREE.MeshBasicMaterial({ transparent: true, opacity: .62, depthWrite: false })); const x = Reglas.lado(Math.floor(k / 8)), z = Reglas.lado(k % 8); m.position.set(x, Ciudad.suelo(x, z) + .14, z); J.escena.add(m); esquinas.set(k, m); } if (m.userData.id !== id) { if (m.userData.id !== undefined || id === yo()) { if (id === yo()) { Sonido.aro(); J.estallido(m.position.x, 1, m.position.z, [new THREE.Color(Red.tinte(id)).getHex(), 0xffffff], 12, 5); } } m.userData.id = id; m.material.color.set(Red.tinte(id)); } } }
  function lugarEstrella() { if (mia()) { const o = vehiculo() || jugador; return [o.x, o.y, o.z, carro ? 4 : 3.2]; } const o = E.d && Red.otros.get(E.d); if (o && o.red) return [o.x, o.y, o.z, o.auto ? 4 : 3.4]; return [E.x, Ciudad.suelo(E.x, E.z), E.z, 2.2]; }
  // Lo más cercano a donde conviene ir
  function meta(o) { if (Mas(E).es(E)) return Mas(E).meta(E); if (es('j_estrella')) return mia() ? null : lugarEstrella(); let m = null, d = 1e9; for (const q of cosas.values()) { const e = Math.hypot(q.position.x - o.x, q.position.z - o.z); if (e < d) { d = e; m = [q.position.x, 0, q.position.z]; } } return m; }
  function paso(dt) {
    if (E && (visto += dt) > 7) return acabar(); const ve = aqui(); if (!E) return; if (!estrella) armar(); if (carrera && !carrera.multi) return salir();
    ver('caza', ve); ver('ojos', cuento()); Mas(E).paso(E, dt, ve); for (const m of cosas.values()) { m.visible = ve; m.rotation.y = tiempo * 1.6; m.position.y += Math.cos(tiempo * 2 + m.position.x) * dt * .3; } for (const m of esquinas.values()) m.visible = ve; estrella.visible = ve && es('j_estrella'); rayo.visible = estrella.visible && !E.d; if (!ve) return;
    const o = vehiculo() || jugador; if (estrella.visible) { const [x, y, z, h] = lugarEstrella(); estrella.position.set(x, y + h + Math.sin(tiempo * 3) * .25, z); estrella.rotation.y = tiempo * 2.4; estrella.scale.setScalar(mia() ? .42 : E.d ? .8 : 1.25); rayo.position.set(x, y, z); if (mia() && Math.random() < .4) Particulas.lanzar(o.x + al(-.6, .6), o.y + 2.6, o.z + al(-.6, .6), 0, .6, 0, 0xffd23f, .22, .7, 0); }
    const g = meta(o); if (g && !flechaD.visible && Math.hypot(g[0] - o.x, g[2] - o.z) > 9) Guia.hacia(g[0], g[2], Reglas.ficha(E.j).ico);
  }
  function limpiar() { for (const m of [...cosas.values(), ...esquinas.values()]) J.escena.remove(m); cosas.clear(); esquinas.clear(); FamiliaMas.limpiar(); RobotsVista.limpiar(); if (estrella) estrella.visible = rayo.visible = false; }
  function acabar() { E = null; RetosFamilia.cerrar(); MesaSolo.parar(); RobotsSolo.parar(); Olimpo.cerrar(); ver('caza', false); ver('ojos', false); limpiar(); if (!Pruebas.solo) Pruebas.cerrar(); }
  const salir = () => { if (!E && !RetosFamilia.activo && !MesaVista.activo) return Olimpo.salir(); if (MesaSolo.activo || RobotsSolo.activo) return acabar(); Red.enviar({ t: 'salgo', sala }); acabar(); };

  // ---------- Marcador ----------
  function calor() { // para el que busca: qué tan cerca está el escondido más cercano
    const o = vehiculo() || jugador; let d = 1e9; for (const q of Red.otros.values()) if (q.red && q.ciudad === Ciudad.id && !E.b.includes(q.id) && E.p.some(e => e[0] === q.id)) d = Math.min(d, Math.hypot(q.x - o.x, q.z - o.z)); return d < 22 ? '🔥 ¡Quema!' : d < 50 ? '♨️ Caliente' : d < 110 ? '🌤️ Tibio' : '🧊 Frío';
  }
  function pintar() {
    $('cz-reloj').textContent = `${Reglas.ficha(E.j).ico} ${reloj2(E.s)}`; const t = (txt, c = '') => Object.assign(document.createElement('span'), { textContent: txt, className: c }); let l;
    Mas(E).pintar(E); if (Reglas.ficha(E.j).robots) l = [t(`Nosotros ${E.n}`, 'yo'), t(`🤖 ${E.m.rn}`)]; else if (Reglas.ficha(E.j).equipo) l = [t(`Entre todos: ${E.n} de ${E.meta}`, 'yo')]; else if (es('j_escondidas')) { const n = E.p.length - E.b.length; l = E.cuenta > 0 ? [t(`¡A esconderse! ${E.cuenta}`, 'yo')] : [t(busco() ? calor() : '🤫 Escondido', 'yo'), t(`Faltan ${n}`)]; }
    else l = [...E.p].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, n]) => t(`${es('j_estrella') && id === E.d ? '⭐ ' : ''}${nombre(id)} ${n}`, id === yo() ? 'yo' : ''));
    $('cz-puntos').replaceChildren(...l); $('caza').classList.toggle('mia', mia()); $('oj-n').textContent = E.cuenta || '';
  }
  function irA(c) { // todos al mismo lugar que quien invitó
    if (carrera || c === Ciudad.id) return; if (c === 'f_mega') return MegaPista.entrar(); if (MegaPista.aqui()) MegaPista.salir(); if (c !== Ciudad.id) cambiarCiudad(c);
  }
  function limpiaPaneles() { J.soltar(); Trabajos.parar(true); Policia.soltar(); Paneles.cerrar('olimpo', 'retofam', 'mesaj'); ver('invitacion', false); ver('hud', true); }
  function preparaMesa() { limpiaPaneles(); if (carrera && !carrera.multi) salirCarrera(); Sonido.fanfarria(); }
  function recibir(m) {
    if (MesaSolo.activo || (RobotsSolo.activo && m.sala !== 'solo')) acabar(); // empezó un juego con amigos: el de solo se cierra
    { // el Gran Torneo se juega en su propio mapa (pruebas3d.js)
      const f = Reglas.ficha(m.j); if (f && f.torneo) { if (m.ve) return Pruebas.mirar(m); if (m.e === 'fin') return Pruebas.final(); if (!Pruebas.activo || Pruebas.solo) { if (Pruebas.activo) Pruebas.cerrar(true); if (E || MesaVista.activo || RetosFamilia.activo || Olimpo.activo) acabar(); limpiaPaneles(); if (carrera && !carrera.multi) salirCarrera(); irA(Patio.ID); } sala = m.sala; return Pruebas.recibir(m, m.sala); } if (Pruebas.activo) Pruebas.cerrar(true);
    }
    if (m.e === 'fin' && (Reglas.ficha(m.j) || {}).olim) return Olimpo.final(); if (m.e === 'fin') return final(m); if (!Reglas.ficha(m.j)) return;
    if (Reglas.ficha(m.j).reto) { if (E || MesaVista.activo) acabar(); if (!RetosFamilia.activo) { limpiaPaneles(); if (carrera && !carrera.multi) salirCarrera(); Sonido.fanfarria(); } sala = m.sala; return RetosFamilia.recibir(m); }
    if (Reglas.ficha(m.j).olim) { if (E || MesaVista.activo || RetosFamilia.activo) acabar(); if (!Olimpo.activo) { limpiaPaneles(); if (carrera && !carrera.multi) salirCarrera(); Sonido.fanfarria(); } sala = m.sala; return Olimpo.recibir(m); } if (Olimpo.activo) Olimpo.cerrar();
    if (Reglas.ficha(m.j).mesa) { if (E) acabar(); if (RetosFamilia.activo) RetosFamilia.cerrar(); if (!MesaVista.activo) preparaMesa(); sala = m.sala; return MesaVista.recibir(m); }
    if (MesaVista.activo) MesaVista.cerrar(); if (RetosFamilia.activo) RetosFamilia.cerrar(); const antes = E, nuevo = !E || sala !== m.sala; if (nuevo) limpiar(); E = { ...m, p: m.p || [], b: m.b || [] }; sala = m.sala; visto = 0;
    if (nuevo) { limpiaPaneles(); irA(m.c); J.botones(); Sonido.fanfarria(); J.aviso(es('j_escondidas') ? busco() ? '🙈 ¡Te toca buscar! Cuenta mientras se esconden' : '🏃 ¡Escóndete! Tienes poco tiempo' : `${Reglas.ficha(m.j).ico} ¡${Reglas.ficha(m.j).nombre}! ${es('j_esquinas') ? 'Pinta más esquinas que nadie' : Mas(E).es(E) ? Mas(E).COMO[E.j] : 'Sigue la flecha amarilla'}`); }
    else if (es('j_estrella') && E.d !== antes.d) { if (mia()) { Sonido.fanfarria(); const o = vehiculo() || jugador; J.estallido(o.x, o.y + 3, o.z, J.FIESTA, 20); J.aviso('⭐ ¡La tienes! ¡Que no te alcancen!'); } else if (E.d) { Sonido.estrella(); J.aviso(antes.d === yo() ? `⭐ ¡${nombre(E.d)} te alcanzó! Ve por ella` : `⭐ ¡${nombre(E.d)} tiene la estrella!`); } else J.aviso('⭐ ¡La estrella cambió de lugar!'); }
    else if (es('j_escondidas')) {
      if (antes.cuenta > 0 && !E.cuenta) { Sonido.fanfarria(); J.aviso(busco() ? '👀 ¡Ya! Búscalos: mira si estás frío o caliente' : '🤫 ¡Ya salieron a buscarte!'); }
      for (const id of E.b) if (!antes.b.includes(id)) { if (!E.h || !E.h.includes(id)) { J.aviso(id === yo() ? '🙈 ¡Ahora te toca buscar a ti!' : `🙈 Ahora busca ${nombre(id)}`); continue; } Sonido.aro(); J.aviso(id === yo() ? `👀 ¡${nombre((E.h || [])[0])} te encontró! Ahora ayudas a buscar` : `👀 ¡Encontraron a ${nombre(id)}!`); } if (busco() && !E.cuenta && E.s % 25 === 3 && antes.s !== E.s) J.aviso('🗺️ ¡Pista! Mira el mapa: ahí están');
    }
    if (!nuevo) Mas(E).cambio(E, antes); if (aqui()) { ponerCosas(); if (E.q) ponerEsquinas(); } if (E.s <= 10 && E.s > 0 && E.s !== seg && aqui()) Sonido.bip(false); seg = E.s; pintar();
  }
  function final(m) { // jugar siempre da monedas; hasta 250 al día
    const f = Reglas.ficha(m.j), yo = () => m.solo ? MesaSolo.YO : Red.yo(); acabar(); solo = m.solo ? m.j : ''; if (!f) return; const l = Array.isArray(m.p) ? m.p : [], i = l.findIndex(q => q[0] === yo()); if (i < 0) return; const hoy = new Date().toLocaleDateString('sv'), g = J.guardado; if (!g.familia || g.familia.dia !== hoy) g.familia = { dia: hoy, n: 0 }; const n = Math.max(0, Math.min(250 - g.familia.n, 25 + (f.equipo ? m.gano ? 15 : 0 : l[i][2] === l[0][2] ? 10 : 0))); g.familia.n += n; if (n) J.ganar(n); Niveles.sumar('familia', m.solo ? 15 : 45); const dia = f.reto && n ? Retos.gemas(f.id, m.gano ? 2 : 1) : 0; if (f.reto && (!f.equipo || m.gano)) Retos.logro('familia'); if (f.reto) Puntos.sumar(f.id, Math.min(200, Math.max(0, +l[i][2] || 0) * 10)); J.guardar(); J.soltar();
    $('cz-titulo').textContent = m.solo && l.length < 2 ? m.gano ? '🎉 ¡Lo lograste!' : '👏 ¡Buen intento! La próxima sale mejor' : f.robots ? m.gano ? '🎉 ¡Le ganaron a los robots!' : '🤖 ¡Casi! Los robots quieren la revancha' : f.equipo ? m.gano ? '🎉 ¡Lo lograron entre todos!' : '👏 ¡Casi! Buen trabajo en equipo' : f.reto ? '🏆 ¡Gran concurso terminado!' : f.mesa ? l.length > 1 && l[0][2] === l[1][2] ? `${f.ico} ¡Empate!` : l[0][0] === yo() ? `${f.ico} ¡Ganaste!` : `${f.ico} ¡Ganó ${l[0][1]}!` : `${f.ico} ¡Se acabó el tiempo!`;
    $('cz-lista').replaceChildren(...l.map(([id, nom, p], k) => { const li = document.createElement('li'); if (id === yo()) li.className = 'yo'; li.append(Object.assign(document.createElement('b'), { textContent: `${f.equipo ? '🤝' : ['🥇', '🥈', '🥉'][k] || '🎖️'} ${id === yo() ? 'Tú' : nom}` }), Object.assign(document.createElement('span'), { textContent: f.reto && f.equipo ? `${p} de 6 ✅` : `${p} ${{ j_escondidas: 'puntos', j_semaforo: 'puntos', j_congela: 'puntos', j_respuesta: 'puntos', r_saber: 'puntos' }[f.id] || (f.mesa ? '⭐' : f.ico)}` })); return li; }));
    $('cz-premio').textContent = n ? `¡Qué buen juego! +${n} 🪙${dia ? ` +${dia} 💎` : ''}` : '¡Qué buen juego!'; $('cz-premio').textContent += ' ' + Retos.noticias(); ver('fin-caza', true); Sonido.fanfarria();
  }
  function abrir(que) {
    if (['reto', 'juego', 'mesa', 'fiesta', 'robots'].includes(que)) grupo = que; $('fa-grupos').replaceChildren(...[['robots', '🤖 En equipo'], ['fiesta', '🎉 De fiesta'], ['mesa', '🎲 De mesa'], ['juego', '🏃 Para moverse'], ['reto', '🧠 Para pensar']].map(([k, t]) => Object.assign(document.createElement('button'), { className: 'ficha boton' + (k === grupo ? ' activa' : ''), textContent: t, onclick() { Sonido.aro(); abrir(k); } })));
    J.soltar(); ['amigos', 'fin-caza', 'menu', 'retos'].forEach(i => ver(i, false)); $('fa-texto').textContent = grupo === 'robots' ? 'Todos juntos contra los robots. Con 🤖 Solo, practicas sin amigos' : Red.hayAmigos() ? 'Escoge uno e invita. Solo juega quien quiera' : grupo === 'mesa' ? 'Los que tienen 🤖 o 🙂 se juegan sin amigos. Para los demás, abran la misma dirección en otro teléfono' : 'Se juega con amigos conectados. Abran la misma dirección en otro teléfono'; ver('familia', true);
    $('fa-lista').replaceChildren(...Reglas.JUEGOS.filter(q => !q.olim && (q.robots ? 'robots' : q.fiesta ? 'fiesta' : q.mesa ? 'mesa' : q.reto ? 'reto' : 'juego') === grupo).map(q => { const b = document.createElement('button'), d = document.createElement('span'); b.append(Object.assign(document.createElement('em'), { textContent: q.ico }), d); d.append(Object.assign(document.createElement('b'), { textContent: q.nombre }), Object.assign(document.createElement('small'), { textContent: q.texto })); const va = () => { Sonido.aro(); ver('familia', false); salir(); solitario(q.id); }; b.onclick = () => { if (!Red.hayAmigos()) { if (q.solo) va(); else Sonido.no(); return; } ver('familia', false); salir(); Red.crear(q); }; if (!q.solo) return b; const par = document.createElement('div'), s = document.createElement('button'), robot = q.solo === 'robot'; par.className = 'fa-par'; s.className = 'fa-solo'; s.append(Object.assign(document.createElement('em'), { textContent: robot ? '🤖' : '🙂' }), Object.assign(document.createElement('b'), { textContent: 'Solo' })); s.setAttribute('aria-label', robot ? `${q.nombre} contra el robot` : `${q.nombre}: jugar solo`); s.onclick = va; par.append(b, s); return par; }));
  }
  return {
    paso, recibir, acabar, salir, abrir, preparaMesa, mia, quieto, oculto, get estado() { return E; },
    // Para el mapa de la esquina
    marcas() { if (!aqui()) return []; if (Mas(E).es(E)) return Mas(E).marcas(E); const o = vehiculo() || jugador; if (es('j_estrella')) return mia() ? [] : [['⭐', ...lugarEstrella()]]; return [...cosas.values()].sort((a, b) => Math.hypot(a.position.x - o.x, a.position.z - o.z) - Math.hypot(b.position.x - o.x, b.position.z - o.z)).slice(0, 5).map(m => [Reglas.ficha(E.j).ico, m.position.x, 0, m.position.z]); },
    esquinas: () => aqui() && RobotsVista.es(E) ? RobotsVista.esquinas(E) : aqui() && E.q ? E.q.map(([k, id]) => [Reglas.lado(Math.floor(k / 8)), Reglas.lado(k % 8), Red.tinte(id)]) : [],
    preparar(j) { J = j; $('a-familia').onclick = () => abrir('fiesta'); $('b-refam').onclick = () => abrir('reto'); $('rf-salir').onclick = () => { salir(); J.aviso('👋 Saliste del reto'); }; $('fa-cerrar').onclick = () => ver('familia', false); $('cz-salir').onclick = $('oj-salir').onclick = () => { salir(); J.aviso('👋 Saliste del juego'); }; $('cz-otra').onclick = () => { ver('fin-caza', false); solo ? solitario(solo) : Red.volverSala(sala); }; $('cz-otro').onclick = () => abrir(); $('cz-cerrar').onclick = () => { ver('fin-caza', false); Retos.entregar(); }; }
  };
})();
