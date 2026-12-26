'use strict';
// ✨ Calidad de la imagen: Baja, Media o Alta. En Auto el juego prueba solo cuánto aguanta el teléfono.
// Aquí también están el brillo de las luces (solo en Alta) y el humo suave.
const Calidad = (() => {
  // nitidez: puntos por punto de pantalla · sombra: tamaño (0 = sin sombras) · fino: agua y cielo con detalle · brillo: las luces resplandecen · humo: cuánto humo
  const NIVELES = [null, { nitidez: 1, sombra: 0, fino: 0, brillo: false, humo: .4 }, { nitidez: 1.5, sombra: 1024, fino: 1, brillo: false, humo: .8 }, { nitidez: 2, sombra: 2048, fino: 1, brillo: true, humo: 1 }];
  let modo = 0, hoy = { ...NIVELES[2], nitidez: 2 }, bien = 0, intentos = 0, cuadros = 0, suma = 0;
  const repintar = () => escena.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); });
  const nitidez = v => { calidad = Math.min(devicePixelRatio || 1, v); render.setPixelRatio(calidad); medir(); };
  function sombras(t) {
    const hay = render.shadowMap.enabled; if (t && sol.shadow.mapSize.x !== t) { sol.shadow.mapSize.setScalar(t); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } }
    render.shadowMap.enabled = sol.castShadow = t > 0; if (hay !== t > 0) repintar();
  }
  function aplicar(n) { hoy = { ...n }; G.fino.value = n.fino; nitidez(n.nitidez); sombras(n.sombra); if (!n.brillo) Brillo.soltar(); }
  function poner(m) { modo = m; bien = intentos = cuadros = suma = 0; aplicar(m ? NIVELES[m] : { ...NIVELES[2], nitidez: 2, sombra: tactil ? 1024 : 2048 }); }
  // En Auto: si va lento baja de a poco; si va muy bien un buen rato, prende el brillo. Si el brillo lo pone lento, no insiste
  function cuidar(real) {
    suma += real; if (++cuadros < 90) return; const f = 90 / suma; cuadros = suma = 0; if (modo || document.hidden) return;
    if (f >= 54) { if (++bien >= 5 && !hoy.brillo && !intentos && hoy.sombra) { hoy.brillo = true; intentos = 1; } return; }
    bien = 0; if (f >= 38) { if (hoy.brillo && f < 48) { hoy.brillo = false; Brillo.soltar(); } return; }
    if (hoy.brillo) { hoy.brillo = false; Brillo.soltar(); } else if (calidad > 1.5) nitidez(1.5); else if (hoy.fino) { hoy.fino = G.fino.value = 0; hoy.humo = .6; } else if (calidad > 1) nitidez(Math.max(1, calidad - .25)); else if (hoy.sombra) { hoy.sombra = 0; sombras(0); hoy.humo = .4; }
  }
  return { NIVELES, poner, cuidar, get modo() { return modo; }, get hoy() { return hoy; } };
})();

// Copia lo que ya se dibujó, saca lo más brillante, lo difumina en pequeño y lo suma encima. También oscurece un poquito las esquinas.
const Brillo = (() => {
  let p = null; const cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), cero = new THREE.Vector2(), tam = new THREE.Vector2();
  const sombreador = (u, f, mas = {}) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, fog: false, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u; ' + f, ...mas });
  function armar(w, h) {
    soltar(); const a = Math.max(2, w >> 2), b = Math.max(2, h >> 2), rt = () => new THREE.WebGLRenderTarget(a, b, { depthBuffer: false }), foto = new THREE.FramebufferTexture(w, h, THREE.RGBAFormat); foto.minFilter = foto.magFilter = THREE.LinearFilter;
    const m1 = sombreador({ q: { value: foto }, d: { value: new THREE.Vector2(1 / w, 1 / h) }, n: G.clima.noche }, `uniform sampler2D q; uniform vec2 d; uniform float n; void main(){ vec3 c = (texture2D(q, u + d).rgb + texture2D(q, u - d).rgb + texture2D(q, u + vec2(d.x, -d.y)).rgb + texture2D(q, u + vec2(-d.x, d.y)).rgb) * .25; float m = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(mix(.95, .86, n), 1., m), 1.); }`);
    const m2 = sombreador({ q: { value: null }, d: { value: new THREE.Vector2() } }, `uniform sampler2D q; uniform vec2 d; void main(){ vec3 c = texture2D(q, u).rgb * .227; c += (texture2D(q, u + d * 1.385).rgb + texture2D(q, u - d * 1.385).rgb) * .316; c += (texture2D(q, u + d * 3.231).rgb + texture2D(q, u - d * 3.231).rgb) * .0703; gl_FragColor = vec4(c, 1.); }`);
    const m3 = sombreador({ q: { value: null }, n: G.clima.noche }, `uniform sampler2D q; uniform float n; void main(){ vec2 v = u - .5; gl_FragColor = vec4(texture2D(q, u).rgb * mix(.07, .4, n), 1. - smoothstep(.16, .62, dot(v, v)) * .3); }`, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor });
    const e = new THREE.Scene(), cuadro = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m1); cuadro.frustumCulled = false; e.add(cuadro); p = { w, h, foto, A: rt(), B: rt(), m1, m2, m3, e, cuadro, d: [1 / a, 1 / b] };
  }
  function soltar() { if (!p) return; for (const q of [p.foto, p.A, p.B, p.m1, p.m2, p.m3, p.cuadro.geometry]) q.dispose(); p = null; }
  function pintar() {
    if (!Calidad.hoy.brillo) return; render.getDrawingBufferSize(tam); if (!p || p.w !== tam.x || p.h !== tam.y) armar(tam.x, tam.y);
    const pasa = (m, q, donde, x = 0, y = 0) => { p.cuadro.material = m; if (q) m.uniforms.q.value = q; if (m === p.m2) m.uniforms.d.value.set(x, y); render.setRenderTarget(donde); render.render(p.e, cam2); }, sm = render.shadowMap.autoUpdate, au = render.autoClear;
    render.copyFramebufferToTexture(cero, p.foto); render.shadowMap.autoUpdate = false; render.autoClear = false;
    pasa(p.m1, null, p.A); for (const k of [1, 2]) { pasa(p.m2, p.A.texture, p.B, p.d[0] * k, 0); pasa(p.m2, p.B.texture, p.A, 0, p.d[1] * k); } pasa(p.m3, p.A.texture, null);
    render.autoClear = au; render.shadowMap.autoUpdate = sm;
  }
  return { pintar, soltar };
})();

// Humo, polvo y espuma: bolitas suaves que crecen y se borran. Lista de tamaño fijo.
const Humo = (() => {
  const N = 220, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), dat = new Float32Array(N * 2), l = Array.from({ length: N }, () => ({ v: 0 })), c = new THREE.Color(), g = new THREE.BufferGeometry(); let k = 0, vivos = 0;
  const at = (n, a, t) => { const q = new THREE.BufferAttribute(a, t); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, q); return q; }, P = at('position', pos, 3), C = at('tinte', col, 3), D = at('dato', dat, 2);
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { alto: { value: 400 }, noche: G.clima.noche },
    vertexShader: 'attribute vec3 tinte; attribute vec2 dato; uniform float alto; varying vec3 c; varying float a; void main(){ c = tinte; vec4 v = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; a = dato.y * smoothstep(1., 4., -v.z); gl_PointSize = min(dato.x * alto / max(.1, -v.z), alto * .5); }',
    fragmentShader: 'varying vec3 c; varying float a; uniform float noche; void main(){ vec2 p = gl_PointCoord - .5; float d = length(p); if (d > .5 || a < .01) discard; gl_FragColor = vec4(c * (1. - p.y * .35) * (1. - noche * .55), a * smoothstep(.5, .08, d)); }' }));
  m.frustumCulled = false; m.visible = false; m.renderOrder = 5; escena.add(m);
  return {
    // crece: cuánto aumenta su tamaño · denso: qué tanto tapa (0 a 1)
    lanzar(x, y, z, vx, vy, vz, color, tam, vida, crece = 2.2, denso = .5) { if (Math.random() > Calidad.hoy.humo) return; Object.assign(l[k], { x, y, z, vx, vy, vz, tam, v: vida, total: vida, crece, denso }); c.set(color); col[k * 3] = (color >> 16 & 255) / 255; col[k * 3 + 1] = (color >> 8 & 255) / 255; col[k * 3 + 2] = (color & 255) / 255; C.needsUpdate = true; k = (k + 1) % N; vivos = Math.max(vivos, 1); },
    paso(dt) {
      if (!vivos) { m.visible = false; return; } vivos = 0; const f = Math.exp(-1.6 * dt);
      for (let i = 0; i < N; i++) { const p = l[i]; if (p.v <= 0) { dat[i * 2 + 1] = 0; continue; } vivos++; p.v -= dt; p.vx *= f; p.vz *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const q = 1 - Math.max(0, p.v) / p.total; pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; dat[i * 2] = p.tam * (1 + q * p.crece); dat[i * 2 + 1] = p.denso * Math.min(1, q * 8) * (1 - q) * (1 - q * .3); }
      m.visible = true; m.material.uniforms.alto.value = render.domElement.height / (2 * Math.tan(camara.fov * .00873)); P.needsUpdate = D.needsUpdate = true;
    },
    // Una nubecita de polvo alrededor: al caer, al frenar
    polvo(x, y, z, n, f = 3, color = 0xd9d2c4, tam = .8) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random(); this.lanzar(x + Math.cos(a) * .5, y + .2, z + Math.sin(a) * .5, Math.cos(a) * f, .5 + Math.random() * .8, Math.sin(a) * f, color, tam, .7 + Math.random() * .3); } }
  };
})();
