// Laboratorios interactivos (1/2): señales, modulación, comunicaciones digitales.
// Cada laboratorio: { id, titulo, icono, desc, montar(el) } → montar devuelve la función de dibujo.
import { h, slider, select, num, lecturas, lienzo, plot, ctx2d, PAL, es } from "./labkit.js";
import * as D from "./dsp.js";

const grid = (...k) => h("div", { cls: "ctls" }, k);
const reads = () => h("div", { cls: "reads" });
const nota = (html) => h("p", { cls: "note", html });
const linspace = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));

export const LABS_A = [
  /* ---------------------------------------------------------------- */
  { id: "espectro", icono: "〰️", titulo: "Síntesis de Fourier", desc: "Construye señales sumando armónicos y mira su espectro.",
    montar(el) {
      let tipo = "cuadrada", N = 5, duty = 0.25;
      const coef = (n) => {
        switch (tipo) {
          case "seno": return n === 1 ? 1 : 0;
          case "cuadrada": return n % 2 ? 4 / (Math.PI * n) : 0;
          case "triangular": return n % 2 ? (8 / (Math.PI ** 2 * n * n)) * (((n - 1) / 2) % 2 ? -1 : 1) : 0;
          case "sierra": return (2 / (Math.PI * n)) * (n % 2 ? 1 : -1);
          case "pulsos": return 2 * duty * (Math.sin(Math.PI * n * duty) / (Math.PI * n * duty));
        }
      };
      const ideal = (t) => {
        const ph = ((t % 1) + 1) % 1;
        switch (tipo) {
          case "seno": return Math.sin(2 * Math.PI * t);
          case "cuadrada": return ph < 0.5 ? 1 : -1;
          case "triangular": return ph < 0.25 ? 4 * ph : ph < 0.75 ? 2 - 4 * ph : 4 * ph - 4;
          case "sierra": return ph < 0.5 ? 2 * ph : 2 * ph - 2;
          case "pulsos": return (ph < duty / 2 || ph > 1 - duty / 2 ? 1 : 0) - duty;
        }
      };
      const usaCos = () => tipo === "pulsos";
      const cvT = lienzo(220), cvF = lienzo(180), out = reads();
      const sDuty = slider("Ciclo de trabajo", { min: 0.05, max: 0.5, step: 0.01, value: duty, fmt: (v) => Math.round(v * 100) + " %", onInput: (v) => { duty = v; draw(); } });
      el.append(grid(
        select("Forma de onda", [["seno", "Senoidal"], ["cuadrada", "Cuadrada"], ["triangular", "Triangular"], ["sierra", "Diente de sierra"], ["pulsos", "Tren de pulsos"]], tipo, (v) => { tipo = v; sDuty.hidden = v !== "pulsos"; draw(); }),
        slider("Armónicos sumados", { min: 1, max: 60, value: N, onInput: (v) => { N = v; draw(); } }), sDuty,
      ), cvT, cvF, out, nota("Fíjate en la onda cuadrada: aunque sumes muchos armónicos queda un sobrepico del ~9 % junto a los saltos (<b>fenómeno de Gibbs</b>). Y en el tren de pulsos: cuanto más estrecho el pulso, más ancho el espectro (envolvente sinc)."));
      sDuty.hidden = true;
      function draw() {
        const P = PAL(), t = linspace(-0.25, 2.25, 700);
        const ys = t.map((tt) => { let s = 0; for (let n = 1; n <= N; n++) { const a = coef(n); if (a) s += a * (usaCos() ? Math.cos(2 * Math.PI * n * tt) : Math.sin(2 * Math.PI * n * tt)); } return s; });
        plot(cvT, [{ x: t, y: t.map(ideal), color: P.muted, width: 1.5, dash: [4, 4], label: "ideal" }, { x: t, y: ys, color: P.accent, label: `suma de ${N} armónico(s)` }], { xlabel: "t / T", ylim: [-1.6, 1.6] });
        const ns = Array.from({ length: Math.max(N, 12) }, (_, i) => i + 1);
        plot(cvF, [{ x: ns, y: ns.map((n) => (n <= N ? Math.abs(coef(n)) : 0)), stem: true, color: P.a2 }], { xlabel: "armónico n (frecuencia n·f₀)", ylabel: "amplitud", ylim: [0, 1.15], xlim: [0, ns.length + 1] });
        const pot = ns.filter((n) => n <= N).reduce((s, n) => s + coef(n) ** 2 / 2, 0);
        const potTot = { seno: 0.5, cuadrada: 1, triangular: 1 / 3, sierra: 1 / 3, pulsos: duty - duty * duty }[tipo];
        lecturas(out, [["Potencia capturada", es((100 * pot) / potTot) + " %"], ["Armónicos no nulos", ns.filter((n) => n <= N && Math.abs(coef(n)) > 1e-9).length], ["Ancho de banda", N + "·f₀"]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "db", icono: "🔊", titulo: "Decibelios y diagrama de niveles", desc: "Conversor de unidades y una cadena de ganancias y pérdidas.",
    montar(el) {
      const conv = reads();
      let v = 1, u = "W";
      const calc = () => {
        const mw = { W: v * 1000, mW: v, uW: v / 1000, dBm: 10 ** (v / 10), dBW: 10 ** (v / 10) * 1000 }[u];
        lecturas(conv, [["Vatios", D.fmtSI(mw / 1000, "W")], ["dBm", es(10 * Math.log10(mw), 4)], ["dBW", es(10 * Math.log10(mw / 1000), 4)], ["dBµV en 50 Ω", es(10 * Math.log10(mw / 1000 * 50) + 120, 4)]]);
      };
      const etapas = [["Transmisor (salida)", 20], ["Cable", -3], ["Antena TX", 15], ["Espacio libre", -100], ["Antena RX", 12], ["LNA", 20]];
      const cv = lienzo(220), out = reads(), lista = h("div", { cls: "ctls" });
      etapas.forEach((e, i) => lista.append(i === 0
        ? slider("Potencia inicial (dBm)", { min: -30, max: 60, value: e[1], onInput: (x) => { e[1] = x; draw(); } })
        : slider(e[0] + " (dB)", { min: -140, max: 50, value: e[1], onInput: (x) => { e[1] = x; draw(); } })));
      el.append(h("h3", { text: "Conversor" }), grid(num("Valor", v, (x) => { v = x; calc(); }), select("Unidad", [["W", "W"], ["mW", "mW"], ["uW", "µW"], ["dBm", "dBm"], ["dBW", "dBW"]], u, (x) => { u = x; calc(); })), conv,
        h("h3", { text: "Diagrama de niveles" }), lista, cv, out, nota("En dB todo se suma: P<sub>salida</sub> (dBm) = P<sub>entrada</sub> (dBm) + ganancias − pérdidas. Prueba a poner la pérdida de un enlace real (100–140 dB) y mira cuánta potencia llega."));
      calc();
      function draw() {
        const P = PAL(); let acc = 0;
        const niv = etapas.map((e) => (acc += e[1]));
        const xs = niv.map((_, i) => i);
        plot(cv, [{ x: xs, y: niv, color: P.accent, dots: true, r: 5 }, { x: xs, y: niv, color: P.accent }], { xticks: xs, xfmt: (i) => etapas[i]?.[0].split(" ")[0] || "", ylabel: "dBm" });
        lecturas(out, [["Potencia final", es(acc, 4) + " dBm"], ["En vatios", D.fmtSI(D.dbmToW(acc), "W")], ["Ganancia total", es(acc - etapas[0][1], 4) + " dB"]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "ruido", icono: "🌫️", titulo: "Ruido en cascada (Friis)", desc: "Ordena LNA, cable y mezclador y mira cómo cambia la figura de ruido.",
    montar(el) {
      let st = [{ n: "LNA", g: 20, nf: 1 }, { n: "Cable", g: -4, nf: 4 }, { n: "Mezclador", g: -7, nf: 8 }];
      let B = 20e6, snr = 5, cableAntes = false;
      const cv = lienzo(200), out = reads(), ctlBox = h("div");
      const build = () => {
        ctlBox.innerHTML = "";
        st.forEach((e) => ctlBox.append(grid(
          slider(`${e.n}: ganancia (dB)`, { min: -15, max: 35, step: 0.5, value: e.g, onInput: (v) => { e.g = v; if (e.n === "Cable") e.nf = -v; build(); draw(); } }),
          e.n === "Cable" ? h("span", { cls: "note", text: "Un pasivo a 290 K tiene NF = pérdida." }) : slider(`${e.n}: NF (dB)`, { min: 0.3, max: 15, step: 0.1, value: e.nf, onInput: (v) => { e.nf = v; draw(); } }),
        )));
      };
      el.append(grid(
        h("label", { cls: "ctl chk" }, [h("input", { type: "checkbox", onchange: (ev) => { cableAntes = ev.target.checked; draw(); } }), " Poner el cable antes del LNA"]),
        slider("Ancho de banda", { min: 1e4, max: 1e8, value: B, log: true, fmt: (v) => D.fmtSI(v, "Hz"), onInput: (v) => { B = v; draw(); } }),
        slider("SNR mínima (dB)", { min: -5, max: 30, value: snr, onInput: (v) => { snr = v; draw(); } }),
      ), ctlBox, cv, out, nota("Activa «cable antes del LNA»: la pérdida del cable se suma casi entera a la figura de ruido. Por eso el LNA va pegado a la antena (en la torre o en el LNB de la parabólica)."));
      build();
      function draw() {
        const P = PAL();
        const orden = cableAntes ? [st[1], st[0], st[2]] : st;
        const r = D.friisNoise(orden.map((e) => ({ g: e.g, nf: e.nf })));
        let G = 1; const contrib = orden.map((e, i) => { const f = 10 ** (e.nf / 10), c = i === 0 ? f : (f - 1) / G; G *= 10 ** (e.g / 10); return c; });
        const xs = orden.map((_, i) => i);
        plot(cv, [{ x: xs, y: contrib.map((c, i) => (i === 0 ? c - 1 : c)), stem: true, color: P.a2 }], { xticks: xs, xfmt: (i) => orden[i]?.n || "", ylabel: "aporte a (F − 1)", ylim: [0, Math.max(...contrib.map((c, i) => (i === 0 ? c - 1 : c))) * 1.2 + 0.01], xlim: [-0.5, 2.5] });
        const sens = -174 + 10 * Math.log10(B) + r.NF + snr;
        lecturas(out, [["NF total", es(r.NF) + " dB", r.NF > 6 ? "bad" : "good"], ["T. de ruido", es((r.F - 1) * 290) + " K"], ["Ganancia total", es(r.G) + " dB"], ["Ruido en B", es(-174 + 10 * Math.log10(B)) + " dBm"], ["Sensibilidad", es(sens, 4) + " dBm"]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "am", icono: "📻", titulo: "Modulación AM", desc: "Índice de modulación, envolvente, sobremodulación y espectro.",
    montar(el) {
      let m = 0.7, modo = "am", fc = 20;
      const cvT = lienzo(220), cvF = lienzo(170), out = reads();
      el.append(grid(
        select("Tipo", [["am", "AM convencional (DSB-FC)"], ["dsb", "DSB-SC (portadora suprimida)"], ["ssb", "SSB (banda lateral superior)"]], modo, (v) => { modo = v; draw(); }),
        slider("Índice m", { min: 0, max: 1.6, step: 0.01, value: m, fmt: (v) => es(v), onInput: (v) => { m = v; draw(); } }),
        slider("f꜀ / fₘ", { min: 5, max: 40, value: fc, onInput: (v) => { fc = v; draw(); } }),
      ), cvT, cvF, out, nota("Sube m por encima de 1: la envolvente (línea discontinua) se «dobla» y un detector de envolvente ya no puede recuperar el mensaje. En DSB-SC la envolvente tampoco sigue al mensaje: hace falta detección coherente."));
      function draw() {
        const P = PAL(), t = linspace(0, 2, 1600), w = 2 * Math.PI;
        const s = t.map((x) => {
          const msg = Math.cos(w * x);
          if (modo === "am") return (1 + m * msg) * Math.cos(w * fc * x);
          if (modo === "dsb") return m * msg * Math.cos(w * fc * x);
          return (m / 2) * Math.cos(w * (fc + 1) * x);
        });
        const env = t.map((x) => (modo === "am" ? 1 + m * Math.cos(w * x) : modo === "dsb" ? m * Math.cos(w * x) : m / 2));
        plot(cvT, [{ x: t, y: s, color: P.accent, width: 1.2 }, { x: t, y: env, color: P.a3, dash: [6, 4], label: "envolvente / mensaje" }], { xlabel: "t / Tₘ", ylim: [-2.8, 2.8] });
        const lines = modo === "am" ? [[fc - 1, m / 2], [fc, 1], [fc + 1, m / 2]] : modo === "dsb" ? [[fc - 1, m / 2], [fc + 1, m / 2]] : [[fc + 1, m / 2]];
        plot(cvF, [{ x: lines.map((l) => l[0]), y: lines.map((l) => l[1]), stem: true, color: P.a2 }], { xlim: [fc - 4, fc + 4], ylim: [0, 1.2], xlabel: "frecuencia (en múltiplos de fₘ)", ylabel: "amplitud" });
        const pc = modo === "am" ? 1 : 0, pl = (m * m) / 4, ptot = pc / 2 + (modo === "ssb" ? pl / 2 : pl), util = modo === "ssb" ? pl / 2 : pl;
        lecturas(out, [["Ancho de banda", modo === "ssb" ? "1·fₘ" : "2·fₘ"], ["Eficiencia", es(ptot ? (100 * util) / ptot : 0) + " %"], ["Potencia / P꜀", modo === "am" ? es(1 + (m * m) / 2) : "—"], ["Estado", m > 1 && modo === "am" ? "¡Sobremodulación!" : "Correcto", m > 1 && modo === "am" ? "bad" : "good"]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "fm", icono: "🎚️", titulo: "Modulación FM y Bessel", desc: "Índice β, bandas laterales de Bessel y regla de Carson.",
    montar(el) {
      let beta = 2, fm = 15;
      const cvT = lienzo(200), cvF = lienzo(200), out = reads();
      el.append(grid(
        slider("Índice β = Δf/fₘ", { min: 0, max: 12, step: 0.05, value: beta, fmt: (v) => es(v), onInput: (v) => { beta = v; draw(); } }),
        slider("fₘ (kHz)", { min: 1, max: 20, value: fm, onInput: (v) => { fm = v; draw(); } }),
      ), cvT, cvF, out, nota("Busca β ≈ 2,405: la portadora desaparece (primer cero de J₀). Las rayas en negativo indican fase invertida; la potencia total no cambia nunca, solo se redistribuye."));
      function draw() {
        const P = PAL(), t = linspace(0, 2, 1600), fc = 14;
        plot(cvT, [{ x: t, y: t.map((x) => Math.cos(2 * Math.PI * fc * x + beta * Math.sin(2 * Math.PI * x))), color: P.accent, width: 1.1 }, { x: t, y: t.map((x) => 1.25 * Math.cos(2 * Math.PI * x)), color: P.a3, dash: [6, 4], label: "mensaje" }], { xlabel: "t / Tₘ", ylim: [-1.5, 1.5] });
        const K = Math.ceil(beta + 6), ns = Array.from({ length: 2 * K + 1 }, (_, i) => i - K);
        const J = ns.map((n) => D.besselJ(n, beta));
        plot(cvF, [{ x: ns.map((n) => n * fm), y: J, stem: true, color: P.a2 }], { xlabel: "f − f꜀ (kHz)", ylabel: "Jₙ(β)", ylim: [-0.7, 1.05] });
        let acc = D.besselJ(0, beta) ** 2, k = 0;
        while (acc < 0.98 && k < 60) { k++; acc += 2 * D.besselJ(k, beta) ** 2; }
        lecturas(out, [["Δf", es(beta * fm) + " kHz"], ["Carson 2(Δf + fₘ)", es(2 * (beta * fm + fm)) + " kHz"], ["Ancho con 98 % de potencia", es(2 * k * fm) + " kHz"], ["Portadora |J₀|", es(Math.abs(D.besselJ(0, beta)))], ["Tipo", beta < 0.3 ? "Banda estrecha (NBFM)" : "Banda ancha (WBFM)"]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "receptor", icono: "🎛️", titulo: "Receptor superheterodino", desc: "Sintoniza, mira el oscilador local, la FI y la frecuencia imagen.",
    montar(el) {
      let banda = "fm", frf = 98.1, Q = 30;
      const B = { am: { min: 540, max: 1700, fi: 0.455 * 1000, u: "kHz", step: 10 }, fm: { min: 88.1, max: 107.9, fi: 10.7, u: "MHz", step: 0.2 } };
      const cv = lienzo(200), out = reads(), cont = h("div");
      const build = () => {
        cont.innerHTML = "";
        const b = B[banda];
        frf = Math.min(Math.max(frf, b.min), b.max);
        cont.append(grid(slider(`Emisora (${b.u})`, { min: b.min, max: b.max, step: b.step, value: frf, fmt: (v) => es(v, 4), onInput: (v) => { frf = v; draw(); } })));
      };
      el.append(grid(
        select("Banda", [["am", "AM (FI 455 kHz)"], ["fm", "FM (FI 10,7 MHz)"]], banda, (v) => { banda = v; frf = v === "am" ? 1000 : 98.1; build(); draw(); }),
        slider("Q del preselector", { min: 5, max: 200, value: Q, onInput: (v) => { Q = v; draw(); } }),
      ), cont, cv, out, nota("El rechazo de imagen de un circuito sintonizado simple es α = √(1 + Q²ρ²), con ρ = f<sub>img</sub>/f<sub>RF</sub> − f<sub>RF</sub>/f<sub>img</sub>. En AM la FI baja (455 kHz) deja la imagen cerca: hace falta más Q."));
      build();
      function draw() {
        const P = PAL(), b = B[banda], fi = b.fi, lo = frf + fi, img = frf + 2 * fi;
        const rho = img / frf - frf / img, alfa = Math.sqrt(1 + Q * Q * rho * rho);
        const xs = linspace(frf * 0.6, img * 1.15, 600);
        const resp = xs.map((f) => -10 * Math.log10(1 + Q * Q * (f / frf - frf / f) ** 2));
        plot(cv, [{ x: xs, y: resp, color: P.a2, fill: true, label: "filtro de RF (dB)" }], { ylim: [-60, 5], xlabel: b.u, marks: [{ x: frf, color: P.good, label: "RF" }, { x: lo, color: P.a3, label: "LO" }, { x: img, color: P.bad, label: "imagen" }] });
        lecturas(out, [["Oscilador local", es(lo, 5) + " " + b.u], ["FI", es(fi, 4) + " " + b.u], ["Imagen", es(img, 5) + " " + b.u, "bad"], ["Rechazo de imagen", es(20 * Math.log10(alfa)) + " dB", 20 * Math.log10(alfa) > 40 ? "good" : "bad"]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "muestreo", icono: "🎞️", titulo: "Muestreo y aliasing", desc: "Cambia la frecuencia de la señal y de muestreo y descubre el alias.",
    montar(el) {
      let f = 3, fs = 10, bits = 0;
      const cv = lienzo(230), cvF = lienzo(120), out = reads();
      el.append(grid(
        slider("Señal f (kHz)", { min: 0.5, max: 25, step: 0.1, value: f, fmt: (v) => es(v), onInput: (v) => { f = v; draw(); } }),
        slider("Muestreo fs (kHz)", { min: 2, max: 40, step: 0.5, value: fs, fmt: (v) => es(v), onInput: (v) => { fs = v; draw(); } }),
        select("Cuantización", [["0", "Sin cuantizar"], ["2", "2 bits"], ["3", "3 bits"], ["4", "4 bits"], ["8", "8 bits"]], "0", (v) => { bits = +v; draw(); }),
      ), cv, cvF, out, nota("Pon f = 7 kHz y fs = 10 kHz: las muestras (puntos) también encajan con una senoide de 3 kHz (línea discontinua). Tras muestrear es imposible distinguirlas: por eso se filtra <i>antes</i>."));
      function draw() {
        const P = PAL(), T = 1.2, t = linspace(0, T, 1200);
        const k = Math.round(f / fs), fa = Math.abs(f - k * fs), sign = f - k * fs < 0 ? -1 : 1;
        const q = (y) => (bits ? Math.round(((y + 1) / 2) * (2 ** bits - 1)) / (2 ** bits - 1) * 2 - 1 : y);
        const ts = []; for (let x = 0; x <= T + 1e-9; x += 1 / fs) ts.push(x);
        plot(cv, [
          { x: t, y: t.map((x) => Math.sin(2 * Math.PI * f * x)), color: P.muted, width: 1.2, label: `señal ${es(f)} kHz` },
          { x: t, y: t.map((x) => sign * Math.sin(2 * Math.PI * fa * x)), color: P.bad, dash: [6, 4], width: 1.8, label: `reconstruida ${es(fa)} kHz` },
          { x: ts, y: ts.map((x) => q(Math.sin(2 * Math.PI * f * x))), dots: true, r: 4, color: P.accent },
        ], { xlabel: "t (ms)", ylim: [-1.4, 1.5] });
        plot(cvF, [{ x: [f], y: [1], stem: true, color: P.muted }, { x: [fa], y: [0.8], stem: true, color: P.bad }], { xlim: [0, Math.max(25, fs)], ylim: [0, 1.2], xlabel: "kHz", marks: [{ x: fs / 2, color: P.a3, label: "fs/2" }] });
        const ok = fs >= 2 * f;
        lecturas(out, [["Nyquist (2f)", es(2 * f) + " kHz"], ["Estado", ok ? "Sin aliasing" : "¡Aliasing!", ok ? "good" : "bad"], ["Frecuencia percibida", es(fa) + " kHz"], ["SQNR teórica", bits ? es(6.02 * bits + 1.76) + " dB" : "—"]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "linea", icono: "〽️", titulo: "Codificación de línea y diagrama de ojo", desc: "NRZ, Manchester, AMI… y cómo el canal cierra el ojo.",
    montar(el) {
      let bits = "1011000011010", bw = 0.8, ruido = 0.05;
      const CODS = [["nrz-l", "NRZ-L"], ["nrz-i", "NRZ-I"], ["unipolar", "Unipolar"], ["rz", "RZ bipolar"], ["manchester", "Manchester"], ["ami", "AMI"]];
      const cv = lienzo(70 * CODS.length + 30), cvE = lienzo(220), out = reads();
      const inp = h("input", { type: "text", value: bits, inputmode: "numeric", "aria-label": "Bits", pattern: "[01]*" });
      inp.addEventListener("input", () => { bits = inp.value.replace(/[^01]/g, "").slice(0, 32) || "0"; draw(); });
      el.append(grid(h("label", { cls: "ctl" }, [h("span", { cls: "ctl-l", text: "Bits (0 y 1)" }), inp]),
        h("button", { cls: "btn ghost", type: "button", text: "Bits al azar", onclick: () => { inp.value = bits = Array.from({ length: 16 }, () => (Math.random() < 0.5 ? 0 : 1)).join(""); draw(); } })), cv,
        h("h3", { text: "Diagrama de ojo (NRZ por un canal pasa-bajas)" }),
        grid(slider("Ancho de banda del canal / tasa de bits", { min: 0.15, max: 2, step: 0.01, value: bw, fmt: (v) => es(v), onInput: (v) => { bw = v; drawEye(); } }),
          slider("Ruido (σ)", { min: 0, max: 0.4, step: 0.01, value: ruido, fmt: (v) => es(v), onInput: (v) => { ruido = v; drawEye(); } })), cvE, out,
        nota("Baja el ancho de banda del canal por debajo de ~0,5 × la tasa de bits: los pulsos se ensanchan, se pisan (ISI) y el ojo se cierra."));
      function draw() {
        const { c, w, h: H } = ctx2d(cv);
        const P = PAL(), b = bits.split("").map(Number), n = b.length, x0 = 100, W = w - x0 - 14, bw_ = W / n, rowH = 70;
        c.font = "12px Nunito, system-ui"; c.textBaseline = "middle";
        b.forEach((v, i) => { c.fillStyle = P.muted; c.textAlign = "center"; c.fillText(v, x0 + (i + 0.5) * bw_, 12); c.strokeStyle = P.line; c.beginPath(); c.moveTo(x0 + i * bw_, 22); c.lineTo(x0 + i * bw_, H); c.stroke(); });
        CODS.forEach(([id, nom], r) => {
          const lv = D.codificarLinea(b, id), yc = 30 + r * rowH + rowH / 2, A = rowH * 0.32;
          c.fillStyle = P.ink; c.textAlign = "left"; c.fillText(nom, 6, yc);
          c.strokeStyle = P.line; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(x0, yc); c.lineTo(x0 + W, yc); c.stroke(); c.setLineDash([]);
          c.strokeStyle = [P.accent, P.a2, P.a3, P.a4, P.good, P.bad][r]; c.lineWidth = 2; c.beginPath();
          lv.forEach((L, k) => { const xa = x0 + (k * bw_) / 2, xb = xa + bw_ / 2, y = yc - L * A; k ? c.lineTo(xa, y) : c.moveTo(xa, y); c.lineTo(xb, y); });
          c.stroke(); c.lineWidth = 1;
        });
        drawEye();
      }
      function drawEye() {
        const P = PAL(), sps = 32, nb = 300, r = D.rng(7), a = 1 - Math.exp((-2 * Math.PI * bw) / sps);
        const bitsE = [], y = []; let s = 0;
        for (let i = 0; i < nb; i++) { const v = r() < 0.5 ? -1 : 1; bitsE.push(v); for (let k = 0; k < sps; k++) { s += a * (v - s); y.push(s + ruido * D.gauss(r)); } }
        const off = Math.round(sps / 2), series = [];
        for (let i = 4; i < nb - 3 && series.length < 120; i++) { const seg = y.slice(i * sps - off, i * sps - off + 2 * sps + 1); series.push({ x: seg.map((_, k) => k / sps), y: seg, color: P.accent, width: 1 }); }
        // Muestreo al final de cada bit (donde el filtro RC ya ha subido al máximo).
        let minUno = Infinity, maxCero = -Infinity;
        for (let i = 4; i < nb; i++) { const v = y[i * sps + sps - 1]; if (bitsE[i] > 0) minUno = Math.min(minUno, v); else maxCero = Math.max(maxCero, v); }
        const aper = Math.max(0, (minUno - maxCero) / 2);
        plot(cvE, series, { xlim: [0, 2], ylim: [-1.6, 1.6], xlabel: "tiempo (bits)", marks: [{ x: 1.5 - 1 / sps, color: P.muted, label: "muestreo" }] });
        lecturas(out, [["Apertura vertical del ojo", es(Math.min(aper, 1) * 100) + " %", aper > 0.4 ? "good" : "bad"], ["Ancho de banda mínimo (Nyquist)", "0,5 × tasa de bits"]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "constelacion", icono: "✳️", titulo: "Constelaciones y ruido", desc: "BPSK a 256-QAM con ruido AWGN: mide la tasa de error.",
    montar(el) {
      let mod = "qam16", ebn0 = 12, fase = 0, nsym = 3000, seed = 1;
      const MODS = { bpsk: ["psk", 2, "BPSK"], qpsk: ["psk", 4, "QPSK"], psk8: ["psk", 8, "8-PSK"], qam16: ["qam", 16, "16-QAM"], qam64: ["qam", 64, "64-QAM"], qam256: ["qam", 256, "256-QAM"] };
      const cv = lienzo(0, 1), out = reads();
      cv.style.maxWidth = "440px";
      el.append(grid(
        select("Modulación", Object.entries(MODS).map(([k, v]) => [k, v[2]]), mod, (v) => { mod = v; draw(); }),
        slider("Eb/N0 (dB)", { min: -2, max: 30, step: 0.5, value: ebn0, fmt: (v) => es(v), onInput: (v) => { ebn0 = v; draw(); } }),
        slider("Error de fase (°)", { min: -30, max: 30, value: fase, onInput: (v) => { fase = v; draw(); } }),
        h("button", { cls: "btn ghost", type: "button", text: "Nuevo ruido", onclick: () => { seed++; draw(); } }),
      ), cv, out, nota("Con 64-QAM y Eb/N0 = 12 dB las nubes ya se tocan. Un pequeño error de fase gira toda la constelación: los puntos exteriores de QAM son los primeros en cruzar la frontera."));
      function draw() {
        const P = PAL(), [tipo, M] = MODS[mod], k = Math.log2(M), pts = D.constelacion(tipo, M);
        const esn0 = 10 ** (ebn0 / 10) * k, sigma = Math.sqrt(1 / (2 * esn0)), r = D.rng(seed), ph = (fase * Math.PI) / 180;
        const rx = [], ry = []; let err = 0;
        for (let i = 0; i < nsym; i++) {
          const s = Math.floor(r() * M), [a, b] = pts[s];
          const x = a * Math.cos(ph) - b * Math.sin(ph) + sigma * D.gauss(r), y = a * Math.sin(ph) + b * Math.cos(ph) + sigma * D.gauss(r);
          rx.push(x); ry.push(y);
          let best = 0, bd = Infinity; pts.forEach((p, j) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; best = j; } });
          if (best !== s) err++;
        }
        const lim = tipo === "psk" ? 1.7 : 1.6;
        plot(cv, [{ x: rx, y: ry, dots: true, r: 1.6, alpha: 0.35, color: P.accent }, { x: pts.map((p) => p[0]), y: pts.map((p) => p[1]), dots: true, r: 3.5, color: P.ink }], { xlim: [-lim, lim], ylim: [-lim, lim], xlabel: "I (en fase)", ylabel: "Q" });
        const ser = err / nsym, serT = D.serTeorica(tipo, M, esn0);
        lecturas(out, [["Bits por símbolo", k], ["Es/N0", es(10 * Math.log10(esn0)) + " dB"], ["SER medida", ser ? es(ser) : "< " + es(1 / nsym), ser > 0.01 ? "bad" : "good"], ["SER teórica", fase ? "—" : es(serT)], ["BER aprox. (Gray)", es(ser / k)]]);
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "shannon", icono: "🧮", titulo: "Capacidad de Shannon y BER", desc: "El límite de Shannon frente a las modulaciones reales.",
    montar(el) {
      let B = 20e6, snr = 20;
      const cv = lienzo(200), cvB = lienzo(240), out = reads();
      el.append(grid(
        slider("Ancho de banda", { min: 1e3, max: 4e8, value: B, log: true, fmt: (v) => D.fmtSI(v, "Hz"), onInput: (v) => { B = v; draw(); } }),
        slider("SNR (dB)", { min: -10, max: 50, step: 0.5, value: snr, fmt: (v) => es(v), onInput: (v) => { snr = v; draw(); } }),
      ), out, cv, h("h3", { text: "BER frente a Eb/N0" }), cvB, nota("La línea vertical a −1,59 dB es el límite absoluto de Shannon. Entre una curva y otra hay ~4 dB: es el precio de cada 2 bits más por símbolo."));
      function draw() {
        const P = PAL(), sx = linspace(-10, 50, 200);
        const C = D.shannon(B, 10 ** (snr / 10));
        plot(cv, [{ x: sx, y: sx.map((s) => Math.log2(1 + 10 ** (s / 10))), color: P.accent, label: "C/B (bit/s/Hz)" }], { xlabel: "SNR (dB)", marks: [{ x: snr, color: P.bad }], ylim: [0, 17] });
        lecturas(out, [["Capacidad", D.fmtSI(C, "bit/s")], ["Eficiencia máx.", es(C / B) + " bit/s/Hz"], ["M-QAM equivalente", "≈ " + Math.max(2, 2 ** Math.floor(C / B)) + " puntos"], ["Eb/N0 en el límite", es(10 * Math.log10(10 ** (snr / 10) / (C / B))) + " dB"]]);
        const e = linspace(-2, 24, 120), lg = (p) => (p > 1e-12 ? Math.log10(p) : NaN);
        const bpsk = e.map((x) => lg(D.Q(Math.sqrt(2 * 10 ** (x / 10)))));
        const qam = (M) => e.map((x) => lg(D.serTeorica("qam", M, 10 ** (x / 10) * Math.log2(M)) / Math.log2(M)));
        plot(cvB, [{ x: e, y: bpsk, color: P.accent, label: "BPSK/QPSK" }, { x: e, y: qam(16), color: P.a2, label: "16-QAM" }, { x: e, y: qam(64), color: P.a3, label: "64-QAM" }, { x: e, y: qam(256), color: P.a4, label: "256-QAM" }],
          { xlabel: "Eb/N0 (dB)", ylim: [-7, 0], yfmt: (v) => "10^" + v, marks: [{ x: -1.59, color: P.bad, label: "Shannon" }], hmarks: [{ y: -6, color: P.muted }] });
      }
      return draw;
    } },

  /* ---------------------------------------------------------------- */
  { id: "hamming", icono: "🛡️", titulo: "Hamming (7,4) y CRC", desc: "Codifica, mete un error y mira cómo el síndrome lo encuentra.",
    montar(el) {
      let data = [1, 0, 1, 1], err = 0;
      const box = h("div", { cls: "bits" }), out = reads(), crcOut = h("div", { cls: "crcbox" });
      let msg = "11010011101100", gen = "1011";
      const iMsg = h("input", { type: "text", value: msg, "aria-label": "Mensaje" }), iGen = h("input", { type: "text", value: gen, "aria-label": "Generador" });
      iMsg.addEventListener("input", () => { msg = iMsg.value.replace(/[^01]/g, "").slice(0, 24); drawCrc(); });
      iGen.addEventListener("input", () => { gen = iGen.value.replace(/[^01]/g, "").slice(0, 9); drawCrc(); });
      el.append(h("p", { cls: "note", text: "Toca los bits de datos para cambiarlos. Luego toca cualquier bit de la palabra transmitida para simular un error en el canal." }), box, out,
        h("h3", { text: "CRC (división módulo 2)" }), grid(h("label", { cls: "ctl" }, [h("span", { cls: "ctl-l", text: "Mensaje" }), iMsg]), h("label", { cls: "ctl" }, [h("span", { cls: "ctl-l", text: "Generador (p. ej. 1011 = x³+x+1)" }), iGen])), crcOut);
      function draw() {
        const cw = D.hammingEncode(data), rx = cw.slice(); if (err) rx[err - 1] ^= 1;
        const dec = D.hammingDecode(rx), names = ["p1", "p2", "d1", "p3", "d2", "d3", "d4"];
        box.innerHTML = "";
        box.append(h("div", { cls: "bitrow" }, [h("span", { cls: "label", text: "Datos" }), ...data.map((b, i) => h("button", { type: "button", cls: "bit d", text: b, onclick: () => { data[i] ^= 1; err = 0; draw(); } }))]));
        box.append(h("div", { cls: "bitrow" }, [h("span", { cls: "label", text: "Transmitido" }), ...cw.map((b, i) => h("span", { cls: "bit " + names[i][0], title: names[i] }, [h("small", { text: names[i] }), String(b)]))]));
        box.append(h("div", { cls: "bitrow" }, [h("span", { cls: "label", text: "Recibido" }), ...rx.map((b, i) => h("button", { type: "button", cls: "bit " + names[i][0] + (err === i + 1 ? " flip" : ""), text: b, onclick: () => { err = err === i + 1 ? 0 : i + 1; draw(); } }))]));
        lecturas(out, [["Síndrome (s3 s2 s1)", dec.pos.toString(2).padStart(3, "0") + " = " + dec.pos], ["Diagnóstico", dec.pos ? `Error en la posición ${dec.pos} (${names[dec.pos - 1]})` : "Sin errores", dec.pos ? "bad" : "good"], ["Datos corregidos", dec.data.join(""), dec.data.join("") === data.join("") ? "good" : "bad"], ["Tasa del código", "4/7 ≈ 0,571"]]);
      }
      function drawCrc() {
        if (gen.length < 2 || gen[0] !== "1" || !msg) { crcOut.innerHTML = "<p class='note'>El generador debe empezar por 1 y tener al menos 2 bits.</p>"; return; }
        const r = gen.length - 1, a = (msg + "0".repeat(r)).split("").map(Number), g = gen.split("").map(Number), pasos = [];
        for (let i = 0; i + r < a.length; i++) if (a[i]) { pasos.push(" ".repeat(i) + gen); for (let j = 0; j <= r; j++) a[i + j] ^= g[j]; pasos.push(" ".repeat(i) + a.slice(i, i + r + 1).join("") + "  ← XOR"); }
        const rest = D.crc(msg, gen);
        crcOut.innerHTML = "";
        crcOut.append(h("pre", { cls: "div", text: msg + "0".repeat(r) + "\n" + pasos.slice(0, 16).join("\n") + (pasos.length > 16 ? "\n…" : "") }),
          h("p", { html: `Resto (CRC de ${r} bits): <b class="mono">${rest}</b> &nbsp;·&nbsp; Trama enviada: <b class="mono">${msg}<span style="color:var(--accent)">${rest}</span></b>. El receptor divide la trama entera y, si el resto es 0, la acepta.` }));
      }
      draw(); drawCrc();
      return () => {};
    } },

  /* ---------------------------------------------------------------- */
  { id: "ofdm", icono: "🧩", titulo: "OFDM: subportadoras ortogonales", desc: "Subportadoras que se solapan sin interferirse, IFFT y prefijo cíclico.",
    montar(el) {
      let N = 8, cp = 0.25, seed = 3;
      const cvF = lienzo(200), cvT = lienzo(200), out = reads();
      el.append(grid(
        slider("Subportadoras", { min: 2, max: 32, value: N, onInput: (v) => { N = v; draw(); } }),
        slider("Prefijo cíclico", { min: 0, max: 0.5, step: 0.0625, value: cp, fmt: (v) => Math.round(v * 100) + " %", onInput: (v) => { cp = v; draw(); } }),
        h("button", { cls: "btn ghost", type: "button", text: "Otros datos", onclick: () => { seed++; draw(); } }),
      ), h("p", { cls: "label", text: "Espectro: cada subportadora es un sinc; en el centro de una, las demás valen cero" }), cvF,
        h("p", { cls: "label", text: "Símbolo OFDM en el tiempo (parte real) con su prefijo cíclico" }), cvT, out,
        nota("La PAPR (relación potencia de pico a media) crece con N: es el gran inconveniente de OFDM, porque obliga a usar amplificadores muy lineales. Por eso LTE usa SC-FDMA en la subida."));
      function draw() {
        const P = PAL(), f = linspace(-2, N + 1, 900), cols = [P.accent, P.a2, P.a3, P.a4];
        const sinc = (x) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
        const ser = Array.from({ length: N }, (_, k) => ({ x: f, y: f.map((x) => sinc(x - k)), color: cols[k % 4], width: 1.3 }));
        plot(cvF, [...ser, { x: Array.from({ length: N }, (_, k) => k), y: Array(N).fill(1), dots: true, r: 3.5, color: P.ink }], { xlabel: "frecuencia (× Δf)", ylim: [-0.3, 1.1] });
        const L = 256, r = D.rng(seed), re = new Float64Array(L), im = new Float64Array(L);
        for (let k = 0; k < N; k++) { const kk = k + 1; re[kk] = r() < 0.5 ? -1 : 1; im[kk] = r() < 0.5 ? -1 : 1; }
        // IFFT por conjugación: ifft(x) = conj(fft(conj(x)))/L
        for (let i = 0; i < L; i++) im[i] = -im[i];
        D.fft(re, im);
        const x = Array.from(re, (v) => v / Math.sqrt(N) * 4), ncp = Math.round(cp * L);
        const sig = [...x.slice(L - ncp), ...x], t = sig.map((_, i) => (i - ncp) / L);
        const pw = x.map((v, i) => v * v + (im[i] / Math.sqrt(N) * 4) ** 2), papr = 10 * Math.log10(Math.max(...pw) / (pw.reduce((a, b) => a + b, 0) / L));
        plot(cvT, [{ x: t.slice(0, ncp + 1), y: sig.slice(0, ncp + 1), color: P.bad, width: 1.6, label: "prefijo cíclico" }, { x: t.slice(ncp), y: sig.slice(ncp), color: P.accent, width: 1.4, label: "símbolo útil" }], { xlabel: "tiempo (× T útil)", xlim: [-0.5, 1] });
        lecturas(out, [["PAPR de este símbolo", es(papr) + " dB"], ["Eficiencia por el CP", es(100 / (1 + cp)) + " %"], ["Separación", "Δf = 1/T"]]);
      }
      return draw;
    } },
];
