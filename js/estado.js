'use strict';
// Lo que comparte todo el juego: ayudas cortas, la partida guardada y el estado del momento.
const $ = id => document.getElementById(id);
const ver = (id, v) => $(id).classList.toggle('oculto', !v);
// Escribe un texto solo si cambió, y sin rehacer el elemento. Lo que se actualiza muchas veces por segundo va con esto: si no, en el teléfono parpadea
const escribe = (id, t) => { const e = $(id), n = e.firstChild; t = String(t); if (e.childNodes.length === 1 && n.nodeType === 3) { if (n.data !== t) n.data = t; } else if (e.textContent !== t || e.childNodes.length > 1) e.textContent = t; };
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const mezcla = (a, b, k) => a + (b - a) * k;
const suave = (v, dt) => 1 - Math.exp(-v * dt);
const difAng = (a, b) => { let d = (a - b) % 6.28319; if (d > Math.PI) d -= 6.28319; if (d < -Math.PI) d += 6.28319; return d; };
const al = (a, b) => a + Math.random() * (b - a);
const uno = l => l[Math.floor(Math.random() * l.length)];
let poco = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Guardado ----------
let guardado = { monedas: 0, records: {}, carros: { sedan: 0 }, actual: 'sedan', look: {}, ropa: [], ganadas: {}, dia: '', nombre: '', mascotas: [], mascota: null, danos: {}, ciudad: 'dilania', dificultad: 1 };
let PARTIDA_AL_ABRIR = null, guardadoApagado = false;
try { PARTIDA_AL_ABRIR = localStorage.getItem('ciudad-dylan'); guardado = Object.assign(guardado, JSON.parse(PARTIDA_AL_ABRIR || '{}')); } catch (e) {}
const apagarGuardado = () => { guardadoApagado = true; }; // la usa cuenta.js al cambiar de partida
// guardar() se puede llamar mil veces: junta los cambios y escribe una sola vez. Al salir o esconder la página se escribe enseguida
let porGuardar = 0;
const guardarYa = () => { clearTimeout(porGuardar); porGuardar = 0; if (guardadoApagado) return; try { localStorage.setItem('ciudad-dylan', JSON.stringify(guardado)); } catch (e) {} };
const guardar = () => { if (!porGuardar && !guardadoApagado) porGuardar = setTimeout(guardarYa, 400); };
const guardarPendiente = () => { if (porGuardar) guardarYa(); };
addEventListener('pagehide', guardarPendiente); document.addEventListener('visibilitychange', () => { if (document.hidden) guardarPendiente(); });

// Las fallas se le cuentan al servidor de la casa (fallas.json), para saber qué pasó en cada teléfono
Motor.alFallar(texto => { fetch('/fallas', { method: 'POST', body: JSON.stringify({ texto: String(texto).slice(0, 400), pantalla: innerWidth + 'x' + innerHeight }) }).catch(() => {}); });

// ---------- Estado ----------
const autos = [], gente = [];
let jugador, carro = null, jugando = false, tiempo = 0, carrera = null, trauma = 0, congelado = 0, bajando = false;
const cam = { giro: Math.PI, x: 0, y: 5, z: 0, lib: 0, dist: 7 };
const ctl = { x: 0, y: 0, gas: false, freno: false, salto: 0, teclas: {} };

