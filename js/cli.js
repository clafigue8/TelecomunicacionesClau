// Simulador de línea de comandos de routers con sintaxis estilo Cisco IOS (lógica pura, sin DOM).
// Topología fija:  PC1 ── G0/0 [R1] S0/0/0 ════ S0/0/0 [R2] G0/0 ── PC2
// Calcula de verdad las tablas de rutas (conectadas, estáticas y OSPF de área única) y simula
// el ping salto a salto, a la ida y a la vuelta.

/* ---------- Direcciones IPv4 ---------- */
export const aInt = (s) => {
  const p = String(s).split(".");
  if (p.length !== 4 || p.some((x) => !/^\d{1,3}$/.test(x) || +x > 255)) return null;
  return p.reduce((a, x) => a * 256 + +x, 0);
};
export const aIp = (n) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join(".");
const esMascara = (m) => { if (m == null) return false; const inv = 4294967295 - m; return ((inv + 1) & inv) === 0 || inv === 4294967295; };
const prefijo = (m) => { let n = 0; for (let b = 31; b >= 0; b--) if (Math.floor(m / 2 ** b) % 2) n++; else break; return n; };
const red = (ip, m) => Number((BigInt(ip) & BigInt(m)) >> 0n);
const mismaRed = (a, b, m) => red(a, m) === red(b, m);
const cubre = (ip, base, wild) => Number((BigInt(ip) & ~BigInt(wild) & 0xffffffffn)) === Number(BigInt(base) & ~BigInt(wild) & 0xffffffffn);

/* ---------- Estado inicial ---------- */
const IFACES = ["GigabitEthernet0/0", "GigabitEthernet0/1", "Serial0/0/0"];
const nuevoRouter = (nombre) => ({
  tipo: "router", nombre, hostname: "Router", modo: "user", iface: null,
  ifs: Object.fromEntries(IFACES.map((n) => [n, { ip: null, mask: null, up: false, desc: "" }])),
  rutas: [], ospf: null, secret: null, startup: null,
});
export const PCS = {
  PC1: { tipo: "pc", nombre: "PC1", ip: aInt("192.168.1.10"), mask: aInt("255.255.255.0"), gw: aInt("192.168.1.1"), router: "R1" },
  PC2: { tipo: "pc", nombre: "PC2", ip: aInt("192.168.2.10"), mask: aInt("255.255.255.0"), gw: aInt("192.168.2.1"), router: "R2" },
};
export function crearRed() {
  return { R1: nuevoRouter("R1"), R2: nuevoRouter("R2"), PC1: { ...PCS.PC1 }, PC2: { ...PCS.PC2 }, hechos: {} };
}
const otro = (r) => (r === "R1" ? "R2" : "R1");

/* ---------- Estado de las interfaces ---------- */
// Línea arriba: G0/0 tiene un PC conectado; G0/1 no tiene cable; el serie necesita los dos extremos encendidos.
export function estado(n, nombre, iface) {
  const r = n[nombre], i = r.ifs[iface];
  if (!i.up) return ["administratively down", "down"];
  if (iface === "GigabitEthernet0/1") return ["up", "down"];
  if (iface === "Serial0/0/0") return n[otro(nombre)].ifs["Serial0/0/0"].up ? ["up", "up"] : ["up", "down"];
  return ["up", "up"];
}
const operativa = (n, r, f) => n[r].ifs[f].ip != null && estado(n, r, f)[1] === "up";

/* ---------- Tablas de rutas ---------- */
function conectadas(n, r) {
  return IFACES.filter((f) => operativa(n, r, f)).map((f) => ({ t: "C", net: red(n[r].ifs[f].ip, n[r].ifs[f].mask), mask: n[r].ifs[f].mask, iface: f, ad: 0, met: 0 }));
}
export function vecinoOspf(n, r) {
  const a = n[r], b = n[otro(r)], f = "Serial0/0/0";
  if (!a.ospf || !b.ospf || !operativa(n, r, f) || !operativa(n, otro(r), f)) return null;
  const ia = a.ifs[f], ib = b.ifs[f];
  if (!mismaRed(ia.ip, ib.ip, ia.mask) || ia.mask !== ib.mask) return null;
  const area = (x, ip) => x.ospf.redes.find((w) => cubre(ip, w.base, w.wild))?.area;
  const aa = area(a, ia.ip), ab = area(b, ib.ip);
  if (aa == null || ab == null || aa !== ab) return null;
  return { id: ib.ip, ip: ib.ip, area: aa };
}
export function tabla(n, r) {
  const con = conectadas(n, r), out = [...con];
  const viaConectada = (nh) => con.find((c) => mismaRed(nh, c.net, c.mask));
  for (const s of n[r].rutas) {
    if (s.iface) { if (operativa(n, r, s.iface)) out.push({ t: "S", net: s.net, mask: s.mask, iface: s.iface, ad: 1, met: 0 }); continue; }
    const c = viaConectada(s.nh);
    if (c) out.push({ t: "S", net: s.net, mask: s.mask, nh: s.nh, iface: c.iface, ad: 1, met: 0 });
  }
  const v = vecinoOspf(n, r);
  if (v) {
    const o = otro(r), b = n[o];
    for (const f of IFACES) {
      if (!operativa(n, o, f) || !b.ospf.redes.some((w) => cubre(b.ifs[f].ip, w.base, w.wild))) continue;
      const net = red(b.ifs[f].ip, b.ifs[f].mask), mask = b.ifs[f].mask;
      if (con.some((c) => c.net === net && c.mask === mask)) continue;
      out.push({ t: "O", net, mask, nh: v.ip, iface: "Serial0/0/0", ad: 110, met: 64 + (f === "Serial0/0/0" ? 64 : 1) });
    }
  }
  // por prefijo gana la menor distancia administrativa
  const mejor = {};
  for (const x of out) { const k = x.net + "/" + x.mask; if (!mejor[k] || x.ad < mejor[k].ad) mejor[k] = x; }
  return Object.values(mejor).sort((a, b) => a.net - b.net || b.mask - a.mask);
}
const buscar = (n, r, ip) => tabla(n, r).filter((x) => mismaRed(ip, x.net, x.mask)).sort((a, b) => b.mask - a.mask)[0] || null;

/* ---------- Envío de paquetes ---------- */
// Devuelve el nombre del equipo que tiene la IP, o null si el paquete se pierde. Cuenta los saltos.
function propia(n, d, ip) {
  if (n[d].tipo === "pc") return n[d].ip === ip;
  return IFACES.some((f) => n[d].ifs[f].ip === ip && estado(n, d, f)[0] === "up");
}
function enSegmento(n, r, iface, ip) {
  // ¿Quién responde a esta IP al otro lado de la interfaz?
  if (iface === "GigabitEthernet0/0") { const pc = r === "R1" ? "PC1" : "PC2"; return n[pc].ip === ip ? pc : null; }
  if (iface === "Serial0/0/0") { const o = otro(r); return n[o].ifs[iface].ip === ip && operativa(n, o, iface) ? o : null; }
  return null;
}
export function entregar(n, desde, ip) {
  let d = desde;
  for (let ttl = 0; ttl < 10; ttl++) {
    if (propia(n, d, ip)) return d;
    if (n[d].tipo === "pc") {
      const pc = n[d], r = pc.router, g = n[r].ifs["GigabitEthernet0/0"];
      if (mismaRed(ip, pc.ip, pc.mask)) return null; // la otra LAN no comparte segmento
      if (g.ip !== pc.gw || !operativa(n, r, "GigabitEthernet0/0") || !mismaRed(pc.ip, g.ip, g.mask)) return null;
      d = r; continue;
    }
    const ruta = buscar(n, d, ip);
    if (!ruta) return null;
    if (ruta.t === "C") return enSegmento(n, d, ruta.iface, ip);
    const sig = ruta.nh != null ? enSegmento(n, d, ruta.iface, ruta.nh) : ruta.iface === "Serial0/0/0" && operativa(n, otro(d), "Serial0/0/0") ? otro(d) : null;
    if (!sig) return null;
    // el router siguiente solo acepta el paquete si la interfaz de entrada está en la misma red
    d = sig;
  }
  return null;
}
function origenDe(n, d, ip) {
  if (n[d].tipo === "pc") return n[d].ip;
  if (propia(n, d, ip)) return ip;
  const ruta = buscar(n, d, ip);
  return ruta ? n[d].ifs[ruta.iface].ip : null;
}
export function ping(n, desde, ip) {
  const src = origenDe(n, desde, ip);
  if (src == null) return { ok: false, motivo: "sin ruta" };
  const dst = entregar(n, desde, ip);
  if (!dst) return { ok: false, motivo: "ida" };
  const vuelta = entregar(n, dst, src);
  return vuelta === desde ? { ok: true } : { ok: false, motivo: "vuelta" };
}

/* ---------- Intérprete de comandos ---------- */
const PALABRAS = {
  user: ["enable", "exit", "logout", "ping", "show", "traceroute", "help"],
  priv: ["configure", "copy", "disable", "end", "exit", "help", "ping", "show", "traceroute", "write", "reload", "clear"],
  config: ["hostname", "interface", "ip", "no", "router", "exit", "end", "do", "enable", "banner", "line", "service", "help"],
  if: ["ip", "no", "shutdown", "description", "exit", "end", "interface", "clock", "bandwidth", "do", "help"],
  router: ["network", "no", "exit", "end", "router-id", "passive-interface", "auto-cost", "do", "help"],
  pc: ["ping", "ipconfig", "help", "tracert"],
};
const AYUDA = {
  user: "enable · show ip route · ping <ip> · exit",
  priv: "configure terminal · show running-config · show ip interface brief · show ip route · show ip ospf neighbor · ping <ip> · copy running-config startup-config · disable",
  config: "hostname <nombre> · interface <g0/0 | g0/1 | s0/0/0> · ip route <red> <máscara> <siguiente salto | interfaz> · router ospf <id> · end · exit · do <comando>",
  if: "ip address <ip> <máscara> · no shutdown · shutdown · description <texto> · exit · end",
  router: "network <red> <wildcard> area <n> · exit · end",
  pc: "ipconfig · ping <ip>",
};
const es = (t, w, min = 1) => !!t && t.length >= min && w.startsWith(t.toLowerCase());
function primera(tok, modo) {
  const t = tok.toLowerCase(), c = PALABRAS[modo].filter((w) => w.startsWith(t));
  if (c.includes(t)) return t;
  return c.length === 1 ? c[0] : c.length > 1 ? "?ambiguo" : null;
}
export function nombreIface(s) {
  const m = String(s).toLowerCase().replace(/\s+/g, "").match(/^(g|gi|gig|giga|gigabit|gigabitethernet|s|se|ser|seri|serial)(\d+\/\d+(?:\/\d+)?)$/);
  if (!m) return null;
  const n = (m[1][0] === "g" ? "GigabitEthernet" : "Serial") + m[2];
  return IFACES.includes(n) ? n : null;
}
export function indicador(n, d) {
  const x = n[d];
  if (x.tipo === "pc") return "C:\\>";
  return x.hostname + { user: ">", priv: "#", config: "(config)#", if: "(config-if)#", router: "(config-router)#" }[x.modo];
}
const corto = (f) => f.replace("GigabitEthernet", "G").replace("Serial", "S");

/** Ejecuta una línea en el equipo d. Devuelve el texto de salida. Modifica n. */
export function ejecutar(n, d, linea) {
  const x = n[d], toks = linea.trim().split(/\s+/).filter(Boolean);
  if (!toks.length) return "";
  if (toks[0] === "?" || toks[toks.length - 1] === "?") return "Comandos disponibles: " + AYUDA[x.tipo === "pc" ? "pc" : x.modo];
  if (x.tipo === "pc") return cmdPc(n, d, toks);
  const modo = x.modo;
  if (toks[0].toLowerCase() === "do" && ["config", "if", "router"].includes(modo)) {
    const prev = x.modo; x.modo = "priv"; const out = ejecutar(n, d, toks.slice(1).join(" ")); x.modo = prev; return out;
  }
  const c = primera(toks[0], modo);
  if (c === "?ambiguo") return `% Ambiguous command:  "${linea.trim()}"`;
  if (!c && modo === "user" && primera(toks[0], "priv") && primera(toks[0], "priv") !== "?ambiguo") return "% Este comando requiere el modo privilegiado: escribe enable.";
  if (!c && modo === "priv" && primera(toks[0], "config") && !["?ambiguo", "do"].includes(primera(toks[0], "config"))) return "% Ese comando es de configuración: entra primero con configure terminal.";
  if (!c) return invalido(linea, toks[0]);
  if (c === "help") return "Comandos disponibles: " + AYUDA[modo];
  const t = toks.slice(1);
  switch (modo) {
    case "user":
    case "priv":
      if (c === "enable") { x.modo = "priv"; n.hechos.enable = true; return ""; }
      if (c === "disable") { x.modo = "user"; return ""; }
      if (c === "exit" || c === "logout") { x.modo = "user"; return "\n" + x.hostname + " con0 is now available\n\nPress RETURN to get started."; }
      if (c === "end") return "";
      if (c === "show") return show(n, d, t, linea);
      if (c === "ping") return cmdPing(n, d, t);
      if (c === "traceroute") return "% traceroute no está disponible en este simulador: usa ping.";
      if (modo === "user") return "% Este comando requiere el modo privilegiado: escribe enable.";
      if (c === "configure") { if (t.length && !es(t[0], "terminal")) return invalido(linea, t[0]); x.modo = "config"; n.hechos.config = true; return "Enter configuration commands, one per line.  End with CNTL/Z."; }
      if (c === "copy") {
        if (es(t[0], "running-config", 3) && es(t[1], "startup-config", 3)) { x.startup = runningConfig(x); return "Destination filename [startup-config]? \nBuilding configuration...\n[OK]"; }
        return "% Usa: copy running-config startup-config";
      }
      if (c === "write") { x.startup = runningConfig(x); return "Building configuration...\n[OK]"; }
      if (c === "reload") { cargarStartup(x); return "Proceed with reload? [confirm]\n\n*** El router se ha reiniciado: solo conserva lo que guardaste. ***\n\nPress RETURN to get started."; }
      if (c === "clear") return "";
      break;
    case "config":
      if (c === "end") { x.modo = "priv"; return ""; }
      if (c === "exit") { x.modo = "priv"; return ""; }
      if (c === "hostname") { if (!t[0] || !/^[A-Za-z][\w-]{0,62}$/.test(t[0])) return "% Nombre no válido: empieza por una letra, sin espacios."; x.hostname = t[0]; return ""; }
      if (c === "interface") { const f = nombreIface(t.join("")); if (!f) return "% Interfaz no válida. En este router hay: G0/0, G0/1 y S0/0/0."; x.iface = f; x.modo = "if"; return ""; }
      if (c === "router") { if (!es(t[0], "ospf", 2) || !/^\d+$/.test(t[1] || "")) return "% Usa: router ospf <número de proceso>"; x.ospf = x.ospf && x.ospf.pid === +t[1] ? x.ospf : { pid: +t[1], redes: [] }; x.modo = "router"; return ""; }
      if (c === "ip") {
        if (!es(t[0], "route", 2)) return invalido(linea, t[0]);
        return rutaEstatica(x, t.slice(1), false);
      }
      if (c === "no") {
        if (es(t[0], "ip") && es(t[1], "route", 2)) return rutaEstatica(x, t.slice(2), true);
        if (es(t[0], "router") && es(t[1], "ospf", 2)) { x.ospf = null; return ""; }
        if (es(t[0], "hostname")) { x.hostname = "Router"; return ""; }
        return invalido(linea, t[0] || "no");
      }
      if (c === "enable") { if (es(t[0], "secret") && t[1]) { x.secret = t[1]; return ""; } return "% Usa: enable secret <contraseña>"; }
      if (["banner", "line", "service"].includes(c)) return "% Comando aceptado, pero este simulador no lo modela.";
      break;
    case "if": {
      const i = x.ifs[x.iface];
      if (c === "end") { x.modo = "priv"; x.iface = null; return ""; }
      if (c === "exit") { x.modo = "config"; x.iface = null; return ""; }
      if (c === "interface") { const f = nombreIface(t.join("")); if (!f) return "% Interfaz no válida. En este router hay: G0/0, G0/1 y S0/0/0."; x.iface = f; return ""; }
      if (c === "shutdown") { i.up = false; return `%LINK-5-CHANGED: Interface ${x.iface}, changed state to administratively down`; }
      if (c === "description") { i.desc = t.join(" "); return ""; }
      if (c === "clock" || c === "bandwidth") return "";
      if (c === "ip") {
        if (!es(t[0], "address", 3)) return invalido(linea, t[0]);
        const ip = aInt(t[1]), m = aInt(t[2]);
        if (ip == null || m == null) return "% Usa: ip address <ip> <máscara>, por ejemplo ip address 192.168.1.1 255.255.255.0";
        if (!esMascara(m) || prefijo(m) < 8 || prefijo(m) > 30) return "% Máscara no válida";
        if (red(ip, m) === ip || red(ip, m) + (4294967295 - m) === ip) return "% Esa es la dirección de red o de broadcast: no se puede asignar a una interfaz.";
        const choque = IFACES.find((f) => f !== x.iface && x.ifs[f].ip != null && mismaRed(ip, x.ifs[f].ip, Math.min(m, x.ifs[f].mask)));
        if (choque) return `% ${red(ip, m) === red(x.ifs[choque].ip, x.ifs[choque].mask) ? aIp(red(ip, m)) : "La red"} overlaps with ${choque}`;
        i.ip = ip; i.mask = m; return "";
      }
      if (c === "no") {
        if (es(t[0], "shutdown", 2)) {
          if (i.up) return "";
          i.up = true;
          const [, lin] = estado(n, d, x.iface);
          return `%LINK-5-CHANGED: Interface ${x.iface}, changed state to up` + (lin === "up" ? `\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${x.iface}, changed state to up` : "");
        }
        if (es(t[0], "ip") && es(t[1], "address", 3)) { i.ip = null; i.mask = null; return ""; }
        if (es(t[0], "description")) { i.desc = ""; return ""; }
        return invalido(linea, t[0] || "no");
      }
      break;
    }
    case "router":
      if (c === "end") { x.modo = "priv"; return ""; }
      if (c === "exit") { x.modo = "config"; return ""; }
      if (c === "network" || (c === "no" && es(t[0], "network"))) {
        const a = c === "no" ? t.slice(1) : t, base = aInt(a[0]), wild = aInt(a[1]);
        if (base == null || wild == null || !es(a[2], "area") || !/^\d+$/.test(a[3] || "")) return "% Usa: network <red> <wildcard> area <número>, por ejemplo network 10.0.12.0 0.0.0.3 area 0";
        if (!esMascara(4294967295 - wild)) return "% Máscara comodín no válida: debe ser 255.255.255.255 menos una máscara (por ejemplo 0.0.0.255).";
        const k = (w) => w.base === base && w.wild === wild;
        if (c === "no") { x.ospf.redes = x.ospf.redes.filter((w) => !k(w)); return ""; }
        if (!x.ospf.redes.some(k)) x.ospf.redes.push({ base, wild, area: +a[3] });
        const antes = !!n.hechos["ospfAdj_" + d];
        const v = vecinoOspf(n, d);
        if (v && !antes) { n.hechos["ospfAdj_" + d] = true; return `%OSPF-5-ADJCHG: Process ${x.ospf.pid}, Nbr ${aIp(v.id)} on Serial0/0/0 from LOADING to FULL, Loading Done`; }
        return "";
      }
      if (["router-id", "passive-interface", "auto-cost"].includes(c)) return "";
      break;
  }
  return invalido(linea, toks[0]);
}
function invalido(linea, tok) {
  return `% Invalid input detected: «${tok}» no se entiende en este modo. Escribe ? para ver los comandos.`;
}
function rutaEstatica(x, a, quitar) {
  const net = aInt(a[0]), m = aInt(a[1]);
  if (net == null || m == null || !esMascara(m) || !a[2]) return "% Usa: ip route <red> <máscara> <siguiente salto o interfaz>, por ejemplo ip route 192.168.2.0 255.255.255.0 10.0.12.2";
  if (red(net, m) !== net) return "%Inconsistent address and mask";
  const nh = aInt(a[2]), iface = nh == null ? nombreIface(a.slice(2).join("")) : null;
  if (nh == null && !iface) return "% Siguiente salto o interfaz no válidos.";
  const k = (r) => r.net === net && r.mask === m && r.nh === (nh ?? undefined) && r.iface === (iface ?? undefined);
  if (quitar) { x.rutas = x.rutas.filter((r) => !k(r)); return ""; }
  if (!x.rutas.some(k)) x.rutas.push(nh != null ? { net, mask: m, nh } : { net, mask: m, iface });
  return "";
}

/* ---------- show ---------- */
function show(n, d, t, linea) {
  const x = n[d];
  if (!t.length) return "% Incomplete command.";
  if (es(t[0], "running-config", 2)) return x.modo === "user" ? "% Necesitas el modo privilegiado (enable)." : runningConfig(x);
  if (es(t[0], "startup-config", 2)) return x.startup || "startup-config is not present";
  if (es(t[0], "version", 2)) return "Simulador NetLab2.0 de router con sintaxis estilo IOS · 3 interfaces (2 Gigabit Ethernet, 1 serie)";
  if (es(t[0], "ip")) {
    if (es(t[1], "interface", 3) && es(t[2], "brief", 2)) return brief(n, d);
    if (es(t[1], "route", 2)) return showRoute(n, d);
    if (es(t[1], "ospf", 2) && es(t[2], "neighbor", 3)) {
      const v = vecinoOspf(n, d);
      return "Neighbor ID     Pri   State           Dead Time   Address         Interface\n" + (v ? `${aIp(v.id).padEnd(15)} 0     FULL/  -        00:00:35    ${aIp(v.ip).padEnd(15)} Serial0/0/0` : "");
    }
    if (es(t[1], "protocols", 2)) return x.ospf ? `Routing Protocol is "ospf ${x.ospf.pid}"\n  Routing for Networks:\n` + x.ospf.redes.map((w) => `    ${aIp(w.base)} ${aIp(w.wild)} area ${w.area}`).join("\n") : "";
  }
  if (es(t[0], "interfaces", 2)) return IFACES.map((f) => { const [a, l] = estado(n, d, f), i = x.ifs[f]; return `${f} is ${a}, line protocol is ${l}\n  Internet address is ${i.ip != null ? aIp(i.ip) + "/" + prefijo(i.mask) : "unassigned"}`; }).join("\n");
  return invalido(linea, t[0]);
}
function brief(n, d) {
  const x = n[d];
  return "Interface              IP-Address      OK? Method Status                Protocol\n" +
    IFACES.map((f) => { const [a, l] = estado(n, d, f), ip = x.ifs[f].ip; return `${f.padEnd(23)}${(ip != null ? aIp(ip) : "unassigned").padEnd(16)}YES ${ip != null ? "manual" : "unset "} ${a.padEnd(22)}${l}`; }).join("\n");
}
function showRoute(n, d) {
  const rs = tabla(n, d), def = rs.find((r) => r.net === 0 && r.mask === 0);
  const lin = [];
  for (const r of rs) {
    const pre = `${aIp(r.net)}/${prefijo(r.mask)}`;
    if (r.t === "C") { lin.push(`C        ${pre} is directly connected, ${r.iface}`); lin.push(`L        ${aIp(n[d].ifs[r.iface].ip)}/32 is directly connected, ${r.iface}`); }
    else if (r.t === "S") lin.push(`S${r.mask === 0 ? "*" : " "}       ${pre} ${r.nh != null ? `[1/0] via ${aIp(r.nh)}` : `is directly connected, ${r.iface}`}`);
    else lin.push(`O        ${pre} [110/${r.met}] via ${aIp(r.nh)}, 00:00:12, ${r.iface}`);
  }
  return "Codes: L - local, C - connected, S - static, O - OSPF, * - candidate default\n\n" +
    (def ? `Gateway of last resort is ${def.nh != null ? aIp(def.nh) : "0.0.0.0"} to network 0.0.0.0\n\n` : "Gateway of last resort is not set\n\n") + (lin.join("\n") || "(tabla vacía: ninguna interfaz está operativa)");
}
export function runningConfig(x) {
  const L = ["Building configuration...", "", "Current configuration:", "!", `hostname ${x.hostname}`, "!"];
  if (x.secret) L.push("enable secret 5 $1$mERr$**********", "!");
  for (const f of IFACES) {
    const i = x.ifs[f];
    L.push(`interface ${f}`);
    if (i.desc) L.push(` description ${i.desc}`);
    L.push(i.ip != null ? ` ip address ${aIp(i.ip)} ${aIp(i.mask)}` : " no ip address");
    if (!i.up) L.push(" shutdown");
    L.push("!");
  }
  if (x.ospf) { L.push(`router ospf ${x.ospf.pid}`); for (const w of x.ospf.redes) L.push(` network ${aIp(w.base)} ${aIp(w.wild)} area ${w.area}`); L.push("!"); }
  for (const r of x.rutas) L.push(`ip route ${aIp(r.net)} ${aIp(r.mask)} ${r.nh != null ? aIp(r.nh) : r.iface}`);
  L.push("!", "end");
  return L.join("\n");
}
// Clave estable de la configuración, para saber si está guardada.
const firma = (x) => runningConfig(x).split("\n").slice(3).join("\n");
export const guardado = (x) => !!x.startup && x.startup.split("\n").slice(3).join("\n") === firma(x);
// reload: el router vuelve a arrancar solo con lo guardado en la startup-config.
function cargarStartup(x) {
  const txt = x.startup;
  Object.assign(x, nuevoRouter(x.nombre), { startup: txt, modo: "user" });
  if (!txt) return;
  let ifc = null, ospf = false;
  for (const l of txt.split("\n")) {
    let m;
    if ((m = l.match(/^hostname (\S+)/))) x.hostname = m[1];
    else if ((m = l.match(/^interface (\S+)/))) { ifc = x.ifs[m[1]]; ospf = false; }
    else if ((m = l.match(/^ ip address (\S+) (\S+)/)) && ifc) { ifc.ip = aInt(m[1]); ifc.mask = aInt(m[2]); ifc.up = true; }
    else if (/^ no ip address/.test(l) && ifc) ifc.up = true;
    else if (/^ shutdown/.test(l) && ifc) ifc.up = false;
    else if ((m = l.match(/^ description (.*)/)) && ifc) ifc.desc = m[1];
    else if ((m = l.match(/^router ospf (\d+)/))) { x.ospf = { pid: +m[1], redes: [] }; ospf = true; ifc = null; }
    else if ((m = l.match(/^ network (\S+) (\S+) area (\d+)/)) && ospf) x.ospf.redes.push({ base: aInt(m[1]), wild: aInt(m[2]), area: +m[3] });
    else if ((m = l.match(/^ip route (\S+) (\S+) (\S+)/))) { const nh = aInt(m[3]); x.rutas.push(nh != null ? { net: aInt(m[1]), mask: aInt(m[2]), nh } : { net: aInt(m[1]), mask: aInt(m[2]), iface: m[3] }); }
    else if (/^enable secret/.test(l)) x.secret = "guardada";
  }
}

/* ---------- PC ---------- */
function cmdPc(n, d, toks) {
  const pc = n[d], c = primera(toks[0], "pc");
  if (c === "ipconfig") return `\nFastEthernet0 Connection:\n   IPv4 Address. . . . . . . . . . : ${aIp(pc.ip)}\n   Subnet Mask . . . . . . . . . . : ${aIp(pc.mask)}\n   Default Gateway . . . . . . . . : ${aIp(pc.gw)}`;
  if (c === "ping") {
    const ip = aInt(toks[1]);
    if (ip == null) return "Usa: ping <dirección IP>";
    const r = ping(n, d, ip);
    if (r.ok && d === "PC1" && ip === n.PC2.ip) n.hechos.pingPC = true;
    return `\nHaciendo ping a ${aIp(ip)} con 32 bytes de datos:\n` + (r.ok ? Array(4).fill(`Respuesta desde ${aIp(ip)}: bytes=32 tiempo=2ms TTL=126`).join("\n") + `\n\nEstadísticas de ping para ${aIp(ip)}:\n    Paquetes: enviados = 4, recibidos = 4, perdidos = 0 (0 % perdidos)` : Array(4).fill("Tiempo de espera agotado para esta solicitud.").join("\n") + `\n\nEstadísticas de ping para ${aIp(ip)}:\n    Paquetes: enviados = 4, recibidos = 0, perdidos = 4 (100 % perdidos)`);
  }
  if (c === "tracert") return "Usa ping en este simulador.";
  if (c === "help") return "Comandos disponibles: " + AYUDA.pc;
  return `"${toks[0]}" no se reconoce como un comando. Prueba: ${AYUDA.pc}`;
}
function cmdPing(n, d, t) {
  const ip = aInt(t[0]);
  if (ip == null) return "% Usa: ping <dirección IP>";
  const r = ping(n, d, ip);
  return `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${aIp(ip)}, timeout is 2 seconds:\n` + (r.ok ? "!!!!!\nSuccess rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms" : ".....\nSuccess rate is 0 percent (0/5)");
}

/* ---------- Misiones ---------- */
const ifOk = (n, r, f, ip, m) => n[r].ifs[f].ip === aInt(ip) && n[r].ifs[f].mask === aInt(m) && estado(n, r, f)[1] === "up";
export const MISIONES = [
  { t: "Entra al modo privilegiado y después al de configuración global en un router.", ok: (n) => !!n.hechos.config,
    pista: "enable\nconfigure terminal   (o abreviado: conf t)" },
  { t: "Pon nombre a los routers: R1 y R2 (cambia de router con las pestañas).", ok: (n) => n.R1.hostname === "R1" && n.R2.hostname === "R2",
    pista: "En el router de la izquierda:\nhostname R1\nEn el de la derecha:\nhostname R2" },
  { t: "R1: configura y enciende G0/0 con 192.168.1.1/24 (la puerta de enlace de PC1).", ok: (n) => ifOk(n, "R1", "GigabitEthernet0/0", "192.168.1.1", "255.255.255.0"),
    pista: "interface g0/0\nip address 192.168.1.1 255.255.255.0\nno shutdown\nexit" },
  { t: "Levanta el enlace serie: R1 S0/0/0 = 10.0.12.1/30 y R2 S0/0/0 = 10.0.12.2/30.", ok: (n) => ifOk(n, "R1", "Serial0/0/0", "10.0.12.1", "255.255.255.252") && ifOk(n, "R2", "Serial0/0/0", "10.0.12.2", "255.255.255.252"),
    pista: "En R1:\ninterface s0/0/0\nip address 10.0.12.1 255.255.255.252\nno shutdown\nEn R2, lo mismo con 10.0.12.2" },
  { t: "R2: configura y enciende G0/0 con 192.168.2.1/24 (la puerta de enlace de PC2).", ok: (n) => ifOk(n, "R2", "GigabitEthernet0/0", "192.168.2.1", "255.255.255.0"),
    pista: "En R2:\ninterface g0/0\nip address 192.168.2.1 255.255.255.0\nno shutdown" },
  { t: "Haz que cada router conozca la LAN remota con rutas estáticas (en los dos sentidos).", ok: (n) => n.R1.rutas.length > 0 && n.R2.rutas.length > 0 && ping(n, "PC1", n.PC2.ip).ok,
    pista: "En R1 (modo config):\nip route 192.168.2.0 255.255.255.0 10.0.12.2\nEn R2:\nip route 192.168.1.0 255.255.255.0 10.0.12.1\nVerifica con: do show ip route" },
  { t: "Comprueba desde PC1 que llegas a PC2: ping 192.168.2.10.", ok: (n) => !!n.hechos.pingPC,
    pista: "Pestaña PC1:\nping 192.168.2.10" },
  { t: "Guarda la configuración en los dos routers.", ok: (n) => guardado(n.R1) && guardado(n.R2),
    pista: "En cada router (modo privilegiado):\ncopy running-config startup-config\n(o: write memory; desde config: do write)" },
  { t: "Desafío: cambia las rutas estáticas por OSPF área 0 y comprueba que los PC siguen comunicándose.", ok: (n) => !n.R1.rutas.length && !n.R2.rutas.length && !!vecinoOspf(n, "R1") && ping(n, "PC1", n.PC2.ip).ok,
    pista: "En R1:\nno ip route 192.168.2.0 255.255.255.0 10.0.12.2\nrouter ospf 1\nnetwork 192.168.1.0 0.0.0.255 area 0\nnetwork 10.0.12.0 0.0.0.3 area 0\nEn R2 igual, con su LAN 192.168.2.0.\nVerifica: do show ip ospf neighbor" },
];
export { corto };
