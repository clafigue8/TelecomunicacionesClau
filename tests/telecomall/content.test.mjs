// Comprueba que el contenido es coherente y que todos los generadores de problemas funcionan.
import { FASES, TEMAS, GLOSARIO, tareasDe } from "../../telecomall/js/data/index.js";
import { LABS } from "../../telecomall/js/labs.js";
import { GEN, check } from "../../telecomall/js/problems.js";

let fails = 0;
const bad = (msg) => { fails++; console.error("✗ " + msg); };
const ids = new Set();
for (const t of TEMAS) {
  if (ids.has(t.id)) bad(`id repetido: ${t.id}`);
  ids.add(t.id);
  for (const k of ["titulo", "icono", "resumen", "ejemplo", "error"]) if (!t[k]) bad(`${t.id}: falta ${k}`);
  if (!t.teoria || t.teoria.length < 3) bad(`${t.id}: poca teoría`);
  if (!t.quiz || t.quiz.length < 5) bad(`${t.id}: menos de 5 preguntas`);
  t.quiz.forEach((q, i) => {
    if (!(q.a >= 0 && q.a < q.o.length)) bad(`${t.id}#${i}: respuesta fuera de rango`);
    if (new Set(q.o).size !== q.o.length) bad(`${t.id}#${i}: opciones repetidas`);
    if (!q.why) bad(`${t.id}#${i}: falta explicación`);
  });
  for (const p of t.problemas || []) if (!GEN[p]) bad(`${t.id}: generador inexistente ${p}`);
  if (t.lab && !LABS.find((l) => l.id === t.lab)) bad(`${t.id}: laboratorio inexistente ${t.lab}`);
  if (!tareasDe(t).length) bad(`${t.id}: sin tareas`);
}
for (const l of LABS) if (!ids.has(l.tema)) bad(`laboratorio ${l.id}: tema inexistente ${l.tema}`);
const terms = new Set();
for (const [t, d, f] of GLOSARIO) {
  if (terms.has(t)) bad(`término repetido: ${t}`);
  terms.add(t);
  if (!d || !(f >= 1 && f <= 6)) bad(`término mal formado: ${t}`);
}
let runs = 0;
for (const [id, g] of Object.entries(GEN)) {
  for (let i = 0; i < 300; i++) {
    const p = g();
    runs++;
    if (!p.q || !p.sol) { bad(`${id}: sin enunciado o solución`); break; }
    if (p.text ? typeof p.a !== "string" : !isFinite(p.a)) { bad(`${id}: respuesta no válida ${p.a}`); break; }
    const typed = p.text ? p.a : String(Number(p.a.toPrecision(6))).replace(".", ",");
    if (!check(p, typed)) { bad(`${id}: la respuesta correcta (${typed}) no se acepta`); break; }
    if (!p.text && check(p, String(p.a * 1.5 + 7))) { bad(`${id}: acepta una respuesta errónea`); break; }
  }
}
const used = new Set(TEMAS.flatMap((t) => t.problemas || []));
for (const id of Object.keys(GEN)) if (!used.has(id)) bad(`generador sin usar: ${id}`);

const nq = TEMAS.reduce((a, t) => a + t.quiz.length, 0);
console.log(fails ? `${fails} problemas en el contenido` : `✓ Contenido correcto: ${FASES.length} fases, ${TEMAS.length} temas, ${nq} preguntas, ${GLOSARIO.length} términos, ${LABS.length} laboratorios, ${Object.keys(GEN).length} generadores (${runs} problemas probados)`);
process.exit(fails ? 1 : 0);
