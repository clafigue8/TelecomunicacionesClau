// Pruebas del reto de banderas: cada bandera se puede conseguir con los comandos que enseña la pista.
import assert from "node:assert/strict";
import * as K from "../js/ctflab.js";

const r = K.crearReto(), FS = K.crearSistema();
const run = (l) => K.ejecutar(r, FS, l);
const tiene = (l, txt) => { const o = run(l); assert.ok(o.includes(txt), `«${l}» debería mostrar ${txt}, mostró:\n${o.slice(0, 300)}`); return o; };

assert.ok(!run("ls").includes(".bienvenida"), "ls sin -a no muestra ocultos");
tiene("ls -la", ".bienvenida");
tiene("cat .bienvenida", K.BANDERAS[0].flag);
tiene('cat "notas del admin.txt"', K.BANDERAS[1].flag);
tiene("cat notas\\ del\\ admin.txt", K.BANDERAS[1].flag);
assert.ok(run("cat notas del admin.txt").includes("No existe"), "sin comillas falla");
tiene('find / -name "*.bak"', "/var/backups/config.bak");
tiene("cat /var/backups/config.bak", K.BANDERAS[2].flag);
assert.ok(Number(run("wc -l /var/log/auth.log").split(" ")[0]) > 300, "registro largo");
tiene("grep NETLAB /var/log/auth.log", K.BANDERAS[3].flag);
tiene("base64 -d mensaje.b64", K.BANDERAS[4].flag);
tiene("cat /opt/secreto.txt", "Permiso denegado");
tiene("sudo -l", "/usr/bin/find");
tiene("sudo cat /opt/secreto.txt", "no tiene permiso");
tiene("sudo find /opt -name secreto.txt -exec cat {} \\;", K.BANDERAS[5].flag);
assert.equal(run("whoami"), "estudiante", "después de sudo vuelve a ser estudiante");
tiene("find / -perm -4000", "/usr/local/bin/visor");
tiene("cd /root", "Permiso denegado");
tiene("visor /root/bandera.txt", K.BANDERAS[6].flag);
tiene("/usr/local/bin/visor /root/bandera.txt", K.BANDERAS[6].flag);
run("sudo find . -exec /bin/sh \\;");
assert.equal(run("whoami"), "root", "shell de root con sudo find");
tiene("cat /root/bandera.txt", K.BANDERAS[6].flag);
run("exit");
assert.equal(run("whoami"), "estudiante", "exit vuelve a estudiante");
run("cd /var/log"); assert.equal(run("pwd"), "/var/log");
run("cd ~"); assert.equal(run("pwd"), "/home/estudiante");
assert.ok(run('cat "sin cerrar').includes("comilla"), "comilla sin cerrar");
assert.ok(run("rm LEEME.txt").includes("no hace falta"), "rm no modifica");

for (const b of K.BANDERAS) assert.ok(K.comprobarBandera(r, b.flag).ok, "bandera " + b.n);
assert.equal(r.hechas.length, K.BANDERAS.length);
assert.ok(K.comprobarBandera(r, K.BANDERAS[0].flag).repetida);
assert.ok(!K.comprobarBandera(r, "NETLAB{falsa}").ok);
assert.ok(new Set(K.BANDERAS.map((b) => b.flag)).size === K.BANDERAS.length, "banderas únicas");
console.log(`ctf OK · ${K.BANDERAS.length} banderas`);
