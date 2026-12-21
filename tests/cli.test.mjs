// Simulador de routers: un recorrido completo por las misiones y algunos errores típicos.
import assert from "node:assert/strict";
import * as C from "../js/cli.js";

const n = C.crearRed();
const run = (d, ...ls) => ls.map((l) => C.ejecutar(n, d, l)).join("\n");
const hecha = (i) => C.MISIONES[i].ok(n);

assert.match(run("R1", "conf t"), /privilegiado/, "configure exige enable");
run("R1", "en", "conf t");
assert.equal(C.indicador(n, "R1"), "Router(config)#");
assert.ok(hecha(0));
run("R1", "hostname R1"); run("R2", "enable", "configure terminal", "hostname R2");
assert.ok(hecha(1));
// interfaz sin no shutdown: administratively down
run("R1", "int g0/0", "ip add 192.168.1.1 255.255.255.0");
assert.match(run("R1", "do sh ip int br"), /GigabitEthernet0\/0\s+192\.168\.1\.1\s+YES manual administratively down/);
assert.ok(!hecha(2));
run("R1", "no shut", "exit");
assert.ok(hecha(2));
assert.match(run("R1", "int g0/1", "ip address 192.168.1.5 255.255.255.0"), /overlaps/, "solapamiento detectado");
assert.match(run("R1", "ip address 192.168.3.0 255.255.255.0"), /red o de broadcast/);
run("R1", "exit", "interface serial0/0/0", "ip address 10.0.12.1 255.255.255.252", "no shutdown", "end");
assert.match(run("R1", "show ip interface brief"), /Serial0\/0\/0\s+10\.0\.12\.1\s+YES manual up\s+down/, "serie a la espera del otro extremo");
run("R2", "int s0/0/0", "ip address 10.0.12.2 255.255.255.252", "no shutdown", "int g0/0", "ip address 192.168.2.1 255.255.255.0", "no shutdown", "end");
assert.ok(hecha(3) && hecha(4));
// sin rutas: no hay ping entre LAN
assert.equal(C.ping(n, "PC1", n.PC2.ip).ok, false);
assert.equal(C.ping(n, "R1", C.aInt("10.0.12.2")).ok, true, "ping entre routers vecinos");
// solo un sentido: falla la vuelta
run("R1", "conf t", "ip route 192.168.2.0 255.255.255.0 10.0.12.2", "end");
const p1 = C.ping(n, "PC1", n.PC2.ip);
assert.equal(p1.ok, false); assert.equal(p1.motivo, "vuelta", "falta la ruta de regreso");
run("R2", "conf t", "ip route 192.168.1.0 255.255.255.0 10.0.12.1", "end");
assert.ok(hecha(5));
assert.match(run("R1", "show ip route"), /S\s+192\.168\.2\.0\/24 \[1\/0\] via 10\.0\.12\.2/);
assert.match(run("PC1", "ping 192.168.2.10"), /recibidos = 4/);
assert.ok(hecha(6));
assert.ok(!hecha(7));
run("R1", "copy running-config startup-config"); run("R2", "write");
assert.ok(hecha(7));
// reload conserva lo guardado y pierde lo no guardado
run("R1", "conf t", "hostname Temporal", "end", "reload");
assert.equal(n.R1.hostname, "R1"); assert.equal(n.R1.modo, "user");
assert.ok(C.ping(n, "PC1", n.PC2.ip).ok, "tras reload sigue funcionando");
// OSPF
run("R1", "en", "conf t", "no ip route 192.168.2.0 255.255.255.0 10.0.12.2", "router ospf 1", "network 192.168.1.0 0.0.0.255 area 0", "network 10.0.12.0 0.0.0.3 area 0", "end");
run("R2", "conf t", "no ip route 192.168.1.0 255.255.255.0 10.0.12.1", "router ospf 1", "network 192.168.2.0 0.0.0.255 area 0");
assert.match(run("R2", "network 10.0.12.0 0.0.0.3 area 0"), /LOADING to FULL/);
assert.match(run("R1", "show ip route"), /O\s+192\.168\.2\.0\/24 \[110\/65\] via 10\.0\.12\.2/);
assert.match(run("R1", "show ip ospf neighbor"), /10\.0\.12\.2\s+0\s+FULL/);
assert.ok(hecha(8));
// áreas distintas: sin adyacencia
run("R2", "no network 10.0.12.0 0.0.0.3 area 0", "network 10.0.12.0 0.0.0.3 area 1");
assert.equal(C.vecinoOspf(n, "R1"), null, "áreas distintas no forman vecindad");
// abreviaturas y errores
assert.equal(C.nombreIface("Gi 0/0"), "GigabitEthernet0/0");
assert.equal(C.nombreIface("se0/0/0"), "Serial0/0/0");
assert.match(C.ejecutar(n, "R1", "co"), /Ambiguous/);
assert.match(C.ejecutar(n, "R1", "foo"), /Invalid input/);
console.log("cli OK · " + C.MISIONES.length + " misiones simuladas");
