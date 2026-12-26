'use strict';
// Energía y comida: lo que se compra va a la bolsa, se come a mordiscos y llena la energía. Con más energía se corre más rápido a pie.
// Con la barra llena se le gana al policía (corre a 9.2 y hasta 9.7 con 5 estrellas), pero nunca a un vehículo (la bicicleta va a 15).
const Energia = (() => {
  const $ = id => document.getElementById(id), LENTO = 7.6, RAPIDO = 10.7, TOPE = 14, DURA = 150, DESCANSO = .5, BOLSA = 6, MORDISCOS = 3; // DURA: segundos corriendo para gastarla toda · DESCANSO: hasta dónde sube sola al estar quieto
  let J, mordida = 0, dados = 0, aviso = false, pinto = '';
  const g = () => J.guardado, tengo = () => g().bolsa = Array.isArray(g().bolsa) ? g().bolsa.filter(id => comida(id)) : [];
  const todas = Object.fromEntries(Object.values(CARTA).flat().map(q => [q[0], q])), comida = id => Object.prototype.hasOwnProperty.call(todas, id) ? todas[id] : null;
  const valor = precio => Math.min(100, 15 + precio * 5); // cuánta energía da, de 0 a 100
  const nivel = () => { const e = g().energia; return Number.isFinite(e) ? Math.max(0, Math.min(1, e)) : g().energia = .7; };
  const libre = () => J.jugando && !J.vehiculo && !J.carrera && Ciudad.libre() && !Lugares.montado();
  function enMano() { const l = tengo(), id = l[0]; if (g().look.mano !== id) { g().look.mano = id; J.vestir(); } }
  function guardarComida(id) { const l = tengo(); if (l.length >= BOLSA) return false; l.unshift(id); dados = 0; enMano(); J.guardar(); pintar(); return true; }
  function comer() {
    const l = tengo(), q = comida(l[0]); if (!q || !libre() || mordida > .12) return; mordida = .42; dados++; Sonido.mordisco(); g().energia = Math.min(1, nivel() + valor(q[3]) / 100 / MORDISCOS); aviso = false;
    const j = J.jugador, a = j.g.rotation.y; for (let i = 0; i < 6; i++) J.Particulas.lanzar(j.x + Math.sin(a) * .4, j.y + 1.6, j.z + Math.cos(a) * .4, (Math.random() - .5) * 2, 1 + Math.random(), (Math.random() - .5) * 2, [0xffd23f, 0xff8c42, 0xffffff][i % 3], .1, .5);
    if (dados >= MORDISCOS) { dados = 0; l.shift(); enMano(); J.guardar(); Lugares.darPoder(q[4]); J.aviso(`${q[1]} ¡Qué rico! ⚡ ${nivel() >= .99 ? 'Energía llena: ¡corres más que la policía!' : `Energía al ${Math.round(nivel() * 100)} %`} · ${PODERES[q[4]][0]} ${PODERES[q[4]][1]}`); }
    pintar();
  }
  // A qué velocidad corre, contando la comida y la patineta
  const velocidad = extra => Math.min(TOPE, (LENTO + (RAPIDO - LENTO) * nivel()) * extra * (Mapas.nadando() ? .8 : 1));
  function paso(dt) {
    const j = J.jugador, pie = !J.vehiculo && !Lugares.montado();
    if (pie) {
      const m = j.sentado ? 0 : Math.min(1, Math.hypot(J.ctl.x, J.ctl.y)), e = nivel();
      if (m > .15) g().energia = Math.max(0, e - dt * m / DURA / Atleta.aguante()); else if (e < DESCANSO) g().energia = Math.min(DESCANSO, e + dt / (j.sentado ? 25 : 50));
      if (g().energia < .2 && !aviso) { aviso = true; J.aviso(tengo().length ? '😮‍💨 Te queda poca energía. ¡Toca COMER!' : '😮‍💨 Te queda poca energía. Compra algo rico o descansa'); } else if (g().energia > .4) aviso = false;
    }
    if (mordida > 0) { mordida -= dt; const k = Math.sin(Math.max(0, mordida) / .42 * Math.PI); j.g.userData.bi.rotation.x = -.4 - 2 * k; }
    pintar();
  }
  function pintar() {
    const si = libre(), l = tengo(), q = comida(l[0]), e = Math.round(nivel() * 100), clave = [si, l.length, l[0], dados, e].join(); if (clave === pinto) return; pinto = clave;
    $('energia').classList.toggle('oculto', !si); $('b-comer').classList.toggle('oculto', !si || !q); $('n-energia').style.width = Math.max(5, e) + '%'; $('n-energia').className = e < 25 ? 'mal' : e < 60 ? 'medio' : '';
    if (q) { $('b-comer').firstChild.textContent = q[1]; $('n-comer').textContent = dados ? '😋'.repeat(dados) : l.length > 1 ? `COMER ${l.length}` : 'COMER'; }
  }
  return { BOLSA, LENTO, RAPIDO, TOPE, valor, nivel, velocidad, guardarComida, llena: () => tengo().length >= BOLSA, comer, paso, preparar(j) { J = j; g().look.mano = tengo()[0]; $('b-comer').onclick = comer; } };
})();
