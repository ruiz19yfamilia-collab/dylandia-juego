'use strict';
// Carros que andan solos por la ciudad.
// ---------- Tráfico ----------
const CARROS_CALLE = 22;
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]], CARRIL = 4.3, ESQ = 11;
const valida = (i, j, d) => { const a = i + DIRS[d][0], b = j + DIRS[d][1]; return a >= 0 && b >= 0 && a < NODOS && b < NODOS; };
function puntoCarril(i, j, d, avance) { const [dx, dz] = DIRS[d]; return [nodo(i) + dx * avance - dz * CARRIL, nodo(j) + dz * avance + dx * CARRIL]; }
function planCurva(v) {
  const [dx, dz] = DIRS[v.d]; v.ni = v.i + dx; v.nj = v.j + dz;
  v.nd = uno([v.d, v.d, (v.d + 1) % 4, (v.d + 3) % 4].filter(d => valida(v.ni, v.nj, d)));
}
function ponerTrafico(v) {
  for (let n = 0; n < 40; n++) {
    v.i = Math.floor(Math.random() * NODOS); v.j = Math.floor(Math.random() * NODOS); v.d = Math.floor(Math.random() * 4);
    if (!valida(v.i, v.j, v.d)) continue;
    v.s = al(12, 55); const [x, z] = puntoCarril(v.i, v.j, v.d, v.s);
    if (jugador && Math.hypot(x - jugador.x, z - jugador.z) < 60) continue;
    if (autos.some(o => o !== v && Math.hypot(x - o.x, z - o.z) < 9)) continue;
    v.x = x; v.z = z; v.y = 0; v.a = Math.atan2(DIRS[v.d][0], DIRS[v.d][1]); v.curva = false; v.vel = 8; v.crucero = (v.tipo === 'bici' ? al(6, 8) : al(9, 13)) * (SUPER.includes(v.tipo) ? 1.25 : 1); v.espera = 0; v.harto = 0; planCurva(v); return;
  }
}
const SUERTE_SUPER = .3; // de cada 10 carros de la calle, unos 3 son superdeportivos
function crearTrafico() {
  if (Math.random() < SUERTE_SUPER) { const v = nuevoAuto(uno(SUPER), uno(COLORES_SUPER), 999, 999, 0, 'trafico'); ponerTrafico(v); return v; }
  const v = nuevoAuto(uno(['sedan', 'sedan', 'vocho', 'vocho', 'taxi', 'taxi', 'camioneta', 'policia', 'bus', 'limusina', 'helados', 'bomberos', 'ambulancia', 'van', 'doble', 'bici', 'scooter', 'scooter', 'moto', 'cross']), uno(COLORES), 999, 999, 0, 'trafico'); ponerTrafico(v); return v; }

function pasoTrafico(v, dt) {
  const [fx, fz] = ade(v);
  let libre = true;
  if (v.harto < 3) {
    const L = 5 + v.vel * .45, estorba = (o, r) => { const dx = o.x - v.x, dz = o.z - v.z, u = dx * fx + dz * fz, w = Math.abs(dx * -fz + dz * fx); return u > 0 && u < L + r && w < 1.7 + r * .5; };
    libre = !autos.some(o => o !== v && estorba(o, 1.5)) && !gente.some(o => estorba(o, .3)) && (carro || !estorba(jugador, .8));
  }
  v.harto = libre ? (v.harto > 3 && v.harto < 5 ? v.harto + dt : 0) : v.harto + dt;
  if (!carro && Math.hypot(jugador.x - v.x, jugador.z - v.z) < 7) { libre = false; v.harto = 0; }
  v.espera -= dt;
  const meta = libre && v.espera <= 0 ? v.crucero * (v.curva ? .65 : 1) : 0;
  v.vel = meta > v.vel ? Math.min(meta, v.vel + 7 * dt) : Math.max(meta, v.vel - 22 * dt);
  let x, z, a;
  if (!v.curva) {
    v.s += v.vel * dt;
    [x, z] = puntoCarril(v.i, v.j, v.d, v.s); a = Math.atan2(DIRS[v.d][0], DIRS[v.d][1]);
    if (v.s >= PASO - ESQ) {
      v.curva = true; v.k = 0; v.p0 = [x, z]; v.p2 = puntoCarril(v.ni, v.nj, v.nd, ESQ);
      const D = DIRS[v.d], N = DIRS[v.nd];
      v.p1 = v.nd === v.d ? [(x + v.p2[0]) / 2, (z + v.p2[1]) / 2] : [nodo(v.ni) - (D[1] + N[1]) * CARRIL, nodo(v.nj) + (D[0] + N[0]) * CARRIL];
      v.lc = Math.hypot(v.p1[0] - x, v.p1[1] - z) * .85 + Math.hypot(v.p2[0] - v.p1[0], v.p2[1] - v.p1[1]) * .85;
    }
  } else {
    v.k = Math.min(1, v.k + v.vel * dt / v.lc);
    const k = v.k, b = n => (1 - k) * (1 - k) * v.p0[n] + 2 * k * (1 - k) * v.p1[n] + k * k * v.p2[n], t = n => (1 - k) * (v.p1[n] - v.p0[n]) + k * (v.p2[n] - v.p1[n]);
    x = b(0); z = b(1); a = Math.atan2(t(0), t(1));
    if (k >= 1) { v.i = v.ni; v.j = v.nj; v.d = v.nd; v.s = ESQ; v.curva = false; planCurva(v); }
  }
  v.dir = -lim(difAng(a, v.a) / Math.max(dt, .001) * .4, -1, 1);
  v.x = x; v.z = z; v.a = a; v.vx = Math.sin(a) * v.vel; v.vz = Math.cos(a) * v.vel;
}
