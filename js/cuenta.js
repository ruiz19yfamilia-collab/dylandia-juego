'use strict';
// Mi cuenta: guarda la partida en el servidor (cuentas.js) con nombre y contraseña, para no perderla al cambiar de teléfono o borrar el navegador.
// La partida sigue viviendo en este teléfono (localStorage, «ciudad-dylan») y se sube sola cada pocos segundos si cambió.
// En «dylandia-cuenta» queda quién entró: { nombre, ficha, v, huella }. v es la versión que se bajó o subió la última vez y huella dice si algo cambió desde entonces.
// Al entrar a una cuenta, la partida sin cuenta que había en el teléfono se aparta en «ciudad-dylan-invitado» y vuelve al salir.
const Cuenta = (() => {
  const LLAVE = 'dylandia-cuenta', PARTIDA = 'ciudad-dylan', INVITADO = 'ciudad-dylan-invitado', CADA = 8000;
  const lee = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const pone = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const huella = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return t.length + '.' + (h >>> 0); };
  let yo = null, subiendo = false, dudando = false, hay = false, insiste = false, sinRed = false; try { yo = JSON.parse(lee(LLAVE)); if (!yo || !yo.ficha || !yo.nombre) yo = null; } catch (e) {}
  const nuevaMarca = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  const anota = (v, t) => { yo.v = v; yo.huella = huella(t); pone(LLAVE, JSON.stringify(yo)); };
  async function pide(que, d = {}, extra = {}) {
    try { const r = await fetch('/cuenta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ que, ...d }), ...extra }); return { n: r.status, d: await r.json() }; } catch (e) { return { n: 0, d: {} }; }
  }
  const mia = d => ({ nombre: yo.nombre, ficha: yo.ficha, ...d });
  const conAvance = g => !!g && ((g.monedas || 0) > 150 || Object.keys(g.carros || {}).length > 1 || (g.diamantes || 0) > 0);
  const cuenta = g => `🪙 ${(g.monedas || 0).toLocaleString('es')} · 💎 ${g.diamantes || 0} · 🚗 ${Object.keys(g.carros || {}).length}`;
  // Cambia la partida de este teléfono y vuelve a cargar el juego. Desde aquí ya no se guarda nada más, para no pisarla
  function cambiar(t) { apagarGuardado(); pone(PARTIDA, t); location.reload(); }

  // ---------- Subir y bajar la partida ----------
  // La marca va anotada antes de enviar: si la respuesta se pierde, después se sabe que ese guardado era de este teléfono
  function envio(encima) { yo.marca = nuevaMarca(); pone(LLAVE, JSON.stringify(yo)); return mia({ v: yo.v, marca: yo.marca, datos: guardado, encima: encima ? 1 : 0 }); }
  const mioFue = d => !!d.marca && d.marca === yo.marca;
  async function subir(encima, meVoy) {
    if (guardadoApagado || !yo || subiendo || dudando) return !yo; const t = JSON.stringify(guardado); if (!encima && huella(t) === yo.huella) return true;
    subiendo = true; const r = await pide('guardar', envio(encima), meVoy && t.length < 55000 ? { keepalive: true } : {}); subiendo = false; if (!yo) return false;
    sinRed = !r.n || r.n >= 500; if (r.n === 200) { anota(r.d.v, t); pintar(); return true; } if (r.n === 409) { if (mioFue(r.d)) yo.v = r.d.v; else dudar(r.d); } else if (r.n === 401) perdida(); pintar(); return false;
  }
  // La contraseña cambió en otro teléfono: hay que volver a entrar. La partida de aquí no se toca
  function perdida() { pone(LLAVE + '-antes', JSON.stringify(yo)); yo = null; pone(LLAVE, null); aviso('🔐 Vuelve a entrar a tu cuenta'); pintar(); }
  // Se jugó en dos teléfonos a la vez: quien juega escoge con cuál se queda
  function dudar(d) {
    dudando = true; soltarTodo(); const l = [['📱 Seguir con la de este teléfono', guardado, () => { dudando = false; yo.v = d.v; ver('cuenta-dos', false); subir(true); }], ['☁️ Usar la que está guardada', d.datos, () => { anota(d.v, JSON.stringify(d.datos)); cambiar(JSON.stringify(d.datos)); }]];
    $('cd-lista').replaceChildren(...l.map(([n, g, f]) => { const b = document.createElement('button'), s = document.createElement('small'); b.className = 'destino'; b.textContent = n; s.textContent = cuenta(g); b.append(s); b.onclick = f; return b; })); ver('mi-cuenta', false); ver('cuenta-dos', true);
  }
  async function alAbrir() {
    if (!yo) return revisarNombre(); const antes = PARTIDA_AL_ABRIR || '', cambio = huella(antes) !== yo.huella, r = await pide('mirar', mia({ v: yo.v })); if (!yo) return;
    sinRed = !r.n || r.n >= 500; if (r.n === 401) perdida(); else if (r.n === 200 && r.d.datos) { if (mioFue(r.d)) yo.v = r.d.v; else if (cambio && antes) dudar(r.d); else { const t = JSON.stringify(r.d.datos); anota(r.d.v, t); return cambiar(t); } } pintar();
  }

  // ---------- Pantalla ----------
  const dice = (t, mal) => { $('cu-dice').textContent = t; $('cu-dice').className = mal ? 'mal' : ''; };
  const ERROR = { existe: 'Ese nombre ya tiene cuenta. Si es tuya, toca «Entrar». Si no, escribe otro nombre.', corta: 'La contraseña debe tener 4 letras o números, o más.', nohay: 'No hay una cuenta con ese nombre. Toca «Crear cuenta».', nombre: 'Escribe tu nombre.', llena: 'Ya no caben más cuentas.' };
  const explica = r => !r.n ? 'No hay conexión con el juego. Intenta otra vez.' : r.d.error === 'clave' || r.d.error === 'espera' ? (r.d.s ? `Descansa un poquito. Prueba otra vez en ${r.d.s} segundos.` : 'Esa no es la contraseña. Prueba otra vez.') : ERROR[r.d.error] || 'No se pudo. Intenta otra vez.';
  function pintar() {
    const b = $('b-cuenta'); b.textContent = yo ? `${sinRed ? '📴' : '✅'} ${yo.nombre}` : conAvance(guardado) ? '💾 Guardar mi partida' : '🔐 Mi cuenta'; $('l-nombre').classList.toggle('oculto', !!yo);
    ver('cu-fuera', !yo); ver('cu-dentro', !!yo); if (yo) { $('cu-quien').textContent = `👤 ${yo.nombre}`; $('cu-lleva').textContent = cuenta(guardado); $('cu-estado').textContent = sinRed ? '📴 Sin conexión. Se guardará cuando vuelva.' : '✅ Tu partida se guarda sola.'; }
  }
  function abrir(nota) { $('cu-nombre').value = $('nombre').value.trim() || guardado.nombre || ''; $('cu-clave').value = $('cu-nueva').value = ''; dice(nota || (yo ? '' : conAvance(guardado) ? `Al crear tu cuenta se guarda lo que ya tienes: ${cuenta(guardado)}` : 'Con tu cuenta puedes jugar en cualquier teléfono sin perder nada.')); ver('cu-solo', !!nota); ver('mi-cuenta', true); pintar(); }
  let ocupado = false; const uno = f => async () => { if (ocupado) return; ocupado = true; $('mi-cuenta').classList.add('espera'); try { await f(); } finally { ocupado = false; $('mi-cuenta').classList.remove('espera'); } };
  const campos = () => ({ nombre: $('cu-nombre').value.trim(), clave: $('cu-clave').value });
  const crear = uno(async () => {
    const c = campos(); if (!c.nombre) return dice(ERROR.nombre, 1); if (c.clave.length < 4) return dice(ERROR.corta, 1); const antes = guardado.nombre; guardado.nombre = c.nombre.slice(0, 12);
    const t = JSON.stringify(guardado), r = await pide('crear', { ...c, datos: guardado }); if (r.n !== 200) { guardado.nombre = antes; Sonido.no(); return dice(explica(r), 1); }
    yo = { nombre: r.d.nombre, ficha: r.d.ficha }; guardado.nombre = $('nombre').value = r.d.nombre; anota(r.d.v, t); pone(LLAVE + '-antes', null); guardar(); Amistad.estreno(); Sonido.fanfarria(); pintar(); dice('🎉 ¡Listo! Escribe tu contraseña en un papel y guárdalo con un adulto.');
  });
  const entrarA = uno(async () => {
    const c = campos(); if (!c.nombre) return dice(ERROR.nombre, 1); if (!c.clave) return dice('Escribe tu contraseña.', 1); const r = await pide('entrar', c); if (r.n !== 200) { Sonido.no(); return dice(explica(r), 1); }
    let a = null; try { a = JSON.parse(lee(LLAVE + '-antes')); } catch (e) {} pone(LLAVE + '-antes', null);
    if (a && a.nombre === r.d.nombre) { // era la misma cuenta y pudo quedar algo sin subir
      yo = { nombre: r.d.nombre, ficha: r.d.ficha, v: a.v, huella: a.huella, marca: a.marca }; const cambio = huella(JSON.stringify(guardado)) !== yo.huella; if (cambio && r.d.v !== a.v && !mioFue(r.d)) { pone(LLAVE, JSON.stringify(yo)); return dudar(r.d); }
      if (cambio) { yo.v = r.d.v; pone(LLAVE, JSON.stringify(yo)); ver('mi-cuenta', false); pintar(); subir(); return; }
    } else if (a) pone(PARTIDA + '-de-' + a.nombre, JSON.stringify(guardado));
    const t = JSON.stringify(r.d.datos), vieja = JSON.stringify(guardado); if (conAvance(guardado) && !lee(INVITADO)) pone(INVITADO, vieja); // lo que había aquí sin cuenta no se borra
    yo = { nombre: r.d.nombre, ficha: r.d.ficha }; anota(r.d.v, t); cambiar(t);
  });
  const salir = uno(async () => {
    if (!await subir()) { if (!dudando && yo) dice('Todavía falta guardar lo último y no hay conexión. Espera un momento y prueba otra vez.', 1); return; }
    const m = mia(); await pide('salir', m); yo = null; pone(LLAVE, null); const t = lee(INVITADO); pone(INVITADO, null); cambiar(t);
  });
  const nueva = uno(async () => { const clave = $('cu-nueva').value; if (clave.length < 4) return dice(ERROR.corta, 1); const r = await pide('cambiar', mia({ clave })); $('cu-nueva').value = ''; dice(r.n === 200 ? '✅ Contraseña cambiada. En los otros teléfonos hay que entrar de nuevo.' : explica(r), r.n !== 200); });
  // ¿El nombre escrito ya tiene cuenta? Así nadie empieza de cero sin querer
  async function revisarNombre() { const n = $('nombre').value.trim(); hay = false; if (yo || !n) return; const r = await pide('hay', { nombre: n }); hay = r.n === 200 && r.d.hay && $('nombre').value.trim() === n; }
  function falta() { if (yo || !hay || insiste) return false; abrir(`¿Eres ${$('nombre').value.trim()}? Ese nombre tiene cuenta. Escribe la contraseña para seguir tu partida.`); return true; }

  // ---------- Llevar la partida a otro teléfono en un archivo (sirve sin internet y con el APK) ----------
  // Lleva solo la partida de quien juega: ni contraseñas ni la clave de papás, que viven aparte
  let traida = null; const TRAER = '📥 Traer mi partida';
  const empacar = () => JSON.stringify({ dylandia: 1, nombre: guardado.nombre || '', fecha: new Date().toLocaleDateString('sv'), datos: guardado });
  function desempacar(t) { try { const o = JSON.parse(String(t).replace(/^\uFEFF/, '')), g = o.datos, objeto = v => !!v && typeof v === 'object' && !Array.isArray(v); return o.dylandia === 1 && objeto(g) && Number.isFinite(g.monedas) && objeto(g.carros) && Object.keys(g.carros).length ? g : null; } catch (e) { return null; } }
  function olvidar() { traida = null; $('cu-traer').textContent = TRAER; $('cu-archivo').value = ''; }
  function sacar() {
    const n = (guardado.nombre || 'Dylandia').normalize('NFD').replace(/[^A-Za-z0-9]/g, '') || 'Dylandia', a = document.createElement('a'), u = URL.createObjectURL(new Blob([empacar()], { type: 'text/plain' })); a.href = u; a.download = `partida-de-${n}.txt`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000);
    Sonido.aro(); dice(`📤 El archivo «${a.download}» quedó en Descargas. Pásalo al otro teléfono y allá toca «Traer mi partida».`);
  }
  function traer() {
    if (yo) return dice('Primero sal de tu cuenta. Después trae la partida.', 1); if (!traida) return $('cu-archivo').click();
    pone(PARTIDA + '-antes-de-traer', JSON.stringify(guardado)); cambiar(JSON.stringify(traida)); // la que había aquí no se borra
  }
  async function leerArchivo() {
    const f = $('cu-archivo').files[0]; if (!f) return; const g = f.size < 2e6 ? desempacar(await f.text().catch(() => '')) : null; if (!g) { olvidar(); Sonido.no(); return dice('Ese archivo no es una partida de Dylandia. Busca el que se llama «partida-de-…».', 1); }
    traida = g; $('cu-traer').textContent = '✅ Sí, ponerla aquí'; Sonido.aro(); dice(`Partida de ${g.nombre || 'alguien'}: ${cuenta(g)}. ${conAvance(guardado) ? `Cambia la que hay en este teléfono (${cuenta(guardado)}). ` : ''}¿La ponemos?`);
  }
  $('cu-sacar').onclick = sacar; $('cu-traer').onclick = traer; $('cu-archivo').onchange = leerArchivo;

  $('b-cuenta').onclick = () => { olvidar(); abrir(); }; $('cu-cerrar').onclick = () => ver('mi-cuenta', false); $('cu-crear').onclick = crear; $('cu-entrar').onclick = entrarA; $('cu-salir').onclick = salir; $('cu-cambiar').onclick = nueva;
  $('cu-solo').onclick = () => { insiste = true; ver('mi-cuenta', false); }; $('cu-ver').onclick = () => { const v = $('cu-clave').type === 'password'; $('cu-clave').type = v ? 'text' : 'password'; $('cu-ver').textContent = v ? '🙈' : '👁️'; };
  $('nombre').addEventListener('change', () => { insiste = false; revisarNombre(); }); for (const i of ['cu-nombre', 'cu-clave', 'cu-nueva']) $(i).addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') e.target.blur(); });
  setInterval(() => subir(), CADA); addEventListener('online', () => subir());
  // Al salir de la página se manda lo último de modo que llegue aunque se cierre. Los dos avisos pueden llegar juntos: subir() deja pasar solo uno
  const irse = () => subir(false, true); document.addEventListener('visibilitychange', () => { if (document.hidden) irse(); }); addEventListener('pagehide', irse);
  pintar(); alAbrir();
  return { empacar, desempacar, falta, subir, conAvance, get yo() { return yo && yo.nombre; }, pase: () => yo ? { nombre: yo.nombre, ficha: yo.ficha } : {}, get dudando() { return dudando; } };
})();
