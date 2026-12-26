'use strict';
// Puntos de los retos y su ranking. Cada reto da más puntos si es más difícil. Se guardan en guardado.puntos ({ reto: puntos }) y en el servidor (puntos.js), para toda la familia.
const Puntos = (() => {
  const $ = id => document.getElementById(id), limpio = n => String(n || '').trim().toLowerCase(), nodo = (tag, clase, texto) => Object.assign(document.createElement(tag), { className: clase || '', textContent: texto ?? '' });
  let todo = [], cual = '', espera = null, conectado = false; const g = () => JUEGO.guardado, mios = () => g().puntos = g().puntos || {}, suma = t => Object.values(t || {}).reduce((a, b) => a + b, 0);
  async function pedir(sube) {
    try { const con = sube && g().nombre && suma(mios()) > 0, r = await fetch('/puntos', con ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: g().nombre, t: mios() }) } : {}); if (!r.ok) throw 0; todo = await r.json(); conectado = true; } catch (e) { conectado = false; }
  }
  function sumar(t, n) { n = Math.round(n); if (!(n > 0)) return 0; const m = mios(); m[t] = (m[t] || 0) + n; clearTimeout(espera); espera = setTimeout(() => pedir(true), 1500); return n; }
  const puntosDe = (q, t) => t ? q[1][t] || 0 : suma(q[1]);
  // Los de este teléfono se ven al instante, aunque falte subirlos
  const lista = t => { const yo = limpio(g().nombre), l = todo.filter(q => limpio(q[0]) !== yo), mio = todo.find(q => limpio(q[0]) === yo), junto = { ...(mio ? mio[1] : {}) }; for (const [k, v] of Object.entries(mios())) junto[k] = Math.max(v, junto[k] || 0); l.push([g().nombre || 'Jugador', junto]); return l.map(q => [q[0], puntosDe(q, t), limpio(q[0]) === yo]).filter(q => q[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 30); };
  function pintar() {
    const T = [['', '🏆', 'Todos los retos'], ...Object.entries(Retos.TIPOS_R).map(([k, v]) => [k, v[0], v[1]]), ...Reglas.JUEGOS.filter(j => j.reto).map(j => [j.id, j.ico, j.nombre])].filter(q => !q[0] || lista(q[0]).length);
    if (!T.some(q => q[0] === cual)) cual = ''; $('rk-pistas').replaceChildren(...T.map(([k, ico, n]) => { const b = nodo('button', k === cual ? 'activa' : ''); b.append(nodo('em', '', ico), nodo('span', '', n)); b.onclick = () => { cual = k; Sonido.aro(); pintar(); }; return b; }));
    const q = T.find(v => v[0] === cual), l = lista(cual); $('rk-titulo').textContent = `${q[1]} ${q[2]}`; $('rk-lista').replaceChildren(...(l.length ? l.map(([n, p, soy], i) => { const f = nodo('li', soy ? 'yo' : ''); f.append(nodo('em', '', ['🥇', '🥈', '🥉'][i] || i + 1), nodo('b', '', n + (soy ? ' (tú)' : '')), nodo('small', '', ''), nodo('strong', '', `${p} ⭐`)); return f; }) : [nodo('p', '', '¡Todavía nadie tiene puntos! Resuelve un reto y serás el primero ⭐')])); if (!conectado) $('rk-lista').append(nodo('p', '', '📴 Sin conexión: aquí solo están tus puntos'));
  }
  async function abrir() { $('rk-cabeza').textContent = '🏆 Puntos de los retos'; ver('ranking', true); conectado = true; pintar(); await pedir(true); if (!$('ranking').classList.contains('oculto')) pintar(); }
  return { sumar, abrir, lista, pedir, total: () => suma(mios()) };
})();
