'use strict';
// Partículas, chispas, confeti y huellas. Todo sale de listas de tamaño fijo que se reciclan.
// ---------- Chispas, humo y confeti ----------
const Particulas = (() => {
  const N = 340, m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ toneMapped: false }), N), l = [], o = new THREE.Object3D(), c = new THREE.Color(), Z = new THREE.Vector3(0, 0, 1), W = new THREE.Vector3();
  m.frustumCulled = false; escena.add(m);
  for (let i = 0; i < N; i++) { l.push({ v: 0 }); m.setColorAt(i, c.set(0xffffff)); }
  let k = 0;
  return {
    piso: .1, // hasta dónde caen (buceando, más abajo)
    lanzar(x, y, z, vx, vy, vz, color, tam, vida, peso = 14, raya = false) {
      const p = l[k]; Object.assign(p, { x, y, z, vx, vy, vz, tam, v: vida, total: vida, peso, raya });
      m.setColorAt(k, c.set(color)); m.instanceColor.needsUpdate = true; k = (k + 1) % N;
    },
    paso(dt) {
      for (let i = 0; i < N; i++) {
        const p = l[i];
        if (p.v > 0) {
          p.v -= dt; p.vy -= p.peso * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          if (p.y < this.piso) { p.y = this.piso; p.vy *= -.3; p.vx *= .8; p.vz *= .8; }
          o.position.set(p.x, p.y, p.z);
          if (p.raya) { const v = Math.hypot(p.vx, p.vy, p.vz) || 1, q = p.v / p.total; o.quaternion.setFromUnitVectors(Z, W.set(p.vx / v, p.vy / v, p.vz / v)); o.scale.set(p.tam * q, p.tam * q, Math.min(1.5, .12 + v * .055) * q); }
          else { o.rotation.set(p.v * 6, p.v * 5, 0); o.scale.setScalar(p.tam * lim(p.v / p.total * 1.6, 0, 1)); }
        } else o.scale.setScalar(0);
        o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
    }
  };
})();
const estallido = (x, y, z, colores, n, f = 5) => { for (let i = 0; i < n; i++) Particulas.lanzar(x, y, z, al(-f, f), al(2, f * 1.5), al(-f, f), uno(colores), al(.1, .22), al(.5, 1.1)); };
// Chispas de metal: rayitas brillantes que saltan del golpe, con un destello
const destello = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.3, '#ffe08a'); g.addColorStop(1, '#ff8c0000'); x.fillStyle = g; x.fillRect(0, 0, w, w); }), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, fog: false }));
destello.visible = false; escena.add(destello); let ultimoDestello = -9;
function chispas(x, y, z, fuerza, vx = 0, vz = 0) {
  const n = Math.round(lim(fuerza * 1.3, 2, 30)), f = 4 + Math.min(12, fuerza * .5);
  for (let i = 0; i < n; i++) Particulas.lanzar(x, y + al(0, .3), z, vx * .35 + al(-f, f), al(1, f * .9), vz * .35 + al(-f, f), uno([0xffffff, 0xfff0a0, 0xffd23f, 0xff9a2e]), al(.05, .1), al(.25, .65), 17, true);
  if (fuerza > 7 && tiempo - ultimoDestello > .4) { ultimoDestello = tiempo; destello.position.set(x, y + .3, z); destello.scale.setScalar(Math.min(5, 1.5 + fuerza * .12)); destello.visible = true; }
}
function pasoDestello() { if (!destello.visible) return; const k = 1 - (tiempo - ultimoDestello) / .14; destello.material.opacity = Math.max(0, k) * (poco ? .4 : 1); if (k <= 0) destello.visible = false; }
const FIESTA = [0xffd23f, 0xee4266, 0x3a86ff, 0x2fbf71, 0xffffff];

// Huellas de llanta en el asfalto
const Huellas = (() => {
  const N = 260, m = new THREE.InstancedMesh(geoMancha, new THREE.MeshBasicMaterial({ color: 0x15171f, transparent: true, opacity: .42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), N), o = new THREE.Object3D(); let k = 0;
  o.scale.setScalar(0); o.updateMatrix(); for (let i = 0; i < N; i++) m.setMatrixAt(i, o.matrix); m.frustumCulled = false; escena.add(m);
  return (x, y, z, a, largo) => { o.position.set(x, y + .035, z); o.rotation.y = a; o.scale.set(.3, 1, largo); o.updateMatrix(); m.setMatrixAt(k, o.matrix); k = (k + 1) % N; m.instanceMatrix.needsUpdate = true; };
})();
