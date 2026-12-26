'use strict';
// Gráficos de Dylandia: cielo, mar, texturas y brillos. Todo se dibuja con código, sin imágenes.
THREE.ColorManagement.legacyMode = false;   // colores y luces más reales

const G = { fino: { value: 1 }, t: { value: 0 }, reflejo: null, cubo: null };
const HORIZONTE = 0xcdeefc;
// Colores del cielo y del mar: cada ciudad pone los suyos
const rgb = h => new THREE.Vector3((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255);
G.clima = { ha: { value: rgb(0xcdeefc) }, hb: { value: rgb(0x66c2fa) }, hc: { value: rgb(0x2175e0) }, ma: { value: rgb(0x5ce0db) }, mb: { value: rgb(0x0f85cc) }, noche: { value: 0 } };
G.ponerClima = t => { const c = G.clima; c.ha.value.copy(rgb(t.cielo[0])); c.hb.value.copy(rgb(t.cielo[1])); c.hc.value.copy(rgb(t.cielo[2])); c.ma.value.copy(rgb(t.mar[0])); c.mb.value.copy(rgb(t.mar[1])); c.noche.value = t.noche ? 1 : 0; };

// ---------- Texturas ----------
G.tex = (w, h, dibuja, rx = 1, ry = rx, color = true) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; dibuja(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4;
  if (color) t.encoding = THREE.sRGBEncoding; return t;
};
// Granitos y manchas suaves: se multiplican por el color del material.
G.grano = (fuerza, manchas, rep) => G.tex(256, 256, (x, w) => {
  x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, w, w);
  for (let i = 0; i < manchas; i++) {
    const r = 15 + Math.random() * 45, a = Math.random() * w, b = Math.random() * w, k = Math.random() < .5 ? '0,0,0' : '255,255,255';
    for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) { const g = x.createRadialGradient(a + dx, b + dy, 0, a + dx, b + dy, r); g.addColorStop(0, `rgba(${k},${fuerza * .5})`); g.addColorStop(1, `rgba(${k},0)`); x.fillStyle = g; x.fillRect(a + dx - r, b + dy - r, r * 2, r * 2); }
  }
  for (let i = 0; i < 3500; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * fuerza})`; x.fillRect(Math.random() * w, Math.random() * w, 1.6, 1.6); }
}, rep);
// Sombra suave de contacto
G.manchaSombra = (borde = .3) => G.tex(64, 64, (x, w) => {
  const im = x.createImageData(w, w);
  for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) {
    const s = v => { const k = Math.min(1, Math.max(0, (.5 - Math.abs(v / (w - 1) - .5)) / borde)); return k * k * (3 - 2 * k); };
    im.data[(j * w + i) * 4 + 3] = 255 * s(i) * s(j);
  }
  x.putImageData(im, 0, 0);
});

// ---------- Cielo ----------
const SOL = new THREE.Vector3(.45, .62, .38).normalize();
const matCielo = lineal => new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
  uniforms: { sol: { value: SOL }, t: G.t, fino: G.fino, ...G.clima },
  vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 d; uniform vec3 sol, ha, hb, hc; uniform float noche, t, fino;
    float az(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float ru(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + vec2(1., 1.)), f.x), f.y); }
    void main(){
      vec3 n = normalize(d); float h = max(n.y, 0.), s = max(dot(n, sol), 0.);
      vec3 c = mix(ha, hb, smoothstep(0., .28, h));
      c = mix(c, hc, smoothstep(.2, .95, h));
      c += vec3(1.,.86,.55) * (pow(s, 7.) * .16 + pow(s, 90.) * .35) * (1. - noche * .8) + vec3(1.,.97,.85) * smoothstep(.9985, .9992, s);
      vec3 q = floor(n * 150.); c += noche * step(.9965, fract(sin(dot(q, vec3(12.9898, 78.233, 37.719))) * 43758.5453)) * smoothstep(.04, .3, n.y) * .8;
      ${lineal ? '' : `if (fino > .5 && n.y > .03) { // nubes altas que se mueven despacio
        vec2 p = n.xz / (n.y + .22) * 1.5 + t * .006; float k = ru(p) * .5 + ru(p * 2.1 + 3.) * .27 + ru(p * 4.3 - t * .01) * .15 + ru(p * 9.) * .08;
        float m = smoothstep(.52, .82, k) * smoothstep(.03, .26, n.y); vec3 nu = mix(vec3(1.), vec3(1., .9, .74), pow(s, 6.) * .8) * (1. - noche * .78); c = mix(c, nu, m * .62);
        c += vec3(1., .8, .5) * pow(s, 24.) * .12 * (1. - noche);
      }`}
      ${lineal ? `if (n.y < 0.) c = mix(vec3(.62,.68,.72), vec3(.30,.32,.36), min(1., -n.y * 3.));
      c = pow(min(c, 1.), vec3(2.2)) * 1.25 + vec3(1.,.9,.7) * pow(s, 260.) * 9.;` : ''}
      gl_FragColor = vec4(c, 1.);
    }`
});
G.cielo = () => { const m = new THREE.Mesh(new THREE.SphereGeometry(520, 32, 20), matCielo(false)); m.renderOrder = -10; m.frustumCulled = false; return m; };

G.nubes = escena => {
  const puf = new THREE.IcosahedronGeometry(1, 2), l = [];
  for (let k = 0; k < 12; k++) {
    const a = k / 12 * 6.283 + Math.random() * .3, r = 260 + Math.random() * 150, y = 85 + Math.random() * 75, s = 11 + Math.random() * 10;
    for (let q = 0; q < 6; q++) l.push([Math.cos(a) * r + (q - 2.5) * s * .85 * -Math.sin(a), y + Math.random() * s * .3, Math.sin(a) * r + (q - 2.5) * s * .85 * Math.cos(a), s * (1.15 - Math.abs(q - 2.5) * .24)]);
  }
  const m = new THREE.InstancedMesh(puf, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9fc4e6, emissiveIntensity: .55, fog: false }), l.length), M = new THREE.Matrix4();
  l.forEach(([x, y, z, s], i) => m.setMatrixAt(i, M.makeScale(s, s * .62, s).setPosition(x, y, z)));
  m.frustumCulled = false; escena.add(m); return m;
};

// ---------- Mar ----------
G.mar = (orilla, discos = []) => { // discos: tierra redonda pegada al cuadro, [x, z, radio]
  const m = new THREE.Mesh(new THREE.PlaneGeometry(discos.length ? 1900 : 1100, discos.length ? 1900 : 1100), new THREE.ShaderMaterial({
    uniforms: { t: G.t, fino: G.fino, sol: { value: SOL }, ...G.clima }, toneMapped: false,
    vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `varying vec3 w; uniform float t, noche, fino; uniform vec3 sol, ha, hb, ma, mb;
      float az(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      vec3 ru(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f), du = 6. * f * (1. - f); float a = az(i), b = az(i + vec2(1., 0.)), c = az(i + vec2(0., 1.)), d = az(i + vec2(1., 1.)); return vec3(a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y, du * (vec2(b - a, c - a) + (a - b - c + d) * u.yx)); }
      void main(){
        vec2 p = w.xz; float lejos = length(w - cameraPosition), cerca = 1. - smoothstep(60., 260., lejos);
        vec2 o = vec2(sin(p.x*.31 + t*1.1 + sin(p.y*.17)*2.) + sin(p.x*.83 - p.y*.6 + t*1.7)*.6, sin(p.y*.35 - t*1.3 + sin(p.x*.21)*2.) + sin(p.y*.9 + p.x*.5 - t*1.5)*.6);
        vec3 n = normalize(vec3(o.x*.11*(.3+cerca), 1., o.y*.11*(.3+cerca))), v = normalize(cameraPosition - w);
        float d = max(abs(p.x), abs(p.y)) - ${orilla.toFixed(1)}; ${discos.map(([x, z, r]) => `d = min(d, length(p - vec2(${x.toFixed(1)}, ${z.toFixed(1)})) - ${(r + 10).toFixed(1)});`).join(' ')}
        vec3 c = mix(ma, mb, smoothstep(0., 45., d));
        c += (o.x + o.y) * .028 * cerca;
        c = mix(c, ha * .96, pow(1. - max(dot(n, v), 0.), 4.) * .65);
        c += vec3(1.,.95,.8) * pow(max(dot(reflect(-sol, n), v), 0.), 120.) * .9;
        float ola = sin(d*.75 - t*1.4 + sin((p.x + p.y)*.12)*1.6);
        c = mix(c, vec3(1. - noche * .55), smoothstep(.86, .97, ola) * (1. - smoothstep(2., 17., d)) * .75);
        c = mix(c, vec3(1. - noche * .55), (1. - smoothstep(.0, 1.6 + sin(t*1.4 + (p.x + p.y)*.12)*.8, d)) * .85);
        if (fino > .5) { // olas de verdad: tres capas que se cruzan, reflejo del cielo, destellos y espuma irregular
          vec3 r1 = ru(p * .16 + vec2(t * .35, t * .22)), r2 = ru(p * .43 + vec2(-t * .5, t * .38)), r3 = ru(p * 1.25 + vec2(t * .8, -t * .62)); float a3 = cerca * cerca;
          vec2 g = r1.yz * .1 + r2.yz * .13 + r3.yz * .12 * a3; n = normalize(vec3(-g.x, 1., -g.y)); float alto = r1.x * .5 + r2.x * .32 + r3.x * .18 * a3, fr = .03 + .97 * pow(1. - max(dot(n, v), 0.), 5.); vec3 rf = reflect(-v, n);
          c = mix(ma, mb, smoothstep(0., 60., d + (alto - .5) * 16.)); c *= .86 + alto * .3; c += ma * pow(max(dot(v, -sol), 0.), 3.) * alto * .25;
          c = mix(c, mix(ha, hb, clamp(rf.y * 1.7, 0., 1.)), clamp(fr, 0., .82));
          float br = max(dot(rf, sol), 0.); c += vec3(1., .94, .78) * (pow(br, 260.) * 1.5 + pow(br, 34.) * .16) * (1. - noche * .45);
          float bo = d + (r2.x - .5) * 3.4, li = sin(bo * .75 - t * 1.4 + r1.x * 4.), es = smoothstep(.72, .98, li + (r3.x - .5) * .7) * (1. - smoothstep(2., 20., d)); es = max(es, 1. - smoothstep(0., 1.8 + sin(t * 1.4 + r1.x * 6.) * .8, bo)); es = max(es, smoothstep(.76, .86, alto) * .35 * cerca);
          c = mix(c, vec3(1. - noche * .55), es * (.55 + r3.x * .45));
        }
        gl_FragColor = vec4(mix(c, ha, smoothstep(130., 420., lejos)), 1.);
      }`
  }));
  m.rotation.x = -Math.PI / 2; return m;
};

// ---------- Reflejos ----------
G.crearReflejos = render => {
  const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), matCielo(true)));
  // Siluetas de edificios para que se vean pasar en la pintura
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, h = 5 + (i * 7 % 5) * 2.4, b = new THREE.Mesh(new THREE.BoxGeometry(7, h, 7), new THREE.MeshBasicMaterial({ color: [0xb98f7a, 0x8fa3b8, 0xc9b48f][i % 3], toneMapped: false })); b.position.set(Math.cos(a) * 30, h / 2 - 1, Math.sin(a) * 30); e.add(b); }
  const p = new THREE.PMREMGenerator(render); G.reflejo = p.fromScene(e, .015, .1, 100).texture; p.dispose();
  const rt = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  new THREE.CubeCamera(.1, 100, rt).update(render, e); G.cubo = rt.texture;
  for (const m of [matCarro, matOro]) { m.envMap = G.reflejo; m.needsUpdate = true; }
};

// Hojas que se mueven con el viento
G.viento = mat => {
  mat.onBeforeCompile = s => {
    s.uniforms.uT = G.t;
    s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float fas = instanceMatrix[3].x * .3 + instanceMatrix[3].z * .23, alto = max(0., position.y);
        transformed.x += sin(uT * 1.5 + fas + position.y) * .035 * alto;
        transformed.z += cos(uT * 1.2 + fas) * .025 * alto;
      #endif`);
  };
  return mat;
};
// Pinta una figura de oscuro (abajo) a claro (arriba)
G.degradar = (geo, abajo, arriba) => {
  geo.computeBoundingBox(); const { min, max } = geo.boundingBox, p = geo.attributes.position, c = geo.attributes.color;
  for (let i = 0; i < p.count; i++) { const k = abajo + (arriba - abajo) * (p.getY(i) - min.y) / (max.y - min.y); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); }
  return geo;
};
G.preparar = render => {
  render.outputEncoding = THREE.sRGBEncoding; render.toneMapping = THREE.ACESFilmicToneMapping; render.toneMappingExposure = 1.12;
  render.shadowMap.type = THREE.PCFSoftShadowMap; G.crearReflejos(render);
};

// Nieve que cae alrededor de la cámara
G.nevada = escena => {
  const N = 650, p = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) p[i] = Math.random() * 60;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { t: G.t },
    vertexShader: 'uniform float t; void main(){ vec3 q = position + vec3(t * 1.2 + sin(t + position.y) * .5, -t * 4., t * .6); q = mod(q - cameraPosition, 60.) - 30. + cameraPosition; vec4 v = viewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(130. / -v.z, 2., 14.); }',
    fragmentShader: 'void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(1., 1., 1., smoothstep(.5, .25, d) * .9); }' }));
  m.frustumCulled = false; escena.add(m); return m;
};
// Hojas o pétalos que caen (otoño y primavera)
G.caida = escena => {
  const N = 170, p = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) p[i] = Math.random() * 50;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { t: G.t, noche: G.clima.noche, c1: { value: rgb(0xffffff) }, c2: { value: rgb(0xffffff) } },
    vertexShader: 'uniform float t; varying float k, g; void main(){ k = step(25., position.x); g = t * (1.5 + fract(position.z) * 2.) + position.x; vec3 q = position + vec3(t * 1.6 + sin(t * 1.3 + position.y) * 1.4, -t * 1.7, cos(t + position.x)); q = mod(q - cameraPosition, 50.) - 25. + cameraPosition; vec4 v = viewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(190. / -v.z, 2., 20.); }',
    fragmentShader: 'uniform vec3 c1, c2; uniform float noche; varying float k, g; void main(){ vec2 p = gl_PointCoord - .5; p = mat2(cos(g), -sin(g), sin(g), cos(g)) * p; p.y *= 2.1; if (length(p) > .46) discard; gl_FragColor = vec4(mix(c1, c2, k) * (1. - noche * .5), 1.); }' }));
  m.frustumCulled = false; escena.add(m); return m;
};
G.brillo = () => G.tex(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
