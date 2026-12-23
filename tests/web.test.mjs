// Pruebas del laboratorio web: cada fallo se puede explotar y cada defensa lo cierra.
import assert from "node:assert/strict";
import * as W from "../js/weblab.js";

const nombres = (r) => r.filas.map((f) => f.usuario);
assert.deepEqual(nombres(W.evaluarLogin("estudiante", "netlab123")), ["estudiante"], "login legítimo");
assert.deepEqual(nombres(W.evaluarLogin("estudiante", "mala")), [], "contraseña mala");
assert.deepEqual(nombres(W.evaluarLogin("admin' -- ", "x")), ["admin"], "inyección con --");
assert.deepEqual(nombres(W.evaluarLogin("admin'#", "x")), ["admin"], "inyección con #");
assert.equal(W.evaluarLogin("' OR '1'='1", "' OR '1'='1").filas.length, 3, "OR siempre verdadero");
assert.equal(W.evaluarLogin("' OR 1=1 -- ", "").filas.length, 3, "OR 1=1");
assert.ok(W.evaluarLogin("admin'", "x").error, "comilla suelta da error de sintaxis");
assert.ok(W.evaluarLogin("x", "y' OR columna_rara='1").error, "columna desconocida da error");
assert.deepEqual(nombres(W.evaluarLogin("admin' -- ", "x", true)), [], "la consulta preparada frena la inyección");
assert.deepEqual(nombres(W.evaluarLogin("estudiante", "netlab123", true)), ["estudiante"], "la preparada deja entrar al legítimo");

const x1 = W.analizarComentario("<img src=x onerror=alert(1)>");
assert.ok(x1.ejecuta && x1.hallazgos[0].codigo === "alert(1)", "onerror se detecta");
assert.ok(W.analizarComentario("<script>alert(2)</script>").ejecuta, "script se detecta");
assert.ok(W.analizarComentario('<a href="javascript:alert(3)">x</a>').ejecuta, "javascript: se detecta");
assert.ok(!W.analizarComentario("hola <b>mundo</b>").ejecuta, "HTML inocente no ejecuta");
const esc = W.analizarComentario("<script>alert(1)</script>", true);
assert.ok(!esc.ejecuta && esc.html === "&lt;script&gt;alert(1)&lt;/script&gt;", "escapado");

assert.equal(W.pedirFactura("/api/facturas?id=1001").estado, 200);
assert.ok(!W.pedirFactura("/api/facturas?id=1001").ajena);
const f = W.pedirFactura("/api/facturas?id=1003");
assert.ok(f.estado === 200 && f.ajena && f.cuerpo.detalle.includes("NETLAB{"), "IDOR expone la factura ajena");
assert.equal(W.pedirFactura("/api/facturas?id=1003", "estudiante", true).estado, 403, "control de acceso");
assert.equal(W.pedirFactura("/api/facturas?id=1001", "estudiante", true).estado, 200, "la propia sigue visible");
assert.equal(W.pedirFactura("/api/facturas?id=9").estado, 404);
assert.equal(W.pedirFactura("/otra").estado, 400);

assert.equal(W.fuerza("123456").nivel, 0, "123456 muy débil");
assert.ok(W.fuerza("Primavera2026").enDiccionario, "Primavera2026 en el diccionario");
assert.equal(W.fuerza("Tr3s!perros-azules-2026").nivel, 4, "frase larga muy fuerte");
assert.equal(W.tiempoLegible(0.5), "al instante");

const h = await W.hashFiltrado();
assert.equal(h, await W.sha256("Primavera2026"));
assert.equal((await W.ataqueDiccionario(h)).encontrada, "Primavera2026", "el diccionario encuentra la contraseña");
assert.equal((await W.ataqueDiccionario(h, W.DICCIONARIO, "sal-aleatoria")).encontrada, null, "con sal la lista ya no coincide");
assert.equal(W.MISIONES.length, 8);
console.log(`web OK · ${W.MISIONES.length} misiones`);
