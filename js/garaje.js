'use strict';
// 🔑 Mis carros: en la ciudad siempre se puede sacar cualquiera de los vehículos propios.
const Garaje = (() => {
  let J;
  const puede = () => J.jugando && !Mapas.aPie() && !J.carrera && (Ciudad.libre() || MegaPista.aqui()) && !Lugares.montado();
  function abrir() {
    if (!puede()) return; if (Policia.estrellas()) { Sonido.no(); J.aviso('🚓 ¡Primero escapa de la policía!'); return; }
    J.soltar(); const g = J.guardado, agua = Mapas.agua(), l = Tienda.mios(agua); $('ll-titulo').textContent = agua ? '⛵ Mis barcos' : Mapas.ruedas() ? '🛹 Mis bicis y patinetas' : '🔑 Mis carros'; $('ll-tienda').textContent = agua ? '⛵ Ir al puerto' : Mapas.ruedas() ? '🛹 Ir a la tienda' : '🚗 Ir al concesionario';
    $('ll-lista').replaceChildren(...l.map(({ tipo }) => {
      const b = document.createElement('button'), im = new Image(), d = g.danos[tipo] || 0, aqui = J.carro && J.carro.propio && J.carro.tipo === tipo; b.className = 'destino' + (aqui ? ' aqui' : ''); im.src = GranPremio.foto(tipo); im.alt = ''; im.draggable = false;
      const n = document.createElement('b'), s = document.createElement('small'); n.textContent = TIPOS[tipo].nombre; s.textContent = aqui ? '📍 Vas en este' : d >= 1 ? '🔧 No anda: hay que arreglarlo' : d > .35 ? '🔧 Va dañado' : `💺 ${puestos(tipo)} · ${Math.round(Tienda.datos(tipo).max * 3.6)} km/h`; b.append(im, n, s);
      b.onclick = () => { ver('llaves', false); if (!aqui) sacar(tipo); }; return b;
    }));
    $('ll-texto').textContent = agua ? l.length ? 'Toca uno y aparece en el muelle' : 'Compra tu primer barco en el puerto ⛵. ¡Los del muelle son prestados!' : Mapas.ruedas() ? l.length ? 'Toca una y aparece aquí mismo' : 'Aún no tienes. ¡Usa las prestadas o compra una en la tienda!' : l.length > 1 ? 'Toca uno y aparece aquí mismo' : 'Compra más carros en un concesionario 🚗 y aparecerán aquí'; ver('llaves', true);
  }
  function sacar(tipo) { if (pasajero) bajarDeAmigo(); if (jugador.sentado) Lugares.levantarse(); usarCarro(tipo); estallido(carro.x, carro.y + 2, carro.z, J.FIESTA, 18); }
  return { abrir, puede, preparar(j) { J = j; $('b-llaves').onclick = abrir; $('ll-cerrar').onclick = () => ver('llaves', false); $('ll-tienda').onclick = () => { ver('llaves', false); if (Mapas.agua() || Mapas.ruedas()) return irHacia(Mapas.puerto()); if (Ciudad.circuito) return J.aviso('🚗 Los concesionarios están en la ciudad'); irHacia(Talleres.cerca('carros')); }; } };
})();
