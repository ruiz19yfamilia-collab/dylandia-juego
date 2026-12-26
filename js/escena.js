'use strict';
// La escena 3D: dibujante, cielo, luces y tamaño de pantalla.
// ---------- Escena ----------
let render;
try { render = new THREE.WebGLRenderer({ canvas: $('lienzo'), antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('inicio').innerHTML = '<h2>Este aparato no puede mostrar juegos en 3D</h2>'; throw e; }
let calidad = Math.min(devicePixelRatio || 1, 2);
render.setPixelRatio(calidad);
render.shadowMap.enabled = true;
G.preparar(render);
const tactil = matchMedia('(pointer: coarse)').matches;
const escena = new THREE.Scene();
escena.fog = new THREE.Fog(HORIZONTE, 120, 430);
const cielo = G.cielo(), nubes = G.nubes(escena); escena.add(cielo);
const camara = new THREE.PerspectiveCamera(60, 1, 0.4, 600);
const ambiente = new THREE.HemisphereLight(0xcfe6ff, 0xb59f7c, 0.72); escena.add(ambiente);
const sol = new THREE.DirectionalLight(0xffe9c2, 1.75);
sol.castShadow = true; sol.shadow.mapSize.setScalar(tactil ? 1024 : 2048); sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.05;
Object.assign(sol.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, near: 10, far: 220 });
escena.add(sol, sol.target);
const nevada = G.nevada(escena);
// Cielo, luces y niebla de cada ciudad
function montarCiudad(id) { // también arma los circuitos
  const K = Circuitos.por(id); if (K && K.mapa) Mapas.crear(escena, K); else if (K && K.mega) MegaPista.crear(escena); else if (K) Circuitos.crear(escena, K); else Ciudad.crear(escena, id); Rejilla.armar(); const T = Ciudad.tema; G.ponerClima(T); escena.fog.color.set(T.niebla); sol.color.set(T.sol[0]); sol.intensity = T.sol[1]; ambiente.color.set(T.ambiente[0]); ambiente.groundColor.set(T.ambiente[1]); ambiente.intensity = T.ambiente[2];
  nubes.material.color.set(T.nube ? T.nube[0] : T.noche ? 0x40407a : 0xffffff); nubes.material.emissive.set(T.nube ? T.nube[1] : T.noche ? 0x1a1a48 : T.arbol === 'cactus' ? 0xe8b98a : 0x9fc4e6); nevada.visible = !!T.nieve; matCarro.envMapIntensity = T.noche ? .34 : .72; Clima.llegar();
}

// La luz sigue al jugador de a saltitos del tamaño de un punto de la sombra: así los bordes no tiemblan
const ejeSol = [new THREE.Vector3(0, 1, 0).cross(SOL).normalize(), new THREE.Vector3()]; ejeSol[1].copy(SOL).cross(ejeSol[0]).normalize();
function seguirSol(x, z) {
  const T = sol.target.position.set(x, 0, z), p = 88 / sol.shadow.mapSize.x; for (const e of ejeSol) { const d = T.dot(e); T.addScaledVector(e, Math.round(d / p) * p - d); } sol.position.copy(T).addScaledVector(SOL, 110);
}
function medir() {
  const w = innerWidth, h = innerHeight;
  render.setSize(w, h, false); camara.aspect = w / h; camara.updateProjectionMatrix();
}
addEventListener('resize', medir); medir();

// Muestra solo los sectores del mapa que la cámara alcanza a ver
const vista3 = new THREE.Frustum(), mVista = new THREE.Matrix4(), bolaVista = new THREE.Sphere();
function pasoSectores() {
  camara.updateMatrixWorld(); vista3.setFromProjectionMatrix(mVista.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse)); const p = camara.position;
  for (const s of Ciudad.sectores) { bolaVista.center.set(s.x, 10, s.z); bolaVista.radius = s.r; s.m.visible = Math.hypot(s.x - p.x, s.z - p.z) - s.r < s.lejos && vista3.intersectsSphere(bolaVista); }
}
