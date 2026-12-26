'use strict';
// 🔔 Eventos que aparecen por un rato: un botón pequeño con su dibujo y un anillo que se va gastando. Si nadie lo toca, se va sin decir nada y no se pierde nada.
// Para anunciar algo desde cualquier módulo:  Eventos.anunciar({ id, ico, texto, segundos, abrir })  →  devuelve false si ya hay otro o si no es buen momento.
//   ico y texto son lo que se ve; abrir() se llama al tocarlo; segundos es lo que dura (150 si no dice).
// El reloj solo corre cuando se está paseando: en carreras, menús, partidas o vuelos el botón se esconde y espera.
// Lo que sale solo está en FUENTES: { cada cuántos segundos, crea() }. Si lo cierran, la próxima vez tarda más.
const Eventos = (() => {
  const $ = id => document.getElementById(id), PRIMERO = 240, CADA = 480, TOPE = 1500; let J, E = null, falta = PRIMERO, espera = CADA;
  const ocupado = () => !J.jugando || J.menuAbierto() || Paneles.abiertos().length > 0 || !!J.carrera || J.volando() || !!Familia.estado || !!Trabajos.activo || Policia.preso() || !!Policia.estrellas() || Pruebas.activo || Olimpo.activo || Cine.activo || Buceo.activo || Decora.activo || Tienda.abierta() || !!Pesca.activa || !!Recuerdos.foto || !!Retos.tesoro || !!Retos.mision || !!(J.jugador && J.jugador.sentado) || $('hud').classList.contains('oculto');
  function mostrar(si) { $('evento').classList.toggle('oculto', !si); }
  function anunciar(o) { if (E || ocupado()) return false; E = { segundos: 150, ...o }; E.queda = E.segundos; $('ev-ico').textContent = E.ico; $('ev-texto').textContent = E.texto; $('ev-abrir').setAttribute('aria-label', E.texto); $('evento').classList.add('dice'); mostrar(true); pinta(); Sonido.aro(); return true; }
  const pinta = () => $('ev-abrir').style.setProperty('--q', Math.max(0, E.queda / E.segundos).toFixed(3));
  function quitar(como) { if (!E) return; const e = E; E = null; mostrar(false); espera = como === 'abre' ? CADA : Math.min(TOPE, espera * 1.4); falta = espera; if (como === 'abre') e.abrir(); }
  // Las misiones del búho: el repaso de algo que le cuesta, o algo que casi no ha probado
  const FUENTES = [{ crea: () => { const g = J.guardado; if (!Aprende.activo(g)) return null; const q = Aprende.elige(g, t => /^[mp]:/.test(t) ? 2 : Retos.datos(t).n); return { id: 'buho', ico: '🦉', texto: q.nuevo ? '¡El búho te muestra algo nuevo!' : '¡El búho tiene una misión!', abrir: () => { J.soltar(); if (q.t.startsWith('p:')) return Academia.repaso(q.t.slice(2)); Retos.repasar(q.t, q.n); } }; } }];
  function paso(dt) {
    const si = !ocupado(); if (E) { mostrar(si); if (!si) return; E.queda -= dt; pinta(); if (E.segundos - E.queda > 7) $('evento').classList.remove('dice'); if (E.queda <= 0) quitar('solo'); return; }
    if (!si) return; falta -= dt; if (falta > 0) return; const o = FUENTES[Math.floor(Math.random() * FUENTES.length)].crea(); if (!o || !anunciar(o)) falta = 60;
  }
  return { anunciar, quitar, FUENTES, ocupado: () => ocupado(), get activo() { return E; }, pronto: s => { falta = s; }, preparar(j) { J = j; let antes = performance.now(); setInterval(() => { const t = performance.now(), dt = Math.min(1, (t - antes) / 1000); antes = t; if (!document.hidden) Motor.cuidar('eventos', () => paso(dt)); }, 500); $('ev-abrir').onclick = () => quitar('abre'); $('ev-cerrar').onclick = () => { Sonido.aro(); quitar('cierra'); }; } };
})();
