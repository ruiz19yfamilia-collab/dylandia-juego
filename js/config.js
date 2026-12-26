'use strict';
// Configuración: pantalla completa, volumen, imagen y movimiento. Es de cada teléfono, por eso no va en la partida (clave «dylandia-config»).
// Para agregar una opción: un valor en BASE y una fila en FILAS.
const Config = (() => {
  const CLAVE = 'dylandia-config', BASE = { completa: 1, acostado: 1, musica: 5, efectos: 5, imagen: 0, grafica: 0, suave: poco ? 1 : 0, vibra: 1 };
  let q = { ...BASE }, J = null, pendiente = false, avisado = false, mia = false;
  try { const g = JSON.parse(localStorage.getItem(CLAVE)); for (const k in BASE) if (g && Number.isInteger(g[k]) && g[k] >= 0 && g[k] <= 5) q[k] = g[k]; } catch (e) {}
  // Antes la imagen era Auto, Bonita o Rápida. Quien ya había escogido conserva lo suyo
  { let g = null; try { g = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) {} if (g && g.grafica === undefined) q.grafica = [0, 3, 1][q.imagen] || 0; q.grafica = Math.min(3, q.grafica); }
  poco = !!q.suave;
  const D = document, raiz = D.documentElement, tactil = matchMedia('(pointer: coarse)').matches, instalada = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const pedir = raiz.requestFullscreen || raiz.webkitRequestFullscreen, salir = D.exitFullscreen || D.webkitExitFullscreen, sePuede = () => !!pedir && (D.fullscreenEnabled || D.webkitFullscreenEnabled) !== false, llena = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
  function girar() { const o = screen.orientation; try { if (!o) return; if (q.acostado && llena()) { const p = o.lock && o.lock('landscape'); if (p) p.catch(() => {}); } else if (o.unlock) o.unlock(); } catch (e) {} }
  // Solo funciona si se llama desde un toque: así lo exigen los navegadores
  function entrar() { if (!sePuede() || llena()) return; try { const p = pedir.call(raiz, { navigationUI: 'hide' }); if (p && p.then) p.then(girar).catch(() => {}); else setTimeout(girar, 300); } catch (e) {} }
  function dejar() { mia = true; try { const p = salir.call(D); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(q)); } catch (e) {} };
  const volumenes = () => Sonido.volumenes(q.efectos / 5, q.musica / 5);

  const FILAS = [
    ['completa', '📺', 'Pantalla completa', () => !sePuede() ? instalada ? '¡Ya estás en pantalla completa!' : 'En iPhone: toca Compartir y luego «Agregar a inicio». Abre el juego desde ese dibujo.' : 'El juego ocupa toda la pantalla', ['No', 'Sí'], () => q.completa ? entrar() : llena() && dejar(), () => sePuede()],
    ['acostado', '🔄', 'Teléfono acostado', () => 'La pantalla no gira sola', ['No', 'Sí'], girar, () => sePuede()],
    ['musica', '🎵', 'Música', () => 'Radio, disco y villancicos', 5, volumenes],
    ['efectos', '🔊', 'Sonidos', () => 'Motor, pitos y monedas', 5, () => { volumenes(); Sonido.moneda(); }],
    ['grafica', '✨', 'Gráficos', () => ['El juego escoge lo mejor', 'Para teléfonos lentos', 'Bonitos y rápidos', 'Con todos los brillos'][q.grafica], ['Auto', 'Baja', 'Media', 'Alta'], () => J && J.calidad(q.grafica)],
    ['suave', '🎥', 'Cámara tranquila', () => 'La pantalla se sacude menos', ['No', 'Sí'], () => { poco = !!q.suave; }],
    ['vibra', '📳', 'Vibrar', () => 'El teléfono vibra al chocar', ['No', 'Sí'], () => vibrar(60), () => !!navigator.vibrate]
  ];
  const nodo = (t, c, x) => Object.assign(D.createElement(t), { className: c || '', textContent: x || '' });
  function pintar() {
    const lista = $('cf-lista'), y = lista.scrollTop;
    lista.replaceChildren(...FILAS.filter(f => f[0] === 'completa' || !f[6] || f[6]()).map(([k, ico, nombre, que, op, hacer, sirve]) => {
      const f = nodo('div', 'cf-fila'), t = nodo('span', 'cf-texto'), c = nodo('div', 'cf-control'); t.append(nodo('b', '', `${ico} ${nombre}`), nodo('small', '', que())); f.append(t); c.setAttribute('role', 'group'); c.setAttribute('aria-label', nombre);
      const pon = v => { q[k] = v; guardar(); if (k !== 'efectos') Sonido.aro(); hacer(); pintar(); };
      if (op === 5) { const m = (s, d, dice) => { const b = nodo('button', 'cf-mas', s); b.setAttribute('aria-label', `${dice} ${nombre.toLowerCase()}`); b.disabled = q[k] + d < 0 || q[k] + d > 5; b.onclick = () => pon(q[k] + d); return b; }, barra = nodo('span', 'cf-barra'); for (let i = 1; i <= 5; i++) barra.append(nodo('i', i <= q[k] ? 'si' : '')); barra.setAttribute('aria-label', q[k] ? `${q[k]} de 5` : 'Apagado'); c.append(m('−', -1, 'Bajar'), q[k] ? barra : nodo('span', 'cf-barra', '🔇'), m('+', 1, 'Subir')); f.append(c); }
      else if (!sirve || sirve()) { op.forEach((n, i) => { const b = nodo('button', q[k] === i ? 'activa' : '', n); b.setAttribute('aria-pressed', q[k] === i); b.onclick = () => pon(i); c.append(b); }); f.append(c); }
      return f;
    })); lista.scrollTop = y;
  }
  const abrir = () => { pintar(); $('config').classList.remove('oculto'); };
  const vibrar = ms => { if (q.vibra && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };

  const cambio = () => {
    if (llena()) { avisado = false; return girar(); } if (mia) { mia = false; return; }
    if (D.hidden) pendiente = true; else if (J && J.jugando() && q.completa && !avisado) { avisado = true; J.aviso('📺 Pantalla completa: Menú → ⚙️'); }
  };
  D.addEventListener('fullscreenchange', cambio); D.addEventListener('webkitfullscreenchange', cambio);
  D.addEventListener('visibilitychange', () => { if (D.hidden && q.completa && tactil) pendiente = true; });
  // Al volver de otra aplicación, el primer toque la pone otra vez
  D.addEventListener('pointerup', () => { if (pendiente && J && J.jugando()) { pendiente = false; if (q.completa && tactil) entrar(); } }, true);
  volumenes();
  return { FILAS, BASE, valor: k => q[k], entrar, abrir, vibrar, empezar: () => { if (q.completa && tactil) entrar(); },
    preparar(j) { J = j; J.calidad(q.grafica); $('b-config').onclick = abrir; $('cf-cerrar').onclick = () => { $('config').classList.add('oculto'); $('menu').classList.remove('oculto'); }; } };
})();
