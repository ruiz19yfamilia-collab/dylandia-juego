'use strict';
// Monedas para recoger y la bolsa del jugador.
// ---------- Monedas ----------
const Monedas = (() => {
  const l = [], N = 220, geo = juntar([{ g: new THREE.CylinderGeometry(.62, .62, .16, 14), r: [Math.PI / 2, 0, 0], c: 0xffc91f }, { g: new THREE.CylinderGeometry(.42, .42, .2, 10), r: [Math.PI / 2, 0, 0], c: 0xffe680 }]);
  const m = new THREE.InstancedMesh(geo, matOro, N), o = new THREE.Object3D();
  m.frustumCulled = false; escena.add(m);
  const pon = (x, z, y) => { if (l.length < N) l.push({ x, z, y: (y ?? Ciudad.suelo(x, z)) + 1.1, t: 0 }); };
  const llenar = () => { l.length = 0;
  if (MegaPista.aqui()) return MegaPista.monedas(pon); if (Mapas.aqui()) return Mapas.monedas(pon);
  if (Ciudad.circuito) { const r = Ciudad.circuito; for (let s = 60, q = 0; s < r.L - 30 && l.length < N - 3; s += r.L / 22, q++) for (let k = 0; k < 4; k++) { const p = r.en(s + k * 4), d = r.fantasia ? Fantasia.enVuelo(r, s + k * 4) : -1, a = d < 0 ? [-5, 0, 5][q % 3] : 0; pon(p.x - p.dz * a, p.z + p.dx * a, d < 0 ? undefined : Fantasia.alto(r, d)); } return; }
  for (let k = 0; k < 4; k++) pon(nodo(3) + 9.5 + 9 + k * 3, nodo(4) - 12);
  Ciudad.rampas.forEach(r => pon(r.x + r.dx * 9, r.z + r.dz * 9, 4));
  for (const m of [...Lugares.marcas(), ...Acrobacias.marcas().slice(3)]) for (let k = 0; k < 4; k++) pon(m.x + (k - 1.5) * 2.4, m.z + (m.tipo === 'truco' ? 0 : 8.5), m.ico === '🏙️' ? ALTO_MIRADOR : undefined);
  for (const c of PARQUES) { const [i, j] = c.split(',').map(Number); for (let k = 0; k < 4; k++) pon(nodo(i) + 35 + Math.cos(k * 1.57) * 6, nodo(j) + 35 + Math.sin(k * 1.57) * 6); }
  while (l.length < N - 3) { const i = Math.floor(Math.random() * NODOS), j = Math.floor(Math.random() * NODOS), d = Math.floor(Math.random() * 4); if (valida(i, j, d)) { const s = al(16, 42); for (let k = 0; k < 4; k++) pon(...puntoCarril(i, j, d, s + k * 3.6)); } } };
  llenar();
  return {
    lista: l, llenar,
    paso(dt) {
      const p = carro || jugador, poder = Lugares.poder(), R = poder === 'iman' ? 9 : carro || pasajero ? 2.7 + (carro && carro.t.iman || 0) * 1.3 : guardado.mascota ? 2.6 : 1.5; // la mascota ayuda a recoger
      l.forEach((c, i) => {
        if (c.t > 0) { c.t -= dt; o.scale.setScalar(0); }
        else {
          o.scale.setScalar(1);
          if (Math.abs(c.x - p.x) < R && Math.abs(c.z - p.z) < R && Math.abs(c.y - 1 - p.y) < 2.2) { c.t = ECONOMIA.segundosMoneda; ganar(poder === 'doble' ? 2 : 1); Sonido.moneda(); estallido(c.x, c.y, c.z, [0xffc91f, 0xffe680], 7, 3); }
        }
        o.position.set(c.x, c.y + Math.sin(tiempo * 3 + i) * .15, c.z); o.rotation.y = tiempo * 3 + i * .4; o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      });
      m.count = l.length; m.instanceMatrix.needsUpdate = true; // sin esto, en la casa se ven las monedas del mapa anterior
    }
  };
})();
const pintarBolsa = () => { $('n-monedas').textContent = guardado.monedas; $('n-gemas').textContent = guardado.diamantes || 0; };
function ganar(n) { guardado.monedas += n; Niveles.deMonedas(n); pintarBolsa(); const m = $('monedas'); m.classList.remove('salta'); void m.offsetWidth; m.classList.add('salta'); guardar(); }
Motor.en('ciudad', () => Monedas.llenar());
