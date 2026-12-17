// Lógica pura (sin DOM): diagnóstico adaptativo, repaso espaciado y racha.

/* ---------- Diagnóstico adaptativo (modelo logístico de 3 parámetros) ----------
   Cada pregunta del temario tiene dificultad d (1 básico … 4 experto), que se
   lleva a una escala continua. Tras cada respuesta se actualiza la distribución
   de la habilidad θ sobre una rejilla (estimación bayesiana EAP). */
export const NIVELES = [
  { id: 1, nombre: "Básico", desc: "Conoces los conceptos generales y el vocabulario." },
  { id: 2, nombre: "Intermedio", desc: "Resuelves problemas típicos de un curso universitario." },
  { id: 3, nombre: "Avanzado", desc: "Dominas cálculos de diseño y relacionas temas." },
  { id: 4, nombre: "Experto", desc: "Manejas detalles finos y casos límite de la ingeniería." },
];
const B = { 1: -1.5, 2: -0.5, 3: 0.5, 4: 1.5 };
const GRID = Array.from({ length: 81 }, (_, i) => -4 + i * 0.1);
const A_DISC = 1.4, GUESS = 0.25;

export const pCorrecta = (theta, d, conAzar = true) => {
  const p = 1 / (1 + Math.exp(-A_DISC * (theta - B[d])));
  return conAzar ? GUESS + (1 - GUESS) * p : p;
};

export function nuevoDiagnostico(autoevaluacion = 0) {
  return { prior: autoevaluacion, resp: [], usados: [] };
}

/** Posterior sobre la rejilla: prior normal(μ, 1.2) × verosimilitud. */
export function posterior(st) {
  let w = GRID.map((t) => Math.exp(-((t - st.prior) ** 2) / (2 * 1.2 * 1.2)));
  for (const r of st.resp) {
    w = w.map((x, i) => {
      if (r.nose) return x * (1 - pCorrecta(GRID[i], r.d, false));
      const p = pCorrecta(GRID[i], r.d);
      return x * (r.ok ? p : 1 - p);
    });
  }
  const s = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / s);
}

export function estimar(st) {
  const w = posterior(st);
  const media = w.reduce((s, x, i) => s + x * GRID[i], 0);
  const sd = Math.sqrt(w.reduce((s, x, i) => s + x * (GRID[i] - media) ** 2, 0));
  return { theta: media, sd };
}

export function nivelDe(theta) {
  if (theta < -1) return 1;
  if (theta < 0) return 2;
  if (theta < 1) return 3;
  return 4;
}

/** Información de Fisher del modelo 3PL. */
function info(theta, d) {
  const p = pCorrecta(theta, d), q = 1 - p;
  return (A_DISC ** 2 * q / p) * ((p - GUESS) / (1 - GUESS)) ** 2;
}

/** Elige la siguiente pregunta: máxima información, sin repetir módulo seguido. */
export function siguiente(st, banco, rand = Math.random) {
  const { theta } = estimar(st);
  const ult = st.resp.slice(-3).map((r) => r.mod);
  const cand = banco.filter((q) => !st.usados.includes(q.key) && !ult.includes(q.mod));
  const pool = cand.length ? cand : banco.filter((q) => !st.usados.includes(q.key));
  if (!pool.length) return null;
  let best = -1, mejores = [];
  for (const q of pool) {
    const v = info(theta, q.d);
    if (v > best + 1e-9) { best = v; mejores = [q]; } else if (Math.abs(v - best) <= 1e-9) mejores.push(q);
  }
  return mejores[Math.floor(rand() * mejores.length)];
}

export function responder(st, q, resultado) {
  st.usados.push(q.key);
  st.resp.push({ key: q.key, mod: q.mod, d: q.d, ok: resultado === true, nose: resultado === "nose" });
}

export const MIN_PREG = 10, MAX_PREG = 18;
export function terminado(st) {
  const n = st.resp.length;
  if (n >= MAX_PREG) return true;
  return n >= MIN_PREG && estimar(st).sd < 0.45;
}

export function resultado(st, modulos) {
  const { theta, sd } = estimar(st), nivel = nivelDe(theta);
  const porFase = {};
  for (const r of st.resp) {
    const fase = modulos.find((m) => m.id === r.mod)?.fase;
    porFase[fase] = porFase[fase] || { ok: 0, n: 0 };
    porFase[fase].n++;
    if (r.ok) porFase[fase].ok++;
  }
  const flojos = [...new Set(st.resp.filter((r) => !r.ok).map((r) => r.mod))];
  return { theta, sd, nivel, confianza: sd < 0.45 ? "alta" : sd < 0.65 ? "media" : "baja", porFase, flojos, aciertos: st.resp.filter((r) => r.ok).length, total: st.resp.length };
}

/* ---------- Repaso espaciado ----------
   Leitner con 6 cajas. Acertar sube de caja; fallar vuelve a la 1. */
export const INTERVALOS = [1, 2, 4, 8, 16, 35]; // días hasta el próximo repaso, por caja (1-6)
const DIA = 86400000;
export const hoy = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / DIA);

export function repasar(item, ok, t = Date.now()) {
  const caja = ok ? Math.min((item?.caja || 0) + 1, 6) : 1;
  return { caja, vence: hoy(t) + INTERVALOS[caja - 1], visto: hoy(t), aciertos: (item?.aciertos || 0) + (ok ? 1 : 0), fallos: (item?.fallos || 0) + (ok ? 0 : 1) };
}
export const vencida = (item, t = Date.now()) => !!item && item.vence <= hoy(t);

/* ---------- Racha ---------- */
export function actualizarRacha(st, t = Date.now()) {
  const d = hoy(t);
  if (st.ultimoDia === d) return st;
  const racha = st.ultimoDia === d - 1 ? (st.racha || 0) + 1 : 1;
  return { ...st, racha, ultimoDia: d, mejorRacha: Math.max(st.mejorRacha || 0, racha) };
}
