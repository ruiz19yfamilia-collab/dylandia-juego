'use strict';
// Carros estacionados que ven todos, y prestar el carro a los amigos.
// Cada jugador cuenta dónde dejó sus últimos 3 carros (`est`, en su información). Los demás ven una copia.
// Para manejar uno ajeno se le pide al teléfono de quien lo dejó («toma»); si está abierto, lo entrega («da») y pasa a ser del que lo pidió hasta que se baje.
// El dueño lo recupera cuando quiera desde 🔑 Mis carros («devuelve»). Los golpes de un carro prestado no los paga el dueño.
const Prestados = (() => {
  let J, sigue = 1, pide = null, fuera = {}, avise = false; const DANO = [0, .2, .45, .7, 1], R = (v, k) => Math.round(v * k) / k;
  const abierto = () => !!J.guardado.abierto, mios = () => autos.filter(v => v.modo === 'libre' && !v.quien && (v.usado || v.propio));
  const aspecto = v => v.propio ? Tienda.aspecto(v.tipo) : v.asp || { color: COLOR_FIJO[v.tipo] ?? v.color };
  // Lo que se le cuenta a los demás
  const lista = () => mios().sort((a, b) => (b.dejado || 0) - (a.dejado || 0)).slice(0, 3).map(v => { v.k = v.k || sigue++; const a = aspecto(v); return { k: v.k, t: v.tipo, x: R(v.x, 10), y: R(v.y, 10), z: R(v.z, 10), a: R(v.a % 6.28319, 50), ab: !v.propio || abierto() ? 1 : 0, dn: Carroceria.nivel(v.dano), du: v.propio ? Red.yo() : v.prestado || 0, color: a.color, rines: a.rines, neon: a.neon, aleron: a.aleron, dibujo: a.dibujo, estela: a.estela, techo: a.techo, humo: a.humo }; });

  // ---------- Los de los amigos ----------
  function poner(o, l, limpio) {
    const viejos = o.est || new Map(), nuevos = new Map();
    for (const e of (Array.isArray(l) ? l : []).slice(0, 3)) {
      if (!e || !Object.prototype.hasOwnProperty.call(TIPOS, e.t) || ![e.k, e.x, e.y, e.z, e.a].every(Number.isFinite)) continue;
      const asp = limpio(e), clave = JSON.stringify([e.t, asp]); let v = viejos.get(e.k); if (v && v.clave !== clave) { quitarAuto(v); v = null; }
      if (!v) { v = nuevoAuto(e.t, asp.color, e.x, e.z, e.a, 'remoto', asp); v.clave = clave; v.asp = asp; }
      viejos.delete(e.k); Object.assign(v, { x: e.x, y: e.y, z: e.z, a: e.a, quien: { dn: lim(Math.floor(+e.dn) || 0, 0, 4) }, est: { o, k: e.k, ab: !!e.ab, du: +e.du || 0 } }); nuevos.set(e.k, v);
    }
    viejos.forEach(quitarAuto); o.est = nuevos;
  }
  const quitar = o => { if (o.est) o.est.forEach(quitarAuto); o.est = null; };
  function paso(dt) {
    if (pide && (pide.t -= dt) <= 0) { pide = null; aviso('No contestó. Intenta otra vez'); }
    for (const o of Red.otros.values()) if (o.est) for (const v of o.est.values()) {
      const aqui = o.ciudad === Ciudad.id; if (!aqui) { v.g.visible = false; v.lejos = v.lejos || [v.x, v.z]; v.x = 9999; continue; } if (v.lejos) { [v.x, v.z] = v.lejos; v.lejos = null; }
      v.g.visible = !carrera && Math.hypot(v.x - camara.position.x, v.z - camara.position.z) < 210; if (v.g.visible) pintarAuto(v, dt);
    }
    // El candado sale al lado del carro propio, solo cuando hay amigos
    const cerca = Red.hayAmigos() && !carrera && (carro ? carro.propio && Math.hypot(carro.vx, carro.vz) < 2 : autos.some(v => v.propio && v.modo === 'libre' && Math.hypot(v.x - jugador.x, v.z - jugador.z) < 8));
    ver('b-candado', !!cerca); if (cerca) { const t = abierto() ? '🔓 Lo presto' : '🔒 Cerrado'; if ($('b-candado').textContent !== t) $('b-candado').textContent = t; $('b-candado').classList.toggle('activa', abierto()); }
  }

  // ---------- Pedir, entregar y devolver ----------
  const puedo = v => v.est.ab || v.est.du === Red.yo();
  function pedir(v) {
    const e = v.est; if (pide) return; Red.enviar({ t: 'toma', a: e.o.id, k: e.k });
    if (!puedo(v)) { Sonido.no(); aviso(`🔒 El carro de ${e.o.nombre} está cerrado. ¡Pídele que lo abra!`); return; } pide = { id: e.o.id, k: e.k, t: 2.5, x: v.x, z: v.z };
  }
  function recibir(m) {
    const o = Red.otros.get(m.id), nombre = o ? o.nombre : 'Un amigo';
    if (m.t === 'toma') {
      const v = mios().find(q => q.k === m.k); if (!v) return Red.enviar({ t: 'da', a: m.id, k: m.k, si: 0 });
      if (v.propio && !abierto()) { aviso(`🔑 ${nombre} quiere manejar tu carro. Toca 🔒 si lo quieres prestar`); return Red.enviar({ t: 'da', a: m.id, k: m.k, si: 0 }); }
      const e = lista().find(q => q.k === m.k); if (!e) return; Red.enviar({ t: 'da', a: m.id, k: m.k, si: 1, e }); if (v.propio) { fuera[v.tipo] = m.id; aviso(`🔑 ${nombre} maneja tu ${v.t.nombre}. Lo recuperas en Mis carros`); } quitarAuto(v);
    } else if (m.t === 'da') {
      if (!pide || pide.id !== m.id || pide.k !== m.k) return; pide = null; const e = m.e; if (!m.si || !e || !Object.prototype.hasOwnProperty.call(TIPOS, e.t)) return aviso('Ese carro ya no está disponible');
      const mio = e.du === Red.yo() && Tienda.tengo(e.t), asp = Red.limpio(e), v = mio ? autoPropio(e.t, e.x, e.z, e.a) : nuevoAuto(e.t, asp.color, e.x, e.z, e.a, 'libre', asp); v.y = Math.max(Cielo.aqui() ? 0 : -99, Ciudad.suelo(v.x, v.z)); v.usado = true; v.dejado = tiempo;
      if (mio) { delete fuera[e.t]; aviso('🔑 ¡Recuperaste tu carro!'); } else { v.asp = asp; v.prestado = e.du || 0; v.dano = DANO[lim(Math.floor(+e.dn) || 0, 0, 4)]; const d = e.du === m.id ? nombre : (Red.otros.get(e.du) || {}).nombre; aviso(d ? `🔑 ¡${d} te prestó su ${v.t.nombre}!` : v.t.nombre); }
      if (!carro && !carrera && !pasajero && !vuelo) subir(v, true); Sonido.puerta();
    } else if (m.t === 'devuelve') {
      for (const v of autos.filter(q => q.prestado === m.id && q.tipo === m.k && !q.quien)) { if (v === carro) { if (carrera) { v.prestado = 0; continue; } MegaPista.limpiar(); bajar(); aviso(`🔑 ${nombre} pidió su carro. ¡Gracias por el paseo!`); } quitarAuto(v); }
    } else if (m.t === 'adios') for (const [t, id] of Object.entries(fuera)) if (id === m.id) { delete fuera[t]; aviso(`🔑 Tu ${TIPOS[t].nombre} volvió a Mis carros`); }
  }
  return {
    lista, poner, quitar, paso, pedir, puedo, recibir, aspecto,
    // Al sacarlo de Mis carros, el que lo tenía se baja
    reclamar(tipo) { if (fuera[tipo]) { delete fuera[tipo]; Red.enviar({ t: 'devuelve', k: tipo }); } },
    alBajar(v) { v.dejado = tiempo; if (v.propio && Red.hayAmigos() && !avise) { avise = true; aviso(abierto() ? '🔓 Tus amigos pueden manejar tu carro' : '🔒 Tu carro queda cerrado. Toca 🔒 para prestarlo'); } },
    solo() { pide = null; fuera = {}; },
    preparar(j) { J = j; $('b-candado').onclick = () => { J.guardado.abierto = !abierto(); J.guardar(); Sonido.llave(); aviso(abierto() ? '🔓 ¡Tus amigos ya pueden manejar tu carro!' : '🔒 Cerrado: solo lo manejas tú'); paso(0); }; }
  };
})();
