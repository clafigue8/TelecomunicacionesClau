// Pruebas de racha, repaso espaciado, tarjetas Leitner y diagnóstico adaptativo.
import * as S from "../../telecomall/js/store.js";
import * as D from "../../telecomall/js/diag.js";

let fails = 0, n = 0;
const eq = (name, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.error(`✗ ${name}: ${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`); } };

// Racha
let s = S.blank();
S.addXp(s, 10, "2026-01-01"); S.addXp(s, 5, "2026-01-01");
eq("xp", s.xp, 15); eq("racha día 1", s.streak.n, 1);
S.touch(s, "2026-01-02"); eq("racha día 2", s.streak.n, 2);
eq("racha visible al día siguiente", S.liveStreak(s, "2026-01-03"), 2);
eq("racha perdida", S.liveStreak(s, "2026-01-05"), 0);
S.touch(s, "2026-01-05"); eq("racha reinicia", s.streak.n, 1);

// Repaso espaciado
s = S.blank();
S.addMistake(s, "ip", 2, "2026-01-01");
eq("vence mañana", s.review[0].due, "2026-01-02");
eq("no vence hoy", S.dueReviews(s, "2026-01-01").length, 0);
S.reviewResult(s, "ip#2", true, "2026-01-02"); eq("paso 2: +3 días", s.review[0].due, "2026-01-05");
S.reviewResult(s, "ip#2", false, "2026-01-05"); eq("fallo: vuelve a 1 día", [s.review[0].step, s.review[0].due], [0, "2026-01-06"]);
for (let i = 0; i < 5; i++) S.reviewResult(s, "ip#2", true, "2026-02-01");
eq("sale tras 5 aciertos", s.review.length, 0);
S.addMistake(s, "ip", 2, "2026-01-01"); S.addMistake(s, "ip", 2, "2026-01-03");
eq("sin duplicados", s.review.length, 1);

// Leitner
s = S.blank();
eq("nueva = pendiente", S.cardDue(s, "dBm", "2026-01-01"), true);
S.cardResult(s, "dBm", true, "2026-01-01"); eq("caja 2", s.cards.dBm, { box: 2, due: "2026-01-03" });
S.cardResult(s, "dBm", true, "2026-01-03"); eq("caja 3", s.cards.dBm.box, 3);
S.cardResult(s, "dBm", false, "2026-01-07"); eq("fallo → caja 1", s.cards.dBm, { box: 1, due: "2026-01-08" });

// Diagnóstico: un estudiante simulado que domina hasta la fase k debe acabar cerca de k.
for (const k of [1, 3, 5, 6]) {
  let tot = 0;
  for (let rep = 0; rep < 200; rep++) {
    let d = D.start(3);
    while (!D.finished(d)) {
      const f = D.faseFor(d.theta);
      const p = f <= k ? 0.9 : 0.25; // acierta casi todo lo que domina; adivina lo demás
      d = D.answer(d, f, Math.random() < p);
    }
    tot += D.result(d).empezar;
  }
  const avg = tot / 200;
  n++;
  if (Math.abs(avg - k) > 1.1) { fails++; console.error(`✗ diagnóstico nivel ${k}: media ${avg.toFixed(2)}`); }
}
eq("mínimo de preguntas", D.finished({ ...D.start(), n: D.MIN_Q - 1, hist: [] }), false);
eq("máximo de preguntas", D.finished({ ...D.start(), n: D.MAX_Q, hist: [] }), true);

console.log(fails ? `${fails} de ${n} pruebas fallan` : `✓ ${n} pruebas de progreso y diagnóstico correctas`);
process.exit(fails ? 1 : 0);
