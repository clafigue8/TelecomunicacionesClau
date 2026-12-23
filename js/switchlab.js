// Laboratorio de switching con sintaxis estilo Cisco IOS (lógica pura, sin DOM).
// Topología fija:
//
//              Internet (ISP 203.0.113.1 · servidor 8.8.8.8)
//                 │ G0/1
//               [R1]  router en un palo: subinterfaces G0/0.10 y G0/0.20, ACL y NAT
//                 │ G0/0
//                 │ Fa0/24
//   PC1 ─ Fa0/1 [SW1] Gi0/1 ════ Gi0/1 [SW2] Fa0/1 ─ PC3
//   PC2 ─ Fa0/2 [SW1] Gi0/2 ════ Gi0/2 [SW2] Fa0/2 ─ PC4
//
// Modela VLAN, DTP, troncales 802.1Q, EtherChannel (LACP, PAgP y on), Spanning Tree (PVST+ y Rapid PVST+),
// PortFast, BPDU Guard, seguridad de puertos, SVI de gestión, enrutamiento entre VLAN, ACL estándar y
// extendidas (numeradas y con nombre), NAT estático y PAT, y el ping de ida y vuelta entre todos los equipos.
import { aInt, aIp } from "./cli.js";

/* ---------- Utilidades IPv4 ---------- */
const TODO = 4294967295;
const esMascara = (m) => { if (m == null) return false; const inv = TODO - m; return ((inv + 1) & inv) === 0 || inv === TODO; };
const prefijo = (m) => { let n = 0; for (let b = 31; b >= 0; b--) if (Math.floor(m / 2 ** b) % 2) n++; else break; return n; };
const red = (ip, m) => Number(BigInt(ip) & BigInt(m));
const mismaRed = (a, b, m) => red(a, m) === red(b, m);
const casa = (ip, base, wild) => (Number(BigInt(ip) & ~BigInt(wild) & 0xffffffffn)) === (Number(BigInt(base) & ~BigInt(wild) & 0xffffffffn));

/* ---------- Topología ---------- */
export const PUERTOS = [...Array.from({ length: 24 }, (_, i) => "FastEthernet0/" + (i + 1)), "GigabitEthernet0/1", "GigabitEthernet0/2"];
const UPLINKS = ["GigabitEthernet0/1", "GigabitEthernet0/2"];
export const PCS = {
  PC1: { sw: "SW1", puerto: "FastEthernet0/1", ip: aInt("192.168.10.11"), mask: aInt("255.255.255.0"), gw: aInt("192.168.10.1"), mac: "0060.47aa.0001" },
  PC2: { sw: "SW1", puerto: "FastEthernet0/2", ip: aInt("192.168.20.12"), mask: aInt("255.255.255.0"), gw: aInt("192.168.20.1"), mac: "0060.47aa.0002" },
  PC3: { sw: "SW2", puerto: "FastEthernet0/1", ip: aInt("192.168.10.13"), mask: aInt("255.255.255.0"), gw: aInt("192.168.10.1"), mac: "0060.47aa.0003" },
  PC4: { sw: "SW2", puerto: "FastEthernet0/2", ip: aInt("192.168.20.14"), mask: aInt("255.255.255.0"), gw: aInt("192.168.20.1"), mac: "0060.47aa.0004" },
};
export const MAC_INTRUSO = "00e0.f7de.ad01";
const MAC_R1 = "0030.a3c1.7701";
const ISP = aInt("203.0.113.1"), WAN = aInt("203.0.113.0"), WAN_M = aInt("255.255.255.252"), SERVIDOR = aInt("8.8.8.8");
const VLANS_FIJAS = { 1002: "fddi-default", 1003: "token-ring-default", 1004: "fddinet-default", 1005: "trnet-default" };

const nuevoPuerto = () => ({ modo: "dynamic auto", vlan: 1, permitidas: null, nativa: 1, noneg: false, up: true, desc: "", grupo: null, gmodo: null, portfast: false, bpduguard: false, ps: null, err: false });
const nuevoSwitch = (nombre, mac) => ({
  tipo: "switch", nombre, mac, hostname: "Switch", modo: "user", ctx: null,
  vlans: { 1: "default" }, puertos: Object.fromEntries(PUERTOS.map((p) => [p, nuevoPuerto()])), po: {},
  svi: { 1: { ip: null, mask: null, up: false } }, gw: null, stp: { modo: "pvst", prio: {} }, secret: null, startup: null,
});
const nuevaIf = () => ({ ip: null, mask: null, up: false, desc: "", nat: null, aclIn: null, aclOut: null });
const nuevoRouter = () => ({
  tipo: "router", nombre: "R1", hostname: "Router", modo: "user", ctx: null,
  ifs: { "GigabitEthernet0/0": nuevaIf(), "GigabitEthernet0/1": nuevaIf() }, subs: {},
  rutas: [], acls: {}, nat: [], tnat: [], secret: null, startup: null,
});
export function crearRed() {
  return { SW1: nuevoSwitch("SW1", "0050.0f11.aa01"), SW2: nuevoSwitch("SW2", "000a.4122.bb02"), R1: nuevoRouter(), intruso: false, hechos: {} };
}
export const EQUIPOS = ["SW1", "SW2", "R1", "PC1", "PC2", "PC3", "PC4"];
const otroSw = (s) => (s === "SW1" ? "SW2" : "SW1");

/* ---------- Nombres de interfaz ---------- */
// Divide «fa0/1», «GigabitEthernet0/2», «po1» o «vlan 10» en prefijo y número, y comprueba que el prefijo abrevia el nombre largo.
const pref = (txt, largo, min) => txt.length >= min && largo.startsWith(txt);
export function nombreSw(s) {
  const t = String(s).toLowerCase().replace(/\s+/g, "");
  let m = t.match(/^([a-z-]+)0\/(\d+)$/);
  if (m) {
    if (pref(m[1], "fastethernet", 1) && +m[2] >= 1 && +m[2] <= 24) return "FastEthernet0/" + +m[2];
    if (pref(m[1], "gigabitethernet", 1) && ["1", "2"].includes(m[2])) return "GigabitEthernet0/" + m[2];
    return null;
  }
  m = t.match(/^([a-z-]+)(\d+)$/);
  if (!m) return null;
  if (pref(m[1], "port-channel", 2) && +m[2] >= 1 && +m[2] <= 6) return "Port-channel" + +m[2];
  if (pref(m[1], "vlan", 2) && +m[2] >= 1 && +m[2] <= 4094) return "Vlan" + +m[2];
  return null;
}
function rangoSw(txt) {
  const out = [];
  for (const parte of txt.split(",")) {
    const m = parte.replace(/\s+/g, "").match(/^(.*?)(\d+)\/(\d+)(?:-(\d+))?$/);
    if (!m) return null;
    const a = +m[3], b = m[4] ? +m[4] : a;
    if (b < a) return null;
    for (let i = a; i <= b; i++) { const n = nombreSw(m[1] + m[2] + "/" + i); if (!n || !PUERTOS.includes(n)) return null; out.push(n); }
  }
  return out.length ? out : null;
}
export function nombreR(s) {
  const t = String(s).toLowerCase().replace(/\s+/g, "");
  const m = t.match(/^([a-z]+)0\/([01])(?:\.(\d+))?$/);
  if (!m || !pref(m[1], "gigabitethernet", 1)) return null;
  if (m[3] != null && (+m[3] < 1 || +m[3] > 4094)) return null;
  return "GigabitEthernet0/" + m[2] + (m[3] != null ? "." + +m[3] : "");
}
export const corto = (f) => f.replace("FastEthernet", "Fa").replace("GigabitEthernet", "Gi").replace("Port-channel", "Po");

/* ---------- Capa 2: estado de los puertos ---------- */
const vlanActiva = (s, v) => s.vlans[v] != null;
const permite = (cfg, v) => cfg.permitidas == null || cfg.permitidas.includes(v);
const dinamico = (m) => m === "dynamic auto" || m === "dynamic desirable";
const conectado = (n, sw, p) => {
  if (p.startsWith("Gi")) return true;
  if (sw === "SW1" && p === "FastEthernet0/24") return n.R1.ifs["GigabitEthernet0/0"].up;
  return p === "FastEthernet0/1" || p === "FastEthernet0/2";
};
const fisico = (n, sw, p) => { const c = n[sw].puertos[p]; return c.up && !c.err && conectado(n, sw, p) && (!p.startsWith("Gi") || (n[otroSw(sw)].puertos[p].up && !n[otroSw(sw)].puertos[p].err)); };
export function estadoPuerto(n, sw, p) {
  const c = n[sw].puertos[p];
  if (c.err) return "err-disabled";
  if (!c.up) return "disabled";
  return fisico(n, sw, p) ? "connected" : "notconnect";
}
// DTP: ¿el enlace entre dos puertos de switch queda como troncal?
function negociaTrunk(a, b) {
  if (a.modo === "trunk" && b.modo === "trunk") return true;
  if (a.modo === "trunk" && !a.noneg && dinamico(b.modo)) return true;
  if (b.modo === "trunk" && !b.noneg && dinamico(a.modo)) return true;
  if (a.modo === "dynamic desirable" && dinamico(b.modo)) return true;
  if (b.modo === "dynamic desirable" && dinamico(a.modo)) return true;
  return false;
}
const compatibles = (x, y) => (x === "on" && y === "on") || (x === "active" && ["active", "passive"].includes(y)) || (y === "active" && x === "passive") ||
  (x === "desirable" && ["desirable", "auto"].includes(y)) || (y === "desirable" && x === "auto");
export function etherchannel(n) {
  const s1 = n.SW1, s2 = n.SW2;
  const ok = UPLINKS.filter((g) => {
    const a = s1.puertos[g], b = s2.puertos[g];
    return fisico(n, "SW1", g) && a.grupo != null && b.grupo != null && compatibles(a.gmodo, b.gmodo);
  });
  const g1 = new Set(ok.map((g) => s1.puertos[g].grupo)), g2 = new Set(ok.map((g) => s2.puertos[g].grupo));
  if (!ok.length || g1.size > 1 || g2.size > 1) return { ok: false, miembros: [] };
  return { ok: true, miembros: ok, n1: [...g1][0], n2: [...g2][0] };
}
// Enlaces lógicos entre SW1 y SW2: el Port-channel (si se formó) y los uplinks que quedan sueltos.
export function enlaces(n) {
  const ec = etherchannel(n), out = [];
  if (ec.ok) out.push({ n1: "Port-channel" + ec.n1, n2: "Port-channel" + ec.n2, c1: n.SW1.po[ec.n1], c2: n.SW2.po[ec.n2], miembros: ec.miembros, po: true });
  for (const g of UPLINKS) if (!ec.miembros.includes(g) && fisico(n, "SW1", g)) out.push({ n1: g, n2: g, c1: n.SW1.puertos[g], c2: n.SW2.puertos[g], miembros: [g], po: false });
  return out;
}
function modoEnlace(l) {
  if (negociaTrunk(l.c1, l.c2)) return "trunk";
  return "access";
}
// VLAN que cruza un enlace lógico entre switches.
function llevaEnlace(n, l, v) {
  const s1 = n.SW1, s2 = n.SW2;
  if (!vlanActiva(s1, v) || !vlanActiva(s2, v)) return false;
  if (modoEnlace(l) === "trunk") {
    if (l.c1.nativa !== l.c2.nativa && (v === l.c1.nativa || v === l.c2.nativa)) return false; // nativa distinta: se pierde
    return permite(l.c1, v) && permite(l.c2, v);
  }
  const va = l.c1.modo === "trunk" ? l.c1.nativa : l.c1.vlan, vb = l.c2.modo === "trunk" ? l.c2.nativa : l.c2.vlan;
  return va === v && vb === v;
}
const lleva = (n, v) => enlaces(n).some((l) => llevaEnlace(n, l, v));
// Puerto de un switch hacia un equipo final: troncal solo si se fijó a mano (el PC y el router no hablan DTP).
const operAcceso = (c) => (c.modo === "trunk" ? "trunk" : "access");
export function vlanPC(n, pc) {
  const d = PCS[pc];
  if (pc === "PC1" && n.intruso) return null;
  if (!fisico(n, d.sw, d.puerto)) return null;
  const c = n[d.sw].puertos[d.puerto], v = operAcceso(c) === "trunk" ? c.nativa : c.vlan;
  return vlanActiva(n[d.sw], v) ? v : null;
}
// Qué VLAN llegan a R1 por SW1 Fa0/24, y a qué interfaz de R1 (física o subinterfaz).
export function mapaR1(n) {
  const out = {}, p = n.SW1.puertos["FastEthernet0/24"], r = n.R1, g0 = r.ifs["GigabitEthernet0/0"];
  if (!fisico(n, "SW1", "FastEthernet0/24")) return out;
  const subDe = (v, nativa) => Object.entries(r.subs).find(([, s]) => s.vlan === v && !!s.nativa === nativa && s.up);
  const sinEtiqueta = (v) => { const s = subDe(v, true); if (s && s[1].ip != null) out[v] = "GigabitEthernet0/0." + s[0]; else if (g0.ip != null) out[v] = "GigabitEthernet0/0"; };
  if (operAcceso(p) === "trunk") {
    for (const v of Object.keys(n.SW1.vlans).map(Number)) {
      if (!permite(p, v) || VLANS_FIJAS[v]) continue;
      if (v === p.nativa) { sinEtiqueta(v); continue; }
      const s = subDe(v, false); if (s && s[1].ip != null) out[v] = "GigabitEthernet0/0." + s[0];
    }
  } else if (vlanActiva(n.SW1, p.vlan)) sinEtiqueta(p.vlan);
  return out;
}

/* ---------- Capa 3 ---------- */
const ifR = (r, f) => (f.includes(".") ? r.subs[f.split(".")[1]] : r.ifs[f]);
function operativaR(n, f) {
  const r = n.R1;
  if (f.includes(".")) { const s = ifR(r, f); return !!s && s.up && s.vlan != null && r.ifs["GigabitEthernet0/0"].up && fisico(n, "SW1", "FastEthernet0/24"); }
  if (!r.ifs[f].up) return false;
  return f === "GigabitEthernet0/1" ? true : fisico(n, "SW1", "FastEthernet0/24");
}
export function lineaR(n, f) {
  const i = ifR(n.R1, f);
  if (!i.up) return ["administratively down", "down"];
  if (f.includes(".")) return operativaR(n, f) ? ["up", "up"] : ["down", "down"];
  return operativaR(n, f) ? ["up", "up"] : ["up", "down"];
}
const ifacesR = (r) => ["GigabitEthernet0/0", ...Object.keys(r.subs).map(Number).sort((a, b) => a - b).map((k) => "GigabitEthernet0/0." + k), "GigabitEthernet0/1"];
function conectadasR(n) {
  return ifacesR(n.R1).filter((f) => ifR(n.R1, f).ip != null && operativaR(n, f)).map((f) => ({ t: "C", net: red(ifR(n.R1, f).ip, ifR(n.R1, f).mask), mask: ifR(n.R1, f).mask, iface: f }));
}
export function tablaR(n) {
  const con = conectadasR(n), out = [...con];
  for (const r of n.R1.rutas) {
    if (r.iface) { if (operativaR(n, r.iface)) out.push({ t: "S", ...r }); continue; }
    const c = con.find((x) => mismaRed(r.nh, x.net, x.mask));
    if (c) out.push({ t: "S", ...r, iface: c.iface });
  }
  return out;
}
const buscarRuta = (n, ip) => tablaR(n).filter((x) => mismaRed(ip, x.net, x.mask)).sort((a, b) => b.mask - a.mask)[0] || null;

// Equipos con IP en una VLAN, en todo el dominio de capa 2 al que llega desde el switch sw.
function hostsLan(n, sw, v) {
  const sws = [sw]; if (lleva(n, v)) sws.push(otroSw(sw));
  const out = [];
  for (const [id, d] of Object.entries(PCS)) if (sws.includes(d.sw) && vlanPC(n, id) === v) out.push({ id, tipo: "pc", ip: d.ip, mask: d.mask, gw: d.gw, sw: d.sw, vlan: v });
  for (const s of sws) { const i = n[s].svi[v]; if (i && i.ip != null && i.up && vlanActiva(n[s], v)) out.push({ id: s + ":Vlan" + v, tipo: "svi", ip: i.ip, mask: i.mask, gw: n[s].gw, sw: s, vlan: v }); }
  if (sws.includes("SW1")) { const f = mapaR1(n)[v]; if (f && operativaR(n, f)) out.push({ id: "R1", tipo: "r1", iface: f, ip: ifR(n.R1, f).ip, mask: ifR(n.R1, f).mask }); }
  return out;
}

/* ---------- ACL ---------- */
export function evaluarAcl(n, nombre, pkt, contar) {
  const a = n.R1.acls[nombre];
  if (!a) return true; // una ACL aplicada pero no creada deja pasar todo
  for (const r of a.reglas) {
    if (r.remark) continue;
    if (!casa(pkt.src, r.src.base, r.src.wild)) continue;
    if (a.tipo === "ext") {
      if (!["ip", "icmp"].includes(r.proto)) continue;
      if (!casa(pkt.dst, r.dst.base, r.dst.wild)) continue;
    }
    if (contar) r.hits = (r.hits || 0) + 1;
    return r.accion === "permit";
  }
  return false; // deny implícito
}
const aclPasa = (n, f, sentido, pkt, contar) => { const i = ifR(n.R1, f), a = sentido === "in" ? i.aclIn : i.aclOut; return a == null || evaluarAcl(n, a, pkt, contar); };

/* ---------- NAT ---------- */
function natSalida(n, inF, outF, pkt, contar) {
  const r = n.R1;
  if (ifR(r, inF).nat !== "inside" || ifR(r, outF).nat !== "outside") return pkt;
  for (const x of r.nat) {
    if (x.tipo === "static" && x.local === pkt.src) { if (contar) anotarNat(r, { local: pkt.src, global: x.global, dst: pkt.dst, est: true }); return { ...pkt, src: x.global }; }
    if (x.tipo === "list" && n.R1.acls[x.acl] && evaluarAcl(n, x.acl, { src: pkt.src, dst: pkt.dst }, false)) {
      const g = ifR(r, x.iface).ip; if (g == null || x.iface !== outF) continue;
      if (contar) anotarNat(r, { local: pkt.src, global: g, dst: pkt.dst, pat: true });
      return { ...pkt, src: g, natLocal: pkt.src };
    }
  }
  return pkt;
}
function anotarNat(r, e) {
  if (r.tnat.some((t) => t.local === e.local && t.dst === e.dst)) return;
  r.tnat.push({ ...e, id: 1024 + r.tnat.length });
}
function natEntrada(n, inF, pkt) {
  const r = n.R1;
  if (ifR(r, inF).nat !== "outside") return pkt;
  const st = r.nat.find((x) => x.tipo === "static" && x.global === pkt.dst);
  if (st) return { ...pkt, dst: st.local };
  if (pkt.natLocal != null && pkt.dst === ifR(r, inF).ip) return { ...pkt, dst: pkt.natLocal };
  return pkt;
}

/* ---------- Reenvío de paquetes ---------- */
// Desde R1 hacia afuera por la ruta que toque. pkt = { src, dst, natLocal? }.
function salirR1(n, pkt, inF, contar) {
  const rt = buscarRuta(n, pkt.dst);
  if (!rt) return { ok: false, motivo: "R1 no tiene ruta hacia " + aIp(pkt.dst) };
  const outF = rt.iface;
  if (inF != null && !aclPasa(n, outF, "out", pkt, contar)) return { ok: false, motivo: "una ACL de salida en " + corto(outF) + " lo descartó", acl: true };
  if (inF != null) pkt = natSalida(n, inF, outF, pkt, contar);
  const sig = rt.t === "S" && rt.nh != null ? rt.nh : pkt.dst;
  if (outF === "GigabitEthernet0/1") {
    if (sig !== ISP && pkt.dst !== ISP) return { ok: false, motivo: "nadie responde en el enlace hacia el ISP" };
    if (pkt.dst === ISP) return { ok: true, hasta: { id: "ISP", tipo: "isp" }, pkt };
    if (pkt.dst === SERVIDOR) return { ok: true, hasta: { id: "SRV", tipo: "isp" }, pkt };
    return { ok: false, motivo: "el ISP no conoce " + aIp(pkt.dst) };
  }
  const v = Object.entries(mapaR1(n)).find(([, f]) => f === outF)?.[0];
  if (v == null) return { ok: false, motivo: "la interfaz " + corto(outF) + " no llega a ninguna VLAN" };
  const h = hostsLan(n, "SW1", +v).find((x) => x.ip === sig && x.tipo !== "r1");
  if (!h) return { ok: false, motivo: "nadie contesta al ARP de " + aIp(sig) + " en la VLAN " + v };
  if (sig !== pkt.dst) return { ok: false, motivo: "el siguiente salto no es un router" };
  return { ok: true, hasta: h, pkt };
}
function entrarR1(n, inF, pkt, contar) {
  if (!aclPasa(n, inF, "in", pkt, contar)) return { ok: false, motivo: "una ACL de entrada en " + corto(inF) + " lo descartó", acl: true };
  const propia = ifacesR(n.R1).find((f) => ifR(n.R1, f).ip === pkt.dst && operativaR(n, f));
  if (propia) return { ok: true, hasta: { id: "R1", tipo: "r1", iface: propia }, pkt };
  return salirR1(n, pkt, inF, contar);
}
// Un equipo de una LAN (PC o SVI) envía un paquete.
function desdeLan(n, o, dst, pkt, contar) {
  if (mismaRed(o.ip, dst, o.mask)) {
    const h = hostsLan(n, o.sw, o.vlan).find((x) => x.ip === dst && x.id !== o.id);
    return h ? { ok: true, hasta: h, pkt } : { ok: false, motivo: "nadie contesta al ARP de " + aIp(dst) + " en la VLAN " + o.vlan };
  }
  if (o.gw == null) return { ok: false, motivo: "no tiene puerta de enlace" };
  const g = hostsLan(n, o.sw, o.vlan).find((x) => x.tipo === "r1" && x.ip === o.gw);
  if (!g || !mismaRed(o.ip, o.gw, o.mask)) return { ok: false, motivo: "la puerta de enlace " + aIp(o.gw) + " no contesta en la VLAN " + o.vlan };
  return entrarR1(n, g.iface, pkt, contar);
}
// Desde Internet (ISP o servidor) hacia R1.
function desdeIsp(n, pkt, contar) {
  const g1 = n.R1.ifs["GigabitEthernet0/1"];
  if (!(g1.ip != null && operativaR(n, "GigabitEthernet0/1") && mismaRed(g1.ip, WAN, WAN_M) && g1.mask === WAN_M)) return { ok: false, motivo: "el ISP no ve a R1" };
  if (pkt.dst !== g1.ip && !n.R1.nat.some((x) => x.tipo === "static" && x.global === pkt.dst)) return { ok: false, motivo: "el ISP descarta la respuesta: " + aIp(pkt.dst) + " es una dirección privada y no tiene ruta" };
  if (!aclPasa(n, "GigabitEthernet0/1", "in", pkt, contar)) return { ok: false, motivo: "una ACL de entrada en Gi0/1 lo descartó", acl: true };
  const p2 = natEntrada(n, "GigabitEthernet0/1", pkt);
  if (p2.dst === g1.ip) return { ok: true, hasta: { id: "R1", tipo: "r1", iface: "GigabitEthernet0/1" }, pkt: p2 };
  return salirR1(n, p2, "GigabitEthernet0/1", contar);
}
function origen(n, d) {
  if (PCS[d]) { const v = vlanPC(n, d); return v == null ? null : { id: d, tipo: "pc", ...PCS[d], vlan: v }; }
  if (n[d]?.tipo === "switch") {
    const e = Object.entries(n[d].svi).find(([v, i]) => i.ip != null && i.up && vlanActiva(n[d], +v));
    return e ? { id: d + ":Vlan" + e[0], tipo: "svi", ip: e[1].ip, mask: e[1].mask, gw: n[d].gw, sw: d, vlan: +e[0] } : null;
  }
  return null;
}
function enviarDesde(n, h, pkt, contar) {
  if (h.tipo === "pc" || h.tipo === "svi") return desdeLan(n, h, pkt.dst, pkt, contar);
  if (h.tipo === "isp") return desdeIsp(n, pkt, contar);
  if (h.tipo === "r1") { // tráfico generado por el router: no pasa por la ACL de salida ni por NAT
    const rt = buscarRuta(n, pkt.dst);
    if (!rt) return { ok: false, motivo: "R1 no tiene ruta" };
    return salirR1(n, pkt, null, contar);
  }
  return { ok: false, motivo: "origen desconocido" };
}
const quien = (n, x) => (x.tipo === "svi" ? x.id : x.id);
/** Ping de ida y vuelta. desde: PC1…PC4, SW1, SW2 o R1. */
export function ping(n, desde, dst, contar = false) {
  let o;
  if (desde === "R1") {
    const rt = buscarRuta(n, dst);
    if (!rt) return { ok: false, motivo: "R1 no tiene ruta hacia " + aIp(dst) };
    o = { id: "R1", tipo: "r1", ip: ifR(n.R1, rt.iface).ip };
  } else o = origen(n, desde);
  if (!o) return { ok: false, motivo: PCS[desde] ? "el puerto del switch donde está conectado no deja pasar tráfico" : "el switch no tiene una SVI con IP encendida" };
  const ida = enviarDesde(n, o, { src: o.ip, dst }, contar);
  if (!ida.ok) return { ok: false, motivo: ida.motivo, tramo: "ida", acl: ida.acl };
  const vuelta = enviarDesde(n, ida.hasta, { src: dst, dst: ida.pkt.src, natLocal: ida.pkt.natLocal }, contar);
  if (!vuelta.ok) return { ok: false, motivo: vuelta.motivo, tramo: "vuelta", acl: vuelta.acl };
  return vuelta.hasta.id === o.id ? { ok: true, nat: ida.pkt.src !== o.ip } : { ok: false, motivo: "la respuesta llegó a otro equipo", tramo: "vuelta" };
}

/* ---------- Spanning Tree ---------- */
const prioSw = (s, v) => (s.stp.prio[v] ?? 32768);
const bid = (s, v) => [prioSw(s, v) + v, s.mac];
const menor = (a, b) => (a[0] !== b[0] ? a[0] < b[0] : a[1] < b[1]);
export function raiz(n, sw, v) {
  if (!vlanActiva(n[sw], v)) return null;
  if (!lleva(n, v)) return sw;
  return menor(bid(n.SW1, v), bid(n.SW2, v)) ? "SW1" : "SW2";
}
const idPuerto = (p) => (p.startsWith("Port") ? 64 + +p.slice(12) : p.startsWith("Gi") ? 24 + +p.slice(-1) : +p.split("/")[1]);
const coste = (p) => (p.startsWith("Port") ? 3 : p.startsWith("Gi") ? 4 : 19);
// Puertos de un switch que participan en la VLAN v, con su rol y estado.
export function puertosStp(n, sw, v) {
  const s = n[sw], out = [];
  for (const p of PUERTOS) {
    if (UPLINKS.includes(p) || !fisico(n, sw, p)) continue;
    const c = s.puertos[p], vv = operAcceso(c) === "trunk" ? (permite(c, v) ? v : null) : c.vlan;
    if (vv === v) out.push({ p, rol: "Desg", est: "FWD", coste: coste(p), edge: c.portfast });
  }
  const ls = enlaces(n).filter((l) => llevaEnlace(n, l, v));
  const esRaiz = raiz(n, sw, v) === sw;
  ls.forEach((l, i) => {
    const p = sw === "SW1" ? l.n1 : l.n2;
    const rol = esRaiz ? "Desg" : i === 0 ? "Root" : "Altn";
    out.push({ p, rol, est: rol === "Altn" ? "BLK" : "FWD", coste: coste(p), edge: false });
  });
  return out.sort((a, b) => idPuerto(a.p) - idPuerto(b.p));
}

/* ---------- Seguridad de puertos ---------- */
function aprender(n, sw, p) {
  const c = n[sw].puertos[p];
  if (!c.ps || c.err || !c.up) return;
  const pc = Object.entries(PCS).find(([, d]) => d.sw === sw && d.puerto === p);
  if (!pc) return;
  const mac = pc[0] === "PC1" && n.intruso ? MAC_INTRUSO : pc[1].mac;
  if (c.ps.macs.some((m) => m.mac === mac)) return;
  if (c.ps.macs.length < c.ps.max) { c.ps.macs.push({ mac, sticky: c.ps.sticky }); return; }
  c.ps.violaciones++; c.ps.ultima = mac;
  if (c.ps.viol === "shutdown") c.err = true;
  return c.ps.viol;
}
/** Conecta o desconecta el portátil extraño en SW1 Fa0/1. Devuelve los mensajes del switch. */
export function intruso(n, conectar) {
  n.intruso = conectar;
  if (!conectar) return "%LINK-3-UPDOWN: Interface FastEthernet0/1, changed state to down\n(Se desconectó el portátil extraño y PC1 vuelve a su puerto.)";
  const r = aprender(n, "SW1", "FastEthernet0/1");
  if (r) n.hechos.violacion = true;
  if (r === "shutdown") return `%PM-4-ERR_DISABLE: psecure-violation error detected on Fa0/1, putting Fa0/1 in err-disable state\n%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation occurred, caused by MAC address ${MAC_INTRUSO} on port FastEthernet0/1.\n%LINK-3-UPDOWN: Interface FastEthernet0/1, changed state to down`;
  if (r === "restrict") return `%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation occurred, caused by MAC address ${MAC_INTRUSO} on port FastEthernet0/1.\n(El puerto sigue arriba, descarta las tramas del intruso y suma la violación.)`;
  if (r === "protect") return "(El puerto descarta en silencio las tramas del intruso: sin mensaje ni contador.)";
  return "%LINK-3-UPDOWN: Interface FastEthernet0/1, changed state to up\n(Sin seguridad de puertos, el switch acepta al equipo extraño sin decir nada.)";
}

/* ---------- Intérprete ---------- */
const PAL = {
  sw: {
    user: ["enable", "exit", "logout", "ping", "show", "help"],
    priv: ["configure", "copy", "disable", "end", "exit", "help", "ping", "show", "write", "reload", "clear"],
    config: ["hostname", "interface", "vlan", "spanning-tree", "no", "exit", "end", "do", "enable", "ip", "help", "banner", "line", "service", "cdp"],
    if: ["switchport", "shutdown", "no", "description", "channel-group", "spanning-tree", "exit", "end", "interface", "do", "help", "ip", "duplex", "speed"],
    vlan: ["name", "exit", "end", "no", "do", "help", "vlan"],
  },
  router: {
    user: ["enable", "exit", "logout", "ping", "show", "help"],
    priv: ["configure", "copy", "disable", "end", "exit", "help", "ping", "show", "write", "reload", "clear"],
    config: ["hostname", "interface", "ip", "access-list", "no", "exit", "end", "do", "enable", "help", "banner", "line", "service"],
    if: ["ip", "no", "shutdown", "description", "encapsulation", "exit", "end", "interface", "do", "help", "duplex", "speed"],
    acl: ["permit", "deny", "remark", "no", "exit", "end", "do", "help"],
  },
  pc: ["ping", "ipconfig", "help"],
};
const AYUDA = {
  sw: {
    user: "enable · show vlan brief · ping <ip> · exit",
    priv: "configure terminal · show vlan brief · show interfaces trunk · show interfaces status · show spanning-tree [vlan N] · show etherchannel summary · show mac address-table · show port-security [interface X] · show cdp neighbors · show running-config · copy running-config startup-config · reload",
    config: "hostname <nombre> · vlan <n> · interface <fa0/1 | gi0/1 | port-channel 1 | vlan 99> · interface range fa0/1 - 2 · spanning-tree mode rapid-pvst · spanning-tree vlan <n> root primary · spanning-tree vlan <n> priority <4096·k> · ip default-gateway <ip> · do <comando>",
    if: "switchport mode access|trunk|dynamic desirable|dynamic auto · switchport access vlan <n> · switchport trunk allowed vlan <lista> · switchport trunk native vlan <n> · switchport nonegotiate · channel-group <n> mode active|passive|desirable|auto|on · spanning-tree portfast · spanning-tree bpduguard enable · switchport port-security [maximum <n> | violation shutdown|restrict|protect | mac-address sticky] · shutdown · no shutdown · ip address <ip> <máscara> (en una SVI)",
    vlan: "name <nombre> · exit · end",
  },
  router: {
    user: "enable · ping <ip> · exit",
    priv: "configure terminal · show ip interface brief · show ip route · show access-lists · show ip nat translations · show running-config · ping <ip> · copy running-config startup-config · clear ip nat translation *",
    config: "interface g0/0 | g0/0.10 | g0/1 · ip route <red> <máscara> <siguiente salto> · access-list <1-99> permit|deny <origen> · access-list <100-199> permit|deny ip|icmp <origen> <destino> · ip access-list standard|extended <nombre> · ip nat inside source list <acl> interface g0/1 overload · ip nat inside source static <local> <global>",
    if: "encapsulation dot1Q <vlan> [native] · ip address <ip> <máscara> · ip access-group <acl> in|out · ip nat inside|outside · no shutdown · shutdown · description <texto>",
    acl: "permit|deny <origen> [destino] · remark <texto> · no <regla> · exit",
  },
  pc: "ipconfig · ping <ip>",
};
const es = (t, w, min = 1) => !!t && t.length >= min && w.startsWith(t.toLowerCase());
function primera(tok, lista) {
  const t = tok.toLowerCase(), c = lista.filter((w) => w.startsWith(t));
  if (c.includes(t)) return t;
  return c.length === 1 ? c[0] : c.length > 1 ? "?ambiguo" : null;
}
const invalido = (tok) => `% Invalid input detected: «${tok}» no se entiende en este modo. Escribe ? para ver los comandos.`;
export function indicador(n, d) {
  if (PCS[d]) return "C:\\>";
  const x = n[d];
  let sufijo = { user: ">", priv: "#", config: "(config)#", vlan: "(config-vlan)#" }[x.modo];
  if (x.modo === "acl") sufijo = x.ctx?.tipo === "std" ? "(config-std-nacl)#" : "(config-ext-nacl)#";
  if (x.modo === "if") { const f = String(x.ctx?.[0] || ""); sufijo = x.ctx.length > 1 ? "(config-if-range)#" : f.includes(".") ? "(config-subif)#" : "(config-if)#"; }
  return x.hostname + sufijo;
}
// Lista de VLAN: «10,20,30-32» → [10,20,30,31,32]
function listaVlan(txt) {
  const out = [];
  for (const p of String(txt || "").split(",")) {
    const m = p.match(/^(\d+)(?:-(\d+))?$/); if (!m) return null;
    const a = +m[1], b = m[2] ? +m[2] : a; if (a < 1 || b > 4094 || b < a) return null;
    for (let i = a; i <= b; i++) out.push(i);
  }
  return out;
}
export function comprimir(vs) {
  const a = [...new Set(vs)].sort((x, y) => x - y), out = [];
  for (let i = 0; i < a.length; i++) { let j = i; while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++; out.push(j > i ? `${a[i]}-${a[j]}` : String(a[i])); i = j; }
  return out.join(",") || "none";
}

/** Ejecuta una línea en el equipo d y devuelve la salida. Modifica n. */
export function ejecutar(n, d, linea) {
  const toks = linea.trim().split(/\s+/).filter(Boolean);
  if (!toks.length) return "";
  if (PCS[d]) return cmdPc(n, d, toks);
  const x = n[d], tipo = x.tipo === "switch" ? "sw" : "router";
  if (toks[0] === "?" || toks[toks.length - 1] === "?") return "Comandos disponibles: " + AYUDA[tipo][x.modo];
  if (toks[0].toLowerCase() === "do" && !["user", "priv"].includes(x.modo)) {
    const prev = x.modo; x.modo = "priv"; const out = ejecutar(n, d, toks.slice(1).join(" ")); x.modo = prev; return out;
  }
  const c = primera(toks[0], PAL[tipo][x.modo]);
  if (c === "?ambiguo") return `% Ambiguous command:  "${linea.trim()}"`;
  if (!c) {
    if (x.modo === "user" && primera(toks[0], PAL[tipo].priv)) return "% Este comando requiere el modo privilegiado: escribe enable.";
    if (x.modo === "priv" && primera(toks[0], PAL[tipo].config) && primera(toks[0], PAL[tipo].config) !== "?ambiguo") return "% Ese comando es de configuración: entra primero con configure terminal.";
    if (["if", "vlan", "acl"].includes(x.modo) && primera(toks[0], PAL[tipo].config) && primera(toks[0], PAL[tipo].config) !== "?ambiguo") { // como en IOS: sale al modo global y lo ejecuta
      const prev = x.modo, ctx = x.ctx; x.modo = "config"; x.ctx = null;
      const out = ejecutar(n, d, linea);
      if (out.startsWith("% Invalid")) { x.modo = prev; x.ctx = ctx; }
      return out;
    }
    return invalido(toks[0]);
  }
  if (c === "help") return "Comandos disponibles: " + AYUDA[tipo][x.modo];
  const t = toks.slice(1);
  if (x.modo === "user" || x.modo === "priv") return comunes(n, d, c, t, linea);
  if (c === "end") { x.modo = "priv"; x.ctx = null; return ""; }
  if (c === "exit") { x.modo = x.modo === "config" ? "priv" : "config"; x.ctx = null; return ""; }
  return tipo === "sw" ? cmdSw(n, d, c, t, linea) : cmdR(n, c, t, linea);
}
function comunes(n, d, c, t, linea) {
  const x = n[d];
  if (c === "enable") { x.modo = "priv"; n.hechos.enable = true; return ""; }
  if (c === "disable") { x.modo = "user"; return ""; }
  if (c === "exit" || c === "logout") { x.modo = "user"; return "\n" + x.hostname + " con0 is now available\n\nPress RETURN to get started."; }
  if (c === "end") return "";
  if (c === "show") return show(n, d, t, linea);
  if (c === "ping") return cmdPing(n, d, t);
  if (x.modo === "user") return "% Este comando requiere el modo privilegiado: escribe enable.";
  if (c === "configure") { if (t.length && !es(t[0], "terminal")) return invalido(t[0]); x.modo = "config"; n.hechos.config = true; return "Enter configuration commands, one per line.  End with CNTL/Z."; }
  if (c === "copy") { if (es(t[0], "running-config", 3) && es(t[1], "startup-config", 3)) { guardar(x); return "Destination filename [startup-config]? \nBuilding configuration...\n[OK]"; } return "% Usa: copy running-config startup-config"; }
  if (c === "write") { guardar(x); return "Building configuration...\n[OK]"; }
  if (c === "reload") { recargar(n, d); return "Proceed with reload? [confirm]\n\n*** El equipo se reinició: solo conserva lo que guardaste" + (x.tipo === "switch" ? " (las VLAN viven en vlan.dat y no se pierden)" : "") + ". ***\n\nPress RETURN to get started."; }
  if (c === "clear") {
    if (x.tipo === "router" && es(t[0], "ip") && es(t[1], "nat", 2)) { x.tnat = []; return ""; }
    if (x.tipo === "switch" && es(t[0], "mac", 2)) return "";
    return "";
  }
  return invalido(linea);
}

/* ---------- Switch: configuración ---------- */
function cfgsDe(n, sw) { // puertos o port-channel en contexto
  const s = n[sw];
  return s.ctx.map((p) => (p.startsWith("Port") ? s.po[+p.slice(12)] : p.startsWith("Vlan") ? null : s.puertos[p])).filter(Boolean);
}
function miembrosPo(s, num) { return PUERTOS.filter((p) => s.puertos[p].grupo === num); }
function cmdSw(n, d, c, t, linea) {
  const s = n[d];
  if (s.modo === "config") {
    if (c === "hostname") { if (!t[0] || !/^[A-Za-z][\w-]{0,62}$/.test(t[0])) return "% Nombre no válido: empieza por una letra, sin espacios."; s.hostname = t[0]; return ""; }
    if (c === "vlan") {
      const vs = listaVlan(t[0]); if (!vs) return "% Usa: vlan <número>, por ejemplo vlan 10";
      if (vs.some((v) => VLANS_FIJAS[v])) return "%Default VLAN 1002-1005 may not be modified.";
      for (const v of vs) if (s.vlans[v] == null) s.vlans[v] = "VLAN" + String(v).padStart(4, "0");
      s.modo = "vlan"; s.ctx = vs; return "";
    }
    if (c === "interface") {
      if (es(t[0], "range", 1) && t[0].length >= 1 && t[0].toLowerCase() !== "r" || es(t[0], "range", 3)) {
        const ps = rangoSw(t.slice(1).join(" ")); if (!ps) return "% Rango no válido. Ejemplo: interface range fa0/1 - 2   o   interface range gi0/1 - 2";
        s.ctx = ps; s.modo = "if"; return "";
      }
      const f = nombreSw(t.join("")); if (!f) return "% Interfaz no válida. Hay Fa0/1 a Fa0/24, Gi0/1, Gi0/2, Port-channel 1 a 6 e interface vlan N.";
      if (f.startsWith("Port")) { const k = +f.slice(12); if (!s.po[k]) s.po[k] = nuevoPuerto(); }
      if (f.startsWith("Vlan")) { const k = +f.slice(4); if (!s.svi[k]) s.svi[k] = { ip: null, mask: null, up: true }; }
      s.ctx = [f]; s.modo = "if"; return "";
    }
    if (c === "spanning-tree") {
      if (es(t[0], "mode", 2)) { if (es(t[1], "rapid-pvst", 2)) { s.stp.modo = "rapid-pvst"; return ""; } if (es(t[1], "pvst", 1)) { s.stp.modo = "pvst"; return ""; } return "% Usa: spanning-tree mode rapid-pvst   (o pvst)"; }
      if (es(t[0], "vlan", 2)) {
        const vs = listaVlan(t[1]); if (!vs) return "% Usa: spanning-tree vlan 10 root primary";
        if (es(t[2], "root", 2)) { const p = es(t[3], "primary", 2) ? 24576 : es(t[3], "secondary", 2) ? 28672 : null; if (p == null) return "% Usa: root primary o root secondary"; for (const v of vs) s.stp.prio[v] = p; return ""; }
        if (es(t[2], "priority", 2)) { const p = +t[3]; if (!Number.isInteger(p) || p < 0 || p > 61440 || p % 4096) return "% Bridge Priority must be in increments of 4096.\n% Allowed values are: 0 4096 8192 12288 16384 20480 24576 28672 32768 36864 40960 45056 49152 53248 57344 61440"; for (const v of vs) s.stp.prio[v] = p; return ""; }
      }
      return "% Usa: spanning-tree mode rapid-pvst  ·  spanning-tree vlan <n> root primary  ·  spanning-tree vlan <n> priority <n>";
    }
    if (c === "ip") { if (es(t[0], "default-gateway", 3)) { const g = aInt(t[1]); if (g == null) return "% Usa: ip default-gateway <ip>"; s.gw = g; return ""; } return invalido(t[0] || "ip"); }
    if (c === "no") {
      if (es(t[0], "vlan")) { const vs = listaVlan(t[1]); if (!vs) return "% Usa: no vlan <n>"; if (vs.includes(1)) return "%Default VLAN 1 may not be deleted."; for (const v of vs) delete s.vlans[v]; return ""; }
      if (es(t[0], "spanning-tree", 2) && es(t[1], "vlan", 2)) { const vs = listaVlan(t[2]) || []; for (const v of vs) delete s.stp.prio[v]; return ""; }
      if (es(t[0], "hostname")) { s.hostname = "Switch"; return ""; }
      if (es(t[0], "ip") && es(t[1], "default-gateway", 3)) { s.gw = null; return ""; }
      if (es(t[0], "interface") && /^po/i.test(t[1] || "")) { const f = nombreSw(t.slice(1).join("")); if (f) { const k = +f.slice(12); delete s.po[k]; for (const p of miembrosPo(s, k)) { s.puertos[p].grupo = null; s.puertos[p].gmodo = null; } } return ""; }
      return invalido(t[0] || "no");
    }
    if (c === "enable") { if (es(t[0], "secret") && t[1]) { s.secret = true; return ""; } return "% Usa: enable secret <contraseña>"; }
    if (["banner", "line", "service", "cdp"].includes(c)) return "% Comando aceptado, pero este simulador no lo modela.";
    return invalido(c);
  }
  if (s.modo === "vlan") {
    if (c === "name") { if (!t[0]) return "% Usa: name <nombre>"; for (const v of s.ctx) s.vlans[v] = t.join("_").slice(0, 32); return ""; }
    if (c === "no" && es(t[0], "name")) { for (const v of s.ctx) s.vlans[v] = "VLAN" + String(v).padStart(4, "0"); return ""; }
    if (c === "vlan") { s.modo = "config"; return cmdSw(n, d, "vlan", t, linea); }
    return invalido(c);
  }
  // modo interfaz
  if (c === "interface") { s.modo = "config"; s.ctx = null; return cmdSw(n, d, "interface", t, linea); }
  const svi = s.ctx[0].startsWith("Vlan") ? s.svi[+s.ctx[0].slice(4)] : null;
  if (svi) {
    if (c === "ip" && es(t[0], "address", 3)) { const ip = aInt(t[1]), m = aInt(t[2]); if (ip == null || m == null || !esMascara(m)) return "% Usa: ip address <ip> <máscara>"; svi.ip = ip; svi.mask = m; return ""; }
    if (c === "shutdown") { svi.up = false; return `%LINK-5-CHANGED: Interface ${s.ctx[0]}, changed state to administratively down`; }
    if (c === "no" && es(t[0], "shutdown", 2)) { svi.up = true; return `%LINK-5-CHANGED: Interface ${s.ctx[0]}, changed state to up`; }
    if (c === "no" && es(t[0], "ip") && es(t[1], "address", 3)) { svi.ip = null; svi.mask = null; return ""; }
    if (c === "description") return "";
    return "% En una interfaz VLAN (SVI) solo se usa: ip address, shutdown y no shutdown.";
  }
  const cfgs = cfgsDe(n, d), ctxPo = s.ctx.filter((p) => p.startsWith("Port")).map((p) => +p.slice(12));
  const todos = () => [...cfgs, ...ctxPo.flatMap((k) => miembrosPo(s, k).map((p) => s.puertos[p]))];
  const no = c === "no", a = no ? t.slice(1) : t, cmd = no ? primera(t[0] || "", PAL.sw.if) : c;
  if (cmd === "shutdown") {
    const out = [];
    for (const p of s.ctx.filter((p) => !p.startsWith("Port"))) {
      const cfg = s.puertos[p];
      if (no) { const antes = cfg.err; cfg.up = true; cfg.err = false; if (antes) n.hechos.recuperado = true; aprender(n, d, p); out.push(`%LINK-3-UPDOWN: Interface ${p}, changed state to ${estadoPuerto(n, d, p) === "connected" ? "up" : "down"}`); }
      else { cfg.up = false; out.push(`%LINK-5-CHANGED: Interface ${p}, changed state to administratively down`); }
    }
    for (const k of ctxPo) s.po[k].up = no;
    return out.join("\n");
  }
  if (cmd === "description") { for (const x of cfgs) x.desc = no ? "" : a.join(" "); return ""; }
  if (cmd === "duplex" || cmd === "speed") return "";
  if (cmd === "switchport") {
    const k = a[0];
    if (!k) { return no ? "% Este simulador no modela puertos de capa 3 en el switch." : ""; }
    if (es(k, "mode")) {
      if (no) { for (const x of todos()) x.modo = "dynamic auto"; return ""; }
      const m = es(a[1], "access", 2) ? "access" : es(a[1], "trunk") ? "trunk" : es(a[1], "dynamic", 2) ? (es(a[2], "desirable", 2) ? "dynamic desirable" : es(a[2], "auto", 2) ? "dynamic auto" : null) : null;
      if (!m) return "% Usa: switchport mode access | trunk | dynamic desirable | dynamic auto";
      for (const x of todos()) { x.modo = m; if (m !== "access" && x.ps) return "% Command rejected: la seguridad de puertos solo va en puertos de acceso. Quítala antes con no switchport port-security."; }
      return "";
    }
    if (es(k, "access", 2)) {
      if (!es(a[1], "vlan")) return "% Usa: switchport access vlan <n>";
      if (no) { for (const x of todos()) x.vlan = 1; return ""; }
      const v = +a[2]; if (!Number.isInteger(v) || v < 1 || v > 4094) return "% Usa: switchport access vlan <n>";
      for (const x of todos()) x.vlan = v;
      if (s.vlans[v] == null) { s.vlans[v] = "VLAN" + String(v).padStart(4, "0"); return `% Access VLAN does not exist. Creating vlan ${v}`; }
      return "";
    }
    if (es(k, "trunk", 2)) {
      if (es(a[1], "native", 2)) { const v = no ? 1 : +a[3]; if (!Number.isInteger(v) || v < 1) return "% Usa: switchport trunk native vlan <n>"; for (const x of todos()) x.nativa = v; return ""; }
      if (es(a[1], "allowed", 2)) {
        if (!es(a[2], "vlan")) return "% Usa: switchport trunk allowed vlan <lista>";
        if (no) { for (const x of todos()) x.permitidas = null; return ""; }
        const op = a[3] || "", resto = a.slice(4).join("");
        for (const x of todos()) {
          if (es(op, "all", 2)) x.permitidas = null;
          else if (es(op, "none", 2)) x.permitidas = [];
          else if (es(op, "add")) { const l = listaVlan(resto); if (!l) return "% Lista de VLAN no válida"; x.permitidas = x.permitidas == null ? null : [...new Set([...x.permitidas, ...l])]; }
          else if (es(op, "remove", 2)) { const l = listaVlan(resto); if (!l) return "% Lista de VLAN no válida"; const base = x.permitidas ?? Array.from({ length: 4094 }, (_, i) => i + 1); x.permitidas = base.filter((v) => !l.includes(v)); }
          else if (es(op, "except", 2)) { const l = listaVlan(resto); if (!l) return "% Lista de VLAN no válida"; x.permitidas = Array.from({ length: 4094 }, (_, i) => i + 1).filter((v) => !l.includes(v)); }
          else { const l = listaVlan(a.slice(3).join("")); if (!l) return "% Usa: switchport trunk allowed vlan 10,20   (o add / remove / all / none)"; x.permitidas = l; }
        }
        return "";
      }
      if (es(a[1], "encapsulation", 2)) return "";
      return "% Usa: switchport trunk allowed vlan <lista>  ·  switchport trunk native vlan <n>";
    }
    if (es(k, "nonegotiate", 2)) { for (const x of todos()) x.noneg = !no; return ""; }
    if (es(k, "port-security", 2)) {
      const sub = a[1];
      for (const p of s.ctx.filter((p) => !p.startsWith("Port"))) {
        const x = s.puertos[p];
        if (!sub) {
          if (no) { x.ps = null; continue; }
          if (dinamico(x.modo)) return `Command rejected: ${p} is a dynamic port.`;
          if (x.modo === "trunk") return `Command rejected: ${p} is a trunk port.`;
          x.ps = x.ps || { max: 1, viol: "shutdown", sticky: false, macs: [], violaciones: 0, ultima: null };
          aprender(n, d, p); continue;
        }
        if (!x.ps && !no) x.ps = { max: 1, viol: "shutdown", sticky: false, macs: [], violaciones: 0, ultima: null, apagada: true };
        if (!x.ps) continue;
        if (es(sub, "maximum", 2)) { const m = no ? 1 : +a[2]; if (!Number.isInteger(m) || m < 1 || m > 132) return "% Usa: switchport port-security maximum <1-132>"; x.ps.max = m; x.ps.macs = x.ps.macs.slice(0, m); }
        else if (es(sub, "violation", 2)) { const v = no ? "shutdown" : ["shutdown", "restrict", "protect"].find((w) => es(a[2], w, 2)); if (!v) return "% Usa: switchport port-security violation shutdown | restrict | protect"; x.ps.viol = v; }
        else if (es(sub, "mac-address", 2)) { if (es(a[2], "sticky", 2)) { x.ps.sticky = !no; x.ps.macs.forEach((m) => (m.sticky = !no)); } else if (/^[0-9a-f]{4}\.[0-9a-f]{4}\.[0-9a-f]{4}$/i.test(a[2] || "")) { if (!no && x.ps.macs.length < x.ps.max) x.ps.macs.push({ mac: a[2].toLowerCase(), fija: true }); else if (no) x.ps.macs = x.ps.macs.filter((m) => m.mac !== a[2].toLowerCase()); } else return "% Usa: switchport port-security mac-address sticky"; }
        else if (es(sub, "aging", 2)) { /* aceptado */ }
        else return "% Usa: switchport port-security [maximum n | violation modo | mac-address sticky]";
      }
      return "";
    }
    return "% Usa: switchport mode … · switchport access vlan … · switchport trunk … · switchport port-security …";
  }
  if (cmd === "channel-group") {
    const ps = s.ctx.filter((p) => UPLINKS.includes(p));
    if (!ps.length) return "% En este laboratorio el EtherChannel se arma con Gi0/1 y Gi0/2.";
    if (no) { for (const p of ps) { s.puertos[p].grupo = null; s.puertos[p].gmodo = null; } return ""; }
    const k = +a[0], m = ["active", "passive", "desirable", "auto", "on"].find((w) => es(a[2], w, 2));
    if (!Number.isInteger(k) || k < 1 || k > 6 || !es(a[1], "mode") || !m) return "% Usa: channel-group <1-6> mode active | passive | desirable | auto | on";
    const nuevo = !s.po[k];
    if (nuevo) s.po[k] = { ...structuredClone(s.puertos[ps[0]]), grupo: null, gmodo: null, ps: null, up: true };
    for (const p of ps) { s.puertos[p].grupo = k; s.puertos[p].gmodo = m; }
    return nuevo ? `Creating a port-channel interface Port-channel ${k}` : "";
  }
  if (cmd === "spanning-tree") {
    if (es(a[0], "portfast", 2)) { for (const x of cfgs) x.portfast = !no; return no ? "" : "%Warning: portfast should only be enabled on ports connected to a single host. Connecting hubs, concentrators, switches, bridges, etc... to this interface  when portfast is enabled, can cause temporary bridging loops.\nUse with CAUTION"; }
    if (es(a[0], "bpduguard", 2)) { for (const x of cfgs) x.bpduguard = no ? false : !es(a[1], "disable", 2); return ""; }
    return "% Usa: spanning-tree portfast  ·  spanning-tree bpduguard enable";
  }
  if (cmd === "ip") return "% Los puertos de este switch son de capa 2: la IP va en una SVI (interface vlan N).";
  return invalido(c);
}

/* ---------- Router: configuración ---------- */
function direccion(toks, i, std) { // devuelve [{base, wild}, siguienteÍndice]
  const t = (toks[i] || "").toLowerCase();
  if (t === "any") return [{ base: 0, wild: TODO }, i + 1];
  if (t === "host") { const a = aInt(toks[i + 1]); return a == null ? [null, i] : [{ base: a, wild: 0 }, i + 2]; }
  const a = aInt(toks[i]); if (a == null) return [null, i];
  const w = aInt(toks[i + 1]);
  if (w != null && esMascara(TODO - w)) return [{ base: a, wild: w }, i + 2];
  if (std) return [{ base: a, wild: 0 }, i + 1];
  return [null, i];
}
function regla(tipo, toks) {
  const accion = (toks[0] || "").toLowerCase();
  if (!["permit", "deny"].includes(accion)) return null;
  if (tipo === "std") { const [src, j] = direccion(toks, 1, true); if (!src || j < toks.length && !/^log/i.test(toks[j])) return null; return { accion, src, texto: toks.join(" ") }; }
  const proto = (toks[1] || "").toLowerCase(); if (!["ip", "icmp", "tcp", "udp"].includes(proto)) return null;
  const [src, j] = direccion(toks, 2, false); if (!src) return null;
  let k = j; if (["eq", "gt", "lt", "neq"].includes((toks[k] || "").toLowerCase())) k += 2;
  const [dst, k2] = direccion(toks, k, false); if (!dst) return null;
  return { accion, proto, src, dst, texto: toks.join(" "), puerto: toks.slice(k2).join(" ") };
}
const tipoNum = (num) => (num >= 1 && num <= 99) || (num >= 1300 && num <= 1999) ? "std" : (num >= 100 && num <= 199) || (num >= 2000 && num <= 2699) ? "ext" : null;
function cmdR(n, c, t, linea) {
  const r = n.R1;
  if (r.modo === "config") {
    if (c === "hostname") { if (!t[0] || !/^[A-Za-z][\w-]{0,62}$/.test(t[0])) return "% Nombre no válido: empieza por una letra, sin espacios."; r.hostname = t[0]; return ""; }
    if (c === "interface") {
      const f = nombreR(t.join("")); if (!f) return "% Interfaz no válida. En R1 hay G0/0, G0/1 y subinterfaces como G0/0.10.";
      if (f.includes(".")) { if (f.startsWith("GigabitEthernet0/1")) return "% En este laboratorio las subinterfaces van en G0/0 (el enlace al switch)."; const k = f.split(".")[1]; if (!r.subs[k]) r.subs[k] = { ...nuevaIf(), up: true, vlan: null, nativa: false }; }
      r.ctx = [f]; r.modo = "if"; return "";
    }
    if (c === "access-list") {
      const num = +t[0], tp = tipoNum(num); if (!tp) return "% Usa: access-list <1-99> … (estándar) o access-list <100-199> … (extendida)";
      if (es(t[1], "remark", 2)) { (r.acls[num] ||= { tipo: tp, reglas: [] }).reglas.push({ remark: t.slice(2).join(" ") }); return ""; }
      const rg = regla(tp, t.slice(1)); if (!rg) return tp === "std" ? "% Usa: access-list 10 deny 192.168.20.0 0.0.0.255   ·   access-list 10 permit any" : "% Usa: access-list 110 deny icmp 192.168.20.0 0.0.0.255 192.168.10.0 0.0.0.255   ·   access-list 110 permit ip any any";
      (r.acls[num] ||= { tipo: tp, reglas: [] }).reglas.push(rg); return "";
    }
    if (c === "ip") {
      if (es(t[0], "route", 2)) {
        const net = aInt(t[1]), m = aInt(t[2]), nh = aInt(t[3]), f = nh == null ? nombreR(t.slice(3).join("")) : null;
        if (net == null || m == null || !esMascara(m) || (nh == null && !f)) return "% Usa: ip route <red> <máscara> <siguiente salto>, por ejemplo ip route 0.0.0.0 0.0.0.0 203.0.113.1";
        if (red(net, m) !== net) return "%Inconsistent address and mask";
        r.rutas.push(nh != null ? { net, mask: m, nh } : { net, mask: m, iface: f }); return "";
      }
      if (es(t[0], "access-list", 3)) {
        const tp = es(t[1], "standard", 2) ? "std" : es(t[1], "extended", 2) ? "ext" : null; if (!tp || !t[2]) return "% Usa: ip access-list standard <nombre>   o   ip access-list extended <nombre>";
        const nombre = /^\d+$/.test(t[2]) ? +t[2] : t[2];
        if (r.acls[nombre] && r.acls[nombre].tipo !== tp) return "% Ya existe una ACL con ese nombre de otro tipo.";
        r.acls[nombre] ||= { tipo: tp, reglas: [], nombrada: typeof nombre === "string" };
        r.modo = "acl"; r.ctx = { nombre, tipo: tp }; return "";
      }
      if (es(t[0], "nat", 2) && es(t[1], "inside", 2) && es(t[2], "source", 2)) {
        if (es(t[3], "static", 2)) { const l = aInt(t[4]), g = aInt(t[5]); if (l == null || g == null) return "% Usa: ip nat inside source static <ip local> <ip global>"; r.nat = r.nat.filter((x) => !(x.tipo === "static" && x.local === l)); r.nat.push({ tipo: "static", local: l, global: g }); return ""; }
        if (es(t[3], "list", 2)) {
          const acl = /^\d+$/.test(t[4] || "") ? +t[4] : t[4]; if (!t[4] || !es(t[5], "interface", 3)) return "% Usa: ip nat inside source list <acl> interface g0/1 overload";
          const f = nombreR(t[6] || ""); if (!f) return "% Interfaz no válida.";
          if (!(t[7] && es(t[7], "overload", 2))) return "% Falta overload: sin él solo se podría traducir un equipo a la vez (PAT necesita overload).";
          r.nat = r.nat.filter((x) => x.tipo !== "list"); r.nat.push({ tipo: "list", acl, iface: f, overload: true }); return "";
        }
        return "% Usa: ip nat inside source list <acl> interface g0/1 overload  ·  ip nat inside source static <local> <global>";
      }
      if (es(t[0], "routing", 2) || es(t[0], "domain-name", 2) || es(t[0], "cef")) return "";
      return invalido(t[0] || "ip");
    }
    if (c === "no") {
      if (es(t[0], "access-list", 3)) { delete r.acls[/^\d+$/.test(t[1]) ? +t[1] : t[1]]; return ""; }
      if (es(t[0], "ip") && es(t[1], "access-list", 3)) { delete r.acls[/^\d+$/.test(t[3]) ? +t[3] : t[3]]; return ""; }
      if (es(t[0], "ip") && es(t[1], "route", 2)) { const net = aInt(t[2]), m = aInt(t[3]); r.rutas = r.rutas.filter((x) => !(x.net === net && x.mask === m)); return ""; }
      if (es(t[0], "ip") && es(t[1], "nat", 2)) { r.nat = r.nat.filter((x) => (es(t[4], "static", 2) ? x.tipo !== "static" : x.tipo !== "list")); return ""; }
      if (es(t[0], "interface")) { const f = nombreR(t.slice(1).join("")); if (f && f.includes(".")) delete r.subs[f.split(".")[1]]; return ""; }
      if (es(t[0], "hostname")) { r.hostname = "Router"; return ""; }
      return invalido(t[0] || "no");
    }
    if (c === "enable") { if (es(t[0], "secret") && t[1]) { r.secret = true; return ""; } return "% Usa: enable secret <contraseña>"; }
    if (["banner", "line", "service"].includes(c)) return "% Comando aceptado, pero este simulador no lo modela.";
    return invalido(c);
  }
  if (r.modo === "acl") {
    const a = r.acls[r.ctx.nombre];
    if (c === "remark") { a.reglas.push({ remark: t.join(" ") }); return ""; }
    if (c === "no") { const txt = t.join(" ").toLowerCase(); a.reglas = a.reglas.filter((x) => (x.texto || "").toLowerCase() !== txt); return ""; }
    const rg = regla(a.tipo, [c, ...t]); if (!rg) return a.tipo === "std" ? "% Usa: deny 192.168.20.0 0.0.0.255   ·   permit any" : "% Usa: deny icmp 192.168.20.0 0.0.0.255 192.168.10.0 0.0.0.255   ·   permit ip any any";
    a.reglas.push(rg); return "";
  }
  // modo interfaz
  if (c === "interface") { r.modo = "config"; r.ctx = null; return cmdR(n, "interface", t, linea); }
  const f = r.ctx[0], i = ifR(r, f), no = c === "no", a = no ? t.slice(1) : t, cmd = no ? primera(t[0] || "", PAL.router.if) : c;
  if (cmd === "shutdown") {
    i.up = no;
    if (!no) return `%LINK-5-CHANGED: Interface ${f}, changed state to administratively down`;
    const [, l] = lineaR(n, f);
    return `%LINK-5-CHANGED: Interface ${f}, changed state to up` + (l === "up" ? `\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${f}, changed state to up` : "");
  }
  if (cmd === "description") { i.desc = no ? "" : a.join(" "); return ""; }
  if (cmd === "duplex" || cmd === "speed") return "";
  if (cmd === "encapsulation") {
    if (!f.includes(".")) return "% La encapsulación 802.1Q se pone en una subinterfaz, por ejemplo interface g0/0.10";
    if (no) { i.vlan = null; i.ip = null; i.mask = null; return ""; }
    const v = +a[1]; if (!/^dot1q$/i.test(a[0] || "") || !Number.isInteger(v) || v < 1 || v > 4094) return "% Usa: encapsulation dot1Q <vlan>   (añade native si es la VLAN nativa)";
    i.vlan = v; i.nativa = es(a[2], "native", 2); return "";
  }
  if (cmd === "ip") {
    if (es(a[0], "address", 3)) {
      if (no) { i.ip = null; i.mask = null; return ""; }
      const ip = aInt(a[1]), m = aInt(a[2]);
      if (ip == null || m == null) return "% Usa: ip address <ip> <máscara>, por ejemplo ip address 192.168.10.1 255.255.255.0";
      if (!esMascara(m) || prefijo(m) < 8 || prefijo(m) > 30) return "% Máscara no válida";
      if (red(ip, m) === ip || red(ip, m) + (TODO - m) === ip) return "% Esa es la dirección de red o de broadcast: no se puede asignar a una interfaz.";
      if (f.includes(".") && i.vlan == null) return "% Configuring IP routing on a LAN subinterface is only allowed if that subinterface is already configured as part of an IEEE 802.10, IEEE 802.1Q, or ISL vLAN.\n(Pon primero: encapsulation dot1Q <vlan>)";
      const choque = ifacesR(r).find((g) => g !== f && ifR(r, g).ip != null && mismaRed(ip, ifR(r, g).ip, Math.min(m, ifR(r, g).mask)));
      if (choque) return `% ${aIp(red(ip, m))} overlaps with ${choque}`;
      i.ip = ip; i.mask = m; return "";
    }
    if (es(a[0], "access-group", 3)) {
      const nombre = /^\d+$/.test(a[1] || "") ? +a[1] : a[1], sentido = es(a[2], "in") ? "in" : es(a[2], "out") ? "out" : null;
      if (no) { if (sentido === "in" || !sentido) i.aclIn = null; if (sentido === "out" || !sentido) i.aclOut = null; return ""; }
      if (nombre == null || !sentido) return "% Usa: ip access-group <número o nombre> in | out";
      if (sentido === "in") i.aclIn = nombre; else i.aclOut = nombre; return "";
    }
    if (es(a[0], "nat", 2)) { if (no) { i.nat = null; return ""; } const v = es(a[1], "inside", 2) ? "inside" : es(a[1], "outside", 2) ? "outside" : null; if (!v) return "% Usa: ip nat inside   o   ip nat outside"; i.nat = v; return ""; }
    return invalido(a[0] || "ip");
  }
  return invalido(c);
}

/* ---------- show ---------- */
function show(n, d, t, linea) {
  const x = n[d];
  if (!t.length) return "% Incomplete command.";
  if (es(t[0], "running-config", 2)) return x.modo === "user" ? "% Necesitas el modo privilegiado (enable)." : runningConfig(n, d);
  if (es(t[0], "startup-config", 2)) return startupTexto(n, d) || "startup-config is not present";
  if (es(t[0], "cdp", 2)) return cdp(n, d);
  if (es(t[0], "version", 2)) return x.tipo === "switch" ? "Simulador NetLab2.0 de switch de acceso con sintaxis estilo IOS · 24 puertos Fast Ethernet y 2 Gigabit Ethernet" : "Simulador NetLab2.0 de router con sintaxis estilo IOS · 2 interfaces Gigabit Ethernet";
  return x.tipo === "switch" ? showSw(n, d, t, linea) : showR(n, t, linea);
}
function cdp(n, d) {
  const L = ["Capability Codes: R - Router, S - Switch, H - Host, P - Phone", "", "Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID"];
  const fila = (id, loc, cap, plat, rem) => L.push(`${id.padEnd(17)}${loc.padEnd(18)}${"152".padEnd(14)}${cap.padEnd(9)}${plat.padEnd(10)}${rem}`);
  const lin = (f) => f.replace("GigabitEthernet", "Gig ").replace("FastEthernet", "Fas ");
  if (d === "R1") { if (fisico(n, "SW1", "FastEthernet0/24")) fila(n.SW1.hostname, lin("GigabitEthernet0/0"), "S I", "2960", lin("FastEthernet0/24")); return L.join("\n"); }
  const o = otroSw(d);
  for (const g of UPLINKS) if (fisico(n, d, g)) fila(n[o].hostname, lin(g), "S I", "2960", lin(g));
  if (d === "SW1" && fisico(n, "SW1", "FastEthernet0/24")) fila(n.R1.hostname, lin("FastEthernet0/24"), "R", "ISR4321", lin("GigabitEthernet0/0"));
  return L.join("\n");
}
const pad = (s, k) => String(s).padEnd(k);
function showSw(n, d, t, linea) {
  const s = n[d];
  if (es(t[0], "vlan")) {
    const L = ["", "VLAN Name                             Status    Ports", "---- -------------------------------- --------- -------------------------------"];
    const vs = Object.keys(s.vlans).map(Number).sort((a, b) => a - b);
    for (const v of vs) {
      const ps = PUERTOS.filter((p) => { const c = s.puertos[p]; if (c.grupo != null && etherchannel(n).miembros.includes(p)) return false; const enl = UPLINKS.includes(p) ? enlaces(n).find((l) => l.miembros.includes(p)) : null; const tr = enl ? modoEnlace(enl) === "trunk" : operAcceso(c) === "trunk"; return !tr && c.vlan === v; }).map(corto);
      const lineas = []; for (let i = 0; i < ps.length; i += 4) lineas.push(ps.slice(i, i + 4).join(", "));
      L.push(`${pad(v, 5)}${pad(s.vlans[v], 33)}active    ${lineas[0] || ""}`);
      for (const l of lineas.slice(1)) L.push(" ".repeat(48) + l);
    }
    for (const [v, nm] of Object.entries(VLANS_FIJAS)) L.push(`${pad(v, 5)}${pad(nm, 33)}act/unsup`);
    return L.join("\n");
  }
  if (es(t[0], "interfaces", 2)) {
    if (es(t[1], "trunk", 2)) {
      const tr = [];
      for (const l of enlaces(n)) if (modoEnlace(l) === "trunk") tr.push({ p: d === "SW1" ? l.n1 : l.n2, c: d === "SW1" ? l.c1 : l.c2, l });
      if (d === "SW1" && fisico(n, "SW1", "FastEthernet0/24") && s.puertos["FastEthernet0/24"].modo === "trunk") tr.push({ p: "FastEthernet0/24", c: s.puertos["FastEthernet0/24"] });
      if (!tr.length) return "";
      const activas = (c) => Object.keys(s.vlans).map(Number).filter((v) => !VLANS_FIJAS[v] && permite(c, v));
      const fwd = (x) => activas(x.c).filter((v) => !x.l || (llevaEnlace(n, x.l, v) && puertosStp(n, d, v).find((p) => p.p === x.p)?.est === "FWD"));
      const L = ["", "Port        Mode             Encapsulation  Status        Native vlan"];
      for (const x of tr) L.push(`${pad(corto(x.p), 12)}${pad(x.c.modo === "trunk" ? "on" : x.c.modo.split(" ")[1], 17)}${pad("802.1q", 15)}${pad("trunking", 14)}${x.c.nativa}`);
      L.push("", "Port        Vlans allowed on trunk"); for (const x of tr) L.push(`${pad(corto(x.p), 12)}${x.c.permitidas == null ? "1-4094" : comprimir(x.c.permitidas)}`);
      L.push("", "Port        Vlans allowed and active in management domain"); for (const x of tr) L.push(`${pad(corto(x.p), 12)}${comprimir(activas(x.c))}`);
      L.push("", "Port        Vlans in spanning tree forwarding state and not pruned"); for (const x of tr) L.push(`${pad(corto(x.p), 12)}${comprimir(fwd(x))}`);
      const mis = tr.find((x) => x.l && x.l.c1.nativa !== x.l.c2.nativa);
      if (mis) L.push("", `%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on ${corto(mis.p)} (${mis.l.c1.nativa}), with ${n[otroSw(d)].hostname} ${corto(mis.p)} (${mis.l.c2.nativa}).`);
      return L.join("\n");
    }
    if (es(t[1], "status", 2)) {
      const L = ["", "Port      Name               Status       Vlan       Duplex  Speed Type"];
      const ec = etherchannel(n);
      for (const p of PUERTOS) {
        const c = s.puertos[p], st = estadoPuerto(n, d, p), enl = enlaces(n).find((l) => l.miembros.includes(p));
        const vl = ec.miembros.includes(p) || (enl ? modoEnlace(enl) === "trunk" : operAcceso(c) === "trunk") && st === "connected" ? "trunk" : String(c.vlan);
        L.push(`${pad(corto(p), 10)}${pad(c.desc.slice(0, 18), 19)}${pad(st, 13)}${pad(vl, 11)}${pad(st === "connected" ? "a-full" : "auto", 8)}${pad(st === "connected" ? (p.startsWith("Gi") ? "a-1000" : "a-100") : "auto", 6)}${p.startsWith("Gi") ? "10/100/1000BaseTX" : "10/100BaseTX"}`);
      }
      return L.join("\n");
    }
    if (t[1] && es(t[t.length - 1], "switchport", 2)) {
      const p = nombreSw(t.slice(1, -1).join("")); if (!p || !s.puertos[p]) return "% Interfaz no válida.";
      const c = s.puertos[p], enl = enlaces(n).find((l) => l.miembros.includes(p)), op = enl ? modoEnlace(enl) : operAcceso(c);
      return `Name: ${corto(p)}\nSwitchport: Enabled\nAdministrative Mode: ${c.modo === "trunk" ? "trunk" : c.modo === "access" ? "static access" : c.modo}\nOperational Mode: ${estadoPuerto(n, d, p) !== "connected" ? "down" : op === "trunk" ? "trunk" : "static access"}\nAdministrative Trunking Encapsulation: dot1q\nNegotiation of Trunking: ${c.noneg ? "Off" : "On"}\nAccess Mode VLAN: ${c.vlan} (${s.vlans[c.vlan] || "Inactive"})\nTrunking Native Mode VLAN: ${c.nativa} (${s.vlans[c.nativa] || "Inactive"})\nTrunking VLANs Enabled: ${c.permitidas == null ? "ALL" : comprimir(c.permitidas)}`;
    }
    const p = nombreSw(t.slice(1).join(""));
    if (p && s.puertos[p]) { const st = estadoPuerto(n, d, p); return `${p} is ${st === "connected" ? "up" : st === "disabled" ? "administratively down" : "down"}, line protocol is ${st === "connected" ? "up (connected)" : `down (${st})`}\n  Hardware is ${p.startsWith("Gi") ? "Gigabit" : "Fast"} Ethernet, address is ${s.mac}\n  ${st === "connected" ? "Full-duplex, " + (p.startsWith("Gi") ? "1000Mb/s" : "100Mb/s") : "Auto-duplex, Auto-speed"}\n     0 input errors, 0 CRC, 0 frame, 0 overrun, 0 ignored\n     0 output errors, 0 collisions, 0 interface resets`; }
    return "% Usa: show interfaces trunk · show interfaces status · show interfaces fa0/1 switchport";
  }
  if (es(t[0], "spanning-tree", 2)) {
    if (es(t[1], "summary", 2)) return `Switch is in ${s.stp.modo} mode\nRoot bridge for: ${Object.keys(s.vlans).map(Number).filter((v) => !VLANS_FIJAS[v] && raiz(n, d, v) === d).map((v) => "VLAN" + String(v).padStart(4, "0")).join(", ") || "none"}\nPortfast Default             is disabled\nPortfast BPDU Guard Default  is disabled`;
    let vs = Object.keys(s.vlans).map(Number).filter((v) => !VLANS_FIJAS[v]);
    if (es(t[1], "vlan", 2)) { const v = +t[2]; if (!vlanActiva(s, v)) return `Spanning tree instance(s) for vlan ${t[2]} does not exist.`; vs = [v]; }
    const bloques = vs.map((v) => bloqueStp(n, d, v)).filter(Boolean);
    return bloques.join("\n\n") || "No spanning tree instance exists.";
  }
  if (es(t[0], "etherchannel", 2)) {
    const ec = etherchannel(n), grupos = Object.keys(s.po).map(Number).sort();
    const L = ["Flags:  D - down        P - bundled in port-channel", "        I - stand-alone s - suspended", "        S - Layer2      U - in use", "", `Number of channel-groups in use: ${grupos.length}`, `Number of aggregators:           ${grupos.length}`, "", "Group  Port-channel  Protocol    Ports", "------+-------------+-----------+-----------------------------------------------"];
    for (const k of grupos) {
      const ms = miembrosPo(s, k), modo = ms.length ? s.puertos[ms[0]].gmodo : null, prot = ["active", "passive"].includes(modo) ? "LACP" : ["desirable", "auto"].includes(modo) ? "PAgP" : "-";
      const usado = ec.ok && (d === "SW1" ? ec.n1 : ec.n2) === k;
      L.push(`${pad(k, 7)}${pad(`Po${k}(${usado ? "SU" : "SD"})`, 16)}${pad(prot, 10)}${ms.map((p) => `${corto(p)}(${usado && ec.miembros.includes(p) ? "P" : fisico(n, d, p) ? "I" : "D"})`).join("    ")}`);
    }
    return L.join("\n");
  }
  if (es(t[0], "mac", 2)) {
    const L = ["          Mac Address Table", "-------------------------------------------", "", "Vlan    Mac Address       Type        Ports", "----    -----------       --------    -----"];
    const fila = (v, mac, tipo, p) => L.push(`${pad(" " + v, 8)}${pad(mac, 18)}${pad(tipo, 12)}${corto(p)}`);
    for (const v of Object.keys(s.vlans).map(Number).filter((v) => !VLANS_FIJAS[v])) {
      const via = puertosStp(n, d, v).find((p) => p.rol === "Root" || (p.p.startsWith("Gi") || p.p.startsWith("Port")) && p.est === "FWD");
      for (const [id, pc] of Object.entries(PCS)) {
        if (vlanPC(n, id) !== v) continue;
        if (pc.sw === d) { const c = s.puertos[pc.puerto]; fila(v, pc.mac, c.ps?.macs.some((m) => m.mac === pc.mac) ? "STATIC" : "DYNAMIC", pc.puerto); }
        else if (via && lleva(n, v)) fila(v, pc.mac, "DYNAMIC", via.p);
      }
      if (mapaR1(n)[v]) { if (d === "SW1") fila(v, MAC_R1, "DYNAMIC", "FastEthernet0/24"); else if (via && lleva(n, v)) fila(v, MAC_R1, "DYNAMIC", via.p); }
    }
    return L.join("\n");
  }
  if (es(t[0], "port-security", 2)) {
    if (es(t[1], "interface", 2)) {
      const p = nombreSw(t.slice(2).join("")); if (!p || !s.puertos[p]) return "% Interfaz no válida.";
      const c = s.puertos[p], ps = c.ps;
      if (!ps) return `Port Security              : Disabled\nPort Status                : Secure-down\nViolation Mode             : Shutdown\nMaximum MAC Addresses      : 1\nTotal MAC Addresses        : 0`;
      const pcp = Object.entries(PCS).find(([, x]) => x.sw === d && x.puerto === p);
      return [`Port Security              : Enabled`, `Port Status                : ${c.err ? "Secure-shutdown" : c.up ? "Secure-up" : "Secure-down"}`, `Violation Mode             : ${ps.viol[0].toUpperCase() + ps.viol.slice(1)}`, `Aging Time                 : 0 mins`, `Aging Type                 : Absolute`, `SecureStatic Address Aging : Disabled`, `Maximum MAC Addresses      : ${ps.max}`, `Total MAC Addresses        : ${ps.macs.length}`, `Configured MAC Addresses   : ${ps.macs.filter((m) => m.fija).length}`, `Sticky MAC Addresses       : ${ps.macs.filter((m) => m.sticky).length}`, `Last Source Address:Vlan   : ${ps.ultima || (pcp ? pcp[1].mac : "0000.0000.0000")}:${c.vlan}`, `Security Violation Count   : ${ps.violaciones}`].join("\n");
    }
    const L = ["Secure Port  MaxSecureAddr  CurrentAddr  SecurityViolation  Security Action", "                (Count)       (Count)          (Count)", "---------------------------------------------------------------------------"];
    for (const p of PUERTOS) { const ps = s.puertos[p].ps; if (ps) L.push(`${pad(corto(p), 13).padStart(13)}${String(ps.max).padStart(14)}${String(ps.macs.length).padStart(13)}${String(ps.violaciones).padStart(19)}${pad("", 9)}${ps.viol[0].toUpperCase() + ps.viol.slice(1)}`); }
    L.push("---------------------------------------------------------------------------");
    return L.join("\n");
  }
  if (es(t[0], "ip") && es(t[1], "interface", 3)) {
    const L = ["Interface              IP-Address      OK? Method Status                Protocol"];
    for (const [v, i] of Object.entries(s.svi)) { const st = !i.up ? "administratively down" : vlanActiva(s, +v) ? "up" : "down"; L.push(`${pad("Vlan" + v, 23)}${pad(i.ip != null ? aIp(i.ip) : "unassigned", 16)}YES ${i.ip != null ? "manual" : "unset "} ${pad(st, 22)}${st === "up" ? "up" : "down"}`); }
    for (const p of PUERTOS) { const st = estadoPuerto(n, d, p); L.push(`${pad(p, 23)}${pad("unassigned", 16)}YES unset  ${pad(st === "connected" ? "up" : st === "disabled" ? "administratively down" : "down", 22)}${st === "connected" ? "up" : "down"}`); }
    return L.join("\n");
  }
  return invalido(t[0]);
}
function bloqueStp(n, d, v) {
  const s = n[d], ps = puertosStp(n, d, v), rz = raiz(n, d, v), R = n[rz], [bp] = bid(s, v), [rp] = bid(R, v);
  const L = [`VLAN${String(v).padStart(4, "0")}`, `  Spanning tree enabled protocol ${s.stp.modo === "rapid-pvst" ? "rstp" : "ieee"}`, `  Root ID    Priority    ${rp}`, `             Address     ${R.mac}`];
  if (rz === d) L.push("             This bridge is the root");
  else { const root = ps.find((p) => p.rol === "Root"); L.push(`             Cost        ${root ? root.coste : 0}`, `             Port        ${root ? idPuerto(root.p) : 0} (${root ? root.p : "-"})`); }
  L.push("             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec", "", `  Bridge ID  Priority    ${bp}  (priority ${prioSw(s, v)} sys-id-ext ${v})`, `             Address     ${s.mac}`, "             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec", "", "Interface           Role Sts Cost      Prio.Nbr Type", "------------------- ---- --- --------- -------- --------------------------------");
  for (const p of ps) L.push(`${pad(corto(p.p), 20)}${pad(p.rol, 5)}${pad(p.est, 4)}${pad(p.coste, 10)}${pad("128." + idPuerto(p.p), 9)}P2p${p.edge ? " Edge" : ""}`);
  return L.join("\n");
}
function showR(n, t, linea) {
  const r = n.R1;
  if (es(t[0], "ip")) {
    if (es(t[1], "interface", 3) && es(t[2], "brief", 2)) {
      return "Interface              IP-Address      OK? Method Status                Protocol\n" + ifacesR(r).map((f) => { const [a, l] = lineaR(n, f), ip = ifR(r, f).ip; return `${pad(f, 23)}${pad(ip != null ? aIp(ip) : "unassigned", 16)}YES ${ip != null ? "manual" : "unset "} ${pad(a, 22)}${l}`; }).join("\n");
    }
    if (es(t[1], "route", 2)) {
      const rs = tablaR(n), def = rs.find((x) => x.net === 0 && x.mask === 0), L = [];
      for (const x of rs.sort((a, b) => a.net - b.net)) {
        const pre = `${aIp(x.net)}/${prefijo(x.mask)}`;
        if (x.t === "C") { L.push(`C        ${pre} is directly connected, ${x.iface}`); L.push(`L        ${aIp(ifR(r, x.iface).ip)}/32 is directly connected, ${x.iface}`); }
        else L.push(`S${x.mask === 0 ? "*" : " "}       ${pre} ${x.nh != null ? `[1/0] via ${aIp(x.nh)}` : `is directly connected, ${x.iface}`}`);
      }
      return "Codes: L - local, C - connected, S - static, * - candidate default\n\n" + (def ? `Gateway of last resort is ${def.nh != null ? aIp(def.nh) : "0.0.0.0"} to network 0.0.0.0\n\n` : "Gateway of last resort is not set\n\n") + (L.join("\n") || "(tabla vacía: ninguna interfaz está operativa)");
    }
    if (es(t[1], "nat", 2)) {
      if (es(t[2], "statistics", 2)) return `Total active translations: ${r.tnat.length}\nOutside interfaces:\n  ${ifacesR(r).filter((f) => ifR(r, f).nat === "outside").join(", ") || "-"}\nInside interfaces:\n  ${ifacesR(r).filter((f) => ifR(r, f).nat === "inside").join(", ") || "-"}`;
      const L = ["Pro  Inside global         Inside local          Outside local         Outside global"];
      for (const x of r.nat.filter((x) => x.tipo === "static")) L.push(`---  ${pad(aIp(x.global), 22)}${pad(aIp(x.local), 22)}${pad("---", 22)}---`);
      for (const x of r.tnat) L.push(`icmp ${pad(aIp(x.global) + (x.pat ? ":" + x.id : ""), 22)}${pad(aIp(x.local) + (x.pat ? ":1" : ""), 22)}${pad(aIp(x.dst) + (x.pat ? ":1" : ""), 22)}${aIp(x.dst)}${x.pat ? ":" + x.id : ""}`);
      return L.join("\n");
    }
    if (es(t[1], "access-lists", 3)) return acls(r, t[2]);
  }
  if (es(t[0], "access-lists", 2)) return acls(r, t[1]);
  if (es(t[0], "interfaces", 2)) return ifacesR(r).map((f) => { const [a, l] = lineaR(n, f), i = ifR(r, f); return `${f} is ${a}, line protocol is ${l}${f.includes(".") ? `\n  Encapsulation 802.1Q Virtual LAN, Vlan ID  ${i.vlan ?? "-"}${i.nativa ? " (native)" : ""}` : ""}\n  Internet address is ${i.ip != null ? aIp(i.ip) + "/" + prefijo(i.mask) : "unassigned"}`; }).join("\n");
  if (es(t[0], "vlans", 2)) return Object.entries(r.subs).filter(([, s]) => s.vlan != null).map(([k, s]) => `Virtual LAN ID:  ${s.vlan} (IEEE 802.1Q Encapsulation)\n\n   vLAN Trunk Interface:   GigabitEthernet0/0.${k}\n\n   Protocols Configured:   Address:\n          IP              ${s.ip != null ? aIp(s.ip) : "-"}`).join("\n\n") || "";
  return invalido(t[0]);
}
function acls(r, filtro) {
  const L = [];
  for (const [k, a] of Object.entries(r.acls)) {
    if (filtro && String(k) !== String(filtro)) continue;
    L.push(`${a.tipo === "std" ? "Standard" : "Extended"} IP access list ${k}`);
    let i = 10;
    for (const x of a.reglas) { if (x.remark) continue; L.push(`    ${i} ${x.texto}${x.hits ? ` (${x.hits} match${x.hits > 1 ? "es" : ""})` : ""}`); i += 10; }
  }
  return L.join("\n") || "";
}

/* ---------- running-config, guardar y reload ---------- */
export function runningConfig(n, d) {
  const x = n[d], L = ["Building configuration...", "", "Current configuration:", "!", `hostname ${x.hostname}`, "!"];
  if (x.secret) L.push("enable secret 5 $1$mERr$**********", "!");
  if (x.tipo === "switch") {
    if (x.stp.modo !== "pvst") L.push(`spanning-tree mode ${x.stp.modo}`);
    for (const [v, p] of Object.entries(x.stp.prio)) L.push(`spanning-tree vlan ${v} priority ${p}`);
    L.push("!");
    const bloque = (nombre, c, svi) => {
      L.push(`interface ${nombre}`);
      if (c.desc) L.push(` description ${c.desc}`);
      if (c.vlan !== 1) L.push(` switchport access vlan ${c.vlan}`);
      if (c.nativa !== 1) L.push(` switchport trunk native vlan ${c.nativa}`);
      if (c.permitidas != null) L.push(` switchport trunk allowed vlan ${comprimir(c.permitidas)}`);
      if (c.modo !== "dynamic auto") L.push(` switchport mode ${c.modo}`);
      if (c.noneg) L.push(" switchport nonegotiate");
      if (c.ps) {
        if (c.ps.max !== 1) L.push(` switchport port-security maximum ${c.ps.max}`);
        if (c.ps.viol !== "shutdown") L.push(` switchport port-security violation ${c.ps.viol}`);
        if (c.ps.sticky) L.push(" switchport port-security mac-address sticky");
        for (const m of c.ps.macs) if (m.sticky || m.fija) L.push(` switchport port-security mac-address ${m.sticky ? "sticky " : ""}${m.mac}`);
        if (!c.ps.apagada) L.push(" switchport port-security");
      }
      if (c.grupo != null) L.push(` channel-group ${c.grupo} mode ${c.gmodo}`);
      if (c.portfast) L.push(" spanning-tree portfast");
      if (c.bpduguard) L.push(" spanning-tree bpduguard enable");
      if (!c.up) L.push(" shutdown");
      L.push("!");
    };
    for (const k of Object.keys(x.po).map(Number).sort()) bloque("Port-channel" + k, x.po[k]);
    for (const p of PUERTOS) bloque(p, x.puertos[p]);
    for (const [v, i] of Object.entries(x.svi)) { L.push(`interface Vlan${v}`, i.ip != null ? ` ip address ${aIp(i.ip)} ${aIp(i.mask)}` : " no ip address"); if (!i.up) L.push(" shutdown"); L.push("!"); }
    if (x.gw != null) L.push(`ip default-gateway ${aIp(x.gw)}`, "!");
  } else {
    for (const f of ifacesR(x)) {
      const i = ifR(x, f);
      L.push(`interface ${f}`);
      if (i.desc) L.push(` description ${i.desc}`);
      if (f.includes(".") && i.vlan != null) L.push(` encapsulation dot1Q ${i.vlan}${i.nativa ? " native" : ""}`);
      L.push(i.ip != null ? ` ip address ${aIp(i.ip)} ${aIp(i.mask)}` : " no ip address");
      if (i.aclIn != null) L.push(` ip access-group ${i.aclIn} in`);
      if (i.aclOut != null) L.push(` ip access-group ${i.aclOut} out`);
      if (i.nat) L.push(` ip nat ${i.nat}`);
      if (!i.up) L.push(" shutdown");
      L.push("!");
    }
    for (const z of x.nat) L.push(z.tipo === "static" ? `ip nat inside source static ${aIp(z.local)} ${aIp(z.global)}` : `ip nat inside source list ${z.acl} interface ${z.iface} overload`);
    for (const z of x.rutas) L.push(`ip route ${aIp(z.net)} ${aIp(z.mask)} ${z.nh != null ? aIp(z.nh) : z.iface}`);
    L.push("!");
    for (const [k, a] of Object.entries(x.acls)) {
      if (a.nombrada) { L.push(`ip access-list ${a.tipo === "std" ? "standard" : "extended"} ${k}`); for (const z of a.reglas) L.push(z.remark != null ? ` remark ${z.remark}` : ` ${z.texto}`); }
      else for (const z of a.reglas) L.push(z.remark != null ? `access-list ${k} remark ${z.remark}` : `access-list ${k} ${z.texto}`);
    }
  }
  L.push("!", "end");
  return L.join("\n");
}
function sinContadores(x) { // la configuración sin el estado de la sesión (modo del prompt, contadores, traducciones)
  const { modo, ctx, startup, tnat, vlans, ...resto } = x; // las VLAN viven en vlan.dat, fuera de la configuración
  return JSON.stringify(resto, (k, v) => (k === "hits" ? undefined : v));
}
function guardar(x) { x.startup = { estado: sinContadores(x) }; }
export function guardado(n, d) { const x = n[d]; return !!x.startup && x.startup.estado === sinContadores(x); }
export const startupTexto = (n, d) => { const x = n[d]; if (!x.startup) return null; const tmp = { ...structuredClone(x), ...JSON.parse(x.startup.estado) }; return runningConfig({ ...n, [d]: tmp }, d).replace("Current configuration:", "Startup configuration:"); };
function recargar(n, d) {
  const x = n[d], st = x.startup, base = d === "R1" ? nuevoRouter() : nuevoSwitch(d, x.mac);
  const vlans = x.tipo === "switch" ? x.vlans : null;
  for (const k of Object.keys(x)) delete x[k];
  Object.assign(x, base, st ? JSON.parse(st.estado) : {}, { modo: "user", ctx: null, startup: st });
  if (vlans) x.vlans = vlans; // vlan.dat sobrevive al reinicio
  if (x.tipo === "switch") for (const p of PUERTOS) if (x.puertos[p].ps) x.puertos[p].ps.macs = x.puertos[p].ps.macs.filter((m) => m.sticky || m.fija);
  if (x.tipo === "router") x.tnat = [];
}

/* ---------- PC ---------- */
function cmdPc(n, d, toks) {
  const pc = PCS[d], c = primera(toks[0], PAL.pc);
  if (c === "help" || toks[0] === "?") return "Comandos: " + AYUDA.pc;
  if (c === "ipconfig") return `\nFastEthernet0 Connection:\n   IPv4 Address. . . . . . . . . . : ${aIp(pc.ip)}\n   Subnet Mask . . . . . . . . . . : ${aIp(pc.mask)}\n   Default Gateway . . . . . . . . : ${aIp(pc.gw)}`;
  if (c === "ping") return cmdPing(n, d, toks.slice(1));
  return `'${toks[0]}' no se reconoce como un comando. Escribe help.`;
}
function cmdPing(n, d, t) {
  const ip = aInt(t[0]);
  if (ip == null) return "Usa: ping <dirección IP>";
  const r = ping(n, d, ip, true);
  if (r.ok) {
    n.hechos["ping:" + d + ">" + aIp(ip)] = true;
    if (PCS[d]) return `\nHaciendo ping a ${aIp(ip)} con 32 bytes de datos:\n` + "Respuesta desde " + aIp(ip) + ": bytes=32 tiempo<1ms TTL=" + (mismaRed(PCS[d].ip, ip, PCS[d].mask) ? 128 : 127) + "\n".repeat(1) + Array(3).fill("Respuesta desde " + aIp(ip) + ": bytes=32 tiempo<1ms TTL=" + (mismaRed(PCS[d].ip, ip, PCS[d].mask) ? 128 : 127)).join("\n") + `\n\nEstadísticas de ping para ${aIp(ip)}:\n    Paquetes: enviados = 4, recibidos = 4, perdidos = 0 (0% perdidos)${r.nat ? "\n(R1 tradujo tu dirección privada con NAT para salir a Internet)" : ""}`;
    return `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${aIp(ip)}, timeout is 2 seconds:\n!!!!!\nSuccess rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`;
  }
  const exp = `\n(Diagnóstico del simulador: falla la ${r.tramo || "ida"} porque ${r.motivo}.)`;
  if (PCS[d]) return `\nHaciendo ping a ${aIp(ip)} con 32 bytes de datos:\n` + Array(4).fill(r.acl ? "Respuesta desde " + aIp(PCS[d].gw) + ": Host de destino inaccesible." : "Tiempo de espera agotado para esta solicitud.").join("\n") + `\n\nEstadísticas de ping para ${aIp(ip)}:\n    Paquetes: enviados = 4, recibidos = 0, perdidos = 4 (100% perdidos)` + exp;
  return `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${aIp(ip)}, timeout is 2 seconds:\n${r.acl ? "U.U.U" : "....."}\nSuccess rate is 0 percent (0/5)` + exp;
}

/* ---------- Misiones ---------- */
const SWS = ["SW1", "SW2"];
const accesoOk = (n, sw, p, v) => n[sw].puertos[p].modo === "access" && n[sw].puertos[p].vlan === v;
const ok = (n, a, b) => ping(n, a, aInt(b)).ok;
export const MISIONES = [
  { t: "Crea las VLAN 10 (VENTAS) y 20 (TALLER) en los dos switches.", ok: (n) => SWS.every((s) => n[s].vlans[10] === "VENTAS" && n[s].vlans[20] === "TALLER"),
    pista: "En SW1 y luego en SW2:\nenable\nconfigure terminal\nvlan 10\n name VENTAS\nvlan 20\n name TALLER\nend\nshow vlan brief" },
  { t: "Pon los puertos de los PC en modo acceso: Fa0/1 en la VLAN 10 y Fa0/2 en la VLAN 20, en los dos switches.", ok: (n) => SWS.every((s) => accesoOk(n, s, "FastEthernet0/1", 10) && accesoOk(n, s, "FastEthernet0/2", 20)),
    pista: "interface fa0/1\n switchport mode access\n switchport access vlan 10\ninterface fa0/2\n switchport mode access\n switchport access vlan 20\n(repítelo en SW2)" },
  { t: "Convierte Gi0/1 y Gi0/2 en troncales 802.1Q entre los switches, solo con las VLAN 1, 10 y 20, y comprueba que PC1 llega a PC3.", ok: (n) => enlaces(n).length > 0 && enlaces(n).every((l) => modoEnlace(l) === "trunk") && SWS.every((s) => UPLINKS.every((g) => n[s].puertos[g].modo === "trunk" && JSON.stringify(n[s].puertos[g].permitidas) === "[1,10,20]")) && ok(n, "PC1", "192.168.10.13") && ok(n, "PC2", "192.168.20.14"),
    pista: "En los dos switches:\ninterface range gi0/1 - 2\n switchport mode trunk\n switchport trunk allowed vlan 1,10,20\nend\nshow interfaces trunk\nLuego, en la pestaña de PC1: ping 192.168.10.13" },
  { t: "Mira el árbol: ¿qué switch es la raíz de la VLAN 10 y qué puerto quedó bloqueado? Haz que SW1 sea la raíz de las VLAN 10 y 20 con Rapid PVST+ en los dos switches.", ok: (n) => SWS.every((s) => n[s].stp.modo === "rapid-pvst") && [10, 20].every((v) => raiz(n, "SW1", v) === "SW1" && raiz(n, "SW2", v) === "SW1"),
    pista: "Primero mira: show spanning-tree vlan 10 (en SW2 verás «This bridge is the root»).\nEn SW1 y SW2:\nspanning-tree mode rapid-pvst\nSolo en SW1:\nspanning-tree vlan 10,20 root primary\nVuelve a mirar: show spanning-tree vlan 10" },
  { t: "Agrupa Gi0/1 y Gi0/2 en un EtherChannel LACP (Port-channel 1) para usar los dos enlaces a la vez, y deja el Port-channel como troncal.", ok: (n) => { const ec = etherchannel(n); return ec.ok && ec.miembros.length === 2 && SWS.every((s) => ["active", "passive"].includes(n[s].puertos["GigabitEthernet0/1"].gmodo)) && enlaces(n).every((l) => !l.po || modoEnlace(l) === "trunk") && ok(n, "PC1", "192.168.10.13"); },
    pista: "En SW1:\ninterface range gi0/1 - 2\n channel-group 1 mode active\ninterface port-channel 1\n switchport mode trunk\n switchport trunk allowed vlan 1,10,20\nEn SW2 igual (puede ser mode passive).\nVerifica: show etherchannel summary  →  Po1(SU) con Gi0/1(P) y Gi0/2(P)" },
  { t: "Activa PortFast y BPDU Guard en los puertos de los PC (Fa0/1 y Fa0/2) de los dos switches.", ok: (n) => SWS.every((s) => ["FastEthernet0/1", "FastEthernet0/2"].every((p) => n[s].puertos[p].portfast && n[s].puertos[p].bpduguard)),
    pista: "interface range fa0/1 - 2\n spanning-tree portfast\n spanning-tree bpduguard enable\n(en los dos switches)" },
  { t: "Router en un palo: SW1 Fa0/24 como troncal hacia R1, y en R1 las subinterfaces G0/0.10 (192.168.10.1/24) y G0/0.20 (192.168.20.1/24). Prueba ping de PC1 a PC4.", ok: (n) => !!mapaR1(n)[10] && !!mapaR1(n)[20] && ok(n, "PC1", "192.168.20.1") && ok(n, "PC4", "192.168.10.1") && (n.hechos["ping:PC1>192.168.20.14"] || ok(n, "PC1", "192.168.20.14")),
    pista: "En SW1:\ninterface fa0/24\n switchport mode trunk\nEn R1:\nenable\nconf t\ninterface g0/0\n no shutdown\ninterface g0/0.10\n encapsulation dot1Q 10\n ip address 192.168.10.1 255.255.255.0\ninterface g0/0.20\n encapsulation dot1Q 20\n ip address 192.168.20.1 255.255.255.0\nend\nshow ip route" },
  { t: "Salida a Internet con PAT: R1 G0/1 = 203.0.113.2/30, ruta por defecto al ISP (203.0.113.1) y NAT con sobrecarga para las dos VLAN. Comprueba ping de PC1 a 8.8.8.8.", ok: (n) => ok(n, "PC1", "8.8.8.8") && ok(n, "PC4", "8.8.8.8") && n.R1.nat.some((x) => x.tipo === "list"),
    pista: "En R1 (config):\ninterface g0/1\n ip address 203.0.113.2 255.255.255.252\n no shutdown\n ip nat outside\ninterface g0/0.10\n ip nat inside\ninterface g0/0.20\n ip nat inside\nexit\nip route 0.0.0.0 0.0.0.0 203.0.113.1\naccess-list 1 permit 192.168.0.0 0.0.255.255\nip nat inside source list 1 interface g0/1 overload\ndo show ip nat translations   (después del ping)" },
  { t: "ACL: impide que la VLAN 20 llegue a la VLAN 10 sin quitarle Internet (PC2 ya no llega a PC1, pero sí a 8.8.8.8; PC1 sigue llegando a PC3).", ok: (n) => !ok(n, "PC2", "192.168.10.11") && !ok(n, "PC4", "192.168.10.13") && ok(n, "PC2", "8.8.8.8") && ok(n, "PC1", "192.168.10.13") && ok(n, "PC1", "8.8.8.8"),
    pista: "Una ACL estándar se pone cerca del destino. En R1:\naccess-list 10 deny 192.168.20.0 0.0.0.255\naccess-list 10 permit any\ninterface g0/0.10\n ip access-group 10 out\nPrueba en PC2: ping 192.168.10.11 y ping 8.8.8.8\nVerifica: show access-lists (verás los contadores de coincidencias)" },
  { t: "Seguridad de puertos en SW1 Fa0/1: máximo 1 MAC, sticky y violación shutdown. Conecta el portátil extraño, mira cómo se apaga el puerto, desconéctalo y recupera el puerto.", ok: (n) => { const c = n.SW1.puertos["FastEthernet0/1"]; return !!c.ps && !c.ps.apagada && c.ps.sticky && c.ps.max === 1 && c.ps.viol === "shutdown" && !!n.hechos.violacion && !n.intruso && !c.err && !!n.hechos.recuperado && ok(n, "PC1", "192.168.10.13"); },
    pista: "En SW1:\ninterface fa0/1\n switchport port-security\n switchport port-security maximum 1\n switchport port-security mac-address sticky\n switchport port-security violation shutdown\nPulsa «Conectar portátil extraño» y mira show port-security interface fa0/1 (Secure-shutdown).\nPulsa «Desconectar» y recupera el puerto:\ninterface fa0/1\n shutdown\n no shutdown" },
  { t: "Gestión: crea la SVI Vlan 10 en SW2 con 192.168.10.2/24 y su puerta de enlace 192.168.10.1, y comprueba que PC1 llega a SW2.", ok: (n) => ok(n, "PC1", "192.168.10.2") && n.SW2.gw === aInt("192.168.10.1"),
    pista: "En SW2:\ninterface vlan 10\n ip address 192.168.10.2 255.255.255.0\n no shutdown\nexit\nip default-gateway 192.168.10.1\nEn PC1: ping 192.168.10.2" },
  { t: "Guarda la configuración en SW1, SW2 y R1.", ok: (n) => ["SW1", "SW2", "R1"].every((d) => guardado(n, d)),
    pista: "En cada equipo (modo privilegiado):\ncopy running-config startup-config\n(o write memory)" },
];
