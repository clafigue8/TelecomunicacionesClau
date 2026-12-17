// Test diagnóstico adaptativo: la dificultad (fase 1-6) sube al acertar y baja al fallar.
// La estimación θ es continua (0,5–6,5); el paso se reduce a medida que avanza el test.

export const MIN_Q = 10, MAX_Q = 14;
export const NIVELES = [
  [0, "Principiante", "Empieza por los fundamentos: señales, decibelios y ruido."],
  [1.5, "Básico", "Dominas lo esencial; refuerza la transmisión y la modulación."],
  [2.5, "Intermedio", "Bien en señales y transmisión; te toca medios, antenas y propagación."],
  [3.5, "Intermedio alto", "Buen nivel técnico; centra tu estudio en redes de datos y sistemas."],
  [4.5, "Avanzado", "Conoces redes y sistemas; profundiza en móviles, satélite y temas avanzados."],
  [5.5, "Experto", "Nivel profesional: repasa los temas avanzados y practica con problemas y casos."],
];

export const start = (self = 2.5) => ({ theta: self, step: 1.2, n: 0, hist: [] });
export const faseFor = (theta) => Math.max(1, Math.min(6, Math.round(theta)));

/** Actualiza la estimación tras una respuesta. dontKnow cuenta como fallo. */
export function answer(st, fase, correct) {
  const d = correct ? st.step * (fase >= st.theta - 0.5 ? 1 : 0.5) : -st.step * (fase <= st.theta + 0.5 ? 1 : 0.5);
  const theta = Math.max(0.5, Math.min(6.5, st.theta + d));
  return { theta, step: Math.max(0.35, st.step * 0.8), n: st.n + 1, hist: [...st.hist, { fase, correct }] };
}

/** ¿Termina el test? Tras el mínimo, si las últimas 4 respuestas oscilan alrededor de la misma fase. */
export function finished(st) {
  if (st.n >= MAX_Q) return true;
  if (st.n < MIN_Q) return false;
  const last = st.hist.slice(-4).map((h) => h.fase);
  return Math.max(...last) - Math.min(...last) <= 1;
}

export function result(st) {
  const nivel = [...NIVELES].reverse().find(([t]) => st.theta >= t) || NIVELES[0];
  const porFase = {};
  for (const h of st.hist) { porFase[h.fase] = porFase[h.fase] || [0, 0]; porFase[h.fase][1]++; if (h.correct) porFase[h.fase][0]++; }
  const empezar = Math.max(1, Math.min(6, Math.floor(st.theta + 0.25)));
  return { theta: st.theta, nombre: nivel[1], consejo: nivel[2], empezar, porFase, aciertos: st.hist.filter((h) => h.correct).length, n: st.n };
}
