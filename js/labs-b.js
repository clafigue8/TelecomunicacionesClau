// Laboratorios interactivos (2/2): RF, propagación, fibra, redes y sistemas.
import { h, slider, select, num, lecturas, lienzo, plot, ctx2d, PAL, es } from "./labkit.js";
import * as D from "./dsp.js";

const grid = (...k) => h("div", { cls: "ctls" }, k);
const reads = () => h("div", { cls: "reads" });
const nota = (html) => h("p", { cls: "note", html });
const linspace = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));

export const LABS_B = [
  /* ---------------------------------------------------------------- */
  { id: "tlinea", icono: "🔌", titulo: "Línea de transmisión y carta de Smith", desc: "Cambia la carga y mira Γ, la ROE y la onda estacionaria.",
    montar(el) {
      let z0 = 50, R = 100, X = 0;
      const cvS = lienzo(0, 1), cvV = lienzo(170), out = reads();
      cvS.style.maxWidth = "420px";
      el.append(grid(
        select("Z₀ de la línea", [["50", "50 Ω (RF)"], ["75", "75 Ω (TV/video)"], ["100", "100 Ω (par trenzado)"]], "50", (v) => { z0 = +v; draw(); }),
        slider("Resistencia de carga R (Ω)", { min: 0, max: 300, value: R, onInput: (v) => { R = v; draw(); } }),
        slider("Reactancia de carga X (Ω)", { min: -200, max: 200, value: X, onInput: (v) => { X = v; draw(); } }),
      ), h("div", { cls: "row" }, [
        h("button", { cls: "btn ghost", type: "button", text: "Adaptada", onclick: () => set(z0, 0) }),
        h("button", { cls: "btn ghost", type: "button", text: "Corto", onclick: () => set(0, 0) }),
        h("button", { cls: "btn ghost", type: "button", text: "Antena 73 Ω", onclick: () => set(73, 42.5) }),
      ]), cvS, out, h("p", { cls: "label", text: "Tensión a lo largo de la línea, |V(z)|" }), cvV,
      nota("El centro de la carta es la adaptación perfecta (Γ = 0). El borde es |Γ| = 1: corto a la izquierda, abierto a la derecha. Arriba, cargas inductivas; abajo, capacitivas."));
      const ctls = el.querySelectorAll("input[type=range]");
      function set(r, x) { R = r; X = x; ctls[0].value = r; ctls[0].dispatchEvent(new Event("input")); ctls[1].value = x; ctls[1].dispatchEvent(new Event("input")); }
      function draw() {
        const P = PAL(), { c, w, h: H } = ctx2d(cvS), cx = w / 2, cy = H / 2, rad = Math.min(w, H) / 2 - 14;
        const G = D.reflexion(R, X, z0);
        c.strokeStyle = P.line; c.lineWidth = 1;
        c.beginPath(); c.arc(cx, cy, rad, 0, 7); c.stroke();
        c.beginPath(); c.moveTo(cx - rad, cy); c.lineTo(cx + rad, cy); c.stroke();
        for (const r of [0.2, 0.5, 1, 2, 5]) { const cr = rad / (1 + r); c.beginPath(); c.arc(cx + rad - cr, cy, cr, 0, 7); c.stroke(); }
        c.save(); c.beginPath(); c.arc(cx, cy, rad, 0, 7); c.clip();
        for (const x of [0.2, 0.5, 1, 2, 5]) for (const sg of [1, -1]) { const cr = rad / x; c.beginPath(); c.arc(cx + rad, cy - sg * cr, cr, 0, 7); c.stroke(); }
        c.restore();
        c.fillStyle = P.muted; c.font = "11px Nunito"; c.textAlign = "center";
        [[0.2], [0.5], [1], [2], [5]].forEach(([r]) => c.fillText(String(r).replace(".", ","), cx + rad - (2 * rad) / (1 + r) + 8, cy - 4));
        c.strokeStyle = P.a3; c.setLineDash([4, 4]); c.beginPath(); c.arc(cx, cy, G.mag * rad, 0, 7); c.stroke(); c.setLineDash([]);
        c.fillStyle = P.bad; c.beginPath(); c.arc(cx + G.re * rad, cy - G.im * rad, 6, 0, 7); c.fill();
        c.fillStyle = P.ink; c.textAlign = "left"; c.fillText(`Z = ${es(R)} ${X >= 0 ? "+" : "−"} j${es(Math.abs(X))} Ω`, 8, 16);
        const z = linspace(0, 1, 300), vz = z.map((zz) => { const b = 4 * Math.PI * zz; return Math.hypot(1 + G.re * Math.cos(b) + G.im * Math.sin(b), G.im * Math.cos(b) - G.re * Math.sin(b)); });
        plot(cvV, [{ x: z, y: vz, color: P.accent }], { xlabel: "distancia a la carga (λ)", ylim: [0, 2.1], hmarks: [{ y: 1 + G.mag, color: P.muted }, { y: 1 - G.mag, color: P.muted }] });
        lecturas(out, [["|Γ|", es(G.mag)], ["∠Γ", es(G.ang) + "°"], ["ROE", es(G.roe), G.roe < 1.5 ? "good" : G.roe > 3 ? "bad" : ""], ["Pérdidas de retorno", es(G.rl) + " dB"], ["Pérdida por desadaptación", es(G.ml) + " dB"], ["Potencia reflejada", es(100 * G.mag * G.mag) + " %"]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "antena", icono: "📶", titulo: "Arreglo de antenas y beamforming", desc: "Elementos, separación y desfase: orienta el haz.",
    montar(el) {
      let N = 8, d = 0.5, beta = 0, dB = true;
      const cv = lienzo(0, 0.62), out = reads();
      cv.style.maxWidth = "560px";
      el.append(grid(
        slider("Elementos N", { min: 1, max: 16, value: N, onInput: (v) => { N = v; draw(); } }),
        slider("Separación d (λ)", { min: 0.1, max: 1.5, step: 0.05, value: d, fmt: (v) => es(v), onInput: (v) => { d = v; draw(); } }),
        slider("Desfase progresivo β (°)", { min: -180, max: 180, value: beta, onInput: (v) => { beta = v; draw(); } }),
        h("label", { cls: "ctl chk" }, [h("input", { type: "checkbox", checked: true, onchange: (e) => { dB = e.target.checked; draw(); } }), " Escala en dB"]),
      ), cv, out, nota("Con β = 0 el haz sale perpendicular al arreglo (broadside). Cambiar β lo inclina: eso es el beamforming. Si d > λ/2 y orientas mucho el haz, aparecen <b>lóbulos de rejilla</b> (copias del haz principal)."));
      function draw() {
        const P = PAL(), { c, w, h: H } = ctx2d(cv), cx = w / 2, cy = H - 18, R = Math.min(w / 2 - 34, H - 40);
        c.strokeStyle = P.line; c.fillStyle = P.muted; c.font = "11px Nunito";
        for (let k = 1; k <= 4; k++) { c.beginPath(); c.arc(cx, cy, (R * k) / 4, Math.PI, 2 * Math.PI); c.stroke(); }
        for (let a = 0; a <= 180; a += 30) { const t = (a * Math.PI) / 180; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + R * Math.cos(t), cy - R * Math.sin(t)); c.stroke(); c.textAlign = "center"; c.fillText(a + "°", cx + (R + 12) * Math.cos(t), cy - (R + 8) * Math.sin(t)); }
        const th = linspace(0, Math.PI, 721), af = th.map((t) => D.factorArreglo(N, d, beta, t));
        const rr = af.map((v) => (dB ? Math.max(0, (20 * Math.log10(Math.max(v, 1e-6)) + 30) / 30) : v));
        c.strokeStyle = P.accent; c.lineWidth = 2; c.beginPath();
        th.forEach((t, i) => { const x = cx + R * rr[i] * Math.cos(t), y = cy - R * rr[i] * Math.sin(t); i ? c.lineTo(x, y) : c.moveTo(x, y); });
        c.stroke(); c.globalAlpha = 0.12; c.fillStyle = P.accent; c.fill(); c.globalAlpha = 1; c.lineWidth = 1;
        for (let i = 0; i < N; i++) { c.fillStyle = P.ink; c.fillRect(cx - ((N - 1) / 2 - i) * 7 - 2, cy + 6, 4, 8); }
        // dirección del haz y ancho a −3 dB
        let imax = 0; af.forEach((v, i) => { if (v > af[imax]) imax = i; });
        let l = imax, r = imax; while (l > 0 && af[l] > Math.SQRT1_2) l--; while (r < af.length - 1 && af[r] > Math.SQRT1_2) r++;
        const lobulos = af.filter((v, i) => v > 0.95 && (i === 0 || v > af[i - 1]) && (i === af.length - 1 || v >= af[i + 1])).length;
        const cos0 = -(beta * Math.PI) / 180 / (2 * Math.PI * d);
        lecturas(out, [["Dirección del haz", Math.abs(cos0) <= 1 ? es((Math.acos(cos0) * 180) / Math.PI) + "°" : "fuera del espacio visible"], ["Ancho de haz −3 dB", N > 1 ? es(((r - l) * 180) / 720) + "°" : "—"], ["Ganancia del arreglo (máx.)", es(10 * Math.log10(N)) + " dB"], ["Lóbulos principales", lobulos, lobulos > 1 ? "bad" : "good"]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "enlace", icono: "🌍", titulo: "Presupuesto de un radioenlace", desc: "Potencias, ganancias, pérdidas, Fresnel y margen.",
    montar(el) {
      const p = { pt: 27, gt: 24, lt: 1.5, d: 10, f: 5800, lo: 3, gr: 24, lr: 1.5, s: -80 };
      const cv = lienzo(210), cvP = lienzo(170), out = reads();
      el.append(grid(
        slider("Potencia TX (dBm)", { min: -10, max: 50, value: p.pt, onInput: (v) => { p.pt = v; draw(); } }),
        slider("Ganancia antena TX (dBi)", { min: 0, max: 45, value: p.gt, onInput: (v) => { p.gt = v; draw(); } }),
        slider("Pérdida cables TX (dB)", { min: 0, max: 10, step: 0.5, value: p.lt, fmt: (v) => es(v), onInput: (v) => { p.lt = v; draw(); } }),
        slider("Distancia", { min: 0.05, max: 200, value: p.d, log: true, fmt: (v) => es(v) + " km", onInput: (v) => { p.d = v; draw(); } }),
        select("Frecuencia", [["433", "433 MHz (LoRa EU)"], ["915", "915 MHz (LoRa América)"], ["2400", "2,4 GHz"], ["3500", "3,5 GHz"], ["5800", "5,8 GHz"], ["11000", "11 GHz"], ["23000", "23 GHz"], ["80000", "80 GHz"]], "5800", (v) => { p.f = +v; draw(); }),
        slider("Otras pérdidas (dB)", { min: 0, max: 40, value: p.lo, onInput: (v) => { p.lo = v; draw(); } }),
        slider("Ganancia antena RX (dBi)", { min: 0, max: 45, value: p.gr, onInput: (v) => { p.gr = v; draw(); } }),
        slider("Pérdida cables RX (dB)", { min: 0, max: 10, step: 0.5, value: p.lr, fmt: (v) => es(v), onInput: (v) => { p.lr = v; draw(); } }),
        slider("Sensibilidad RX (dBm)", { min: -140, max: -40, value: p.s, onInput: (v) => { p.s = v; draw(); } }),
      ), out, cv, h("p", { cls: "label", text: "Perfil: primera zona de Fresnel en un trayecto plano" }), cvP,
      nota("Duplicar la distancia cuesta 6 dB; duplicar la frecuencia, otros 6 dB. Las antenas directivas compensan: por eso los radioenlaces de largo alcance usan parabólicas."));
      function draw() {
        const P = PAL(), L = D.fspl(p.d, p.f);
        const niv = [["TX", p.pt], ["Cable", -p.lt], ["Ant. TX", p.gt], ["Espacio libre", -L], ["Otras", -p.lo], ["Ant. RX", p.gr], ["Cable", -p.lr]];
        let acc = 0; const ys = niv.map((n) => (acc += n[1])), xs = ys.map((_, i) => i);
        const marg = acc - p.s;
        plot(cv, [{ x: xs, y: ys, color: P.accent }, { x: xs, y: ys, dots: true, r: 4.5, color: P.accent }], { xticks: xs, xfmt: (i) => niv[i]?.[0] || "", ylabel: "dBm", hmarks: [{ y: p.s, color: P.bad, label: "sensibilidad" }] });
        const r1 = 17.32 * Math.sqrt((p.d / 2) ** 2 / ((p.f / 1000) * p.d)), x = linspace(0, p.d, 100), rr = x.map((xx) => 17.32 * Math.sqrt((xx * (p.d - xx)) / ((p.f / 1000) * p.d)));
        plot(cvP, [{ x, y: rr, color: P.a2 }, { x, y: rr.map((v) => -v), color: P.a2 }, { x, y: rr.map((v) => 0.6 * v), color: P.a3, dash: [4, 4], label: "60 %" }, { x, y: x.map(() => 0), color: P.muted, dash: [2, 4] }], { xlabel: "km", ylabel: "m" });
        const dmax = p.d * 10 ** (marg / 20);
        lecturas(out, [["FSPL", es(L, 4) + " dB"], ["PIRE", es(p.pt - p.lt + p.gt, 4) + " dBm"], ["Potencia recibida", es(acc, 4) + " dBm"], ["Margen", es(marg, 3) + " dB", marg >= 10 ? "good" : marg >= 0 ? "" : "bad"], ["Radio de Fresnel (centro)", es(r1) + " m"], ["Alcance con margen 0", es(dmax) + " km"]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "fibra", icono: "💡", titulo: "Presupuesto óptico (fibra y GPON)", desc: "Atenuación, conectores, empalmes y splitters.",
    montar(el) {
      const p = { pt: 3, lam: 1310, km: 15, con: 4, emp: 6, split: 32, s: -28, mar: 3 };
      const ALFA = { 850: 2.5, 1310: 0.35, 1490: 0.25, 1550: 0.22 };
      const cv = lienzo(210), out = reads();
      let n1 = 1.468, n2 = 1.463; const outNA = reads();
      el.append(grid(
        slider("Potencia del láser (dBm)", { min: -10, max: 10, step: 0.5, value: p.pt, fmt: (v) => es(v), onInput: (v) => { p.pt = v; draw(); } }),
        select("Longitud de onda", [["850", "850 nm (2,5 dB/km)"], ["1310", "1310 nm (0,35 dB/km)"], ["1490", "1490 nm (0,25 dB/km)"], ["1550", "1550 nm (0,22 dB/km)"]], "1310", (v) => { p.lam = +v; draw(); }),
        slider("Longitud (km)", { min: 0.1, max: 120, step: 0.1, value: p.km, fmt: (v) => es(v), onInput: (v) => { p.km = v; draw(); } }),
        slider("Conectores (0,5 dB c/u)", { min: 0, max: 10, value: p.con, onInput: (v) => { p.con = v; draw(); } }),
        slider("Empalmes (0,1 dB c/u)", { min: 0, max: 40, value: p.emp, onInput: (v) => { p.emp = v; draw(); } }),
        select("Splitter", [["1", "Sin splitter"], ["2", "1:2"], ["4", "1:4"], ["8", "1:8"], ["16", "1:16"], ["32", "1:32"], ["64", "1:64"]], "32", (v) => { p.split = +v; draw(); }),
        slider("Sensibilidad RX (dBm)", { min: -40, max: -10, value: p.s, onInput: (v) => { p.s = v; draw(); } }),
      ), out, cv, h("h3", { text: "Apertura numérica" }),
      grid(num("n₁ (núcleo)", n1, (v) => { n1 = v; na(); }), num("n₂ (revestimiento)", n2, (v) => { n2 = v; na(); })), outNA,
      nota("Pérdida real de un splitter ≈ 3,5 dB por cada división en dos (1:32 ≈ 17,5 dB). La clase B+ de GPON admite 28 dB entre OLT y ONT."));
      function na() {
        if (n2 >= n1) { lecturas(outNA, [["Error", "n₁ debe ser mayor que n₂", "bad"]]); return; }
        const v = Math.sqrt(n1 * n1 - n2 * n2);
        lecturas(outNA, [["NA", es(v)], ["Ángulo de aceptación", es((Math.asin(Math.min(1, v)) * 180) / Math.PI) + "°"], ["Ángulo crítico", es((Math.asin(n2 / n1) * 180) / Math.PI) + "°"]]);
      }
      function draw() {
        const P = PAL(), a = ALFA[p.lam], ls = p.split > 1 ? 3.5 * Math.log2(p.split) : 0;
        const pasos = [["Láser", p.pt], ["Conect.", -(p.con * 0.5) / 2], ["Fibra", -a * p.km], ["Empalmes", -p.emp * 0.1], ["Splitter", -ls], ["Conect.", -(p.con * 0.5) / 2]];
        let acc = 0; const ys = pasos.map((x) => (acc += x[1])), xs = ys.map((_, i) => i);
        const total = p.pt - acc, marg = acc - p.s;
        plot(cv, [{ x: xs, y: ys, color: P.accent }, { x: xs, y: ys, dots: true, r: 4.5, color: P.accent }], { xticks: xs, xfmt: (i) => pasos[i]?.[0] || "", ylabel: "dBm", hmarks: [{ y: p.s, color: P.bad, label: "sensibilidad" }, { y: p.s + p.mar, color: P.a3, label: "+3 dB de margen" }] });
        lecturas(out, [["Pérdida total", es(total, 4) + " dB"], ["Potencia recibida", es(acc, 4) + " dBm"], ["Margen", es(marg, 3) + " dB", marg >= p.mar ? "good" : "bad"], ["Longitud máxima", es(Math.max(0, p.km + (marg - p.mar) / a), 3) + " km"]]);
      }
      na();
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "subred", icono: "🔢", titulo: "Calculadora de subredes y VLSM", desc: "Red, broadcast, rango de hosts, binario y planificación VLSM.",
    montar(el) {
      let ip = "192.168.10.77", pre = 26;
      const out = reads(), bin = h("div", { cls: "binip" }), vlsmOut = h("div");
      const iIp = h("input", { type: "text", value: ip, "aria-label": "Dirección IP", inputmode: "decimal" });
      iIp.addEventListener("input", () => { ip = iIp.value; draw(); });
      let base = "10.0.0.0/24", reqs = "60, 28, 12, 2, 2";
      const iBase = h("input", { type: "text", value: base, "aria-label": "Red base" }), iReq = h("input", { type: "text", value: reqs, "aria-label": "Hosts por subred" });
      iBase.addEventListener("input", () => { base = iBase.value; vlsm(); }); iReq.addEventListener("input", () => { reqs = iReq.value; vlsm(); });
      el.append(grid(h("label", { cls: "ctl" }, [h("span", { cls: "ctl-l", text: "Dirección IP" }), iIp]), slider("Prefijo", { min: 0, max: 32, value: pre, fmt: (v) => "/" + v, onInput: (v) => { pre = v; draw(); } })),
        out, bin, h("h3", { text: "Planificador VLSM" }), grid(h("label", { cls: "ctl" }, [h("span", { cls: "ctl-l", text: "Red disponible" }), iBase]), h("label", { cls: "ctl" }, [h("span", { cls: "ctl-l", text: "Hosts que necesita cada subred" }), iReq])), vlsmOut,
        nota("VLSM asigna primero las subredes más grandes, cada una alineada a su tamaño. Los enlaces punto a punto se suelen hacer con /30 (2 hosts) o /31."));
      function draw() {
        const s = D.subred(ip, pre);
        if (!s) { lecturas(out, [["Error", "Escribe una IPv4 válida (p. ej. 192.168.1.10)", "bad"]]); bin.innerHTML = ""; return; }
        lecturas(out, [["Red", s.red], ["Broadcast", s.broadcast], ["Máscara", s.mascara], ["Wildcard", s.wildcard], ["Primer host", s.primera], ["Último host", s.ultima], ["Hosts útiles", s.hosts.toLocaleString("es")], ["Clase / tipo", s.clase + (s.privada ? " · privada" : " · pública")]]);
        const n = D.ipToInt(ip), b = n.toString(2).padStart(32, "0");
        bin.innerHTML = "";
        bin.append(h("span", { cls: "label", text: "En binario (red | host)" }), h("div", { cls: "mono" }, b.split("").map((ch, i) => h("span", { cls: (i < pre ? "net" : "host") + (i % 8 === 7 && i < 31 ? " dot" : ""), text: ch }))));
      }
      function vlsm() {
        vlsmOut.innerHTML = "";
        const [bip, bp] = base.split("/"), bn = D.ipToInt(bip), p0 = +bp;
        const lst = reqs.split(/[,;\s]+/).map(Number).filter((x) => x > 0).map((x, i) => ({ x, i: i + 1 })).sort((a, b) => b.x - a.x);
        if (bn === null || !(p0 >= 0 && p0 <= 30) || !lst.length) { vlsmOut.append(h("p", { cls: "note", text: "Escribe una red como 10.0.0.0/24 y una lista de números." })); return; }
        let cur = (bn & D.maskInt(p0)) >>> 0; const fin = cur + 2 ** (32 - p0);
        const tb = h("table", { cls: "t" }, [h("tr", {}, ["Subred", "Pide", "Prefijo", "Red", "Rango útil", "Broadcast"].map((t) => h("th", { text: t })))]);
        for (const r of lst) {
          const p = D.prefijoPara(r.x), size = 2 ** (32 - p);
          cur = Math.ceil(cur / size) * size;
          if (cur + size > fin) { tb.append(h("tr", {}, [h("td", { text: "#" + r.i }), h("td", { text: r.x }), h("td", { colspan: 4, cls: "bad", text: "No cabe en la red disponible" })])); continue; }
          const s = D.subred(D.intToIp(cur), p);
          tb.append(h("tr", {}, [h("td", { text: "#" + r.i }), h("td", { text: r.x }), h("td", { text: "/" + p }), h("td", { text: s.red }), h("td", { text: s.primera + " – " + s.ultima }), h("td", { text: s.broadcast })]));
          cur += size;
        }
        vlsmOut.append(h("div", { cls: "tscroll" }, [tb]), h("p", { cls: "note", text: `Usado: ${es((100 * (cur - ((bn & D.maskInt(p0)) >>> 0))) / 2 ** (32 - p0))} % de la red.` }));
      }
      draw(); vlsm();
      return () => {};
    } },

  /* ---------------------------------------------------------------- */
  { id: "dijkstra", icono: "🗺️", titulo: "Enrutamiento: Dijkstra paso a paso", desc: "Cambia los costes de los enlaces y mira cómo OSPF calcula las rutas.",
    montar(el) {
      const nodos = { A: [0.08, 0.5], B: [0.3, 0.18], C: [0.3, 0.82], D: [0.55, 0.3], E: [0.55, 0.75], F: [0.8, 0.2], G: [0.92, 0.6] };
      const enl = [["A", "B", 2], ["A", "C", 5], ["B", "C", 2], ["B", "D", 4], ["C", "E", 3], ["D", "E", 1], ["D", "F", 3], ["E", "G", 6], ["F", "G", 2], ["D", "G", 7]];
      let origen = "A", paso = 99;
      const svgBox = h("div", { cls: "graph" }), tabla = h("div", { cls: "tscroll" }), costes = h("div", { cls: "ctls tight" });
      enl.forEach((e) => costes.append(num(`${e[0]}–${e[1]}`, e[2], (v) => { e[2] = Math.max(1, Math.round(v)); paso = 99; draw(); }, { min: 1, max: 99 })));
      el.append(grid(select("Router de origen", Object.keys(nodos).map((k) => [k, k]), origen, (v) => { origen = v; paso = 99; draw(); }),
        h("div", { cls: "row" }, [h("button", { cls: "btn ghost", type: "button", text: "⟲ Empezar", onclick: () => { paso = 0; draw(); } }), h("button", { cls: "btn", type: "button", text: "Siguiente paso", onclick: () => { paso++; draw(); } }), h("button", { cls: "btn ghost", type: "button", text: "Resultado", onclick: () => { paso = 99; draw(); } })])),
        svgBox, tabla, h("p", { cls: "label", text: "Costes de los enlaces (toca para cambiar)" }), costes,
        nota("En cada paso Dijkstra fija el nodo no visitado con menor distancia y relaja a sus vecinos. Las líneas gruesas forman el árbol de caminos más cortos: la tabla de rutas del origen."));
      function dijkstra() {
        const dist = {}, prev = {}, fijo = [], hist = [];
        for (const k in nodos) dist[k] = Infinity; dist[origen] = 0;
        while (fijo.length < Object.keys(nodos).length) {
          let u = null; for (const k in nodos) if (!fijo.includes(k) && (u === null || dist[k] < dist[u])) u = k;
          if (dist[u] === Infinity) break;
          fijo.push(u);
          for (const [a, b, c] of enl) { const v = a === u ? b : b === u ? a : null; if (v && !fijo.includes(v) && dist[u] + c < dist[v]) { dist[v] = dist[u] + c; prev[v] = u; } }
          hist.push({ u, dist: { ...dist }, prev: { ...prev }, fijo: [...fijo] });
        }
        return hist;
      }
      function draw() {
        const P = PAL(), hist = dijkstra(), st = hist[Math.min(paso, hist.length - 1)] || hist[0], W = 600, H = 300;
        const arbol = new Set(Object.entries(st.prev).filter(([v]) => st.fijo.includes(v)).map(([v, u]) => [u, v].sort().join("")));
        const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Grafo de routers");
        const add = (t, a, txt, padre = svg) => { const e = document.createElementNS(ns, t); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; padre.append(e); return e; };
        // esferas con brillo y sombra para los nodos (aspecto 3D)
        const defs = add("defs", {});
        for (const [id, col] of [["esfF", P.accent], ["esfA", P.a3], ["esfN", "#3a4762"]]) {
          const g = add("radialGradient", { id, cx: "35%", cy: "30%", r: "70%" }, null, defs);
          add("stop", { offset: "0", "stop-color": "#ffffff" }, null, g); add("stop", { offset: ".28", "stop-color": col }, null, g); add("stop", { offset: "1", "stop-color": "#0a1020" }, null, g);
        }
        const fl = add("filter", { id: "somb", x: "-50%", y: "-50%", width: "200%", height: "200%" }, null, defs);
        add("feDropShadow", { dx: 0, dy: 5, stdDeviation: 3.5, "flood-color": "#000", "flood-opacity": ".55" }, null, fl);
        for (const [a, b, c] of enl) {
          const [x1, y1] = nodos[a], [x2, y2] = nodos[b], on = arbol.has([a, b].sort().join(""));
          add("line", { x1: x1 * W, y1: y1 * H, x2: x2 * W, y2: y2 * H, stroke: on ? P.accent : P.line, "stroke-width": on ? 5 : 2 });
          add("rect", { x: ((x1 + x2) / 2) * W - 11, y: ((y1 + y2) / 2) * H - 10, width: 22, height: 20, rx: 6, fill: P.bg, stroke: P.line });
          add("text", { x: ((x1 + x2) / 2) * W, y: ((y1 + y2) / 2) * H + 4, "text-anchor": "middle", "font-size": 12, fill: P.ink }, c);
        }
        for (const [k, [x, y]] of Object.entries(nodos)) {
          const fij = st.fijo.includes(k), act = st.u === k && paso < 99;
          add("circle", { cx: x * W, cy: y * H, r: 21, fill: act ? "url(#esfA)" : fij ? "url(#esfF)" : "url(#esfN)", filter: "url(#somb)" });
          add("text", { x: x * W, y: y * H + 5, "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: "#fff", style: "paint-order:stroke;stroke:rgba(0,0,0,.45);stroke-width:2.5px" }, k);
          add("text", { x: x * W, y: y * H - 26, "text-anchor": "middle", "font-size": 12, fill: P.muted }, st.dist[k] === Infinity ? "∞" : st.dist[k]);
        }
        svgBox.innerHTML = ""; svgBox.append(svg);
        const camino = (v) => { const r = [v]; while (st.prev[r[0]]) r.unshift(st.prev[r[0]]); return r[0] === origen ? r.join(" → ") : "—"; };
        const tb = h("table", { cls: "t" }, [h("tr", {}, ["Destino", "Coste", "Siguiente salto", "Camino"].map((t) => h("th", { text: t })))]);
        for (const k of Object.keys(nodos)) if (k !== origen) {
          const c = camino(k).split(" → ");
          tb.append(h("tr", { cls: st.fijo.includes(k) ? "" : "pend" }, [h("td", { text: k }), h("td", { text: st.dist[k] === Infinity ? "∞" : st.dist[k] }), h("td", { text: c[1] || "—" }), h("td", { text: camino(k) })]));
        }
        tabla.innerHTML = ""; tabla.append(h("p", { cls: "label", text: paso >= hist.length - 1 || paso === 99 ? "Tabla de rutas final" : `Paso ${paso + 1} de ${hist.length}: se fija ${st.u}` }), tb);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "tcp", icono: "🚚", titulo: "Control de congestión TCP", desc: "Arranque lento, AIMD y pérdidas: la ventana en acción.",
    montar(el) {
      let perd = 0.03, ss0 = 32, rtt = 50, mss = 1460, alg = "reno", seed = 2, rwnd = 64;
      const cv = lienzo(230), out = reads();
      el.append(grid(
        select("Algoritmo", [["reno", "TCP Reno"], ["tahoe", "TCP Tahoe"]], alg, (v) => { alg = v; draw(); }),
        slider("Probabilidad de pérdida por RTT", { min: 0, max: 0.2, step: 0.005, value: perd, fmt: (v) => es(v * 100) + " %", onInput: (v) => { perd = v; draw(); } }),
        slider("ssthresh inicial (MSS)", { min: 4, max: 128, value: ss0, onInput: (v) => { ss0 = v; draw(); } }),
        slider("Ventana del receptor (MSS)", { min: 8, max: 256, value: rwnd, onInput: (v) => { rwnd = v; draw(); } }),
        slider("RTT (ms)", { min: 5, max: 600, value: rtt, onInput: (v) => { rtt = v; draw(); } }),
        h("button", { cls: "btn ghost", type: "button", text: "Otra simulación", onclick: () => { seed++; draw(); } }),
      ), cv, out, nota("Observa el «diente de sierra»: TCP sube la ventana hasta que pierde un paquete y entonces la reduce. Tahoe vuelve a 1 MSS; Reno la corta a la mitad (recuperación rápida)."));
      function draw() {
        const P = PAL(), r = D.rng(seed), T = 80; let cw = 1, ss = ss0; const xs = [], ys = [], sss = [];
        let tot = 0;
        for (let t = 0; t < T; t++) {
          xs.push(t); const w = Math.min(cw, rwnd); ys.push(w); sss.push(ss); tot += w;
          if (r() < perd * Math.min(1, w / 8)) { ss = Math.max(2, Math.floor(w / 2)); cw = alg === "reno" ? ss : 1; }
          else cw = cw < ss ? cw * 2 : cw + 1;
        }
        plot(cv, [{ x: xs, y: ys, color: P.accent, label: "cwnd (MSS)" }, { x: xs, y: sss, color: P.a3, dash: [5, 4], label: "ssthresh" }], { xlabel: "tiempo (RTT)", ylim: [0, Math.max(...ys, ...sss) * 1.1] });
        const avg = tot / T, thr = (avg * mss * 8) / (rtt / 1000);
        lecturas(out, [["Ventana media", es(avg) + " MSS"], ["Rendimiento medio", D.fmtSI(thr, "bit/s")], ["Límite por rwnd", D.fmtSI((rwnd * mss * 8) / (rtt / 1000), "bit/s")], ["Mathis (Reno)", perd ? D.fmtSI(((mss * 8) / (rtt / 1000)) * (1.22 / Math.sqrt(perd / 8)), "bit/s") : "—"]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "erlang", icono: "☎️", titulo: "Tráfico telefónico (Erlang B)", desc: "Dimensiona líneas o canales para un grado de servicio.",
    montar(el) {
      let llam = 120, dur = 3, N = 10, gos = 0.01;
      const cv = lienzo(220), out = reads();
      el.append(grid(
        slider("Llamadas en la hora cargada", { min: 1, max: 3000, value: llam, log: true, fmt: (v) => Math.round(v), onInput: (v) => { llam = Math.round(v); draw(); } }),
        slider("Duración media (min)", { min: 0.5, max: 15, step: 0.5, value: dur, fmt: (v) => es(v), onInput: (v) => { dur = v; draw(); } }),
        slider("Circuitos disponibles N", { min: 1, max: 150, value: N, onInput: (v) => { N = v; draw(); } }),
        select("Grado de servicio objetivo", [["0.001", "0,1 %"], ["0.01", "1 %"], ["0.02", "2 %"], ["0.05", "5 %"]], "0.01", (v) => { gos = +v; draw(); }),
      ), out, cv, nota("Compara la ocupación: con poco tráfico hay que sobredimensionar mucho; con mucho tráfico los circuitos se aprovechan mejor (economía de escala de los grupos grandes)."));
      function draw() {
        const P = PAL(), A = (llam * dur) / 60, B = D.erlangB(A, N), Nreq = D.canalesPara(A, gos);
        const ns = Array.from({ length: Math.max(Nreq + 10, N + 5) }, (_, i) => i + 1);
        plot(cv, [{ x: ns, y: ns.map((n) => 100 * D.erlangB(A, n)), color: P.accent, label: "bloqueo (%)" }], { xlabel: "circuitos N", ylim: [0, 100], marks: [{ x: N, color: P.ink, label: "N" }, { x: Nreq, color: P.good, label: "mínimo" }], hmarks: [{ y: gos * 100, color: P.bad }] });
        lecturas(out, [["Tráfico ofrecido", es(A) + " E"], ["Bloqueo con N", es(B * 100) + " %", B <= gos ? "good" : "bad"], ["Circuitos para el GoS", Nreq], ["Ocupación por circuito", es((100 * A * (1 - B)) / N) + " %"], ["Llamadas perdidas/hora", es(llam * B)]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "celular", icono: "📱", titulo: "Reuso de frecuencias celular", desc: "Clústeres hexagonales, distancia de reuso y S/I.",
    montar(el) {
      let ij = "2,1", n = 4, total = 420;
      const cv = lienzo(0, 0.7), out = reads();
      cv.style.maxWidth = "620px";
      el.append(grid(
        select("Clúster N (i, j)", [["1,0", "N = 1 (1,0)"], ["1,1", "N = 3 (1,1)"], ["2,0", "N = 4 (2,0)"], ["2,1", "N = 7 (2,1)"], ["3,0", "N = 9 (3,0)"], ["2,2", "N = 12 (2,2)"], ["3,1", "N = 13 (3,1)"], ["3,2", "N = 19 (3,2)"]], ij, (v) => { ij = v; draw(); }),
        slider("Exponente de pérdidas n", { min: 2, max: 5, step: 0.1, value: n, fmt: (v) => es(v), onInput: (v) => { n = v; draw(); } }),
        slider("Canales totales", { min: 50, max: 1000, step: 10, value: total, onInput: (v) => { total = v; draw(); } }),
      ), cv, out, nota("Las celdas del mismo color usan las mismas frecuencias. Para encontrar a la vecina co-canal: avanza i celdas en línea recta, gira 60° y avanza j. 1G usaba N = 7; GSM, 3 o 4; LTE y 5G reúsan con N = 1 y gestionan la interferencia de otra forma."));
      function draw() {
        const P = PAL(), [i, j] = ij.split(",").map(Number), N = i * i + i * j + j * j;
        const { c, w, h: H } = ctx2d(cv), s = Math.max(16, Math.min(w, H) / 11), cols = ["#ff8fb8", "#b48cff", "#7fc4ff", "#7fe0b6", "#ffd27a", "#ff9f80", "#a0e3e8", "#d6b0ff", "#c3e88d", "#f4a7d3", "#9fb8ff", "#ffc3a0", "#b2f0c8", "#e0c080", "#cfa0ff", "#80d0ff", "#ffb0b0", "#a0ffd0", "#f0e080"];
        const v1 = [i, j], v2 = [-j, i + j], det = N, reps = new Map();
        const clase = (q, r) => { const a = Math.floor((q * (i + j) + r * j) / det + 1e-9), b = Math.floor((r * i - q * j) / det + 1e-9); const qq = q - a * v1[0] - b * v2[0], rr = r - a * v1[1] - b * v2[1]; const k = qq + "," + rr; if (!reps.has(k)) reps.set(k, reps.size); return reps.get(k); };
        const centro = [w / 2, H / 2];
        for (let q = -10; q <= 10; q++) for (let r = -10; r <= 10; r++) {
          const x = centro[0] + s * Math.sqrt(3) * (q + r / 2), y = centro[1] + s * 1.5 * r;
          if (x < -s || x > w + s || y < -s || y > H + s) continue;
          const k = clase(q, r);
          c.beginPath(); for (let t = 0; t < 6; t++) { const an = (Math.PI / 3) * t + Math.PI / 6; c.lineTo(x + s * 0.97 * Math.cos(an), y + s * 0.97 * Math.sin(an)); } c.closePath();
          c.fillStyle = cols[k % cols.length]; c.globalAlpha = k === clase(0, 0) ? 1 : 0.55; c.fill(); c.globalAlpha = 1;
          const bis = c.createLinearGradient(x - s, y - s, x + s, y + s); bis.addColorStop(0, "rgba(255,255,255,.35)"); bis.addColorStop(0.5, "rgba(255,255,255,0)"); bis.addColorStop(1, "rgba(0,0,0,.35)");
          c.fillStyle = bis; c.fill(); c.lineWidth = 2; c.strokeStyle = P.bg; c.stroke(); c.lineWidth = 1;
          c.fillStyle = "#2a2030"; c.font = `${Math.max(9, s * 0.5)}px Nunito`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String.fromCharCode(65 + (k % 26)), x, y);
        }
        const DR = Math.sqrt(3 * N), si = 10 * Math.log10(DR ** n / 6);
        lecturas(out, [["N", N], ["D/R = √(3N)", es(DR)], ["S/I (6 interferentes)", es(si) + " dB", si >= 18 ? "good" : si >= 9 ? "" : "bad"], ["Canales por celda", Math.floor(total / N)]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "satelite", icono: "🛰️", titulo: "Órbitas y enlace satelital", desc: "Altura, periodo, retardo y distancia según la elevación.",
    montar(el) {
      let alt = 35786, elev = 30, f = 12;
      const cv = lienzo(0, 0.6), out = reads();
      cv.style.maxWidth = "620px";
      el.append(grid(
        slider("Altura de la órbita (km)", { min: 300, max: 40000, value: alt, log: true, fmt: (v) => Math.round(v).toLocaleString("es") + " km", onInput: (v) => { alt = v; draw(); } }),
        slider("Ángulo de elevación (°)", { min: 0, max: 90, value: elev, onInput: (v) => { elev = v; draw(); } }),
        select("Banda (bajada)", [["1.5", "L (1,5 GHz)"], ["4", "C (4 GHz)"], ["12", "Ku (12 GHz)"], ["20", "Ka (20 GHz)"]], "12", (v) => { f = +v; draw(); }),
        h("div", { cls: "row" }, [["LEO", 550], ["GPS", 20200], ["GEO", 35786]].map(([t, v]) => h("button", { cls: "btn ghost", type: "button", text: t, onclick: () => { const r = el.querySelector("input[type=range]"); r.value = Math.log10(v); r.dispatchEvent(new Event("input")); } }))),
      ), cv, out, nota("Con elevación baja el satélite está más lejos (más retardo y pérdida) y la señal atraviesa más atmósfera. La órbita GEO es la única con periodo de 24 h: el satélite se ve fijo en el cielo."));
      function draw() {
        const P = PAL(), Re = 6371, a = Re + alt, T = 2 * Math.PI * Math.sqrt(a ** 3 / 398600), v = Math.sqrt(398600 / a);
        const E = (elev * Math.PI) / 180, d = Math.sqrt(a * a - (Re * Math.cos(E)) ** 2) - Re * Math.sin(E);
        const { c, w, h: H } = ctx2d(cv), esc = (Math.min(w, H * 1.6) / 2 - 10) / 42164, cx = w / 2, cy = H - 6;
        c.fillStyle = P.a4; c.globalAlpha = 0.5; c.beginPath(); c.arc(cx, cy, Re * esc, Math.PI, 2 * Math.PI); c.fill(); c.globalAlpha = 1;
        for (const [r, nom] of [[Re + 550, "LEO"], [Re + 20200, "MEO/GPS"], [Re + 35786, "GEO"]]) { c.strokeStyle = P.line; c.setLineDash([3, 4]); c.beginPath(); c.arc(cx, cy, r * esc, Math.PI, 2 * Math.PI); c.stroke(); c.setLineDash([]); c.fillStyle = P.muted; c.font = "11px Nunito"; c.fillText(nom, cx + r * esc * Math.cos(Math.PI * 1.08) - 10, cy + r * esc * Math.sin(Math.PI * 1.08)); }
        c.strokeStyle = P.accent; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, a * esc, Math.PI, 2 * Math.PI); c.stroke(); c.lineWidth = 1;
        // estación en la cima y satélite según la elevación
        const gx = cx, gy = cy - Re * esc, sx = gx + d * esc * Math.cos(E), sy = gy - d * esc * Math.sin(E);
        c.strokeStyle = P.bad; c.beginPath(); c.moveTo(gx, gy); c.lineTo(sx, sy); c.stroke();
        c.fillStyle = P.ink; c.beginPath(); c.arc(gx, gy, 4, 0, 7); c.fill(); c.fillStyle = P.bad; c.beginPath(); c.arc(sx, sy, 6, 0, 7); c.fill();
        const fsplDb = D.fspl(d, f * 1000), tau = (d / 299792.458) * 1000;
        const vis = Math.acos(Re / a); // semiángulo central de cobertura con elevación 0
        lecturas(out, [["Periodo", T > 7200 ? es(T / 3600) + " h" : es(T / 60) + " min"], ["Velocidad orbital", es(v) + " km/s"], ["Distancia (slant range)", Math.round(d).toLocaleString("es") + " km"], ["Retardo ida (1 salto)", es(tau) + " ms"], ["Ida y vuelta por satélite", es(4 * tau) + " ms"], ["FSPL", es(fsplDb, 4) + " dB"], ["Cobertura (diámetro)", Math.round(2 * Re * vis).toLocaleString("es") + " km"]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "dh", icono: "🔐", titulo: "Diffie-Hellman y hash", desc: "Acuerda una clave por un canal público y mira el efecto avalancha.",
    montar(el) {
      let p = 23, g = 5, a = 6, b = 15;
      const out = h("div", { cls: "dh" }), hashOut = h("div");
      const PR = [[23, 5], [47, 5], [97, 5], [467, 2], [997, 7], [7919, 7]];
      el.append(grid(
        select("Primo p y generador g", PR.map(([pp, gg]) => [pp + "," + gg, `p = ${pp}, g = ${gg}`]), "23,5", (v) => { [p, g] = v.split(",").map(Number); draw(); }),
        slider("Secreto de Ana (a)", { min: 2, max: 60, value: a, onInput: (v) => { a = v; draw(); } }),
        slider("Secreto de Beto (b)", { min: 2, max: 60, value: b, onInput: (v) => { b = v; draw(); } }),
      ), out, h("h3", { text: "Efecto avalancha de SHA-256" }), hashOut,
      nota("Eva ve p, g, A y B, pero para obtener la clave necesita resolver el <b>logaritmo discreto</b>. Con primos de 2048 bits (o curvas elípticas de 256 bits) eso es inviable hoy."));
      const pm = (base, e, m) => { let r = 1n, x = BigInt(base) % BigInt(m), k = BigInt(e); const M = BigInt(m); while (k > 0n) { if (k & 1n) r = (r * x) % M; x = (x * x) % M; k >>= 1n; } return Number(r); };
      function draw() {
        const A = pm(g, a, p), B = pm(g, b, p), Ka = pm(B, a, p), Kb = pm(A, b, p);
        out.innerHTML = "";
        out.append(h("div", { cls: "dhcols" }, [
          h("div", { cls: "panel" }, [h("b", { text: "Ana" }), h("p", { html: `Secreto: a = ${a}<br>Envía A = ${g}<sup>${a}</sup> mod ${p} = <b>${A}</b><br>Calcula K = ${B}<sup>${a}</sup> mod ${p} = <b class="good">${Ka}</b>` })]),
          h("div", { cls: "panel eve" }, [h("b", { text: "Eva (escucha)" }), h("p", { html: `Ve: p = ${p}, g = ${g}<br>A = ${A}, B = ${B}<br>No ve a, b ni K` })]),
          h("div", { cls: "panel" }, [h("b", { text: "Beto" }), h("p", { html: `Secreto: b = ${b}<br>Envía B = ${g}<sup>${b}</sup> mod ${p} = <b>${B}</b><br>Calcula K = ${A}<sup>${b}</sup> mod ${p} = <b class="good">${Kb}</b>` })]),
        ]), h("p", { cls: "note", html: Ka === Kb ? `✅ Ambos obtienen la misma clave <b>K = ${Ka}</b> sin haberla enviado nunca.` : "Algo falló." }));
      }
      const t1 = h("input", { type: "text", value: "Telecomunicaciones", "aria-label": "Texto 1" }), t2 = h("input", { type: "text", value: "telecomunicaciones", "aria-label": "Texto 2" });
      const hsh = async (s) => { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return Array.from(new Uint8Array(b)); };
      async function drawHash() {
        if (!crypto?.subtle) { hashOut.append(h("p", { cls: "note", text: "Tu navegador no permite calcular SHA-256 aquí (requiere HTTPS)." })); return; }
        const [x, y] = await Promise.all([hsh(t1.value), hsh(t2.value)]);
        let dif = 0; x.forEach((v, i) => { let z = v ^ y[i]; while (z) { dif += z & 1; z >>= 1; } });
        const hex = (a) => a.map((v) => v.toString(16).padStart(2, "0")).join("");
        res.innerHTML = `<p class="mono hash">${hex(x)}</p><p class="mono hash">${hex(y)}</p><p>Bits distintos: <b>${dif} de 256</b> (${Math.round((dif / 256) * 100)} %). Un cambio mínimo en la entrada cambia ~50 % de la salida.</p>`;
      }
      const res = h("div");
      t1.addEventListener("input", drawHash); t2.addEventListener("input", drawHash);
      hashOut.append(grid(h("label", { cls: "ctl" }, [h("span", { cls: "ctl-l", text: "Texto 1" }), t1]), h("label", { cls: "ctl" }, [h("span", { cls: "ctl-l", text: "Texto 2" }), t2])), res);
      draw(); drawHash();
      return () => {};
    } },

  /* ---------------------------------------------------------------- */
  { id: "encapsulado", icono: "🧱", titulo: "Encapsulado por capas", desc: "Mira cómo cada capa envuelve los datos con su cabecera.",
    montar(el) {
      let datos = 200, paso = 4, ipv = 4, enlace = "eth";
      const box = h("div", { cls: "encap" }), out = reads();
      el.append(grid(
        slider("Datos de la aplicación (bytes)", { min: 1, max: 1460, value: datos, onInput: (v) => { datos = v; draw(); } }),
        select("Versión IP", [["4", "IPv4 (20 B)"], ["6", "IPv6 (40 B)"]], "4", (v) => { ipv = +v; draw(); }),
        select("Enlace", [["eth", "Ethernet (14 + 4 B + 20 B en el cable)"], ["wifi", "Wi-Fi 802.11 (≈ 34 B + 8 LLC)"]], "eth", (v) => { enlace = v; draw(); }),
        h("div", { cls: "row" }, [h("button", { cls: "btn ghost", type: "button", text: "↑ Desencapsular", onclick: () => { paso = Math.max(0, paso - 1); draw(); } }), h("button", { cls: "btn", type: "button", text: "↓ Encapsular", onclick: () => { paso = Math.min(4, paso + 1); draw(); } })]),
      ), box, out, nota("Con pocos datos por paquete la eficiencia se desploma: por eso VoIP (paquetes de 20–160 B) gasta tanto en cabeceras y por eso existe la compresión de cabeceras (ROHC) en redes móviles."));
      function draw() {
        const capas = [
          { n: "Aplicación", pdu: "Datos (HTTP)", hdr: 0, col: "var(--c4)", campos: "GET /index.html …" },
          { n: "Transporte", pdu: "Segmento TCP", hdr: 20, col: "var(--c3)", campos: "puerto origen 51514 · destino 443 · seq · ack · ventana" },
          { n: "Red", pdu: "Paquete IP", hdr: ipv === 4 ? 20 : 40, col: "var(--c2)", campos: ipv === 4 ? "IP origen 192.168.1.20 · destino 142.250.0.1 · TTL 64" : "IPv6 2001:db8::20 → 2607:f8b0::1 · hop limit 64" },
          { n: "Enlace", pdu: "Trama", hdr: enlace === "eth" ? 18 : 42, col: "var(--accent)", campos: enlace === "eth" ? "MAC destino · MAC origen · tipo 0x0800 … FCS (CRC-32)" : "control · duración · 3 MAC · secuencia … FCS" },
          { n: "Física", pdu: "Bits", hdr: enlace === "eth" ? 20 : 0, col: "var(--muted)", campos: enlace === "eth" ? "preámbulo + SFD (8 B) · hueco entre tramas (12 B)" : "preámbulo PLCP (tiempo, no bytes de la trama)" },
        ];
        box.innerHTML = "";
        let tam = datos;
        capas.forEach((c, i) => {
          if (i > paso) return;
          tam += c.hdr;
          box.append(h("div", { cls: "layer", style: `--lc:${c.col}` }, [
            h("div", { cls: "lname" }, [h("b", { text: c.n }), h("span", { cls: "label", text: c.pdu })]),
            h("div", { cls: "lbar" }, [i > 0 ? h("span", { cls: "hdr", style: `flex:${c.hdr}`, text: c.hdr + " B" }) : null, h("span", { cls: "pay", style: `flex:${tam - c.hdr}`, text: (tam - c.hdr) + " B" })]),
            h("small", { cls: "note", text: c.campos }),
          ]));
        });
        const total = capas.reduce((s, c) => s + c.hdr, datos);
        lecturas(out, [["Bytes en el medio", total], ["Cabeceras", total - datos], ["Eficiencia", es((100 * datos) / total) + " %", datos / total > 0.8 ? "good" : "bad"]]);
      }
      draw();
      return () => {};
    } },
];
