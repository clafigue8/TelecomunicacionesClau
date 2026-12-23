// Integridad del contenido: módulos, preguntas, laboratorios y problemas.
import assert from "node:assert/strict";
import { MODULOS } from "../js/content/temario.js";
import { GLOSARIO, CATEGORIAS } from "../js/content/glosario.js";
import { PROBLEMAS, comprobar } from "../js/content/problemas.js";
import { rng } from "../js/dsp.js";
import { FASES } from "../js/content/extras.js";
import { CCNA_DOMINIOS, CCNA_MODULOS, cupoCCNA } from "../js/content/ccna.js";

// Los laboratorios usan el DOM, así que solo leemos sus identificadores del código fuente.
import { readFileSync } from "node:fs";
const fuente = readFileSync(new URL("../js/labs-a.js", import.meta.url), "utf8") + readFileSync(new URL("../js/labs-b.js", import.meta.url), "utf8") + readFileSync(new URL("../js/labs-c.js", import.meta.url), "utf8");
const LAB_IDS = [...fuente.matchAll(/\{ id: "([a-z]+)", icono/g)].map((m) => m[1]);

const MOD = MODULOS;
assert.equal(MOD.length, 48, "48 módulos");
assert.equal(new Set(MOD.map((m) => m.id)).size, MOD.length, "ids únicos");
MOD.forEach((m, i) => {
  assert.ok(/^m\d\d$/.test(m.id) && m.num === i + 1, "id y número " + m.id);
  if (i) assert.ok(MOD[i - 1].fase <= m.fase, "orden por fase " + m.id);
  for (const k of ["titulo", "resumen", "teoria", "ejemplo", "error", "icono"]) assert.ok(m[k], `${m.id} sin ${k}`);
  assert.ok(m.fase >= 1 && m.fase <= FASES.length);
  assert.ok(m.formulas.length >= 2, m.id + " fórmulas");
  assert.ok(LAB_IDS.includes(m.lab), `${m.id}: laboratorio «${m.lab}» no existe`);
  assert.ok(m.quiz.length >= 5, m.id + " al menos 5 preguntas");
  m.quiz.forEach((q, j) => {
    assert.ok(q.o.length === 4, `${m.id} q${j}: 4 opciones`);
    assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length, `${m.id} q${j}: respuesta válida`);
    assert.equal(new Set(q.o).size, q.o.length, `${m.id} q${j}: opciones repetidas`);
    assert.ok([1, 2, 3, 4].includes(q.d), `${m.id} q${j}: dificultad`);
    assert.ok(q.e, `${m.id} q${j}: explicación`);
  });
  // etiquetas HTML equilibradas en la teoría
  for (const tag of ["p", "ul", "li", "table", "tr", "b"]) {
    const a = (m.teoria.match(new RegExp(`<${tag}[ >]`, "g")) || []).length, c = (m.teoria.match(new RegExp(`</${tag}>`, "g")) || []).length;
    assert.equal(a, c, `${m.id}: <${tag}> desequilibrado`);
  }
});
for (const l of LAB_IDS) assert.ok(MOD.some((m) => m.lab === l) || ["encapsulado", "modtiempo"].includes(l), `laboratorio huérfano ${l}`);
const dif = [1, 2, 3, 4].map((d) => MOD.flatMap((m) => m.quiz).filter((q) => q.d === d).length);
assert.ok(dif.every((n) => n >= 15), "suficientes preguntas por dificultad: " + dif);

// Temario de redes por dominios (temas del examen CCNA 200-301 v2.0)
assert.equal(CCNA_DOMINIOS.reduce((s, d) => s + d.peso, 0), 100, "los pesos suman 100");
for (const [id, d] of Object.entries(CCNA_MODULOS)) { assert.ok(MOD.some((m) => m.id === id), "dominio: módulo " + id); assert.ok(d >= 1 && d <= 5); }
MOD.filter((m) => m.fase === 7).forEach((m) => assert.ok(CCNA_MODULOS[m.id], m.id + " sin dominio"));
assert.deepEqual(cupoCCNA(20).map(([, n]) => n), [5, 5, 4, 4, 2], "reparto de 20 preguntas");
for (const [d, n] of cupoCCNA(20)) assert.ok(MOD.filter((m) => CCNA_MODULOS[m.id] === d).flatMap((m) => m.quiz).length >= n * 3, "suficientes preguntas en el dominio " + d);

// Glosario
assert.equal(new Set(GLOSARIO.map((g) => g[0])).size, GLOSARIO.length, "términos únicos");
GLOSARIO.forEach((g) => assert.ok(CATEGORIAS.includes(g[2]), "categoría " + g[2]));

// Problemas: cada generador produce enunciados válidos y su propia respuesta se acepta.
assert.equal(new Set(PROBLEMAS.map((p) => p.id)).size, PROBLEMAS.length, "ids de problemas únicos");
for (const p of PROBLEMAS) {
  assert.ok(MOD.some((m) => m.id === p.mod), p.id + " módulo");
  for (let s = 1; s <= 60; s++) {
    const x = p.gen(rng(s * 7919 + p.id.length));
    assert.ok(x.q && x.sol, p.id + " texto");
    if (x.tipo === "texto") { assert.ok(comprobar(x, x.ans), p.id + " acepta su respuesta"); continue; }
    assert.ok(Number.isFinite(x.ans), `${p.id} respuesta no finita (semilla ${s})`);
    assert.ok(comprobar(x, String(x.ans)), p.id + " acepta su respuesta exacta");
    assert.ok(comprobar(x, (+x.ans.toPrecision(4)).toString().replace(".", ",")), `${p.id} acepta 4 cifras con coma (${x.ans})`);
    assert.ok(!comprobar(x, String(x.ans * 1.5 + 3)), p.id + " rechaza una respuesta mala");
    assert.ok(!/NaN|undefined|Infinity/.test(x.q + x.sol), `${p.id}: NaN/undefined en el texto`);
  }
}
console.log(`contenido OK · ${MOD.length} módulos, ${MOD.reduce((s, m) => s + m.quiz.length, 0)} preguntas (por dificultad ${dif}), ${GLOSARIO.length} tarjetas, ${PROBLEMAS.length} generadores, ${LAB_IDS.length} laboratorios`);
