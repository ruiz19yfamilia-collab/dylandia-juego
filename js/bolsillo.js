'use strict';
// 🎒 El servidor de bolsillo: el mismo servidor de la casa (servidor.js), pero corriendo dentro del teléfono.
// Contesta las cuentas, el ranking, los puntos y las pistas sin internet. Los archivos que él escribe quedan en IndexedDB («dylandia-bolsillo»).
// empaquetar.js pone los módulos del servidor en «modulos» y carga este archivo antes que todos los demás. La versión de la casa no lo usa.
(modulos => {
  // ---------- Lo que no saben hacer los teléfonos sin actualizar ----------
  for (const P of [Element, Document, DocumentFragment]) if (!P.prototype.replaceChildren) P.prototype.replaceChildren = function (...l) { while (this.lastChild) this.removeChild(this.lastChild); this.append(...l); };
  if (!String.prototype.replaceAll) String.prototype.replaceAll = function (a, b) { return a instanceof RegExp ? this.replace(a, b) : this.split(a).join(b); };
  if (!Array.prototype.at) Array.prototype.at = function (i) { return this[i < 0 ? this.length + i : i]; };
  for (const P of [CanvasRenderingContext2D, Path2D]) if (!P.prototype.roundRect) P.prototype.roundRect = function (x, y, w, h, r = 0) {
    const l = (Array.isArray(r) ? r : [r]).map(Number), m = Math.min(Math.abs(w), Math.abs(h)) / 2, [a, b = a, c = a, d = b] = l.map(v => Math.min(v, m));
    this.moveTo(x + a, y); this.lineTo(x + w - b, y); this.quadraticCurveTo(x + w, y, x + w, y + b); this.lineTo(x + w, y + h - c); this.quadraticCurveTo(x + w, y + h, x + w - c, y + h); this.lineTo(x + d, y + h); this.quadraticCurveTo(x, y + h, x, y + h - d); this.lineTo(x, y + a); this.quadraticCurveTo(x, y, x + a, y); this.closePath();
  };

  // ---------- Buffer: solo lo que usa el servidor ----------
  const utf = new TextEncoder(), letras = new TextDecoder();
  class Trozo extends Uint8Array {
    toString(como) { return como === 'hex' ? Array.from(this, b => b.toString(16).padStart(2, '0')).join('') : como === 'base64' ? btoa(Array.from(this, b => String.fromCharCode(b)).join('')) : letras.decode(this); }
  }
  const Buffer = {
    from: (v, como) => typeof v !== 'string' ? new Trozo(v) : como === 'hex' ? new Trozo((v.match(/../g) || []).map(h => parseInt(h, 16))) : new Trozo(utf.encode(v)),
    alloc: n => new Trozo(n),
    concat: l => { const t = new Trozo(l.reduce((s, q) => s + q.length, 0)); let i = 0; for (const q of l) { t.set(q, i); i += q.length; } return t; }
  };

  // ---------- Huellas y contraseñas ----------
  const K = new Uint32Array(64), INI = new Uint32Array(8);
  { let n = 0; const parte = x => (x - Math.floor(x)) * 4294967296; for (let p = 2; n < 64; p++) { let primo = true; for (let d = 2; d * d <= p; d++) if (p % d === 0) { primo = false; break; } if (!primo) continue; if (n < 8) INI[n] = parte(Math.sqrt(p)); K[n++] = parte(Math.cbrt(p)); } }
  function sha256(d) {
    const largo = d.length, t = new Uint8Array((largo + 9 + 63) >> 6 << 6), v = new DataView(t.buffer), h = INI.slice(), w = new Uint32Array(64); t.set(d); t[largo] = 128; v.setUint32(t.length - 8, Math.floor(largo / 536870912)); v.setUint32(t.length - 4, largo * 8 >>> 0);
    const g = (x, n) => (x >>> n) | (x << (32 - n));
    for (let p = 0; p < t.length; p += 64) {
      for (let i = 0; i < 16; i++) w[i] = v.getUint32(p + i * 4); for (let i = 16; i < 64; i++) { const a = w[i - 15], b = w[i - 2]; w[i] = w[i - 16] + (g(a, 7) ^ g(a, 18) ^ (a >>> 3)) + w[i - 7] + (g(b, 17) ^ g(b, 19) ^ (b >>> 10)); }
      let [a, b, c, q, e, f, m, n] = h; for (let i = 0; i < 64; i++) { const x = (n + (g(e, 6) ^ g(e, 11) ^ g(e, 25)) + ((e & f) ^ (~e & m)) + K[i] + w[i]) | 0, y = ((g(a, 2) ^ g(a, 13) ^ g(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0; n = m; m = f; f = e; e = (q + x) | 0; q = c; c = b; b = a; a = (x + y) | 0; }
      [a, b, c, q, e, f, m, n].forEach((x, i) => { h[i] += x; });
    }
    const s = new Trozo(32), o = new DataView(s.buffer); h.forEach((x, i) => o.setUint32(i * 4, x)); return s;
  }
  function hmac(clave, d) { const k = new Uint8Array(64); k.set(clave.length > 64 ? sha256(clave) : clave); return sha256(Buffer.concat([k.map(b => b ^ 92), sha256(Buffer.concat([k.map(b => b ^ 54), d]))])); }
  function pbkdf(clave, sal, n) { const l = []; for (let i = 1; l.length * 32 < n; i++) l.push(hmac(clave, Buffer.concat([sal, [i >>> 24, i >>> 16 & 255, i >>> 8 & 255, i & 255]]))); return new Trozo(Buffer.concat(l).slice(0, n)); }
  // scrypt con lo mismo que usa Node si no se le dice nada: N = 16384, r = 8, p = 1
  function scrypt(clave, sal, n) {
    const N = 16384, W = 256, B = pbkdf(clave, sal, 1024), v = new DataView(B.buffer), V = new Uint32Array(N * W), x = new Uint32Array(16); let X = new Uint32Array(W), Y = new Uint32Array(W); for (let i = 0; i < W; i++) X[i] = v.getUint32(i * 4, true);
    const g = (a, b, c, d) => { let t = x[a] + x[d]; x[b] ^= t << 7 | (t >>> 0) >>> 25; t = x[b] + x[a]; x[c] ^= t << 9 | (t >>> 0) >>> 23; t = x[c] + x[b]; x[d] ^= t << 13 | (t >>> 0) >>> 19; t = x[d] + x[c]; x[a] ^= t << 18 | (t >>> 0) >>> 14; };
    const z = new Uint32Array(16), mezcla = () => {
      x.set(X.subarray(W - 16)); for (let i = 0; i < 16; i++) {
        for (let k = 0; k < 16; k++) x[k] ^= X[i * 16 + k]; z.set(x); for (let r = 0; r < 4; r++) { g(0, 4, 8, 12); g(5, 9, 13, 1); g(10, 14, 2, 6); g(15, 3, 7, 11); g(0, 1, 2, 3); g(5, 6, 7, 4); g(10, 11, 8, 9); g(15, 12, 13, 14); }
        for (let k = 0; k < 16; k++) x[k] += z[k]; Y.set(x, ((i & 1) * 8 + (i >> 1)) * 16);
      } [X, Y] = [Y, X];
    };
    for (let i = 0; i < N; i++) { V.set(X, i * W); mezcla(); } for (let i = 0; i < N; i++) { const j = (X[W - 16] & (N - 1)) * W; for (let k = 0; k < W; k++) X[k] ^= V[j + k]; mezcla(); }
    for (let i = 0; i < W; i++) v.setUint32(i * 4, X[i], true); return pbkdf(clave, B, n);
  }
  const azar = n => crypto.getRandomValues(new Trozo(n)), bytes = v => typeof v === 'string' ? Buffer.from(v) : v;
  const cripto = {
    createHash: () => { const l = []; return { update(v) { l.push(bytes(v)); return this; }, digest: como => { const d = sha256(Buffer.concat(l)); return como ? d.toString(como) : d; } }; },
    randomBytes: azar, randomInt: n => Math.floor(Math.random() * n), timingSafeEqual: (a, b) => a.length === b.length && a.every((v, i) => v === b[i]),
    scrypt: (c, s, n, fin) => setTimeout(() => { let k; try { k = scrypt(bytes(c), bytes(s), n); } catch (e) { return fin(e); } fin(null, k); }, 30)
  };

  // ---------- Archivos: viven en memoria y se copian a IndexedDB ----------
  const archivos = new Map(), sucios = new Set(); let bd = null, espera = false;
  const abrir = () => new Promise((si, no) => { const q = indexedDB.open('dylandia-bolsillo', 1); q.onupgradeneeded = () => q.result.createObjectStore('archivos'); q.onsuccess = () => si(q.result); q.onerror = () => no(q.error); });
  async function leerTodo() {
    try { bd = await abrir(); await new Promise((si, no) => { const t = bd.transaction('archivos'), q = t.objectStore('archivos').openCursor(); q.onsuccess = () => { const c = q.result; if (c) { archivos.set(c.key, c.value); c.continue(); } }; t.oncomplete = si; t.onerror = () => no(t.error); }); } catch (e) { console.log('Sin memoria para el servidor de bolsillo: ' + e); }
  }
  // Lo que cambió junto se guarda junto: un archivo nunca queda a medias
  function cambio(...l) {
    l.forEach(k => sucios.add(k)); if (espera || !bd) return; espera = true;
    queueMicrotask(() => { espera = false; const t = bd.transaction('archivos', 'readwrite'), s = t.objectStore('archivos'); for (const k of sucios) archivos.has(k) ? s.put(archivos.get(k), k) : s.delete(k); sucios.clear(); t.onerror = t.onabort = () => console.log('No se pudo guardar: ' + t.error); });
  }
  const noHay = f => Object.assign(new Error('No existe: ' + f), { code: 'ENOENT' }), lee = f => { if (!archivos.has(f)) throw noHay(f); return archivos.get(f); };
  const fs = {
    readFileSync: (f, como) => como ? lee(f) : Buffer.from(lee(f)), existsSync: f => archivos.has(f), writeFileSync: (f, v) => { archivos.set(f, typeof v === 'string' ? v : v.toString()); cambio(f); },
    writeFile: (f, v, fin) => { fs.writeFileSync(f, v); fin(null); }, renameSync: (a, b) => { archivos.set(b, lee(a)); archivos.delete(a); cambio(a, b); }, copyFileSync: (a, b) => fs.writeFileSync(b, lee(a)), mkdirSync() {},
    readdirSync: d => { const s = new Set([...archivos.keys()].filter(k => k.startsWith(d + '/')).map(k => k.slice(d.length + 1).split('/')[0])); if (!s.size) throw noHay(d); return [...s]; },
    rmSync: d => { for (const k of [...archivos.keys()]) if (k === d || k.startsWith(d + '/')) { archivos.delete(k); cambio(k); } }, statSync: f => { throw noHay(f); }, stat: (f, fin) => fin(noHay(f))
  };

  // ---------- El servidor ----------
  let atender = null; const CASA = 'dylandia', cosas = {
    fs, crypto: cripto, zlib: {}, os: { networkInterfaces: () => ({}) }, path: { join: (...l) => l.join('/').replace(/\/+/g, '/'), extname: f => (f.match(/\.[^./]+$/) || [''])[0] },
    http: { createServer: f => { atender = f; return { on() {}, listen() {} }; } }
  };
  const proceso = { env: {}, on() {}, exit() {}, uptime: () => performance.now() / 1000 }, repite = (f, ms) => { const n = setInterval(f, ms); return { unref() {}, n }; }, hechos = {};
  // empaquetar.js deja cada require con el nombre completo del módulo («cuentas.js», «js/reglas.js»)
  function pide(n) { if (cosas[n]) return cosas[n]; if (!hechos[n]) { const m = hechos[n] = { exports: {} }; modulos[n](m, m.exports, pide, '/juego', proceso, Buffer, repite); } return hechos[n].exports; }
  const listo = leerTodo().then(() => { pide('servidor.js'); });

  const RUTAS = ['/cuenta', '/tiempos', '/puntos', '/pistas', '/fallas', '/salud'], pideRed = window.fetch.bind(window);
  window.fetch = async (que, op = {}) => {
    const r = typeof que === 'string' ? que.split('?')[0] : ''; if (!RUTAS.includes(r)) return pideRed(que, op); await listo;
    return new Promise((si, no) => {
      const oye = {}, req = { url: r, method: op.method || 'GET', headers: { host: CASA, origin: 'https://' + CASA }, socket: { remoteAddress: 'aqui' }, on(k, f) { oye[k] = f; }, destroy() { no(new TypeError('Es muy grande')); } }; let n = 200, h = {};
      const res = { headersSent: false, setHeader() {}, writeHead(c, e) { n = c; h = e || {}; this.headersSent = true; }, end(d) { si(new Response(d ?? null, { status: n, headers: h })); } };
      try { atender(req, res); } catch (e) { return no(e); } if (oye.data && op.body) oye.data(Buffer.from(String(op.body))); if (oye.end) oye.end();
    });
  };

  // ---------- Lo que cambia en la pantalla ----------
  // Aquí se juega solo: el botón de multijugador no se muestra
  const raya = document.createElement('style'); raya.textContent = '#b-multi{display:none!important}' + (window.Telefono ? '#inicio .teclado{display:none}' : ''); document.head.append(raya);
  const A = window.Telefono; // lo pone el APK (Principal.java). En la página web no existe
  if (!A) { if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {})); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); return; }

  // Pantalla completa y teléfono acostado, con los mismos botones de ⚙️
  let llena = false; const raiz = document.documentElement, avisa = () => setTimeout(() => document.dispatchEvent(new Event('fullscreenchange')), 0), fija = (o, k, get) => Object.defineProperty(o, k, { get, configurable: true });
  fija(document, 'fullscreenEnabled', () => true); fija(document, 'fullscreenElement', () => llena ? raiz : null);
  raiz.requestFullscreen = async () => { llena = true; A.completa(true); avisa(); }; document.exitFullscreen = async () => { llena = false; A.completa(false); A.acostado(false); avisa(); };
  fija(screen, 'orientation', () => ({ lock: async () => A.acostado(true), unlock: () => A.acostado(false), angle: 0, type: innerWidth > innerHeight ? 'landscape-primary' : 'portrait-primary', addEventListener() {}, removeEventListener() {} }));

  // Leer en voz alta con la voz del teléfono
  const VOZ = { name: 'Teléfono', lang: 'es', localService: true, default: true };
  if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) { window.SpeechSynthesisUtterance = function (t) { this.text = t; this.rate = 1; }; fija(window, 'speechSynthesis', () => ({ getVoices: () => A.hayVoz() ? [VOZ] : [], get speaking() { return A.hablando(); }, cancel: () => A.callar(), speak: u => A.hablar(String(u.text), +u.rate || 1), addEventListener() {} })); }

  // «Bajar al teléfono»: la foto o el video quedan en la galería
  addEventListener('click', async e => {
    const a = e.target.closest && e.target.closest('a[download]'); if (!a) return; e.preventDefault(); e.stopPropagation();
    try { const b = await (await pideRed(a.href)).blob(), l = new FileReader(); l.onload = () => A.guardar(a.download, b.type || 'image/jpeg', String(l.result).split(',')[1]); l.readAsDataURL(b); } catch (x) { A.dice('No se pudo guardar'); }
  }, true);
})({
'servidor.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
// Servidor de Dylandia para la red de casa:  node servidor.js
// Entrega los archivos del juego y conecta a los jugadores entre sí. No necesita instalar nada.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), zlib = require('zlib'), Fases = require('js/fases.js'), Reglas = require('js/reglas.js'), Robots = require('js/robots.js'), /* se agrega solo a Reglas */ Mesa = require('js/mesa.js'), Fiesta = require('js/fiesta.js'), MesaMas = require('js/mesamas.js'), FiestaMas = require('js/fiestamas.js'), Desafios = require('js/desafios.js'), Combate = require('js/combate.js'), Trivia = require('js/trivia.js'), Torneo = require('js/torneo.js'), Cuentas = require('cuentas.js'), PuntosR = require('puntos.js'), PistasF = require('pistas.js'), Guardia = require('guardia.js'), Amistades = require('amistades.js');
const PUERTO = +process.env.PUERTO || 8090, RAIZ = __dirname, MAXIMO = 20;
const TIPO = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };

// ---------- Ranking de tiempos ----------
// Se guarda en tiempos.json: { pista: [[nombre, segundos, carro], …] }, los 10 mejores, uno por jugador
const ARCHIVO = path.join(RAIZ, 'tiempos.json'), PUESTOS = 10; let tiempos = {};
try { const d = JSON.parse(fs.readFileSync(ARCHIVO, 'utf8')); if (d && typeof d === 'object' && !Array.isArray(d)) tiempos = d; } catch (e) { if (e.code !== 'ENOENT') { console.log('tiempos.json está dañado: se guarda aparte como tiempos.malo.json'); try { fs.renameSync(ARCHIVO, path.join(RAIZ, 'tiempos.malo.json')); } catch (x) {} } }
function guardarTiempo(m) {
  const pista = String(m.pista), nombre = texto(m.nombre, 12), seg = m.seg, carro = texto(m.carro, 12); if (!/^[cf]_[a-z]{2,10}$/.test(pista) || !nombre || typeof seg !== 'number' || !(seg >= 15 && seg < 3600)) return false;
  if (!Array.isArray(tiempos[pista])) { if (Object.keys(tiempos).length >= 80) return false; tiempos[pista] = []; }
  const l = tiempos[pista], i = l.findIndex(q => q[0].toLowerCase() === nombre.toLowerCase()); if (i >= 0) { if (l[i][1] <= seg) return true; l.splice(i, 1); }
  l.push([nombre, seg, carro]); l.sort((a, b) => a[1] - b[1]); l.length = Math.min(l.length, PUESTOS);
  try { fs.writeFileSync(ARCHIVO + '.nuevo', JSON.stringify(tiempos)); fs.renameSync(ARCHIVO + '.nuevo', ARCHIVO); } catch (e) { console.log('No se pudo guardar tiempos.json: ' + e.message); } return true;
}
function atenderTiempos(req, res) {
  const fin = (n, d) => { res.writeHead(n, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(d)); };
  if (req.method === 'GET') return fin(200, tiempos); if (req.method !== 'POST') return fin(405, {});
  let origen = ''; try { origen = new URL(req.headers.origin).host; } catch (e) {} if (origen !== req.headers.host) return fin(403, {}); // solo desde la página del juego
  let d = ''; req.on('data', p => { d += p; if (d.length > 500) req.destroy(); }); req.on('end', () => { let m; try { m = JSON.parse(d); } catch (e) {} m && typeof m === 'object' && guardarTiempo(m) ? fin(200, tiempos) : fin(400, {}); });
}

// ---------- Fallas ----------
// Cada teléfono cuenta aquí lo que le falló. Quedan en fallas.json: { "qué falló": { n, primera, ultima, pantalla } }, máximo 200 distintas. Se puede borrar cuando se quiera.
const ARCHIVO_F = path.join(RAIZ, 'fallas.json'); let fallas = {}, tFallas = 0;
try { const d = JSON.parse(fs.readFileSync(ARCHIVO_F, 'utf8')); if (d && typeof d === 'object' && !Array.isArray(d)) fallas = d; } catch (e) { /* todavía no hay */ }
function atenderFallas(req, res) {
  const fin = n => { res.writeHead(n, { 'Cache-Control': 'no-store' }); res.end(); };
  if (req.method !== 'POST') return fin(405); let origen = ''; try { origen = new URL(req.headers.origin).host; } catch (e) { /* no viene de la página */ } if (origen !== req.headers.host) return fin(403);
  let d = ''; req.on('data', p => { d += p; if (d.length > 2000) req.destroy(); }); req.on('end', () => {
    let m; try { m = JSON.parse(d); } catch (e) { /* no se entiende */ } if (!m || typeof m.texto !== 'string') return fin(400);
    const k = m.texto.slice(0, 400), ya = Object.prototype.hasOwnProperty.call(fallas, k), hoy = new Date().toISOString(); if (!ya && Object.keys(fallas).length >= 200) return fin(200);
    if (!ya) Object.defineProperty(fallas, k, { value: { n: 0, primera: hoy }, enumerable: true, configurable: true, writable: true }); const q = fallas[k]; q.n++; q.ultima = hoy; q.pantalla = String(m.pantalla || '').slice(0, 12);
    if (!tFallas) tFallas = setTimeout(() => { tFallas = 0; fs.writeFile(ARCHIVO_F, JSON.stringify(fallas, null, 1), () => {}); }, 1000); fin(200);
  });
}

// ---------- Archivos del juego ----------
// Se guardan en memoria ya comprimidos. Si el archivo cambia en el disco se vuelve a leer, así que publicar sigue siendo copiar y ya.
// El teléfono pregunta siempre con la huella que tiene (ETag): si nada cambió se le contesta 304 y no baja nada.
const listos = new Map();
function entregar(req, res, r) {
  const ruta = path.join(RAIZ, r), no = () => { res.writeHead(404); res.end('No existe'); };
  fs.stat(ruta, (e, s) => {
    if (e || !s.isFile()) return no(); const huella = `"${s.size.toString(36)}-${Math.round(s.mtimeMs).toString(36)}"`, a = listos.get(r);
    const manda = q => {
      const c = { 'Content-Type': TIPO[path.extname(r)], 'Cache-Control': 'no-cache', ETag: q.huella, Vary: 'Accept-Encoding' };
      if (req.headers['if-none-match'] === q.huella) { res.writeHead(304, c); return res.end(); }
      const gz = /\bgzip\b/.test(req.headers['accept-encoding'] || ''), d = gz ? q.gz : q.d; if (gz) c['Content-Encoding'] = 'gzip'; c['Content-Length'] = d.length; res.writeHead(200, c); res.end(req.method === 'HEAD' ? undefined : d);
    };
    if (a && a.huella === huella) return manda(a);
    fs.readFile(ruta, (e, d) => { if (e) return no(); zlib.gzip(d, (e, gz) => { if (e) return no(); const q = { huella, d, gz }; listos.set(r, q); manda(q); }); });
  });
}

const servidor = http.createServer((req, res) => {
  let r = req.url.split('?')[0]; Guardia.vestir(res);
  if (['/tiempos', '/fallas', '/puntos', '/pistas', '/cuenta'].includes(r) && !Guardia.pasa(r, Guardia.ipDe(req))) { res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '60' }); return res.end('{}'); }
  if (r === '/salud') { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify({ bien: true, jugando: jugadores.size, encendido: Math.round(process.uptime()) })); }
  if (r === '/tiempos') return atenderTiempos(req, res);
  if (r === '/fallas') return atenderFallas(req, res);
  if (r === '/puntos') return PuntosR.pedido(req, res);
  if (r === '/pistas') return PistasF.pedido(req, res, m => atodos(m));
  if (r === '/cuenta') return Cuentas.pedido(req, res);
  if (r === '/') r = '/index.html';
  if (!/^\/(index\.html|css\/[\w.-]+\.css|js\/[\w.-]+\.js)$/.test(r)) { res.writeHead(404); return res.end('No existe'); }
  entregar(req, res, r);
});

// ---------- Conexión (WebSocket) ----------
const jugadores = new Map(), salas = new Map(); let sigue = 1;
function trama(op, datos) {
  const n = datos.length, c = n < 126 ? Buffer.from([0x80 | op, n]) : n < 65536 ? Buffer.from([0x80 | op, 126, n >> 8, n & 255]) : null;
  return c && Buffer.concat([c, datos]);
}
const manda = (j, m) => { if (j.s.writable && j.s.writableLength < 200000) { const t = trama(1, Buffer.from(JSON.stringify(m))); if (t) j.s.write(t); } };
const atodos = (m, menos) => { for (const j of jugadores.values()) if (j !== menos) manda(j, m); };

// ---------- Quién ve a quién ----------
// Cada uno ve solo a sus amigos, y a quien está en su misma sala mientras juegan. De los demás no le llega nada: ni dónde están ni qué hacen.
// j.ven: a quién ve (número → 1 si es su amigo, 0 si solo comparten sala). Todo lo que sale de un jugador a otro pasa por aquí
const juntos = (j, o) => { for (const q of salas.values()) if (q.jug.includes(o.id) && (q.jug.includes(j.id) || (q.mira || []).includes(j.id))) return true; return false; };
const alQueVe = (j, m) => { for (const o of jugadores.values()) if (o.ven.has(j.id)) manda(o, m); }, amigo = (j, o) => !!o && j.ven.get(o.id) === 1;
function mirada(j) { const n = new Map(); for (const o of jugadores.values()) if (o !== j && o.listo) { const a = Amistades.son(j.ami, o.ami); if (a || juntos(j, o)) n.set(o.id, a ? 1 : 0); } return n; }
function repasar(entra) { // avisa a cada uno quién apareció y quién dejó de verse. q: sin decir «entró» ni «se fue»
  for (const j of jugadores.values()) {
    if (!j.listo) continue; const antes = j.ven, n = j.ven = mirada(j);
    for (const [id, a] of n) if (antes.get(id) !== a) { const o = jugadores.get(id); manda(j, { t: 'quien', ...quien(o), am: a, q: o === entra ? 0 : 1 }); } for (const id of antes.keys()) if (!n.has(id) && jugadores.has(id)) { if (j.casa) j.casa.delete(id); manda(j, { t: 'adios', id, q: 1 }); }
  }
}
// La lista de amigos de cada uno: solo se manda si cambió
function contarAmistades() {
  for (const j of jugadores.values()) if (j.listo) {
    const v = Amistades.ver(j.ami), m = { t: 'amistad', sin: j.ami ? 0 : 1, ...v, amigos: v.amigos.map(a => { const o = [...jugadores.values()].find(q => q.listo && q.ami && Amistades.numero(q.ami) === a.p); return { ...a, id: o ? o.id : 0 }; }), gente: [...jugadores.values()].filter(o => o !== j && o.listo && Amistades.suelto(j.ami, o.ami)).map(o => ({ id: o.id, n: o.nombre })) }, k = JSON.stringify(m);
    if (k !== j.lista) { j.lista = k; manda(j, m); }
  }
}

servidor.on('upgrade', (req, s) => {
  s.on('error', () => s.destroy());
  const clave = req.headers['sec-websocket-key']; let origen = ''; try { origen = new URL(req.headers.origin).host; } catch (e) {}
  // Solo páginas servidas por este mismo servidor
  if (req.url !== '/red' || !clave || origen !== req.headers.host) return s.end('HTTP/1.1 403 Forbidden\r\n\r\n');
  if (!Guardia.pasa('/red', Guardia.ipDe(req))) return s.end('HTTP/1.1 429 Despacio\r\n\r\n');
  if (jugadores.size >= MAXIMO) return s.end('HTTP/1.1 503 Lleno\r\n\r\n');
  s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + crypto.createHash('sha1').update(clave + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n');
  s.setNoDelay(true);
  const j = { id: sigue++, s, nombre: 'Jugador', info: {}, e: null, visto: Date.now(), cuenta: 0, invito: {}, ven: new Map(), ami: null };
  jugadores.set(j.id, j); let b = Buffer.alloc(0);
  const fuera = () => { if (!jugadores.delete(j.id)) return; alQueVe(j, { t: 'adios', id: j.id }); for (const o of jugadores.values()) o.ven.delete(j.id); dejar(j); contarAmistades(); s.destroy(); };
  s.on('close', fuera); s.on('end', fuera);
  s.on('data', d => {
    b = Buffer.concat([b, d]); j.visto = Date.now();
    while (b.length >= 2) {
      const op = b[0] & 15; let n = b[1] & 127, p = 2;
      if (!(b[0] & 0x80) || !(b[1] & 0x80) || n === 127) return fuera();
      if (n === 126) { if (b.length < 4) return; n = b.readUInt16BE(2); p = 4; }
      if (n > 4096) return fuera(); if (b.length < p + 4 + n) return;
      const m = b.subarray(p, p + 4), datos = Buffer.from(b.subarray(p + 4, p + 4 + n)); for (let i = 0; i < n; i++) datos[i] ^= m[i & 3]; b = b.subarray(p + 4 + n);
      if (op === 8) return fuera(); if (op === 9) s.write(trama(10, datos));
      if (op === 1 && ++j.cuenta < 80) { let q; try { q = JSON.parse(datos.toString()); } catch (e) { continue; } if (q && typeof q === 'object') try { atender(j, q); } catch (e) { Guardia.falla('mensaje ' + texto(q.t, 10), e); } }
    }
  });
});

// ---------- Mensajes ----------
const texto = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>&"']/g, '').trim().slice(0, n);
const plano = (o, n = 12) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).slice(0, n).map(([k, v]) => [texto(k, 12), typeof v === 'number' ? v : v === null || v === undefined ? null : texto(v, 16)]));
const numeros = (l, n) => Array.isArray(l) && l.length <= n && l.every(v => typeof v === 'number' && Math.abs(v) < 1e5);
const quien = j => ({ id: j.id, nombre: j.nombre, info: j.info });
const salaDe = j => [...salas.values()].find(q => q.jug.includes(j.id));
// A una sala entra quien fue invitado, quien ya estuvo en ella o quien es amigo de alguien que está adentro. Los demás ni la ven
const cabe = (j, q) => q.jug.includes(j.id) || q.inv.has(j.id) || q.jug.some(i => j.ven.get(i) === 1);
const avisarSalas = () => { repasar(); const l = [...salas.values()].filter(q => q.jug.length); for (const j of jugadores.values()) if (j.listo) manda(j, { t: 'salas', l: l.filter(q => cabe(j, q)).map(({ id, pista, ciudad, anfitrion, jug, corre, modo, op }) => ({ id, pista, ciudad, anfitrion, de: (jugadores.get(anfitrion) || {}).nombre, jug, corre, modo, ...(pista === Trivia.ID ? { op: op.slice(0, 4) } : {}) })) }); };
const ala = (q, m, menos) => q.jug.forEach(i => { const j = jugadores.get(i); if (j && j !== menos) manda(j, m); });
function dejar(j, cual) {
  const q = salaDe(j); if (!q || (cual && q.id !== cual)) return;
  q.jug = q.jug.filter(i => i !== j.id); if (q.juego) q.juego.olim ? arbitro(q.juego).quitar(q.juego, j.id) : q.juego.mesa ? Mesa.quitar(q.juego, j.id, Date.now()) : Reglas.quitar(q.juego, j.id);
  if (!q.jug.length) { if (q.juego) alMira(q, { t: 'juego', e: 'fin', sala: q.id, j: q.juego.id, ve: 1 }); salas.delete(q.id); } else if (q.anfitrion === j.id) { q.anfitrion = q.jug[0]; ala(q, { t: 'anfitrion', sala: q.id, id: q.anfitrion }); }
  avisarSalas();
}
function arrancar(q) {
  q.corre = true; ala(q, { t: 'arranca', modo: q.modo, dif: q.gp ? q.gp.dif : 0, sala: q.id, pista: q.pista, ciudad: q.ciudad, anfitrion: q.anfitrion, semilla: crypto.randomInt(1e9), jug: q.jug.map(i => ({ id: i, nombre: jugadores.get(i).nombre })) }); avisarSalas();
}
// Gran Premio: el servidor lleva el reloj de las etapas (js/fases.js) para que todos vean lo mismo
const SEGUNDOS = +process.env.SEGUNDOS || Fases.SEGUNDOS, estadoGP = q => ({ t: 'gp', sala: q.id, opciones: q.op, ...Fases.ver(q.gp, Date.now()) });
function avanzarGP(q) { const r = Fases.paso(q.gp, q.jug, Date.now()); if (r === 'cambio') ala(q, estadoGP(q)); else if (r === 'arranca') { q.pista = q.gp.pista; arrancar(q); } }
Guardia.cada(250, 'votaciones', () => { for (const q of salas.values()) if (q.gp && !q.corre) avanzarGP(q); });
// Juegos en familia: van en una sala, como las carreras. Las reglas están en js/reglas.js
const DURA = +process.env.JUEGO || 0;
const arbitro = g => g.combate ? Combate : g.trivia ? Trivia : g.torneo ? Torneo : Desafios; // los dos se juegan en su propio estadio
function empezarJuego(q) { const a = jugadores.get(q.anfitrion); let c = a && a.info.ciudad; if ((c === 'f_mega' && (q.pista === 'j_esquinas' || /^e_/.test(q.pista))) || /^m_/.test(c)) c = 'dilania'; // allá no hay esquinas; desde los otros mapas se juega en Dylandia
  if (q.jug.length < (Reglas.ficha(q.pista).min || 2)) return;
  if (q.jug.length > 1 && Reglas.ficha(q.pista).olim) { q.juego = arbitro(Reglas.ficha(q.pista)).crear(q.pista, q.jug, Date.now(), Math.random, DURA, ...(Reglas.ficha(q.pista).trivia ? [q.op] : [])); q.corre = true; avisarSalas(); return contarJuego(q); } // los desafíos se juegan en su propio estadio
  if (q.jug.length > 1 && Reglas.ficha(q.pista).mesa) { q.juego = Mesa.crear(q.pista, q.jug, Date.now(), Math.random, DURA, q.anfitrion); q.corre = true; avisarSalas(); return contarJuego(q); } // los de mesa se juegan en pantalla, desde cualquier mapa
  const reto = Reglas.ficha(q.pista).reto; if (q.jug.length < 2 || !c || (!reto && /^[cfx]_/.test(c) && c !== 'f_mega')) return; q.juego = Reglas.crear(q.pista, q.jug, c, Date.now(), Math.random, DURA, q.antes); if (!q.juego) return; q.antes = q.juego.primero; q.corre = true; avisarSalas(); contarJuego(q); }
const alMira = (q, m) => (q.mira || []).forEach(i => { const j = jugadores.get(i); if (j) manda(j, m); }); // los que miran un torneo
const contarJuego = q => { if (q.juego.olim) { const m = { t: 'juego', e: 'va', sala: q.id, ...arbitro(q.juego).ver(q.juego, 0, Date.now()) }; ala(q, m); if (q.mira && q.mira.length) alMira(q, { ...m, ve: 1 }); return; } if (!q.juego.mesa) return ala(q, { t: 'juego', e: 'va', sala: q.id, ...Reglas.ver(q.juego, Date.now()) }); for (const i of q.jug) { const j = jugadores.get(i); if (j) manda(j, { t: 'juego', e: 'va', sala: q.id, ...Mesa.ver(q.juego, i, Date.now()) }); } }; // en los de mesa cada uno recibe solo sus cartas
function pasoJuego(q) {
  const g = q.juego, t = Date.now(), l = q.jug.map(i => jugadores.get(i)).filter(j => j && (g.f || (j.e && j.info.ciudad === g.ciudad))).map(j => g.f ? { id: j.id } : { id: j.id, x: j.e[0], y: j.e[1], z: j.e[2], pas: j.info.pas }), r = g.olim ? arbitro(g).paso(g, t) : q.jug.length < 2 ? 'fin' : g.mesa ? Mesa.paso(g, t) : Reglas.paso(g, l, t);
  if (r !== 'fin') { const s = Math.ceil(((g.f ? g.hasta : g.fin) - t) / 1000); if (r || s !== g.s) { g.s = s; contarJuego(q); } return; }
  ala(q, { t: 'juego', e: 'fin', sala: q.id, j: g.id, gano: g.olim ? true : g.mesa ? Mesa.gano(g) : Reglas.gano(g), p: q.jug.map(i => [i, jugadores.get(i).nombre, Math.floor(g.p[i] || 0)]).sort((a, b) => b[2] - a[2]) });
  alMira(q, { t: 'juego', e: 'fin', sala: q.id, j: g.id, ve: 1 }); q.mira = [];
  q.juego = null; q.corre = false; q.jug = []; q.vacia = t; avisarSalas(); // la sala espera un rato: vuelve a jugar solo quien toque «Otra vez»
}
Guardia.cada(200, 'juegos', () => { for (const q of [...salas.values()]) if (q.juego) { if (!q.juego.combate) pasoJuego(q); } else if (!q.jug.length && Date.now() - (q.vacia || 0) > 90000) salas.delete(q.id); });
Guardia.cada(50, 'combate', () => { for (const q of [...salas.values()]) if (q.juego && q.juego.combate) pasoJuego(q); }); // el combate necesita ir más rápido
function atender(j, m) {
  const q = salaDe(j);
  switch (m.t) {
    // Quién es de verdad (cuenta o teléfono): con eso se buscan sus amigos. Llega antes que «yo», y otra vez si entra a su cuenta
    case 'soy': { const t = Date.now(); if (t - (j.soy || 0) < 300 && j.ami) break; j.soy = t; const k = Amistades.quien(m); if (k === j.ami) break; j.ami = k; if (j.listo) { Amistades.llega(k, j.nombre); avisarSalas(); contarAmistades(); } break; }
    case 'amistad': {
      const t = Date.now(); if (!j.listo || !j.ami || t - (j.amistad || 0) < 250) break; j.amistad = t; const p = Math.floor(+m.p) || 0, o = m.q === 'pide' ? jugadores.get(m.a) : null, r = m.q === 'pide' ? !!o && o !== j && o.listo && Amistades.pedir(j.ami, o.ami) : ['aceptar', 'rechazar', 'cancelar', 'quitar'].includes(m.q) && Amistades[m.q](j.ami, p);
      if (typeof r === 'string') manda(j, { t: 'amistad', no: r }); else if (r) { avisarSalas(); contarAmistades(); } break;
    }
    case 'yo': { // nombre, ropa, carro y mascota
      const i = m.info && typeof m.info === 'object' ? m.info : {};
      const nuevo = !j.listo, era = j.nombre; j.listo = true; j.nombre = texto(m.nombre, 12) || 'Jugador ' + j.id; j.info = { ciudad: texto(i.ciudad, 12) || 'dilania', niv: Math.max(0, Math.min(100, Math.floor(+i.niv) || 0)), aur: Math.max(0, Math.min(9, Math.floor(+i.aur) || 0)), obras: Math.max(0, Math.min(2 ** 30, Math.floor(+i.obras) || 0)), due: jugadores.has(+i.due) ? +i.due : 0, look: plano(i.look, 16), asp: plano(i.asp), cum: i.cum ? 1 : 0, sen: Math.max(0, Math.min(9, Math.floor(+i.sen) || 0)), dn: Math.max(0, Math.min(4, Math.floor(+i.dn) || 0)), mr: plano(i.mr), ra: Math.max(0, Math.min(9, Math.floor(+i.ra) || 0)), est: (Array.isArray(i.est) ? i.est : []).slice(0, 3).map(e => plano(e, 16)), pas: jugadores.has(+i.pas) && +i.pas !== j.id ? +i.pas : 0, carro: i.carro ? texto(i.carro, 12) : null, mascota: i.mascota ? texto(i.mascota, 12) : null };
      if (nuevo || era !== j.nombre) Amistades.llega(j.ami, j.nombre);
      if (nuevo) { j.ven = mirada(j); manda(j, { t: 'hola', id: j.id, ver: version(), l: [...j.ven].map(([id, am]) => ({ ...quien(jugadores.get(id)), am })) }); repasar(j); avisarSalas(); } else for (const o of jugadores.values()) if (o.ven.has(j.id)) manda(o, { t: 'quien', ...quien(j), am: o.ven.get(j.id) });
      if (nuevo || era !== j.nombre) contarAmistades(); break;
    }
    case 'e': if (numeros(m.e, 9)) j.e = m.e; break;
    case 'g': { const t = Date.now(); if (!j.listo || t - (j.gesto || 0) < 600) break; j.gesto = t; alQueVe(j, { t: 'g', id: j.id, g: texto(m.g, 12) }); break; } // gesto o carita
    // Prestar un carro: el servidor solo lleva el recado de un jugador a otro
    case 'toma': case 'da': { const o = jugadores.get(m.a), t = Date.now(); if (!j.listo || !amigo(j, o) || typeof m.k !== 'number') break; if (m.t === 'toma') { if (t - (j.toma || 0) < 400) break; j.toma = t; } const e = m.e && typeof m.e === 'object' ? Object.fromEntries(Object.entries(m.e).slice(0, 16).map(([k, v]) => [texto(k, 12), typeof v === 'number' ? v : v == null ? null : texto(v, 16)])) : null; manda(o, { t: m.t, id: j.id, k: m.k, si: m.si ? 1 : 0, e }); break; }
    case 'devuelve': if (j.listo) alQueVe(j, { t: 'devuelve', id: j.id, k: texto(m.k, 12) }); break;
    case 'crear': { dejar(j); const id = sigue++; salas.set(id, { id, pista: texto(m.pista, 16), ciudad: j.info.ciudad || 'dilania', anfitrion: j.id, jug: [j.id], inv: new Set([j.id]), corre: false, orden: [], dif: Fases.dificultad(m.dif), op: (Array.isArray(m.op) ? m.op : []).slice(0, 24).map(o => texto(o, 12)).filter(Boolean), modo: m.modo === 'versus' ? 'versus' : 'equipo' }); avisarSalas(); break; }
    case 'invitar': {
      if (!q || q.corre) break; const a = +m.a || 0; if (Date.now() - (j.invito[a] || 0) < 1500) break; j.invito[a] = Date.now();
      for (const o of jugadores.values()) if (amigo(j, o) && !q.jug.includes(o.id) && (!a || o.id === a)) { q.inv.add(o.id); manda(o, { t: 'invita', sala: q.id, de: j.nombre, pista: q.pista, ciudad: q.ciudad }); } avisarSalas(); break;
    }
    case 'unir': { const s = salas.get(m.sala); if (!s || s.corre || !cabe(j, s) || s.jug.length >= ((Reglas.ficha(s.pista) || {}).max || 8) || s.jug.includes(j.id)) { manda(j, { t: 'cerrada' }); break; } dejar(j); if (!s.jug.length) s.anfitrion = j.id; s.jug.push(j.id); s.inv.add(j.id); avisarSalas(); if (s.gp) manda(j, estadoGP(s)); break; }
    // Mirar un torneo sin jugar: solo quien lo pide. No cuenta como jugador ni cambia nada de la partida
    case 'mirar': { for (const s of salas.values()) if (s.mira) s.mira = s.mira.filter(i => i !== j.id); const s = salas.get(m.sala); if (!j.listo || !s || !s.juego || !s.juego.torneo || s.jug.includes(j.id) || !cabe(j, s) || (s.mira || []).length >= 12) break; (s.mira = s.mira || []).push(j.id); repasar(); contarJuego(s); break; }
    case 'resp': if (q && q.juego && Reglas.votar(q.juego, j.id, m.r, m.v, m.l)) contarJuego(q); break;
    case 'mesa': if (q && q.juego && q.juego.olim) { if (arbitro(q.juego).tocar(q.juego, j.id, m.k, m.v)) contarJuego(q); break; } if (q && q.juego && q.juego.mesa && Mesa.tocar(q.juego, j.id, m.k, m.v, Date.now())) contarJuego(q); break;
    // Rescate: quien está en la cárcel le pide a un amigo que pague. Al amigo solo se le cobra si el rescate sigue pendiente
    case 'auxilio': { const o = jugadores.get(m.a), t = Date.now(), n = Math.floor(+m.n) || 0; if (!j.listo || !amigo(j, o) || n < 1 || n > 5000 || t - (j.pidio || 0) < 1500) break; j.pidio = t; if (!j.pide || j.pide.n !== n) j.pide = { n, a: new Set() }; j.pide.a.add(o.id); manda(o, { t: 'auxilio', id: j.id, n }); break; }
    case 'rescate': { const o = jugadores.get(m.a), p = o && o.pide; if (!p || !p.a.has(j.id)) { if (m.si) manda(j, { t: 'pagado', id: +m.a || 0, n: 0 }); break; } p.a.delete(j.id); if (m.si) { o.pide = null; manda(j, { t: 'pagado', id: o.id, n: p.n }); } manda(o, { t: 'rescate', id: j.id, si: m.si ? 1 : 0 }); break; }
    // Casas: solo entra quien el dueño invitó. j.casa: invitado → 1 (invitado) o 2 (aceptó)
    case 'casa': {
      const o = jugadores.get(m.a), t = Date.now(); if (!j.listo || !o || o === j || !o.listo) break; j.casa = j.casa || new Map(); o.casa = o.casa || new Map(); const va = d => manda(o, { t: 'casa', q: m.q, id: j.id, ...d });
      if (m.q === 'invita') { if (!amigo(j, o) || t - (j.invitoCasa || 0) < 300 || !m.c) break; j.invitoCasa = t; j.casa.set(o.id, 1); va({ c: texto(m.c, 12) }); }
      else if (m.q === 'voy') { if (o.casa.get(j.id) === 1) { o.casa.set(j.id, 2); va(); } }
      else if (m.q === 'no' || m.q === 'sale') { if (o.casa.delete(j.id)) va(); }
      else if (m.q === 'cierra') { if (j.casa.delete(o.id)) va(); }
      else if (m.q === 'muebles' && j.casa.get(o.id) === 2) va({ m: Array.isArray(m.m) ? m.m.slice(0, 45).filter(Array.isArray).map(q => [texto(q[0], 14), +q[1] || 0, +q[2] || 0, +q[3] || 0]) : 0, k: m.k && typeof m.k === 'object' ? { muro: +m.k.muro || 0, piso: +m.k.piso || 0, tela: +m.k.tela || 0 } : 0 });
      else if (m.q === 'datos' && j.casa.get(o.id) === 2 && m.d && typeof m.d === 'object') va({ d: { c: texto(m.d.c, 12), n: Math.max(0, Math.min(4, Math.floor(+m.d.n) || 0)), l: (Array.isArray(m.d.l) ? m.d.l : []).slice(0, 20).map(e => plano(e, 8)) } });
      break;
    }
    // Lo que se hace entre todos en un mapa (aldea.js). Solo les llega a los que están en ese mismo mapa
    case 'mapa': {
      const t = Date.now(), c = j.info.ciudad, n = v => Math.max(0, Math.min(99, Math.floor(+v) || 0)); if (!j.listo || c !== 'm_navidad' || !['muneco', 'campana', 'regalo', 'foto'].includes(m.q) || t - (j.mapa || 0) < 60) break; j.mapa = t; const d = { t: 'mapa', id: j.id, q: m.q, i: n(m.i), n: n(m.n), c: n(m.c) };
      if (m.q === 'regalo') { const o = jugadores.get(m.a); if (!amigo(j, o) || o.info.ciudad !== c || t - (j.regalo || 0) < 1500) break; j.regalo = t; manda(o, d); } else for (const o of jugadores.values()) if (o.ven.has(j.id) && o.info.ciudad === c) manda(o, d); break;
    }
    // Lo que se coge, se lanza o se patea en los parques (parque.js). Solo a los que están en ese mapa
    case 'cosa': {
      const t = Date.now(), c = j.info.ciudad; if (!j.listo || !['coge', 'lanza', 'mueve'].includes(m.q) || !numeros(m.v, 6) || m.v.length < 3 || !(m.i >= 0 && m.i < 60)) break; if (m.q === 'mueve') { if (t - (j.cosa || 0) < 40) break; j.cosa = t; }
      const d = { t: 'cosa', id: j.id, q: m.q, c: texto(m.c, 10), i: Math.floor(m.i), v: m.v }; for (const o of jugadores.values()) if (o.ven.has(j.id) && o.info.ciudad === c) manda(o, d); break;
    }
    case 'libre': j.pide = null; break;
    case 'modo': if (q && !q.corre && q.anfitrion === j.id) { q.modo = m.modo === 'versus' ? 'versus' : 'equipo'; avisarSalas(); } break;
    case 'salgo': dejar(j, m.sala); break;
    case 'empezar': if (!q || q.corre || q.gp || q.anfitrion !== j.id) break; if (Reglas.ficha(q.pista)) { empezarJuego(q); break; } if (['gp', 'gpf', 'gpp'].includes(q.pista)) { if (q.op.length) { q.gp = Fases.crear(q.op, Date.now(), SEGUNDOS, q.dif); ala(q, estadoGP(q)); } } else arrancar(q); break;
    case 'dif': if (q && q.gp && !q.corre && q.anfitrion === j.id && q.gp.i === 0) { q.dif = q.gp.dif = Fases.dificultad(m.d); ala(q, estadoGP(q)); } break; // la escoge quien armó la carrera
    case 'voto': if (q && q.gp && !q.corre && Fases.votar(q.gp, j.id, texto(m.p, 12))) ala(q, estadoGP(q)); break;
    case 'listo': if (q && q.gp && !q.corre && Fases.listo(q.gp, j.id)) { ala(q, estadoGP(q)); avanzarGP(q); } break;
    case 'bots': if (q && q.corre && q.anfitrion === j.id && Array.isArray(m.l) && m.l.length < 8 && m.l.every(v => numeros(v, 7))) ala(q, { t: 'bots', sala: q.id, l: m.l }, j); break;
    case 'meta': case 'metabot': {
      if (!q || !q.corre || (m.t === 'metabot' && q.anfitrion !== j.id)) break;
      const f = m.t === 'meta' ? { id: j.id, nombre: j.nombre } : { id: 0, nombre: texto(m.nombre, 12) };
      if (q.orden.length < 16 && !q.orden.some(o => o.id === f.id && o.nombre === f.nombre)) { q.orden.push(f); ala(q, { t: 'orden', sala: q.id, l: q.orden }); } break;
    }
  }
}
Guardia.cada(66, 'posiciones', () => { for (const j of jugadores.values()) { const l = []; for (const id of j.ven.keys()) { const o = jugadores.get(id); if (o && o.e) l.push([id, ...o.e]); } if (l.length) manda(j, { t: 'e', l }); } });
Guardia.cada(1000, 'mensajes', () => { for (const j of jugadores.values()) j.cuenta = 0; });
Guardia.cada(8000, 'latidos', () => { for (const j of jugadores.values()) { if (Date.now() - j.visto > 30000) j.s.destroy(); else j.s.write(trama(9, Buffer.alloc(0))); } });

// La versión publicada: cambia cuando cambia algún archivo del juego. Si un teléfono se vuelve a conectar y es otra, le avisa que recargue
let verEs = '', verT = 0;
function version() { if (Date.now() - verT < 5000) return verEs; verT = Date.now(); let m = 0; try { for (const d of ['js', 'css']) for (const f of fs.readdirSync(path.join(RAIZ, d))) m = Math.max(m, fs.statSync(path.join(RAIZ, d, f)).mtimeMs); m = Math.max(m, fs.statSync(path.join(RAIZ, 'index.html')).mtimeMs); } catch (e) { /* mientras se copian los archivos */ } return verEs = Math.round(m).toString(36); }

servidor.headersTimeout = 15000; servidor.requestTimeout = 60000; Guardia.empezar();
servidor.listen(PUERTO, '0.0.0.0', () => {
  for (const l of Object.values(os.networkInterfaces())) for (const i of l) if (i.family === 'IPv4' && !i.internal) console.log(`http://${i.address}:${PUERTO}`);
});

},
'amistades.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
// 🤝 Amistades de Dylandia: quién es amigo de quién y las solicitudes que esperan respuesta.
// Sin amistad no se ve a nadie en el mapa: servidor.js solo le manda a cada uno lo de sus amigos (y lo de quien está en su misma sala de juego).
// Todo va en amistades.json. NUNCA lo borres ni lo reemplaces: se perderían las amistades de la familia.
// Cada persona tiene una clave que no sale del servidor: «c:nombre» si entró a su cuenta o «t:huella» si juega sin cuenta (la huella del secreto de su teléfono).
// Hacia los teléfonos solo sale un número (p) y el nombre.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), Guardia = require('guardia.js'), Cuentas = require('cuentas.js');
const ARCHIVO = path.join(__dirname, 'amistades.json'), MAX_AMIGOS = 60, MAX_PIDE = 20, DESCANSO = 10 * 60000;
const TODOS = process.env.AMIGOS === 'todos'; // solo para las pruebas: todos son amigos de todos
const gente = new Map(), amigos = new Map(), pide = new Map(), descansa = new Map(); let sigue = 1; // clave → { p, n } · clave → Set · quien pide → Set · «de a» → hasta cuándo
const de = (m, k) => { let s = m.get(k); if (!s) m.set(k, s = new Set()); return s; }, hay = (m, k, v) => m.has(k) && m.get(k).has(v);
const claveBuena = k => typeof k === 'string' && /^(c:.{1,24}|t:[0-9a-f]{40})$/.test(k);

function cargar(f) {
  const d = JSON.parse(fs.readFileSync(f, 'utf8')); if (!d || typeof d !== 'object' || !d.gente || !Array.isArray(d.amigos) || !Array.isArray(d.pide)) throw new Error('no es una lista de amistades');
  for (const [k, n] of Object.entries(d.gente)) if (claveBuena(k)) gente.set(k, { p: sigue++, n: String(n).slice(0, 12) });
  for (const [a, b] of d.amigos) if (gente.has(a) && gente.has(b) && a !== b) { de(amigos, a).add(b); de(amigos, b).add(a); } for (const [a, b] of d.pide) if (gente.has(a) && gente.has(b) && a !== b) de(pide, a).add(b);
}
const vaciar = () => { gente.clear(); amigos.clear(); pide.clear(); };
try { cargar(ARCHIVO); } catch (e) {
  if (e.code !== 'ENOENT') { // dañado: se aparta sin borrarlo y se usa el respaldo más nuevo
    console.log('amistades.json está dañado: se guarda aparte y se usa el respaldo'); vaciar(); try { fs.renameSync(ARCHIVO, path.join(__dirname, `amistades.malo.${Date.now()}.json`)); } catch (x) { /* se intenta con el respaldo */ }
    for (const d of Guardia.dias()) try { cargar(path.join(Guardia.RESPALDOS, d, 'amistades.json')); break; } catch (x) { vaciar(); }
  }
}
function escribir() {
  const l = [], q = [], g = {}; for (const [a, s] of amigos) for (const b of s) if (a < b) l.push([a, b]); for (const [a, s] of pide) for (const b of s) q.push([a, b]);
  for (const [a, b] of [...l, ...q]) for (const k of [a, b]) g[k] = (gente.get(k) || { n: 'Amigo' }).n; // solo se guarda a quien tiene algo
  try { fs.writeFileSync(ARCHIVO + '.nuevo', JSON.stringify({ gente: g, amigos: l, pide: q })); fs.renameSync(ARCHIVO + '.nuevo', ARCHIVO); } catch (e) { console.log('No se pudo guardar amistades.json: ' + e.message); }
}

// Quién es: con la ficha de su cuenta o con el secreto de su teléfono. «pasa»: acaba de crear su cuenta y se lleva los amigos que tenía sin ella
function quien(m) {
  const c = Cuentas.deQuien(m), t = typeof m.tel === 'string' && m.tel.length >= 24 && m.tel.length <= 80 ? 't:' + crypto.createHash('sha256').update(m.tel).digest('hex').slice(0, 40) : null;
  if (c && t && m.pasa) pasar(t, 'c:' + c); return c ? 'c:' + c : t;
}
function pasar(t, c) {
  let algo = false; for (const b of [...(amigos.get(t) || [])]) { amigos.get(b).delete(t); if (b !== c) { de(amigos, c).add(b); de(amigos, b).add(c); } algo = true; }
  for (const b of pide.get(t) || []) { if (b !== c && !hay(amigos, c, b)) de(pide, c).add(b); algo = true; } for (const [a, s] of pide) if (s.delete(t)) { if (a !== c && !hay(amigos, c, a)) s.add(c); algo = true; }
  amigos.delete(t); pide.delete(t); if (algo) { if (!gente.has(c)) gente.set(c, { p: sigue++, n: (gente.get(t) || { n: 'Amigo' }).n }); escribir(); }
}
function llega(k, nombre) { if (!k) return; if (gente.size > 3000) for (const q of gente.keys()) if (!amigos.has(q) && !pide.has(q)) gente.delete(q); const g = gente.get(k); if (!g) gente.set(k, { p: sigue++, n: nombre }); else if (g.n !== nombre) { g.n = nombre; if ((amigos.get(k) || []).size || (pide.get(k) || []).size) escribir(); } }
const son = (a, b) => TODOS || (!!a && !!b && (a === b || hay(amigos, a, b))); // la misma cuenta en dos teléfonos también se ve
const conP = p => { for (const [k, g] of gente) if (g.p === p) return k; return null; };

// Cada una devuelve true si cambió algo, o un texto corto con lo que pasó
function pedir(a, b) {
  if (!a || !b || a === b || !gente.has(a) || !gente.has(b) || hay(amigos, a, b) || hay(pide, a, b)) return false; if (hay(pide, b, a)) return aceptar(a, gente.get(b).p); // los dos querían
  if ((descansa.get(a + ' ' + b) || 0) > Date.now()) return 'espera'; if (de(pide, a).size >= MAX_PIDE || de(amigos, a).size >= MAX_AMIGOS) return 'muchas'; de(pide, a).add(b); escribir(); return true;
}
function aceptar(a, p) { const b = conP(p); if (!b || !hay(pide, b, a)) return false; if (de(amigos, a).size >= MAX_AMIGOS || de(amigos, b).size >= MAX_AMIGOS) return 'muchas'; pide.get(b).delete(a); if (hay(pide, a, b)) pide.get(a).delete(b); de(amigos, a).add(b); de(amigos, b).add(a); escribir(); return true; }
function rechazar(a, p) { const b = conP(p); if (!b || !hay(pide, b, a)) return false; pide.get(b).delete(a); if (descansa.size > 2000) descansa.clear(); descansa.set(b + ' ' + a, Date.now() + DESCANSO); escribir(); return true; } // a quien la mandó no se le dice nada: solo deja de verla
function cancelar(a, p) { const b = conP(p); if (!b || !hay(pide, a, b)) return false; pide.get(a).delete(b); escribir(); return true; }
function quitar(a, p) { const b = conP(p); if (!b || !hay(amigos, a, b)) return false; amigos.get(a).delete(b); amigos.get(b).delete(a); escribir(); return true; }
// Lo que ve cada uno en su lista
const ficha = k => ({ p: gente.get(k).p, n: gente.get(k).n });
const ver = a => ({ amigos: [...(amigos.get(a) || [])].map(ficha), llegan: [...pide].filter(([k, s]) => k !== a && s.has(a)).map(([k]) => ficha(k)), van: [...(pide.get(a) || [])].map(ficha) });
const suelto = (a, b) => !!a && !!b && a !== b && !hay(amigos, a, b) && !hay(pide, a, b) && !hay(pide, b, a); // todavía no hay nada entre los dos
module.exports = { quien, llega, son, pedir, aceptar, rechazar, cancelar, quitar, ver, suelto, numero: k => (gente.get(k) || {}).p || 0 };

},
'cuentas.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
// Cuentas de Dylandia: guardan la partida de cada jugador en el servidor, con su nombre y su contraseña.
// Todo va en cuentas.json, junto a este archivo. NUNCA lo borres ni lo reemplaces: es el avance de la familia.
// La contraseña no se guarda: solo queda una huella (scrypt con sal) que sirve para comprobarla.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), Guardia = require('guardia.js');
const ARCHIVO = path.join(__dirname, 'cuentas.json'), COPIA = path.join(__dirname, 'cuentas.copia.json');
const MAX_CUENTAS = 60, MAX_PARTIDA = 400000, FICHAS = 8, FALLOS = 5, CASTIGO = 60000;
const cuentas = new Map(), fallos = new Map();

const texto = v => String(v ?? '').replace(/[\u0000-\u001f<>&"']/g, '').trim().slice(0, 12).trim();
const llave = v => texto(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); // «Papá» y «papa» son la misma cuenta
const resumen = v => crypto.createHash('sha256').update(String(v)).digest('hex');
const moler = (clave, sal) => new Promise((si, no) => crypto.scrypt(clave, sal, 32, (e, k) => e ? no(e) : si(k)));
const objeto = v => !!v && typeof v === 'object' && !Array.isArray(v);

function cargar(f) { const d = JSON.parse(fs.readFileSync(f, 'utf8')); if (!objeto(d)) throw new Error('no es una lista de cuentas'); for (const [k, c] of Object.entries(d)) cuentas.set(k, c); }
try { cargar(ARCHIVO); fs.copyFileSync(ARCHIVO, COPIA); } catch (e) {
  if (e.code !== 'ENOENT') { // dañado: se aparta sin borrarlo y se usa la copia
    console.log('cuentas.json está dañado: se guarda aparte y se usa la copia'); cuentas.clear();
    try { fs.renameSync(ARCHIVO, path.join(__dirname, `cuentas.malo.${Date.now()}.json`)); } catch (x) {}
  }
  try { cargar(COPIA); } catch (x) { // y si la copia tampoco sirve, el respaldo más nuevo
    cuentas.clear(); for (const d of Guardia.dias()) try { cargar(path.join(Guardia.RESPALDOS, d, 'cuentas.json')); console.log('Partidas recuperadas del respaldo del ' + d); break; } catch (z) { cuentas.clear(); }
  }
}
function escribir() { fs.writeFileSync(ARCHIVO + '.nuevo', JSON.stringify(Object.fromEntries(cuentas))); fs.renameSync(ARCHIVO + '.nuevo', ARCHIVO); }

const claveBuena = v => typeof v === 'string' && v.length >= 4 && v.length <= 30;
async function ponerClave(c, clave) { const sal = crypto.randomBytes(16).toString('hex'), h = (await moler(clave, sal)).toString('hex'); c.sal = sal; c.hash = h; }
function darFicha(c) { const f = crypto.randomBytes(24).toString('hex'); c.fichas = [...(c.fichas || []), resumen(f)].slice(-FICHAS); return f; }
const conFicha = m => { const c = cuentas.get(llave(m.nombre)); return c && typeof m.ficha === 'string' && (c.fichas || []).includes(resumen(m.ficha)) ? c : null; };
const partidaBuena = d => objeto(d) && typeof d.monedas === 'number' && Number.isFinite(d.monedas) && objeto(d.carros) && JSON.stringify(d).length <= MAX_PARTIDA;
// Tras varios fallos seguidos hay que esperar un minuto (por cuenta y por teléfono)
const castigo = k => { const f = fallos.get(k); if (!f) return 0; if (f.hasta && f.hasta <= Date.now()) { fallos.delete(k); return 0; } return f.hasta ? Math.ceil((f.hasta - Date.now()) / 1000) : 0; };
function fallar(k) { if (fallos.size > 500) fallos.clear(); const f = fallos.get(k) || { n: 0 }; if (++f.n >= FALLOS) f.hasta = Date.now() + CASTIGO; fallos.set(k, f); }

// Cada respuesta es [código, datos]
async function atender(m, ip, deCasa) {
  const k = llave(m.nombre); if (!k) return [400, { error: 'nombre' }]; const c = cuentas.get(k);
  switch (m.que) {
    case 'hay': return [200, { hay: !!c }];
    case 'crear': {
      if (c) return [409, { error: 'existe' }]; if (!claveBuena(m.clave)) return [400, { error: 'corta' }]; if (!partidaBuena(m.datos)) return [400, { error: 'partida' }]; if (cuentas.size >= MAX_CUENTAS) return [507, { error: 'llena' }]; if (!Guardia.pasa('crear', ip)) return [429, { error: 'espera', s: 60 }]; Guardia.primera(m.datos);
      const n = { nombre: texto(m.nombre), v: 1, cambio: Date.now(), datos: m.datos }; await ponerClave(n, m.clave); if (cuentas.has(k)) return [409, { error: 'existe' }];
      const ficha = darFicha(n); cuentas.set(k, n); try { escribir(); } catch (e) { cuentas.delete(k); throw e; } return [200, { nombre: n.nombre, ficha, v: 1 }];
    }
    case 'entrar': {
      if (!c) return [404, { error: 'nohay' }]; const q = ip + ' ' + k, s = castigo(q); if (s) return [429, { error: 'espera', s }]; fallar(q); // cuenta como fallo hasta saber que es buena
      const h = await moler(String(m.clave ?? '').slice(0, 60), c.sal); if (!crypto.timingSafeEqual(h, Buffer.from(c.hash, 'hex'))) return [401, { error: 'clave', s: castigo(q) }];
      fallos.delete(q); const ficha = darFicha(c); escribir(); return [200, { nombre: c.nombre, ficha, v: c.v, marca: c.marca, datos: c.datos }];
    }
    case 'mirar': { const a = conFicha(m); if (!a) return [401, { error: 'ficha' }]; return [200, { nombre: a.nombre, v: a.v, marca: a.marca, datos: a.v === m.v ? undefined : a.datos }]; }
    case 'guardar': { // marca dice qué teléfono hizo el último guardado. v es la versión que tenía ese teléfono: si otro guardó después, no se le pasa por encima
      const a = conFicha(m); if (!a) return [401, { error: 'ficha' }]; if (!partidaBuena(m.datos)) return [400, { error: 'partida' }]; if (a.v !== m.v) return [409, { error: 'otra', v: a.v, marca: a.marca, datos: a.datos }];
      if (Guardia.justa(a, m.datos)) console.log(`🪙 ${a.nombre}: subió más de lo que se puede ganar jugando. Se guardó hasta el tope`); if (m.encima) a.antes = a.datos; a.datos = m.datos; a.marca = String(m.marca || '').slice(0, 40); a.v++; a.cambio = Date.now(); escribir(); return [200, { v: a.v }];
    }
    case 'cambiar': { const a = conFicha(m); if (!a) return [401, { error: 'ficha' }]; if (!claveBuena(m.clave)) return [400, { error: 'corta' }]; await ponerClave(a, m.clave); a.fichas = [resumen(m.ficha)]; escribir(); return [200, {}]; }
    case 'salir': { const a = conFicha(m); if (a) { a.fichas = a.fichas.filter(f => f !== resumen(m.ficha)); escribir(); } return [200, {}]; }
    case 'reponer': if (!deCasa) return [403, {}]; if (!c) return [404, { error: 'nohay' }]; if (!claveBuena(m.clave)) return [400, { error: 'corta' }]; await ponerClave(c, m.clave); c.fichas = []; escribir(); return [200, {}]; // solo desde este computador, con clave.js
  }
  return [400, {}];
}
function pedido(req, res) {
  const fin = (n, d) => { if (res.headersSent) return; res.writeHead(n, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(d)); };
  if (req.method !== 'POST') return fin(405, {});
  const ip = Guardia.ipDe(req), deCasa = Guardia.esDeCasa(req);
  let origen = ''; try { origen = new URL(req.headers.origin).host; } catch (e) {} if (origen !== req.headers.host && !deCasa) return fin(403, {});
  const l = []; let n = 0; req.on('error', () => {}); req.on('data', p => { n += p.length; if (n > MAX_PARTIDA * 2) return req.destroy(); l.push(p); });
  req.on('end', async () => { let m; try { m = JSON.parse(Buffer.concat(l).toString('utf8')); } catch (e) {} if (!objeto(m)) return fin(400, {}); try { fin(...await atender(m, ip, deCasa)); } catch (e) { console.log('Cuentas: ' + e.message); fin(500, { error: 'servidor' }); } });
}
const deQuien = m => { const c = conFicha(m); return c ? llave(c.nombre) : null; }; // de qué cuenta es esa ficha
module.exports = { pedido, llave, deQuien };

},
'guardia.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
// 🛡️ Lo que cuida al servidor: límites por teléfono, respaldos de las partidas, encabezados de seguridad y tope de monedas.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const RAIZ = __dirname, DATOS = ['cuentas.json', 'puntos.json', 'tiempos.json', 'pistas.json', 'amistades.json'], RESPALDOS = path.join(RAIZ, 'respaldos'), DIAS = 14;

// ---------- Quién pregunta ----------
// Detrás de un intermediario (nginx, un túnel…) se enciende con INTERMEDIARIO=1: entonces la dirección de verdad viene en un encabezado. Sin eso no se le cree a ese encabezado
const detras = !!process.env.INTERMEDIARIO, ipDe = req => { const x = detras && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim(); return x || req.socket.remoteAddress || ''; };
// Secreto de este computador: con él clave.js demuestra que se usa aquí y no desde internet
const ARCHIVO_S = path.join(RAIZ, 'secreto.json'); let secreto = '';
function crearSecreto() { secreto = crypto.randomBytes(24).toString('hex'); try { fs.writeFileSync(ARCHIVO_S, JSON.stringify(secreto), { mode: 0o600 }); } catch (e) { console.log('No se pudo escribir secreto.json: ' + e.message); } }
const esDeCasa = req => { const v = req.headers['x-dylandia']; if (!secreto || typeof v !== 'string' || v.length !== secreto.length || req.headers.origin) return false; return crypto.timingSafeEqual(Buffer.from(v), Buffer.from(secreto)); };

// ---------- Límites ----------
// Cuántas veces por minuto puede preguntar cada dirección. Toda la casa puede salir por la misma dirección, así que son amplios
const LIMITES = { '/cuenta': 300, '/tiempos': 120, '/puntos': 120, '/pistas': 120, '/fallas': 60, crear: 10, '/red': 60 }, cuentas = new Map();
setInterval(() => cuentas.clear(), 60000).unref();
function pasa(que, ip) { const k = que + ' ' + ip, n = (cuentas.get(k) || 0) + 1; if (cuentas.size > 20000) cuentas.clear(); cuentas.set(k, n); return n <= (LIMITES[que] || 600); }

// ---------- Encabezados ----------
const ENCABEZADOS = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'SAMEORIGIN', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()', 'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' ws: wss:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'" };
const vestir = res => { for (const [k, v] of Object.entries(ENCABEZADOS)) res.setHeader(k, v); };

// ---------- Monedas ----------
// Cada cuenta puede sumar lo que se gana jugando mucho, y de ahí no pasa: así nadie se regala un millón. [cupo, cuánto se llena por minuto, tope del cupo, máximo]
// Jugando se ganan unas 40 monedas (js/economia.js) por minuto. El cupo es cuatro veces eso y se llena también sin conexión: a quien juega de verdad nunca le quita nada
const CUPOS = { monedas: [6000, 200, 15000, 9999999], diamantes: [200, 10, 800, 999999] };
function justa(c, datos, ahora = Date.now()) {
  c.cupo = c.cupo && typeof c.cupo === 'object' ? c.cupo : {}; let quito = false; const min = Math.max(0, (ahora - (c.cambio || ahora)) / 60000);
  for (const [k, [inicio, porMin, tope, max]] of Object.entries(CUPOS)) {
    const v = datos[k]; if (v === undefined) continue; const antes = Number(c.datos && c.datos[k]) || 0, cupo = Math.min(tope, (c.cupo[k] ?? inicio) + min * porMin), n = Math.min(max, Math.max(0, Number.isFinite(v) ? v : antes)), sube = Math.max(0, n - antes), deja = Math.min(sube, cupo);
    c.cupo[k] = cupo - deja; datos[k] = sube > deja ? Math.floor(antes + deja) : n; if (datos[k] !== v) quito = true;
  } return quito;
}
const primera = d => { for (const [k, m] of [['monedas', 300000], ['diamantes', 30000]]) if (d[k] !== undefined) d[k] = Math.min(m, Math.max(0, Number.isFinite(d[k]) ? d[k] : 0)); };

// ---------- Respaldos ----------
// Una carpeta por día en respaldos/, solo con archivos que se pueden leer. Se guardan los últimos 14 días
const dia = () => new Date().toLocaleDateString('sv');
function respaldar() {
  try {
    const d = path.join(RESPALDOS, dia()); let n = 0;
    for (const f of DATOS) { const de = path.join(RAIZ, f); if (!fs.existsSync(de)) continue; const t = fs.readFileSync(de); try { JSON.parse(t); } catch (e) { console.log(`⚠️ ${f} no se puede leer: no se respalda`); continue; } fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, f + '.nuevo'), t); fs.renameSync(path.join(d, f + '.nuevo'), path.join(d, f)); n++; }
    for (const v of dias().slice(DIAS)) fs.rmSync(path.join(RESPALDOS, v), { recursive: true, force: true }); return n;
  } catch (e) { console.log('No se pudo respaldar: ' + e.message); return 0; }
}
const dias = () => { try { return fs.readdirSync(RESPALDOS).filter(n => /^\d{4}-\d\d-\d\d$/.test(n)).sort().reverse(); } catch (e) { return []; } };

// ---------- Que nada lo tumbe ----------
// Si algo falla se anota y el juego sigue: un mensaje raro de un teléfono no puede sacar a los demás
const visto = new Map();
function falla(donde, e) { const k = donde + ': ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' '), n = (visto.get(k) || 0) + 1; if (visto.size > 300) visto.clear(); visto.set(k, n); if (n <= 3) console.log(new Date().toISOString(), '⚠️', k); }
const cada = (ms, nombre, f) => setInterval(() => { try { f(); } catch (e) { falla(nombre, e); } }, ms);
function empezar() { crearSecreto(); respaldar(); cada(3600000 * 3, 'respaldo', respaldar).unref(); process.on('uncaughtException', e => { if (e && e.code === 'EADDRINUSE') { console.log('❌ Ese puerto ya está ocupado: el juego ya está encendido.'); process.exit(2); } falla('sin atrapar', e); }); process.on('unhandledRejection', e => falla('promesa', e)); }
module.exports = { empezar, crearSecreto, ipDe, esDeCasa, pasa, vestir, justa, primera, respaldar, dias, RESPALDOS, falla, cada, ARCHIVO_S };

},
'pistas.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
// Las pistas que dibuja la familia. Se guardan en pistas.json, junto a este archivo: NUNCA lo borres ni lo reemplaces.
// { id: { d: la pista (js/trazo.js), de: quién la dibujó, k: huella del secreto de su teléfono, f: cuándo cambió, rec: [nombre, segundos] } }
// Solo el teléfono que la compartió puede cambiarla o quitarla. No lleva texto libre: el nombre sale de las listas de js/trazo.js.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), Trazo = require('js/trazo.js');
const ARCHIVO = path.join(__dirname, 'pistas.json'), MAX = 80, POR_TELEFONO = 12, todas = new Map(), objeto = v => !!v && typeof v === 'object' && !Array.isArray(v);
try { const d = JSON.parse(fs.readFileSync(ARCHIVO, 'utf8')); if (!objeto(d)) throw new Error('no es una lista'); for (const [k, v] of Object.entries(d)) { const l = objeto(v) && Trazo.revisar(v.d); if (l && l.id === k) todas.set(k, { ...v, d: l }); } } catch (e) { if (e.code !== 'ENOENT') { console.log('pistas.json está dañado: se guarda aparte'); try { fs.renameSync(ARCHIVO, path.join(__dirname, `pistas.malo.${Date.now()}.json`)); } catch (x) { /* ya no está */ } } }
const limpio = v => String(v ?? '').replace(/[\u0000-\u001f<>&"']/g, '').trim().slice(0, 12).trim(), huella = k => crypto.createHash('sha256').update(String(k)).digest('hex');
function guardar() { fs.writeFileSync(ARCHIVO + '.nuevo', JSON.stringify(Object.fromEntries(todas))); fs.renameSync(ARCHIVO + '.nuevo', ARCHIVO); }
const lista = () => [...todas.values()].sort((a, b) => b.f - a.f).map(q => ({ d: q.d, de: q.de, f: q.f, rec: q.rec || null }));
// Devuelve [código, motivo]
function atender(m, avisar) {
  if (!objeto(m)) return [400];
  if (m.op === 'tiempo') { // el mejor tiempo de cada pista
    const q = todas.get(m.id), n = limpio(m.nombre); if (!q || !n || typeof m.seg !== 'number' || !(m.seg > Trazo.trazar(Trazo.puntos(q.d)).length * 2 * q.d.v / 75 && m.seg < 3600)) return [400];
    if (!q.rec || m.seg < q.rec[1]) { q.rec = [n, Math.round(m.seg * 100) / 100]; guardar(); } return [200];
  }
  if (typeof m.k !== 'string' || m.k.length < 12 || m.k.length > 40) return [400]; const k = huella(m.k);
  if (m.op === 'quita') { const q = todas.get(m.id); if (!q) return [200]; if (q.k !== k) return [403]; todas.delete(m.id); guardar(); return [200]; }
  if (m.op !== 'pon') return [400]; const d = Trazo.revisar(m.d), de = limpio(m.nombre); if (!d || !de) return [400];
  const ya = todas.get(d.id); if (ya && ya.k !== k) return [403];
  if (!ya && (todas.size >= MAX || [...todas.values()].filter(q => q.k === k).length >= POR_TELEFONO)) return [409, 'llena'];
  const otra = !ya || JSON.stringify([ya.d.p, ya.d.v, ya.d.r]) !== JSON.stringify([d.p, d.v, d.r]); // si cambió el recorrido, el récord empieza de nuevo
  todas.set(d.id, { d, de, k, f: Date.now(), rec: otra ? null : ya.rec }); guardar(); if (!ya) avisar({ t: 'pista', de, id: d.id }); return [200];
}
function pedido(req, res, avisar) {
  const fin = (n, d) => { if (res.headersSent) return; res.writeHead(n, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(d)); };
  if (req.method === 'GET') return fin(200, lista()); if (req.method !== 'POST') return fin(405, []);
  let origen = ''; try { origen = new URL(req.headers.origin).host; } catch (e) { /* no viene de la página */ } if (origen !== req.headers.host) return fin(403, []); // solo desde la página del juego
  const l = []; let n = 0; req.on('error', () => {}); req.on('data', p => { n += p.length; if (n > 6000) return req.destroy(); l.push(p); });
  req.on('end', () => { let m; try { m = JSON.parse(Buffer.concat(l).toString('utf8')); } catch (e) { return fin(400, []); } try { const [c, que] = atender(m, avisar); fin(c, c === 200 ? lista() : { que: que || '' }); } catch (e) { console.log('Pistas: ' + e.message); fin(500, []); } });
}
module.exports = { pedido, atender, lista, tiene: id => todas.has(id) };

},
'js/trazo.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
'use strict';
// De un garabato a una pista que se puede correr: quita los cruces, abre las curvas y separa las partes que quedaron juntas.
// Lo usan igual el editor (editor.js) y el servidor (pistas.js), que no acepta una pista mal hecha. No toca la pantalla ni la red.
// NOMBRES, APODOS, LUGARES, CENTROS y ADORNOS se guardan por su puesto en la lista: lo nuevo va siempre AL FINAL.
const Trazo = (() => {
  const NOMBRES = [['🌋', 'Volcán', 0], ['⛰️', 'Montaña', 1], ['🐉', 'Dragón', 0], ['🌀', 'Tornado', 0], ['⚡', 'Rayo', 0], ['🌊', 'Ola', 1], ['🦕', 'Dinosaurio', 0], ['🚀', 'Cohete', 0], ['🍕', 'Pizza', 1], ['🐍', 'Serpiente', 1], ['👑', 'Corona', 1], ['🤖', 'Robot', 0], ['🍩', 'Dona', 1], ['⭐', 'Estrella', 1], ['🐙', 'Pulpo', 0], ['🍭', 'Paleta', 1], ['🦁', 'León', 0], ['🎢', 'Montaña rusa', 1]];
  const APODOS = [['Loco', 'Loca'], ['Veloz', 'Veloz'], ['Gigante', 'Gigante'], ['Mágico', 'Mágica'], ['Feliz', 'Feliz'], ['Secreto', 'Secreta'], ['Dorado', 'Dorada'], ['Valiente', 'Valiente'], ['Brillante', 'Brillante'], ['Dormido', 'Dormida'], ['Saltarín', 'Saltarina'], ['Misterioso', 'Misteriosa'], ['Congelado', 'Congelada'], ['Picante', 'Picante'], ['Espacial', 'Espacial'], ['Supersónico', 'Supersónica']];
  const LUGARES = ['isla', 'nieve', 'arena', 'noche', 'dulce', 'luna', 'fuego', 'dino', 'mar', 'juguete'];
  const CENTROS = ['', 'faro', 'flor', 'montana', 'molino', 'piramide', 'rueda', 'hielo', 'volcan', 'torre', 'copa'];
  const ADORNOS = ['arcoiris', 'estrella', 'palmera', 'paleta', 'globos', 'castillo', 'dino', 'cohete', 'muneco']; // los dos primeros pueden ir sobre la pista
  const MEDIO = 9, FIN = 166, MAX_ADORNOS = 40, MAX_RAMPAS = 6, d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), largo = q => q.reduce((s, p, i) => s + d2(p, q[(i + 1) % q.length]), 0);

  // Un punto cada 2 metros por una línea cerrada (el último punto repite el primero)
  function repartir(fino) {
    const q = []; let L = 0; for (let i = 1; i < fino.length; i++) L += Math.hypot(fino[i][0] - fino[i - 1][0], fino[i][1] - fino[i - 1][1]);
    const N = Math.round(L / 2), salto = L / N; let resto = 0;
    for (let i = 1; i < fino.length && q.length < N; i++) { const [a, b] = [fino[i - 1], fino[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = resto; while (s < l && q.length < N) { q.push([a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l]); s += salto; } resto = s - l; }
    return q;
  }
  // De unos cuantos puntos a una curva cerrada suave
  function trazar(puntos) {
    const n = puntos.length, fino = [];
    for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(k => puntos[(i + k + n) % n]); for (let k = 0; k < 40; k++) { const t = k / 40, h = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); fino.push([h(0), h(1)]); } }
    fino.push(fino[0]); return repartir(fino);
  }
  // n puntos a la misma distancia por una línea cerrada
  function parejo(q, n) {
    const L = largo(q), paso = L / n, r = []; let i = 0, hecho = 0;
    for (let k = 0; k < n; k++) { const s = k * paso; let l = d2(q[i], q[(i + 1) % q.length]); while (hecho + l < s && i < q.length - 1) { hecho += l; i++; l = d2(q[i], q[(i + 1) % q.length]); } const t = l ? Math.min(1, (s - hecho) / l) : 0, a = q[i], b = q[(i + 1) % q.length]; r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    return r;
  }
  // Donde la línea se cruza, se le da la vuelta a ese pedazo: queda el mismo dibujo, pero sin cruces
  function sinCruces(q) {
    const n = q.length, lado = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), cruza = (a, b, c, d) => lado(a, b, c) * lado(a, b, d) < 0 && lado(c, d, a) * lado(c, d, b) < 0;
    for (let vez = 0, hubo = true; hubo && vez < 400; vez++) { hubo = false; for (let i = 0; i < n && !hubo; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (cruza(q[i], q[i + 1], q[j], q[(j + 1) % n])) { q = [...q.slice(0, i + 1), ...q.slice(i + 1, j + 1).reverse(), ...q.slice(j + 1)]; hubo = true; break; } } }
    return q;
  }
  // Agranda el dibujo hasta llenar la isla
  function centrar(q) { const X = q.map(p => p[0]), Z = q.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), w = Math.max(1e-6, x1 - x0), h = Math.max(1e-6, z1 - z0), k = FIN * 2 / Math.max(w, h), a = Math.max(k, 130 / w), b = Math.max(k, 130 / h); return q.map(p => [(p[0] - (x0 + x1) / 2) * a, (p[1] - (z0 + z1) / 2) * b]); }
  // Empuja los puntos poco a poco: las curvas cerradas se abren, las partes vecinas se separan y nada se sale de la isla
  function relajar(q, veces, suave) {
    for (let v = 0; v < veces; v++) {
      if (v % 6 === 0) q = parejo(q, Math.max(30, Math.min(330, Math.round(largo(q) / 6))));
      const n = q.length, m = q.map(p => [0, 0]);
      for (let i = 0; i < n; i++) {
        const a = q[(i - 2 + n) % n], b = q[i], c = q[(i + 2) % n], area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2, R = d2(a, b) * d2(b, c) * d2(a, c) / (4 * area || 1e-9), k = suave + (R < 19 ? .4 * (1 - R / 19) + .06 : 0);
        m[i][0] += ((a[0] + c[0]) / 2 - b[0]) * k; m[i][1] += ((a[1] + c[1]) / 2 - b[1]) * k;
        for (let j = i + 9; j < n; j++) { if (n - j + i < 9) break; const dx = q[j][0] - b[0], dz = q[j][1] - b[1]; if (dx > 41 || dx < -41 || dz > 41 || dz < -41) continue; const d = Math.hypot(dx, dz) || .01; if (d >= 41) continue; const e = (41 - d) * .22 / d; m[i][0] -= dx * e; m[i][1] -= dz * e; m[j][0] += dx * e; m[j][1] += dz * e; }
      }
      for (let i = 0; i < n; i++) { const l = Math.hypot(...m[i]), t = l > 5 ? 5 / l : 1; q[i] = [Math.max(-FIN, Math.min(FIN, q[i][0] + m[i][0] * t)), Math.max(-FIN, Math.min(FIN, q[i][1] + m[i][1] * t))]; }
    }
    return q;
  }
  // Mide una pista ya trazada: la curva más cerrada, lo más cerca que pasan dos partes y qué tan lejos llega
  function medir(p) {
    const N = p.length; let radio = 1e9, cerca = 1e9, lejos = 0;
    for (let i = 0; i < N; i++) { const a = p[(i - 3 + N) % N], b = p[i], c = p[(i + 3) % N], area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2; radio = Math.min(radio, d2(a, b) * d2(b, c) * d2(a, c) / (4 * area || 1e-9)); lejos = Math.max(lejos, Math.abs(b[0]), Math.abs(b[1])); for (let j = i + 28; j < N; j++) { if (N - j + i < 28) break; cerca = Math.min(cerca, d2(b, p[j])); } }
    return { radio, cerca, lejos, L: N * 2 };
  }
  const sirve = p => { if (p.length < 130 || p.length > 1500) return false; const m = medir(p); return m.radio >= 10.5 && m.cerca >= 34 && m.lejos <= 174; };
  // Cuánto dobla en cada punto, y el tramo más recto para poner la salida
  const dobla = p => { const N = p.length; return p.map((_, i) => { const a = p[(i - 2 + N) % N], b = p[i], c = p[(i + 2) % N], g = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); return Math.atan2(Math.sin(g), Math.cos(g)); }); };
  const peor = (C, i, a, b) => { let m = 0; for (let k = a; k <= b; k++) m = Math.max(m, Math.abs(C[(i + k + C.length * 2) % C.length])); return m; };
  function salida(q) { const p = trazar(q), C = dobla(p), n = q.length; let mejor = 9, en = 0; for (let k = 0; k < n; k++) { let i = 0, d = 1e9; for (let j = 0; j < p.length; j++) { const e = d2(p[j], q[k]); if (e < d) { d = e; i = j; } } const m = peor(C, i, -17, 15); if (m < mejor - .004) { mejor = m; en = k; } } return [...q.slice(en), ...q.slice(0, en)]; }

  // El garabato completo → los puntos de una pista que sirve (o null si es muy corto)
  function arreglar(crudo) {
    if (!Array.isArray(crudo) || crudo.length < 6) return null; let q = crudo.filter((p, i) => !i || d2(p, crudo[i - 1]) > 1e-6); if (q.length < 6 || !largo(q)) return null;
    q = relajar(centrar(sinCruces(parejo(q, 72))), 70, .05);
    for (let vez = 0; vez < 14; vez++) { q = relajar(q, 40, .03 + vez * .035); const n = Math.max(12, Math.min(200, Math.round(largo(q) / 11))), r = parejo(q, n).map(p => p.map(Math.round)); if (sirve(trazar(r))) { const s = salida(r); return sirve(trazar(s)) ? s : r; } if (vez === 7) q = sinCruces(parejo(q, 90)); }
    return salida([...Array(40).keys()].map(i => [Math.round(Math.cos(i / 40 * 2 * Math.PI) * 150), Math.round(Math.sin(i / 40 * 2 * Math.PI) * 105)])); // no hubo manera: un óvalo siempre sirve
  }
  // Una pista al azar
  function sorpresa(azar = Math.random) { const n = 9 + Math.floor(azar() * 6), g = azar() * 6; return arreglar([...Array(n * 12).keys()].map(i => i / 12).map((k, _, l) => { const f = Math.floor(k), t = k - f, s = t * t * (3 - 2 * t); l.r = l.r || [...Array(n)].map(() => 55 + azar() * 115); const R = l.r[f] * (1 - s) + l.r[(f + 1) % n] * s, a = g + k / n * 2 * Math.PI; return [Math.cos(a) * R, Math.sin(a) * R]; })); }

  // Un salto necesita recta antes y después, y estar lejos de la salida y de los otros. s: punto de la pista (uno cada 2 metros)
  const cabeSalto = (p, C, s, otros) => s > 34 && s < p.length - 34 && peor(C, s, -9, 15) < .2 && !otros.some(o => Math.abs(o - s) < 42);
  const lejos = (p, x, z) => { let m = 1e9; for (const q of p) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < m) m = d; } return m; };
  const cabeAdorno = (p, k, x, z, otros) => Math.abs(x) <= 188 && Math.abs(z) <= 188 && (k === 0 ? lejos(p, x, z) < 2 : k === 1 || lejos(p, x, z) > 18) && !otros.some(o => Math.hypot(o[1] - x, o[2] - z) < (k < 2 || o[0] < 2 ? 6 : 13));

  // Lo que se guarda: { id, n:[nombre, apodo], l: lugar, c: centro, v: vueltas, p:[x,z,x,z…], r:[saltos], a:[[adorno,x,z]…] }. Devuelve una copia limpia, o null si algo está mal
  const entero = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  function revisar(d) {
    if (!d || typeof d !== 'object' || !/^x_[a-z]{8}$/.test(d.id) || !Array.isArray(d.n) || !entero(d.n[0], 0, NOMBRES.length - 1) || !entero(d.n[1], 0, APODOS.length - 1) || !entero(d.l, 0, LUGARES.length - 1) || !entero(d.c, 0, CENTROS.length - 1) || !entero(d.v, 1, 3)) return null;
    if (!Array.isArray(d.p) || d.p.length % 2 || d.p.length < 24 || d.p.length > 400 || !d.p.every(v => entero(v, -175, 175)) || !Array.isArray(d.r) || d.r.length > MAX_RAMPAS || !Array.isArray(d.a) || d.a.length > MAX_ADORNOS) return null;
    const p = trazar(puntos(d)); if (!sirve(p)) return null; const C = dobla(p), r = [], a = [];
    for (const s of d.r) { if (!entero(s, 0, p.length) || !cabeSalto(p, C, s, r)) return null; r.push(s); }
    for (const q of d.a) { if (!Array.isArray(q) || !entero(q[0], 0, ADORNOS.length - 1) || !entero(q[1], -190, 190) || !entero(q[2], -190, 190) || !cabeAdorno(p, q[0], q[1], q[2], a)) return null; a.push([q[0], q[1], q[2]]); }
    return { id: d.id, n: [d.n[0], d.n[1]], l: d.l, c: d.c, v: d.v, p: [...d.p], r, a };
  }
  const puntos = d => { const l = []; for (let i = 0; i < d.p.length; i += 2) l.push([d.p[i], d.p[i + 1]]); return l; };
  const nombre = d => { const n = NOMBRES[d.n[0]]; return `${n[1]} ${APODOS[d.n[1]][n[2]]}`; };
  // Cuántas curvas tiene y qué tan difícil es (0 a 3)
  function ficha(p) { const C = dobla(p); let n = 0, dentro = false; for (const c of C) { if (Math.abs(c) > .13) { if (!dentro) n++; dentro = true; } else if (Math.abs(c) < .07) dentro = false; } const m = medir(p), k = n / (m.L / 100) + (m.radio < 17 ? .5 : 0); return { curvas: n, largo: m.L, nivel: k < 1 ? 0 : k < 1.6 ? 1 : k < 2.3 ? 2 : 3 }; }
  return { NOMBRES, APODOS, LUGARES, CENTROS, ADORNOS, MAX_ADORNOS, MAX_RAMPAS, repartir, trazar, arreglar, sorpresa, medir, sirve, dobla, cabeSalto, cabeAdorno, lejos, revisar, puntos, nombre, ficha };
})();
if (typeof module !== 'undefined') module.exports = Trazo;

},
'puntos.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
// Ranking de puntos de los retos. Se guarda en puntos.json, junto a este archivo: NUNCA lo borres ni lo reemplaces.
// { nombre en minúsculas: { n: nombre, t: { reto: puntos } } }. Los puntos solo suben: un teléfono atrasado no le quita nada a nadie.
const fs = require('fs'), path = require('path'), { llave } = require('cuentas.js');
const ARCHIVO = path.join(__dirname, 'puntos.json'), MAX = 100, todos = new Map(), objeto = v => !!v && typeof v === 'object' && !Array.isArray(v);
try { const d = JSON.parse(fs.readFileSync(ARCHIVO, 'utf8')); if (!objeto(d)) throw new Error('no es una lista'); for (const [k, v] of Object.entries(d)) if (objeto(v) && objeto(v.t)) todos.set(k, v); } catch (e) { if (e.code !== 'ENOENT') { console.log('puntos.json está dañado: se guarda aparte'); try { fs.renameSync(ARCHIVO, path.join(__dirname, `puntos.malo.${Date.now()}.json`)); } catch (x) {} } }
function guardar(m) {
  const nombre = String(m.nombre ?? '').replace(/[\u0000-\u001f<>&"']/g, '').trim().slice(0, 12).trim(), k = llave(nombre); if (!k || !objeto(m.t)) return false; const l = Object.entries(m.t).filter(([t, v]) => /^[a-z][a-z_]{1,11}$/.test(t) && Number.isInteger(v) && v > 0 && v < 1e7).slice(0, 60); if (!l.length) return false;
  if (!todos.has(k)) { if (todos.size >= MAX) return false; todos.set(k, { n: nombre, t: {} }); } const q = todos.get(k); q.n = nombre; let cambio = false; for (const [t, v] of l) if (v > (Object.prototype.hasOwnProperty.call(q.t, t) ? q.t[t] : 0)) { q.t[t] = v; cambio = true; }
  if (cambio) { fs.writeFileSync(ARCHIVO + '.nuevo', JSON.stringify(Object.fromEntries(todos))); fs.renameSync(ARCHIVO + '.nuevo', ARCHIVO); } return true;
}
const lista = () => [...todos.values()].map(q => [q.n, q.t]);
function pedido(req, res) {
  const fin = (n, d) => { if (res.headersSent) return; res.writeHead(n, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(d)); };
  if (req.method === 'GET') return fin(200, lista()); if (req.method !== 'POST') return fin(405, []);
  let origen = ''; try { origen = new URL(req.headers.origin).host; } catch (e) {} if (origen !== req.headers.host) return fin(403, []); // solo desde la página del juego
  const l = []; let n = 0; req.on('error', () => {}); req.on('data', p => { n += p.length; if (n > 4000) return req.destroy(); l.push(p); }); req.on('end', () => { let m; try { m = JSON.parse(Buffer.concat(l).toString('utf8')); } catch (e) {} try { objeto(m) && guardar(m) ? fin(200, lista()) : fin(400, []); } catch (e) { console.log('Puntos: ' + e.message); fin(500, []); } });
}
module.exports = { pedido };

},
'js/torneo.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
'use strict';
// 🏆 El Gran Torneo: pruebas de patio, una tras otra. Hay catorce y cada torneo salen distintas. Este archivo es el árbitro: lleva las etapas, los puntos y a los robots que completan el grupo.
// Lo usan el servidor (con amigos) y el teléfono (cuando se juega solo). El mapa está en patio.js y cómo se juega cada prueba, en pruebas3d.js.
// Regla de la casa: nadie se cae al vacío ni sale lastimado. Quien falla queda «fuera de la ronda», mira desde la tribuna y vuelve en la siguiente.
const Torneo = (() => {
  const reglas = typeof module !== 'undefined' ? require('js/reglas.js') : Reglas;
  // dura: segundos para jugar. orden: si los tres primeros en llegar ganan puntos extra. mano: qué se hace con las manos; dos pruebas seguidas nunca piden lo mismo
  const PRUEBAS = {
    luz: { ico: '🚦', nombre: 'Luz roja, luz verde', como: 'Avanza cuando el robot esté de espaldas. Cuando se voltee, ¡quieto como estatua! Llega a la línea amarilla', dura: 62, orden: true, mano: 'correr' },
    galleta: { ico: '🍪', nombre: 'La galleta', como: 'Escoge una figura y sácala con el dedo, sin salirte de la línea. ¡Despacio, que se parte!', dura: 75, orden: true, mano: 'dibujar' },
    cuerda: { ico: '🪢', nombre: 'Tira y afloja', como: 'Toca ¡JALA! cuando la aguja llegue a lo verde. ¡El equipo que se quede sin piso cae a las pelotas!', dura: 48, mano: 'ritmo' },
    canicas: { ico: '🔵', nombre: 'Canicas', como: 'El robot esconde canicas en la mano. ¿Son par o impar? Termina con más canicas que él', dura: 70, mano: 'pensar' },
    puente: { ico: '🌉', nombre: 'Puente de cristal', como: 'En cada fila un cristal aguanta y el otro no. ¡Salta, mira cuál brilla y acuérdate!', dura: 85, orden: true, mano: 'saltar' },
    grupos: { ico: '🎠', nombre: 'El carrusel', como: 'Cuando pare la música sale un número. ¡Corre a una casita donde queden justo esos jugadores!', dura: 66, mano: 'correr' },
    lazo: { ico: '🤸', nombre: 'El lazo gigante', como: 'Cruza el puente y salta cada vez que pase el lazo. ¡Cuidado con el hueco!', dura: 70, orden: true, mano: 'saltar' },
    pintura: { ico: '🎨', nombre: 'La gran pintada', como: 'Camina y pinta el piso de tu color. ¡También encima de los demás! Los baldes pintan mucho más', dura: 45, mano: 'correr' },
    globo: { ico: '🎈', nombre: 'Infla el globo', como: 'Deja apretado para inflar y suelta antes de que reviente. Mientras más grande, más puntos', dura: 60, orden: true, mano: 'aguantar' },
    baile: { ico: '🕺', nombre: 'Copia el baile', como: 'Mira los pasos del robot bailarín. Después, desliza el dedo hacia los mismos lados', dura: 75, orden: true, mano: 'memoria' },
    plato: { ico: '🛸', nombre: 'El plato gigante', como: 'Es en equipo: caminen al lado que está más alto para que no se incline. ¡Ojo con las frutas que caen!', dura: 48, mano: 'equilibrio' },
    colores: { ico: '🌈', nombre: 'Piso de colores', como: 'Lee bien el letrero y corre a ese color. ¡Las otras baldosas se hunden!', dura: 62, mano: 'leer' },
    resortera: { ico: '🎯', nombre: 'La resortera', como: 'Estira hacia atrás con el dedo, apunta y suelta. ¡Tumba los blancos! Los que se mueven valen más', dura: 55, orden: true, mano: 'apuntar' },
    final: { ico: '👑', nombre: 'La corona', como: 'Cruza la primera parte saltando en un pie, esquiva a los robots y agarra la corona', dura: 80, orden: true, mano: 'saltar' }
  };
  // Las sorpresas: cambian un poquito la prueba, para que nunca sea igual. [id, dibujo, qué cambia]
  const SORPRESAS = {
    luz: [['hielo', '🧊', 'Piso de hielo: frena antes, porque te deslizas'], ['amague', '🤪', 'El robot hace amagos. ¡No te asustes!']],
    galleta: [['gira', '🌀', 'La galleta da vueltas despacito'], ['parpadea', '👻', 'La línea aparece y desaparece. ¡Acuérdate!']],
    cuerda: [['jabon', '🧼', 'Cuerda enjabonada: todo se mueve más rápido'], ['loca', '🤹', 'Lo verde cambia de lugar con cada jalón']],
    canicas: [['oro', '🌟', 'La canica dorada vale por dos. ¡Cuéntala bien!'], ['bailan', '💃', 'Las canicas no se quedan quietas']],
    puente: [['memoria', '🧠', 'El camino bueno se prende una sola vez, al empezar'], ['luna', '🌙', 'Gravedad de luna: saltas altísimo']],
    grupos: [['mareo', '😵', 'Sales mareado del carrusel'], ['noche', '🌃', '¡Se fue la luz!']],
    lazo: [['luna', '🌙', 'Gravedad de luna: saltas altísimo'], ['loco', '🥴', 'El lazo cambia de ritmo a cada vuelta']],
    pintura: [['lluvia', '🪣', 'Hay el doble de baldes de pintura'], ['hielo', '🧊', 'Piso de hielo: te deslizas']],
    globo: [['mudo', '🤫', 'El globo no tiembla antes de reventar. ¡Mira su color!'], ['gigante', '🐘', 'Globos gigantes: aguantan mucho más']],
    baile: [['espejo', '🪞', '¡Al revés! Haz siempre el lado contrario'], ['rapido', '⚡', 'El robot baila más rápido']],
    plato: [['jabon', '🧼', 'El plato está enjabonado'], ['lluvia', '🍉', 'Lluvia de frutas: caen muchas más']],
    colores: [['hielo', '🧊', 'Piso de hielo: te deslizas'], ['pocas', '🔍', 'Hay muy poquitas baldosas buenas']],
    resortera: [['viento', '💨', 'Sopla el viento: la pelota se va de lado'], ['luna', '🌙', 'Gravedad de luna: la pelota flota']],
    final: [['gigantes', '🐘', 'Los guardianes son gigantes, pero lentos'], ['hielo', '🧊', 'Piso de hielo: te deslizas']]
  };
  const TODAS = Object.keys(PRUEBAS), LISTA = [ // n: cuántas pruebas se juegan. Salen al azar de «pruebas» y la última siempre es la corona
    { id: 'z_torneo', ico: '🏆', nombre: 'El Gran Torneo', texto: 'Ocho pruebas, siempre distintas. ¡Tú escoges las puertas!', pruebas: TODAS, n: 8 },
    { id: 'z_corto', ico: '⚡', nombre: 'Torneo corto', texto: 'Cuatro pruebas sorpresa para jugar un rato', pruebas: TODAS, n: 4 },
    ...TODAS.map(k => ({ id: 'z_' + k, ico: PRUEBAS[k].ico, nombre: PRUEBAS[k].nombre, texto: 'Solo esta prueba, para practicar', pruebas: [k], n: 1, sola: true }))
  ].map(q => ({ ...q, olim: true, torneo: true, min: 2, max: 8, dura: 900 }));
  reglas.JUEGOS.push(...LISTA);
  const ficha = id => LISTA.find(q => q.id === id), TOTAL = 12, QUEDAN = 3, CUARTOS = 8, FILAS = 10, CAIDAS = 3; // TOTAL: jugadores contando robots · QUEDAN: robots que llegan a la final · CAIDAS: cuántas se perdonan
  const ROBOTS = ['Tuerca', 'Pixel', 'Chispa', 'Bombillo', 'Rosca', 'Bip', 'Latón', 'Motita', 'Cable', 'Pila', 'Turbo'];
  // El carácter de cada robot, de 0 a 1: qué tan listo es (adivina y se acuerda), qué tan rápido, qué tan valiente (va de primero y arriesga) y qué tan fuerte
  const CARACTER = [['cuidadoso', .85, .35, .1, .5], ['atrevido', .45, .95, 1, .35], ['alegre', .6, .7, .6, .3], ['inteligente', 1, .5, .4, .4], ['fuerte', .4, .4, .5, 1], ['veloz', .55, 1, .75, .25], ['tranquilo', .7, .25, .25, .8], ['curioso', .75, .6, .85, .3], ['bromista', .35, .75, .7, .5], ['paciente', .9, .3, .15, .6], ['campeón', .8, .85, .9, .7]].map(([rasgo, listo, rapido, valiente, fuerte]) => ({ rasgo, listo, rapido, valiente, fuerte }));
  const deQue = i => CARACTER[(-1 - i) % CARACTER.length];
  const entre = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- Lo que sale de un número secreto: igual en todos los teléfonos ----------
  const suerte = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // El semáforo: [cuándo se pone verde, cuándo se pone roja], en segundos
  function luces(q) { const r = suerte(q), l = []; let t = 1; while (t < 75) { const v = 2.3 + r() * 2.1; l.push([t, t + v]); t += v + 2 + r() * 1.3; } return l; }
  const verde = (l, T) => l.reduce((n, [a, b]) => n + entre(T - a, 0, b - a), 0); // cuántos segundos ha habido luz verde
  const buenas = q => { const r = suerte(q + 7); const l = []; while (l.length < FILAS) { const v = r() < .5 ? 0 : 1, n = l.length; l.push(n > 2 && l[n - 1] === v && l[n - 2] === v && l[n - 3] === v ? 1 - v : v); } return l; }; // qué cristal aguanta en cada fila: nunca más de tres seguidos del mismo lado
  // El lazo: en qué segundos pasa por el piso. Cada vez un poquito más rápido
  function pasadas(q, loco) { const l = [], r = suerte(q); let t = 3.4 + r() * .6, p = 2.7; while (t < 90) { l.push(t); t += loco ? p * (.82 + r() * .62) : p; p = Math.max(loco ? 2.4 : 1.95, p * .985); } return l; }
  // Piso de colores. Cada ronda: [cuándo sale el letrero, cuándo se hunde, cuándo vuelve, qué color vale, clase de letrero, número al azar]
  // Clases: 0 el nombre, 1 el nombre pintado de otro color, 2 «todos menos», 3 mezcla de dos colores y 4 una cosa de ese color
  const LADO_C = 6, TINTAS = ['ROJO', 'AZUL', 'AMARILLO', 'VERDE', 'MORADO'];
  function rondasC(q) { const r = suerte(q + 11), l = [], K = [0, 4, 1, 2, 3, 4, 1, 3]; let t = 2; K.forEach((k, n) => { const da = 5 - n * .2; l.push([t, t + da, t + da + 1.7, k === 3 ? 3 + Math.floor(r() * 2) : Math.floor(r() * 5), k, Math.floor(r() * 1000)]); t += da + 2.5; }); return l; }
  // De qué color es cada baldosa en la ronda n. Siempre hay varias del color que vale (menos con la sorpresa «pocas»)
  function pisoC(q, n, vale, pocas) { const r = suerte(q + n * 131 + 5), N = LADO_C * LADO_C, l = Array.from({ length: N }, (_, i) => i % 5); for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } if (pocas) { let hay = 0; for (let i = 0; i < N; i++) if (l[i] === vale && ++hay > 3) l[i] = (vale + 1 + i % 4) % 5; } return l; }
  const sirveC = (R, color) => R[4] === 2 ? color !== R[3] : color === R[3];
  // Las frutas del plato gigante: [cuándo cae, x, z, cuál, cuánto pesa]
  function frutas(q, lluvia) { const r = suerte(q + 23), l = []; let t = 4; while (t < 60) { const a = r() * 6.283, d = 4.5 + r() * 3.6; l.push([t, Math.cos(a) * d, Math.sin(a) * d, Math.floor(r() * 4), 3.4 + r() * 1.8]); t += (lluvia ? 1.9 : 3.4) - Math.min(.9, t * .018); } return l; }
  // La gran pintada: por dónde camina cada robot (en baldosas). Da vueltas cortas y sale igual en todas partes
  const LADO_P = 12, rutas = new Map();
  function rutaP(q, i, T) {
    const c = q + '|' + i; let R = rutas.get(c); if (!R) { if (rutas.size > 60) rutas.clear(); const r = suerte(q + i * 977); R = { r, l: [[r() * 11, r() * 11]] }; rutas.set(c, R); } const paso = 1.85 - deQue(i).rapido * .5, k = Math.max(0, Math.floor(T / paso)), u = Math.max(0, T / paso - k);
    while (R.l.length < k + 2) { const [x, z] = R.l[R.l.length - 1], a = R.r() * 6.283, d = 2 + R.r() * 1.8; R.l.push([entre(x + Math.cos(a) * d, 0, 11), entre(z + Math.sin(a) * d, 0, 11)]); } const [a, b] = [R.l[k], R.l[k + 1]]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[0] - a[0], b[1] - a[1])];
  }

  // ---------- Etapas: aviso → juega → tabla (una vez por prueba) → podio → fin ----------
  const prueba = g => g.lp[g.i], vivos = g => g.riv.filter(i => !(i in g.cai)), quien = g => [...g.jug, ...vivos(g)], todos = g => [...g.jug, ...g.riv];
  const mezcla = (g, l) => l.map(v => [g.azar(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]), dado = (g, n) => Math.floor(g.azar() * n), espera = (g, t, ms) => { g.hasta = t + ms * (g.corto ? .45 : 1); };
  function crear(id, jug, t, azar = Math.random, corto = 0) {
    const F = ficha(id); if (!F || !jug.length) return null; const n = F.sola ? Math.max(3, 8 - jug.length) : TOTAL - jug.length;
    const g = { id, olim: true, torneo: true, jug: [...jug], azar, corto, ini: t, ult: t, i: -1, p: {}, r: {}, b: {}, x: null, cai: {}, inv: [...jug], listos: [], lp: [], op: null, vo: {}, oro: F.sola ? -1 : 1 + Math.floor(azar() * (F.n - 2)), riv: ROBOTS.slice(0, n).map((_, k) => -1 - k) }; for (const q of todos(g)) g.p[q] = 0; aviso(g, t); return g;
  }
  // Cuántos robots se despiden en esta prueba, para que a la final lleguen unos pocos
  const cuota = g => { const F = ficha(g.id), v = vivos(g).length; return F.sola ? Math.min(2, v - 1) : g.i === F.n - 1 ? 0 : Math.max(0, Math.round((v - QUEDAN) / (F.n - 1 - g.i))); };
  // Qué pruebas pueden seguir: que no hayan salido y que no se jueguen con las manos igual que la anterior
  function puertas(g) { const F = ficha(g.id), n = g.lp.length; if (F.sola) return [F.pruebas[0]]; if (n >= F.n - 1) return ['final']; const l = mezcla(g, F.pruebas.filter(k => k !== 'final' && !g.lp.includes(k) && (!n || PRUEBAS[k].mano !== PRUEBAS[g.lp[n - 1]].mano))), a = l[0], b = l.find(k => PRUEBAS[k].mano !== PRUEBAS[a].mano); return b ? [a, b] : [a]; }
  // Gana la puerta con más votos; si empatan o nadie vota, decide la suerte
  function abre(g) { const op = g.op || puertas(g), v = [0, 0]; for (const i of g.jug) if (g.vo[i] !== undefined) v[g.vo[i]]++; g.lp.push(op.length < 2 ? op[0] : v[0] === v[1] ? op[dado(g, 2)] : op[v[0] > v[1] ? 0 : 1]); g.op = null; g.vo = {}; }
  // Una ayudita para las personas que van quedando atrás
  const ayudas = g => { if (!g.i || ficha(g.id).sola) return []; const o = orden(g).map(q => q[0]), h = o.filter(i => i > 0); return h.filter(i => o.indexOf(i) >= 6 || (h.length > 1 && i === h[h.length - 1] && g.p[h[0]] - g.p[i] >= 10)); };
  function aviso(g, t) { abre(g); g.i++; g.ay = ayudas(g); { const l = SORPRESAS[prueba(g)], F = ficha(g.id); g.so = g.azar() < (F.sola ? .5 : g.i ? .75 : .35) ? l[dado(g, l.length)][0] : ''; } g.f = 'aviso'; g.listos = []; g.salta = []; g.mirando = 0; g.r = {}; g.b = {}; g.q = 1 + dado(g, 1e6); g.cu = cuota(g); for (const i of quien(g)) g.r[i] = [0, 0]; g.x = ARMA[prueba(g)] ? ARMA[prueba(g)](g) : null; espera(g, t, 25000); }
  function juega(g, t) { const P = PRUEBAS[prueba(g)]; g.f = 'juega'; g.t0 = g.ult = t; g.d = g.corto || P.dura; g.hasta = t + g.d * 1000; if (PLAN[prueba(g)]) PLAN[prueba(g)](g); }
  function fuera(g, i, T) { if (!g.r[i] || g.r[i][0]) return; g.r[i] = [2, Math.round(T)]; if (g.jug.includes(i)) g.inv = g.inv.filter(j => j !== i); else if (g.cu > 0) { g.cu--; g.cai[i] = g.i; } }
  const pasa = (g, i, T) => { if (g.r[i] && !g.r[i][0]) g.r[i] = [1, Math.round(T)]; };
  // Puntos: 10 por pasar (los tres primeros en llegar, 5, 3 y 1 más) y 3 por jugar. En la final vale el doble
  function tabla(g, t) {
    if (g.pu && prueba(g) === 'puente') for (const i of vivos(g)) if (!g.r[i][0]) g.azar() < .55 + deQue(i).listo * .4 ? pasa(g, i, t - g.t0) : fuera(g, i, t - g.t0); // los que iban a mitad de camino
    const P = PRUEBAS[prueba(g)], k = (prueba(g) === 'final' && !ficha(g.id).sola) || g.i === g.oro ? 2 : 1; for (const i of Object.keys(g.r).map(Number)) if (!g.r[i][0]) CIERRA[prueba(g)] ? CIERRA[prueba(g)](g, i, t - g.t0) : fuera(g, i, t - g.t0);
    const l = Object.keys(g.r).map(Number).filter(i => g.r[i][0] === 1).sort((a, b) => g.r[a][1] - g.r[b][1]); for (const i of Object.keys(g.r).map(Number)) { const n = (g.r[i][0] === 1 ? 10 + (P.orden ? [5, 3, 1][l.indexOf(i)] || 0 : 0) : 3) * k; g.r[i][2] = n; g.p[i] += n; }
    // Si en esta prueba casi nadie falló, se despiden los robots con menos puntos
    if (!ficha(g.id).sola) for (const i of vivos(g).sort((a, b) => g.p[a] - g.p[b])) if (g.cu > 0) { g.cu--; g.cai[i] = g.i; }
    g.f = 'tabla'; g.listos = []; g.vo = {}; g.op = g.i + 1 < ficha(g.id).n ? puertas(g) : null; espera(g, t, 14000);
  }
  const orden = g => todos(g).sort((a, b) => g.p[b] - g.p[a] || (g.jug.includes(b) ? 1 : 0) - (g.jug.includes(a) ? 1 : 0)).map(i => [i, g.p[i]]); // en un empate va primero la persona

  // ---------- Qué hacen los robots: b[id] = [1 pasa o 2 falla, en qué milisegundo, un dato más] ----------
  // Los menos hábiles fallan más, pero siempre hay sorpresas
  const habiles = (g, k) => vivos(g).map(i => [deQue(i)[k] + g.azar() * .9, i]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  const reparte = (g, f, que = 'listo') => { const l = habiles(g, que), k = g.corto ? g.corto / PRUEBAS[prueba(g)].dura : 1; l.forEach((i, n) => { const q = f(n < g.cu ? 2 : 1, n, deQue(i)); g.b[i] = [q[0], Math.round(Math.min(q[1] * k, (g.d - 1.5)) * 1000), q[2] || 0]; }); };
  const PLAN = {
    luz: g => { const L = luces(g.q); reparte(g, (e, n, c) => { if (e === 2) return [2, L[1 + (n + dado(g, 2)) % 5][1] + .95]; const [a, b] = L[Math.min(L.length - 4, Math.round(8.4 - c.rapido * 3.6 + g.azar()))]; return [1, a + (b - a) * (.2 + g.azar() * .7)]; }); },
    galleta: g => reparte(g, (e, n, c) => [e, e === 2 ? 14 + g.azar() * 30 : 62 - c.rapido * 34 + g.azar() * 8]),
    canicas: g => reparte(g, e => [e, 26 + g.azar() * 38]),
    // En el puente los robots piensan de verdad (pasoPuente): los valientes van adelante y los cuidadosos esperan a ver qué cristal aguanta
    puente: g => { g.pu = {}; g.sabe = []; g.b = {}; vivos(g).map(i => [1 - deQue(i).valiente + g.azar() * .35, i]).sort((a, b) => a[0] - b[0]).forEach(([, i], n) => { g.pu[i] = { f: -1, t: (2200 + n * 3300) * (g.d / 85), cae: 0 }; }); },
    lazo: g => { const l = pasadas(g.q, g.so === 'loco'); reparte(g, (e, n, c) => { if (e === 2) return [2, l[3 + dado(g, 6)]]; const tf = 60 - c.valiente * 34 + g.azar() * 5, a = l.filter(p => p > 7 && p < tf - 18); return [1, tf, c.listo < .65 && a.length ? Math.round(a[a.length - 1] * 1000) : 0]; }, 'rapido'); },
    globo: g => reparte(g, (e, n, c) => [e, e === 2 ? 34 + g.azar() * 20 : 52 - c.valiente * 22 + g.azar() * 8]),
    baile: g => reparte(g, (e, n, c) => [e, e === 2 ? 18 + g.azar() * 34 : 64 - c.listo * 12 + g.azar() * 6]),
    resortera: g => reparte(g, (e, n, c) => [e, e === 2 ? 53 : 50 - c.listo * 20 + g.azar() * 6]),
    plato: g => reparte(g, e => [e, e === 2 ? 10 + g.azar() * 34 : PRUEBAS.plato.dura]),
    colores: g => { const R = rondasC(g.q); reparte(g, (e, n) => e === 2 ? [2, R[2 + (n + dado(g, 3)) % 6][1] + .9] : [1, R[7][2]]); },
    final: g => reparte(g, (e, n, c) => e === 2 ? [2, 20 + g.azar() * 30] : [1, 66 - c.rapido * 30 + g.azar() * 5], 'rapido')
  };

  // ---------- Pruebas que mueve el árbitro ----------
  const ARMA = {
    puente: () => ({ ro: [], bo: {} }), // ro: cristales rotos · bo[robot] = [fila, en qué milisegundo, lado, 0 salta, 1 duda o 2 se cae]
    // Dos equipos iguales. Las personas van juntas si caben; si alguien sobra, descansa y pasa
    cuerda(g) { const b = mezcla(g, vivos(g)), n = Math.floor((g.jug.length + b.length) / 2), h = mezcla(g, g.jug), A = h.slice(0, g.jug.length > 4 ? Math.ceil(g.jug.length / 2) : n), B = h.slice(A.length); for (const i of b) (A.length < n ? A : B.length < n ? B : (g.des = [i])).push(i); const des = todos(g).filter(i => g.r[i] && !A.includes(i) && !B.includes(i)); for (const i of des) pasa(g, i, 0); return { A, B, des, pos: 0, ca: {}, fu: Object.fromEntries(g.jug.map(i => [i, 30])) }; },
    grupos: () => ({ k: 0, m: 'gira', N: 0, c: {}, h: 0 }),
    // o: a quién le toca cada letra (A, B, C…) · t: una letra por baldosa · b: baldosas con balde · n: cuántos baldes han salido
    pintura: g => ({ o: quien(g), t: '.'.repeat(LADO_P * LADO_P), b: [], n: 0 })
  };
  const CIERRA = {
    cuerda: (g, i, T) => { const x = g.x, a = x.A.includes(i); (x.pos >= 0) === a ? pasa(g, i, T) : fuera(g, i, T); },
    pintura: (g, i, T) => { const l = cuantasP(g), n = l.length; l.findIndex(q => q[0] === i) < Math.max(1, Math.ceil(n * .6)) ? pasa(g, i, T) : fuera(g, i, T); },
    canicas: (g, i, T) => fuera(g, i, T), grupos: (g, i, T) => pasa(g, i, T)
  };
  // Cuánto se corre la cuerda (en metros) cuando va perdiendo un equipo de n, y en qué momento se queda sin piso el que va en el puesto k
  const PISO = { paso: 1.5, total: n => 1.7 + PISO.paso * (n - 1), cae: k => 1.4 + PISO.paso * k };
  function pasoCuerda(g, dt, T) {
    const x = g.x, viv = l => l.filter(i => !(i in x.ca)), va = Math.sign(x.pos), n = Math.max(x.A.length, x.B.length); if (x.fin) return false; for (const i in x.fu) x.fu[i] = Math.max(12, x.fu[i] - 21 * dt);
    // Los robots jalan por tandas, todos a la vez; cuando van perdiendo, los valientes sacan fuerzas
    const una = (i, pierde) => { if (i in x.ca) return i > 0 ? (x.fu[i] ?? 0) * .3 : 0; if (i > 0) return x.fu[i] ?? 30; const c = deQue(i); return 28 + c.fuerte * 12 + 9 * Math.max(0, Math.sin(T / 420)) + (pierde ? c.valiente * 7 : 0); };
    const f = (l, pierde) => l.reduce((s, i) => s + una(i, pierde), 0) / Math.max(1, l.length - .6 * (l.length - viv(l).length)); if (T > 1200) x.pos = entre(x.pos + (f(x.A, va < 0) - f(x.B, va > 0)) * dt * (g.so === 'jabon' ? .42 : .3) * (g.corto ? 2 : 1) * (1 + Math.max(0, T / 1000 - g.d * .5) * .16), -100, 100); // después de la mitad del tiempo cada jalón mueve más: así nunca queda empatado
   
    const m = Math.abs(x.pos) / 100 * PISO.total(n), l = x.pos > 0 ? x.B : x.A; l.forEach((i, k) => { if (!(i in x.ca) && m > PISO.cae(k)) x.ca[i] = Math.round(T); }); if (l.length && !viv(l).length) { x.fin = 1; x.pos = Math.sign(x.pos) * 100; g.hasta = g.t0 + T + 3200; } return true;
  }
  // ---------- La gran pintada ----------
  const letra = (g, i) => { const k = g.x.o.indexOf(i); return k < 0 ? '.' : String.fromCharCode(65 + k); };
  const cuantasP = g => g.x.o.filter(i => g.r[i]).map(i => { const c = letra(g, i); let n = 0; for (const q of g.x.t) if (q === c) n++; return [i, n]; }).sort((a, b) => b[1] - a[1]); // de más a menos
  function pinta(g, i, c, ancho = 0) {
    const x = g.x, L = LADO_P, X = c % L, Z = Math.floor(c / L), le = letra(g, i); if (le === '.') return false; const b = x.b.indexOf(c); if (b >= 0) { x.b.splice(b, 1); x.nb = g.ult + (g.so === 'lluvia' ? 1200 : 2600); ancho = 2; x.u = [i, c, (x.u ? x.u[2] : 0) + 1]; }
    let l = null; for (let a = -ancho; a <= ancho; a++) for (let d = -ancho; d <= ancho; d++) { if (Math.abs(a) + Math.abs(d) > (ancho === 2 ? 3 : 1)) continue; const p = X + a, q = Z + d; if (p < 0 || q < 0 || p >= L || q >= L || x.t[q * L + p] === le) continue; l = l || [...x.t]; l[q * L + p] = le; } if (l) x.t = l.join(''); return !!l || b >= 0;
  }
  function pasoPintura(g, T) {
    const x = g.x, L = LADO_P; let algo = false; const max = g.so === 'lluvia' ? 4 : 2; if (x.b.length < max && T > 2500 && g.ult >= (x.nb || 0)) { const c = dado(g, L * L); if (!x.b.includes(c)) { x.b.push(c); x.n++; x.nb = g.ult + (g.so === 'lluvia' ? 1200 : 2600); algo = true; } }
    for (const i of vivos(g)) { const [a, b] = rutaP(g.q, i, T / 1000), c = Math.round(b) * L + Math.round(a); if ((x.ya = x.ya || {})[i] !== c) { x.ya[i] = c; if (pinta(g, i, c)) algo = true; } } return algo;
  }
  // El puente de cristal: cada robot decide su salto con lo que ha visto. sabe[fila]: alguien ya la pasó
  function pasoPuente(g, T) {
    const x = g.x, k = g.d / 85, m = buenas(g.q); let algo = false;
    for (const i of vivos(g)) {
      const s = g.pu[i], c = deQue(i); if (!s || !g.r[i] || g.r[i][0] || T < s.t) continue; algo = true;
      if (s.va !== undefined) { // aterriza
        const fila = s.va, mal = fila < FILAS && s.lado !== m[fila]; s.va = undefined; if (fila >= FILAS) { pasa(g, i, T); continue; }
        if (mal) { const r = fila * 2 + s.lado; if (!x.ro.includes(r)) x.ro.push(r); s.cae++; x.bo[i] = [fila, Math.round(T), s.lado, 2]; s.f = -1; s.duda = 0; s.t = T + (3400 + g.azar() * 900) * k; if (s.cae > (c.listo > .7 ? 2 : 1)) fuera(g, i, T); continue; }
        g.sabe[fila] = 1; s.f = fila; s.duda = 0; s.t = T + (120 + g.azar() * 520 * (1.4 - c.rapido)) * k; continue;
      }
      const f = s.f + 1, visto = f >= FILAS || g.sabe[f] || x.ro.some(r => r >> 1 === f); if (Object.entries(g.pu).some(([o, q]) => +o !== i && !g.r[o]?.[0] && f < FILAS && (q.va === f || (q.va === undefined && q.f === f)))) { s.t = T + 260; continue; } // ya hay alguien en esa fila: espera
      if (!visto && !s.duda && g.azar() > c.valiente * .7) { s.duda = 1; x.bo[i] = [s.f, Math.round(T), s.lado || 0, 1]; s.t = T + (500 + g.azar() * 1500 * (1.2 - c.valiente)) * k; continue; }
      s.lado = f >= FILAS ? 0 : (visto && g.azar() < .86 + c.listo * .14) || g.azar() < c.listo * .6 ? m[f] : g.azar() < .5 ? 0 : 1; s.va = f; x.bo[i] = [f, Math.round(T + 200), s.lado, 0]; s.t = T + 780;
    } return algo;
  }
  // El carrusel: gira → corre → cierra, tres veces. c[id] es la casita de cada uno (−1: ninguna)
  const RONDAS = 3, DURA_G = { gira: 5500, corre: 12500, cierra: 3500 };
  const enCuarto = (g, c, solo) => Object.keys(g.x.c).map(Number).filter(i => g.x.c[i] === c && g.r[i] && g.r[i][0] !== 2 && (!solo || i < 0));
  function sorteaGrupos(g) {
    const x = g.x, H = g.jug.filter(i => !g.r[i][0]), B = mezcla(g, vivos(g).filter(i => !g.r[i][0])), cabe = n => { const r = Math.min(H.length, Math.floor(B.length / (n - 1))), h = H.length - r, b = B.length - r * (n - 1); return !h || Math.ceil(h / n) * n <= h + b; };
    const l = [2, 3, 4].filter(n => n !== x.N && cabe(n) && n <= H.length + B.length); x.N = l.length ? l[dado(g, l.length)] : 2; x.k++; x.c = {}; const q = mezcla(g, Array.from({ length: CUARTOS }, (_, i) => i)); let u = 0;
    for (let i = 0; i < H.length && B.length >= x.N - 1; i++) { for (let j = 0; j < x.N - 1; j++) x.c[B.pop()] = q[u]; u++; } while (B.length >= x.N && u < CUARTOS - 1) { for (let j = 0; j < x.N; j++) x.c[B.pop()] = q[u]; u++; } for (const i of B) x.c[i] = -1; for (const i of H) x.c[i] = -1;
  }
  function pasoGrupos(g, t) {
    const x = g.x, dur = m => DURA_G[m] * (g.corto ? .42 : 1); if (!x.h) x.h = t + dur('gira'); let cambio = false;
    if (x.m === 'corre') { // un robot cede el puesto si llega una persona, y los que sobran ayudan a completar cerca del final
      for (let c = 0; c < CUARTOS; c++) { const l = enCuarto(g, c), b = l.filter(i => i < 0), p = l.length - b.length; if (p && l.length > x.N && b.length) { x.c[b[0]] = -1; cambio = true; } }
      if (x.h - t < dur('corre') * .4) for (const i of vivos(g)) if (x.c[i] === -1 && g.r[i][0] !== 2) { const c = Array.from({ length: CUARTOS }, (_, k) => k).find(k => { const l = enCuarto(g, k); return l.length < x.N && l.some(j => j > 0); }); if (c !== undefined) { x.c[i] = c; cambio = true; } }
    }
    if (t < x.h) return cambio;
    if (x.m === 'gira') { sorteaGrupos(g); x.m = 'corre'; } else if (x.m === 'corre') { x.m = 'cierra'; const mal = Object.keys(x.c).map(Number).filter(i => x.c[i] < 0 || enCuarto(g, x.c[i]).length !== x.N); for (const i of mal) fuera(g, i, t - g.t0); }
    else { if (x.k >= RONDAS || !quien(g).some(i => g.r[i] && !g.r[i][0])) { tabla(g, t); return true; } x.m = 'gira'; x.c = {}; } x.h = t + dur(x.m); return true;
  }

  function paso(g, t) {
    const listos = g.jug.every(i => g.listos.includes(i)), dt = entre((t - g.ult) / 1000, 0, .5); g.ult = t;
    if (g.f === 'aviso') { if (listos && g.hasta - t > 3300) { g.hasta = t + 3300; return true; } if (t >= g.hasta) { juega(g, t); return true; } return false; }
    if (g.f === 'juega') {
      const T = t - g.t0, k = prueba(g); let algo = false; for (const i in g.b) if (g.r[i] && !g.r[i][0] && T >= g.b[i][1]) { g.b[i][0] === 1 ? pasa(g, +i, g.b[i][1]) : fuera(g, +i, g.b[i][1]); algo = true; }
      if (k === 'puente' && pasoPuente(g, T)) algo = true;
      if (k === 'pintura' && pasoPintura(g, T)) algo = true;
      if (k === 'cuerda' && pasoCuerda(g, dt, T)) algo = true; if (k === 'grupos') { if (pasoGrupos(g, t)) return true; }
      // Cuando todas las personas terminaron, queda un rato para mirar a los robots; con ⏭️ (todos) se pasa a lo que sigue
      if (k !== 'cuerda' && g.jug.every(i => g.r[i][0]) && !(k === 'grupos' && g.jug.some(i => g.r[i][0] === 1))) { const nadie = Object.values(g.r).every(q => q[0]), da = nadie || g.jug.every(i => g.salta.includes(i)) ? 2500 : g.mirando ? 1e9 : g.corto ? 5000 : 20000; g.mirando = 1; if (g.hasta - t > da) { g.hasta = t + da; algo = true; } if (k === 'grupos' && da === 2500 && g.x.h - t > 1200) { g.x.k = RONDAS; g.x.m = 'cierra'; g.x.h = t + 1200; } }
      if (t >= g.hasta && k !== 'grupos') { // lo que les faltaba a los robots se da por hecho
        for (const i in g.b) if (g.r[i] && !g.r[i][0]) g.b[i][0] === 1 ? pasa(g, +i, g.b[i][1]) : fuera(g, +i, g.b[i][1]); tabla(g, t); return true; } return algo;
    }
    if (g.f === 'tabla') { if (!listos && t < g.hasta) return false; if (g.i + 1 < ficha(g.id).n) aviso(g, t); else { g.f = 'podio'; g.listos = []; espera(g, t, 30000); } return true; }
    return t >= g.hasta || listos ? 'fin' : false;
  }
  // k: 1 = pasó, 2 = listo para seguir (v: número de prueba), 3 = queda fuera, 4 = jala (v: qué tan bien, 0 a 100), 6 = casita donde está, 7 = cristal que se rompió, 8 = fila que ya pasó (los robots miran y aprenden), 9 = ya terminó y quiere seguir, 10 = pinta una baldosa, 11 = puerta que escoge (0 o 1)
  function tocar(g, id, k, v) {
    if (!g.jug.includes(id) || !Number.isInteger(k) || !Number.isInteger(v)) return false; if (k === 2) { if (g.f === 'juega' || v !== g.i || g.listos.includes(id)) return false; g.listos.push(id); return true; }
    if (k === 11) { if (g.f !== 'tabla' || !g.op || g.op.length < 2 || (v !== 0 && v !== 1) || g.vo[id] !== undefined) return false; g.vo[id] = v; if (!g.listos.includes(id)) g.listos.push(id); return true; }
    if (k === 9 && g.f === 'juega' && g.r[id] && g.r[id][0] && !g.salta.includes(id)) { g.salta.push(id); return true; }
    if (g.f !== 'juega' || !g.r[id] || g.r[id][0]) return false; const T = g.ult - g.t0, p = prueba(g);
    if (k === 1 && !['cuerda', 'grupos', 'pintura'].includes(p) && T > 3000) { pasa(g, id, T); return true; } if (k === 3 && !['cuerda', 'grupos', 'pintura'].includes(p)) { fuera(g, id, T); return true; }
    if (k === 4 && p === 'cuerda' && v >= 0 && v <= 100) { const n = g.ult; g.jalo = g.jalo || {}; if (n - (g.jalo[id] || 0) < 350) return false; g.jalo[id] = n; g.x.fu[id] = entre(g.x.fu[id] + v * .42 - 8, 10, 100); return false; }
    if (k === 10 && p === 'pintura' && v >= 0 && v < LADO_P * LADO_P) { const n = g.ult; g.pin = g.pin || {}; const q = g.pin[id] = g.pin[id] || [n, 0]; if (n - q[0] > 1000) { q[0] = n; q[1] = 0; } return ++q[1] <= 12 && pinta(g, id, v, g.ay.includes(id) ? 1 : 0); }
    if (k === 6 && p === 'grupos' && g.x.m === 'corre' && v >= -1 && v < CUARTOS && g.x.c[id] !== v) { g.x.c[id] = v; return true; }
    if (k === 7 && p === 'puente' && v >= 0 && v < FILAS * 2 && !g.x.ro.includes(v) && buenas(g.q)[v >> 1] !== v % 2) { g.x.ro.push(v); return true; } if (k === 8 && p === 'puente' && v >= 0 && v < FILAS) g.sabe[v] = 1; return false;
  }
  function quitar(g, id) { for (const k of ['jug', 'listos', 'inv', 'salta']) g[k] = g[k].filter(i => i !== id); delete g.p[id]; delete g.r[id]; delete g.vo[id]; g.ay = (g.ay || []).filter(i => i !== id); if (g.x) { if (g.x.c) delete g.x.c[id]; if (g.x.A) { g.x.A = g.x.A.filter(i => i !== id); g.x.B = g.x.B.filter(i => i !== id); delete g.x.fu[id]; } } }
  function ver(g, id, t) {
    const x = g.x && { ...g.x, ...(g.x.h ? { h: Math.max(0, Math.round(g.x.h - t)) } : {}), ...(g.x.pos !== undefined ? { pos: Math.round(g.x.pos * 10) / 10, fu: undefined } : {}), ya: undefined, nb: undefined };
    return { j: g.id, ini: g.ini, f: g.f, i: g.i, p: prueba(g), q: g.q, so: g.so, ay: g.ay, ...(g.i === g.oro ? { oro: 1 } : {}), ...(g.f === 'tabla' && g.op ? { op: g.op, vo: g.vo } : {}), d: g.d || 0, s: Math.max(0, Math.ceil((g.hasta - t) / 1000)), e: g.f === 'juega' ? t - g.t0 : 0, l: todos(g).map(i => [i, g.p[i], ...(g.r[i] || [3, 0])]), b: g.b, x, li: g.listos, inv: g.inv, cai: Object.keys(g.cai).length, ...(g.f === 'podio' ? { o: orden(g) } : {}) };
  }
  return { PRUEBAS, SORPRESAS, TINTAS, LADO_C, LADO_P, rondasC, pisoC, sirveC, frutas, rutaP, cuantasP, TODAS, LISTA, ROBOTS, TOTAL, CUARTOS, FILAS, CAIDAS, RONDAS, DURA_G, ficha, suerte, luces, verde, buenas, pasadas, CARACTER, deQue, PISO, crear, paso, tocar, quitar, ver, orden, prueba, gano: () => true };
})();
if (typeof module !== 'undefined') module.exports = Torneo;

},
'js/reglas.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
'use strict';
// Las reglas de los juegos en familia. Las usa el servidor, que es el árbitro; el navegador solo lee la lista JUEGOS.
// Para un juego nuevo: una fila en JUEGOS, su función en PASOS (qué pasa cada 0,2 segundos) y cómo se ve, en familia.js.
const Reglas = (() => {
  const JUEGOS = [
    { id: 'j_estrella', ico: '⭐', nombre: 'Atrapa la estrella', dura: 180, texto: 'Lleva la estrella y suma puntos. ¡Los demás te la quitan si te alcanzan!' },
    { id: 'j_escondidas', ico: '🙈', nombre: 'Escondidas', dura: 200, texto: 'Uno cuenta y los demás se esconden. Al que encuentran, ayuda a buscar' },
    { id: 'j_tesoros', ico: '💎', nombre: 'Lluvia de tesoros', dura: 150, texto: 'Salen tesoros por todas partes. ¡Gana quien recoja más!' },
    { id: 'j_esquinas', ico: '🎨', nombre: 'Pinta las esquinas', dura: 150, texto: 'Pasa por las esquinas para pintarlas de tu color, también las de los demás' },
    { id: 'j_globos', ico: '🎈', nombre: 'Globos en equipo', dura: 150, equipo: true, texto: 'Todos juntos: revienten todos los globos antes de que se acabe el tiempo' },
    { id: 'j_semaforo', ico: '🚦', nombre: 'Luz verde, luz roja', dura: 120, texto: 'Con la luz verde muévete y suma. Con la roja, ¡quieto como estatua!' },
    { id: 'j_congela', ico: '🧊', nombre: 'Congelados', dura: 180, texto: 'Uno la lleva y congela. ¡Los demás descongelan a sus amigos tocándolos!' },
    { id: 'j_respuesta', ico: '🎯', nombre: 'Corre a la respuesta', dura: 160, texto: 'Lee la pregunta y corre hasta el círculo de la respuesta correcta' },
    { id: 'j_estaciones', ico: '🚂', nombre: 'Todos a bordo', dura: 180, equipo: true, texto: 'Lleguen todos juntos a cada estación antes de que se acabe el tiempo' },
    { id: 'j_letras', ico: '🔤', nombre: 'La palabra perdida', dura: 240, equipo: true, texto: 'Las letras se regaron por el mapa. ¡Recójanlas en orden!' },
    // Retos para pensar juntos (reto: true). Se juegan en pantalla, sin moverse, y se ven en retosfamilia.js
    { id: 'r_equipo', ico: '🤝', nombre: 'Todos piensan', reto: true, equipo: true, dura: 60, texto: 'La misma pregunta para todos. Hablen y escojan juntos la misma respuesta' },
    { id: 'r_memoria', ico: '📸', nombre: 'Memoria en equipo', reto: true, equipo: true, dura: 60, texto: 'Miren la fila de dibujos antes de que se esconda. ¿Quién se acuerda?' },
    { id: 'r_orden', ico: '🔢', nombre: 'En orden', reto: true, equipo: true, dura: 60, texto: 'Cada uno tiene un número. Toquen el botón del menor al mayor' },
    { id: 'r_igual', ico: '💞', nombre: '¿Pensamos igual?', reto: true, equipo: true, dura: 40, texto: 'Escojan lo mismo sin decirse nada. ¿Qué tanto se conocen?' },
    { id: 'r_pistas', ico: '🕵️', nombre: 'Detectives en equipo', reto: true, equipo: true, dura: 60, texto: 'Cada uno recibe una pista distinta. ¡Cuéntensela para descubrir quién fue!' },
    { id: 'r_suma', ico: '➕', nombre: 'Suma secreta', reto: true, equipo: true, dura: 75, texto: 'Cada uno pone un número. Entre todos tienen que llegar a la suma' },
    { id: 'r_saber', ico: '🏆', nombre: 'Gran concurso', reto: true, dura: 45, texto: 'Preguntas para cada uno según su nivel. Así juegan parejo grandes y chicos' }
  ];
  const CUENTA = 40, ficha = id => JUEGOS.find(q => q.id === id), PASO_C = 70, lado = i => (i - 3.5) * PASO_C;
  const MEGA = [[0, 60], [0, -110], [0, 180], [-150, 80], [-150, 160], [-270, -60], [-270, 20], [150, 60], [150, 130], [262, 80], [262, 150], [-100, 292], [110, 292], [-220, 292], [220, 292], [-80, -296], [90, -296], [200, -296], [-75, 150], [75, -20]];
  const dist = (a, x, z) => Math.hypot(a.x - x, a.z - z);
  // Un lugar en la calle (o en la Megapista) que no quede encima de otro
  function sitio(g, usados = []) {
    let q = null; for (let i = 0; i < 12; i++) { const n = () => lado(1 + Math.floor(g.azar() * 6)); q = g.ciudad === 'f_mega' ? MEGA[Math.floor(g.azar() * MEGA.length)] : g.azar() < .5 ? [n(), n() + 35] : [n() + 35, n()]; if (!usados.some(u => Math.hypot(u[1] - q[0], u[2] - q[1]) < 30)) break; } return q;
  }
  const llenar = (g, n) => { while (g.l.length < n) { const [x, z] = sitio(g, g.l); g.l.push([++g.k, x, z]); } };
  const suma = (g, id, n) => { g.p[id] = (g.p[id] || 0) + n; };
  const PALABRAS_F = [ // [dibujo, palabra] para La palabra perdida: primero cortas y luego largas
    [['🌙', 'LUNA'], ['🐱', 'GATO'], ['🏠', 'CASA'], ['🦆', 'PATO'], ['🌹', 'ROSA'], ['🐻', 'OSO'], ['🚢', 'BARCO'], ['☀️', 'SOL']],
    [['🐯', 'TIGRE'], ['🧀', 'QUESO'], ['🍇', 'UVAS'], ['👑', 'CORONA'], ['🚲', 'BICI'], ['🐴', 'CABALLO'], ['🌳', 'BOSQUE'], ['🐰', 'CONEJO']],
    [['🦋', 'MARIPOSA'], ['🐘', 'ELEFANTE'], ['🍓', 'FRESAS'], ['🐢', 'TORTUGA'], ['🚀', 'COHETE'], ['🌻', 'GIRASOL'], ['🌵', 'CACTUS'], ['🎈', 'GLOBOS']]
  ];
  // Letras de una palabra regadas por el mapa; w: [dibujo, palabra], i: cuántas llevan
  function ponerPalabra(g) { const l = PALABRAS_F[Math.min(2, g.n)], w = l[Math.floor(g.azar() * l.length)]; g.m = { w, i: 0 }; g.l = []; for (const c of w[1]) { const [x, z] = sitio(g, g.l); g.l.push([++g.k, x, z, c]); } }
  function ponerEstacion(g) { let q; const a = g.m; for (let i = 0; i < 20; i++) { q = sitio(g); if (!a || (Math.hypot(q[0] - a.x, q[1] - a.z) > 90 && Math.hypot(q[0] - a.x, q[1] - a.z) < 290)) break; } g.m = { x: q[0], z: q[1], a: [] }; }
  // Corre a la respuesta: una pregunta y un círculo por cada opción, cerca de donde están todos. La opción 0 es la buena
  function preguntar(g, l, t) {
    g.r = 0 | g.r; g.r++; const tipo = g.r % 2 ? 'verdad' : 'contrarios', n = tipo === 'verdad' ? 2 : 3, cx = l.length ? l.reduce((a, q) => a + q.x, 0) / l.length : 0, cz = l.length ? l.reduce((a, q) => a + q.z, 0) / l.length : 0; let z;
    if (g.ciudad === 'f_mega') { z = [...MEGA].sort((a, b) => Math.hypot(a[0] - cx, a[1] - cz) - Math.hypot(b[0] - cx, b[1] - cz)).slice(0, 5); z = mezcla(g, z).slice(0, n); }
    else { const c = v => lado(Math.max(1, Math.min(6, Math.round(v / PASO_C + 3.5)))), X = c(cx), Z = c(cz); z = mezcla(g, [[X - 35, Z], [X + 35, Z], [X, Z - 35], [X, Z + 35]]).slice(0, n); }
    g.m = { r: g.r, tipo, nivel: Math.min(3, Math.ceil(g.r / 2)), q: 1 + Math.floor(g.azar() * 1e6), z, fase: 'corre', hasta: t + (g.r === 1 ? 24000 : 19000), a: [] };
  }
  function otroLaLleva(g, l, t) { const ids = l.map(q => q.id).sort((a, b) => a - b), i = ids.findIndex(q => q > g.m.d); g.m = { d: ids[i < 0 ? 0 : i], h: [], hasta: t + 35000 }; g.libre = t + 4000; g.hielo = {}; }
  // ---------- Retos: rondas de pregunta y respuesta ----------
  const RONDAS = 6, META = 4, TIPOS = ['acertijos', 'verdad', 'contrarios', 'intruso', 'lectura'];
  const mezcla = (g, l) => l.map(v => [g.azar(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  function ronda(g, t) {
    g.r++; g.f = 'piensa'; g.v = {}; g.av = 0; g.ok = false; g.hasta = t + ficha(g.id).dura * 1000; const nivel = Math.ceil(g.r / 2), n = Object.keys(g.p).length, dado = k => Math.floor(g.azar() * k); g.q = { nivel, s: 1 + dado(1e6) };
    if (g.id === 'r_equipo' || g.id === 'r_saber') { g.q.tipo = g.tipos[(g.r - 1) % 5]; if (g.r > 5) g.q.s = g.s1 + 1; else if (g.r === 1) g.s1 = g.q.s; } // el tipo que se repite no trae la misma pregunta
    if (g.id === 'r_pistas') { // cada sospechoso falso se descarta con una sola pista: hacen falta todas
      const T = [4, 3, 3], b = T.map(dado), otro = (q, i) => q.map((v, k) => k === i ? (v + 1 + dado(T[i] - 1)) % T[i] : v), op = [b, otro(b, 0), otro(b, 1), otro(b, 2)]; for (let k = 0; op.length < 3 + nivel && k < 40; k++) { const q = otro(otro(b, dado(3)), dado(3)); if (!op.some(o => o.join() === q.join())) op.push(q); } g.q.op = op;
    }
    if (g.id === 'r_suma') ponerSuma(g, n);
    if (g.id === 'r_orden') { // un número distinto para cada uno; en las últimas rondas hay que sumar primero
      const tope = [20, 100, 60][nivel - 1], u = new Set(); while (u.size < n) u.add(3 + dado(tope - 2)); const l = [...u]; g.q.falla = 0; g.q.m = Object.fromEntries(Object.keys(g.p).map((id, i) => { const v = l[i], a = 1 + dado(v - 1); return [id, [v, nivel > 2 ? `${a} + ${v - a}` : String(v)]]; }));
    }
  }
  // La suma sale de números que sí se pueden poner: uno por jugador, del 1 al 9. Más difícil: sin repetir y con un número prohibido
  function ponerSuma(g, n) { const l = mezcla(g, [1, 2, 3, 4, 5, 6, 7, 8, 9]); g.q.n = n; g.q.dif = g.q.nivel > 1; g.q.no = g.q.nivel > 2 ? l[8] : 0; g.q.meta = l.slice(0, n).reduce((a, v) => a + v, 0); }
  function pasoReto(g, l, t) {
    if (g.f === 'muestra') { if (t < g.hasta) return false; if (g.r >= RONDAS) { g.fin = 0; return true; } ronda(g, t); return true; }
    if (g.id === 'r_suma' && l.length > 1 && l.length !== g.q.n) { ponerSuma(g, l.length); g.v = {}; g.av = 'sale'; g.hasta = Math.max(g.hasta, t + 30000); return true; } // alguien se fue: otra suma para los que quedan
    const ids = l.map(q => q.id), v = ids.map(i => g.v[i]), todos = ids.length > 0 && v.every(Boolean), tarde = t >= g.hasta; let acaba = tarde, ok = false;
    if (g.id === 'r_igual') { if (todos) acaba = true; if (acaba) { const c = {}; for (const q of v) if (q) c[q[0]] = (c[q[0]] || 0) + 1; const m = Math.max(0, ...Object.values(c)); ok = ids.length > 1 && m >= (ids.length < 4 ? ids.length : Math.ceil(ids.length * .6)); g.q.van = +Object.keys(c).find(k => c[k] === m) || 0; } }
    else if (g.id === 'r_orden') { ok = todos; acaba = todos || tarde || g.q.falla > 2; }
    else if (g.id === 'r_saber') { if (todos) acaba = true; if (acaba) for (const i of ids) if (g.v[i] && g.v[i][0] === 0) suma(g, i, 10); }
    else if (g.id === 'r_suma') {
      if (todos && v.every(q => q[1])) { const n = v.map(q => q[0]), s = n.reduce((a, b) => a + b, 0), rep = g.q.dif && new Set(n).size < n.length, no = g.q.no && n.includes(g.q.no); ok = s === g.q.meta && !rep && !no; if (ok) acaba = true; else { g.av = no ? 'no' : rep ? 'rep' : s; for (const q of v) q[1] = 0; if (!acaba) return true; } }
    } else if (todos && v.every(q => q[0] === v[0][0])) { acaba = true; ok = v[0][0] === 0; }
    if (!acaba) return false; g.ok = ok; if (ok) { g.b++; for (const i of ids) suma(g, i, 1); } g.f = 'muestra'; g.hasta = t + g.pausa; return true;
  }
  function tocarOrden(g, id) { // ¿era el menor de los que faltan? Si no, se empieza otra vez
    if (g.v[id] || !g.q.m[id]) return false; const faltan = Object.keys(g.p).filter(i => !g.v[i] && g.q.m[i]).map(i => g.q.m[i][0]); if (g.q.m[id][0] === Math.min(...faltan)) { g.v[id] = [Object.keys(g.v).length + 1, 1]; g.av = 0; } else { g.v = {}; g.q.falla++; g.av = id; } return true;
  }
  // Respuesta de un jugador: v es la opción (la 0 es la buena) o, en la suma, su número; l dice si ya está listo
  function votar(g, id, r, v, l) { if (!ficha(g.id).reto || !(id in g.p) || g.f !== 'piensa' || r !== g.r || !Number.isInteger(v) || v < 0 || v > 9 || (g.id === 'r_suma' && v < 1) || (g.id === 'r_saber' && g.v[id])) return false; if (g.id === 'r_orden') return tocarOrden(g, id); g.v[id] = [v, l ? 1 : 0]; return true; }
  function crear(id, jug, ciudad, ahora, azar = Math.random, dura = 0, antes = 0) {
    const f = ficha(id); if (!f) return null; const seg = dura || f.dura, g = { id, ciudad, azar, ini: ahora, fin: ahora + seg * 1000, k: 0, l: [], p: Object.fromEntries(jug.map(i => [i, 0])), solo: 0 };
    if (f.reto) { g.fin = ahora + 36e5; g.r = 0; g.b = 0; g.pausa = dura ? 1500 : 7000; g.tipos = mezcla(g, TIPOS); ronda(g, ahora); }
    if (id === 'j_estrella') { g.dueno = 0; g.libre = 0; [g.x, g.z] = sitio(g); }
    if (id === 'j_tesoros') llenar(g, Math.min(9, 4 + jug.length));
    if (id === 'j_globos') { g.meta = 8 + jug.length * 6; g.n = 0; llenar(g, Math.min(9, 4 + jug.length)); }
    if (id === 'j_letras') { g.meta = 3; g.n = 0; ponerPalabra(g); }
    if (id === 'j_estaciones') { g.meta = 6; g.n = 0; ponerEstacion(g); }
    if (id === 'j_semaforo') { g.m = { luz: 'verde', hasta: ahora + 7000, mal: [] }; g.u = {}; g.pena = {}; }
    if (id === 'j_congela') { g.m = { d: 0 }; otroLaLleva(g, mezcla(g, jug).slice(0, 1).map(i => ({ id: i })), ahora); }
    if (id === 'j_respuesta') g.m = { fase: 'nada', hasta: ahora + 1500, z: [], a: [] };
    if (id === 'j_esquinas') { g.c = {}; g.en = {}; } // en: la esquina donde está cada uno; pinta al llegar, no por quedarse
    if (CREA[id]) CREA[id](g, jug, ahora);
    if (id === 'j_escondidas') { const otros = jug.filter(i => i !== antes); g.buscan = [otros[Math.floor(azar() * otros.length)]]; g.primero = g.buscan[0]; g.sale = ahora + Math.min(CUENTA, seg * .3) * 1000; }
    return g;
  }
  const CREA = {}, PASOS = {
    j_estrella(g, l, t) {
      const d = l.find(q => q.id === g.dueno); if (g.dueno && !d) { g.dueno = 0; [g.x, g.z] = sitio(g); return true; }
      const toma = q => { g.dueno = q.id; g.libre = t + 3500; return true; }; if (!d) { const q = l.find(o => dist(o, g.x, g.z) < 6.5); return !!q && toma(q); }
      suma(g, d.id, .2); if (t > g.libre) { const q = l.find(o => o !== d && dist(o, d.x, d.z) < 6 && Math.abs(o.y - d.y) < 6); if (q) return toma(q); } return false;
    },
    j_tesoros(g, l) { let hay = false; g.l = g.l.filter(([, x, z]) => { const q = l.find(o => dist(o, x, z) < 5.5); if (q) { suma(g, q.id, 1); hay = true; } return !q; }); if (hay) llenar(g, Math.min(9, 4 + Object.keys(g.p).length)); return hay; },
    j_globos(g, l) { let hay = false; g.l = g.l.filter(([, x, z]) => { const q = l.find(o => dist(o, x, z) < 5.5); if (q) { suma(g, q.id, 1); g.n++; hay = true; } return !q; }); if (hay) llenar(g, Math.min(9, 4 + Object.keys(g.p).length, g.meta - g.n)); if (g.n >= g.meta) g.fin = 0; return hay; },
    j_esquinas(g, l) {
      let hay = false; for (const q of l) { const i = Math.round(q.x / PASO_C + 3.5), j = Math.round(q.z / PASO_C + 3.5); if (i < 0 || j < 0 || i > 7 || j > 7 || dist(q, lado(i), lado(j)) > 10) { g.en[q.id] = -1; continue; } const k = i * 8 + j; if (g.en[q.id] === k) continue; g.en[q.id] = k; if (g.c[k] !== q.id) { g.c[k] = q.id; hay = true; } }
      if (hay) { for (const id of Object.keys(g.p)) g.p[id] = 0; for (const id of Object.values(g.c)) if (id in g.p) g.p[id]++; } return hay;
    },
    j_letras(g, l) {
      const s = g.m.w[1][g.m.i], k = g.l.findIndex(m => m[3] === s && l.some(q => dist(q, m[1], m[2]) < 6)); if (k < 0) return false; const m = g.l.splice(k, 1)[0]; suma(g, l.find(q => dist(q, m[1], m[2]) < 6).id, 1);
      if (++g.m.i >= g.m.w[1].length) { g.n++; if (g.n >= g.meta) g.fin = 0; else ponerPalabra(g); } return true;
    },
    j_estaciones(g, l) { // solo cuenta cuando están todos
      const a = l.filter(q => dist(q, g.m.x, g.m.z) < 12).map(q => q.id), hay = a.join() !== g.m.a.join(); g.m.a = a; if (!l.length || a.length < l.length) return hay; g.n++; for (const i of a) suma(g, i, 1); if (g.n >= g.meta) g.fin = 0; else ponerEstacion(g); return true;
    },
    j_semaforo(g, l, t) {
      const m = g.m; let hay = false; if (t >= m.hasta) { m.luz = { verde: 'amarilla', amarilla: 'roja', roja: 'verde' }[m.luz]; m.hasta = t + (m.luz === 'verde' ? 4000 + g.azar() * 5000 : m.luz === 'amarilla' ? 2000 : 4000); m.mal = []; g.desde = t; hay = true; }
      for (const q of l) { const u = g.u[q.id], d = u ? Math.hypot(q.x - u[0], q.z - u[1]) : 0; g.u[q.id] = [q.x, q.z]; if (d > 20) continue; // apareció en otro lado: no cuenta
        if (m.luz !== 'roja') suma(g, q.id, Math.min(d, 1.8) / 10); else if (d > .5 && t - g.desde > 900 && !(g.pena[q.id] > t)) { g.pena[q.id] = t + 2000; g.p[q.id] = Math.max(0, g.p[q.id] - 5); m.mal = [...m.mal.filter(i => i !== q.id), q.id]; hay = true; } } return hay;
    },
    j_congela(g, l, t) {
      const m = g.m; if (!l.length) return false; const d = l.find(q => q.id === m.d), libres = l.filter(q => q.id !== m.d && !m.h.includes(q.id)); if (!d || t >= m.hasta || (l.length > 1 && !libres.length)) { if (d && !libres.length && l.length > 1) suma(g, m.d, 10); otroLaLleva(g, l, t); return true; }
      let hay = false; for (const q of libres) { suma(g, q.id, .2); if (t > g.libre && !(g.hielo[q.id] > t) && dist(q, d.x, d.z) < 6 && Math.abs(q.y - d.y) < 6) { m.h.push(q.id); g.hielo[q.id] = t + 1500; suma(g, d.id, 5); hay = true; continue; }
        for (const o of l) if (m.h.includes(o.id) && o !== q && !(g.hielo[o.id] > t) && dist(q, o.x, o.z) < 5.5 && !m.h.includes(q.id)) { m.h = m.h.filter(i => i !== o.id); g.hielo[o.id] = t + 3000; suma(g, q.id, 8); hay = true; } } return hay;
    },
    j_respuesta(g, l, t) {
      const m = g.m; if (m.fase === 'nada') { if (t < m.hasta) return false; preguntar(g, l, t); return true; } const en = i => l.filter(q => m.z[i] && dist(q, ...m.z[i]) < 10).map(q => q.id);
      if (m.fase === 'corre') { const a = m.z.flatMap((_, i) => en(i).map(id => [id, i])), hay = String(a) !== String(m.a); m.a = a; if (t < m.hasta) return hay; m.fase = 'mira'; m.hasta = t + 5000; for (const [id, i] of a) if (!i) suma(g, id, 10); return true; }
      if (t < m.hasta) return false; preguntar(g, l, t); return true;
    },
    j_escondidas(g, l, t) {
      let hay = false; if (!g.buscan.length && l[0]) { g.buscan.push(l[0].id); hay = true; } if (t < g.sale) return hay; if (!l.some(q => g.buscan.includes(q.id))) { const q = l[0]; if (q) { g.buscan.push(q.id); hay = true; } } // el que buscaba se fue
      for (const q of l) { if (g.buscan.includes(q.id)) continue; suma(g, q.id, .2); const b = l.find(o => g.buscan.includes(o.id) && dist(o, q.x, q.z) < 7.5 && Math.abs(o.y - q.y) < 8); if (b) { g.buscan.push(q.id); suma(g, b.id, 25); g.hallado = [b.id, q.id]; hay = true; } }
      if (l.length > 1 && l.every(q => g.buscan.includes(q.id))) g.fin = 0; return hay;
    }
  };
  // l = los que están jugando y en su lugar: [{ id, x, y, z, pas }]. Devuelve 'fin', true (algo cambió) o false
  function paso(g, l, t) { g.solo = l.length > 1 ? 0 : g.solo || t; const hay = (PASOS[g.id] || pasoReto)(g, l.filter(q => !q.pas), t); return t >= g.fin || (g.solo && t - g.solo > 20000) ? 'fin' : hay; }
  function ver(g, t) {
    if (g.f) return { j: g.id, ini: g.ini, r: g.r, n: RONDAS, f: g.f, s: Math.max(0, Math.ceil((g.hasta - t) / 1000)), q: g.q, v: Object.entries(g.v).map(([id, q]) => [+id, ...q]), av: g.av, ok: g.ok, b: g.b, meta: META, p: Object.entries(g.p).map(([id, n]) => [+id, n]) };
    const m = { j: g.id, c: g.ciudad, s: Math.max(0, Math.ceil((g.fin - t) / 1000)), p: Object.entries(g.p).map(([id, n]) => [+id, Math.floor(n)]) };
    if (g.id === 'j_estrella') Object.assign(m, { d: g.dueno, x: g.x, z: g.z }); if (g.l.length) m.l = g.l; if (g.meta) Object.assign(m, { n: g.n, meta: g.meta }); if (g.c) m.q = Object.entries(g.c).map(([k, id]) => [+k, id]);
    if (g.m) m.m = { ...g.m, s: g.m.hasta ? Math.max(0, Math.ceil((g.m.hasta - t) / 1000)) : 0 };
    if (g.buscan) Object.assign(m, { b: g.buscan, cuenta: Math.max(0, Math.ceil((g.sale - t) / 1000)), h: g.hallado }); return m;
  }
  const quitar = (g, id) => { delete g.p[id]; if (g.m && g.m.d === id && g.id === 'e_antorcha') g.m.d = 0; if (g.v) delete g.v[id]; if (g.dueno === id) { g.dueno = 0; [g.x, g.z] = sitio(g); } if (g.buscan) g.buscan = g.buscan.filter(i => i !== id); if (g.m && g.m.h) g.m.h = g.m.h.filter(i => i !== id); if (g.c) for (const k of Object.keys(g.c)) if (g.c[k] === id) delete g.c[k]; };
  return {
    ayudas: { lado, sitio, suma, dist }, sumar(filas, crea, pasos) { JUEGOS.push(...filas); Object.assign(CREA, crea); Object.assign(PASOS, pasos); }, // otros archivos agregan juegos (robots.js)
    JUEGOS, PALABRAS_F, ficha, lado, crear, paso, ver, quitar, votar, gano: g => ficha(g.id).robots ? g.n >= g.meta || g.n >= g.m.rn : g.f ? !ficha(g.id).equipo || g.b >= META : !g.meta || g.n >= g.meta };
})();
if (typeof module !== 'undefined') module.exports = Reglas;

},
'js/trivia.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
'use strict';
// 💡 El árbitro de la Gran Trivia: rondas, tiempos, puntos, rachas, comodines, equipos y premio. Lo usan el servidor (con amigos) y el teléfono (jugando solo).
// Las preguntas están en preguntas.js y cómo se ve, en concurso.js. Una dificultad o una duración nueva es una fila en NIVELES o en DURAS.
// La respuesta correcta y lo que escogió cada uno solo viajan cuando ya se acabó el tiempo.
const Trivia = (() => {
  const nodo = typeof module !== 'undefined', reglas = nodo ? require('js/reglas.js') : Reglas, P = nodo ? require('js/preguntas.js') : Preguntas, rivales = () => (nodo ? require('js/desafios.js') : Desafios).RIVALES, ID = 'd_trivia';
  const NIVELES = [ // [id, dibujo, nombre, para quién, segundos por pregunta, monedas por pregunta para quien gana]
    ['facil', '🌱', 'Fácil', 'Para empezar', 22, 10], ['medio', '⭐', 'Medio', 'Para pensar', 20, 16], ['dificil', '🔥', 'Difícil', 'Para los que saben', 20, 24], ['experto', '👑', 'Experto', '¡Todo un reto!', 22, 34]
  ];
  const DURAS = [['corta', '⚡', 'Corta', 8], ['normal', '🎯', 'Normal', 12], ['larga', '🏆', 'Larga', 20]], MODOS = [['versus', '⚔️', 'Todos contra todos', 'Cada quien suma sus puntos'], ['equipos', '🔴🔵', 'Rojos contra azules', 'Se arman dos equipos'], ['juntos', '🤝', 'Juntos contra robots', 'Todos en el mismo equipo']];
  // Comodines: uno de cada uno por partida. mitad: quita dos falsas. otra: si falla, puede intentar otra vez. doble: esa pregunta vale el doble
  const COMODINES = [['mitad', '✂️', 'Mitad'], ['otra', '🛡️', 'Otra vez'], ['doble', '✨', 'Doble']], SEGURO = [['😌', 'Tranquilo', 1], ['😎', 'Seguro', 2], ['🤩', 'Segurísimo', 3]];
  // Las rondas especiales. Cada cuatro preguntas hay tabla y cambia la ronda
  const RONDAS = { normal: ['🎡', 'Ronda de la ruleta', 'La ruleta escoge la materia', 1, 1], rayo: ['⚡', 'Ronda relámpago', 'Hay menos tiempo, ¡y vale más!', .6, 1.5], doble: ['💰', 'Ronda dorada', '¡Todo vale el doble!', 1, 2], dibujo: ['🖼️', 'Ronda de dibujos', 'Mira bien el dibujo antes de responder', 1, 1] };
  const BASE = 100, RAPIDO = 50, RACHA = [0, 0, 10, 20, 30, 40, 50], CADA = 4;
  reglas.JUEGOS.push({ id: ID, ico: '💡', nombre: 'Gran Trivia', texto: 'Preguntas de todas las materias. ¡Gana el que más sume!', color: 0xffc21a, olim: true, trivia: true, dura: 600 });
  const entre = (v, a, b) => Math.max(a, Math.min(b, v)), de = (T, id, def) => Math.max(0, T.findIndex(q => q[0] === id)) || (T.some(q => q[0] === id) ? 0 : def);
  // Lo que se escogió antes de jugar: ['facil', 'normal', 'versus', 'todas']. Todo lo que no se entienda queda en lo normal
  function opciones(l) { l = Array.isArray(l) ? l : []; return { n: de(NIVELES, l[0], 0), d: de(DURAS, l[1], 1), modo: MODOS.some(q => q[0] === l[2]) ? l[2] : 'versus', mat: P.materia(l[3]) ? l[3] : 'todas' }; }
  const quien = g => [...g.jug, ...g.riv.map(r => r.id)], recientes = new Set(); // en el servidor: para no repetir entre partidas
  const revuelve = (l, z) => l.map(q => [z(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]);

  // corto: segundos por pregunta (solo en las pruebas). nivel: qué tan buenos son los robots (0 a 4)
  function crear(id, jug, t, azar = Math.random, corto = 0, op = [], nivel = 2, vistas = recientes) {
    if (id !== ID || !jug.length) return null; const o = opciones(op), N = DURAS[o.d][3]; if (vistas === recientes && recientes.size > 330) recientes.clear();
    // Cuántos robots: jugando cada quien por su lado, hasta completar cuatro. En equipos, para que los dos tengan los mismos
    const n = jug.length, modo = o.modo === 'juntos' && n < 2 ? 'equipos' : o.modo, robots = modo === 'versus' ? Math.max(0, 4 - n) : modo === 'juntos' ? Math.max(2, n) : n < 4 ? 4 - n : n % 2, T = rivales().length, nombres = revuelve(Array.from({ length: T }, (_, i) => i), azar);
    const g = { id, olim: true, trivia: true, o, modo, N, jug: [...jug], azar, corto, vistas, ini: t, i: -1, nivel: entre(Math.floor(nivel) || 0, 0, 4), riv: Array.from({ length: Math.min(robots, 8) }, (_, k) => ({ id: -1 - nombres[k % T] - (k >= T ? T : 0), extra: [.08, 0, -.1][k % 3] })), p: {}, bien: {}, racha: {}, mejor: {}, com: {}, eq: {}, listos: [], r: {} };
    for (const q of quien(g)) { g.p[q] = g.bien[q] = g.racha[q] = g.mejor[q] = g.com[q] = 0; }
    if (modo === 'juntos') { for (const q of g.jug) g.eq[q] = 0; for (const r of g.riv) g.eq[r.id] = 1; } else if (modo === 'equipos') { const l = revuelve(g.jug, azar), a = [0, 0]; for (const q of l) { const e = a[0] <= a[1] ? 0 : 1; g.eq[q] = e; a[e]++; } for (const r of g.riv) { const e = a[0] <= a[1] ? 0 : 1; g.eq[r.id] = e; a[e]++; } }
    // Qué materia toca en cada pregunta: pasan todas antes de repetir. Y qué ronda es cada grupo de cuatro
    const m = []; while (m.length < N) m.push(...revuelve(P.MATERIAS.map(q => q[0]), azar)); g.mat = o.mat === 'todas' ? m.slice(0, N) : Array(N).fill(o.mat);
    const R = Math.ceil(N / CADA), medio = revuelve(['rayo', 'dibujo', 'normal'], azar); g.ron = Array.from({ length: R }, (_, i) => i === 0 ? 'normal' : i === R - 1 ? 'doble' : medio[(i - 1) % 3]);
    g.f = 'aviso'; g.hasta = t + 15000 * (corto ? .4 : 1); g.fin = t + 9e6; return g;
  }
  const ronda = g => g.ron[Math.floor(Math.max(0, g.i) / CADA)], final = g => g.i === g.N - 1, pon = (g, f, t, ms) => { g.f = f; g.listos = []; g.t0 = t; g.hasta = t + ms * (g.corto ? .5 : 1); };
  function gira(g, t) { // la ruleta escoge la materia y se prepara la pregunta
    g.i++; g.r = {}; g.q = null; const R = ronda(g), n = g.o.n + 1; let m = g.mat[g.i]; if (R === 'dibujo' && g.o.mat === 'todas') m = g.azar() < .5 ? 'geo' : g.i % 2 ? 'ingles' : 'geo';
    for (let k = 0; k < 14; k++) { const q = P.saca(m, n, g.azar, g.vistas); g.q = q; if (R !== 'dibujo' || q.img || g.o.mat !== 'todas') break; }
    const mal = revuelve([0, 1, 2, 3].filter(k => k !== g.q.ok), g.azar); g.fuera = mal.slice(0, 2); for (const id of quien(g)) g.r[id] = { v: -1, ms: 0, va: 1, mitad: 0, doble: 0, otra: 0, no: -1, g: 0 }; pon(g, 'ruleta', t, 3200);
  }
  function pregunta(g, t) {
    const seg = g.corto || NIVELES[g.o.n][4] * RONDAS[ronda(g)][3] + Math.max(0, g.q.t.length - 50) * .07; g.seg = seg; g.f = 'pregunta'; g.listos = []; g.t0 = t; g.hasta = t + seg * 1000;
    const sabe = [.42, .52, .62, .72, .82][g.nivel] - g.o.n * .03; for (const r of g.riv) { r.t = t + seg * 1000 * (.25 + g.azar() * .5); r.v = g.azar() < sabe + r.extra ? g.q.ok : revuelve([0, 1, 2, 3].filter(k => k !== g.q.ok), g.azar)[0]; }
  }
  function responde(g, id, v, t) { const r = g.r[id]; if (r.v >= 0) return false; if (v !== g.q.ok && r.otra === 1) { r.otra = 2; r.no = v; return true; } r.v = v; r.ms = t - g.t0; return true; }
  function califica(g, t) {
    const X = RONDAS[ronda(g)][4]; for (const id of quien(g)) {
      const r = g.r[id]; if (r.v === g.q.ok) { const k = g.racha[id] = g.racha[id] + 1; g.mejor[id] = Math.max(g.mejor[id], k); g.bien[id]++; r.g = Math.round((BASE + RAPIDO * entre(1 - r.ms / (g.seg * 1000), 0, 1) * (r.no >= 0 ? 0 : 1) + RACHA[Math.min(6, k)]) * X * (r.doble ? 2 : 1) * (final(g) ? r.va : 1)); }
      else { g.racha[id] = 0; r.g = final(g) && r.va > 1 ? -Math.min(g.p[id], (r.va - 1) * BASE) : 0; } g.p[id] += r.g;
    } pon(g, 'respuesta', t, g.q.dato ? 7000 : 5200);
  }
  const suma = g => { const s = [0, 0]; for (const id of quien(g)) if (g.eq[id] >= 0) s[g.eq[id]] += g.p[id]; return s; };
  // Orden final. En equipos van primero los del equipo que ganó
  const orden = g => { const s = suma(g), eq = g.modo !== 'versus'; return quien(g).sort((a, b) => (eq ? s[g.eq[b]] - s[g.eq[a]] || g.eq[a] - g.eq[b] : 0) || g.p[b] - g.p[a] || g.bien[b] - g.bien[a]).map(id => [id, g.p[id]]); };
  function paso(g, t) {
    const todos = g.jug.every(i => g.listos.includes(i));
    if (g.f === 'aviso' || g.f === 'tabla') { if (todos && g.hasta - t > 900) { g.hasta = t + 900; return true; } if (t < g.hasta) return false; sigue(g, t); return true; }
    if (g.f === 'ruleta') { if (t < g.hasta) return false; if (final(g)) pon(g, 'seguro', t, 11000); else pregunta(g, t); return true; }
    if (g.f === 'seguro') { if (todos && g.hasta - t > 700) { g.hasta = t + 700; return true; } if (t < g.hasta) return false; for (const r of g.riv) g.r[r.id].va = 1 + Math.floor(g.azar() * 3); pregunta(g, t); return true; }
    if (g.f === 'pregunta') {
      let c = false; for (const r of g.riv) if (g.r[r.id].v < 0 && t >= r.t) { responde(g, r.id, r.v, t); c = true; } const ya = g.jug.every(i => g.r[i].v >= 0); if (ya && g.hasta - t > 700) { for (const r of g.riv) if (g.r[r.id].v < 0) responde(g, r.id, r.v, Math.round(Math.max(t, r.t))); g.hasta = t + 700; c = true; } // si ya respondieron todos no hay que esperar
      if (t >= g.hasta) { califica(g, t); return true; } return c;
    }
    if (g.f === 'respuesta') { if (todos && t - g.t0 > 1200) g.hasta = Math.min(g.hasta, t); if (t < g.hasta) return false; if (final(g)) { pon(g, 'podio', t, 30000); g.hasta = t + 30000; } else if ((g.i + 1) % CADA === 0) pon(g, 'tabla', t, 9000); else gira(g, t); return true; }
    return t >= g.hasta ? 'fin' : false;
  }
  const sigue = (g, t) => gira(g, t);
  // k: 1 = respuesta (0 a 3), 2 = listo para seguir, 3 = comodín (0 a 2), 4 = qué tan seguro está en la última (0 a 2)
  function tocar(g, id, k, v, t = Date.now()) {
    if (!g.jug.includes(id) || !Number.isInteger(k) || !Number.isInteger(v) || v < 0) return false;
    if (k === 2) { if (!['aviso', 'tabla', 'respuesta'].includes(g.f) || v !== Math.max(0, g.i) || g.listos.includes(id)) return false; g.listos.push(id); return true; }
    if (k === 4) { if (g.f !== 'seguro' || v > 2 || g.listos.includes(id)) return false; g.r[id].va = SEGURO[v][2]; g.listos.push(id); return true; }
    if (g.f !== 'pregunta' || t >= g.hasta || g.r[id].v >= 0) return false;
    if (k === 1) { if (v > 3 || v === g.r[id].no || (g.r[id].mitad && g.fuera.includes(v))) return false; return responde(g, id, v, t); }
    if (k === 3) { if (v > 2 || g.com[id] & 1 << v) return false; g.com[id] |= 1 << v; g.r[id][COMODINES[v][0]] = 1; return true; }
    return false;
  }
  function quitar(g, id) { // en equipos, un robot sigue por quien se fue: así el equipo no pierde sus puntos
    if (!g.jug.includes(id)) return; g.jug = g.jug.filter(i => i !== id); g.listos = g.listos.filter(i => i !== id); const T = rivales().length;
    if (g.modo !== 'versus' && g.jug.length) { let n = -1; while (g.riv.some(r => r.id === n)) n--; if (n >= -2 * T) { g.riv.push({ id: n, extra: 0, t: 0, v: g.q ? g.q.ok : 0 }); for (const k of ['p', 'bien', 'racha', 'mejor', 'com', 'eq', 'r']) if (g[k][id] !== undefined) g[k][n] = g[k][id]; } }
    for (const k of ['p', 'bien', 'racha', 'mejor', 'com', 'eq', 'r']) delete g[k][id];
  }
  // Cuánto gana cada uno. El primero (o el equipo que gana) se lleva todo; los demás, una parte. Quien no responde casi nada recibe menos
  function premio(o, gano, puesto, bien, solo) { const N = DURAS[o.d][3], tope = N * NIVELES[o.n][5], k = gano ? 1 : [0, .55, .4, .3][Math.min(3, puesto)] || .3; return Math.max(5, Math.round(tope * k * (.35 + .65 * Math.min(1, bien / N * 1.35)) * (solo ? .8 : 1))); }
  // Cada jugador: [id, puntos, equipo, racha, comodines usados, ya respondió, aciertos, …y al calificar: lo que escogió, lo que ganó]
  function ver(g, id, t) {
    const fin = g.f === 'respuesta' || g.f === 'podio' || (g.f === 'tabla'), hay = g.q && g.f !== 'aviso', p = g.f === 'pregunta' || g.f === 'respuesta';
    return { j: g.id, ini: g.ini, f: g.f, i: g.i, n: g.N, o: [NIVELES[g.o.n][0], DURAS[g.o.d][0], g.modo, g.o.mat], ro: ronda(g), rs: g.ron[Math.floor(Math.max(0, g.i) / CADA) + 1] || '', s: Math.max(0, Math.ceil((g.hasta - t) / 1000)), ms: Math.max(0, Math.round(g.hasta - t)), seg: g.f === 'pregunta' ? g.seg : 0, li: g.listos,
      ...(hay ? { m: g.q.m } : {}), ...(p ? { q: { t: g.q.t, img: g.q.img, o: g.q.o }, x: g.fuera } : {}), ...(g.f === 'respuesta' ? { ok: g.q.ok, dato: g.q.dato } : {}), ...(g.modo !== 'versus' ? { e: suma(g) } : {}),
      l: quien(g).map(i => { const r = g.r[i]; return [i, g.p[i], g.eq[i] ?? -1, g.racha[i], g.com[i], r ? (r.v >= 0 ? 1 : 0) : 0, g.bien[i], ...(p && r ? [[r.mitad, r.otra, r.doble, r.no, r.va], ...(fin ? [r.v, r.g] : [])] : [])]; }), ...(g.f === 'podio' ? { or: orden(g), mj: quien(g).map(i => [i, g.mejor[i]]) } : {}) };
  }
  return { ID, NIVELES, DURAS, MODOS, COMODINES, SEGURO, RONDAS, CADA, opciones, crear, paso, tocar, quitar, ver, orden, suma, premio, gano: () => true };
})();
if (typeof module !== 'undefined') module.exports = Trivia;

},
'js/desafios.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
'use strict';
// 🏅 Desafíos: competencias de varias pruebas que terminan en un podio con medallas. Este archivo es el árbitro: lleva las etapas, los puntos y a los rivales.
// Lo usan el servidor (cuando se juega con amigos) y el teléfono (cuando se juega solo). Cómo se ve y se juega cada prueba está en olimpo.js.
// Para un desafío nuevo: una fila en LISTA con sus pruebas. Para una prueba nueva: una fila en PRUEBAS y su función en JUEGA (olimpo.js).
const Desafios = (() => {
  const reglas = typeof module !== 'undefined' ? require('js/reglas.js') : Reglas, coma = (n, d = 1) => n.toFixed(d).replace('.', ',');
  // dura: segundos para jugar. corre: [muy rápido, muy lento] si lo que vale es el tiempo. marca: cómo se dice el resultado (de 0 a 1000)
  const pts = s => `${Math.round(s)} puntos`, PRUEBAS = {
    cien: { ico: '🏃', nombre: '100 metros', como: 'Toca 👈 y 👉, uno y otro, ¡lo más rápido que puedas!', dura: 40, corre: [11, 34] },
    salto: { ico: '🦘', nombre: 'Salto largo', como: 'Toca SALTAR lo más cerca de la línea blanca, sin pasarte. Tienes 3 saltos', dura: 45, marca: s => coma(2 + s * .0068, 2) + ' m' },
    lanza: { ico: '🏐', nombre: 'Lanzar la pelota', como: 'Toca para escoger la altura y toca otra vez para la fuerza. Tienes 2 tiros', dura: 45, marca: s => Math.round(8 + s * .072) + ' m' },
    vallas: { ico: '🚧', nombre: 'Carrera con vallas', como: 'Corres solo. ¡Toca SALTAR antes de cada valla!', dura: 36, corre: [11.5, 26] },
    calculo: { ico: '➕', nombre: 'Cuentas veloces', como: 'Resuelve todas las cuentas que puedas. ¡Cada vez son más difíciles!', dura: 40, marca: pts },
    memoria: { ico: '🎨', nombre: 'Memoria de colores', como: 'Mira los colores que se prenden y repítelos en el mismo orden', dura: 55, marca: pts },
    intruso: { ico: '🔍', nombre: 'El diferente', como: 'Todos los dibujos son iguales, menos uno. ¡Encuéntralo!', dura: 35, marca: pts },
    logica: { ico: '🧩', nombre: '¿Qué sigue?', como: 'Mira la fila y descubre qué dibujo o número va después', dura: 50, marca: pts },
    luz: { ico: '🚦', nombre: 'Luz verde', como: 'Espera… ¡y toca apenas se ponga verde! Son 5 veces', dura: 35, marca: pts },
    burbujas: { ico: '🔵', nombre: 'Revienta burbujas', como: 'Revienta las burbujas de colores. Las doradas valen más. ¡No toques las nubes!', dura: 30, marca: pts },
    ritmo: { ico: '🥁', nombre: 'Sigue el ritmo', como: 'Toca cada tambor cuando la nota llegue a la raya', dura: 34, marca: pts },
    mvallas: { ico: '🐾', nombre: 'Troncos y charcos', como: 'Tu mascota corre sola. ¡Toca SALTAR antes de cada tronco!', dura: 36, corre: [11.5, 26], mascota: true },
    mdisco: { ico: '🥏', nombre: 'Atrapa el disco', como: 'Toca SALTAR cuando el disco pase sobre tu mascota. Son 5 discos', dura: 38, marca: pts, mascota: true },
    mhuesos: { ico: '🦴', nombre: 'Lluvia de galletas', como: 'Toca 👈 y 👉 para recoger galletas y esquivar los charcos', dura: 32, marca: pts, mascota: true },
    cuenta: { ico: '🚀', nombre: 'Cuenta regresiva', como: 'Toca los números del 15 al 1, en orden, para que despegue el cohete', dura: 45, corre: [9, 40] },
    estrellas: { ico: '⭐', nombre: 'Camino de estrellas', como: 'Toca 👈 y 👉 para juntar estrellas y esquivar las rocas', dura: 32, marca: pts },
    luna: { ico: '🌙', nombre: 'Aterriza en la luna', como: 'Deja apretado IMPULSO para frenar. ¡Aterriza suavecito! Tienes 2 intentos', dura: 50, marca: pts },
    // La exhibición del ring. Se juegan en dojo.js. El combate 1 contra 1 va aparte: combate.js y duelo.js
    kata: { ico: '🥋', nombre: 'Copia el kata', como: 'Mira las figuras del maestro y repítelas en el mismo orden', dura: 60, marca: pts },
    tablas: { ico: '🪵', nombre: 'Rompe las tablas', como: 'Toca KIAI cuando la aguja llegue a lo verde. ¡Cada vez hay más tablas!', dura: 45, marca: pts },
    patada: { ico: '🎈', nombre: 'Patada voladora', como: 'El globo se mece. Toca PATADA un poquito antes de que pase por el centro', dura: 50, marca: pts },
    poste: { ico: '🦩', nombre: 'Equilibrio en el poste', como: 'Si te vas a un lado, toca el otro. ¡Quédate derecho!', dura: 32, marca: pts },
    // El gimnasio
    pesas: { ico: '🏋️', nombre: 'Pesas', como: 'Toca ARRIBA cuando la aguja pase por lo verde. Son 10 veces', dura: 45, marca: pts },
    trota: { ico: '🏃', nombre: 'Trotadora', como: 'Toca 👈 y 👉 para trotar. Mantén la aguja en lo verde', dura: 36, marca: pts },
    cuerda: { ico: '🪢', nombre: 'Saltar la cuerda', como: 'Toca SALTAR justo antes de que la cuerda pase por tus pies', dura: 32, marca: pts },
    viga: { ico: '🤸', nombre: 'Viga', como: 'Si te vas a un lado, toca el otro. ¡No te caigas!', dura: 32, marca: pts },
    volante: { ico: '🏎️', nombre: 'Simulador de manejo', como: 'Toca 👈 y 👉 para juntar estrellas y esquivar los conos', dura: 32, marca: pts }
  };
  // Qué habilidad del muñeco sube con cada prueba (atleta.js)
  const SUBE = { cien: 'resistencia', salto: 'agilidad', lanza: 'fuerza', vallas: 'resistencia', calculo: 'concentracion', memoria: 'concentracion', intruso: 'concentracion', logica: 'concentracion', luz: 'agilidad', burbujas: 'agilidad', ritmo: 'concentracion', cuenta: 'concentracion', estrellas: 'conduccion', luna: 'conduccion', kata: 'concentracion', tablas: 'fuerza', patada: 'agilidad', poste: 'equilibrio', pesas: 'fuerza', trota: 'resistencia', cuerda: 'agilidad', viga: 'equilibrio', volante: 'conduccion' };
  for (const k in PRUEBAS) if (PRUEBAS[k].corre) { const [a, b] = PRUEBAS[k].corre; PRUEBAS[k].marca = s => s <= 100 ? 'no llegó' : coma(b - s / 1000 * (b - a)) + ' s'; }
  const LISTA = [
    // mezcla: cada vez se sortean tantas pruebas, y ninguna del mismo desafío. No cuenta para la Corona de campeones
    { id: 'd_sorpresa', ico: '🎲', nombre: 'Copa sorpresa', color: 0xff7a3d, texto: 'Cinco pruebas al azar. ¡Nunca es igual!', mezcla: 5, pruebas: [] },
    { id: 'd_fisica', ico: '🏅', nombre: 'Olimpiadas físicas', color: 0xffb02e, texto: 'Corre, salta y lanza en el gran estadio', pruebas: ['cien', 'salto', 'lanza', 'vallas'] },
    { id: 'd_mente', ico: '🧠', nombre: 'Olimpiadas de inteligencia', color: 0xa66bff, texto: 'Cuentas, memoria, lógica y buen ojo', pruebas: ['calculo', 'memoria', 'intruso', 'logica'] },
    { id: 'd_reflejos', ico: '⚡', nombre: 'Copa de los reflejos', color: 0x3aa0ff, texto: '¿Quién tiene los dedos más rápidos?', pruebas: ['luz', 'burbujas', 'ritmo'] },
    { id: 'd_mascotas', ico: '🐾', nombre: 'Olimpiadas de mascotas', color: 0x3ddc84, texto: 'Tu mascota compite. Si no tienes, te prestan una', pruebas: ['mvallas', 'mdisco', 'mhuesos'] },
    { id: 'd_espacio', ico: '🚀', nombre: 'Misión espacial', color: 0xff5a8a, texto: 'Despega, junta estrellas y llega a la luna', pruebas: ['cuenta', 'estrellas', 'luna'] },
    { id: 'd_marcial', ico: '🥋', nombre: 'Gran Exhibición marcial', color: 0xe0364a, texto: 'En el ring del Dojo, con jurados y en vivo', pruebas: ['kata', 'tablas', 'patada', 'poste'] }
  ].map(q => ({ ...q, olim: true, dura: 300 }));
  { const m = LISTA.find(q => q.mezcla); m.pruebas = LISTA.filter(q => q !== m && q.id !== 'd_marcial').flatMap(q => q.pruebas); }
  reglas.JUEGOS.push(...LISTA);
  // Ejercicios del gimnasio: una sola prueba, sin rivales ni podio. No están en LISTA ni se juegan en red
  const ENTRENOS = [['g_pesas', 'pesas'], ['g_trota', 'trota'], ['g_cuerda', 'cuerda'], ['g_viga', 'viga'], ['g_volante', 'volante'], ['g_memoria', 'memoria']].map(([id, p]) => ({ id, ico: PRUEBAS[p].ico, nombre: p === 'memoria' ? 'Memoria' : p === 'volante' ? 'Simulador' : p === 'cuerda' ? 'Cuerda' : PRUEBAS[p].nombre, stat: SUBE[p], pruebas: [p], entreno: true, olim: true }));
  // Rivales para completar cuatro: su número es −1, −2… según la fila
  const RIVALES = [
    { nombre: 'Leo', mascota: 'simba', look: { cabeza: 'gorra-azul', camisa: 'verde', piel: 'e', pelo: 'negro' } }, { nombre: 'Mía', mascota: 'michi', look: { cabeza: 'nada', peinado: 'coletas', camisa: 'morada', piel: 'a', pelo: 'rojizo' } },
    { nombre: 'Tomás', mascota: 'pecas', look: { cabeza: 'audifonos', camisa: 'naranja', piel: 'c', pelo: 'cafe' } }, { nombre: 'Luna', mascota: 'copo', look: { cabeza: 'flores', peinado: 'largo', camisa: 'azul', piel: 'd', pelo: 'negro' } },
    { nombre: 'Samu', mascota: 'salti', look: { cabeza: 'nada', peinado: 'crespo', camisa: 'roja', piel: 'f', pelo: 'negro' } }, { nombre: 'Vale', mascota: 'zorri', look: { cabeza: 'lana', peinado: 'largo', camisa: 'arcoiris', piel: 'c', pelo: 'rubio' } }
  ];
  const PUNTOS = [10, 7, 5, 4, 3, 3, 2, 2], NIVELES = [260, 370, 480, 600, 720], ficha = id => LISTA.find(q => q.id === id) || ENTRENOS.find(q => q.id === id), entre = (v, a, b) => Math.max(a, Math.min(b, v));
  const quien = g => [...g.jug, ...g.riv.map(r => r.id)], prueba = g => PRUEBAS[g.lista[g.i]];
  // Para que no sea siempre igual: el orden cambia cada vez y una prueba, nunca la primera, es dorada y da el doble
  const revuelve = (l, azar) => l.map(q => [azar(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  const sorteo = (f, azar) => f.entreno ? [...f.pruebas] : !f.mezcla ? revuelve(f.pruebas, azar) : revuelve(LISTA.filter(q => !q.mezcla && q.id !== 'd_marcial'), azar).slice(0, f.mezcla).map(q => q.pruebas[Math.floor(azar() * q.pruebas.length)]);
  const espera = (g, t, ms) => { g.hasta = t + ms * (g.corto ? .5 : 1); };

  function crear(id, jug, t, azar = Math.random, corto = 0, nivel = 2) {
    if (!ficha(id) || !jug.length) return null; const l = RIVALES.map((_, i) => [azar(), -1 - i]).sort((a, b) => a[0] - b[0]).slice(0, ficha(id).entreno ? 0 : Math.max(0, 4 - jug.length));
    const lista = sorteo(ficha(id), azar), g = { id, olim: true, lista, oro: lista.length > 1 ? 1 + Math.floor(azar() * (lista.length - 1)) : -1, jug: [...jug], azar, corto, ini: t, i: -1, p: {}, suma: {}, r: {}, listos: [], riv: l.map(([, n], k) => ({ id: n, extra: [90, 0, -120][k] || 0 })), nivel: entre(Math.floor(nivel) || 0, 0, 4) };
    for (const q of quien(g)) g.p[q] = g.suma[q] = 0; aviso(g, t); g.fin = t + 9e5; return g;
  }
  function aviso(g, t) { g.i++; g.f = 'aviso'; g.listos = []; g.r = {}; for (const q of quien(g)) g.r[q] = [0, -1]; g.q = 1 + Math.floor(g.azar() * 1e6); espera(g, t, 12000); }
  function juega(g, t) {
    const P = prueba(g), d = g.corto || P.dura; g.f = 'juega'; g.t0 = t; g.hasta = t + (d + 4) * 1000;
    for (const r of g.riv) { r.s = Math.round(entre(NIVELES[g.nivel] + r.extra + (g.azar() - .5) * 260, P.corre ? 130 : 60, 960)); r.d = P.corre ? P.corre[1] - r.s / 1000 * (P.corre[1] - P.corre[0]) : P.dura * (.72 + g.azar() * .26); if (g.corto) r.d = d * .9; }
  }
  function tabla(g, t) { // reparte puntos según el puesto; quien empata recibe lo mismo
    const P = prueba(g); for (const r of g.riv) if (g.r[r.id][1] < 0) g.r[r.id] = [P.corre ? 1000 : r.s, r.s]; for (const id of g.jug) if (g.r[id][1] < 0) g.r[id][1] = P.corre ? Math.round(g.r[id][0] * .1) : g.r[id][0];
    for (const id of quien(g)) { const k = quien(g).filter(o => g.r[o][1] > g.r[id][1]).length; g.r[id][2] = (PUNTOS[k] || 2) * (g.i === g.oro ? 2 : 1); g.p[id] += g.r[id][2]; g.suma[id] += g.r[id][1]; } g.f = 'tabla'; g.listos = []; espera(g, t, 12000);
  }
  // Orden final: [[id, puntos], …]. Si empatan en puntos, decide lo que sumaron en las pruebas
  const orden = g => quien(g).sort((a, b) => g.p[b] - g.p[a] || g.suma[b] - g.suma[a]).map(id => [id, g.p[id]]);
  function paso(g, t) {
    const todos = g.jug.every(i => g.listos.includes(i));
    if (g.f === 'aviso') { if (todos && g.hasta - t > 3300) { g.hasta = t + 3300; return true; } if (t >= g.hasta) { juega(g, t); return true; } return false; }
    if (g.f === 'juega') {
      const P = prueba(g); for (const r of g.riv) { const u = entre((t - g.t0) / 1000 / r.d, 0, 1); g.r[r.id] = [Math.round(P.corre ? 1000 * Math.pow(u, 1.06) : r.s * u), u >= 1 ? r.s : -1]; }
      if (g.jug.every(i => g.r[i][1] >= 0) && g.hasta - t > 2600) g.hasta = t + (g.riv.every(r => g.r[r.id][1] >= 0) ? 900 : 2600); if (t >= g.hasta) tabla(g, t); return true;
    }
    if (g.f === 'tabla') { if (ficha(g.id).entreno) return false; if (!todos && t < g.hasta) return false; if (g.i + 1 < g.lista.length) aviso(g, t); else { g.f = 'podio'; g.listos = []; g.hasta = t + 25000; } return true; }
    return t >= g.hasta ? 'fin' : false;
  }
  // k: 0 = cómo va (0 a 1000), 1 = terminó con ese resultado, 2 = listo para seguir
  function tocar(g, id, k, v) {
    if (!g.jug.includes(id) || !Number.isInteger(k) || !Number.isInteger(v)) return false; if (k === 2) { if ((g.f !== 'aviso' && g.f !== 'tabla') || v !== g.i || g.listos.includes(id)) return false; g.listos.push(id); return true; }
    if (g.f !== 'juega' || g.r[id][1] >= 0 || v < 0 || v > 1000) return false; if (k === 1) { g.r[id][1] = v; if (!prueba(g).corre) g.r[id][0] = v; else if (v > 100) g.r[id][0] = 1000; return true; } if (k === 0) g.r[id][0] = v; return false; // lo que avanza se cuenta en el próximo paso
  }
  function quitar(g, id) { g.jug = g.jug.filter(i => i !== id); g.listos = g.listos.filter(i => i !== id); delete g.p[id]; delete g.suma[id]; delete g.r[id]; }
  const ver = (g, id, t) => ({ j: g.id, ini: g.ini, f: g.f, i: g.i, p: g.lista[g.i], n: g.lista.length, ...(g.i === g.oro ? { oro: 1 } : {}), q: g.q, s: Math.max(0, Math.ceil((g.hasta - t) / 1000)), l: quien(g).map(i => [i, g.p[i], ...g.r[i]]), li: g.listos, ...(g.f === 'podio' ? { o: orden(g) } : {}) });
  return { LISTA, ENTRENOS, SUBE, PRUEBAS, RIVALES, PUNTOS, NIVELES, ficha, crear, paso, tocar, quitar, ver, orden, gano: () => true };
})();
if (typeof module !== 'undefined') module.exports = Desafios;

},
'js/preguntas.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
'use strict';
// 📚 Las preguntas de la Gran Trivia. Las usan el teléfono (jugar solo) y el servidor (con amigos). El árbitro es trivia.js.
// Una pregunta nueva es una línea en su materia: nivel|pregunta|correcta|falsa|falsa|falsa|dato (el dato se puede dejar sin poner).
// Niveles: 1 fácil (primeros años de escuela), 2 medio, 3 difícil, 4 experto. Un dibujo grande va al principio entre corchetes: [🐘]¿Qué animal es?
// La correcta va siempre primero: el juego las revuelve. Solo hechos que no cambian: nada de récords, precios ni «el actual». Nada violento.
const Preguntas = (() => {
  const MATERIAS = [ // [id, dibujo, nombre, color]
    ['mate', '➕', 'Matemáticas', '#3a86ff'], ['ciencia', '🔬', 'Ciencias', '#12a594'], ['natura', '🐾', 'Naturaleza', '#3fae49'], ['geo', '🌍', 'Geografía', '#1f9fd0'], ['historia', '🏛️', 'Historia', '#b7791f'], ['lengua', '📖', 'Lenguaje', '#e0457b'],
    ['ingles', '💬', 'Inglés', '#7a4fe0'], ['arte', '🎨', 'Arte', '#f0702e'], ['musica', '🎵', 'Música', '#c23fc2'], ['deporte', '⚽', 'Deportes', '#d8382f'], ['cultura', '💡', 'Cultura general', '#d99a00']
  ];
  const TEXTO = {
    ciencia: `1|¿Qué estrella nos da luz y calor de día?|El Sol|La Luna|Marte|La Estrella Polar|El Sol es una estrella, la más cercana a la Tierra
1|¿En qué se convierte el agua cuando se congela?|Hielo|Vapor|Arena|Aire
1|¿Con qué parte del cuerpo olemos?|La nariz|La oreja|La rodilla|La mano
1|¿Cuántos dedos tienes en las dos manos?|10|8|12|5
1|¿Qué usamos para ver de lejos las estrellas?|Un telescopio|Un microscopio|Un termómetro|Una regla
1|[🧲]¿Qué atrae un imán?|Cosas de hierro|Papel|Madera|Vidrio
1|¿Qué órgano late dentro del pecho?|El corazón|El estómago|El cerebro|El pulmón
1|¿Qué planeta es nuestra casa?|La Tierra|Júpiter|Saturno|Venus
1|¿Qué sale en el cielo cuando hay sol y lluvia?|Un arcoíris|Un eclipse|Un cometa|Una nevada
1|¿Con qué se mide la temperatura?|Un termómetro|Una balanza|Un reloj|Una brújula
2|¿Cuál es el planeta más grande del sistema solar?|Júpiter|Saturno|La Tierra|Neptuno|Dentro de Júpiter cabrían más de mil Tierras
2|¿Cuántos planetas tiene el sistema solar?|8|9|7|10|Plutón se llama ahora «planeta enano»
2|¿Qué gas respiramos para vivir?|Oxígeno|Helio|Hidrógeno|Neón
2|¿A cuántos grados hierve el agua al nivel del mar?|100 °C|50 °C|0 °C|200 °C
2|¿Qué planeta se conoce como el planeta rojo?|Marte|Venus|Mercurio|Urano
2|¿Qué fuerza hace que las cosas caigan al suelo?|La gravedad|El magnetismo|La fricción|La electricidad
2|¿Cuánto tarda la Tierra en dar una vuelta sobre sí misma?|Un día|Un mes|Un año|Una hora
2|¿Cuál es el órgano más grande del cuerpo humano?|La piel|El hígado|El cerebro|El pulmón
2|¿Qué órgano manda las órdenes a todo el cuerpo?|El cerebro|El corazón|El riñón|El estómago
2|¿Qué planeta tiene los anillos más grandes?|Saturno|Marte|Mercurio|Venus
3|¿Cuántos huesos tiene un adulto, más o menos?|206|106|306|506|Un bebé nace con más: algunos se unen al crecer
3|¿Cuál es la fórmula del agua?|H₂O|CO₂|O₂|NaCl
3|¿Qué viaja más rápido?|La luz|El sonido|Un avión|Un cohete|Por eso ves el relámpago antes de oír el trueno
3|¿Cuál es el planeta más cercano al Sol?|Mercurio|Venus|Marte|La Tierra
3|¿Qué parte de la célula guarda el ADN?|El núcleo|La membrana|La pared|El citoplasma
3|¿Cuál es el hueso más largo del cuerpo?|El fémur|El húmero|La tibia|El radio|Está en el muslo
3|¿Cómo se llama el paso de líquido a gas?|Evaporación|Fusión|Condensación|Solidificación
3|¿Qué gas toman las plantas del aire para hacer su alimento?|Dióxido de carbono|Oxígeno|Helio|Metano
3|¿Cómo se llama nuestra galaxia?|Vía Láctea|Andrómeda|Orión|Pegaso
3|¿Qué parte de la sangre lleva el oxígeno?|Los glóbulos rojos|Los glóbulos blancos|Las plaquetas|El plasma
4|¿Cuál es el símbolo químico del oro?|Au|Or|Ag|Go|Viene de su nombre en latín: aurum
4|¿Cuál es el elemento más abundante del universo?|Hidrógeno|Oxígeno|Hierro|Carbono
4|¿En qué unidad se mide la fuerza?|Newton|Vatio|Voltio|Julio
4|¿Qué científica ganó dos premios Nobel, de Física y de Química?|Marie Curie|Ada Lovelace|Rosalind Franklin|Jane Goodall
4|¿Quién propuso la teoría de la relatividad?|Albert Einstein|Isaac Newton|Galileo Galilei|Nikola Tesla
4|¿Qué parte de la célula produce su energía?|La mitocondria|El ribosoma|El núcleo|La vacuola
4|¿Cuál es el hueso más pequeño del cuerpo?|El estribo|La rótula|El yunque|La falange|Está dentro del oído
4|¿Cuál es el metal que es líquido a temperatura ambiente?|Mercurio|Plomo|Aluminio|Cobre
4|¿Cuál es el planeta más caliente del sistema solar?|Venus|Mercurio|Marte|Júpiter|Sus nubes atrapan el calor
4|¿Qué partícula del átomo tiene carga negativa?|El electrón|El protón|El neutrón|El núcleo`,
    natura: `1|[🦒]¿Qué animal tiene el cuello más largo?|La jirafa|El caballo|El elefante|El oso
1|[🐝]¿Qué hacen las abejas con el néctar de las flores?|Miel|Leche|Queso|Seda
1|¿Qué animal dice «muuu»?|La vaca|El perro|El pato|La oveja
1|¿Dónde viven los peces?|En el agua|En los árboles|En la arena seca|En las nubes
1|[🐛]¿En qué se convierte esta oruga?|En mariposa|En pájaro|En ratón|En pez
1|¿Cuántas patas tiene una araña?|8|6|4|10
1|¿Qué comen los conejos?|Plantas|Peces|Carne|Piedras
1|¿Qué parte de la planta está bajo la tierra?|La raíz|La flor|La hoja|El fruto
1|¿Qué animal duerme colgado cabeza abajo?|El murciélago|El gato|El caballo|El pingüino
1|¿De dónde salen los pollitos?|De un huevo|De una flor|De un capullo|De una semilla
2|¿Cuál es el animal más grande del mundo?|La ballena azul|El elefante|La jirafa|El tiburón ballena|Su corazón pesa casi como un piano
2|¿Cuántas patas tienen los insectos?|6|8|4|10
2|¿Qué animal cambia de color según su ánimo o la luz?|El camaleón|El león|El conejo|El búho
2|¿Cuál es el animal terrestre más rápido?|El guepardo|El león|El caballo|La liebre
2|¿Qué ave no puede volar pero nada muy bien?|El pingüino|El águila|El colibrí|El loro
2|¿Qué guarda el camello en su joroba?|Grasa|Agua|Aire|Arena|La usa cuando no encuentra comida
2|¿Cómo se llaman los animales que solo comen plantas?|Herbívoros|Carnívoros|Omnívoros|Insectívoros
2|¿Qué es una ballena?|Un mamífero|Un pez|Un reptil|Un anfibio|Respira aire y le da leche a su cría
2|¿Cómo se llama el proceso en que las plantas hacen su alimento con luz?|Fotosíntesis|Digestión|Evaporación|Germinación
2|¿Qué pájaro puede volar hacia atrás?|El colibrí|El pato|La paloma|El cóndor
3|¿Cuántos corazones tiene un pulpo?|3|1|2|5|Y su sangre es azul
3|¿Qué mamífero pone huevos?|El ornitorrinco|El murciélago|El delfín|El canguro
3|¿Cuál es el único mamífero que vuela de verdad?|El murciélago|La ardilla voladora|El colugo|El petauro|Los otros solo planean
3|¿Qué es una araña?|Un arácnido|Un insecto|Un crustáceo|Un molusco
3|¿Qué comen los osos panda casi siempre?|Bambú|Peces|Miel|Hormigas
3|¿Cuál es el ave más grande del mundo?|El avestruz|El cóndor|El emú|El águila
3|¿Cómo se llama el sueño largo de algunos animales en invierno?|Hibernación|Migración|Metamorfosis|Camuflaje
3|¿Qué caballito de mar lleva los huevos en su bolsa?|El papá|La mamá|La abuela|Ninguno
3|¿De qué árbol sale la bellota?|Del roble|Del pino|De la palmera|Del manzano
3|¿Cómo se llama un grupo de lobos?|Manada|Cardumen|Enjambre|Bandada
4|¿Cuántos brazos y tentáculos suma un calamar?|10|8|6|12|Tiene 8 brazos y 2 tentáculos
4|¿Qué pigmento da el color verde a las plantas?|La clorofila|La melanina|La hemoglobina|El caroteno
4|¿Qué estudia un ornitólogo?|Las aves|Los insectos|Los peces|Los hongos
4|¿A qué grupo pertenece el ajolote?|Anfibios|Reptiles|Peces|Mamíferos|Puede volver a formar sus patas
4|¿Qué animal tiene las huellas tan únicas que parecen humanas?|El koala|El perro|El oso|El canguro
4|¿Qué son los corales?|Animales|Plantas|Rocas|Hongos
4|¿A qué grupo pertenecen los hongos?|Son su propio reino|Son plantas|Son animales|Son minerales
4|¿Qué parte de la flor produce el polen?|El estambre|El pistilo|El sépalo|El cáliz
4|¿Cómo se llama el animal que come plantas y carne?|Omnívoro|Herbívoro|Carnívoro|Frugívoro
4|¿Cuál es el pariente vivo más cercano de los dinosaurios?|Las aves|Los lagartos|Las tortugas|Las ranas`,
    geo: `1|¿Qué hay en un mapa pintado de azul?|Agua|Montañas|Desiertos|Ciudades
1|¿Cómo se llama un pedazo de tierra rodeado de agua?|Isla|Volcán|Valle|Desierto
1|¿Qué forma tiene la Tierra?|Casi una bola|Un cubo|Un plato|Un triángulo
1|¿Por dónde sale el Sol?|Por el este|Por el oeste|Por el norte|Por el sur
1|[🌋]¿Cómo se llama esta montaña que echa lava?|Volcán|Glaciar|Colina|Cañón
1|¿Dónde hace mucho frío y viven pingüinos?|En la Antártida|En el Sahara|En el Caribe|En el Amazonas
2|¿Cuál es el océano más grande?|El Pacífico|El Atlántico|El Índico|El Ártico
2|¿Cuál es el río más caudaloso del mundo?|El Amazonas|El Nilo|El Misisipi|El Danubio
2|¿En qué continente está Egipto?|África|Asia|Europa|América
2|¿Qué línea divide la Tierra en norte y sur?|El ecuador|El meridiano|El trópico|La brújula
2|¿Cuál es la montaña más alta sobre el nivel del mar?|El Everest|El Aconcagua|El Kilimanjaro|El Mont Blanc
2|¿En qué país está la Torre Eiffel?|Francia|Italia|España|Alemania
2|¿Qué país tiene forma de bota?|Italia|Grecia|Portugal|Japón
2|¿En qué país están las pirámides de Guiza?|Egipto|México|Perú|India
3|¿Cuál es el país más grande del mundo?|Rusia|Canadá|China|Brasil
3|¿Cuál es el país más pequeño del mundo?|Ciudad del Vaticano|Mónaco|Andorra|Malta
3|¿Cuál es el desierto caliente más grande?|El Sahara|El Gobi|El Atacama|El Kalahari
3|¿En qué país está Machu Picchu?|Perú|Bolivia|Ecuador|Chile
3|¿Qué cordillera recorre el oeste de Suramérica?|Los Andes|Los Alpes|El Himalaya|Los Pirineos
3|¿Qué canal une el Atlántico con el Pacífico?|El de Panamá|El de Suez|El de Corinto|El de Kiel
3|¿En qué país está el Taj Mahal?|India|China|Turquía|Irán
3|¿Qué idioma se habla en Brasil?|Portugués|Español|Francés|Inglés
4|¿Cuál es el lago más profundo del mundo?|El Baikal|El Titicaca|El Victoria|El Superior|Está en Rusia y guarda muchísima agua dulce
4|¿Qué estrecho separa Europa de África?|El de Gibraltar|El de Bering|El de Magallanes|El de Ormuz
4|¿Cuál es la isla más grande del mundo?|Groenlandia|Madagascar|Borneo|Nueva Guinea
4|¿Cuál es el salto de agua más alto del mundo?|El Salto Ángel|Las cataratas del Niágara|Las cataratas del Iguazú|Las cataratas Victoria|Está en Venezuela y mide casi un kilómetro
4|¿Qué ciudad está en dos continentes?|Estambul|Atenas|El Cairo|Moscú
4|¿Cuál es el punto más hondo del mar?|La fosa de las Marianas|La fosa de Puerto Rico|El mar Muerto|El mar Rojo
4|¿Cuál es la montaña más alta de América?|El Aconcagua|El Chimborazo|El Denali|El Huascarán
4|¿Qué país tiene más habitantes que hablan español?|México|España|Argentina|Colombia`,
    historia: `1|¿Qué animales enormes vivieron hace millones de años?|Los dinosaurios|Los elefantes|Las ballenas|Los osos
1|¿Dónde vivían los reyes hace mucho tiempo?|En castillos|En cohetes|En submarinos|En iglús
1|¿Con qué escribía la gente antes del bolígrafo?|Con una pluma de ave|Con un teclado|Con un pincel de agua|Con una tiza de luz
1|¿Quién viajaba en barcos de vela buscando tierras nuevas?|Los exploradores|Los astronautas|Los pilotos|Los taxistas
1|¿Qué se usaba para alumbrar antes de los bombillos?|Velas|Linternas|Pantallas|Focos
1|¿En qué viajaba la gente antes de los carros?|A caballo|En avión|En moto|En tren bala
1|[🗿]¿De qué están hechas estas estatuas antiguas de la Isla de Pascua?|De piedra|De madera|De plástico|De hielo
1|¿Cómo se llamaban los dueños de barcos con bandera de calavera, en los cuentos?|Piratas|Bomberos|Cocineros|Pintores
2|¿Quién llegó a América en 1492?|Cristóbal Colón|Marco Polo|Fernando de Magallanes|Américo Vespucio
2|¿Quiénes construyeron las pirámides de Guiza?|Los egipcios|Los romanos|Los griegos|Los vikingos
2|¿Cómo se llamaban los tres barcos de Colón?|Niña, Pinta y Santa María|Sol, Luna y Estrella|Rosa, Clara y Paz|Norte, Sur y Este
2|¿Quién fue la primera persona en pisar la Luna?|Neil Armstrong|Yuri Gagarin|Buzz Aldrin|Laika|Fue en 1969
2|¿Cómo se llamaban los reyes del antiguo Egipto?|Faraones|Emperadores|Presidentes|Zares
2|¿Qué pueblo construyó Machu Picchu?|Los incas|Los mayas|Los aztecas|Los romanos
2|¿Qué inventó Johannes Gutenberg en Europa?|La imprenta moderna|El teléfono|El avión|La rueda
2|¿Qué navegantes del norte usaban barcos largos llamados drakkar?|Los vikingos|Los griegos|Los incas|Los persas
2|¿Qué usaban los egipcios para escribir?|Jeroglíficos|Letras chinas|Notas musicales|Números romanos
3|¿Quién fue la primera persona en viajar al espacio?|Yuri Gagarin|Neil Armstrong|John Glenn|Buzz Aldrin|Le dio una vuelta a la Tierra en 1961
3|¿Dónde nacieron los Juegos Olímpicos?|En Grecia|En Roma|En Egipto|En Francia
3|¿Qué pueblo tuvo su capital en Tenochtitlan?|Los aztecas|Los incas|Los mayas|Los muiscas
3|¿Qué hermanos volaron el primer avión con motor, en 1903?|Los Wright|Los Lumière|Los Grimm|Los Montgolfier
3|¿Qué lengua hablaban los antiguos romanos?|Latín|Griego|Italiano|Árabe
3|¿Qué ciudad romana quedó cubierta por la ceniza del Vesubio?|Pompeya|Atenas|Cartago|Troya
3|¿Quién pintó el techo de la Capilla Sixtina?|Miguel Ángel|Leonardo da Vinci|Rafael|Botticelli
3|¿Qué muro cayó en Alemania en 1989?|El Muro de Berlín|La Gran Muralla|El Muro de Adriano|La muralla de Ávila
3|¿Qué líder de Sudáfrica fue su primer presidente negro?|Nelson Mandela|Martin Luther King|Mahatma Gandhi|Kofi Annan
3|¿A qué liberador le decían «El Libertador» en Suramérica?|Simón Bolívar|José de San Martín|Bernardo O’Higgins|Miguel Hidalgo
4|¿Qué viajero contó en un libro sus viajes a China en el siglo XIII?|Marco Polo|Vasco da Gama|James Cook|Hernando de Soto
4|¿Qué piedra ayudó a entender los jeroglíficos?|La piedra Rosetta|La piedra del Sol|La piedra lunar|La piedra de Ica
4|¿Quién terminó la primera vuelta al mundo en barco?|Juan Sebastián Elcano|Cristóbal Colón|Vasco da Gama|Francis Drake|Magallanes la empezó, pero no llegó al final
4|¿En qué año empezó la Revolución francesa?|1789|1492|1810|1914
4|¿Qué civilización inventó la escritura cuneiforme?|Los sumerios|Los griegos|Los romanos|Los celtas
4|¿Quién fue la última reina del antiguo Egipto?|Cleopatra|Nefertiti|Hatshepsut|Isis
4|¿Qué ruta unía China con Europa para comerciar?|La Ruta de la Seda|La Ruta del Sol|El Camino del Inca|La Vía Apia
4|¿Qué pueblo de América usaba el número cero hace siglos?|Los mayas|Los taínos|Los guaraníes|Los mapuches
4|¿Cómo se llamaba el primer satélite artificial, de 1957?|Sputnik 1|Apolo 11|Explorer 1|Voyager 1
4|¿En qué siglo cae el año 1850?|Siglo XIX|Siglo XVIII|Siglo XX|Siglo XVII`,
    lengua: `1|¿Con qué letra empieza «elefante»?|E|L|A|F
1|¿Cuál de estas es una vocal?|U|M|S|T
1|¿Qué palabra rima con «gato»?|Pato|Perro|Casa|Luna
1|¿Qué es lo contrario de «grande»?|Pequeño|Alto|Gordo|Fuerte
1|¿Cuántas vocales hay en el abecedario?|5|3|7|10
1|¿Qué palabra está bien escrita?|Zapato|Sapato|Zapto|Çapato
1|¿Qué signo ponemos al final de una oración?|El punto|La coma|El guion|La tilde
1|¿Cuántas sílabas tiene «ca-sa»?|2|1|3|4
1|¿Cuál es el plural de «flor»?|Flores|Flors|Florees|Florez
1|¿Qué es lo contrario de «día»?|Noche|Tarde|Mañana|Sol
2|¿Cuántas sílabas tiene «mariposa»?|4|3|5|2
2|¿Cuál es el plural de «lápiz»?|Lápices|Lápizes|Lápizs|Lapicero
2|¿Cuál de estas palabras es un verbo?|Correr|Mesa|Azul|Rápido
2|¿Cuál de estas palabras es un adjetivo?|Bonito|Cantar|Perro|Ayer
2|¿Qué palabra es sinónimo de «feliz»?|Contento|Triste|Cansado|Serio
2|¿Qué palabra está bien escrita?|Había|Avía|Habia|Abía
2|¿Cuál es el aumentativo de «perro»?|Perrote|Perrito|Perrera|Perruno
2|¿Cuántas letras tiene el abecedario en español?|27|26|28|30|La ñ también cuenta
2|¿Qué es lo contrario de «valiente»?|Cobarde|Fuerte|Amable|Veloz
2|¿Cómo se llama el que escribe un libro?|Autor|Actor|Lector|Editorial
3|¿Quién escribió «Don Quijote de la Mancha»?|Miguel de Cervantes|Lope de Vega|Gabriel García Márquez|Pablo Neruda
3|¿Qué tipo de palabra es «rápidamente»?|Adverbio|Adjetivo|Sustantivo|Verbo
3|¿Qué palabra es esdrújula?|Música|Ratón|Árbol|Papel
3|¿Qué palabra es aguda?|Camión|Lápiz|Mesa|Pájaro
3|¿Cuál es el sustantivo colectivo de «abejas»?|Enjambre|Manada|Jauría|Rebaño
3|¿Quién escribió «El principito»?|Antoine de Saint-Exupéry|Julio Verne|Charles Perrault|Hans Christian Andersen
3|¿Qué figura es «tus ojos son como estrellas»?|Símil|Metáfora|Hipérbole|Onomatopeya|Usa la palabra «como» para comparar
3|¿Qué palabra está bien escrita?|Exhibir|Exibir|Eshibir|Exhivir
3|¿Cuál es el sujeto en «El gato duerme»?|El gato|Duerme|El|Gato duerme
3|¿Qué es «¡pum!» o «guau»?|Una onomatopeya|Una metáfora|Un adverbio|Un prefijo
4|¿Quién escribió «Cien años de soledad»?|Gabriel García Márquez|Mario Vargas Llosa|Julio Cortázar|Isabel Allende
4|¿Quién escribió «La vuelta al mundo en ochenta días»?|Julio Verne|Mark Twain|Emilio Salgari|Robert Louis Stevenson
4|¿Qué palabra es un palíndromo?|Reconocer|Conocer|Recordar|Repetir|Se lee igual al derecho y al revés
4|¿Cuántos versos tiene un soneto?|14|10|8|16
4|¿Qué figura es «te lo dije un millón de veces»?|Hipérbole|Símil|Personificación|Antítesis
4|¿Cuál es el participio correcto de «escribir»?|Escrito|Escribido|Escribiendo|Escribiera
4|¿Qué significa «efímero»?|Que dura muy poco|Que es muy grande|Que da miedo|Que brilla mucho
4|¿Qué poeta chilena ganó el Premio Nobel?|Gabriela Mistral|Alfonsina Storni|Juana de Ibarbourou|Violeta Parra
4|¿Qué son «baca» y «vaca»?|Homófonas|Sinónimas|Antónimas|Parónimas|Suenan igual y significan cosas distintas
4|¿En qué obra aparece el personaje Sancho Panza?|Don Quijote|La Odisea|El lazarillo|Platero y yo`,
    ingles: `1|¿Qué significa «Hello»?|Hola|Adiós|Gracias|Por favor
1|¿Qué significa «Thank you»?|Gracias|De nada|Perdón|Hola
1|¿Qué número es «seven»?|7|6|8|3
1|¿Qué número es «three»?|3|13|2|5
2|¿Qué día es «Monday»?|Lunes|Martes|Domingo|Viernes
2|¿Qué significa «How are you?»|¿Cómo estás?|¿Quién eres?|¿Dónde vives?|¿Cuántos años tienes?
2|¿Qué mes es «January»?|Enero|Junio|Julio|Febrero
2|Completa: «I ___ a student»|am|is|are|be
3|¿Cuál es el pasado de «go»?|Went|Goed|Gone to|Going
3|¿Cuál es el plural de «child»?|Children|Childs|Childes|Childrens
3|Completa: «She ___ like pizza»|doesn’t|don’t|isn’t|not
3|¿Qué significa «I am hungry»?|Tengo hambre|Tengo sed|Estoy enojado|Tengo sueño
3|¿Cuál es el plural de «mouse» (el animal)?|Mice|Mouses|Mices|Mousen
4|¿Cuál es el pasado de «buy»?|Bought|Buyed|Brought|Buy
4|¿Qué significa «It’s raining cats and dogs»?|Llueve muchísimo|Hay muchas mascotas|Hace mucho calor|Caen animales
4|¿Qué significa «a piece of cake»?|Que es muy fácil|Que es muy caro|Que está rico|Que es pequeño
4|Completa: «If I ___ you, I would study»|were|am|will be|be
4|¿Qué significa «actually»?|En realidad|Actualmente|Activamente|Ahora mismo
4|¿Qué significa «library»?|Biblioteca|Librería|Libreta|Libertad`,
    arte: `1|¿Qué color sale al mezclar azul y amarillo?|Verde|Morado|Naranja|Rosado
1|¿Qué color sale al mezclar rojo y amarillo?|Naranja|Verde|Morado|Café
1|¿Qué color sale al mezclar rojo y azul?|Morado|Verde|Naranja|Gris
1|¿Con qué se pinta un cuadro?|Con un pincel|Con un martillo|Con una cuchara|Con una escoba
1|¿Qué color sale al mezclar rojo y blanco?|Rosado|Verde|Negro|Azul
1|¿Cómo se llama doblar papel para hacer figuras?|Origami|Collage|Mosaico|Grafiti
1|¿Qué se hace con plastilina?|Figuras|Música|Sopa|Fotos
1|¿Dónde se ponen los cuadros para que todos los vean?|En un museo|En un garaje|En una piscina|En un hospital
2|¿Cuáles son los colores primarios de la pintura?|Rojo, azul y amarillo|Verde, morado y naranja|Blanco, negro y gris|Rosado, café y verde
2|¿Quién pintó «La Mona Lisa»?|Leonardo da Vinci|Pablo Picasso|Vincent van Gogh|Frida Kahlo
2|¿Quién pintó «La noche estrellada»?|Vincent van Gogh|Claude Monet|Salvador Dalí|Diego Rivera
2|¿Cómo se llama un cuadro que un artista hace de sí mismo?|Autorretrato|Paisaje|Bodegón|Mural
2|¿Cómo se llama una pintura muy grande hecha en una pared?|Mural|Retrato|Boceto|Acuarela
2|¿Qué artista hace estatuas?|El escultor|El pintor|El poeta|El fotógrafo
2|¿Qué pintora mexicana se pintó muchas veces con flores en el pelo?|Frida Kahlo|Remedios Varo|Tarsila do Amaral|Leonora Carrington
2|¿Qué pintura se mezcla con agua y queda transparente?|Acuarela|Óleo|Cera|Carbón
3|¿En qué museo está «La Mona Lisa»?|El Louvre|El Prado|El Británico|El Hermitage
3|¿Qué artista pintaba relojes que se derriten?|Salvador Dalí|Joan Miró|Claude Monet|Henri Matisse
3|¿Quién hizo la escultura de «David» en mármol, de más de 5 metros?|Miguel Ángel|Donatello|Auguste Rodin|Bernini
3|¿Cómo se llama un cuadro de frutas y objetos quietos?|Bodegón|Retrato|Fresco|Friso
3|¿Qué artista colombiano hacía figuras muy redondas?|Fernando Botero|Diego Rivera|Oswaldo Guayasamín|Joaquín Torres García
3|¿Qué arquitecto diseñó la Sagrada Familia, en Barcelona?|Antoni Gaudí|Le Corbusier|Oscar Niemeyer|Gustave Eiffel
3|¿Cómo se llama hacer una imagen con muchas piedritas de colores?|Mosaico|Collage|Grabado|Boceto
3|¿Quién pintó muchas veces los nenúfares de su jardín?|Claude Monet|Edvard Munch|Rembrandt|Goya
4|¿Quién pintó el «Guernica»?|Pablo Picasso|Salvador Dalí|Francisco de Goya|Joan Miró
4|¿Quién pintó «Las meninas»?|Diego Velázquez|Francisco de Goya|El Greco|Murillo
4|¿Quién pintó «El grito»?|Edvard Munch|Vincent van Gogh|Gustav Klimt|Paul Cézanne
4|¿Quién pintó «La joven de la perla»?|Johannes Vermeer|Rembrandt|Rafael|Botticelli
4|¿Quién hizo la escultura «El pensador»?|Auguste Rodin|Miguel Ángel|Donatello|Constantin Brancusi
4|¿De qué movimiento fue Pablo Picasso uno de los creadores?|Cubismo|Impresionismo|Barroco|Romanticismo
4|¿Quién pintó «El nacimiento de Venus»?|Sandro Botticelli|Leonardo da Vinci|Tiziano|Caravaggio
4|¿Cuál es el color complementario del azul en la pintura?|Naranja|Verde|Rojo|Morado`,
    musica: `1|[🥁]¿Cómo se toca este instrumento?|Golpeándolo|Soplando|Con un arco|Pisándolo
1|[🎸]¿Qué instrumento es?|Guitarra|Piano|Flauta|Tambor
1|[🎹]¿Qué instrumento tiene teclas blancas y negras?|El piano|La trompeta|El violín|La maraca
1|¿Qué nota sigue: do, re, mi…?|Fa|Sol|La|Si
1|¿Cómo se llama quien canta?|Cantante|Bailarín|Pintor|Mago
1|[🎺]¿Cómo suena este instrumento?|Soplando|Golpeándolo|Jalando cuerdas|Agitándolo
1|¿Qué instrumento se agita y tiene semillas adentro?|La maraca|El piano|El violín|El arpa
1|¿Cómo se llama un grupo de personas que cantan juntas?|Un coro|Un equipo|Una fila|Una banda de goma
2|¿Cuántas notas musicales hay de do a si?|7|5|8|10
2|¿Cuántas cuerdas tiene una guitarra clásica?|6|4|8|5
2|¿Quién dirige a los músicos de una orquesta?|El director|El árbitro|El solista|El público
2|¿Con qué se toca el violín?|Con un arco|Con baquetas|Con un martillo|Soplando
2|¿A qué familia pertenece la flauta?|Viento|Cuerda|Percusión|Teclado eléctrico
2|¿A qué familia pertenece el tambor?|Percusión|Viento|Cuerda|Metal
2|¿Cuántas cuerdas tiene un violín?|4|6|5|8
2|¿De qué país es el tango?|Argentina y Uruguay|México|Cuba|España
3|¿Qué compositor siguió creando música aunque quedó sordo?|Beethoven|Mozart|Vivaldi|Chopin
3|¿Quién compuso «Las cuatro estaciones»?|Antonio Vivaldi|Johann Sebastian Bach|Beethoven|Verdi
3|¿Cuántas teclas tiene un piano normal?|88|66|100|72
3|¿De qué país es la samba?|Brasil|Colombia|Cuba|Portugal
3|¿Qué instrumento es típico del mariachi?|La trompeta|La gaita|El acordeón de botones|El sitar
3|¿Cómo se llaman las cinco líneas donde se escribe la música?|Pentagrama|Partitura|Compás|Clave
3|¿De qué país viene la cumbia?|Colombia|Argentina|Chile|España
3|¿Qué instrumento es más grave?|El contrabajo|El violín|La viola|El violonchelo
4|¿Quién compuso el ballet «El lago de los cisnes»?|Chaikovski|Mozart|Stravinski|Bach
4|¿Quién compuso la ópera «La flauta mágica»?|Mozart|Rossini|Wagner|Verdi
4|¿Qué significa «forte» en una partitura?|Tocar fuerte|Tocar lento|Tocar suave|Parar
4|¿Cuántos tiempos de negra dura una redonda?|4|2|1|8
4|¿Qué instrumento inventó Adolphe Sax?|El saxofón|El clarinete|La tuba|El oboe
4|¿A qué familia de instrumentos pertenece el saxofón?|Viento madera|Viento metal|Percusión|Cuerda|Es de metal, pero suena con una lengüeta de caña
4|¿Qué significa «allegro»?|Rápido y alegre|Muy lento|Suave|En silencio
4|¿Cuántas sinfonías terminó Beethoven?|9|5|12|41`,
    deporte: `1|[⚽]¿Con qué parte del cuerpo se juega casi siempre al fútbol?|Con los pies|Con las orejas|Con los codos|Con la espalda
1|[🏀]¿Dónde hay que meter este balón?|En la canasta|En la portería|En un hoyo|En la piscina
1|¿Quién puede agarrar el balón con las manos en el fútbol?|El portero|El delantero|El defensa|Nadie
1|[🏊]¿Dónde se practica la natación?|En una piscina|En una cancha|En la nieve|En una pista de carros
1|¿Qué medalla gana el primer lugar?|Oro|Plata|Bronce|Madera
1|[🎾]¿Con qué se golpea la pelota de tenis?|Con una raqueta|Con un bate|Con un palo de golf|Con el pie
1|¿Qué hay que hacer antes de un deporte?|Calentar|Dormir|Comer mucho|Ver televisión
1|¿Qué saca el árbitro para expulsar a un jugador de fútbol?|Tarjeta roja|Tarjeta verde|Una bandera azul|Un globo
2|¿Cuántos jugadores tiene un equipo de fútbol en la cancha?|11|10|9|12
2|¿Cuántos jugadores tiene un equipo de baloncesto en la cancha?|5|6|7|11
2|¿Cada cuántos años son los Juegos Olímpicos de verano?|4|2|5|10
2|¿Cuántos aros tiene la bandera olímpica?|5|4|6|7
2|¿Cuánto dura un partido de fútbol, sin contar el tiempo extra?|90 minutos|60 minutos|45 minutos|120 minutos
2|¿En qué deporte se usa un bate y se corre por bases?|Béisbol|Tenis|Golf|Voleibol
2|¿Cuántos jugadores tiene un equipo de voleibol en la cancha?|6|5|7|11
2|¿Qué deporte se juega con caballos, torres y una reina?|Ajedrez|Polo|Damas|Dominó
3|¿Cuántos kilómetros mide una maratón, más o menos?|42|21|10|100|Son 42 kilómetros y 195 metros
3|¿Qué país ganó el primer Mundial de fútbol, en 1930?|Uruguay|Brasil|Argentina|Italia
3|¿De qué país viene el judo?|Japón|China|Corea del Sur|Brasil
3|¿Cuánto vale un tiro libre encestado en baloncesto?|1 punto|2 puntos|3 puntos|4 puntos
3|¿En qué deporte se hace un «hoyo en uno»?|Golf|Billar|Bolos|Tenis
3|¿Cuántos pinos hay que tumbar en los bolos?|10|9|12|6
3|¿Qué color de camiseta lleva el líder del Tour de Francia?|Amarilla|Verde|Roja|Rosada
3|¿En qué deporte se usa un «puck» o disco?|Hockey sobre hielo|Rugby|Bádminton|Críquet
4|¿En qué ciudad fueron los primeros Juegos Olímpicos modernos, en 1896?|Atenas|París|Londres|Roma
4|¿Cuántas pruebas tiene el decatlón?|10|7|12|5
4|¿Cuántos jugadores tiene un equipo de rugby clásico (rugby unión)?|15|11|13|7
4|¿Cómo se llama ganar los cuatro torneos grandes de tenis?|Grand Slam|Hat trick|Strike|Birdie
4|¿Qué deportes tiene el triatlón?|Nadar, pedalear y correr|Correr, saltar y lanzar|Remar, nadar y trepar|Esquiar, correr y nadar
4|¿Quién fue la primera gimnasta en sacar un 10 en unos Olímpicos?|Nadia Comaneci|Simone Biles|Larisa Latynina|Olga Korbut|Fue en Montreal, en 1976
4|¿Qué país es la cuna del taekwondo?|Corea|Japón|Tailandia|China
4|¿Cuánto mide la pista de una vuelta de atletismo?|400 metros|200 metros|800 metros|1000 metros`,
    cultura: `1|¿Cuántos días tiene una semana?|7|5|6|10
1|¿Cuántos meses tiene un año?|12|10|11|24
1|¿Qué color del semáforo dice «pare»?|Rojo|Verde|Amarillo|Azul
1|¿Qué mes viene después de marzo?|Abril|Mayo|Febrero|Junio
1|¿Qué día va antes del domingo?|Sábado|Lunes|Viernes|Jueves
1|¿Quién apaga los incendios?|Los bomberos|Los panaderos|Los pilotos|Los cantantes
1|¿De qué se hace el queso?|De leche|De harina|De arena|De arroz
1|¿Qué perdió la Cenicienta en la escalera?|Un zapato|Un sombrero|Un anillo|Una llave
1|¿A quién le crece la nariz cuando dice mentiras?|A Pinocho|A Peter Pan|A Aladino|Al Gato con Botas
1|¿Qué hay que ponerse siempre en el carro?|El cinturón|Unos patines|Un paracaídas|Una capa
2|¿Cuántos minutos tiene una hora?|60|100|30|24
2|¿Cuántos días tiene un año bisiesto?|366|365|364|360
2|¿Cuántos años tiene un siglo?|100|10|50|1000
2|¿Cuántos colores se nombran en el arcoíris?|7|5|6|10
2|¿De qué fruta se hace el vino?|De la uva|De la manzana|De la pera|De la mora
2|¿De qué semilla sale el chocolate?|Del cacao|Del café|Del maní|Del trigo
2|¿Qué aparato señala siempre hacia el norte?|La brújula|El reloj|La balanza|El termómetro
2|¿Cómo se llama el niño que no quería crecer y volaba?|Peter Pan|Pinocho|Hansel|Pulgarcito
2|¿Qué país es famoso por inventar la pizza?|Italia|México|China|Grecia
2|¿Cuántas horas tiene un día?|24|12|20|48
3|¿Qué significa la «www» de una página de internet?|World Wide Web|World Web Win|Wide Web World|Web World Wide
3|¿Quién inventó el bombillo práctico que se vendió por todo el mundo?|Thomas Edison|Alexander Graham Bell|Albert Einstein|Guillermo Marconi
3|¿Cuántos años tiene una década?|10|100|5|20
3|¿Cómo se llama el dios griego del rayo?|Zeus|Poseidón|Hades|Apolo
3|¿De qué país viene el sushi?|Japón|China|Tailandia|Corea del Sur
3|¿Cuál es la moneda de Japón?|El yen|El yuan|El won|El dólar
3|¿Qué plato español lleva arroz, azafrán y mariscos o pollo?|Paella|Gazpacho|Tortilla|Fabada
3|¿Cómo se llama el héroe griego que tenía una fuerza enorme?|Heracles|Ulises|Perseo|Orfeo|Los romanos le decían Hércules
3|¿Cuál es el metal del que se hacen casi todas las latas de refresco?|Aluminio|Oro|Plomo|Cobre
3|¿Cuántos bits tiene un byte?|8|2|10|16
4|¿Quién es considerada la primera programadora de la historia?|Ada Lovelace|Marie Curie|Grace Hopper|Hipatia|Escribió instrucciones para una máquina en 1843
4|¿Cómo se llama el mensajero de los dioses griegos, con alas en los pies?|Hermes|Ares|Apolo|Hefesto
4|¿En qué ciudad se entrega el Premio Nobel de la Paz?|Oslo|Estocolmo|Ginebra|París
4|¿Cuál es la moneda del Reino Unido?|La libra esterlina|El euro|La corona|El franco
4|¿Qué número romano es «XL»?|40|60|90|15
4|¿Qué número romano es «MMXX»?|2020|2200|1920|2002
4|¿Qué especia es el estigma seco de una flor?|El azafrán|La canela|La pimienta|El comino
4|¿Qué ciencia estudia las monedas antiguas?|Numismática|Filatelia|Heráldica|Cartografía
4|¿Qué torre italiana está inclinada?|La de Pisa|La de Venecia|La de Roma|La de Milán
4|¿Cuántos lados tiene un dodecágono?|12|10|20|11`
  };

  // ---------- Tablas que arman preguntas solas ----------
  const CAPITALES = [ // [país, capital, nivel]
    ['Francia', 'París', 1], ['Italia', 'Roma', 1], ['España', 'Madrid', 1], ['Japón', 'Tokio', 1], ['Colombia', 'Bogotá', 1], ['Perú', 'Lima', 1], ['Argentina', 'Buenos Aires', 1], ['Chile', 'Santiago', 1], ['Ecuador', 'Quito', 1], ['Venezuela', 'Caracas', 1], ['Cuba', 'La Habana', 1], ['el Reino Unido', 'Londres', 1],
    ['Alemania', 'Berlín', 2], ['Portugal', 'Lisboa', 2], ['Grecia', 'Atenas', 2], ['Egipto', 'El Cairo', 2], ['China', 'Pekín', 2], ['Rusia', 'Moscú', 2], ['Uruguay', 'Montevideo', 2], ['Paraguay', 'Asunción', 2], ['Estados Unidos', 'Washington D. C.', 2], ['Brasil', 'Brasilia', 2], ['Canadá', 'Ottawa', 2], ['Costa Rica', 'San José', 2], ['Honduras', 'Tegucigalpa', 2], ['Nicaragua', 'Managua', 2], ['República Dominicana', 'Santo Domingo', 2],
    ['Austria', 'Viena', 3], ['Polonia', 'Varsovia', 3], ['Suecia', 'Estocolmo', 3], ['Noruega', 'Oslo', 3], ['Finlandia', 'Helsinki', 3], ['Dinamarca', 'Copenhague', 3], ['Irlanda', 'Dublín', 3], ['Hungría', 'Budapest', 3], ['Bélgica', 'Bruselas', 3], ['Turquía', 'Ankara', 3], ['Australia', 'Canberra', 3], ['India', 'Nueva Delhi', 3], ['Corea del Sur', 'Seúl', 3], ['Marruecos', 'Rabat', 3], ['Tailandia', 'Bangkok', 3], ['República Checa', 'Praga', 3], ['Suiza', 'Berna', 3],
    ['Nueva Zelanda', 'Wellington', 4], ['Kenia', 'Nairobi', 4], ['Nigeria', 'Abuya', 4], ['Vietnam', 'Hanói', 4], ['Mongolia', 'Ulán Bator', 4], ['Islandia', 'Reikiavik', 4], ['Bulgaria', 'Sofía', 4], ['Croacia', 'Zagreb', 4], ['Serbia', 'Belgrado', 4], ['Eslovenia', 'Liubliana', 4], ['Etiopía', 'Adís Abeba', 4], ['Senegal', 'Dakar', 4], ['Nepal', 'Katmandú', 4], ['Filipinas', 'Manila', 4], ['Pakistán', 'Islamabad', 4], ['Jamaica', 'Kingston', 4], ['Surinam', 'Paramaribo', 4], ['Letonia', 'Riga', 4], ['Estonia', 'Tallin', 4], ['Lituania', 'Vilna', 4]
  ];
  // Banderas que se dibujan solas (concurso.js). [país, nivel, clase, colores, partes]: h franjas acostadas, v paradas, c cruz nórdica, o círculo, + cruz suiza. Entran solo las que no llevan escudo
  const BANDERAS = {
    co: ['Colombia', 1, 'h', ['#fcd116', '#003893', '#ce1126'], [2, 1, 1]], jp: ['Japón', 1, 'o', ['#ffffff', '#bc002d']], fr: ['Francia', 1, 'v', ['#0055a4', '#ffffff', '#ef4135']], it: ['Italia', 1, 'v', ['#009246', '#ffffff', '#ce2b37']], de: ['Alemania', 1, 'h', ['#000000', '#dd0000', '#ffce00']], ch: ['Suiza', 1, '+', ['#d52b1e', '#ffffff']],
    se: ['Suecia', 2, 'c', ['#006aa7', '#fecc00']], dk: ['Dinamarca', 2, 'c', ['#c8102e', '#ffffff']], fi: ['Finlandia', 2, 'c', ['#ffffff', '#003580']], ua: ['Ucrania', 2, 'h', ['#0057b7', '#ffd700']], be: ['Bélgica', 2, 'v', ['#000000', '#fdda24', '#ef3340']], ie: ['Irlanda', 2, 'v', ['#169b62', '#ffffff', '#ff883e']], ru: ['Rusia', 2, 'h', ['#ffffff', '#0039a6', '#d52b1e']], nl: ['Países Bajos', 2, 'h', ['#ae1c28', '#ffffff', '#21468b']],
    at: ['Austria', 3, 'h', ['#ed2939', '#ffffff', '#ed2939']], pl: ['Polonia', 3, 'h', ['#ffffff', '#dc143c']], ro: ['Rumania', 3, 'v', ['#002b7f', '#fcd116', '#ce1126']], hu: ['Hungría', 3, 'h', ['#ce2939', '#ffffff', '#477050']], ng: ['Nigeria', 3, 'v', ['#008751', '#ffffff', '#008751']], bg: ['Bulgaria', 3, 'h', ['#ffffff', '#00966e', '#d62612']],
    ee: ['Estonia', 4, 'h', ['#0072ce', '#000000', '#ffffff']], lt: ['Lituania', 4, 'h', ['#fdb913', '#006a44', '#c1272d']], am: ['Armenia', 4, 'h', ['#d90012', '#0033a0', '#f2a800']], ci: ['Costa de Marfil', 4, 'v', ['#f77f00', '#ffffff', '#009e60']], ml: ['Malí', 4, 'v', ['#14b53a', '#fcd116', '#ce1126']], gn: ['Guinea', 4, 'v', ['#ce1126', '#fcd116', '#009460']], ga: ['Gabón', 4, 'h', ['#009e60', '#fcd116', '#3a75c4']], bd: ['Bangladés', 4, 'o', ['#006a4e', '#f42a41']]
  };
  const PALABRAS = [ // [español, inglés, nivel, dibujo]
    ['perro', 'dog', 1, '🐶'], ['gato', 'cat', 1, '🐱'], ['pájaro', 'bird', 1, '🐦'], ['pez', 'fish', 1, '🐟'], ['casa', 'house', 1, '🏠'], ['sol', 'sun', 1, '☀️'], ['manzana', 'apple', 1, '🍎'], ['libro', 'book', 1, '📕'], ['rojo', 'red', 1], ['azul', 'blue', 1], ['verde', 'green', 1], ['amarillo', 'yellow', 1], ['agua', 'water', 1, '💧'], ['árbol', 'tree', 1, '🌳'], ['leche', 'milk', 1, '🥛'], ['carro', 'car', 1, '🚗'],
    ['caballo', 'horse', 2, '🐴'], ['ventana', 'window', 2, '🪟'], ['hermano', 'brother', 2], ['hermana', 'sister', 2], ['lluvia', 'rain', 2, '🌧️'], ['nieve', 'snow', 2, '❄️'], ['escuela', 'school', 2, '🏫'], ['silla', 'chair', 2, '🪑'], ['zapato', 'shoe', 2, '👟'], ['pan', 'bread', 2, '🍞'], ['queso', 'cheese', 2, '🧀'], ['cocina', 'kitchen', 2], ['mono', 'monkey', 2, '🐵'], ['estrella', 'star', 2, '⭐'], ['llave', 'key', 2, '🔑'], ['lápiz', 'pencil', 2, '✏️'],
    ['mariposa', 'butterfly', 3, '🦋'], ['puente', 'bridge', 3, '🌉'], ['bosque', 'forest', 3, '🌲'], ['cuchara', 'spoon', 3, '🥄'], ['tijeras', 'scissors', 3, '✂️'], ['paraguas', 'umbrella', 3, '☂️'], ['tortuga', 'turtle', 3, '🐢'], ['abeja', 'bee', 3, '🐝'], ['rodilla', 'knee', 3], ['cielo', 'sky', 3], ['trueno', 'thunder', 3], ['fresa', 'strawberry', 3, '🍓'], ['zanahoria', 'carrot', 3, '🥕'], ['ballena', 'whale', 3, '🐳'],
    ['berenjena', 'eggplant', 4, '🍆'], ['libélula', 'dragonfly', 4], ['escalera de mano', 'ladder', 4, '🪜'], ['hombro', 'shoulder', 4], ['aguja', 'needle', 4], ['terremoto', 'earthquake', 4], ['ardilla', 'squirrel', 4, '🐿️'], ['nutria', 'otter', 4, '🦦'], ['erizo', 'hedgehog', 4, '🦔'], ['faro', 'lighthouse', 4], ['tobillo', 'ankle', 4], ['conocimiento', 'knowledge', 4], ['desarrollo', 'development', 4], ['ola', 'wave', 4, '🌊']
  ];

  // Cada línea se vuelve una pregunta. Su número sale del texto: así se sabe cuáles ya salieron
  const numero = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 2147483647; return h; };
  const BANCO = Object.entries(TEXTO).flatMap(([m, t]) => t.split('\n').map(l => { const [n, p, ok, a, b, c, dato] = l.split('|'), d = p.match(/^\[(.+?)\](.*)$/u); return { m, n: +n, img: d ? d[1] : '', t: d ? d[2] : p, ok, mal: [a, b, c], dato: dato || '', id: numero(m + p + ok) }; }));
  const toma = (l, n, z, menos = []) => { const r = l.filter(x => !menos.includes(x)), s = []; while (s.length < n && r.length) s.push(r.splice(Math.floor(z() * r.length), 1)[0]); return s; };
  for (const [pais, cap, n] of CAPITALES) BANCO.push({ m: 'geo', n, img: '', t: `¿Cuál es la capital de ${pais}?`.replace('de el ', 'del '), ok: cap, arma: z => toma(CAPITALES.filter(q => q[2] === n).map(q => q[1]), 3, z, [cap]), dato: '', id: numero('cap' + pais) });
  for (const [k, [pais, n]] of Object.entries(BANDERAS)) BANCO.push({ m: 'geo', n, img: 'b:' + k, t: '¿De qué país es esta bandera?', ok: pais, arma: z => toma(Object.values(BANDERAS).filter(q => q[1] === n).map(q => q[0]), 3, z, [pais]), dato: '', id: numero('ban' + k) });
  for (const [es, en, n, d] of PALABRAS) { const otras = k => z => toma(PALABRAS.filter(q => q[2] === n).map(q => q[k]), 3, z, [k ? en : es]); BANCO.push({ m: 'ingles', n, img: d || '', t: `¿Cómo se dice «${es}» en inglés?`, ok: en, arma: otras(1), dato: '', id: numero('en' + es) }); if (!d) BANCO.push({ m: 'ingles', n, img: '', t: `¿Qué significa «${en}» en español?`, ok: es, arma: otras(0), dato: '', id: numero('es' + es) }); }

  // Las de matemáticas se inventan en el momento: nunca se acaban
  function cuenta(n, z) {
    const d = (a, b) => a + Math.floor(z() * (b - a + 1)), F = ['🍎', '⭐', '🎈', '🐟', '🍪', '🚗'], q = (t, v, cerca = [1, 2, 3, 10], fin = '', img = '', dato = '') => { const s = new Set([v]); for (let i = 0; s.size < 4 && i < 60; i++) { const k = cerca[Math.floor(z() * cerca.length)], x = v + (z() < .5 ? -k : k); if (x >= 0 || v < 0) s.add(x); } for (let i = 1; s.size < 4; i++) s.add(v + i); const f = x => `${x}${fin}`.replace('-', '−'), l = [...s]; return { t, img, ok: f(v), mal: l.slice(1).map(f), dato }; };
    const T = [
      [() => { const a = d(3, 10), b = d(2, 9); return q(`¿Cuánto es ${a} + ${b}?`, a + b); }, () => { const a = d(8, 18), b = d(2, 7); return q(`¿Cuánto es ${a} − ${b}?`, a - b); }, () => { const k = d(4, 9), f = F[d(0, 5)]; return q('¿Cuántos hay?', k, [1, 2], '', f.repeat(k)); }, () => { const a = d(2, 10); return q(`¿Cuál es el doble de ${a}?`, a * 2, [1, 2, 3]); }, () => { const a = d(1, 6), p = d(1, 3), l = [0, 1, 2, 3].map(i => a + i * p); return q(`¿Qué número sigue? ${l.join(', ')}…`, a + 4 * p, [1, 2, 3]); }, () => { const a = d(5, 12), b = d(1, 4), f = F[d(0, 5)]; return q(`Tienes ${a} ${f} y regalas ${b}. ¿Cuántos te quedan?`, a - b, [1, 2, 3]); }, () => { const l = toma(Array.from({ length: 80 }, (_, i) => i + 11), 4, z), v = Math.max(...l); return { t: '¿Cuál número es el mayor?', img: '', ok: '' + v, mal: l.filter(x => x !== v).map(String), dato: '' }; }],
      [() => { const a = d(3, 9), b = d(3, 9); return q(`¿Cuánto es ${a} × ${b}?`, a * b, [a, b, 1, 2]); }, () => { const a = d(24, 68), b = d(13, 31); return q(`¿Cuánto es ${a} + ${b}?`, a + b, [1, 2, 10]); }, () => { const a = d(45, 95), b = d(12, 38); return q(`¿Cuánto es ${a} − ${b}?`, a - b, [1, 2, 10]); }, () => { const [t, v] = [['un triángulo', 3], ['un cuadrado', 4], ['un pentágono', 5], ['un hexágono', 6], ['un octágono', 8]][d(0, 4)]; return q(`¿Cuántos lados tiene ${t}?`, v, [1, 2, 3]); }, () => { const a = d(2, 6), b = d(3, 9); return q(`Hay ${a} cajas con ${b} colores cada una. ¿Cuántos colores hay?`, a * b, [a, b, 1]); }, () => { const a = d(6, 40) * 2; return q(`¿Cuál es la mitad de ${a}?`, a / 2, [1, 2, 5, 10]); }],
      [() => { const a = d(4, 12), b = d(4, 12); return q(`¿Cuánto es ${a * b} ÷ ${a}?`, b, [1, 2, 3]); }, () => { const a = d(3, 9), b = d(2, 9), c = d(2, 9); return q(`¿Cuánto es ${a} + ${b} × ${c}?`, a + b * c, [a, b, c, 1], '', '', 'Primero se multiplica y después se suma'); }, () => { const p = [10, 25, 50, 20][d(0, 3)], a = d(2, 15) * 20; return q(`¿Cuánto es el ${p} % de ${a}?`, a * p / 100, [5, 10, 2]); }, () => { const a = d(4, 12), b = d(3, 9); return q(`Un rectángulo mide ${a} por ${b} metros. ¿Cuál es su área?`, a * b, [a, b, 2], ' m²'); }, () => { const [f, k, m] = [['la tercera parte', 3, 1], ['la cuarta parte', 4, 1], ['tres cuartos', 4, 3], ['dos tercios', 3, 2]][d(0, 3)], a = d(3, 12) * k; return q(`¿Cuánto ${m > 1 ? 'son' : 'es'} ${f} de ${a}?`, a / k * m, [1, 2, 3, k]); }, () => { const a = d(12, 25), b = d(3, 9); return q(`¿Cuánto es ${a} × ${b}?`, a * b, [a, b, 10]); }],
      [() => { const a = d(11, 19); return q(`¿Cuánto es ${a}²?`, a * a, [a, 10, 2, 20]); }, () => { const a = d(7, 20); return q(`¿Cuál es la raíz cuadrada de ${a * a}?`, a, [1, 2, 3]); }, () => { const x = d(3, 12), a = d(2, 7), b = d(2, 20); return q(`Si ${a}x + ${b} = ${a * x + b}, ¿cuánto vale x?`, x, [1, 2, 3]); }, () => { const P = [23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97], N = [21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93], v = P[d(0, P.length - 1)]; return { t: '¿Cuál de estos números es primo?', img: '', ok: '' + v, mal: toma(N, 3, z).map(String), dato: 'Un primo solo se divide entre 1 y él mismo' }; }, () => { const a = d(3, 12), b = d(13, 25); return q(`¿Cuánto es ${a} − ${b}?`, a - b, [1, 2, 10]); }, () => { const p = [15, 30, 35, 45, 60, 75][d(0, 5)], a = d(2, 9) * 40; return q(`¿Cuánto es el ${p} % de ${a}?`, a * p / 100, [6, 10, 20, 4]); }, () => { const n = d(5, 10); return q(`¿Cuánto es 2 a la ${n}?`, 2 ** n, [2, 4, 8, 16], '', '', 'Es 2 multiplicado por sí mismo muchas veces'); }]
    ][n - 1]; return { m: 'mate', n, id: 0, ...T[d(0, T.length - 1)]() };
  }
  // Una pregunta lista: con sus cuatro respuestas revueltas. vistas: las que ya salieron (se repiten solo si no queda otra)
  function saca(m, n, z = Math.random, vistas = new Set()) {
    const l = BANCO.filter(q => q.m === m && q.n === n), libres = l.filter(q => !vistas.has(q.id)); if (m !== 'mate' && !l.length) return null; const de = libres.length ? libres : l, q = m === 'mate' ? cuenta(n, z) : de[Math.floor(z() * de.length)], o = toma([q.ok, ...(q.arma ? q.arma(z) : q.mal)], 4, z);
    if (q.id) vistas.add(q.id); return { m, n, id: q.id, t: q.t, img: q.img, dato: q.dato, o, ok: o.indexOf(q.ok) };
  }
  return { MATERIAS, BANCO, BANDERAS, CAPITALES, PALABRAS, materia: id => MATERIAS.find(q => q[0] === id), saca };
})();
if (typeof module !== 'undefined') module.exports = Preguntas;

},
'js/combate.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
'use strict';
// 🥊 El árbitro del combate 1 contra 1. Es deporte: casco, guantes, saludo y puntos por toque. No hay sangre, ni daño, ni barra de vida; quien cae se sienta y se levanta.
// SOLO se combate en el ring de la Isla Dojo. No lleves esto a la calle ni a ningún otro mapa.
// Lo usan el servidor (con amigos) y el teléfono (contra un rival). Cómo se ve está en duelo.js.
const Combate = (() => {
  const reglas = typeof module !== 'undefined' ? require('js/reglas.js') : Reglas, ID = 'd_combate', entre = (v, a, b) => Math.max(a, Math.min(b, v)), red = v => Math.round(v * 100) / 100;
  reglas.JUEGOS.push({ id: ID, ico: '🥊', nombre: 'Combate en el ring', texto: 'Uno contra uno, con casco y guantes. Gana quien haga más toques', color: 0xe0364a, olim: true, combate: true, dura: 300 });
  // prep: segundos antes de tocar · largo: hasta dónde llega · fin: segundos para recuperarse · pt: puntos · aire: cuánto cansa
  const GOLPES = [{ prep: .14, largo: 1.6, fin: .26, pt: 1, aire: .12 }, { prep: .3, largo: 2.15, fin: .4, pt: 2, aire: .24 }, { prep: .42, largo: 2.5, fin: .55, pt: 3, aire: 0 }];
  const META = 10, DURA = 40, BORDE = 5, JUNTOS = 1, HABIL = ['fuerza', 'resistencia', 'agilidad', 'equilibrio', 'concentracion']; // META: toques para ganar la ronda antes de tiempo
  const CINTAS = [['Blanca', 0xffffff], ['Amarilla', 0xffd21f], ['Naranja', 0xff8a1f], ['Verde', 0x2fb95a], ['Azul', 0x2f7be0], ['Morada', 0x8a4fd8], ['Café', 0x7a4a2a], ['Negra', 0x1b1b22]];
  // Los rivales de cada cinta: al ganarle a uno se gana la cinta siguiente. Su número es −1, −2… según la fila
  const RIVALES = [
    { nombre: 'Leo', look: { peinado: 'corto', camisa: 'verde', piel: 'e', pelo: 'negro' } }, { nombre: 'Mía', look: { peinado: 'coletas', camisa: 'morada', piel: 'a', pelo: 'rojizo' } }, { nombre: 'Tomás', look: { camisa: 'naranja', piel: 'c', pelo: 'cafe' } }, { nombre: 'Luna', look: { peinado: 'largo', camisa: 'azul', piel: 'd', pelo: 'negro' } },
    { nombre: 'Samu', look: { peinado: 'crespo', camisa: 'roja', piel: 'f', pelo: 'negro' } }, { nombre: 'Vale', look: { peinado: 'largo', camisa: 'arcoiris', piel: 'c', pelo: 'rubio' } }, { nombre: 'Bambú', maestro: true, look: { camisa: 'verde', piel: 'a', pelo: 'cafe' } }
  ];
  // Las habilidades viajan en un solo número: cinco niveles de 0 a 19
  const empaca = l => l.reduce((s, n) => s * 21 + entre(Math.round(n) || 0, 0, 20), 0), abre = v => { const l = []; for (let k = 0; k < 5; k++) { l.unshift(v % 21 / 20); v = Math.floor(v / 21); } return l; };

  // rival: con quién se practica (0 a 6). Con amigos no hace falta
  function crear(id, jug, t, azar = Math.random, corto = 0, rival = 0) {
    if (!jug.length) return null; const g = { id: ID, olim: true, combate: true, jug: [...jug], azar, dura: corto ? Math.min(DURA, corto) : DURA, ini: t, ult: t, i: -1, p: {}, gan: {}, hab: {}, listos: [], ev: [], sq: 0, fin: t + 36e5 };
    if (jug.length === 1) { g.nivel = entre(Math.floor(rival) || 0, 0, RIVALES.length - 1); g.riv = -1 - g.nivel; g.hab[g.riv] = empaca(HABIL.map(() => g.nivel * 1.6)); }
    g.todos = [...jug, ...(g.riv ? [g.riv] : [])]; for (const q of g.todos) g.p[q] = g.gan[q] = 0; g.meta = g.todos.length > 2 ? 1 : 2; // de a dos: dos rondas de tres. Con más gente, una ronda, para que nadie espere mucho
    g.cola = g.todos.slice(2); aviso(g, t, g.todos[0], g.todos[1]); return g;
  }
  const otro = (g, id) => g.par[0] === id ? g.par[1] : g.par[0], pasa = (g, t, f, s) => { g.f = f; g.listos = []; g.hasta = t + s * 1000; };
  const evento = (g, que, id, n = 0) => { g.ev.push([++g.sq, que, id, n]); if (g.ev.length > 8) g.ev.shift(); };
  function aviso(g, t, a, b) { g.i++; g.par = [a, b]; g.r = { [a]: 0, [b]: 0 }; g.tot = { [a]: 0, [b]: 0 }; g.blo = { [a]: 0, [b]: 0 }; g.n = 0; frente(g); pasa(g, t, 'aviso', g.i ? 10 : 25); }
  function frente(g) { g.c = {}; g.oro = false; g.par.forEach((id, k) => { const [fu, re, ag, eq, co] = abre(g.hab[id] || 0); g.c[id] = { x: k ? 1.9 : -1.9, m: 0, st: 0, u: 0, gu: 0, ai: 1, ki: 0, pt: 0, inv: 0, fu, re, ag, eq, co, ia: 0, ata: 0 }; }); }
  function saludo(g, t) { g.n++; frente(g); pasa(g, t, 'saludo', 2.8); }

  // ---------- Lo que se puede hacer ----------
  const VUELVE = c => c.st === 4 ? .42 * (1 - .25 * c.eq) : 1.15 * (1 - .25 * c.eq); // cuánto dura el tropezón o estar sentado
  function lanza(g, id, k) { const c = g.c[id], G = GOLPES[k]; if (!c || !G || c.st || (k === 2 ? c.ki < 1 : c.ai < G.aire)) return false; c.st = k + 1; c.u = 0; c.hecho = 0; c.gu = 0; if (k === 2) { c.ki = 0; evento(g, 'kiai', id); } c.ai = Math.max(0, c.ai - G.aire); return true; }
  function toca(g, id, k) {
    const c = g.c[id], o2 = otro(g, id), o = g.c[o2], G = GOLPES[k], s = Math.sign(o.x - c.x) || 1; c.hecho = 1; if (Math.abs(o.x - c.x) > G.largo || o.inv > 0 || o.st >= 4) return evento(g, 'aire', id);
    if (o.gu) { g.blo[o2]++; o.ki = Math.min(1, o.ki + .2 * (1 + .3 * o.co)); o.ai = Math.max(0, o.ai - .1); c.u -= .14; if (k < 2) { c.x -= s * .45; return evento(g, 'tapa', o2); } }
    const pt = o.gu ? 1 : G.pt, contra = o.st > 0 && k > 0; c.pt += pt; g.tot[id] += pt; c.ki = Math.min(1, c.ki + (k === 2 ? 0 : .22) * (1 + .3 * c.co)); o.ki = Math.min(1, o.ki + .16); // a quien le tocan también se le llena: siempre se puede remontar
    if (!o.gu || k === 2) { o.st = k === 2 || contra ? 5 : 4; o.u = 0; o.gu = 0; } o.x += s * (.5 + k * .25) * (1 + .25 * c.fu); evento(g, 'toque', id, pt);
  }
  function fisica(g, dt) {
    for (const id of g.par) { const c = g.c[id], o = g.c[otro(g, id)], s = Math.sign(o.x - c.x) || 1; c.inv = Math.max(0, c.inv - dt);
      if (c.st >= 4) { c.u += dt; if (c.u >= VUELVE(c)) { c.st = 0; c.inv = .45; } } else if (c.st) { const k = c.st - 1, G = GOLPES[k]; c.u += dt; if (k === 2 && c.u < G.prep && Math.abs(o.x - c.x) > 1.3) c.x += s * 4.6 * dt; if (!c.hecho && c.u >= G.prep) toca(g, id, k); if (c.u >= G.prep + G.fin) c.st = 0; }
      if (c.gu) { c.ai -= .17 * dt * (1 - .3 * c.re); if (c.ai <= 0) { c.ai = 0; c.gu = 0; } } else c.ai = Math.min(1, c.ai + (c.st ? .1 : .3) * (1 + .3 * c.re) * dt);
      if (c.st < 4) c.x += c.m * (c.m === s ? 3.3 : 2.8) * (1 + .12 * c.ag) * (c.st ? .3 : c.gu ? .45 : 1) * dt; }
    const [a, b] = g.par.map(id => g.c[id]), izq = a.x <= b.x ? a : b, der = izq === a ? b : a, f = JUNTOS - (der.x - izq.x); if (f > 0) { izq.x -= f / 2; der.x += f / 2; } // no se atraviesan
    izq.x = entre(izq.x, -BORDE, BORDE - JUNTOS); der.x = entre(der.x, izq.x + JUNTOS, BORDE);
  }
  // El rival de la práctica: mientras más alta la cinta, más rápido y más atento
  function piensa(g, t) {
    const id = g.riv, c = g.c[id], o = g.c[otro(g, id)], L = g.nivel / 6, r = g.azar; if (t < c.ia) return; c.ia = t + (560 - 340 * L) * (.7 + r() * .6); const d = Math.abs(o.x - c.x), s = Math.sign(o.x - c.x) || 1; c.m = 0; c.gu = 0; if (c.st) return;
    if (o.st > 0 && o.st < 4 && d < 2.7 && r() < .1 + .58 * L && c.ai > .15) { c.gu = 1; c.ia = t + 380; return; } if (o.st >= 4 || o.inv > 0) { c.m = d < 1.8 && r() < .5 ? -s : 0; return; }
    if (c.ki >= 1 && d < 2.7 && r() < .3 + .4 * L) return void lanza(g, id, 2); if (t >= c.ata && d < 2.1 && c.ai > .25 && r() < .5 + .4 * L) { if (lanza(g, id, d < 1.5 && r() < .65 ? 0 : 1)) c.ata = t + (1500 - 1150 * L) * (.7 + r() * .6); return; }
    c.m = d > 1.9 ? s : r() < .45 ? -s : r() < .5 ? s : 0; if (!c.m && c.ai > .5 && r() < L * .5) c.gu = 1;
  }

  // ---------- Las etapas: aviso → (saludo → pelea → ronda) → gana → … → podio ----------
  function cierra(g, t) { // se acabó la ronda
    const [a, b] = g.par, A = g.c[a].pt, B = g.c[b].pt; let w = A > B ? a : B > A ? b : 0; g.gr = w; if (w) g.r[w]++; else { g.r[a]++; g.r[b]++; }
    for (const id of g.par) { g.c[id].m = g.c[id].gu = g.c[id].st = 0; } evento(g, 'ronda', w); pasa(g, t, 'ronda', 5);
  }
  function vence(g, t, w) { const l = otro(g, w); g.w = w; g.gan[w]++; g.p[w] = g.gan[w]; g.orden = [w, ...(g.orden || [w]).filter(q => q !== w && q !== l)]; g.orden.splice(1, 0, l); g.orden = g.orden.filter(q => g.todos.includes(q)); evento(g, 'gana', w); pasa(g, t, 'gana', 5.5); }
  function decide(g) { const [a, b] = g.par, m = [g.r, g.tot, g.blo].find(q => q[a] !== q[b]); return m ? m[a] > m[b] ? a : b : g.azar() < .5 ? a : b; } // empate en rondas: toques; después, guardias; y si no, los jurados
  function paso(g, t) {
    const dt = entre((t - g.ult) / 1000, 0, .1), todos = g.jug.every(i => g.listos.includes(i)); g.ult = t;
    if (g.f === 'aviso') { if (todos && g.hasta - t > 600) { g.hasta = t + 600; return true; } if (t < g.hasta) return false; saludo(g, t); return true; }
    if (g.f === 'saludo') { if (t < g.hasta) return false; pasa(g, t, 'pelea', g.dura); return true; }
    if (g.f === 'pelea') { if (g.riv && g.par.includes(g.riv)) piensa(g, t); for (let q = dt; q > 1e-4; q -= .025) fisica(g, Math.min(.025, q)); const [a, b] = g.par.map(i => g.c[i].pt); if (a >= META || b >= META || (g.oro && a !== b)) cierra(g, t); else if (t >= g.hasta) { if (a === b && !g.oro) { g.oro = true; g.hasta = t + 15000; evento(g, 'oro', 0); } else cierra(g, t); } return true; }
    if (g.f === 'ronda') { if (t < g.hasta && !(todos && g.hasta - t < 2500)) return false; const [a, b] = g.par, m = Math.max(g.r[a], g.r[b]); if (g.n >= g.meta * 2 - 1 || (m >= g.meta && g.r[a] !== g.r[b])) vence(g, t, decide(g)); else saludo(g, t); return true; }
    if (g.f === 'gana') { if (t < g.hasta) return false; const s = g.cola.shift(); if (s) aviso(g, t, g.w, s); else pasa(g, t, 'podio', 25); return true; } // quien gana se queda y entra el siguiente
    return t >= g.hasta ? 'fin' : false;
  }
  // k: 0 moverse (−1, 0, 1) · 1 atacar (0 puño, 1 patada, 2 súper) · 2 listo · 3 guardia (0 o 1) · 5 habilidades · 6 animar desde la tribuna
  function tocar(g, id, k, v) {
    if (!g.jug.includes(id) || !Number.isInteger(k) || !Number.isInteger(v)) return false; const c = g.par.includes(id) && g.c[id];
    if (k === 5) { if (g.hab[id] !== undefined || v < 0 || v >= 21 ** 5) return false; g.hab[id] = v; if (c && g.f === 'aviso') frente(g); return false; }
    if (k === 2) { if ((g.f !== 'aviso' && g.f !== 'ronda') || g.listos.includes(id)) return false; g.listos.push(id); return true; }
    if (g.f !== 'pelea') return false; if (k === 6) { const t = g.ult; if (c || v < 0 || v > 3 || t - ((g.anima = g.anima || {})[id] || -1e4) < 900) return false; g.anima[id] = t; evento(g, 'anima', id, v); return true; }
    if (!c) return false; if (k === 0) { if (Math.abs(v) <= 1) c.m = v; return false; } if (k === 1) return lanza(g, id, v); if (k === 3) { if (v && (c.st || c.ai < .08)) return false; c.gu = v ? 1 : 0; return true; } return false;
  }
  function quitar(g, id) {
    g.jug = g.jug.filter(i => i !== id); g.listos = g.listos.filter(i => i !== id); g.cola = g.cola.filter(i => i !== id); g.todos = g.todos.filter(i => i !== id); if (g.orden) g.orden = g.orden.filter(i => i !== id);
    if (!g.jug.length || g.f === 'podio' || !g.par.includes(id)) return; const w = otro(g, id); if (g.f === 'gana') { g.w = w; if (!g.orden.length) g.orden = [w]; return; } vence(g, g.ult, w); g.orden = g.orden.filter(i => i !== id);
  }
  const ver = (g, id, t) => ({ j: ID, ini: g.ini, f: g.f, i: g.i, n: g.n, me: g.meta, s: Math.max(0, Math.ceil((g.hasta - t) / 1000)), q: g.par, r: g.par.map(i => g.r[i] || 0), c: g.par.map(i => { const c = g.c[i]; return [red(c.x), c.st, red(c.u), c.gu, red(c.ai), red(c.ki), c.pt]; }), ev: g.ev, l: g.todos.map(i => [i, g.gan[i]]), co: g.cola, li: g.listos, ...(g.oro ? { oro: 1 } : {}), ...(g.f === 'ronda' ? { gr: g.gr } : {}), ...(g.f === 'gana' ? { w: g.w } : {}), ...(g.f === 'podio' ? { o: g.orden.map(i => [i, g.gan[i]]) } : {}) });
  return { ID, GOLPES, META, BORDE, JUNTOS, CINTAS, RIVALES, HABIL, VUELVE, empaca, abre, crear, paso, tocar, quitar, ver, gano: () => true };
})();
if (typeof module !== 'undefined') module.exports = Combate;

},
'js/fiestamas.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
'use strict';
// 🎉 Más juegos de fiesta: mímica, palabra prohibida, ¿quién soy?, ¿quién de nosotros? y verdades y retos. Se juegan hablando, en la misma sala.
// Aquí están las palabras y las reglas (mesa.js explica crear, paso, tocar, ver y sale). Cómo se ven está en fiestamasvista.js. Todo amable: nada que dé pena o moleste a alguien.
const FiestaMas = (() => {
  const nodo = typeof module !== 'undefined', M = nodo ? require('js/mesa.js') : Mesa, F = nodo ? require('js/fiesta.js') : Fiesta, { dado, mezcla, hasta, da, espera, acaba, avisa } = M.ayuda;
  const MIMICA = ['Lavarse los dientes', 'Volar una cometa', 'Montar en bicicleta', 'Pescar', 'Bailar', 'Tocar guitarra', 'Tocar piano', 'Nadar', 'Dormir', 'Cepillar un gato', 'Pasear un perro', 'Abrir un regalo', 'Comer espagueti', 'Comer helado', 'Hacer una torta', 'Barrer', 'Lavar platos', 'Planchar', 'Tender la cama', 'Manejar un bus', 'Jugar fútbol', 'Jugar tenis', 'Lanzar una bola de nieve', 'Hacer un muñeco de nieve', 'Tomarse una selfi', 'Leer un libro', 'Escribir una carta', 'Hablar por teléfono', 'Subir una escalera', 'Remar en un bote', 'Montar a caballo', 'Saltar lazo', 'Inflar un globo', 'Soplar las velas', 'Tener frío', 'Tener calor', 'Caminar en la Luna', 'Buscar las llaves', 'Pelar un banano', 'Hacer palomitas', 'Pintar una pared', 'Regar las plantas', 'Ponerse los zapatos', 'Peinarse', 'Cargar algo pesado', 'Caminar contra el viento', 'Estar en un trancón', 'Picarle un mosquito', 'Estornudar', 'Robot', 'Mono', 'Canguro', 'Pingüino', 'Elefante', 'Gallina', 'Serpiente', 'Pirata', 'Papá Noel', 'Reno', 'Superhéroe', 'Zombi con sueño', 'Mago', 'Director de orquesta', 'Astronauta', 'Bebé', 'Estatua', 'Montaña rusa', 'Ascensor', 'Lavadora', 'Reloj'];
  // [palabra, lo que no se puede decir]
  const PROHIBIDA = [['Navidad', 'Regalo', 'Diciembre', 'Árbol'], ['Playa', 'Arena', 'Mar', 'Sol'], ['Pizza', 'Queso', 'Redonda', 'Italia'], ['Perro', 'Guau', 'Mascota', 'Animal'], ['Colegio', 'Profesor', 'Estudiar', 'Niños'], ['Helado', 'Frío', 'Cono', 'Dulce'], ['Avión', 'Volar', 'Cielo', 'Viajar'], ['Fútbol', 'Balón', 'Gol', 'Cancha'], ['Cama', 'Dormir', 'Cobija', 'Cuarto'], ['Zapato', 'Pie', 'Media', 'Caminar'], ['Nevera', 'Frío', 'Cocina', 'Comida'], ['Cumpleaños', 'Torta', 'Velas', 'Años'], ['Lluvia', 'Agua', 'Paraguas', 'Nube'], ['Elefante', 'Trompa', 'Grande', 'Gris'], ['Luna', 'Noche', 'Cielo', 'Redonda'], ['Bicicleta', 'Pedal', 'Ruedas', 'Casco'], ['Abuela', 'Mamá', 'Familia', 'Nietos'], ['Celular', 'Llamar', 'Pantalla', 'Aplicación'], ['Chocolate', 'Dulce', 'Café', 'Comer'], ['Doctor', 'Hospital', 'Enfermo', 'Curar'], ['Libro', 'Leer', 'Páginas', 'Cuento'], ['Música', 'Canción', 'Oír', 'Bailar'], ['Gato', 'Miau', 'Bigotes', 'Ratón'], ['Piscina', 'Nadar', 'Agua', 'Clavado'], ['Bombero', 'Fuego', 'Manguera', 'Rojo'], ['Sueño', 'Dormir', 'Noche', 'Soñar'], ['Huevo', 'Gallina', 'Desayuno', 'Cáscara'], ['Tren', 'Vagón', 'Riel', 'Estación'], ['Reloj', 'Hora', 'Tiempo', 'Minutos'], ['Vaca', 'Leche', 'Muu', 'Finca'], ['Cine', 'Película', 'Pantalla', 'Palomitas'], ['Sopa', 'Caliente', 'Cuchara', 'Plato'], ['Espejo', 'Verse', 'Reflejo', 'Baño'], ['Jabón', 'Lavar', 'Manos', 'Espuma'], ['Pirata', 'Barco', 'Tesoro', 'Parche'], ['Globo', 'Inflar', 'Fiesta', 'Aire'], ['Dinosaurio', 'Extinto', 'Grande', 'Huesos'], ['Taxi', 'Carro', 'Pagar', 'Conductor'], ['Foto', 'Cámara', 'Sonreír', 'Selfi'], ['Arepa', 'Maíz', 'Queso', 'Desayuno'], ['Circo', 'Payaso', 'Carpa', 'Mago'], ['Robot', 'Máquina', 'Metal', 'Humano'], ['Escalera', 'Subir', 'Bajar', 'Escalón'], ['Vacaciones', 'Descansar', 'Viajar', 'Colegio'], ['Fantasma', 'Susto', 'Sábana', 'Blanco'], ['Nieve', 'Frío', 'Blanca', 'Muñeco'], ['Limón', 'Ácido', 'Verde', 'Jugo'], ['Banano', 'Amarillo', 'Mono', 'Fruta']];
  const VERDADES = ['¿Cuál es el mejor regalo que has recibido?', '¿Qué comida no te gusta para nada?', '¿Qué te da mucha risa?', '¿Cuál fue tu mejor día de este año?', '¿Qué superpoder te gustaría tener?', '¿A qué le tenías miedo cuando eras más pequeño?', '¿Qué canción te sabes completa?', '¿Qué te gusta más de tu familia?', '¿Cuál es tu dulce favorito?', '¿Qué harías si fueras presidente por un día?', '¿Qué animal te gustaría ser?', '¿Qué fue lo más chistoso que te pasó en el colegio o el trabajo?', '¿A dónde te gustaría viajar?', '¿Qué quieres aprender el próximo año?', '¿A quién de esta sala le darías las gracias y por qué?', '¿Qué es lo primero que haces al despertar?', '¿Cuál es tu película favorita?', '¿Qué haces cuando nadie te ve?', '¿Qué cosa siempre se te pierde?', '¿Qué comerías todos los días?', '¿Cuál es tu recuerdo más bonito de Navidad?', '¿Qué apodo te gustaría tener?', '¿Qué te da pereza hacer?', '¿Qué trabajo te gustaría tener por un día?', '¿Qué cosa haces mejor que nadie?', '¿Con qué personaje te gustaría cenar?', '¿Qué invento le hace falta al mundo?', '¿Cuál ha sido tu mejor travesura?', '¿Qué te hace sentir valiente?', '¿Qué deseo pides para esta familia?'];
  const RETOS = ['Canta un pedacito de un villancico', 'Baila 15 segundos sin música', 'Habla como robot hasta tu próximo turno', 'Imita a alguien de la familia con cariño', 'Haz reír a alguien sin tocarlo', 'Camina como pingüino por la sala', 'Di un trabalenguas dos veces', 'Dale un abrazo a quien tú quieras', 'Di algo bonito de cada persona', 'Haz tu mejor cara chistosa', 'Cuenta un chiste', 'Quédate como estatua hasta contar 20', 'Imita tres animales seguidos', 'Habla cantando durante un minuto', 'Haz como si fueras un presentador de noticias', 'Aplaude con los codos', 'Cuenta de 20 a 1 sin equivocarte', 'Inventa un poema de dos líneas', 'Desfila como modelo', 'Haz el sonido de una motosierra, un gallo y un tren', 'Para en un solo pie mientras todos cuentan 15', 'Di los días de la semana al revés', 'Actúa como si estuvieras en cámara lenta', 'Haz una declaración de amor a una cuchara', 'Sirve de mesero: pregúntale a alguien qué quiere tomar', 'Ríete como Papá Noel', 'Escribe tu nombre en el aire con la nariz', 'Haz un comercial de un zapato', 'Tómense una foto todos juntos', 'Enseña un paso de baile y que todos lo repitan'];
  // ¿Quién de nosotros…? Solo cosas simpáticas
  const QUIEN = ['se ríe más duro?', 'come más dulce?', 'se levanta más tarde?', 'baila mejor?', 'canta en la ducha?', 'pierde siempre las llaves?', 'sería el mejor astronauta?', 'se haría amigo de un extraterrestre?', 'llora con las películas?', 'da los mejores abrazos?', 'cuenta los mejores chistes?', 'se comería la última empanada?', 'se quedaría dormido en el cine?', 'ganaría una carrera de costales?', 'adoptaría diez perros?', 'sería famoso en internet?', 'cocina más rico?', 'es más paciente?', 'se pierde aunque tenga mapa?', 'habla hasta dormido?', 'sería el mejor detective?', 'abriría un regalo antes de tiempo?', 'viviría feliz en la playa?', 'sería capaz de cruzar la selva?', 'toma más fotos?', 'es más ordenado?', 'se disfrazaría en cualquier momento?', 'inventaría una máquina loca?', 'gana casi siempre en los juegos?', 'ayuda más en la casa?', 'le tiene miedo a una cucaracha?', 'sería el mejor profesor?', 'se subiría primero a la montaña rusa?', 'guarda más cosas viejas?', 'sería un buen superhéroe?', 'se come lo que dejan los demás?', 'llega siempre temprano?', 'haría reír a una estatua?', 'sabe más canciones?', 'podría vivir sin celular?'];
  const PERSONAJES = F.TEMAS.filter(q => ['Animales', 'Comida', 'Oficios', 'Personajes'].includes(q.nombre)).flatMap(q => q.l.map(p => [p[0], `${q.ico} ${q.nombre}`]));

  // Saca una carta que no haya salido
  const nueva = (g, total) => { let l = hasta(total).filter(i => !g.us.includes(i)); if (!l.length) { g.us = []; l = hasta(total); } const i = l[dado(g, l.length)]; g.us.push(i); return i; };
  const fila = (g, max) => { const o = mezcla(g, g.jug); g.cola = []; for (let i = 0; i < (g.jug.length <= max ? 2 : 1); i++) g.cola.push(...o); g.n = g.cola.length; g.r = 0; };

  // ---------- Una persona actúa o explica y los demás adivinan ----------
  // Etapas: listo (¿quién sigue?) → actua (con reloj; salen palabras hasta que se acabe) → muestra → siguiente persona
  const SEG = 75, adivinen = (cartas, alReves) => {
    const A = {
      crear(g, t) { g.us = []; fila(g, 4); A.turno(g, t); },
      turno(g, t) { if (g.r >= g.n || !g.cola.length) return acaba(g, t); g.r++; g.va = g.cola.shift(); g.pasa = 0; g.hechas = []; g.f = 'listo'; espera(g, t, 40000); },
      arranca(g, t) { g.c = nueva(g, cartas.length); g.f = 'actua'; espera(g, t, SEG * 1000); },
      paso(g, t) { if (t < g.hasta) return false; if (g.f === 'listo') A.arranca(g, t); else if (g.f === 'actua') { g.f = 'muestra'; espera(g, t, 7000); } else A.turno(g, t); return true; },
      tocar(g, id, k, v, t) {
        if (g.f === 'listo') { if (id !== g.va || k) return false; A.arranca(g, t); return true; } if (g.f !== 'actua') return false; const manda = alReves ? id !== g.va : id === g.va; if (!manda) return false;
        if (k === 0) { if (alReves) { if (v !== g.c) return false; da(g, g.va, 2); } else { if (v === g.va || !g.jug.includes(v)) return false; da(g, v, 2); da(g, g.va, 1); } g.hechas.push([g.c, alReves ? g.va : v]); avisa(g, 'acierto', alReves ? g.va : v); g.c = nueva(g, cartas.length); return true; }
        if (k === 1 && v === g.c && g.pasa < 3) { g.pasa++; g.c = nueva(g, cartas.length); avisa(g, 'otrapal', g.va); return true; } return false; // v es la carta que se veía: así dos toques a la vez no se saltan dos
      },
      sale(g, id, t) { g.cola = g.cola.filter(i => i !== id); g.n = g.r + g.cola.length; if (g.va === id) A.turno(g, t); },
      ver: (g, id) => ({ va: g.va, tu: g.f === 'fin' ? 0 : g.va, r: g.r, n: g.n, al: alReves ? 1 : 0, pasa: 3 - g.pasa, hechas: g.hechas.length, ...(g.f === 'actua' && (id === g.va) !== !!alReves ? { c: g.c, car: cartas[g.c] } : {}), ...(g.f === 'muestra' ? { lista: g.hechas.map(([c, i]) => [cartas[c][0], i]) } : {}) })
    }; return A;
  };

  // ---------- ¿Quién de nosotros? ----------
  const RONDAS = 10, quien = {
    crear(g, t) { g.us = []; g.r = 0; g.v = {}; if (g.jug.length < 3) return acaba(g, t); quien.ronda(g, t); },
    ronda(g, t) { if (g.r >= RONDAS) return acaba(g, t); g.r++; g.v = {}; g.q = nueva(g, QUIEN.length); g.f = 'piensa'; espera(g, t, 30000); },
    paso(g, t) {
      if (g.f === 'piensa' && (t >= g.hasta || g.jug.every(i => g.v[i]))) { const n = {}; for (const v of Object.values(g.v)) n[v] = (n[v] || 0) + 1; const m = Math.max(0, ...Object.values(n)); g.mas = m ? Object.keys(n).map(Number).filter(i => n[i] === m) : []; for (const i of g.jug) if (g.mas.includes(g.v[i])) da(g, i, 1); g.votos = Object.entries(g.v).map(([a, b]) => [+a, b]); g.f = 'muestra'; espera(g, t, 8000); return true; }
      if (t < g.hasta) return false; quien.ronda(g, t); return true;
    },
    tocar(g, id, k, v) { if (g.f !== 'piensa' || k || !g.jug.includes(v) || g.v[id] === v) return false; g.v[id] = v; return true; },
    sale(g, id, t) { if (g.jug.length < 3) { avisa(g, 'pocos'); return acaba(g, t); } for (const i in g.v) if (g.v[i] === id) delete g.v[i]; if (g.votos) g.votos = g.votos.filter(q => !q.includes(id)); if (g.mas) g.mas = g.mas.filter(i => i !== id); },
    ver: (g, id) => ({ q: g.q === undefined ? '' : QUIEN[g.q], r: g.r, n: RONDAS, mio: g.v[id] || 0, ya: Object.keys(g.v).map(Number), ...(g.f === 'muestra' ? { mas: g.mas, votos: g.votos } : {}) })
  };

  // ---------- Verdades y retos ----------
  const retos = {
    crear(g, t) { g.us = []; g.us2 = []; fila(g, 6); retos.turno(g, t); },
    turno(g, t) { if (!g.cola.length) return acaba(g, t); g.r++; g.va = g.cola.shift(); g.ap = []; g.c = -1; g.cambia = 1; g.f = 'escoge'; espera(g, t, 30000); },
    saca(g) { const u = g.us; if (g.k) { g.us = g.us2; g.c = nueva(g, RETOS.length); g.us2 = g.us; g.us = u; } else g.c = nueva(g, VERDADES.length); },
    cierra(g, t) { da(g, g.va, 1 + Math.min(3, g.ap.length)); g.f = 'muestra'; espera(g, t, 4500); return true; },
    paso(g, t) { if (t < g.hasta) return false; if (g.f === 'escoge') { g.k = dado(g, 2); retos.saca(g); g.f = 'hace'; espera(g, t, 120000); } else if (g.f === 'hace') retos.cierra(g, t); else retos.turno(g, t); return true; },
    tocar(g, id, k, v, t) {
      if (g.f === 'escoge') { if (id !== g.va || (k !== 0 && k !== 1)) return false; g.k = k; retos.saca(g); g.f = 'hace'; espera(g, t, 120000); return true; }
      if (g.f !== 'hace') return false; if (id !== g.va) { if (k !== 2 || g.ap.includes(id)) return false; g.ap.push(id); avisa(g, 'aplauso', id); return true; }
      if (k === 4 && g.cambia) { g.cambia = 0; retos.saca(g); return true; } return k === 3 && retos.cierra(g, t);
    },
    sale(g, id, t) { g.cola = g.cola.filter(i => i !== id); g.ap = g.ap.filter(i => i !== id); g.n = g.r + g.cola.length; if (g.va === id) retos.turno(g, t); },
    ver: g => ({ va: g.va, tu: g.f === 'fin' ? 0 : g.va, r: g.r, n: g.n, k: g.k || 0, carta: g.c < 0 ? '' : (g.k ? RETOS : VERDADES)[g.c], ap: g.ap, cambia: g.cambia })
  };

  M.agregar([
    { id: 't_mimica', fiesta: true, max: 12, dura: 3600, ico: '🎭', nombre: 'Mímica', texto: 'Actúa la palabra sin hablar. ¡Los demás la adivinan!' },
    { id: 't_prohibida', fiesta: true, max: 12, dura: 3600, ico: '🤐', nombre: 'Palabra prohibida', texto: 'Explica la palabra sin decir las tres que están prohibidas' },
    { id: 't_quiensoy', fiesta: true, max: 12, dura: 3600, ico: '🤔', nombre: '¿Quién soy?', texto: 'Todos saben quién eres, menos tú. Pregunta y te dicen sí o no' },
    { id: 't_quienes', fiesta: true, min: 3, max: 12, dura: 3600, ico: '👉', nombre: '¿Quién de nosotros?', texto: '¿Quién se ríe más duro? Voten todos a la vez. De 3 a 12' },
    { id: 't_verdad', fiesta: true, max: 12, dura: 3600, ico: '🎤', nombre: 'Verdades y retos', texto: 'Escoge una pregunta amable o un reto chistoso. ¡Gana aplausos!' }
  ], { t_mimica: adivinen(MIMICA.map(q => [q])), t_prohibida: adivinen(PROHIBIDA), t_quiensoy: adivinen(PERSONAJES, true), t_quienes: quien, t_verdad: retos });
  return { MIMICA, PROHIBIDA, VERDADES, RETOS, QUIEN, PERSONAJES };
})();
if (typeof module !== 'undefined') module.exports = FiestaMas;

},
'js/fiesta.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
'use strict';
// 🎉 Juegos de fiesta: grandes y niños juntos en la misma sala de la casa, cada uno con su teléfono. Se habla en voz alta; el juego lleva los secretos, los turnos y los votos.
// Son juegos de mesa (mesa.js explica crear, paso, tocar, ver y sale). Cómo se ven está en fiestavista.js.
const Fiesta = (() => {
  const M = typeof module !== 'undefined' ? require('js/mesa.js') : Mesa, { dado, mezcla, da, espera, acaba, avisa } = M.ayuda;

  // ---------- Palabras del impostor: [palabra, pista para el impostor] ----------
  // La pista ayuda un poquito, pero no debe decir la palabra. Nada feo ni de miedo
  const TEMAS = [
    { ico: '🎄', nombre: 'Navidad', l: [['Árbol de Navidad', 'Se adorna'], ['Papá Noel', 'Es un personaje'], ['Pesebre', 'Se arma en familia'], ['Villancico', 'Se canta'], ['Natilla', 'Se come'], ['Buñuelo', 'Es redondo'], ['Regalo', 'Es una sorpresa'], ['Reno', 'Es un animal'], ['Trineo', 'Se desliza'], ['Muñeco de nieve', 'Tiene frío'], ['Estrella', 'Brilla'], ['Luces de colores', 'Se encienden'], ['Cena de Nochebuena', 'Hay mucha comida'], ['Carta al Niño Dios', 'Se escribe'], ['Vela', 'Da luz'], ['Galleta de jengibre', 'Es dulce'], ['Reyes Magos', 'Son tres'], ['Campana', 'Suena'], ['Corona de la puerta', 'Es redonda'], ['Novena', 'Dura varios días'], ['Bota navideña', 'Se cuelga'], ['Chimenea', 'Da calor']] },
    { ico: '🐾', nombre: 'Animales', l: [['Perro', 'Vive en casas'], ['Gato', 'Es suave'], ['Elefante', 'Es enorme'], ['Jirafa', 'Es alta'], ['Pingüino', 'Camina gracioso'], ['Delfín', 'Vive en el agua'], ['Mariposa', 'Tiene colores'], ['Tortuga', 'No tiene afán'], ['León', 'Es fuerte'], ['Loro', 'Tiene plumas'], ['Canguro', 'Salta'], ['Abeja', 'Trabaja mucho'], ['Pulpo', 'Tiene muchos brazos'], ['Vaca', 'Vive en el campo'], ['Conejo', 'Tiene orejas largas'], ['Murciélago', 'Sale de noche'], ['Cocodrilo', 'Tiene dientes'], ['Oso panda', 'Come plantas'], ['Hormiga', 'Es chiquita'], ['Caballo', 'Corre rápido'], ['Búho', 'Tiene ojos grandes'], ['Ballena', 'Nada']] },
    { ico: '🍕', nombre: 'Comida', l: [['Pizza', 'Se comparte'], ['Helado', 'Está frío'], ['Arepa', 'Se come al desayuno'], ['Hamburguesa', 'Se come con las manos'], ['Empanada', 'Tiene relleno'], ['Sopa', 'Está caliente'], ['Chocolate', 'Es dulce'], ['Sandía', 'Es una fruta'], ['Huevo frito', 'Se hace en sartén'], ['Papas fritas', 'Son crujientes'], ['Espagueti', 'Es largo'], ['Palomitas de maíz', 'Se comen viendo algo'], ['Tamal', 'Viene envuelto'], ['Queso', 'Sale de la leche'], ['Aguacate', 'Es verde'], ['Torta de cumpleaños', 'Es para celebrar'], ['Limonada', 'Se toma'], ['Pan', 'Sale del horno'], ['Perro caliente', 'Lleva salsa'], ['Arroz', 'Son muchos'], ['Banano', 'Tiene cáscara'], ['Café', 'Huele rico']] },
    { ico: '🏖️', nombre: 'Lugares', l: [['Playa', 'Hay arena'], ['Colegio', 'Van muchos niños'], ['Cine', 'Está oscuro'], ['Aeropuerto', 'La gente lleva maletas'], ['Hospital', 'Hay que hacer silencio'], ['Piscina', 'Uno se moja'], ['Biblioteca', 'Hay estantes'], ['Estadio', 'Hay mucha gente'], ['Supermercado', 'Se lleva un carrito'], ['Zoológico', 'Se camina mucho'], ['Parque de diversiones', 'Se hace fila'], ['Montaña', 'Es alta'], ['Peluquería', 'Hay espejos'], ['Restaurante', 'Se pide'], ['Circo', 'Hay aplausos'], ['Museo', 'No se toca'], ['Finca', 'Queda lejos de la ciudad'], ['Panadería', 'Huele rico'], ['Ascensor', 'Es pequeño'], ['Gimnasio', 'La gente se cansa'], ['Selva', 'Hay ruidos'], ['La Luna', 'Está lejos']] },
    { ico: '🔑', nombre: 'Cosas', l: [['Paraguas', 'Se abre'], ['Televisor', 'Se prende'], ['Almohada', 'Es blanda'], ['Cepillo de dientes', 'Se usa todos los días'], ['Bicicleta', 'Tiene ruedas'], ['Espejo', 'Es liso'], ['Reloj', 'Tiene números'], ['Escoba', 'Es larga'], ['Globo', 'Se infla'], ['Tijeras', 'Cortan'], ['Guitarra', 'Suena'], ['Nevera', 'Está en la cocina'], ['Gafas de sol', 'Van en la cara'], ['Balón', 'Rebota'], ['Mochila', 'Se carga'], ['Celular', 'Tiene pantalla'], ['Llave', 'Es de metal'], ['Cámara', 'Guarda recuerdos'], ['Escalera', 'Sirve para subir'], ['Zapato', 'Viene en par'], ['Jabón', 'Resbala'], ['Avión de papel', 'Se dobla']] },
    { ico: '👩‍🚀', nombre: 'Oficios', l: [['Bombero', 'Es valiente'], ['Médico', 'Ayuda a la gente'], ['Profesor', 'Explica'], ['Cocinero', 'Usa gorro'], ['Astronauta', 'Viaja'], ['Payaso', 'Hace reír'], ['Futbolista', 'Entrena'], ['Cantante', 'Usa micrófono'], ['Piloto', 'Lleva uniforme'], ['Veterinario', 'Cuida'], ['Pintor', 'Se ensucia'], ['Dentista', 'Usa guantes'], ['Carpintero', 'Usa herramientas'], ['Mago', 'Tiene secretos'], ['Peluquero', 'Usa tijeras'], ['Granjero', 'Madruga'], ['Detective', 'Hace preguntas'], ['Fotógrafo', 'Mira con cuidado'], ['Taxista', 'Conoce la ciudad'], ['Pescador', 'Tiene paciencia'], ['Bailarina', 'Tiene equilibrio'], ['Mesero', 'Lleva cosas']] },
    { ico: '⭐', nombre: 'Personajes', l: [['Cenicienta', 'Perdió algo'], ['Pinocho', 'Es de cuento'], ['Superman', 'Tiene poderes'], ['Dinosaurio', 'Ya no existe'], ['Pirata', 'Busca algo'], ['Sirena', 'Nada'], ['Dragón', 'Es de fantasía'], ['Robot', 'Es de metal'], ['Princesa', 'Vive en un castillo'], ['Extraterrestre', 'Viene de lejos'], ['Caperucita Roja', 'Lleva una canasta'], ['Los tres cerditos', 'Son hermanos'], ['Ratón Pérez', 'Llega de noche'], ['Peter Pan', 'Vuela'], ['Mickey Mouse', 'Es famoso'], ['Batman', 'Usa capa'], ['Spider-Man', 'Usa traje'], ['Blancanieves', 'Tiene amigos'], ['Unicornio', 'Es mágico'], ['Hada madrina', 'Concede deseos'], ['Lobo feroz', 'Sopla'], ['El Chavo', 'Vive en una vecindad']] },
    { ico: '🧠', nombre: 'Difíciles', l: [['Vacaciones', 'Todos las esperan'], ['Internet', 'No se puede tocar'], ['Boda', 'Hay fiesta'], ['Sueño', 'Pasa de noche'], ['Trancón', 'Da rabia'], ['Selfi', 'Hay que sonreír'], ['Secreto', 'Se guarda'], ['Lunes', 'Vuelve siempre'], ['Vergüenza', 'Se siente'], ['Mudanza', 'Hay muchas cajas'], ['Eclipse', 'Pasa pocas veces'], ['Rumor', 'Se riega'], ['Sombra', 'Te sigue'], ['Karaoke', 'Algunos sufren'], ['Siesta', 'Es corta'], ['Contraseña', 'Se olvida'], ['Eco', 'Se repite'], ['Mala suerte', 'Nadie la quiere'], ['Cosquillas', 'Dan risa'], ['Ahorro', 'Crece poco a poco'], ['Chisme', 'Se cuenta bajito'], ['Suegra', 'Es de la familia']] }
  ];
  const MIN = 3, VUELTAS = 2, maxImp = n => Math.max(1, Math.min(4, Math.floor((n - 1) / 2))), mitad = g => Math.floor(g.jug.length / 2) + 1;

  // ---------- El impostor ----------
  // Etapas: opciones → mira (cada uno su palabra) → dice (por turnos) → habla → vota → revela → (vota otra vez | adivina) → muestra → siguiente ronda
  const I = {
    ronda(g, t) {
      g.r++; const T = g.op.tema < 0 ? dado(g, TEMAS.length) : g.op.tema; let l = TEMAS[T].l.map((_, i) => T * 100 + i).filter(i => !g.us.includes(i)); if (!l.length) { g.us = []; l = TEMAS[T].l.map((_, i) => T * 100 + i); }
      g.pal = l[dado(g, l.length)]; g.us.push(g.pal); g.imp = mezcla(g, g.jug).slice(0, Math.min(g.op.n, maxImp(g.jug.length))); g.eran = [...g.imp]; g.hal = []; g.votos = []; g.saca = 0; g.adi = 0; g.res = ''; g.ok = []; g.des = false; g.gan = {};
      const o = mezcla(g, g.jug); if (g.imp.includes(o[0]) && dado(g, 3)) o.push(o.shift()); g.cola = []; for (let i = 0; i < VUELTAS; i++) g.cola.push(...o); // casi nunca empieza el impostor: sería muy difícil para él
      g.f = 'mira'; espera(g, t, 40000);
    },
    dice(g, t) { g.ok = []; if (!g.cola.length) return I.habla(g, t, 90000); g.f = 'dice'; espera(g, t, 45000); },
    habla(g, t, ms) { g.f = 'habla'; g.ok = []; espera(g, t, ms); },
    vota(g, t, cand = g.jug) { g.f = 'vota'; g.ok = []; g.v = {}; g.cand = [...cand]; espera(g, t, 45000); },
    cuenta(g, t) {
      const n = {}; for (const [i, v] of Object.entries(g.v)) { n[v] = (n[v] || 0) + 1; if (g.eran.includes(v) && !g.eran.includes(+i)) g.gan[i] = 1; } g.votos = Object.entries(g.v).map(([i, v]) => [+i, v]); const m = Math.max(0, ...Object.values(n)), l = Object.keys(n).map(Number).filter(i => n[i] === m);
      if (l.length === 1) { g.saca = l[0]; g.des = false; if (g.imp.includes(l[0])) { g.imp = g.imp.filter(i => i !== l[0]); g.hal.push(l[0]); } g.f = 'revela'; return espera(g, t, 7000); }
      if (!g.des && l.length > 1) { g.des = true; return I.vota(g, t, l); } g.saca = 0; I.cierra(g, t, 'escapa');
    },
    sigue(g, t) { if (!g.eran.includes(g.saca)) return I.cierra(g, t, 'error'); if (g.imp.length) return I.habla(g, t, 45000); g.adi = g.saca; const T = Math.floor(g.pal / 100), l = TEMAS[T].l.map((_, i) => T * 100 + i).filter(i => i !== g.pal); g.ops = mezcla(g, [g.pal, ...mezcla(g, l).slice(0, 5)]); g.f = 'adivina'; espera(g, t, 40000); },
    // Puntos: descubrirlos a todos da 2 a cada uno (y 1 más por haber votado bien); escapar da 4 al impostor; adivinar la palabra, 2
    cierra(g, t, res) { g.res = res; for (const i of g.jug) if (!g.eran.includes(i)) { if (g.gan[i]) da(g, i, 1); if (['pillado', 'adivino'].includes(res)) da(g, i, 2); } else if (['escapa', 'error'].includes(res)) { if (!g.hal.includes(i)) da(g, i, 4); } else if (res === 'adivino' && i === g.adi) da(g, i, 2); g.ok = []; g.f = 'muestra'; espera(g, t, 25000); },
    otra(g, t) { if (g.r >= g.op.rondas) acaba(g, t); else I.ronda(g, t); },
    listo(g, id) { if (g.ok.includes(id)) return false; g.ok.push(id); return true; }
  };
  const impostor = {
    crear(g, t) { g.op = { n: 1, pista: 1, tema: -1, rondas: 3 }; g.us = []; g.r = 0; g.ok = []; g.eran = []; g.imp = []; g.hal = []; g.cola = []; g.votos = []; g.f = 'opciones'; espera(g, t, 120000); if (g.jug.length < MIN) acaba(g, t); },
    paso(g, t) {
      if (t < g.hasta) return false;
      ({ opciones: I.ronda, mira: I.dice, dice: () => { g.cola.shift(); I.dice(g, t); }, habla: I.vota, vota: I.cuenta, revela: I.sigue, adivina: () => I.cierra(g, t, 'pillado'), muestra: I.otra })[g.f](g, t); return true;
    },
    tocar(g, id, k, v, t) {
      if (g.f === 'opciones') {
        if (id !== g.anf) return false; const o = g.op; if (k === 0 && v >= 1 && v <= maxImp(g.jug.length)) o.n = v; else if (k === 1 && (v === 0 || v === 1)) o.pista = v; else if (k === 2 && v >= -1 && v < TEMAS.length) o.tema = v; else if (k === 4 && [1, 3, 5].includes(v)) o.rondas = v; else if (k === 3) I.ronda(g, t); else return false; return true;
      }
      if (g.f === 'mira') { if (!I.listo(g, id)) return false; if (g.ok.length >= g.jug.length) I.dice(g, t); return true; }
      if (g.f === 'dice') { if (id !== g.cola[0]) return false; g.cola.shift(); I.dice(g, t); return true; }
      if (g.f === 'habla') { if (!I.listo(g, id)) return false; if (g.ok.length >= mitad(g)) I.vota(g, t); return true; }
      if (g.f === 'vota') { if (k || v === id || !g.cand.includes(v) || g.v[id] === v) return false; g.v[id] = v; if (g.jug.every(i => g.v[i])) I.cuenta(g, t); return true; }
      if (g.f === 'adivina') { if (id !== g.adi || !g.ops.includes(v)) return false; g.dijo = v; I.cierra(g, t, v === g.pal ? 'adivino' : 'pillado'); return true; }
      if (g.f === 'muestra') { if (!I.listo(g, id)) return false; if (g.ok.length >= mitad(g)) I.otra(g, t); return true; }
      return false;
    },
    sale(g, id, t) {
      if (g.anf === id) g.anf = g.jug[0]; g.op.n = Math.min(g.op.n, maxImp(g.jug.length)); if (g.jug.length < MIN) { avisa(g, 'pocos'); return acaba(g, t); } if (g.f === 'opciones' || g.f === 'muestra') return;
      g.ok = g.ok.filter(i => i !== id); const iba = g.cola[0] === id; g.cola = g.cola.filter(i => i !== id);
      if (g.eran.includes(id)) { avisa(g, 'imposale'); g.r--; return I.ronda(g, t); } // se fue un impostor: se reparte otra palabra
      if (g.f === 'dice' && (iba || !g.cola.length)) return I.dice(g, t); if (g.f === 'vota') { g.cand = g.cand.filter(i => i !== id); for (const i in g.v) if (g.v[i] === id) delete g.v[i]; if (g.cand.length < 2) return I.vota(g, t); }
    },
    ver(g, id) {
      const jugando = g.r > 0 && g.f !== 'opciones', fin = g.f === 'muestra' || g.f === 'fin', soy = g.eran.includes(id), p = jugando ? TEMAS[Math.floor(g.pal / 100)].l[g.pal % 100] : null, sabe = i => TEMAS[Math.floor(i / 100)].l[i % 100][0];
      return {
        anf: g.anf, op: g.op, max: maxImp(g.jug.length), r: g.r, n: g.op.rondas, marca: 1, ya: g.f === 'vota' ? Object.keys(g.v).map(Number) : g.ok, falta: mitad(g), ni: g.eran.length, hal: g.hal,
        ...(jugando ? { soy: soy ? 1 : 0, pal: soy && !fin ? '' : p[0], pista: soy && g.op.pista ? p[1] : '' } : {}), tu: g.f === 'dice' ? g.cola[0] : g.f === 'adivina' ? g.adi : 0, vuelta: VUELTAS - Math.ceil(g.cola.length / Math.max(1, g.jug.length)) + 1, vueltas: VUELTAS,
        ...(g.f === 'vota' ? { cand: g.cand, mio: g.v[id] || 0, des: g.des ? 1 : 0 } : {}), ...(g.f === 'revela' ? { saca: g.saca, era: g.eran.includes(g.saca) ? 1 : 0, votos: g.votos } : {}), ...(g.f === 'adivina' ? { ops: g.ops.map(i => [i, sabe(i)]) } : {}), ...(fin && jugando ? { res: g.res, eran: g.eran, votos: g.votos } : {})
      };
    }
  };

  M.agregar([
    { id: 't_impostor', fiesta: true, min: MIN, max: 12, dura: 3600, ico: '🕵️', nombre: 'El impostor', texto: 'Todos saben la palabra secreta, menos el impostor. ¡Descúbranlo! De 3 a 12' }
  ], { t_impostor: impostor });
  return { TEMAS, maxImp };
})();
if (typeof module !== 'undefined') module.exports = Fiesta;

},
'js/mesa.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
'use strict';
// Las reglas de los juegos de mesa en familia (bingo, dominó, muñeco de nieve…). El servidor es el árbitro y el navegador solo dibuja (mesavista.js).
// Para un juego nuevo: una fila en LISTA, sus reglas en HACE (crear, paso, tocar y ver) y su dibujo en VISTA, en mesavista.js.
//   crear(g, t)            prepara la partida: g.jug son los jugadores en orden y g.p sus puntos
//   paso(g, t)             cada 0,2 segundos. Devuelve true si algo cambió
//   tocar(g, id, k, v, t)  un jugador tocó algo: k y v son números. Devuelve true si valió
//   ver(g, id)             lo que puede ver ese jugador. Lo secreto de los demás no se manda
// Nadie se queda esperando: si alguien no juega en su turno, el servidor juega por él.
const Mesa = (() => {
  const reglas = typeof module !== 'undefined' ? require('js/reglas.js') : Reglas;
  // solo: 'robot' = también se juega contra la máquina (hace falta la función robot en sus reglas); 1 = también lo juega una sola persona
  const LISTA = [
    { id: 't_gato', solo: 'robot', ico: '❌', nombre: 'Triqui', texto: 'Haz una línea de tres. ¡Partidas cortas, todos contra todos!' },
    { id: 't_bingo', ico: '🎱', nombre: 'Bingo', texto: 'Marca los números que salen. ¡Llena tu cartón y grita bingo!' },
    { id: 't_loteria', ico: '🃏', nombre: 'Lotería de dibujos', texto: 'Como el bingo, pero con dibujos. ¡Bueno para los más pequeños!' },
    { id: 't_nieve', ico: '⛄', nombre: 'Muñeco de nieve', equipo: true, texto: 'Adivinen la palabra letra por letra antes de que se derrita el muñeco' },
    { id: 't_colores', ico: '🌈', nombre: 'Color loco', texto: 'Pon una carta del mismo color o número. ¡Gana quien se quede sin cartas!' },
    { id: 't_domino', ico: '🔢', nombre: 'Dominó', texto: 'Junta fichas con el mismo número de puntos. ¡Quédate sin fichas!' },
    { id: 't_parejas', ico: '🎴', nombre: 'Parejas', texto: 'Voltea dos cartas. Si son iguales, son tuyas y sigues jugando' },
    { id: 't_escalera', ico: '🎲', nombre: 'Escaleras y toboganes', texto: 'Lanza el dado. Las escaleras suben y los toboganes bajan' },
    { id: 't_cuatro', solo: 'robot', ico: '🔴', nombre: 'Cuatro en línea', texto: 'Deja caer tus fichas. ¡Gana quien junte cuatro!' },
    { id: 't_cuadros', ico: '🟦', nombre: 'Cuadritos', texto: 'Dibuja una raya en tu turno. Quien cierra un cuadrito se lo queda' },
    { id: 't_dragon', ico: '🐲', nombre: 'El dragón dormido', texto: 'Junta monedas con el dado. Si sale 1, despierta el dragón y las pierdes' },
    { id: 't_tapado', ico: '🖼️', nombre: '¿Qué se esconde?', texto: 'Un dibujo se destapa poquito a poco. ¡Adivina antes que los demás!' },
    { id: 't_busca', ico: '🔍', nombre: 'Ojo de águila', texto: 'Todos buscan el mismo dibujo. ¡El primero que lo toca gana más!' },
    { id: 't_ppt', ico: '✂️', nombre: 'Piedra, papel o tijera', texto: 'Todos escogen a la vez. ¡Un punto por cada amigo al que le ganes!' }
  ].map(q => ({ ...q, mesa: true, dura: 600 }));
  reglas.JUEGOS.push(...LISTA);
  const ficha = id => LISTA.find(q => q.id === id);
  // Dibujos con nombre: lotería, ¿Qué se esconde?, Ojo de águila y Parejas. Solo se agregan al final
  const DIBUJOS = [['🐶', 'Perro'], ['🐱', 'Gato'], ['🦁', 'León'], ['🐸', 'Rana'], ['🐘', 'Elefante'], ['🦒', 'Jirafa'], ['🐢', 'Tortuga'], ['🦋', 'Mariposa'], ['🐙', 'Pulpo'], ['🐧', 'Pingüino'], ['🦉', 'Búho'], ['🐝', 'Abeja'], ['🍎', 'Manzana'], ['🍌', 'Banano'], ['🍓', 'Fresa'], ['🍉', 'Sandía'], ['🍕', 'Pizza'], ['🍦', 'Helado'], ['🧀', 'Queso'], ['🥕', 'Zanahoria'], ['🚗', 'Carro'], ['🚀', 'Cohete'], ['🚲', 'Bicicleta'], ['⛵', 'Velero'], ['🚂', 'Tren'], ['🚁', 'Helicóptero'], ['⚽', 'Balón'], ['🎸', 'Guitarra'], ['🥁', 'Tambor'], ['🎈', 'Globo'], ['🔑', 'Llave'], ['⏰', 'Reloj'], ['☂️', 'Sombrilla'], ['🌈', 'Arcoíris'], ['🌙', 'Luna'], ['🌵', 'Cactus'], ['🌻', 'Girasol'], ['🍄', 'Hongo'], ['🏠', 'Casa'], ['👑', 'Corona']];
  // Muñeco de nieve: [palabra, pista], de fácil a difícil. Sin tildes, porque las letras del teclado no las tienen
  const PALABRAS_N = [
    [['PERRO', 'Un animal'], ['VACA', 'Un animal'], ['OVEJA', 'Un animal'], ['ZORRO', 'Un animal'], ['PIZZA', 'Se come'], ['QUESO', 'Se come'], ['HUEVO', 'Se come'], ['PLAYA', 'Un lugar'], ['CARRO', 'Tiene ruedas'], ['NUBE', 'Está en el cielo'], ['LLUVIA', 'Cae del cielo'], ['ZAPATO', 'Se pone']],
    [['CONEJO', 'Un animal'], ['TORTUGA', 'Un animal'], ['CABALLO', 'Un animal'], ['HELADO', 'Se come frío'], ['NARANJA', 'Una fruta'], ['ESCUELA', 'Un lugar'], ['PARQUE', 'Un lugar'], ['BOMBERO', 'Un trabajo'], ['PIRATA', 'Busca tesoros'], ['VENTANA', 'Está en la casa'], ['GUITARRA', 'Suena'], ['PATINETA', 'Tiene ruedas']],
    [['COCODRILO', 'Un animal'], ['PULPO', 'Vive en el mar'], ['ELEFANTE', 'Un animal'], ['CHOCOLATE', 'Se come'], ['ESTRELLAS', 'Están en el cielo'], ['ASTRONAUTA', 'Un trabajo'], ['BICICLETA', 'Tiene ruedas'], ['DINOSAURIO', 'Vivió hace mucho'], ['ESPAGUETI', 'Se come'], ['AEROPUERTO', 'Un lugar'], ['BIBLIOTECA', 'Un lugar'], ['PIJAMA', 'Se pone para dormir']]
  ];
  const ABC = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'], DERRITE = 7, PALABRAS = 3;
  const dado = (g, n) => Math.floor(g.azar() * n), mezcla = (g, l) => l.map(v => [g.azar(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]), hasta = n => Array.from({ length: n }, (_, i) => i), da = (g, id, n) => { if (id in g.p) g.p[id] += n; };
  const TURNO = 20000, quienVa = g => g.duo ? g.duo[g.d] : toca(g), turno = (g, t, seg = TURNO) => { g.hasta = t + (g.dor[quienVa(g)] > 1 ? 6000 : seg) * (g.corto ? .12 : 1); }, espera = (g, t, ms) => { g.hasta = t + ms * (g.corto ? .3 : 1); };
  const toca = g => g.jug[g.tu % g.jug.length], sigue = (g, t, n = 1) => { const l = g.jug.length; g.tu = (((g.tu + n) % l) + l) % l; turno(g, t); }, acaba = (g, t) => { g.f = 'fin'; espera(g, t, 6000); g.fin = g.hasta; };
  // av: lo último que pasó, para contarlo en pantalla: [qué, quién, dato]
  const avisa = (g, que, id = 0, x = 0) => { g.av = [que, id, x, (g.av ? g.av[3] : 0) + 1]; };

  // ---------- Bingo y lotería ----------
  const LADO_B = 4, LINEAS = [...hasta(4).map(f => hasta(4).map(c => f * 4 + c)), ...hasta(4).map(c => hasta(4).map(f => f * 4 + c)), [0, 5, 10, 15], [3, 6, 9, 12]];
  const bingo = dibujos => ({
    crear(g, t) { const n = dibujos ? DIBUJOS.length : 40; g.bolas = mezcla(g, hasta(n)); g.van = 0; g.c = {}; g.m = {}; g.li = {}; g.f = 'canta'; for (const id of g.jug) { g.m[id] = []; if (dibujos) g.c[id] = mezcla(g, hasta(n)).slice(0, 16); else { const col = hasta(4).map(c => mezcla(g, hasta(10)).slice(0, 4).sort((a, b) => a - b).map(v => c * 10 + v)); g.c[id] = hasta(16).map(i => col[i % 4][Math.floor(i / 4)]); } } espera(g, t, 5000); },
    paso(g, t) { if (t < g.hasta) return false; if (g.van >= g.bolas.length) { espera(g, t, 15000); if (g.ult) acaba(g, t); g.ult = true; return true; } g.van++; espera(g, t, g.van < 8 ? 3800 : 4600); return true; },
    tocar(g, id, k, v, t) {
      const m = g.m[id], c = g.c[id]; if (!m) return false; if (k === 1) { if (m.length < 16) return false; da(g, id, 50); avisa(g, 'bingo', id); g.gana = id; acaba(g, t); return true; }
      if (k || m.includes(v) || !(v in c) || !g.bolas.slice(0, g.van).includes(c[v])) return false; m.push(v); da(g, id, 1);
      const l = LINEAS.filter(q => q.includes(v) && q.every(i => m.includes(i))).length; if (l) { da(g, id, 5 * l); if (!g.li.ya) { g.li.ya = id; da(g, id, 10); } avisa(g, 'linea', id); } return true;
    },
    ver: (g, id) => ({ c: g.c[id], m: g.m[id], bolas: g.bolas.slice(Math.max(0, g.van - 5), g.van).reverse(), van: g.van, todas: g.bolas.slice(0, g.van), llevan: g.jug.map(i => [i, g.m[i].length]) })
  });

  // ---------- Partidas de a dos: todos contra todos ----------
  function parejas2(ids) { // método del círculo: en cada vuelta juegan todos una vez
    const l = ids.length % 2 ? [...ids, 0] : [...ids], r = []; for (let v = 0; v < l.length - 1; v++) { for (let i = 0; i < l.length / 2; i++) { const a = l[i], b = l[l.length - 1 - i]; if (a && b) r.push(v % 2 ? [a, b] : [b, a]); } l.splice(1, 0, l.pop()); } return r;
  }
  function duelo(celdas, lineas, cae) {
    const nueva = (g, t) => { g.duo = g.pares.shift(); if (!g.duo) return acaba(g, t); g.tab = Array(celdas).fill(-1); g.d = 0; g.f = 'juega'; g.li = null; g.r++; turno(g, t); };
    const cabe = (g, v) => cae ? (v >= 0 && v < 7 ? [5, 4, 3, 2, 1, 0].map(f => f * 7 + v).find(i => g.tab[i] < 0) ?? -1 : -1) : g.tab[v] === -1 ? v : -1;
    const pon = (g, v, t) => { const i = cabe(g, v); if (i < 0) return false; g.tab[i] = g.d; g.ult = i; const li = lineas.find(l => l.includes(i) && l.every(q => g.tab[q] === g.d)); if (li) { g.li = li; da(g, g.duo[g.d], 3); avisa(g, 'gana', g.duo[g.d]); } else if (!g.tab.includes(-1)) { g.duo.forEach(q => da(g, q, 1)); avisa(g, 'empate'); } else { g.d = 1 - g.d; turno(g, t); return true; } g.f = 'muestra'; espera(g, t, 4500); return true; };
    // La máquina: gana si puede, casi siempre tapa y va mejorando de una partida a otra. Así también se le puede ganar
    const robot = (g, id) => {
      const yo = g.duo.indexOf(id), l = hasta(cae ? 7 : celdas).filter(v => cabe(g, v) >= 0), hace = (q, v) => { const i = cabe(g, v); g.tab[i] = q; const si = lineas.some(n => n.includes(i) && n.every(k => g.tab[k] === q)); return [si, () => { g.tab[i] = -1; }]; }, gana = q => l.find(v => { const [si, quita] = hace(q, v); quita(); return si; });
      const a = gana(yo); if (a !== undefined) return a; const b = gana(1 - yo); if (b !== undefined && g.azar() < [.55, .8, 1][Math.min(2, g.r - 1)]) return b;
      const sirve = l.filter(v => { const [, quita] = hace(yo, v), malo = cae && cabe(g, v) >= 0 && (() => { const [si, q2] = hace(1 - yo, v); q2(); return si; })(); quita(); return !malo; }), m = sirve.length ? sirve : l, c = cae ? 3 : 4; if (m.includes(c) && g.azar() < .6) return c; return m[dado(g, m.length)];
    };
    return {
      robot,
      crear(g, t) { const p = parejas2(mezcla(g, g.jug)); g.pares = g.jug.length === 2 ? [p[0], [p[0][1], p[0][0]], p[0].slice()] : p.slice(0, Math.max(cae ? 4 : 6, Math.ceil(g.jug.length / 2))); g.n = g.pares.length; g.r = 0; nueva(g, t); },
      paso(g, t) { if (t < g.hasta) return false; if (g.f === 'muestra') { nueva(g, t); return true; } const l = hasta(cae ? 7 : celdas).filter(v => cabe(g, v) >= 0); return pon(g, l[dado(g, l.length)], t); },
      tocar: (g, id, k, v, t) => g.f === 'juega' && g.duo[g.d] === id && pon(g, v, t),
      sale(g, id, t) { g.pares = g.pares.filter(q => !q.includes(id)); if (g.duo && g.duo.includes(id) && g.f === 'juega') { const o = g.duo.find(q => q !== id); da(g, o, 3); avisa(g, 'salio', id); nueva(g, t); } },
      ver: g => ({ tab: g.tab, duo: g.duo, tu: g.f === 'juega' && g.duo ? g.duo[g.d] : 0, li: g.li, ult: g.ult, r: g.r, n: g.n })
    };
  }
  const LINEA3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], LINEA4 = [];
  for (let f = 0; f < 6; f++) for (let c = 0; c < 7; c++) for (const [a, b] of [[0, 1], [1, 0], [1, 1], [1, -1]]) if (f + a * 3 < 6 && c + b * 3 < 7 && c + b * 3 >= 0) LINEA4.push(hasta(4).map(i => (f + a * i) * 7 + c + b * i));

  // ---------- Dominó ----------
  const FICHAS = []; for (let a = 0; a < 7; a++) for (let b = a; b < 7; b++) FICHAS.push([a, b]);
  const sirve = (g, f) => { const q = FICHAS[f]; return !g.mesa2.length ? [0] : [0, 1].filter(l => q.includes(g.pu[l])); }, pintas = l => l.reduce((a, f) => a + FICHAS[f][0] + FICHAS[f][1], 0);
  function cierraDomino(g, t, id) { let q = id; if (!q) q = [...g.jug].sort((a, b) => pintas(g.ma[a]) - pintas(g.ma[b]))[0]; da(g, q, 20); avisa(g, id ? 'gana' : 'tranca', q); acaba(g, t); return true; }
  function ponFicha(g, id, f, l, t) {
    const m = g.ma[id], i = m.indexOf(f), s = i < 0 ? [] : sirve(g, f); if (!s.length) return false; if (!s.includes(l)) l = s[0]; const [a, b] = FICHAS[f]; m.splice(i, 1);
    if (!g.mesa2.length) { g.mesa2 = [[a, b]]; g.pu = [a, b]; } else if (l) { const o = g.pu[1] === a ? b : a; g.mesa2.push([g.pu[1], o]); g.pu[1] = o; } else { const o = g.pu[0] === a ? b : a; g.mesa2.unshift([o, g.pu[0]]); g.pu[0] = o; }
    g.pasan = 0; g.rob = false; da(g, id, 2); g.ul = l; if (!m.length) return cierraDomino(g, t, id); avisa(g, 'puso', id); sigue(g, t); return true;
  }
  const puedeD = (g, id) => g.ma[id].filter(f => sirve(g, f).length);
  function robaD(g, id, t) { if (puedeD(g, id).length) return false; if (g.pozo.length && !g.rob) { g.ma[id].push(g.pozo.pop()); if (puedeD(g, id).length) { g.rob = true; avisa(g, 'roba', id); turno(g, t); return true; } } avisa(g, 'pasa', id); g.rob = false; g.pasan++; if (g.pasan >= g.jug.length && !g.pozo.length) return cierraDomino(g, t, 0); sigue(g, t); return true; }

  // ---------- Color loco ----------
  // Carta: [color 0-3 (4 = comodín), valor]. Valores: 0 a 9, 10 = +2, 11 = salta turno, 12 = cambia el sentido, 13 = comodín
  function mazo(g) { const l = []; for (let c = 0; c < 4; c++) for (let v = 0; v < 13; v++) for (let k = 0; k < (v ? 2 : 1); k++) l.push([c, v]); for (let k = 0; k < 4; k++) l.push([4, 13]); return mezcla(g, l); }
  const vale = (g, q) => q[0] === 4 || q[0] === g.col || q[1] === g.to[1];
  function saca(g) { if (!g.mz.length) { g.mz = mezcla(g, g.de.splice(0)); if (!g.mz.length) g.mz = mazo(g); } return g.mz.pop(); }
  function ponCarta(g, id, i, color, t) {
    const m = g.ma[id], q = m[i]; if (!q || !vale(g, q) || (q[0] === 4 && !(color >= 0 && color < 4))) return false; m.splice(i, 1); g.de.push(g.to); g.to = q; g.col = q[0] === 4 ? color : q[0]; g.rob = false; da(g, id, 1);
    if (!m.length) { da(g, id, 20); avisa(g, 'gana', id); for (const o of g.jug) if (o !== id) da(g, o, Math.max(0, 8 - g.ma[o].length)); acaba(g, t); return true; }
    let n = 1; if (q[1] === 12) { g.se = -g.se; if (g.jug.length === 2) n = 2; } if (q[1] === 11) n = 2; if (q[1] === 10) { const o = g.jug[(((g.tu + g.se) % g.jug.length) + g.jug.length) % g.jug.length]; g.ma[o].push(saca(g), saca(g)); n = 2; avisa(g, 'mas2', o); } else avisa(g, m.length === 1 ? 'una' : q[1] === 11 ? 'salta' : q[1] === 12 ? 'cambia' : 'puso', id); sigue(g, t, n * g.se); return true;
  }

  const TABLERO = 40, ATAJOS = { 3: 13, 8: 22, 17: 28, 25: 36, 15: 5, 21: 10, 31: 19, 38: 27 }; // escaleras y toboganes: de qué casilla a cuál
  const META_D = 40, RONDAS_T = 6, RONDAS_B = 8, RONDAS_P = 6;
  const rayas = n => ({ h: (n + 1) * n, total: 2 * n * (n + 1) }), bordes = (n, c) => { const f = Math.floor(c / n), k = c % n, h = (n + 1) * n; return [f * n + k, (f + 1) * n + k, h + f * (n + 1) + k, h + f * (n + 1) + k + 1]; };
  function tapa(g, t) { g.r++; const l = mezcla(g, hasta(DIBUJOS.length)); g.q = l[0]; g.op = mezcla(g, l.slice(0, 4)); g.or = mezcla(g, hasta(16)); g.des = 1; g.v = {}; g.f = 'piensa'; espera(g, t, 1500); }
  function siembra(g, t) { g.r++; const l = mezcla(g, hasta(DIBUJOS.length)).slice(0, 24); g.tab = l; g.q = l[dado(g, 24)]; g.v = {}; g.pena = {}; g.f = 'piensa'; espera(g, t, 14000); }
  const pal = (g, t) => { g.r++; const l = PALABRAS_N[Math.min(2, g.r - 1)]; [g.w, g.pi] = l[dado(g, l.length)]; g.le = []; g.mal = 0; g.f = 'juega'; turno(g, t); };

  const HACE = {
    t_bingo: bingo(false), t_loteria: bingo(true),
    t_gato: duelo(9, LINEA3, false), t_cuatro: duelo(42, LINEA4, true),
    t_nieve: {
      crear(g, t) { g.r = 0; g.b = 0; pal(g, t); },
      letra(g, id, v, t) {
        const c = ABC[v]; if (!c || g.le.includes(c)) return false; g.le.push(c); const n = [...g.w].filter(q => q === c).length; if (n) { da(g, id, n); avisa(g, 'bien', id, v); } else { g.mal++; avisa(g, 'mal', id, v); }
        const ok = [...g.w].every(q => g.le.includes(q)); if (ok || g.mal >= DERRITE) { if (ok) { g.b++; da(g, id, 2); } g.ok = ok; g.f = 'muestra'; espera(g, t, 6000); g.tu++; g.tu %= g.jug.length; } else sigue(g, t); return true;
      },
      paso(g, t) { if (t < g.hasta) return false; if (g.f === 'muestra') { if (g.r >= PALABRAS) acaba(g, t); else pal(g, t); return true; } avisa(g, 'pasa', toca(g)); sigue(g, t); return true; },
      tocar: (g, id, k, v, t) => g.f === 'juega' && toca(g) === id && HACE.t_nieve.letra(g, id, v, t),
      ver: g => ({ w: [...g.w].map(c => g.f !== 'juega' || g.le.includes(c) ? c : ''), pi: g.pi, le: g.le, mal: g.mal, de: DERRITE, tu: g.f === 'juega' ? toca(g) : 0, ok: g.ok, r: g.r, n: PALABRAS, b: g.b }), gano: g => g.b >= 2
    },
    t_parejas: {
      crear(g, t) { const l = mezcla(g, hasta(DIBUJOS.length)).slice(0, 12); g.tab = mezcla(g, [...l, ...l]); g.due = Array(24).fill(0); g.ab = []; g.f = 'juega'; turno(g, t); },
      voltea(g, id, v, t) { if (!(v in g.tab) || g.due[v] || g.ab.includes(v)) return false; g.ab.push(v); if (g.ab.length < 2) { turno(g, t); return true; } const [a, b] = g.ab; if (g.tab[a] === g.tab[b]) { g.due[a] = g.due[b] = id; g.ab = []; da(g, id, 1); avisa(g, 'pareja', id, g.tab[a]); if (g.due.every(Boolean)) acaba(g, t); else turno(g, t); } else { g.f = 'muestra'; espera(g, t, 2200); } return true; },
      paso(g, t) { if (t < g.hasta) return false; if (g.f === 'muestra') { g.ab = []; g.f = 'juega'; sigue(g, t); return true; } const l = hasta(24).filter(i => !g.due[i] && !g.ab.includes(i)); return HACE.t_parejas.voltea(g, toca(g), l[dado(g, l.length)], t); },
      tocar: (g, id, k, v, t) => g.f === 'juega' && toca(g) === id && HACE.t_parejas.voltea(g, id, v, t),
      sale(g, id, t, era) { g.due = g.due.map(q => q === id ? -1 : q); if (era) { g.ab = []; g.f = 'juega'; } }, ver: g => ({ tab: g.tab.map((v, i) => g.due[i] || g.ab.includes(i) ? v : -1), due: g.due, tu: g.f === 'fin' ? 0 : toca(g) })
    },
    t_escalera: {
      crear(g, t) { g.pos = Object.fromEntries(g.jug.map(i => [i, 0])); g.f = 'juega'; turno(g, t, 12000); },
      lanza(g, id, t) { const n = 1 + dado(g, 6), de = g.pos[id]; let a = Math.min(TABLERO, de + n), b = ATAJOS[a] || a; g.pos[id] = b; g.p[id] = b; g.dado = n; g.mov = [id, de, a, b, (g.mov ? g.mov[4] : 0) + 1]; avisa(g, b >= TABLERO ? 'gana' : b > a ? 'sube' : b < a ? 'baja' : n === 6 ? 'otra' : 'dado', id, n); if (b >= TABLERO) { da(g, id, 10); acaba(g, t); return true; } g.f = 'muestra'; g.rep = n === 6; espera(g, t, 1500 + n * 130 + (a !== b ? 900 : 0)); return true; },
      paso(g, t) { if (t < g.hasta) return false; if (g.f === 'muestra') { g.f = 'juega'; if (!g.rep) sigue(g, t); turno(g, t, 12000); return true; } return HACE.t_escalera.lanza(g, toca(g), t); },
      tocar: (g, id, k, v, t) => g.f === 'juega' && toca(g) === id && HACE.t_escalera.lanza(g, id, t),
      sale(g, id, t, era) { delete g.pos[id]; if (era) g.f = 'juega'; }, ver: g => ({ pos: Object.entries(g.pos).map(([i, n]) => [+i, n]), dado: g.dado || 0, mov: g.mov, tu: g.f === 'fin' ? 0 : toca(g), quieto: g.f !== 'juega' })
    },
    t_dragon: {
      crear(g, t) { g.bote = 0; g.tiros = 0; g.f = 'juega'; turno(g, t); },
      guarda(g, id, t) { da(g, id, g.bote); avisa(g, g.p[id] >= META_D ? 'gana' : 'guarda', id, g.bote); g.bote = g.tiros = 0; if (g.p[id] >= META_D) acaba(g, t); else sigue(g, t); return true; },
      lanza(g, id, t) { const n = 1 + dado(g, 6); g.dado = n; g.tiros++; if (n === 1) { avisa(g, 'dragon', id, g.bote); g.bote = g.tiros = 0; g.f = 'muestra'; espera(g, t, 2600); } else { g.bote += n; avisa(g, 'dado', id, n); turno(g, t); } return true; },
      paso(g, t) { if (t < g.hasta) return false; if (g.f === 'muestra') { g.f = 'juega'; sigue(g, t); return true; } return g.bote ? HACE.t_dragon.guarda(g, toca(g), t) : HACE.t_dragon.lanza(g, toca(g), t); },
      tocar: (g, id, k, v, t) => g.f === 'juega' && toca(g) === id && (k ? g.bote > 0 && HACE.t_dragon.guarda(g, id, t) : HACE.t_dragon.lanza(g, id, t)),
      sale(g, id, t, era) { if (era) { g.bote = g.tiros = 0; if (g.f === 'muestra') g.f = 'juega'; } }, ver: g => ({ bote: g.bote, dado: g.dado || 0, tiros: g.tiros, despierto: g.f === 'muestra', meta: META_D, tu: g.f === 'fin' ? 0 : toca(g) })
    },
    t_cuadros: {
      crear(g, t) { g.l = g.jug.length > 3 ? 5 : 4; g.ra = Array(rayas(g.l).total).fill(0); g.cu = Array(g.l * g.l).fill(0); g.f = 'juega'; turno(g, t); },
      raya(g, id, v, t) { if (g.ra[v] !== 0) return false; g.ra[v] = id; g.ult = v; let n = 0; g.cu.forEach((q, c) => { if (!q && bordes(g.l, c).every(r => g.ra[r])) { g.cu[c] = id; n++; } }); da(g, id, n); if (n) avisa(g, 'cuadro', id, n); if (g.cu.every(Boolean)) acaba(g, t); else if (n) turno(g, t); else sigue(g, t); return true; },
      paso(g, t) { if (t < g.hasta) return false; const l = hasta(g.ra.length).filter(i => !g.ra[i]); return HACE.t_cuadros.raya(g, toca(g), l[dado(g, l.length)], t); },
      tocar: (g, id, k, v, t) => g.f === 'juega' && toca(g) === id && HACE.t_cuadros.raya(g, id, v, t), ver: g => ({ l: g.l, ra: g.ra, cu: g.cu, ult: g.ult ?? -1, tu: g.f === 'fin' ? 0 : toca(g) })
    },
    t_domino: {
      crear(g, t) { const n = g.jug.length, c = [0, 0, 7, 7, 6, 5, 4, 3, 3][n] || 3; g.pozo = mezcla(g, hasta(28)); g.ma = Object.fromEntries(g.jug.map(i => [i, g.pozo.splice(0, c)])); g.mesa2 = []; g.pu = []; g.pasan = 0; g.f = 'juega'; let mejor = -1; g.jug.forEach((id, i) => { for (const f of g.ma[id]) if (FICHAS[f][0] === FICHAS[f][1] && FICHAS[f][0] > mejor) { mejor = FICHAS[f][0]; g.tu = i; } }); turno(g, t); }, // empieza quien tenga el doble más grande
      paso(g, t) { if (t < g.hasta) return false; const id = toca(g), l = puedeD(g, id); return l.length ? ponFicha(g, id, l[0], 0, t) : robaD(g, id, t); },
      tocar: (g, id, k, v, t) => g.f === 'juega' && toca(g) === id && (k === 2 ? robaD(g, id, t) : ponFicha(g, id, v, k, t)),
      sale(g, id) { g.pozo.push(...g.ma[id]); delete g.ma[id]; g.rob = false; }, ver: (g, id) => ({ mesa: g.mesa2, ma: g.ma[id] || [], ok: g.f === 'juega' && g.ma[id] ? g.ma[id].map(f => [f, sirve(g, f)]).filter(q => q[1].length) : [], cu: g.jug.map(i => [i, g.ma[i].length]), pozo: g.pozo.length, pu: g.pu, tu: g.f === 'fin' ? 0 : toca(g) })
    },
    t_colores: {
      crear(g, t) { g.mz = mazo(g); g.de = []; g.ma = Object.fromEntries(g.jug.map(i => [i, g.mz.splice(0, 6)])); const i = g.mz.findIndex(q => q[1] < 10); g.to = g.mz.splice(i, 1)[0]; g.col = g.to[0]; g.se = 1; g.f = 'juega'; turno(g, t); },
      roba(g, id, t) { if (g.rob) { g.rob = false; avisa(g, 'pasa', id); sigue(g, t, g.se); return true; } g.ma[id].push(saca(g)); avisa(g, 'roba', id); if (g.ma[id].some(q => vale(g, q))) { g.rob = true; turno(g, t); } else sigue(g, t, g.se); return true; },
      paso(g, t) { if (t < g.hasta) return false; const id = toca(g), i = g.ma[id].findIndex(q => vale(g, q)); return i < 0 ? HACE.t_colores.roba(g, id, t) : ponCarta(g, id, i, dado(g, 4), t); },
      tocar: (g, id, k, v, t) => g.f === 'juega' && toca(g) === id && (k === 99 ? HACE.t_colores.roba(g, id, t) : ponCarta(g, id, k, v, t)),
      sale(g, id) { g.de.push(...g.ma[id]); delete g.ma[id]; g.rob = false; }, ver: (g, id) => ({ ma: g.ma[id] || [], ok: (g.ma[id] || []).map(q => vale(g, q) ? 1 : 0), to: g.to, col: g.col, se: g.se, rob: !!g.rob, cu: g.jug.map(i => [i, g.ma[i].length]), tu: g.f === 'fin' ? 0 : toca(g) })
    },
    t_tapado: {
      crear(g, t) { g.r = 0; tapa(g, t); },
      paso(g, t) { const todos = g.f === 'piensa' && g.jug.every(i => g.v[i]); if (t < g.hasta && !todos) return false; if (g.f === 'muestra') { if (g.r >= RONDAS_T) acaba(g, t); else tapa(g, t); return true; } if (!todos && g.des < 16) { g.des++; espera(g, t, g.des < 16 ? 1300 : 5000); return true; } g.f = 'muestra'; espera(g, t, 4500); return true; },
      tocar(g, id, k, v) { if (g.f !== 'piensa' || g.v[id] || !g.op.includes(v)) return false; const n = v === g.q ? Math.max(2, 12 - Math.floor(g.des * .65)) : 0; g.v[id] = [v, n]; da(g, id, n); return true; },
      ver: (g, id) => ({ q: g.q, op: g.op, or: g.or, des: g.f === 'piensa' ? g.des : 16, mio: g.v[id] || 0, ya: Object.keys(g.v).map(Number), v: g.f === 'piensa' ? 0 : Object.entries(g.v).map(([i, q]) => [+i, ...q]), r: g.r, n: RONDAS_T })
    },
    t_busca: {
      crear(g, t) { g.r = 0; g.f = 'muestra'; g.tab = []; g.q = 0; g.v = {}; g.pena = {}; espera(g, t, 1500); },
      paso(g, t) { const todos = g.f === 'piensa' && g.jug.every(i => g.v[i]); if (t < g.hasta && !todos) return false; if (g.f === 'muestra') { if (g.r >= RONDAS_B) acaba(g, t); else siembra(g, t); return true; } g.f = 'muestra'; espera(g, t, 3000); return true; },
      tocar(g, id, k, v, t) { if (g.f !== 'piensa' || g.v[id] || g.pena[id] > t) return false; if (v !== g.q) { g.pena[id] = t + 1500; return false; } const n = Math.max(1, 5 - Object.keys(g.v).length * 2); g.v[id] = n; da(g, id, n); if (n === 5) avisa(g, 'primero', id); return true; },
      ver: (g, id) => ({ tab: g.tab, q: g.q, mio: g.v[id] || 0, ya: Object.keys(g.v).map(Number), r: g.r, n: RONDAS_B })
    },
    t_ppt: {
      crear(g, t) { g.r = 1; g.v = {}; g.f = 'piensa'; espera(g, t, 12000); },
      paso(g, t) { const todos = g.f === 'piensa' && g.jug.every(i => g.v[i]); if (t < g.hasta && !todos) return false; if (g.f === 'muestra') { if (g.r >= RONDAS_P) { acaba(g, t); return true; } g.r++; g.v = {}; g.f = 'piensa'; espera(g, t, 12000); return true; } for (const i of g.jug) if (!g.v[i]) g.v[i] = 1 + dado(g, 3); g.ga = {}; for (const i of g.jug) { g.ga[i] = g.jug.filter(o => (g.v[i] - g.v[o] + 3) % 3 === 1).length; da(g, i, g.ga[i]); } g.f = 'muestra'; espera(g, t, 5000); return true; }, // 1 piedra, 2 papel, 3 tijera: gana el que va uno adelante
      tocar(g, id, k, v) { if (g.f !== 'piensa' || g.v[id] || ![1, 2, 3].includes(v)) return false; g.v[id] = v; return true; },
      ver: (g, id) => ({ mio: g.v[id] || 0, ya: Object.keys(g.v).map(Number), v: g.f === 'piensa' ? 0 : g.jug.map(i => [i, g.v[i] || 0, (g.ga || {})[i] || 0]), r: g.r, n: RONDAS_P })
    }
  };

  function crear(id, jug, t, azar = Math.random, dura = 0, anf = 0, solo = false) { if (!ficha(id)) return null; const g = { id, solo, anf: jug.includes(anf) ? anf : jug[0], mesa: true, azar, ini: t, jug: [...jug], tu: 0, p: Object.fromEntries(jug.map(i => [i, 0])), f: '', av: null, corto: dura > 0, dor: {} }; g.jug = mezcla(g, g.jug); g.tope = t + (dura || ficha(id).dura) * 1000; HACE[id].crear(g, t); return g; }
  // 'fin', true (algo cambió) o false
  function paso(g, t) { if (g.f === 'fin') return t >= g.fin ? 'fin' : false; if (g.jug.length < (g.solo ? 1 : 2)) return 'fin'; if (t > g.tope) { avisa(g, 'tiempo'); acaba(g, t); return true; } if (g.f === 'juega' && t >= g.hasta) { const id = quienVa(g); g.dor[id] = (g.dor[id] || 0) + 1; } return HACE[g.id].paso(g, t); } // a quien deja pasar dos turnos se le espera menos
  function tocar(g, id, k, v, t) { if (g.f === 'fin' || !g.jug.includes(id) || !Number.isInteger(k) || !Number.isInteger(v)) return false; g.dor[id] = 0; return !!HACE[g.id].tocar(g, id, k, v, t); }
  function quitar(g, id, t) { const i = g.jug.indexOf(id); if (i < 0) return; const era = toca(g) === id, H = HACE[g.id]; g.jug.splice(i, 1); delete g.p[id]; if (g.v) delete g.v[id]; if (i < g.tu) g.tu--; if (g.jug.length) g.tu %= g.jug.length; if (g.f !== 'fin' && H.sale) H.sale(g, id, t, era); if (era && g.f === 'juega' && g.jug.length > 1) turno(g, t); }
  const ver = (g, id, t) => ({ j: g.id, ini: g.ini, f: g.f, s: Math.max(0, Math.ceil((g.hasta - t) / 1000)), av: g.av, orden: g.jug, p: g.jug.map(i => [i, g.p[i]]), ...HACE[g.id].ver(g, id) });
  // Los juegos de otros archivos (fiesta.js) se anotan aquí con sus filas y sus reglas
  const agregar = (filas, hace, primero) => { const l = filas.map(q => ({ dura: 600, ...q, mesa: true })), pon = primero ? 'unshift' : 'push'; LISTA[pon](...l); reglas.JUEGOS[pon](...l); Object.assign(HACE, hace); };
  return { agregar, ayuda: { dado, mezcla, hasta, da, espera, acaba, avisa, turno, toca, sigue }, va: quienVa, robot: (g, id) => HACE[g.id].robot(g, id), LISTA, DIBUJOS, PALABRAS_N, ABC, FICHAS, TABLERO, ATAJOS, bordes, rayas, parejas2, ficha, crear, paso, tocar, quitar, ver, gano: g => !HACE[g.id].gano || HACE[g.id].gano(g) };
})();
if (typeof module !== 'undefined') module.exports = Mesa;

},
'js/mesamas.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
'use strict';
// Buscaminas y 21: reglas de dos juegos de mesa que también se juegan solo (mesa.js explica crear, paso, tocar, ver y sale).
// Cómo se ven está en mesamasvista.js. Con g.solo hay un solo jugador y nadie le pone afán (mesasolo.js).
const MesaMas = (() => {
  const M = typeof module !== 'undefined' ? require('js/mesa.js') : Mesa, { dado, mezcla, hasta, da, espera, acaba, avisa, turno, toca, sigue } = M.ayuda;

  // ---------- Buscaminas: las minas son globos de agua, así que solo mojan ----------
  const NIVELES = [{ nombre: '🙂 Fácil', w: 8, h: 6, minas: 7 }, { nombre: '😎 Medio', w: 10, h: 7, minas: 13 }, { nombre: '🧠 Difícil', w: 12, h: 8, minas: 19 }], VIDAS = 3;
  // Lo que se ve en cada casilla: -1 tapada, 0 a 8 destapada, 9 globo reventado, 10 globo marcado, 11 globo que nadie encontró, 12 marca equivocada
  const vecinas = (n, i) => { const x = i % n.w, y = Math.floor(i / n.w), l = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && x + a >= 0 && x + a < n.w && y + b >= 0 && y + b < n.h) l.push((y + b) * n.w + x + a); return l; };
  const cerca = (g, i) => vecinas(g.niv, i).filter(o => g.mi.has(o)).length, limpias = g => g.tab.filter((v, i) => (v === -1 || v === 10) && !g.mi.has(i)).length;
  const minas = {
    crear(g) { g.op = g.solo ? 0 : 1; g.f = 'opciones'; g.niv = NIVELES[0]; g.tab = []; g.mi = new Set(); g.vidas = VIDAS; g.hasta = g.ini + (g.corto ? 3000 : 60000); },
    empieza(g, t) { g.niv = NIVELES[g.op]; g.tab = Array(g.niv.w * g.niv.h).fill(-1); g.mi = new Set(); g.f = 'juega'; turno(g, t); return true; },
    // Los globos se esconden después del primer toque: así la primera casilla siempre está libre
    esconde(g, i) { const no = [i, ...vecinas(g.niv, i)]; g.mi = new Set(mezcla(g, hasta(g.tab.length).filter(q => !no.includes(q))).slice(0, g.niv.minas)); },
    abre(g, i) { const cola = [i]; let n = 0; while (cola.length) { const c = cola.pop(); if (g.tab[c] >= 0 && g.tab[c] < 9) continue; if (g.tab[c] !== -1 && c !== i) continue; g.tab[c] = cerca(g, c); n++; if (!g.tab[c]) cola.push(...vecinas(g.niv, c).filter(o => g.tab[o] === -1)); } return n; },
    termina(g, t, ok) { g.ok = ok; g.tab = g.tab.map((v, i) => v === -1 && g.mi.has(i) ? 11 : v === 10 && !g.mi.has(i) ? 12 : v); avisa(g, ok ? 'campo' : 'mojado'); acaba(g, t); return true; },
    toca(g, id, marca, i, t) {
      const v = g.tab[i]; if (!(i in g.tab) || (v !== -1 && !(g.solo && v === 10))) return false; if (!g.mi.size) { if (marca) return false; minas.esconde(g, i); } g.ult = i;
      if (g.solo) { // solo: las banderas son apuntes, y hay tres oportunidades
        if (marca) { g.tab[i] = v === 10 ? -1 : 10; return true; } if (v === 10) return false;
        if (g.mi.has(i)) { g.tab[i] = 9; g.vidas--; avisa(g, 'splash', id); return g.vidas ? true : minas.termina(g, t, false); }
        da(g, id, minas.abre(g, i)); if (!limpias(g)) { da(g, id, 10 * (g.op + 1) + 5 * g.vidas); return minas.termina(g, t, true); } return true;
      }
      // en familia, por turnos: destapar vale 1; encontrar un globo vale 3 y se sigue jugando; mojarse quita 2
      if (marca) { if (g.mi.has(i)) { g.tab[i] = 10; da(g, id, 3); avisa(g, 'globo', id); turno(g, t); } else { minas.abre(g, i); avisa(g, 'noglobo', id); sigue(g, t); } }
      else if (g.mi.has(i)) { g.tab[i] = 9; da(g, id, -Math.min(2, g.p[id])); avisa(g, 'splash', id); sigue(g, t); }
      else { minas.abre(g, i); da(g, id, 1); avisa(g, 'puso', id); sigue(g, t); }
      return limpias(g) && g.tab.some((q, k) => q === -1 && g.mi.has(k)) ? true : minas.termina(g, t, true);
    },
    paso(g, t) { if (t < g.hasta) return false; if (g.f === 'opciones') return minas.empieza(g, t); const l = hasta(g.tab.length).filter(i => g.tab[i] === -1 && !g.mi.has(i)); return minas.toca(g, toca(g), 0, l[dado(g, l.length)], t); }, // por quien no juega se destapa una libre
    tocar(g, id, k, v, t) { if (g.f === 'opciones') { if (id !== g.anf) return false; if (k === 0 && NIVELES[v]) { g.op = v; return true; } return k === 1 && minas.empieza(g, t); } return g.f === 'juega' && toca(g) === id && (k === 0 || k === 1) && minas.toca(g, id, k, v, t); },
    sale(g, id) { if (g.anf === id) g.anf = g.jug[0]; },
    ver: g => ({ op: g.op, anf: g.anf, w: g.niv.w, h: g.niv.h, tab: g.tab, vidas: g.vidas, solo: g.solo ? 1 : 0, quedan: Math.max(0, g.niv.minas - g.tab.filter(v => v === 9 || v === 10).length), ult: g.ult ?? -1, ok: g.ok ? 1 : 0, tu: g.f === 'juega' ? toca(g) : 0 }),
    gano: g => !!g.ok
  };

  // ---------- 21: todos contra la banca. Solo da puntos del juego: aquí no se apuestan monedas ----------
  const RONDAS = 6, valor = v => v === 1 ? 11 : Math.min(10, v), suma = l => { let s = l.reduce((a, q) => a + valor(q[1]), 0), ases = l.filter(q => q[1] === 1).length; while (s > 21 && ases--) s -= 10; return s; };
  const veintiuno = {
    crear(g, t) { g.r = 0; g.mz = []; veintiuno.reparte(g, t); },
    carta(g) { if (!g.mz.length) g.mz = mezcla(g, hasta(104).map(i => [Math.floor(i / 13) % 4, i % 13 + 1])); return g.mz.pop(); },
    reparte(g, t) { g.r++; if (g.mz.length < 40) g.mz = []; g.ma = Object.fromEntries(g.jug.map(i => [i, [veintiuno.carta(g), veintiuno.carta(g)]])); g.ban = [veintiuno.carta(g), veintiuno.carta(g)]; g.ya = g.jug.filter(i => suma(g.ma[i]) === 21); g.res = {}; g.f = 'pide'; espera(g, t, 30000); },
    listos: g => g.jug.every(i => g.ya.includes(i)),
    banca(g, t) { g.f = 'banca'; espera(g, t, 1400); return true; },
    // 0 perdió, 1 empate, 2 ganó, 3 ganó con 21 en dos cartas. Esos son también los puntos
    cuenta(g, t) { const b = suma(g.ban); for (const i of g.jug) { const s = suma(g.ma[i]), dos = s === 21 && g.ma[i].length === 2, suya = b === 21 && g.ban.length === 2, n = s > 21 ? 0 : dos && !suya ? 3 : b > 21 || s > b ? 2 : s === b && dos === suya ? 1 : 0; g.res[i] = n; da(g, i, n); } g.f = 'muestra'; espera(g, t, 7000); return true; },
    paso(g, t) {
      if (g.f === 'pide' && veintiuno.listos(g)) return veintiuno.banca(g, t); if (t < g.hasta) return false; if (g.f === 'pide') { g.ya = [...g.jug]; return veintiuno.banca(g, t); }
      if (g.f === 'banca') { if (suma(g.ban) < 17 && g.jug.some(i => suma(g.ma[i]) <= 21)) { g.ban.push(veintiuno.carta(g)); espera(g, t, 1400); return true; } return veintiuno.cuenta(g, t); }
      if (g.r >= RONDAS) acaba(g, t); else veintiuno.reparte(g, t); return true;
    },
    tocar(g, id, k) { if (g.f !== 'pide' || g.ya.includes(id) || k > 1 || k < 0) return false; if (k === 0) g.ma[id].push(veintiuno.carta(g)); if (k === 1 || suma(g.ma[id]) >= 21) g.ya.push(id); return true; },
    sale(g, id) { delete g.ma[id]; g.ya = g.ya.filter(i => i !== id); },
    ver: (g, id) => { const ve = g.f === 'pide' ? g.ban.slice(0, 1) : g.ban; return { mia: g.ma[id] || [], s1: suma(g.ma[id] || []), ban: ve, s2: suma(ve), otros: g.jug.filter(i => i !== id).map(i => [i, g.ma[i], suma(g.ma[i])]), res: g.jug.filter(i => i in g.res).map(i => [i, g.res[i]]), ya: g.ya, marca: g.f === 'pide' ? 1 : 0, r: g.r, n: RONDAS }; },
    gano: g => Math.max(...Object.values(g.p)) >= RONDAS
  };

  M.agregar([
    { id: 't_minas', solo: 1, ico: '🎈', nombre: 'Buscaminas', texto: 'Los números dicen cuántos globos de agua hay al lado. ¡No te mojes!' },
    { id: 't_21', solo: 1, ico: '♠️', nombre: '21', texto: 'Pide cartas y acércate a 21 sin pasarte. ¡Ganémosle a la banca!' }
  ], { t_minas: minas, t_21: veintiuno }, true);
  return { NIVELES, VIDAS, RONDAS, suma, vecinas };
})();
if (typeof module !== 'undefined') module.exports = MesaMas;

},
'js/robots.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
'use strict';
// 🤖 Juegos en equipo: la familia contra los robots de Chispín. Nadie se golpea: gana el equipo que recoja, pinte, arme o llegue primero.
// Estas son las reglas (las usa el servidor y también el teléfono cuando se juega solo). Cómo se ve está en robotsvista.js.
// Los robots aprietan si van perdiendo y se relajan si van ganando: así siempre queda emocionante, jueguen dos chiquitos o cinco grandes.
(reglas => {
  const { lado, sitio, suma, dist } = reglas.ayudas, FILAS = [
    { id: 'e_estrellas', ico: '🌟', nombre: 'Estrellas contra robots', dura: 170, texto: 'Recojan más estrellas que los robots. ¡Repártanse el mapa!' },
    { id: 'e_ciudad', ico: '🎨', nombre: 'Pinten la ciudad', dura: 170, texto: 'Pinten las esquinas de verde. ¡Los robots las quieren moradas!' },
    { id: 'e_cohete', ico: '🚀', nombre: 'Armen el cohete', dura: 220, texto: 'Lleven las piezas a la base y armen su cohete antes que los robots' },
    { id: 'e_antorcha', ico: '🔥', nombre: 'Relevo de la antorcha', dura: 220, texto: 'Prendan las antorchas en orden. ¡En cada una la lleva otro!' }
  ].map(f => ({ ...f, equipo: true, robots: true, solo: 'robot' }));
  const PIEZAS = ['🔩', '🪟', '🛢️', '📡', '🧯', '⚙️'];
  // Cuánto corren: v metros por segundo, según la diferencia (positiva si la familia va ganando)
  const prisa = (g, base) => base * (Object.keys(g.p).length < 2 ? .82 : 1) * Math.max(.35, Math.min(2.4, 1 + (g.n - g.m.rn) / Math.max(4, g.meta) * 4.2));
  const bots = n => Math.min(4, 1 + Math.ceil(n * .6)); // cuántos robots salen según cuántos juegan
  const poner = (g, n) => { g.m.r = []; for (let i = 0; i < n; i++) { const [x, z] = sitio(g, g.m.r.map(r => [0, r[0], r[1]])); g.m.r.push([x, z, x, z, 8]); } };
  // Mueve un robot hacia su meta por las calles: primero en un sentido y luego en el otro. Devuelve true cuando llega
  function andar(g, r, v) { const dx = r[2] - r[0], dz = r[3] - r[1], p = v * .2; r[4] = Math.round(v * 10) / 10; if (Math.abs(dx) + Math.abs(dz) <= p) { r[0] = r[2]; r[1] = r[3]; return true; } if (Math.abs(dx) > .01) r[0] += Math.sign(dx) * Math.min(Math.abs(dx), p); else r[1] += Math.sign(dz) * Math.min(Math.abs(dz), p); return false; }
  const manda = (r, x, z) => { if (r[2] === x && r[3] === z) return false; r[2] = x; r[3] = z; return true; };
  const jugadores = g => Object.keys(g.p).length, llenarL = (g, n, extra) => { while (g.l.length < n) { const [x, z] = sitio(g, g.l); g.l.push([++g.k, x, z, ...(extra ? [extra(g)] : [])]); } };
  const cercano = (l, r, no = []) => { let m = null, d = 1e9; for (const q of l) { if (no.includes(q[0])) continue; const k = Math.abs(q[1] - r[0]) + Math.abs(q[2] - r[1]); if (k < d) { d = k; m = q; } } return m; };

  const CREA = {
    e_estrellas(g, n) { g.meta = 8 + n * 6; g.m = { rn: 0 }; poner(g, bots(n)); llenarL(g, 5 + n); },
    e_ciudad(g, n) { g.meta = 34; g.m = { rn: 0, q: [] }; g.c2 = {}; poner(g, bots(n)); for (const r of g.m.r) { r[0] = r[2] = lado(Math.floor(g.azar() * 8)); r[1] = r[3] = lado(Math.floor(g.azar() * 8)); } },
    e_cohete(g, n) { g.meta = 4 + n * 3; g.m = { rn: 0, b: sitio(g), ll: [] }; do g.m.rb = sitio(g); while (Math.hypot(g.m.rb[0] - g.m.b[0], g.m.rb[1] - g.m.b[1]) < 90); poner(g, bots(n)); g.m.r.forEach(r => { r[5] = 0; }); llenarL(g, 5 + n, () => Math.floor(g.azar() * PIEZAS.length)); },
    e_antorcha(g, n) { g.meta = 5 + Math.min(3, n); g.m = { rn: 0, e: [], d: 0, u: 0 }; let a = sitio(g); g.m.t = a; for (let i = 0; i < g.meta; i++) { let q; for (let k = 0; k < 24; k++) { q = sitio(g); const d = Math.hypot(q[0] - a[0], q[1] - a[1]); if (d > 80 && d < 210) break; } g.m.e.push(q); a = q; } g.m.r = [[...g.m.t, ...g.m.t, 8]]; }
  };
  const PASOS = {
    e_estrellas(g, l) {
      let hay = false; g.l = g.l.filter(([, x, z]) => { const q = l.find(o => dist(o, x, z) < 5.5); if (q) { suma(g, q.id, 1); g.n++; hay = true; } return !q; }); const van = [];
      for (const r of g.m.r) { const llego = andar(g, r, prisa(g, 7.5)), i = g.l.findIndex(q => Math.hypot(q[1] - r[0], q[2] - r[1]) < 2); if (llego && i >= 0) { g.l.splice(i, 1); g.m.rn++; hay = true; } const m = cercano(g.l, r, van) || g.l[0]; if (m) { van.push(m[0]); if (manda(r, m[1], m[2])) hay = true; } }
      if (hay) llenarL(g, 5 + jugadores(g)); if (g.n >= g.meta || g.m.rn >= g.meta) g.fin = 0; return hay;
    },
    e_ciudad(g, l) {
      let hay = false; const pinta = (k, de) => { if (g.c2[k] !== de) { g.c2[k] = de; hay = true; return true; } };
      for (const q of l) { const i = Math.round(q.x / 70 + 3.5), j = Math.round(q.z / 70 + 3.5); if (i < 0 || j < 0 || i > 7 || j > 7 || dist(q, lado(i), lado(j)) > 10) continue; if (pinta(i * 8 + j, 1)) suma(g, q.id, 1); }
      for (const r of g.m.r) if (andar(g, r, prisa(g, 8.5))) { const i = Math.round(r[0] / 70 + 3.5), j = Math.round(r[1] / 70 + 3.5); pinta(i * 8 + j, 2); const v = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < 8 && b < 8), s = v.filter(([a, b]) => g.c2[a * 8 + b] !== 2), [a, b] = (s.length ? s : v)[Math.floor(g.azar() * (s.length || v.length))]; manda(r, lado(a), lado(b)); hay = true; }
      if (hay) { const c = Object.entries(g.c2); g.m.q = c.map(([k, d]) => [+k, d]); g.n = c.filter(q => q[1] === 1).length; g.m.rn = c.length - g.n; } if (g.n >= g.meta || g.m.rn >= g.meta) g.fin = 0; return hay;
    },
    e_cohete(g, l) {
      let hay = false; const m = g.m; for (const q of l) { const i = m.ll.findIndex(a => a[0] === q.id); if (i >= 0) { if (dist(q, ...m.b) < 9) { m.ll.splice(i, 1); suma(g, q.id, 1); g.n++; hay = true; } } else { const k = g.l.findIndex(c => dist(q, c[1], c[2]) < 5.5); if (k >= 0) { m.ll.push([q.id, g.l[k][3]]); g.l.splice(k, 1); hay = true; } } }
      if (m.ll.some(a => !l.some(q => q.id === a[0]) && !(a[0] in g.p))) { m.ll = m.ll.filter(a => a[0] in g.p); hay = true; } const van = [];
      for (const r of m.r) { if (andar(g, r, prisa(g, 9))) { if (r[5]) { if (Math.hypot(r[0] - m.rb[0], r[1] - m.rb[1]) < 1) { r[5] = 0; m.rn++; hay = true; } } else { const k = g.l.findIndex(c => Math.hypot(c[1] - r[0], c[2] - r[1]) < 1.5); if (k >= 0) { r[5] = 1 + g.l[k][3]; g.l.splice(k, 1); hay = true; } } } if (r[5]) { if (manda(r, ...m.rb)) hay = true; } else { const c = cercano(g.l, r, van) || g.l[0]; if (c) { van.push(c[0]); if (manda(r, c[1], c[2])) hay = true; } } }
      if (hay) llenarL(g, 5 + jugadores(g), () => Math.floor(g.azar() * PIEZAS.length)); if (g.n >= g.meta || m.rn >= g.meta) g.fin = 0; return hay;
    },
    e_antorcha(g, l) { // d: quién la lleva; u: quién prendió la última (el siguiente relevo tiene que ser de otro)
      let hay = false; const m = g.m, d = l.find(q => q.id === m.d), puede = q => l.length < 2 || q.id !== m.u; if (m.d && !d) { m.d = 0; hay = true; }
      if (!d) { const q = l.find(o => puede(o) && dist(o, ...m.t) < 7); if (q) { m.d = q.id; hay = true; } }
      else { m.t = [Math.round(d.x), Math.round(d.z)]; if (!puede(d)) { const q = l.find(o => o !== d && dist(o, d.x, d.z) < 7); if (q) { m.d = q.id; hay = true; } } else if (dist(d, ...m.e[g.n]) < 8) { g.n++; suma(g, d.id, 1); m.u = d.id; hay = true; if (g.n >= g.meta) { g.fin = 0; return true; } } }
      const r = m.r[0]; if (andar(g, r, prisa(g, 11))) { if (m.rn < g.meta && Math.hypot(r[0] - m.e[m.rn][0], r[1] - m.e[m.rn][1]) < 1) { m.rn++; hay = true; } if (m.rn >= g.meta) { g.fin = 0; return true; } if (manda(r, ...m.e[m.rn])) hay = true; } return hay;
    }
  };
  reglas.sumar(FILAS, Object.fromEntries(Object.entries(CREA).map(([k, f]) => [k, (g, jug) => { g.n = 0; f(g, jug.length); }])), PASOS); reglas.PIEZAS = PIEZAS;
})(typeof module !== 'undefined' ? require('js/reglas.js') : Reglas);

},
'js/fases.js': function (module, exports, require, __dirname, process, Buffer, setInterval) {
'use strict';
// Las etapas antes de un Gran Premio: votar el circuito → elegir carro → mejorarlo. 60 segundos cada una.
// Este archivo lo usan igual el servidor (con amigos) y el navegador (jugando solo). No toca la pantalla ni la red.
const Fases = (() => {
  const LISTA = ['votar', 'carro', 'mejora'], SEGUNDOS = 60;
  const dificultad = d => [0, 1, 2, 3].includes(d) ? d : 1; // qué tan buenos son los rivales (DIFICULTAD, en pilotos.js)
  const crear = (opciones, ahora, segundos = SEGUNDOS, dif = 1) => ({ dif: dificultad(dif), i: 0, segundos, fin: ahora + segundos * 1000, opciones, votos: {}, listos: [], pista: null });
  function votar(g, id, p) { if (g.i !== 0 || !g.opciones.includes(p) || g.listos.includes(id)) return false; g.votos[id] = p; return true; }
  function listo(g, id) { if (g.listos.includes(id) || (g.i === 0 && !g.votos[id])) return false; g.listos.push(id); return true; }
  // Gana el más votado; si hay empate (o nadie votó) decide la suerte
  function ganador(g, jug, suerte) {
    const n = {}; for (const id of jug) if (g.votos[id]) n[g.votos[id]] = (n[g.votos[id]] || 0) + 1;
    const top = Math.max(0, ...Object.values(n)), l = top ? Object.keys(n).filter(k => n[k] === top) : g.opciones; return l[Math.floor(suerte() * l.length)];
  }
  // Pasa a la etapa siguiente si se acabó el tiempo o si todos están listos. Devuelve 'cambio', 'arranca' o null
  function paso(g, jug, ahora, suerte = Math.random) {
    if (ahora < g.fin && !(jug.length && jug.every(id => g.listos.includes(id)))) return null;
    if (g.i === 0) g.pista = ganador(g, jug, suerte);
    g.i++; g.listos = []; g.fin = ahora + g.segundos * 1000; return g.i < LISTA.length ? 'cambio' : 'arranca';
  }
  const ver = (g, ahora) => ({ fase: LISTA[g.i], queda: Math.max(0, g.fin - ahora), votos: g.votos, listos: g.listos, pista: g.pista, dif: g.dif });
  return { LISTA, SEGUNDOS, dificultad, crear, votar, listo, paso, ver };
})();
if (typeof module !== 'undefined') module.exports = Fases;

}
});
