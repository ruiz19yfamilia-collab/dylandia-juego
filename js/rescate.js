'use strict';
// 🆘 Rescate: si en la cárcel no alcanzan las monedas, se le puede pedir a un amigo conectado que pague. El amigo decide.
const Rescate = (() => {
  let J, n = 0, deuda = null, reloj = 0; const pedidos = new Map(); // a quién le pedí: 'espera' o 'no'
  const nombre = id => (Red.otros.get(id) || {}).nombre || 'Tu amigo';
  function pintar() { // los amigos a los que se les puede pedir
    const hay = n > J.guardado.monedas && Red.hayAmigos(), l = hay ? [...Red.otros.keys()].slice(0, 7) : []; ver('c-amigos', hay);
    $('c-amigos').replaceChildren(...l.map(id => { const e = pedidos.get(id), b = document.createElement('button'); b.className = 'ficha boton'; b.textContent = e === 'espera' ? `⏳ ${nombre(id)}…` : e === 'no' ? `🙏 Otra vez a ${nombre(id)}` : `🆘 Pedir a ${nombre(id)}`; b.disabled = e === 'espera'; b.onclick = () => { pedidos.set(id, 'espera'); Sonido.aro(); Red.enviar({ t: 'auxilio', a: id, n }); setTimeout(() => { if (pedidos.get(id) === 'espera') { pedidos.set(id, 'no'); pintar(); } }, 32000); pintar(); }; return b; }));
  }
  function responder(si) { if (!deuda) return; const d = deuda; deuda = null; clearTimeout(reloj); ver('auxilio', false); Red.enviar({ t: 'rescate', a: d.id, si: si ? 1 : 0 }); }
  function recibir(m) {
    if (m.t === 'auxilio') {
      if (deuda && deuda.id !== m.id) return Red.enviar({ t: 'rescate', a: m.id, si: 0 }); deuda = m; const puede = J.guardado.monedas >= m.n && !Policia.preso(); $('au-texto').textContent = `🆘 ¡${nombre(m.id)} está en la cárcel! ` + (puede ? `¿Pagas ${m.n} 🪙 por su rescate? Tienes ${J.guardado.monedas}` : `Su rescate vale ${m.n} 🪙 y no te alcanza`);
      if (Policia.preso()) return responder(false); ver('au-si', puede); $('au-no').textContent = puede ? 'Ahora no' : 'Avisarle'; ver('auxilio', true); Sonido.fanfarria(); clearTimeout(reloj); reloj = setTimeout(() => responder(false), 30000);
    } else if (m.t === 'pagado') { if (!m.n) return J.aviso('😊 Ya no hacía falta: no se te cobró nada'); J.ganar(-m.n); J.guardar(); Sonido.fanfarria(); J.aviso(`🦸 ¡Rescataste a ${nombre(m.id)}! Pagaste ${m.n} 🪙`); }
    else if (Policia.preso() && n) { if (m.si) { const quien = nombre(m.id); Policia.rescatado(); setTimeout(() => J.aviso(`🦸 ¡${quien} pagó tu rescate! Dale las gracias`), 2200); } else { pedidos.set(m.id, 'no'); $('c-texto').textContent = `${nombre(m.id)} no puede ahora. ¡También puedes salir con un reto!`; pintar(); } }
  }
  return {
    recibir, pintar, entrar(multa) { n = multa; pedidos.clear(); }, salir() { if (n) Red.enviar({ t: 'libre' }); n = 0; pedidos.clear(); }, olvidar() { if (deuda) { deuda = null; clearTimeout(reloj); ver('auxilio', false); } },
    preparar(j) { J = j; $('au-si').onclick = () => { if (deuda && J.guardado.monedas >= deuda.n) responder(true); }; $('au-no').onclick = () => responder(false); }
  };
})();
