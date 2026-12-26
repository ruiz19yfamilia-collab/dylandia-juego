'use strict';
// 🤝 Amistades: en el mapa solo se ven los amigos. Aquí están la lista, las solicitudes (enviar, aceptar, rechazar, cancelar) y el aviso cuando llega una.
// Quién es amigo de quién lo decide y lo guarda el servidor (amistades.js). El teléfono solo dibuja lo que le llega.
const Amistad = (() => {
  const LLAVE = 'dylandia-tel', PASA = 'dylandia-pasa', NADA = () => ({ amigos: [], llegan: [], van: [], gente: [], listo: false });
  const lee = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, pone = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* sin memoria: dura hasta cerrar */ } };
  let J, E = NADA(), carta = null, tCarta = 0, seguro = 0, tSeguro, secreto = ''; const vistas = new Set();
  // El secreto de este teléfono: con él el servidor reconoce a quien juega sin cuenta. No se le muestra a nadie
  function tel() { secreto = secreto || lee(LLAVE) || ''; if (secreto.length < 24) { secreto = [...crypto.getRandomValues(new Uint8Array(24))].map(n => n.toString(16).padStart(2, '0')).join(''); pone(LLAVE, secreto); } return secreto; }
  const soy = () => { const pase = Cuenta.pase(), pasa = !!pase.ficha && !!lee(PASA); Red.enviar({ t: 'soy', ...pase, tel: tel(), ...(pasa ? { pasa: 1 } : {}) }); };
  // Acaba de crear su cuenta: los amigos que tenía sin ella se van con él
  function estreno() { pone(PASA, '1'); if (Red.activa()) soy(); }
  const manda = (q, d) => { Sonido.aro(); Red.enviar({ t: 'amistad', q, ...d }); };

  function recibir(m) {
    if (m.no) { J.aviso(m.no === 'espera' ? '⏳ Espera un ratico para volver a pedirle amistad' : '🤝 Ya tienes muchas solicitudes. Espera a que te respondan'); return; }
    const antes = E, L = l => (Array.isArray(l) ? l : []).map(a => ({ p: +a.p || 0, id: +a.id || 0, n: String(a.n || 'Amigo').slice(0, 12) }));
    E = { amigos: L(m.amigos), llegan: L(m.llegan), van: L(m.van), gente: L(m.gente), listo: true }; if (Cuenta.pase().ficha) pone(PASA, null);
    if (antes.listo) for (const a of E.amigos) if (!antes.amigos.some(q => q.p === a.p) && (antes.van.some(q => q.p === a.p) || antes.llegan.some(q => q.p === a.p))) { Sonido.fanfarria(); J.aviso(`🎉 ¡${a.n} y tú ya son amigos!`); }
    if (carta && !E.llegan.some(a => a.p === carta.p)) guardaCarta(); for (const p of vistas) if (!E.llegan.some(a => a.p === p)) vistas.delete(p);
  }
  const solo = () => { E = NADA(); vistas.clear(); guardaCarta(); };

  // ---------- La carta: llegó una solicitud ----------
  // Sale una sola vez por solicitud y nunca en plena carrera o juego. Si no se responde, queda en 👥 Amigos con un puntico rojo
  function guardaCarta() { carta = null; ver('inv-amigo', false); }
  function pasoCarta() {
    if (carta) { if (--tCarta <= 0 || Eventos.ocupado()) guardaCarta(); return; } if (!J || !E.llegan.length || Eventos.ocupado()) return; const a = E.llegan.find(q => !vistas.has(q.p)); if (!a) return;
    vistas.add(a.p); carta = a; tCarta = 20; $('am-texto').textContent = `🤝 ¡${a.n} quiere que sean amigos!`; ver('inv-amigo', true); Sonido.fanfarria();
  }

  // ---------- La lista ----------
  const cosa = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt !== undefined) e.textContent = txt; return e; };
  const boton = (txt, c, dice, f) => { const b = cosa('button', 'mini ' + c, txt); b.setAttribute('aria-label', dice); b.onclick = f; return b; };
  const fila = (ico, n, c, ...mas) => { const d = cosa('div', 'persona ' + c); d.append(cosa('span', 'am-ico', ico), cosa('b', '', n), ...mas); return d; };
  const grupo = (t, l) => l.length ? [cosa('div', 'am-titulo', t), ...l] : [];
  function pintar(conectado) {
    const cerca = E.amigos.filter(a => a.id), n = E.llegan.length; $('n-amigos').textContent = n ? `🤝 ${n === 1 ? '1 solicitud' : n + ' solicitudes'}` : !conectado ? 'Jueguen juntos y ganen más' : cerca.length ? `${cerca.length === 1 ? '1 amigo jugando' : cerca.length + ' amigos jugando'}` : 'Agrega amigos para verlos';
    for (const i of ['b-menu', 'b-amigos']) $(i).classList.toggle('con-carta', n > 0);
    const donde = a => { const o = Red.otros.get(a.id), l = o && Red.lugar(o.donde); return a.id ? (l && l.ico) || '🟢' : '💤'; };
    const quita = a => boton(seguro === a.p ? '¿Quitar?' : '✕', seguro === a.p ? 'am-no' : 'am-suave', `Quitar a ${a.n} de tus amigos`, () => { if (seguro !== a.p) { seguro = a.p; clearTimeout(tSeguro); tSeguro = setTimeout(() => { seguro = 0; pintar(true); }, 4000); Sonido.aro(); return pintar(true); } seguro = 0; manda('quitar', { p: a.p }); });
    $('l-amigos').replaceChildren(
      ...grupo('📬 Quieren ser tus amigos', E.llegan.map(a => fila('🤝', a.n, 'am-llega', boton('✅ Aceptar', 'am-si', `Aceptar a ${a.n}`, () => manda('aceptar', { p: a.p })), boton('✕', 'am-suave', `Rechazar a ${a.n}`, () => manda('rechazar', { p: a.p }))))),
      ...grupo('💛 Mis amigos', [...E.amigos].sort((a, b) => !!b.id - !!a.id || a.n.localeCompare(b.n, 'es')).map(a => fila(donde(a), a.n, a.id ? '' : 'am-lejos', quita(a)))),
      ...grupo('✉️ Solicitudes que mandaste', E.van.map(a => fila('⏳', a.n, '', boton('Cancelar', 'am-suave', `Cancelar la solicitud a ${a.n}`, () => manda('cancelar', { p: a.p }))))),
      ...grupo('👋 Jugando ahora', E.gente.map(a => fila('🙂', a.n, '', boton('➕ Agregar', '', `Mandarle una solicitud a ${a.n}`, () => manda('pide', { a: a.id }))))),
      ...(conectado && !E.amigos.length && !E.llegan.length && !E.van.length && !E.gente.length ? [cosa('p', 'am-nada', 'Todavía no hay nadie más jugando')] : []));
  }
  return { soy, estreno, recibir, solo, pintar, hayGente: () => E.gente.length + E.llegan.length + E.van.length > 0, get lista() { return E; }, preparar(j) {
    J = j; setInterval(pasoCarta, 1000); $('am-si').onclick = () => { if (carta) manda('aceptar', { p: carta.p }); guardaCarta(); }; $('am-no').onclick = () => { if (carta) manda('rechazar', { p: carta.p }); guardaCarta(); }; $('am-luego').onclick = guardaCarta; for (const i of ['b-menu', 'b-amigos']) $(i).addEventListener('click', guardaCarta); // en la lista ya está
  } };
})();
