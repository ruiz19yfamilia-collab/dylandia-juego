'use strict';
// Ranking de mejores tiempos en los circuitos y las pistas de fantasía. Lo guarda el servidor (tiempos.json), así lo comparten todos los de la casa.
// Cada jugador aparece una sola vez por pista, con su mejor tiempo.
const Ranking = (() => {
  const $ = id => document.getElementById(id), ver = (id, v) => $(id).classList.toggle('oculto', !v), MEDALLA = ['🥇', '🥈', '🥉'];
  let J, todo = {}, pista = null, conectado = false;
  const hora = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`, limpio = n => String(n || '').trim().toLowerCase();
  const yo = () => J.guardado.nombre || 'Jugador', de = id => (Array.isArray(todo[id]) ? todo[id] : []), soy = q => limpio(q[0]) === limpio(yo());
  const nodo = (tag, clase, texto) => Object.assign(document.createElement(tag), { className: clase || '', textContent: texto ?? '' });
  async function pedir(datos) {
    try { const r = await fetch('/tiempos', datos ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) } : {}); if (!r.ok) throw 0; todo = await r.json(); conectado = true; return true; } catch (e) { conectado = false; return false; }
  }
  const posible = (r, seg) => seg > r.L * (r.pro ? 1 : r.vueltas) / 75; // en la Fórmula cuenta la mejor vuelta · nadie corre a más de 270 km/h de promedio
  // Premio por el ranking: solo si de verdad mejoró. `podio` guarda el tiempo con el que ya se cobró en cada pista, así no se repite ni cambiando de nombre
  // puesto y antes: posición nueva y anterior (0 = primero; -1 = no estaba). Devuelve las monedas
  function premio(id, seg, puesto, antes) {
    const p = J.guardado.podio = J.guardado.podio || {}, ya = p[id]; if (puesto < 0 || puesto > 2 || (ya && seg >= ya - .005)) return 0;
    if (antes < 0 || puesto < antes) { p[id] = seg; return ECONOMIA.podio[puesto]; } if (ya && seg > ya - .3) return 0; p[id] = seg; return ECONOMIA.marca; // seguir en el mismo puesto paga poco, y hay que bajar al menos 0,3 segundos
  }
  // Al llegar a la meta: guarda el tiempo y cuenta en qué puesto del ranking quedó
  async function llegar(r, seg, carro) {
    $('r-ranking').textContent = ''; ver('b-ranking', !!r.circuito && !r.mia); if (!r.circuito || r.mia) return; pista = r.id; if (!posible(r, seg)) return;
    if (J.guardado.records[r.id] >= seg - .001) { (J.guardado.recDe = J.guardado.recDe || {})[r.id] = limpio(yo()); J.guardar(); } // de quién es el récord de este teléfono
    seg = Math.round(seg * 100) / 100; await pedir(); const antes = de(r.id).find(soy), puestoAntes = de(r.id).findIndex(soy), ok = await pedir({ pista: r.id, nombre: yo(), seg, carro }); if (pista !== r.id) return;
    if (!ok) { $('r-ranking').textContent = '🏆 El ranking no responde. Tu mejor tiempo quedó guardado aquí'; return; }
    const l = de(r.id), i = l.findIndex(soy); if (i < 0) { $('r-ranking').textContent = `🏆 Para entrar al ranking hay que bajar de ${hora(l[l.length - 1][1])}`; return; }
    const mejora = !antes || l[i][1] < antes[1], gana = mejora ? premio(r.id, seg, i, puestoAntes) : 0; $('r-ranking').textContent = i === 0 ? (mejora ? '🏆 ¡Tienes el mejor tiempo de esta pista!' : `🏆 Sigues de primero con ${hora(l[0][1])}`) : `🏆 Vas ${i + 1}º en el ranking. Para pasar a ${l[i - 1][0]}: ${hora(l[i - 1][1])}`;
    if (gana) { ganar(gana); J.guardar(); Sonido.moneda(); $('r-ranking').textContent = `${MEDALLA[i]} ¡${gana === ECONOMIA.marca ? 'Mejoraste tu marca' : `Subiste al ${i + 1}.º puesto del ranking`}! +${gana} 🪙`; }
  }
  // Sube los récords hechos antes de que existiera el ranking o cuando no había conexión
  async function alDia() {
    if (!await pedir() || !J.guardado.nombre) return; const d = J.guardado.recDe = J.guardado.recDe || {};
    for (const r of Circuitos.TODOS) { const t = J.guardado.records[r.id], mio = de(r.id).find(soy); if (!t || !posible(r, t) || (d[r.id] && d[r.id] !== limpio(yo())) || (mio && mio[1] <= t + .01)) continue; if (await pedir({ pista: r.id, nombre: yo(), seg: Math.round(t * 100) / 100, carro: '' })) d[r.id] = limpio(yo()); }
    J.guardar();
  }
  function pintar() {
    $('rk-pistas').replaceChildren(...Circuitos.TODOS.map(r => { const b = nodo('button', r.id === pista ? 'activa' : ''); b.append(nodo('em', '', r.ico), nodo('span', '', r.nombre)); b.onclick = () => { pista = r.id; Sonido.aro(); pintar(); }; return b; }));
    const r = Circuitos.por(pista), l = de(pista); $('rk-titulo').textContent = `${r.ico} ${r.nombre} · ${r.pro ? 'mejor vuelta' : r.vueltas + (r.vueltas > 1 ? ' vueltas' : ' vuelta')}`;
    $('rk-lista').replaceChildren(...(l.length ? l.map((q, i) => { const f = nodo('li', soy(q) ? 'yo' : ''); f.append(nodo('em', '', MEDALLA[i] || i + 1), nodo('b', '', q[0] + (soy(q) ? ' (tú)' : '')), nodo('small', '', Object.prototype.hasOwnProperty.call(TIPOS, q[2]) ? TIPOS[q[2]].nombre : ''), nodo('strong', '', hora(q[1]))); return f; }) : [nodo('p', '', conectado ? '¡Todavía nadie ha corrido aquí! El primer puesto puede ser tuyo 🏁' : 'No se pudo conectar con el ranking. Intenta otra vez en un momento')]), nodo('p', 'rk-premios', `Sube de puesto y gana: 🥇 ${ECONOMIA.podio[0]} · 🥈 ${ECONOMIA.podio[1]} · 🥉 ${ECONOMIA.podio[2]} 🪙`));
  }
  async function abrir(id) { pista = (Circuitos.por(id) || Circuitos.por(pista) || Circuitos.TODOS[0]).id; $('rk-cabeza').textContent = '🏆 Mejores tiempos'; ver('ranking', true); pintar(); const a = document.querySelector('#rk-pistas .activa'); if (a) a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); await pedir(); if (!$('ranking').classList.contains('oculto')) pintar(); }
  return {
    llegar, premio, abrir, alDia, hora, mejor: id => { const q = de(id)[0]; return q ? `🥇 ${q[0]} ${hora(q[1])}` : ''; },
    preparar(j) { J = j; $('b-tiempos').onclick = $('b-ranking').onclick = () => abrir(pista); $('gp-tiempos').onclick = () => abrir(GranPremio.mirando()); $('rk-cerrar').onclick = () => ver('ranking', false); }
  };
})();
