// Laboratorios interactivos (3/3): terminal de routers estilo Cisco IOS, modulaciones en el tiempo
// (incluye PM, ASK, FSK, BPSK y QPSK, que venían de Telecomall) y disponibilidad de redes.
import { h, slider, select, lecturas, lienzo, plot, PAL, es, barras3d } from "./labkit.js";
import * as C from "./cli.js";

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
