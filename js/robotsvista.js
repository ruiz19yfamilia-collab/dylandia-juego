'use strict';
// 🤖 Cómo se ven los juegos en equipo contra los robots (las reglas están en robots.js). familia.js llama a estas funciones, igual que a las de familiamas.js.
// RobotsSolo juega lo mismo sin nadie conectado: el árbitro corre en este teléfono.
const RobotsVista = (() => {
  const VERDE = 0x2fdc6a, MORADO = 0xa66bff, cosas = new Map(), bots = []; let J, rampa = 0;
  const yo = () => Red.yo() || 1, es = E => !!E && !!E.m && !!E.m.r && (Reglas.ficha(E.j) || {}).robots, nombre = id => id === yo() ? 'Tú' : (Red.otros.get(id) || {}).nombre || '…', o = () => vehiculo() || jugador;
  const pos = id => { if (id === yo()) return o(); const q = Red.otros.get(id); return q && q.red && q.ciudad === Ciudad.id ? q : null; };
  const poner = (k, crea) => { let m = cosas.get(k); if (!m) { m = crea(); J.escena.add(m); cosas.set(k, m); } m.userData.va = true; return m; };
  function limpiar() { for (const m of cosas.values()) Mision.quitar(m); cosas.clear(); for (const b of bots.splice(0)) liberar(b.g); ver('fam-cartel', false); }
  const suelo = (x, z) => Math.max(0, Ciudad.suelo(x, z)), en = (g, x, z, y = 0) => { g.position.set(x, suelo(x, z) + y, z); return g; };
  function objeto(ico, x, z, c) { const g = new THREE.Group(), s = cartel(ico, 3); s.position.y = 2.6; g.add(s, Mision.luz(0, 0, 0, c, .5)); return en(g, x, z); }
  function rotulado(g, t, y = 8) { const s = letrero(t); s.scale.multiplyScalar(2.6); s.position.y = y; g.add(s); return g; }
  // El cohete crece con cada pieza
  function cohete(n, meta, c) {
    const g = new THREE.Group(), T = Math.max(1, Math.round(n / meta * 8)), p = [{ g: new THREE.CylinderGeometry(4.2, 4.6, .5, 24), p: [0, .25, 0], c: 0x8c95a8 }]; if (n) for (let i = 0; i < T; i++) { if (i < 6) p.push({ g: new THREE.CylinderGeometry(1.5, 1.5, 1.1, 18), p: [0, 1.6 + i * 1.12, 0], c: i % 2 ? 0xffffff : c }); if (i === 1) for (const a of [0, 2.09, 4.19]) p.push({ ...caja(.25, 2.2, 1.7, 0, 0, 0, c, null, .06), p: [Math.sin(a) * 1.9, 1.8, Math.cos(a) * 1.9], r: [0, a, 0] }); if (i === 4) p.push({ g: new THREE.SphereGeometry(.62, 14, 10), p: [0, 5.3, 1.25], c: 0x7fe3ff }); if (i === 7) p.push({ g: new THREE.ConeGeometry(1.5, 2.6, 18), p: [0, 9, 0], c }); }
    const m = new THREE.Mesh(juntar(p), matMate); m.castShadow = true; g.add(m); return g;
  }
  function dibujar(E) {
    if (!es(E)) return; for (const m of cosas.values()) m.userData.va = false; const m = E.m, C = E.c === Ciudad.id;
    if (E.j === 'e_estrellas') for (const [k, x, z] of E.l || []) poner('s' + k, () => objeto('⭐', x, z, 0xffe27a));
    if (E.j === 'e_cohete') { for (const [k, x, z, i] of E.l || []) poner('p' + k, () => objeto(Reglas.PIEZAS[i], x, z, 0x7fe3ff)); poner('b' + E.n, () => en(rotulado(cohete(E.n, E.meta, 0x2fbf71), '¡Nuestra base!', 12.5), ...m.b)); poner('zona', () => en(Mision.circulo(0, 0, 0, 9, VERDE), ...m.b)); poner('B' + m.rn, () => en(rotulado(cohete(m.rn, E.meta, 0x8f4fe8), 'Base robot', 12.5), ...m.rb)); for (const [id, i] of m.ll) poner(`l${id}.${i}`, () => { const g = new THREE.Group(); g.add(cartel(Reglas.PIEZAS[i], 2)); g.userData.de = id; return g; }); }
    if (E.j === 'e_ciudad') for (const [k, d] of m.q) { const g = poner('q' + k, () => en(new THREE.Mesh(new THREE.CircleGeometry(8.4, 32).rotateX(-Math.PI / 2), Object.assign(new THREE.MeshBasicMaterial({ transparent: true, opacity: .62, depthWrite: false }), { userData: { mio: true } })), Reglas.lado(Math.floor(k / 8)), Reglas.lado(k % 8), .14)); if (g.userData.d !== d) { if (g.userData.d !== undefined && C && Math.hypot(g.position.x - o().x, g.position.z - o().z) < 14) estallido(g.position.x, 1, g.position.z, [d === 1 ? VERDE : MORADO, 0xffffff], 12, 5); g.userData.d = d; g.material.color.set(d === 1 ? VERDE : MORADO); } }
    if (E.j === 'e_antorcha') {
      m.e.forEach(([x, z], i) => { const f = i < E.n, b = i < m.rn; poner(`e${i}.${f ? 1 : i === E.n ? 2 : 0}.${b ? 1 : 0}`, () => { const g = new THREE.Group(), q = new THREE.Mesh(juntar([{ g: new THREE.CylinderGeometry(.5, .75, 3.4, 12), p: [0, 1.7, 0], c: 0xe4dcc8 }, { g: new THREE.CylinderGeometry(1.5, .7, 1, 16), p: [0, 3.8, 0], c: 0xffc91f }]), matMate); q.castShadow = true; g.add(q); if (f) { const s = cartel('🔥', 3.4); s.position.y = 5.8; g.add(s); } if (i === E.n) g.add(Mision.circulo(0, 0, 0, 8, 0xffd23f), Mision.luz(0, 0, 0, 0xffd23f, 1.2)); if (b) { const s = cartel('🤖', 1.8); s.position.set(1.8, 3, 0); g.add(s); } return en(g, x, z); }); });
      poner('t', () => { const g = new THREE.Group(); g.add(cartel('🔥', 2.4), Mision.luz(0, -2, 0, 0xff9a3d, .5)); g.userData.antorcha = true; return g; });
    }
    for (const [k, g] of cosas) if (!g.userData.va) { if (C && 'sp'.includes(k[0])) { estallido(g.position.x, g.position.y + 2.4, g.position.z, FIESTA, 14, 5); if (Math.hypot(g.position.x - o().x, g.position.z - o().z) < 12) Sonido.moneda(); } Mision.quitar(g); cosas.delete(k); }
    m.r.forEach((r, i) => { let b = bots[i]; if (!b) { b = bots[i] = { g: Historia.chispin([0xa66bff, 0xff8fd0, 0x5bc0eb, 0xffa94d][i % 4]), x: r[0], z: r[1], a: 0, c: 0 }; b.g.scale.setScalar(1.7); J.escena.add(b.g); } b.r = [...r]; b.t = 0; if (b.llevaba !== r[5]) { if (b.s) { b.g.remove(b.s); liberar(b.s); b.s = null; } if (r[5]) { b.s = cartel(Reglas.PIEZAS[r[5] - 1], 1.1); b.s.position.y = 2.9; b.g.add(b.s); } b.llevaba = r[5]; } });
  }
  function paso(E, dt, ve) {
    if (!es(E)) { if (cosas.size || bots.length) limpiar(); return; } ver('fam-cartel', ve); const m = E.m;
    for (const [k, g] of cosas) { g.visible = ve; if ('sp'.includes(k[0])) g.children[0].position.y = 2.6 + Math.sin(tiempo * 2.4 + g.position.x) * .25; if (g.userData.de) { const p = pos(g.userData.de); g.visible = ve && !!p; if (p) g.position.set(p.x, p.y + 4.4, p.z); } if (g.userData.antorcha) { const p = m.d && pos(m.d); g.position.set(p ? p.x : m.t[0], (p ? p.y + 4.2 : suelo(...m.t) + 2.2) + Math.sin(tiempo * 4) * .15, p ? p.z : m.t[1]); } }
    for (const b of bots) { // entre un aviso y otro el robot sigue andando igual que en las reglas: primero a lo largo y luego a lo ancho
      b.g.visible = ve; if (!ve || !b.r) continue; const r = b.r, v = r[4] * dt; if (Math.abs(r[2] - r[0]) > .05) r[0] += Math.sign(r[2] - r[0]) * Math.min(Math.abs(r[2] - r[0]), v); else r[1] += Math.sign(r[3] - r[1]) * Math.min(Math.abs(r[3] - r[1]), v);
      const px = b.x, pz = b.z, lejos = Math.hypot(r[0] - b.x, r[1] - b.z) > 40, k = lejos ? 1 : suave(7, dt); b.x = mezcla(b.x, r[0], k); b.z = mezcla(b.z, r[1], k); const vx = b.x - px, vz = b.z - pz; if (Math.hypot(vx, vz) > .01) b.a += difAng(Math.atan2(vx, vz), b.a) * suave(9, dt);
      const q = o(), d = Math.hypot(q.x - b.x, q.z - b.z); if (d < 3) { b.salta = Math.max(b.salta || 0, .5); if (!b.dijo) { b.dijo = 6; Sonido.tono(9); } } b.dijo = Math.max(0, (b.dijo || 0) - dt); b.salta = Math.max(0, (b.salta || 0) - dt); b.g.position.set(b.x, suelo(b.x, b.z) + Math.abs(Math.sin(tiempo * 9)) * .06 + Math.sin(b.salta * 6.28) * .8, b.z); b.g.rotation.y = b.a; b.g.rotation.x = Math.min(.16, Math.hypot(vx, vz) / Math.max(dt, .001) * .012);
    }
  }
  function pintar(E) {
    if (!es(E)) return; const m = E.m, c = $('fam-cartel'), T = E.meta, li = E.j === 'e_antorcha' && m.d === yo(), carga = (m.ll || []).find(q => q[0] === yo()); let t = '';
    if (E.j === 'e_estrellas') t = '⭐ ¡Atrapen estrellas!'; if (E.j === 'e_ciudad') t = '🎨 ¡Pasen por las esquinas!'; if (E.j === 'e_cohete') t = carga ? `${Reglas.PIEZAS[carga[1]]} ¡Llévala a la base verde!` : '🔎 Recoge una pieza';
    if (E.j === 'e_antorcha') t = li ? m.u === yo() && E.p.length > 1 ? '🤝 ¡Pásasela a otro!' : `🔥 ¡Prende la antorcha ${E.n + 1}!` : m.d ? m.u === m.d && E.p.length > 1 ? `🏃 ¡Corre donde ${nombre(m.d)}, te toca!` : `📣 ${nombre(m.d)} lleva el fuego` : '🔥 ¡Recojan la antorcha!';
    if (!c.querySelector('.duelo')) { const f = (cl, ico) => { const d = document.createElement('div'); d.className = cl; d.append(Object.assign(document.createElement('em'), { textContent: ico }), document.createElement('i'), document.createElement('span')); d.children[1].append(document.createElement('u')); return d; }, q = document.createElement('div'); q.className = 'duelo'; q.append(f('fam', '👨‍👩‍👧'), f('rob', '🤖')); c.replaceChildren(document.createElement('b'), q); } c.className = ''; const b = c.children[0]; if (b.textContent !== t) b.textContent = t;
    [E.n, m.rn].forEach((n, i) => { const f = c.children[1].children[i]; f.children[1].children[0].style.width = Math.min(100, n / T * 100) + '%'; const x = `${n}/${T}`; if (f.children[2].textContent !== x) f.children[2].textContent = x; });
  }
  function cambio(E, a) {
    if (!es(E) || !es(a)) return; const m = E.m, b = a.m; if (E.n > a.n) { if (E.j === 'e_antorcha') { Sonido.fanfarria(); J.aviso(E.p.length > 1 ? '🔥 ¡Prendida! Ahora la lleva otro' : '🔥 ¡Prendida! Sigue la próxima'); } else if (E.j === 'e_cohete') Sonido.fanfarria(); else Sonido.aro(); }
    if (m.rn > b.rn && E.j !== 'e_ciudad') Sonido.tono(1); if (E.j === 'e_antorcha' && m.d !== b.d && m.d) { Sonido.aro(); if (m.d === yo()) J.aviso('🔥 ¡Tienes la antorcha!'); }
    if (E.j === 'e_cohete' && m.ll.length > b.ll.length && m.ll.some(q => q[0] === yo()) && !b.ll.some(q => q[0] === yo())) { Sonido.estrella(); J.aviso('🔩 ¡La tienes! Llévala a la base verde'); }
    const va = E.n - m.rn, iba = a.n - b.rn; if (va > 0 && iba <= 0 && tiempo > rampa) { rampa = tiempo + 9; J.aviso('🎉 ¡Van ganando!'); } if (va < 0 && iba >= 0 && tiempo > rampa) { rampa = tiempo + 9; J.aviso('🤖 ¡Los robots los pasaron! ¡A correr!'); }
  }
  function meta(E) {
    const m = E.m, p = o(), cerca = l => l.reduce((a, q) => { const d = Math.hypot(q[0] - p.x, q[1] - p.z); return d < a[0] ? [d, q] : a; }, [1e9, null])[1], a = q => q && [q[0], 0, q[1]];
    if (E.j === 'e_estrellas') return a(cerca((E.l || []).map(q => [q[1], q[2]]))); if (E.j === 'e_cohete') return a(m.ll.some(q => q[0] === yo()) ? m.b : cerca((E.l || []).map(q => [q[1], q[2]])));
    if (E.j === 'e_ciudad') { const d = Object.fromEntries(m.q), l = []; for (let k = 0; k < 64; k++) if (d[k] !== 1) l.push([Reglas.lado(k >> 3), Reglas.lado(k % 8)]); return a(cerca(l)); }
    const solo = E.p.length < 2, mia = m.d === yo(); if (mia) return m.u === yo() && !solo ? null : a(m.e[E.n]); return m.d && m.u !== m.d ? a(m.e[E.n]) : a(m.t);
  }
  function marcas(E) { const m = E.m, l = m.r.map(r => ['🤖', r[0], 0, r[1]]); if (E.j === 'e_cohete') l.push(['🚀', m.b[0], 0, m.b[1]]); if (E.j === 'e_antorcha') l.push(['🔥', m.t[0], 0, m.t[1]], ...(m.e[E.n] ? [['🏛️', m.e[E.n][0], 0, m.e[E.n][1]]] : [])); if (E.l) { const p = o(); l.push(...[...E.l].sort((a, b) => Math.hypot(a[1] - p.x, a[2] - p.z) - Math.hypot(b[1] - p.x, b[2] - p.z)).slice(0, 4).map(q => [E.j === 'e_cohete' ? '🔩' : '⭐', q[1], 0, q[2]])); } return l; }
  const esquinas = E => es(E) && E.j === 'e_ciudad' ? E.m.q.map(([k, d]) => [Reglas.lado(k >> 3), Reglas.lado(k % 8), d === 1 ? '#2fdc6a' : '#a66bff']) : [];
  const COMO = { e_estrellas: '¡Más estrellas que los robots!', e_ciudad: 'Pinten la ciudad de verde', e_cohete: 'Lleven piezas a la base verde', e_antorcha: '¡Que cada antorcha la prenda otro!' };
  return { es, limpiar, dibujar, paso, pintar, cambio, meta, marcas, esquinas, COMO, congelado: () => false, preparar(j) { J = j; } };
})();

const RobotsSolo = (() => {
  let g = null, reloj = 0, ini = 0; const yo = () => Red.yo() || 1;
  const cuenta = () => Familia.recibir({ e: 'va', sala: 'solo', solo: 1, ...Reglas.ver(g, ini) });
  function paso() { // el reloj solo corre cuando el juego anda (no con un menú abierto)
    if (!g || menuAbierto() || document.hidden || vuelo || Cine.activo) return; ini += 200; const o = vehiculo() || jugador, seg = Math.ceil((g.fin - ini) / 1000); g.solo = 0; const r = Reglas.paso(g, Ciudad.id === g.ciudad ? [{ id: yo(), x: o.x, y: o.y, z: o.z }] : [], ini);
    if (r === 'fin') { const f = g; parar(); Familia.recibir({ e: 'fin', solo: 1, j: f.id, gano: Reglas.gano(f), p: [[MesaSolo.YO, 'Tú', Math.floor(f.p[yo()] || 0)]] }); } else if (r || seg !== g.seg) { g.seg = seg; cuenta(); }
  }
  function parar() { g = null; clearInterval(reloj); }
  return {
    get activo() { return !!g; }, get juego() { return g; }, parar,
    iniciar(id) { Familia.acabar(); parar(); if (!(Reglas.ficha(id) || {}).robots) return; const c = Ciudad.libre() && !Ciudad.circuito ? Ciudad.id : 'dilania'; ini = 0; g = Reglas.crear(id, [yo()], c, 0); reloj = setInterval(paso, 200); cuenta(); }
  };
})();
