// Estado del estudiante en localStorage: XP, racha, tiempo, progreso, repaso espaciado y tarjetas.
// Funciones puras exportadas para las pruebas (tests/store.test.mjs).

const KEY = "telecomall:v1";
export const INTERVALS = [1, 3, 7, 16, 35]; // días para el repaso de errores
export const BOX_DAYS = [0, 1, 2, 4, 8, 16]; // Leitner: días por caja (1-5)

export const today = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
export const addDays = (iso, n) => {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + n);
  return today(d);
};
export const daysBetween = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000);

export function blank() {
  return {
    v: 1, name: "", xp: 0, streak: { n: 0, last: "" }, minutes: {}, // fecha → minutos
    done: {},   // temaId → { leer, quiz, problemas, lab }
    quiz: {},   // temaId → mejor % del cuestionario
    probs: {},  // temaId → problemas resueltos bien
    review: [], // [{ key, tema, qi, step, due }]
    cards: {},  // término → { box, due }
    diag: null, // { theta, fase, date, answers }
    exams: [],  // [{ date, score, n }]
    labs: {},   // labId → true
    onboarded: false,
  };
}

let state = null;
export function load() {
  if (state) return state;
  try { state = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { state = blank(); }
  return state;
}
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* almacenamiento bloqueado */ }
}
/** Sustituye el contenido del estado manteniendo el mismo objeto (la interfaz guarda la referencia). */
export function replace(obj) {
  load();
  for (const k of Object.keys(state)) Reflect.deleteProperty(state, k);
  Object.assign(state, blank(), obj);
  save();
  return state;
}
export const reset = () => replace({});
export const get = () => load();

/** Suma XP y actualiza la racha (un día con actividad mantiene la racha). */
export function addXp(s, n, day = today()) {
  s.xp += n;
  touch(s, day);
  return s;
}
export function touch(s, day = today()) {
  if (s.streak.last === day) return s;
  const gap = s.streak.last ? daysBetween(s.streak.last, day) : null;
  s.streak.n = gap === 1 ? s.streak.n + 1 : 1;
  s.streak.last = day;
  return s;
}
/** Racha visible: se pierde si el último día activo fue antes de ayer. */
export const liveStreak = (s, day = today()) => (s.streak.last && daysBetween(s.streak.last, day) <= 1 ? s.streak.n : 0);

export function addMinutes(s, m, day = today()) {
  s.minutes[day] = (s.minutes[day] || 0) + m;
  return s;
}
export const totalMinutes = (s) => Object.values(s.minutes).reduce((a, b) => a + b, 0);

// ---------- Repaso espaciado de preguntas falladas ----------
export function addMistake(s, tema, qi, day = today()) {
  const key = `${tema}#${qi}`;
  const it = s.review.find((r) => r.key === key);
  if (it) { it.step = 0; it.due = addDays(day, INTERVALS[0]); }
  else s.review.push({ key, tema, qi, step: 0, due: addDays(day, INTERVALS[0]) });
  return s;
}
/** Resultado de un repaso: acierto → siguiente intervalo (y sale tras el último); fallo → vuelve al primero. */
export function reviewResult(s, key, ok, day = today()) {
  const i = s.review.findIndex((r) => r.key === key);
  if (i < 0) return s;
  const it = s.review[i];
  if (ok) {
    it.step++;
    if (it.step >= INTERVALS.length) s.review.splice(i, 1);
    else it.due = addDays(day, INTERVALS[it.step]);
  } else { it.step = 0; it.due = addDays(day, INTERVALS[0]); }
  return s;
}
export const dueReviews = (s, day = today()) => s.review.filter((r) => r.due <= day);

// ---------- Tarjetas Leitner ----------
export function cardResult(s, term, ok, day = today()) {
  const c = s.cards[term] || { box: 1, due: day };
  c.box = ok ? Math.min(5, c.box + 1) : 1;
  c.due = addDays(day, BOX_DAYS[c.box]);
  s.cards[term] = c;
  return s;
}
export const cardDue = (s, term, day = today()) => !s.cards[term] || s.cards[term].due <= day;

// ---------- Progreso del plan ----------
export function markTask(s, tema, task, val = true) {
  s.done[tema] = s.done[tema] || {};
  s.done[tema][task] = val;
  return s;
}
export const taskDone = (s, tema, task) => !!(s.done[tema] && s.done[tema][task]);
