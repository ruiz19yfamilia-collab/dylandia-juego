'use strict';
// 🤖 Jugar solo los juegos de mesa que tienen `solo` en su ficha: 'robot' (contra la máquina) o 1 (nadie más juega).
// Usa las mismas reglas que el servidor (mesa.js), pero corren en este teléfono: también sirve sin nadie conectado.
const MesaSolo = (() => {
  const YO = 1, ROBOT = -1; let g = null, reloj = 0, cambio = 0;
  const cuenta = () => MesaVista.recibir({ sala: 'solo', solo: 1, ...Mesa.ver(g, YO, Date.now()) });
  const quieto = () => ['opciones', 'pide'].includes(g.f) || (g.f === 'juega' && Mesa.va(g) === YO); // esperando a la persona: sin afán
  function paso() {
    if (!g) return; const t = Date.now(); if (quieto()) { g.hasta = t + 1e6; if (g.f !== 'pide' || !g.ya.includes(YO)) return; }
    if (g.f === 'juega' && Mesa.va(g) === ROBOT) { if (t - cambio > 900) { const v = Mesa.robot(g, ROBOT); cambio = t; Mesa.tocar(g, ROBOT, 0, v, t); cuenta(); } return; }
    const r = Mesa.paso(g, t); if (r === 'fin') { const f = g; parar(); Familia.recibir({ e: 'fin', solo: 1, j: f.id, gano: Mesa.gano(f), p: f.jug.map(i => [i, i === YO ? 'Tú' : '🤖 Robot', Math.floor(f.p[i] || 0)]).sort((a, b) => b[2] - a[2]) }); } else if (r) { cambio = t; cuenta(); }
  }
  function parar() { g = null; clearInterval(reloj); MesaVista.cerrar(); }
  return {
    YO, ROBOT, get activo() { return !!g; }, parar,
    iniciar(id) { parar(); const f = Mesa.ficha(id); if (!f || !f.solo) return; Familia.preparaMesa(); g = Mesa.crear(id, f.solo === 'robot' ? [YO, ROBOT] : [YO], Date.now(), Math.random, 0, YO, true); g.tope = Infinity; cambio = Date.now(); reloj = setInterval(paso, 200); cuenta(); },
    toca(k, v) { if (g && Mesa.tocar(g, YO, k, v, Date.now())) { cambio = Date.now(); cuenta(); } }
  };
})();
