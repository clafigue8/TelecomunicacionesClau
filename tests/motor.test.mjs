// Diagnóstico adaptativo con estudiantes simulados y repaso espaciado.
import assert from "node:assert/strict";
import * as E from "../js/engine.js";
import { rng } from "../js/dsp.js";
import { MODULOS } from "../js/content/temario.js";
const MOD = MODULOS;
const BANCO = MOD.flatMap((m) => m.quiz.map((q, i) => ({ ...q, mod: m.id, key: `q:${m.id}:${i}` }))).filter((q) => !q.nodiag);

function simular(thetaReal, seed) {
  const r = rng(seed), st = E.nuevoDiagnostico(0);
  while (!E.terminado(st)) {
    const q = E.siguiente(st, BANCO, r); if (!q) break;
    E.responder(st, q, r() < E.pCorrecta(thetaReal, q.d));
  }
  return E.resultado(st, MOD);
}
let aciertos = 0, total = 0, cerca = 0;
for (const [theta, nivel] of [[-2, 1], [-0.5, 2], [0.5, 3], [2, 4]]) {
  for (let s = 1; s <= 60; s++) {
    const r = simular(theta, s * 31 + nivel);
    assert.ok(r.total >= E.MIN_PREG && r.total <= E.MAX_PREG, "número de preguntas");
    total++; if (r.nivel === nivel) aciertos++; if (Math.abs(r.nivel - nivel) <= 1) cerca++;
  }
}
const pct = aciertos / total;
console.log(`diagnóstico: nivel exacto ${Math.round(pct * 100)} %, ±1 nivel ${Math.round((100 * cerca) / total)} %`);
assert.ok(pct > 0.6, "el diagnóstico acierta el nivel en la mayoría de casos");
assert.ok(cerca / total > 0.95, "casi nunca se equivoca en más de un nivel");

// No repite preguntas
const st = E.nuevoDiagnostico(0), r = rng(5);
for (let i = 0; i < E.MAX_PREG; i++) { const q = E.siguiente(st, BANCO, r); E.responder(st, q, true); }
assert.equal(new Set(st.usados).size, st.usados.length, "sin repetidas");

// Repaso espaciado
const t0 = Date.UTC(2026, 0, 10, 12);
let it = E.repasar(null, true, t0); assert.equal(it.caja, 1); assert.equal(it.vence, E.hoy(t0) + 1);
it = E.repasar(it, true, t0); assert.equal(it.caja, 2); assert.equal(it.vence, E.hoy(t0) + 2);
it = E.repasar(it, false, t0); assert.equal(it.caja, 1); assert.ok(!E.vencida(it, t0)); assert.ok(E.vencida(it, t0 + 86400000));
// Racha
let s = E.actualizarRacha({}, t0); assert.equal(s.racha, 1);
s = E.actualizarRacha(s, t0 + 86400000); assert.equal(s.racha, 2);
s = E.actualizarRacha(s, t0 + 3 * 86400000); assert.equal(s.racha, 1); assert.equal(s.mejorRacha, 2);
console.log("motor OK");
