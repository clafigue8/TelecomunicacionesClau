// Laboratorio de switching: recorrido completo por las misiones y errores típicos.
import assert from "node:assert/strict";
import * as S from "../js/switchlab.js";

const n = S.crearRed();
const run = (d, ...ls) => ls.map((l) => S.ejecutar(n, d, l)).join("\n");
const hecha = (i) => S.MISIONES[i].ok(n);

assert.equal(S.indicador(n, "SW1"), "Switch>");
assert.match(run("SW1", "conf t"), /privilegiado/);
// 1. VLAN
for (const s of ["SW1", "SW2"]) run(s, "en", "conf t", `hostname ${s}`, "vlan 10", "name VENTAS", "vlan 20", "name TALLER", "end");
assert.ok(hecha(0), "VLAN creadas");
assert.match(run("SW1", "show vlan brief"), /10\s+VENTAS\s+active/);
// 2. acceso
for (const s of ["SW1", "SW2"]) run(s, "conf t", "int fa0/1", "switchport mode access", "switchport access vlan 10", "int fa0/2", "sw mo acc", "sw acc vlan 20", "end");
assert.ok(hecha(1), "puertos de acceso");
// sin troncal (dynamic auto en los dos lados): queda en acceso VLAN 1 y PC1 no llega a PC3
assert.match(run("PC1", "ping 192.168.10.13"), /perdidos = 4/);
// 3. troncales
for (const s of ["SW1", "SW2"]) run(s, "conf t", "interface range gi0/1 - 2", "switchport mode trunk", "switchport trunk allowed vlan 1,10,20", "end");
assert.match(run("PC1", "ping 192.168.10.13"), /recibidos = 4/);
assert.ok(hecha(2), "troncales");
assert.match(run("SW1", "show interfaces trunk"), /Gi0\/1\s+on\s+802\.1q\s+trunking\s+1/);
// raíz por defecto: SW2 (MAC más baja); un uplink bloqueado en SW1
assert.match(run("SW2", "show spanning-tree vlan 10"), /This bridge is the root/);
assert.match(run("SW1", "show spanning-tree vlan 10"), /Gi0\/2\s+Altn BLK/);
// nativa distinta
run("SW1", "conf t", "int gi0/1", "switchport trunk native vlan 99", "end");
assert.match(run("SW1", "show interfaces trunk"), /NATIVE_VLAN_MISMATCH/);
run("SW1", "conf t", "int gi0/1", "no switchport trunk native vlan", "end");
// 4. STP
assert.match(run("SW1", "conf t", "spanning-tree vlan 10 priority 1000"), /increments of 4096/);
run("SW1", "spanning-tree mode rapid-pvst", "spanning-tree vlan 10,20 root primary", "end");
run("SW2", "conf t", "spanning-tree mode rapid-pvst", "end");
assert.ok(hecha(3), "SW1 raíz con Rapid PVST+");
assert.match(run("SW1", "show spanning-tree vlan 10"), /This bridge is the root[\s\S]*protocol rstp|rstp[\s\S]*This bridge is the root/);
assert.match(run("SW2", "show spanning-tree vlan 20"), /Altn BLK/);
// 5. EtherChannel
run("SW1", "conf t", "interface range gi0/1 - 2", "channel-group 1 mode active", "interface port-channel 1", "switchport mode trunk", "switchport trunk allowed vlan 1,10,20", "end");
assert.match(run("SW1", "show etherchannel summary"), /Po1\(SD\)/, "falta el otro lado");
run("SW2", "conf t", "int range gi0/1-2", "channel-group 1 mode passive", "int po1", "sw mode trunk", "sw trunk allowed vlan 1,10,20", "end");
assert.match(run("SW1", "show etherchannel summary"), /Po1\(SU\)\s+LACP\s+Gi0\/1\(P\)\s+Gi0\/2\(P\)/);
assert.ok(hecha(4), "EtherChannel");
assert.doesNotMatch(run("SW2", "show spanning-tree vlan 10"), /BLK/, "con Po1 ya no hay puerto bloqueado");
// 6. PortFast y BPDU Guard
for (const s of ["SW1", "SW2"]) run(s, "conf t", "int range fa0/1 - 2", "spanning-tree portfast", "spanning-tree bpduguard enable", "end");
assert.ok(hecha(5));
// 7. router en un palo
assert.match(run("R1", "en", "conf t", "int g0/0.10", "ip address 192.168.10.1 255.255.255.0"), /802\.1Q/);
run("R1", "encapsulation dot1Q 10", "ip address 192.168.10.1 255.255.255.0", "int g0/0.20", "encapsulation dot1Q 20", "ip address 192.168.20.1 255.255.255.0", "int g0/0", "no shutdown", "end");
assert.ok(!hecha(6), "falta la troncal hacia R1");
run("SW1", "conf t", "int fa0/24", "switchport mode trunk", "end");
assert.match(run("PC1", "ping 192.168.20.14"), /recibidos = 4/);
assert.ok(hecha(6), "router en un palo");
assert.match(run("R1", "show ip route"), /C\s+192\.168\.10\.0\/24 is directly connected, GigabitEthernet0\/0\.10/);
// 8. PAT
assert.match(run("PC1", "ping 8.8.8.8"), /perdidos = 4/);
run("R1", "conf t", "int g0/1", "ip address 203.0.113.2 255.255.255.252", "no shut", "ip nat outside", "int g0/0.10", "ip nat inside", "int g0/0.20", "ip nat inside", "exit", "ip route 0.0.0.0 0.0.0.0 203.0.113.1", "end");
assert.match(run("PC1", "ping 8.8.8.8"), /dirección privada/, "sin NAT el ISP no tiene ruta de vuelta");
run("R1", "conf t", "access-list 1 permit 192.168.0.0 0.0.255.255", "ip nat inside source list 1 interface g0/1 overload", "end");
assert.match(run("PC1", "ping 8.8.8.8"), /recibidos = 4/);
assert.ok(hecha(7), "PAT");
assert.match(run("R1", "show ip nat translations"), /icmp 203\.0\.113\.2:\d+\s+192\.168\.10\.11/);
// 9. ACL
run("R1", "conf t", "access-list 10 deny 192.168.20.0 0.0.0.255", "access-list 10 permit any", "int g0/0.10", "ip access-group 10 out", "end");
assert.match(run("PC2", "ping 192.168.10.11"), /inaccesible/);
assert.ok(hecha(8), "ACL");
assert.match(run("R1", "show access-lists"), /deny 192\.168\.20\.0 0\.0\.0\.255 \(\d+ match/);
// 10. seguridad de puertos
assert.match(run("SW1", "conf t", "int fa0/3", "switchport port-security"), /dynamic port/);
run("SW1", "int fa0/1", "switchport port-security", "switchport port-security maximum 1", "switchport port-security mac-address sticky", "switchport port-security violation shutdown", "end");
assert.match(S.intruso(n, true), /err-disable/);
assert.match(run("SW1", "show port-security interface fa0/1"), /Secure-shutdown[\s\S]*Violation Count\s+:\s+1/);
assert.match(run("SW1", "show interfaces status"), /Fa0\/1\s+err-disabled/);
S.intruso(n, false);
assert.ok(!hecha(9), "el puerto sigue apagado");
run("SW1", "conf t", "int fa0/1", "shutdown", "no shutdown", "end");
assert.ok(hecha(9), "puerto recuperado");
assert.match(run("SW1", "show running-config"), /port-security mac-address sticky 0060\.47aa\.0001/);
// 11. SVI
run("SW2", "conf t", "interface vlan 10", "ip address 192.168.10.2 255.255.255.0", "no shutdown", "exit", "ip default-gateway 192.168.10.1", "end");
assert.ok(hecha(10), "SVI");
assert.match(run("SW2", "ping 8.8.8.8"), /!!!!!/, "la SVI sale por la puerta de enlace");
assert.match(run("SW2", "ping 192.168.20.12"), /ACL/, "la ACL también frena la vuelta hacia la VLAN 10");
// 12. guardar y reload
assert.ok(!hecha(11));
for (const d of ["SW1", "SW2", "R1"]) run(d, "copy running-config startup-config");
assert.ok(hecha(11), "guardado");
run("SW2", "conf t", "vlan 30", "int fa0/5", "sw acc vlan 30", "end");
assert.ok(!S.guardado(n, "SW2"));
run("SW2", "en", "reload");
assert.equal(n.SW2.puertos["FastEthernet0/5"].vlan, 1, "reload descarta lo no guardado");
assert.ok(n.SW2.vlans[30], "la VLAN sigue en vlan.dat");
// todas las misiones siguen cumplidas tras el reload de SW2
assert.ok(S.MISIONES.every((m) => m.ok(n)), "todas las misiones: " + S.MISIONES.map((m, i) => m.ok(n) ? "" : i).join(" "));
// comandos varios
assert.match(run("SW1", "en", "show cdp neighbors"), /SW2[\s\S]*Router/);
assert.match(run("SW1", "show mac address-table"), /0060\.47aa\.0003/);
assert.match(run("SW1", "show interfaces gi0/1 switchport"), /Operational Mode: (trunk|down)/);
assert.match(run("SW1", "sh"), /Incomplete/);
assert.match(run("SW1", "foo"), /Invalid/);
assert.match(run("PC1", "ipconfig"), /192\.168\.10\.11/);
console.log("switch OK:", S.MISIONES.length, "misiones");
