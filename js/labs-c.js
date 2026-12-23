// Laboratorios interactivos (3/3): terminal de routers estilo Cisco IOS, modulaciones en el tiempo
// (incluye PM, ASK, FSK, BPSK y QPSK, que venían de Telecomall) y disponibilidad de redes.
import { h, slider, select, lecturas, lienzo, plot, PAL, es, barras3d } from "./labkit.js";
import * as C from "./cli.js";
import * as W from "./switchlab.js";

const grid = (...k) => h("div", { cls: "ctls" }, k);
const reads = () => h("div", { cls: "reads" });
const nota = (html) => h("p", { cls: "note", html });
const linspace = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
const SVG = "http://www.w3.org/2000/svg";
const s = (tag, attrs = {}, kids = []) => { const e = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); for (const c of kids) e.append(c); return e; };

/* ------------------------- Diagrama 3D de la red ------------------------- */
function defs3d() {
  const g = (id, stops, x2 = "0", y2 = "1") => s("linearGradient", { id, x1: "0", y1: "0", x2, y2 }, stops.map(([o, c]) => s("stop", { offset: o, "stop-color": c })));
  return s("defs", {}, [
    g("rtTop", [["0", "#7fb2ff"], ["1", "#3d6fe0"]]),
    g("rtBody", [["0", "#2f5bc4"], [".5", "#4f86ef"], ["1", "#24479b"]], "1", "0"),
    g("pcScr", [["0", "#1d2740"], ["1", "#0d1322"]]),
    g("pcBody", [["0", "#e9edf5"], ["1", "#b9c2d3"]]),
    g("swTop", [["0", "#8fe3d0"], ["1", "#2fa58c"]]),
    g("swFront", [["0", "#23806d"], ["1", "#16594c"]]),
    g("nube", [["0", "#f4f7ff"], ["1", "#c9d6f2"]]),
    s("filter", { id: "sombra", x: "-30%", y: "-30%", width: "160%", height: "180%" }, [s("feDropShadow", { dx: "0", dy: "5", stdDeviation: "4", "flood-color": "#1b2340", "flood-opacity": ".35" })]),
  ]);
}
function router3d(x, y, etiqueta) {
  // Cilindro con flechas: el icono clásico de un router, dibujado con volumen.
  const w = 70, hh = 26, ry = 11;
  return s("g", { transform: `translate(${x},${y})`, filter: "url(#sombra)", class: "nodo" }, [
    s("path", { d: `M${-w / 2},0 v${hh} a${w / 2},${ry} 0 0 0 ${w},0 v${-hh} z`, fill: "url(#rtBody)" }),
    s("ellipse", { cx: 0, cy: 0, rx: w / 2, ry, fill: "url(#rtTop)", stroke: "#bcd3ff", "stroke-width": "1" }),
    s("path", { d: "M-20,-3 l12,0 m-4,-3 l4,3 l-4,3 M20,3 l-12,0 m4,-3 l-4,3 l4,3 M-3,-8 l0,6 m-3,-4 l3,-3 l3,3 M3,8 l0,-6 m-3,4 l3,3 l3,-3", stroke: "#fff", "stroke-width": "2", fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }),
    s("text", { x: 0, y: hh + ry + 18, "text-anchor": "middle", class: "nodo-t" }, [etiqueta]),
  ]);
}
function pc3d(x, y, etiqueta) {
  return s("g", { transform: `translate(${x},${y})`, filter: "url(#sombra)", class: "nodo" }, [
    s("path", { d: "M-30,-22 l60,0 l4,4 l0,38 l-4,4 l-60,0 l-4,-4 l0,-38 z", fill: "url(#pcBody)", stroke: "#8e99ae" }),
    s("rect", { x: -26, y: -18, width: 52, height: 34, rx: 3, fill: "url(#pcScr)" }),
    s("path", { d: "M-22,-14 l20,0", stroke: "#5fe39a", "stroke-width": "2" }),
    s("path", { d: "M-22,-8 l30,0 M-22,-2 l14,0", stroke: "#7fb2ff", "stroke-width": "2" }),
    s("path", { d: "M-8,24 l16,0 l6,10 l-28,0 z", fill: "url(#pcBody)", stroke: "#8e99ae" }),
    s("text", { x: 0, y: 52, "text-anchor": "middle", class: "nodo-t" }, [etiqueta]),
  ]);
}
function topologia(n, alElegir) {
  const svg = s("svg", { viewBox: "0 0 660 170", class: "topo", role: "img", "aria-label": "Topología: PC1, R1, R2 y PC2" });
  const pinta = () => {
    svg.innerHTML = ""; svg.append(defs3d());
    const st = (r, f) => C.estado(n, r, f)[1] === "up" && n[r].ifs[f].ip != null;
    const enlace = (x1, x2, y, ok, t1, t2, nombre) => {
      svg.append(s("line", { x1, y1: y + 4, x2, y2: y + 4, stroke: "rgba(0,0,0,.18)", "stroke-width": 7, "stroke-linecap": "round" }),
        s("line", { x1, y1: y, x2, y2: y, stroke: ok ? "#2bb673" : "#e5546c", "stroke-width": 5, "stroke-linecap": "round", class: "cable" + (ok ? " ok" : "") }),
        s("circle", { cx: x1 + 10, cy: y, r: 5, fill: ok ? "#2bb673" : "#e5546c", stroke: "#fff", "stroke-width": 1.5 }),
        s("circle", { cx: x2 - 10, cy: y, r: 5, fill: ok ? "#2bb673" : "#e5546c", stroke: "#fff", "stroke-width": 1.5 }),
        s("text", { x: x1 + 4, y: y - 12, class: "if-t" }, [t1]), s("text", { x: x2 - 4, y: y - 12, class: "if-t", "text-anchor": "end" }, [t2]),
        s("text", { x: (x1 + x2) / 2, y: y + 24, class: "net-t", "text-anchor": "middle" }, [nombre]));
    };
    enlace(95, 205, 80, st("R1", "GigabitEthernet0/0"), "Fa0", "G0/0", "192.168.1.0/24");
    enlace(275, 385, 80, st("R1", "Serial0/0/0") && st("R2", "Serial0/0/0"), "S0/0/0", "S0/0/0", "10.0.12.0/30");
    enlace(455, 565, 80, st("R2", "GigabitEthernet0/0"), "G0/0", "Fa0", "192.168.2.0/24");
    const nodos = [[pc3d(60, 72, "PC1 · .10"), "PC1"], [router3d(240, 68, n.R1.hostname), "R1"], [router3d(420, 68, n.R2.hostname), "R2"], [pc3d(600, 72, "PC2 · .10"), "PC2"]];
    for (const [g, d] of nodos) { g.addEventListener("click", () => alElegir(d)); g.style.cursor = "pointer"; svg.append(g); }
  };
  pinta();
  svg.pinta = pinta;
  return svg;
}

function switch3d(x, y, etiqueta) {
  // Caja plana con puertos y flechas en los dos sentidos: el icono clásico de un switch.
  const w = 96, d = 18, hh = 22;
  const puertos = Array.from({ length: 8 }, (_, i) => s("rect", { x: -w / 2 + 10 + i * 9.5, y: d + 6, width: 6, height: 5, rx: 1, fill: "#0d3b31" }));
  return s("g", { transform: `translate(${x},${y})`, filter: "url(#sombra)", class: "nodo" }, [
    s("path", { d: `M${-w / 2},${d} L${-w / 2 + 14},0 L${w / 2 + 14},0 L${w / 2},${d} Z`, fill: "url(#swTop)", stroke: "#b8f2e4", "stroke-width": "1" }),
    s("path", { d: `M${w / 2},${d} L${w / 2 + 14},0 L${w / 2 + 14},${hh} L${w / 2},${d + hh} Z`, fill: "#13493e" }),
    s("rect", { x: -w / 2, y: d, width: w, height: hh, fill: "url(#swFront)" }),
    ...puertos,
    s("path", { d: "M-18,5 l30,0 m-5,-3 l5,3 l-5,3 M30,13 l-30,0 m5,-3 l-5,3 l5,3", stroke: "#fff", "stroke-width": "1.8", fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }),
    s("text", { x: 7, y: d + hh + 18, "text-anchor": "middle", class: "nodo-t" }, [etiqueta]),
  ]);
}
function nube3d(x, y, etiqueta) {
  return s("g", { transform: `translate(${x},${y})`, filter: "url(#sombra)", class: "nodo" }, [
    s("path", { d: "M-40,14 a16,16 0 0 1 4,-30 a22,22 0 0 1 40,-6 a18,18 0 0 1 32,14 a14,14 0 0 1 -6,22 z", fill: "url(#nube)", stroke: "#9fb3dc" }),
    s("text", { x: 0, y: 4, "text-anchor": "middle", class: "nube-t" }, ["Internet"]),
    s("text", { x: 0, y: 34, "text-anchor": "middle", class: "nodo-t" }, [etiqueta]),
  ]);
}
const COLOR_VLAN = { 10: "#4f8cff", 20: "#ff9f43" };
function topologiaSw(n, alElegir) {
  const svg = s("svg", { viewBox: "0 0 660 340", class: "topo topo-sw", role: "img", "aria-label": "Topología: R1 con salida a Internet, dos switches unidos por dos enlaces y cuatro PC" });
  const pinta = () => {
    svg.innerHTML = ""; svg.append(defs3d());
    const linea = (x1, y1, x2, y2, color, extra = {}) => {
      svg.append(s("line", { x1, y1: y1 + 4, x2, y2: y2 + 4, stroke: "rgba(0,0,0,.18)", "stroke-width": 7, "stroke-linecap": "round" }),
        s("line", { x1, y1, x2, y2, stroke: color, "stroke-width": 5, "stroke-linecap": "round", ...extra }));
    };
    const txt = (x, y, t, cls = "if-t", anchor = "middle") => { const e = s("text", { x, y, class: cls, "text-anchor": anchor }, [t]); svg.append(e); return e; };
    const VERDE = "#2bb673", ROJO = "#e5546c", AMBAR = "#ffb547", GRIS = "#7d8aa3";
    // R1 ↔ Internet
    const g1 = n.R1.ifs["GigabitEthernet0/1"], wanOk = g1.up && g1.ip != null;
    linea(372, 62, 520, 62, wanOk ? VERDE : ROJO, { class: "cable" + (wanOk ? " ok" : "") });
    txt(392, 50, "G0/1", "if-t", "start"); txt(470, 86, wanOk ? "203.0.113.0/30" : "sin IP", "net-t");
    // R1 ↔ SW1 Fa0/24
    const trR1 = W.estadoPuerto(n, "SW1", "FastEthernet0/24") === "connected", vlR1 = Object.keys(W.mapaR1(n));
    linea(300, 92, 215, 158, trR1 ? (vlR1.length > 1 ? VERDE : AMBAR) : ROJO, { class: "cable" + (trR1 ? " ok" : "") });
    txt(305, 112, "G0/0", "if-t", "start"); txt(212, 140, "Fa0/24", "if-t", "end");
    txt(270, 132, trR1 ? (vlR1.length ? "VLAN " + vlR1.join(", ") : "sin VLAN") : "", "net-t", "start");
    // SW1 ↔ SW2: dos enlaces con su estado de Spanning Tree
    const vl = n.SW1.vlans[10] ? 10 : 1, ec = W.etherchannel(n), pst = { SW1: W.puertosStp(n, "SW1", vl), SW2: W.puertosStp(n, "SW2", vl) };
    [["GigabitEthernet0/1", 172], ["GigabitEthernet0/2", 200]].forEach(([g, y]) => {
      const up = W.estadoPuerto(n, "SW1", g) === "connected";
      const nombre = ec.miembros.includes(g) ? "Port-channel" + ec.n1 : g, nombre2 = ec.miembros.includes(g) ? "Port-channel" + ec.n2 : g;
      const blk = [...pst.SW1.filter((p) => p.p === nombre), ...pst.SW2.filter((p) => p.p === nombre2)].some((p) => p.est === "BLK");
      linea(262, y, 410, y, !up ? ROJO : blk ? AMBAR : VERDE, { class: "cable" + (up && !blk ? " ok" : ""), "stroke-dasharray": blk ? "4 6" : null });
      txt(266, y - 6, W.corto(g), "if-t", "start"); txt(406, y - 6, W.corto(g), "if-t", "end");
      if (blk) txt(336, y + 16, "bloqueado por STP", "net-t");
    });
    if (ec.ok) { svg.append(s("ellipse", { cx: 336, cy: 186, rx: 26, ry: 26, fill: "none", stroke: "#c9a6ff", "stroke-width": 3 })); txt(336, 228, "Po" + ec.n1 + " · EtherChannel", "net-t"); }
    // Raíz de STP
    const rz = W.raiz(n, "SW1", vl);
    if (rz && W.raiz(n, "SW2", vl) === rz) txt(rz === "SW1" ? 200 : 470, 150, "👑 raíz VLAN " + vl, "raiz-t");
    // PC
    const pcs = [["PC1", 95, 292, 205, 216, "Fa0/1"], ["PC2", 255, 292, 225, 216, "Fa0/2"], ["PC3", 415, 292, 445, 216, "Fa0/1"], ["PC4", 575, 292, 465, 216, "Fa0/2"]];
    for (const [id, x, y, sx, sy, f] of pcs) {
      const d = W.PCS[id], st = W.estadoPuerto(n, d.sw, d.puerto), v = W.vlanPC(n, id);
      const color = st === "err-disabled" ? ROJO : v == null ? ROJO : COLOR_VLAN[v] || GRIS;
      linea(sx, sy, x, y - 26, color, { class: "cable" + (v != null ? " ok" : "") });
      txt(sx + (x < sx ? -6 : 6), sy + 16, f, "if-t", x < sx ? "end" : "start");
      const intruso = id === "PC1" && n.intruso;
      const g = pc3d(x, y, intruso ? "⚠ Portátil extraño" : `${id} · .${11 + +id[2] - 1}`);
      g.addEventListener("click", () => alElegir(id)); g.style.cursor = "pointer"; svg.append(g);
      txt(x, y + 70, st === "err-disabled" ? "err-disabled" : v == null ? "sin conexión" : "VLAN " + v, "vlan-t").style.fill = color;
    }
    for (const [g, d] of [[router3d(330, 56, n.R1.hostname), "R1"], [switch3d(200, 166, n.SW1.hostname), "SW1"], [switch3d(460, 166, n.SW2.hostname), "SW2"], [nube3d(580, 64, "servidor 8.8.8.8"), null]]) {
      if (d) { g.addEventListener("click", () => alElegir(d)); g.style.cursor = "pointer"; }
      svg.append(g);
    }
  };
  pinta();
  svg.pinta = pinta;
  return svg;
}

/* ------------------------------- Laboratorios ------------------------------ */
export const LABS_C = [
  { id: "cli", icono: "🖧", titulo: "Terminal de routers (estilo Cisco IOS)", desc: "Configura dos routers por línea de comandos: interfaces, rutas estáticas, OSPF y ping de extremo a extremo.",
    montar(el) {
      const CLAVE = "teleclau:cli";
      let n; try { n = JSON.parse(localStorage.getItem(CLAVE)) || C.crearRed(); } catch { n = C.crearRed(); }
      if (!n.R1 || !n.PC1) n = C.crearRed();
      const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(n)); } catch { /* sin almacenamiento */ } };
      const logs = { R1: [], R2: [], PC1: [], PC2: [] }, hist = [];
      let disp = "R1", hi = -1, verPista = false;
      const bienvenida = { R1: "Router R1 (izquierda). Pulsa Intro para empezar.\nEscribe ? para ver los comandos del modo actual.", R2: "Router R2 (derecha). Escribe ? para ver la ayuda.", PC1: "Símbolo del sistema de PC1 (192.168.1.10). Comandos: ipconfig, ping <ip>", PC2: "Símbolo del sistema de PC2 (192.168.2.10). Comandos: ipconfig, ping <ip>" };
      for (const d in logs) logs[d].push(bienvenida[d]);
      const topo = topologia(n, (d) => elegir(d));
      const tabs = h("div", { cls: "seg term-tabs", role: "tablist" });
      const out = h("pre", { cls: "term-out", "aria-live": "polite" });
      const prompt = h("span", { cls: "term-prompt" });
      const inp = h("input", { cls: "term-in", type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Comando", enterkeyhint: "send" });
      const term = h("div", { cls: "term", onclick: () => inp.focus() }, [out, h("form", { cls: "term-line", onsubmit: (e) => { e.preventDefault(); enviar(); } }, [prompt, inp])]);
      const lista = h("ol", { cls: "misiones" }), pista = h("pre", { cls: "pista", hidden: true });
      const acciones = h("div", { cls: "row" }, [
        h("button", { cls: "btn ghost", type: "button", text: "💡 Ver pista", onclick: () => { verPista = !verPista; pintarMisiones(); } }),
        h("button", { cls: "btn ghost", type: "button", text: "↺ Reiniciar el laboratorio", onclick: () => { n = C.crearRed(); for (const d in logs) logs[d] = [bienvenida[d]]; guardar(); topo.replaceWith(nuevoTopo()); pintar(); } }),
      ]);
      let topoActual = topo;
      function nuevoTopo() { const t = topologia(n, (d) => elegir(d)); topoActual = t; return t; }
      el.append(h("div", { cls: "topo-wrap" }, [topo]), tabs, term,
        h("div", { cls: "panel", style: "display:grid;gap:10px;box-shadow:none" }, [h("h3", { text: "🎯 Misiones" }), lista, pista, acciones]),
        nota("Abreviaturas como en un equipo real: <code>en</code>, <code>conf t</code>, <code>int g0/0</code>, <code>ip add</code>, <code>no shut</code>, <code>sh ip int br</code>, <code>sh ip ro</code>. Desde el modo de configuración puedes usar <code>do</code> delante de un comando privilegiado (<code>do show ip route</code>). Flechas ↑/↓: historial; Tab: completa el comando. Tu configuración se guarda en este navegador."));
      function elegir(d) { disp = d; pintar(); inp.focus({ preventScroll: true }); }
      function enviar() {
        const l = inp.value; inp.value = ""; hi = -1;
        if (l.trim()) hist.unshift(l);
        const p = C.indicador(n, disp), r = C.ejecutar(n, disp, l);
        logs[disp].push(p + " " + l + (r ? "\n" + r : ""));
        if (logs[disp].length > 300) logs[disp].splice(0, 100);
        guardar(); pintar();
      }
      inp.addEventListener("keydown", (e) => {
        if (e.key === "ArrowUp" && hist.length) { hi = Math.min(hi + 1, hist.length - 1); inp.value = hist[hi]; e.preventDefault(); }
        else if (e.key === "ArrowDown") { hi = Math.max(hi - 1, -1); inp.value = hi >= 0 ? hist[hi] : ""; e.preventDefault(); }
        else if (e.key === "Tab") { e.preventDefault(); inp.value = completar(inp.value); }
      });
      function completar(v) {
        const PAL_ = ["enable", "configure terminal", "interface", "ip address", "ip route", "no shutdown", "shutdown", "show ip interface brief", "show ip route", "show running-config", "show ip ospf neighbor", "router ospf", "network", "hostname", "copy running-config startup-config", "ping", "exit", "end", "ipconfig", "description"];
        const t = v.trimStart().toLowerCase(); if (!t) return v;
        const c = PAL_.filter((w) => w.startsWith(t));
        return c.length === 1 ? c[0] + " " : v;
      }
      function pintarMisiones() {
        lista.innerHTML = ""; let actual = -1;
        C.MISIONES.forEach((m, i) => {
          const ok = m.ok(n); if (!ok && actual < 0) actual = i;
          lista.append(h("li", { cls: ok ? "hecha" : i === actual ? "actual" : "" }, [h("span", { cls: "mis-ico", text: ok ? "✓" : String(i + 1) }), h("span", { text: m.t })]));
        });
        const hechas = C.MISIONES.filter((m) => m.ok(n)).length;
        pista.hidden = !verPista || actual < 0;
        pista.textContent = actual >= 0 ? "Pista para la misión " + (actual + 1) + ":\n" + C.MISIONES[actual].pista : "";
        lista.dataset.progreso = `${hechas}/${C.MISIONES.length}`;
        if (actual < 0) lista.append(h("li", { cls: "fin", text: "🏆 ¡Todas las misiones completadas! Ya sabes montar y verificar una red enrutada." }));
      }
      function pintar() {
        tabs.innerHTML = "";
        for (const d of ["R1", "R2", "PC1", "PC2"]) tabs.append(h("button", { type: "button", role: "tab", "aria-pressed": String(d === disp), text: d === "R1" || d === "R2" ? `${d} · ${n[d].hostname}` : d, onclick: () => elegir(d) }));
        out.textContent = logs[disp].join("\n");
        prompt.textContent = C.indicador(n, disp) + " ";
        term.classList.toggle("pc", disp.startsWith("PC"));
        out.scrollTop = out.scrollHeight;
        topoActual.pinta();
        pintarMisiones();
      }
      pintar();
      return () => {};
    } },

  { id: "switch", icono: "🔀", titulo: "Laboratorio de switches y VLAN (estilo Cisco IOS)", desc: "Dos switches, un router y cuatro PC: VLAN, troncales, Spanning Tree, EtherChannel, seguridad de puertos, enrutamiento entre VLAN, NAT y ACL.",
    montar(el) {
      const CLAVE = "teleclau:sw";
      let n; try { n = JSON.parse(localStorage.getItem(CLAVE)) || W.crearRed(); } catch { n = W.crearRed(); }
      if (!n.SW1 || !n.SW2 || !n.R1 || !n.hechos) n = W.crearRed();
      const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(n)); } catch { /* sin almacenamiento */ } };
      const EQ = W.EQUIPOS, logs = Object.fromEntries(EQ.map((d) => [d, []])), hist = [];
      let disp = "SW1", hi = -1, verPista = false;
      const bienvenida = {
        SW1: "Switch SW1 (izquierda). Aquí se conectan PC1, PC2 y el router R1.\nPulsa Intro para empezar y escribe ? para ver los comandos del modo actual.",
        SW2: "Switch SW2 (derecha). Aquí se conectan PC3 y PC4. Escribe ? para ver la ayuda.",
        R1: "Router R1: conecta las VLAN entre sí (G0/0 hacia SW1) y con Internet (G0/1 hacia el ISP).",
        PC1: "PC1 · 192.168.10.11/24 · puerta de enlace 192.168.10.1 · debería ir en la VLAN 10. Comandos: ipconfig, ping <ip>",
        PC2: "PC2 · 192.168.20.12/24 · puerta de enlace 192.168.20.1 · debería ir en la VLAN 20. Comandos: ipconfig, ping <ip>",
        PC3: "PC3 · 192.168.10.13/24 · puerta de enlace 192.168.10.1 · VLAN 10. Comandos: ipconfig, ping <ip>",
        PC4: "PC4 · 192.168.20.14/24 · puerta de enlace 192.168.20.1 · VLAN 20. Comandos: ipconfig, ping <ip>",
      };
      for (const d of EQ) logs[d].push(bienvenida[d]);
      let topoActual = topologiaSw(n, (d) => elegir(d));
      const tabs = h("div", { cls: "seg term-tabs", role: "tablist" });
      const out = h("pre", { cls: "term-out", "aria-live": "polite" });
      const prompt = h("span", { cls: "term-prompt" });
      const inp = h("input", { cls: "term-in", type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Comando", enterkeyhint: "send" });
      const term = h("div", { cls: "term", onclick: () => inp.focus() }, [out, h("form", { cls: "term-line", onsubmit: (e) => { e.preventDefault(); enviar(); } }, [prompt, inp])]);
      const lista = h("ol", { cls: "misiones" }), pista = h("pre", { cls: "pista", hidden: true });
      const btnIntruso = h("button", { cls: "btn ghost", type: "button", onclick: () => { const r = W.intruso(n, !n.intruso); logs.SW1.push(r); guardar(); elegir("SW1"); } });
      const acciones = h("div", { cls: "row" }, [
        h("button", { cls: "btn ghost", type: "button", text: "💡 Ver pista", onclick: () => { verPista = !verPista; pintarMisiones(); } }),
        btnIntruso,
        h("button", { cls: "btn ghost", type: "button", text: "↺ Reiniciar el laboratorio", onclick: () => { if (!confirm("¿Borrar toda la configuración de este laboratorio?")) return; n = W.crearRed(); for (const d of EQ) logs[d] = [bienvenida[d]]; guardar(); const t = topologiaSw(n, (d) => elegir(d)); topoActual.replaceWith(t); topoActual = t; pintar(); } }),
      ]);
      const leyenda = h("p", { cls: "leyenda-sw", html: '<span style="color:#4f8cff">■</span> VLAN 10 · <span style="color:#ff9f43">■</span> VLAN 20 · <span style="color:#2bb673">■</span> enlace activo · <span style="color:#ffb547">■</span> bloqueado por Spanning Tree · <span style="color:#e5546c">■</span> sin conexión. Toca un equipo para abrir su consola.' });
      el.append(h("div", { cls: "topo-wrap" }, [topoActual]), leyenda, tabs, term,
        h("div", { cls: "panel", style: "display:grid;gap:10px;box-shadow:none" }, [h("h3", { text: "🎯 Misiones" }), lista, pista, acciones]),
        nota("Igual que en un equipo real valen las abreviaturas: <code>en</code>, <code>conf t</code>, <code>int fa0/1</code>, <code>int ran gi0/1 - 2</code>, <code>sw mo acc</code>, <code>sh vl br</code>, <code>sh int tr</code>, <code>sh span vl 10</code>, <code>sh eth sum</code>. Usa <code>do</code> para mirar sin salir de la configuración. Cuando un ping falla, el simulador te dice en qué tramo y por qué, para que aprendas a diagnosticar. Tu configuración se guarda en este navegador."));
      function elegir(d) { disp = d; pintar(); inp.focus({ preventScroll: true }); }
      function enviar() {
        const l = inp.value; inp.value = ""; hi = -1;
        if (l.trim()) hist.unshift(l);
        const p = W.indicador(n, disp), r = W.ejecutar(n, disp, l);
        logs[disp].push(p + " " + l + (r ? "\n" + r : ""));
        if (logs[disp].length > 300) logs[disp].splice(0, 100);
        guardar(); pintar();
      }
      inp.addEventListener("keydown", (e) => {
        if (e.key === "ArrowUp" && hist.length) { hi = Math.min(hi + 1, hist.length - 1); inp.value = hist[hi]; e.preventDefault(); }
        else if (e.key === "ArrowDown") { hi = Math.max(hi - 1, -1); inp.value = hi >= 0 ? hist[hi] : ""; e.preventDefault(); }
        else if (e.key === "Tab") { e.preventDefault(); inp.value = completar(inp.value); }
      });
      function completar(v) {
        const PAL_ = ["enable", "configure terminal", "interface range", "interface", "switchport mode access", "switchport mode trunk", "switchport access vlan", "switchport trunk allowed vlan", "switchport trunk native vlan", "switchport port-security", "switchport nonegotiate", "spanning-tree mode rapid-pvst", "spanning-tree portfast", "spanning-tree bpduguard enable", "channel-group", "show vlan brief", "show interfaces trunk", "show interfaces status", "show spanning-tree", "show etherchannel summary", "show mac address-table", "show port-security", "show running-config", "show ip interface brief", "show ip route", "show access-lists", "show ip nat translations", "show cdp neighbors", "encapsulation dot1Q", "ip address", "ip route", "ip nat inside", "ip nat outside", "ip access-group", "access-list", "no shutdown", "copy running-config startup-config", "ping", "ipconfig", "hostname", "name"];
        const t = v.trimStart().toLowerCase(); if (!t) return v;
        const c = PAL_.filter((w) => w.startsWith(t));
        return c.length === 1 ? c[0] + " " : v;
      }
      function pintarMisiones() {
        lista.innerHTML = ""; let actual = -1;
        const estado = W.MISIONES.map((m) => m.ok(n));
        W.MISIONES.forEach((m, i) => {
          const ok = estado[i]; if (!ok && actual < 0) actual = i;
          lista.append(h("li", { cls: ok ? "hecha" : i === actual ? "actual" : "" }, [h("span", { cls: "mis-ico", text: ok ? "✓" : String(i + 1) }), h("span", { text: m.t })]));
        });
        pista.hidden = !verPista || actual < 0;
        pista.textContent = actual >= 0 ? "Pista para la misión " + (actual + 1) + ":\n" + W.MISIONES[actual].pista : "";
        lista.dataset.progreso = `${estado.filter(Boolean).length}/${W.MISIONES.length}`;
        if (actual < 0) lista.append(h("li", { cls: "fin", text: "🏆 ¡Todas las misiones completadas! Montaste una red de campus con VLAN, redundancia, seguridad y salida a Internet." }));
      }
      function pintar() {
        tabs.innerHTML = "";
        for (const d of EQ) tabs.append(h("button", { type: "button", role: "tab", "aria-pressed": String(d === disp), text: n[d] ? `${d} · ${n[d].hostname}` : d, onclick: () => elegir(d) }));
        out.textContent = logs[disp].join("\n");
        prompt.textContent = W.indicador(n, disp) + " ";
        term.classList.toggle("pc", disp.startsWith("PC"));
        out.scrollTop = out.scrollHeight;
        btnIntruso.textContent = n.intruso ? "🔌 Desconectar el portátil extraño" : "🕵️ Conectar un portátil extraño en Fa0/1";
        topoActual.pinta();
        pintarMisiones();
      }
      pintar();
      return () => {};
    } },

  { id: "modtiempo", icono: "〰️", titulo: "Modulaciones en el tiempo", desc: "AM, FM y PM con un tono; ASK, FSK, BPSK y QPSK con bits: cómo cambia la portadora.",
    montar(el) {
      let tipo = "fsk", bits = "10110010", fc = 4, k = 0.8;
      const cvM = lienzo(150), cvS = lienzo(220), out = reads();
      const bitsIn = h("input", { type: "text", value: bits, maxlength: 16, "aria-label": "Bits", inputmode: "numeric", oninput: (e) => { bits = e.target.value.replace(/[^01]/g, "") || "0"; draw(); } });
      el.append(grid(
        select("Modulación", [["am", "AM (amplitud)"], ["fm", "FM (frecuencia)"], ["pm", "PM (fase)"], ["ask", "ASK / OOK (bits en amplitud)"], ["fsk", "FSK (bits en frecuencia)"], ["bpsk", "BPSK (bits en fase)"], ["qpsk", "QPSK (2 bits por símbolo)"]], tipo, (v) => { tipo = v; draw(); }),
        slider("Ciclos de portadora por bit", { min: 2, max: 10, value: fc, onInput: (v) => { fc = v; draw(); } }),
        slider("Índice (AM, FM, PM)", { min: 0.1, max: 3, step: 0.05, value: k, fmt: (v) => es(v), onInput: (v) => { k = v; draw(); } }),
        h("label", { cls: "ctl" }, [h("span", { cls: "ctl-l", text: "Bits (ASK, FSK, PSK)" }), bitsIn]),
      ), cvM, cvS, out, nota("En <b>FM</b> cambia el ritmo de los ciclos y en <b>PM</b> la señal da saltos de fase: con un tono parecen casi iguales (la FM es la PM de la integral del mensaje). En <b>BPSK</b> cada 0 invierte la portadora; en <b>QPSK</b> cada símbolo lleva 2 bits y la fase salta en pasos de 90°."));
      function draw() {
        const P = PAL(), digital = ["ask", "fsk", "bpsk", "qpsk"].includes(tipo);
        if (!digital) {
          const t = linspace(0, 2, 1400), w = 2 * Math.PI, f0 = fc * 2.5;
          const msg = t.map((x) => Math.cos(w * x));
          const sig = t.map((x) => tipo === "am" ? (1 + Math.min(k, 1) * Math.cos(w * x)) * Math.cos(w * f0 * x) : tipo === "fm" ? Math.cos(w * f0 * x + k * 3 * Math.sin(w * x)) : Math.cos(w * f0 * x + k * Math.cos(w * x)));
          plot(cvM, [{ x: t, y: msg, color: P.a3, width: 2.2, fill: true, label: "mensaje m(t)" }], { ylim: [-1.4, 1.4], xlabel: "t / Tₘ" });
          plot(cvS, [{ x: t, y: sig, color: P.accent, width: 1.5, label: "señal modulada" }].concat(tipo === "am" ? [{ x: t, y: t.map((x) => 1 + Math.min(k, 1) * Math.cos(w * x)), color: P.a3, dash: [6, 4] }] : []), { ylim: [-2.2, 2.2], xlabel: "t / Tₘ" });
          lecturas(out, [["Lleva la información en", { am: "la amplitud", fm: "la frecuencia instantánea", pm: "la fase" }[tipo]], ["Ancho de banda (Carson)", tipo === "am" ? "2·fₘ" : `≈ 2(${es(tipo === "fm" ? k * 3 : k)} + 1)·fₘ`], ["Envolvente constante", tipo === "am" ? "No" : "Sí: tolera amplificadores no lineales", tipo === "am" ? "" : "good"]]);
          return;
        }
        const b = bits.split("").map(Number), porSimb = tipo === "qpsk" ? 2 : 1;
        if (tipo === "qpsk" && b.length % 2) b.push(0);
        const nS = b.length / porSimb, N = 160, t = [], sig = [], msg = [];
        const fases = { "00": 45, "01": 135, "11": 225, "10": 315 };
        for (let i = 0; i < nS * N; i++) {
          const x = i / N, si = Math.floor(x), ph = x - si, bit = b[si * porSimb];
          let y;
          if (tipo === "ask") y = bit * Math.sin(2 * Math.PI * fc * ph);
          else if (tipo === "fsk") y = Math.sin(2 * Math.PI * (bit ? fc + 2 : fc) * ph);
          else if (tipo === "bpsk") y = Math.sin(2 * Math.PI * fc * ph + (bit ? 0 : Math.PI));
          else { const par = "" + b[si * 2] + b[si * 2 + 1]; y = Math.sin(2 * Math.PI * fc * ph + (fases[par] * Math.PI) / 180); }
          t.push(x * porSimb); sig.push(y); msg.push(bit);
        }
        const xb = [], yb = [];
        b.forEach((v, i) => { xb.push(i, i + 1); yb.push(v, v); });
        plot(cvM, [{ x: xb, y: yb, color: P.a3, width: 2.5, fill: true, label: "bits" }], { ylim: [-0.3, 1.4], xlim: [0, b.length], xlabel: "tiempo (en bits)", yticks: [0, 1] });
        plot(cvS, [{ x: t, y: sig, color: P.accent, width: 1.5, label: tipo.toUpperCase() }], { ylim: [-1.5, 1.5], xlim: [0, b.length], xlabel: "tiempo (en bits)" });
        lecturas(out, [["Bits por símbolo", String(porSimb)], ["Símbolos enviados", String(nS)], ["Robustez frente al ruido", { ask: "Baja (el ruido cambia la amplitud)", fsk: "Media", bpsk: "Alta (máxima distancia entre símbolos)", qpsk: "Alta, con el doble de bits por Hz" }[tipo], tipo === "ask" ? "bad" : "good"]]);
      }
      return draw;
    } },

  { id: "disponibilidad", icono: "🛡️", titulo: "Disponibilidad y redundancia", desc: "Equipos en serie o en paralelo, «nueves» y minutos de caída al año.",
    montar(el) {
      let a1 = 99.9, a2 = 99.5, nEq = 2;
      const cv = lienzo(260), out = reads();
      el.append(grid(
        slider("Disponibilidad del equipo A (%)", { min: 95, max: 99.999, step: 0.001, value: a1, fmt: (v) => es(v, 6) + " %", onInput: (v) => { a1 = v; draw(); } }),
        slider("Disponibilidad del equipo B (%)", { min: 95, max: 99.999, step: 0.001, value: a2, fmt: (v) => es(v, 6) + " %", onInput: (v) => { a2 = v; draw(); } }),
        slider("Equipos A en paralelo (redundancia)", { min: 1, max: 4, value: nEq, onInput: (v) => { nEq = v; draw(); } }),
      ), cv, out, nota("Las barras muestran <b>horas de caída al año</b> (escala logarítmica). En serie, la cadena es tan débil como la suma de sus fallos; en paralelo, basta con que funcione uno. Por eso los operadores duplican routers, fuentes y enlaces."));
      const caida = (A) => (1 - A) * 8760;
      function draw() {
        const A = a1 / 100, B = a2 / 100, serie = A * B, par = 1 - (1 - A) ** nEq, mixto = par * B;
        const items = [["Solo A", A], ["Solo B", B], ["A y B en serie", serie], [`${nEq}×A en paralelo`, par], [`(${nEq}×A) + B`, mixto]];
        const P = PAL();
        barras3d(cv, items.map(([t, a], i) => ({ label: t, value: Math.max(caida(a), 1e-4), texto: fmtCaida(caida(a)), color: [P.accent, P.a2, P.bad, P.good, P.a3][i] })), { log: true, ylabel: "horas de caída al año" });
        lecturas(out, [["A y B en serie", es(serie * 100, 7) + " %"], [`${nEq}×A en paralelo`, es(par * 100, 9) + " %", "good"], ["Nueves en paralelo", es(-Math.log10(1 - par), 3)], ["Caída anual en paralelo", fmtCaida(caida(par))]]);
      }
      return draw;
    } },
];
function fmtCaida(hh) {
  if (hh >= 24) return es(hh / 24, 3) + " días";
  if (hh >= 1) return es(hh, 3) + " h";
  if (hh * 60 >= 1) return es(hh * 60, 3) + " min";
  return es(hh * 3600, 3) + " s";
}
