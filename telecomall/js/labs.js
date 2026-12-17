// Laboratorios interactivos: controles deslizantes + gráficos en canvas + resultados calculados.
import * as c from "./calc.js";

const f = (v, d = 3) => c.fmt(v, d);
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#888";
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

// ---------- Utilidades de dibujo ----------
function setup(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 600, h = canvas.clientHeight || 240;
  if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}
const PAD = { l: 44, r: 12, t: 12, b: 26 };

/**
 * Dibuja una o varias curvas.
 * series: [{ pts: [[x,y]...] | fn: x=>y, color, width, dash, step, label, dots }]
 */
function plot(canvas, { x: [x0, x1], y: [y0, y1], series, xlabel = "", ylabel = "", xticks, yticks, marks = [] }) {
  const { ctx, w, h } = setup(canvas);
  const W = w - PAD.l - PAD.r, H = h - PAD.t - PAD.b;
  const X = (x) => PAD.l + ((x - x0) / (x1 - x0)) * W;
  const Y = (y) => PAD.t + (1 - (y - y0) / (y1 - y0)) * H;
  ctx.font = "11px Nunito, system-ui, sans-serif";
  ctx.strokeStyle = css("--line"); ctx.fillStyle = css("--muted"); ctx.lineWidth = 1;
  const xt = xticks || niceTicks(x0, x1, 6), yt = yticks || niceTicks(y0, y1, 5);
  ctx.textAlign = "center";
  for (const t of xt) { ctx.beginPath(); ctx.moveTo(X(t), PAD.t); ctx.lineTo(X(t), PAD.t + H); ctx.stroke(); ctx.fillText(f(t), X(t), h - 9); }
  ctx.textAlign = "right";
  for (const t of yt) { ctx.beginPath(); ctx.moveTo(PAD.l, Y(t)); ctx.lineTo(PAD.l + W, Y(t)); ctx.stroke(); ctx.fillText(f(t), PAD.l - 5, Y(t) + 4); }
  if (y0 < 0 && y1 > 0) { ctx.strokeStyle = css("--muted"); ctx.beginPath(); ctx.moveTo(PAD.l, Y(0)); ctx.lineTo(PAD.l + W, Y(0)); ctx.stroke(); }
  ctx.textAlign = "right"; if (xlabel) ctx.fillText(xlabel, PAD.l + W, PAD.t + H - 4);
  ctx.textAlign = "left"; if (ylabel) ctx.fillText(ylabel, PAD.l + 4, PAD.t + 10);
  ctx.save(); ctx.beginPath(); ctx.rect(PAD.l, PAD.t, W, H); ctx.clip();
  for (const m of marks) {
    ctx.strokeStyle = m.color || css("--mark"); ctx.setLineDash([4, 4]); ctx.beginPath();
    if (m.x !== undefined) { ctx.moveTo(X(m.x), PAD.t); ctx.lineTo(X(m.x), PAD.t + H); }
    else { ctx.moveTo(PAD.l, Y(m.y)); ctx.lineTo(PAD.l + W, Y(m.y)); }
    ctx.stroke(); ctx.setLineDash([]);
    if (m.label) { ctx.fillStyle = m.color || css("--mark"); ctx.textAlign = "left"; ctx.fillText(m.label, m.x !== undefined ? X(m.x) + 4 : PAD.l + 4, m.x !== undefined ? PAD.t + 12 : Y(m.y) - 4); }
  }
  for (const s of series) {
    const pts = s.pts || Array.from({ length: 600 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / 599; return [x, s.fn(x)]; });
    ctx.strokeStyle = s.color || css("--accent"); ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = s.width || 2;
    ctx.setLineDash(s.dash || []);
    if (s.stems) {
      for (const [x, y] of pts) { ctx.beginPath(); ctx.moveTo(X(x), Y(Math.max(y0, 0))); ctx.lineTo(X(x), Y(y)); ctx.stroke(); ctx.beginPath(); ctx.arc(X(x), Y(y), 3, 0, 7); ctx.fill(); }
    } else if (s.dots) {
      for (const [x, y] of pts) { ctx.beginPath(); ctx.arc(X(x), Y(y), s.r || 3, 0, 7); ctx.fill(); }
    } else {
      ctx.beginPath();
      pts.forEach(([x, y], i) => {
        if (!isFinite(y)) return;
        if (i === 0) ctx.moveTo(X(x), Y(y));
        else if (s.step) { ctx.lineTo(X(x), Y(pts[i - 1][1])); ctx.lineTo(X(x), Y(y)); }
        else ctx.lineTo(X(x), Y(y));
      });
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  ctx.restore();
  return { X, Y, ctx };
}
function niceTicks(a, b, n) {
  const span = b - a, raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n) || mag * 10;
  const out = [];
  for (let t = Math.ceil(a / step) * step; t <= b + 1e-9; t += step) out.push(Number(t.toPrecision(10)));
  return out;
}

// ---------- Marco común ----------
/**
 * Crea un laboratorio con controles y un área de dibujo.
 * controls: [{ id, label, min, max, step, value, unit, fmt, type: "range"|"select"|"text", options }]
 */
function frame(root, { controls, canvases = 1, height = 240, update, extra = "" }) {
  root.innerHTML = `
    <div class="lab-ctrls">${controls.map((k) => {
      if (k.type === "select") return `<label class="ctl"><span>${k.label}</span><select data-k="${k.id}">${k.options.map(([v, t]) => `<option value="${v}"${v == k.value ? " selected" : ""}>${t}</option>`).join("")}</select></label>`;
      if (k.type === "text") return `<label class="ctl"><span>${k.label}</span><input type="text" data-k="${k.id}" value="${esc(k.value)}" autocomplete="off" spellcheck="false"></label>`;
      return `<label class="ctl"><span>${k.label} <b data-v="${k.id}"></b></span><input type="range" data-k="${k.id}" min="${k.min}" max="${k.max}" step="${k.step || 1}" value="${k.value}"></label>`;
    }).join("")}</div>
    ${Array.from({ length: canvases }, (_, i) => `<canvas class="plot" data-c="${i}" style="height:${Array.isArray(height) ? height[i] : height}px"></canvas>`).join("")}
    ${extra}
    <div class="lab-out" aria-live="polite"></div>`;
  const vals = () => {
    const v = {};
    for (const k of controls) {
      const el = root.querySelector(`[data-k="${k.id}"]`);
      v[k.id] = k.type === "select" || k.type === "text" ? el.value : Number(el.value);
      const b = root.querySelector(`[data-v="${k.id}"]`);
      if (b) b.textContent = k.fmt ? k.fmt(v[k.id]) : `${f(v[k.id])}${k.unit ? " " + k.unit : ""}`;
    }
    return v;
  };
  const cvs = [...root.querySelectorAll("canvas")];
  const out = root.querySelector(".lab-out");
  const run = () => { try { update(vals(), cvs, out, root); } catch (e) { console.error(e); } };
  root.querySelectorAll("[data-k]").forEach((el) => el.addEventListener("input", run));
  const ro = new ResizeObserver(() => run());
  cvs.forEach((cv) => ro.observe(cv));
  run();
  return run;
}
const kv = (pairs) => `<div class="kv">${pairs.map(([k, v, hint]) => `<div><span>${k}</span><b>${v}</b>${hint ? `<small>${hint}</small>` : ""}</div>`).join("")}</div>`;

// ---------- Laboratorios ----------
export const LABS = [
  {
    id: "db", titulo: "Calculadora de decibelios", icono: "📈", tema: "decibelios",
    desc: "Mueve la potencia y mira su equivalencia en mW, dBm y dBW; suma dos señales y aplica ganancias.",
    run(root) {
      frame(root, {
        controls: [
          { id: "p", label: "Potencia", min: -60, max: 50, step: 1, value: 20, unit: "dBm" },
          { id: "g", label: "Ganancia/pérdida", min: -40, max: 40, step: 1, value: -3, unit: "dB" },
          { id: "p2", label: "Segunda señal", min: -60, max: 50, step: 1, value: 20, unit: "dBm" },
        ],
        canvases: 1, height: 200,
        update(v, [cv], out) {
          const mw = c.dbmToMw(v.p), out1 = v.p + v.g, sum = c.sumDbm(v.p, v.p2);
          plot(cv, { x: [-60, 50], y: [0, 1], xlabel: "dBm", series: [], marks: [
            { x: v.p, label: "P", color: css("--accent") }, { x: out1, label: "P + G", color: css("--blue") }, { x: sum, label: "P + P₂", color: css("--good") },
            { x: -100 + 0, label: "" }, { x: 0, label: "1 mW", color: css("--muted") }, { x: 30, label: "1 W", color: css("--muted") }],
          });
          out.innerHTML = kv([
            ["P", `${v.p} dBm`, `${c.si(mw / 1000, "W")} · ${f(v.p - 30)} dBW`],
            ["P con ganancia", `${f(out1)} dBm`, `${c.si(c.dbmToW(out1), "W")} (×${f(c.fromDb(v.g))})`],
            ["P + P₂ (suma de potencias)", `${f(sum)} dBm`, `${c.si(c.dbmToW(v.p), "W")} + ${c.si(c.dbmToW(v.p2), "W")}`],
            ["Ojo", `${v.p} + ${v.p2} ≠ ${v.p + v.p2} dBm`, "Las potencias se suman en vatios, no en dBm"],
          ]);
        },
      });
    },
  },
  {
    id: "fourier", titulo: "Síntesis de Fourier", icono: "〰️", tema: "senales",
    desc: "Construye una onda cuadrada, triangular o diente de sierra sumando armónicos y observa su espectro.",
    run(root) {
      frame(root, {
        controls: [
          { id: "w", label: "Forma", type: "select", value: "sq", options: [["sq", "Cuadrada"], ["tri", "Triangular"], ["saw", "Diente de sierra"]] },
          { id: "n", label: "Armónicos", min: 1, max: 40, value: 5 },
          { id: "f0", label: "Fundamental", min: 1, max: 5, value: 1, unit: "kHz" },
        ],
        canvases: 2, height: [200, 160],
        update(v, [cv, cs], out) {
          const terms = [];
          for (let k = 1; terms.length < v.n && k < 200; k++) {
            if (v.w === "sq" && k % 2 === 1) terms.push([k, 4 / (Math.PI * k), 0]);
            if (v.w === "tri" && k % 2 === 1) terms.push([k, (8 / (Math.PI * Math.PI * k * k)) * (((k - 1) / 2) % 2 ? -1 : 1), 0]);
            if (v.w === "saw") terms.push([k, (2 / (Math.PI * k)) * (k % 2 ? 1 : -1), 0]);
          }
          const s = (t) => terms.reduce((a, [k, A, cos]) => a + A * (cos ? Math.cos(2 * Math.PI * k * v.f0 * t) : Math.sin(2 * Math.PI * k * v.f0 * t)), 0);
          const ideal = (t) => {
            const p = (t * v.f0) % 1;
            if (v.w === "sq") return p < 0.5 ? 1 : -1;
            if (v.w === "tri") return p < 0.25 ? 4 * p : p < 0.75 ? 2 - 4 * p : 4 * p - 4;
            return p < 0.5 ? 2 * p : 2 * p - 2;
          };
          const T = 2 / v.f0;
          plot(cv, { x: [0, T], y: [-1.5, 1.5], xlabel: "t (ms)", series: [
            { fn: ideal, color: css("--muted"), width: 1, dash: [3, 3] },
            { fn: s, color: css("--accent") }] });
          const maxk = terms[terms.length - 1][0];
          plot(cs, { x: [0, (maxk + 1) * v.f0], y: [0, 1.4], xlabel: "f (kHz)", ylabel: "|amplitud|", series: [{ pts: terms.map(([k, A]) => [k * v.f0, Math.abs(A)]), stems: true, color: css("--blue") }] });
          out.innerHTML = kv([
            ["Armónicos usados", terms.map((t) => t[0]).slice(0, 10).join(", ") + (terms.length > 10 ? "…" : "")],
            ["Ancho de banda", `${f(maxk * v.f0)} kHz`, "Más armónicos = flancos más rectos = más ancho de banda"],
            ["Fenómeno de Gibbs", v.w !== "tri" ? "~9 % de sobreoscilación" : "No aparece (señal continua)", "en las discontinuidades"],
          ]);
        },
      });
    },
  },
  {
    id: "ruido", titulo: "Señal, ruido y sensibilidad", icono: "🌫️", tema: "ruido",
    desc: "Ajusta el ancho de banda, la figura de ruido y la potencia recibida y mira cómo cambia la SNR.",
    run(root) {
      let seed = 1;
      const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-12)) * Math.cos(2 * Math.PI * rand());
      frame(root, {
        controls: [
          { id: "s", label: "Señal recibida", min: -120, max: -40, value: -90, unit: "dBm" },
          { id: "b", label: "Ancho de banda (log)", min: 3, max: 8.3, step: 0.1, value: 7, fmt: (x) => c.si(Math.pow(10, x), "Hz") },
          { id: "nf", label: "Figura de ruido", min: 0, max: 15, step: 0.5, value: 6, unit: "dB" },
        ],
        canvases: 1, height: 200,
        update(v, [cv], out) {
          const B = Math.pow(10, v.b), N = c.thermalNoiseDbm(B) + v.nf, snr = v.s - N;
          const A = 1, sig = A / Math.sqrt(c.fromDb(Math.max(-20, Math.min(40, snr))) * 2);
          seed = 7;
          const pts = Array.from({ length: 400 }, (_, i) => [i / 100, Math.sin(2 * Math.PI * i / 100) + sig * gauss()]);
          plot(cv, { x: [0, 4], y: [-3, 3], xlabel: "t (periodos)", series: [{ fn: (t) => Math.sin(2 * Math.PI * t), color: css("--muted"), width: 1, dash: [3, 3] }, { pts, color: css("--accent"), width: 1.2 }] });
          const q = snr > 25 ? "excelente (256-QAM posible)" : snr > 15 ? "buena (16/64-QAM)" : snr > 5 ? "justa (QPSK)" : snr > 0 ? "muy mala (BPSK con FEC)" : "señal enterrada en el ruido";
          out.innerHTML = kv([
            ["Ruido térmico kTB", `${f(c.thermalNoiseDbm(B))} dBm`, `−174 + 10·log(${c.si(B, "Hz")})`],
            ["Ruido total (con NF)", `${f(N)} dBm`],
            ["SNR", `${f(snr)} dB`, q],
            ["Temperatura de ruido", `${f(c.noiseTemp(v.nf))} K`, "Te = 290·(F − 1)"],
          ]);
        },
      });
    },
  },
  {
    id: "shannon", titulo: "Shannon vs. Nyquist", icono: "🚰", tema: "capacidad",
    desc: "Compara la capacidad máxima con ruido (Shannon) y la de cada modulación (Nyquist).",
    run(root) {
      frame(root, {
        controls: [
          { id: "b", label: "Ancho de banda", min: 1, max: 100, value: 20, unit: "MHz" },
          { id: "snr", label: "SNR", min: -10, max: 50, value: 20, unit: "dB" },
        ],
        canvases: 1, height: 230,
        update(v, [cv], out) {
          const C = c.shannon(v.b, v.snr);
          const mods = [[2, "BPSK"], [4, "QPSK"], [16, "16-QAM"], [64, "64-QAM"], [256, "256-QAM"], [1024, "1024-QAM"]];
          plot(cv, { x: [-10, 50], y: [0, 17], xlabel: "SNR (dB)", ylabel: "bit/s/Hz", series: [
            { fn: (s) => Math.log2(1 + c.fromDb(s)), color: css("--accent") },
            ...mods.map(([M]) => ({ fn: () => Math.log2(M), color: css("--line"), width: 1, dash: [2, 4] })),
          ], marks: [{ x: v.snr, label: `${f(C / v.b)} bit/s/Hz`, color: css("--blue") }] });
          const req = mods.map(([M, n]) => `${n}: ${f(c.shannonMinSnr(Math.log2(M), 1), 2)} dB`).join(" · ");
          out.innerHTML = kv([
            ["Capacidad de Shannon", `${f(C)} Mbit/s`, `${v.b} · log₂(1 + ${f(c.fromDb(v.snr))})`],
            ["Eficiencia espectral", `${f(C / v.b)} bit/s/Hz`],
            ["Nyquist con 64-QAM", `${f(c.nyquist(v.b, 64))} Mbit/s`, "solo si la SNR lo permite"],
            ["SNR mínima teórica (Shannon) por modulación", req, "Los sistemas reales necesitan unos dB más"],
          ]);
        },
      });
    },
  },
  {
    id: "modulacion", titulo: "AM, FM y PM", icono: "📻", tema: "mod-analogica",
    desc: "Observa la señal moduladora, la portadora y la señal modulada en amplitud, frecuencia o fase.",
    run(root) {
      frame(root, {
        controls: [
          { id: "t", label: "Tipo", type: "select", value: "am", options: [["am", "AM"], ["fm", "FM"], ["pm", "PM"], ["ask", "ASK (digital)"], ["fsk", "FSK (digital)"], ["bpsk", "BPSK (digital)"]] },
          { id: "m", label: "Índice de modulación", min: 0, max: 2, step: 0.05, value: 0.7 },
          { id: "fc", label: "Portadora / mensaje", min: 5, max: 30, value: 12, unit: "×" },
        ],
        canvases: 2, height: [130, 190],
        update(v, [cm, cs], out) {
          const bits = [1, 0, 1, 1, 0, 0, 1, 0];
          const dig = v.t === "ask" || v.t === "fsk" || v.t === "bpsk";
          const msg = dig ? (t) => (bits[Math.min(7, Math.floor(t * 4))] ? 1 : -1) : (t) => Math.sin(2 * Math.PI * t);
          const fc = v.fc;
          let sig;
          if (v.t === "am") sig = (t) => (1 + v.m * msg(t)) * Math.cos(2 * Math.PI * fc * t) / (1 + v.m);
          if (v.t === "fm") sig = (t) => Math.cos(2 * Math.PI * fc * t - v.m * 4 * Math.cos(2 * Math.PI * t));
          if (v.t === "pm") sig = (t) => Math.cos(2 * Math.PI * fc * t + v.m * 2 * msg(t));
          if (v.t === "ask") sig = (t) => (msg(t) > 0 ? 1 : 0.15) * Math.cos(2 * Math.PI * fc * t);
          if (v.t === "fsk") { sig = (t) => { const k = Math.floor(t * 4); let ph = 0; for (let i = 0; i < k; i++) ph += 2 * Math.PI * (bits[i] ? fc * 1.5 : fc * 0.75) * 0.25; return Math.cos(ph + 2 * Math.PI * (bits[Math.min(7, k)] ? fc * 1.5 : fc * 0.75) * (t - k / 4)); }; }
          if (v.t === "bpsk") sig = (t) => msg(t) * Math.cos(2 * Math.PI * fc * t);
          plot(cm, { x: [0, 2], y: [-1.3, 1.3], xlabel: dig ? "bits: 1 0 1 1 0 0 1 0" : "mensaje", series: [{ fn: msg, color: css("--blue"), step: dig }] });
          plot(cs, { x: [0, 2], y: [-1.3, 1.3], xlabel: "señal modulada", series: [
            ...(v.t === "am" ? [{ fn: (t) => (1 + v.m * msg(t)) / (1 + v.m), color: css("--mark"), width: 1, dash: [4, 3] }] : []),
            { fn: sig, color: css("--accent"), width: 1.4 }] });
          const notes = {
            am: v.m > 1 ? "⚠️ Sobremodulación: la envolvente se invierte y aparece distorsión." : `Eficiencia: ${f(c.amEfficiency(v.m) * 100)} % de la potencia en las bandas laterales.`,
            fm: `β = ${f(v.m * 4)}. Carson: B ≈ 2(β + 1)·fm = ${f(2 * (v.m * 4 + 1))}·fm. Amplitud constante.`,
            pm: "La fase sigue al mensaje; la frecuencia instantánea cambia donde el mensaje varía más rápido.",
            ask: "Un 1 = portadora fuerte; un 0 = portadora débil (OOK si es nula). Sensible al ruido de amplitud.",
            fsk: "Un 1 = frecuencia alta; un 0 = frecuencia baja. Base de Bluetooth (GFSK).",
            bpsk: "Un 0 invierte la fase 180°. Es la modulación digital más robusta: 1 bit por símbolo.",
          };
          out.innerHTML = `<p class="note">${notes[v.t]}</p>`;
        },
      });
    },
  },
  {
    id: "muestreo", titulo: "Muestreo y aliasing", icono: "🎚️", tema: "muestreo",
    desc: "Muestrea un tono y comprueba cuándo se reconstruye bien y cuándo aparece un alias.",
    run(root) {
      frame(root, {
        controls: [
          { id: "f", label: "Frecuencia del tono", min: 1, max: 20, step: 0.5, value: 3, unit: "kHz" },
          { id: "fs", label: "Frecuencia de muestreo", min: 2, max: 40, step: 0.5, value: 10, unit: "kHz" },
          { id: "n", label: "Bits de cuantificación", min: 1, max: 8, value: 4 },
        ],
        canvases: 1, height: 240,
        update(v, [cv], out) {
          const T = 1; // ms
          const lv = Math.pow(2, v.n), q = (x) => Math.round(((x + 1) / 2) * (lv - 1)) / (lv - 1) * 2 - 1;
          const samples = [];
          for (let t = 0; t <= T + 1e-9; t += 1 / v.fs) samples.push([t, q(Math.sin(2 * Math.PI * v.f * t))]);
          const fa = c.aliasFreq(v.f, v.fs);
          const k = Math.round(v.f / v.fs), aliasSign = v.f - k * v.fs >= 0 ? 1 : -1;
          plot(cv, { x: [0, T], y: [-1.3, 1.3], xlabel: "t (ms)", series: [
            { fn: (t) => Math.sin(2 * Math.PI * v.f * t), color: css("--muted"), width: 1 },
            ...(v.fs < 2 * v.f ? [{ fn: (t) => aliasSign * Math.sin(2 * Math.PI * fa * t), color: css("--bad"), width: 2, dash: [5, 3] }] : []),
            { pts: samples, stems: true, color: css("--accent") }] });
          const ok = v.fs >= 2 * v.f;
          out.innerHTML = kv([
            ["Nyquist", `fs ≥ ${f(2 * v.f)} kHz`, ok ? "✔ Se cumple: el tono se reconstruye" : "✘ No se cumple: aparece un alias"],
            ["Frecuencia aparente", `${f(ok ? v.f : fa)} kHz`, ok ? "" : "en rojo, la sinusoide que «ven» las muestras"],
            ["Niveles", `${lv}`, `SQNR ≈ ${f(c.sqnr(v.n))} dB`],
            ["Tasa PCM", `${f(v.fs * v.n)} kbit/s`, "fs × n"],
          ]);
        },
      });
    },
  },
  {
    id: "constelacion", titulo: "Constelaciones y ruido", icono: "✳️", tema: "mod-digital",
    desc: "Elige una modulación digital, añade ruido y observa cuándo los símbolos empiezan a confundirse.",
    run(root) {
      frame(root, {
        controls: [
          { id: "m", label: "Modulación", type: "select", value: "16", options: [["2", "BPSK"], ["4", "QPSK"], ["8", "8-PSK"], ["16", "16-QAM"], ["64", "64-QAM"], ["256", "256-QAM"]] },
          { id: "snr", label: "SNR", min: 0, max: 40, value: 20, unit: "dB" },
        ],
        canvases: 1, height: 320,
        update(v, [cv], out) {
          const M = Number(v.m);
          let pts = [];
          if (M <= 8) pts = Array.from({ length: M }, (_, i) => [Math.cos((2 * Math.PI * i) / M + (M === 4 ? Math.PI / 4 : 0)), Math.sin((2 * Math.PI * i) / M + (M === 4 ? Math.PI / 4 : 0))]);
          else { const L = Math.sqrt(M); for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) pts.push([2 * i - L + 1, 2 * j - L + 1]); }
          const Es = pts.reduce((s, [x, y]) => s + x * x + y * y, 0) / M;
          pts = pts.map(([x, y]) => [x / Math.sqrt(Es), y / Math.sqrt(Es)]);
          const sigma = Math.sqrt(1 / c.fromDb(v.snr) / 2);
          let seed = 3; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
          const g = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
          const rx = [], N = 1200; let err = 0;
          for (let i = 0; i < N; i++) {
            const k = i % M, [x, y] = pts[k], p = [x + sigma * g(), y + sigma * g()];
            rx.push(p);
            let best = 0, bd = Infinity; pts.forEach(([a, b], j) => { const d = (a - p[0]) ** 2 + (b - p[1]) ** 2; if (d < bd) { bd = d; best = j; } });
            if (best !== k) err++;
          }
          const lim = 1.7;
          plot(cv, { x: [-lim, lim], y: [-lim, lim], xlabel: "I", ylabel: "Q", series: [{ pts: rx, dots: true, r: 1.4, color: css("--blue") }, { pts, dots: true, r: 4, color: css("--accent") }] });
          const ser = err / N;
          out.innerHTML = kv([
            ["Bits por símbolo", `${Math.log2(M)}`],
            ["Símbolos erróneos (simulados)", `${f(ser * 100, 2)} %`, ser < 0.001 ? "✔ Enlace limpio" : ser < 0.05 ? "Corregible con FEC" : "✘ Demasiados errores: baja de modulación"],
            ["SNR teórica de Shannon para esta eficiencia", `${f(c.shannonMinSnr(Math.log2(M), 1), 2)} dB`],
          ]);
        },
      });
    },
  },
  {
    id: "lineas", titulo: "Códigos de línea y Hamming", icono: "🧮", tema: "codificacion",
    desc: "Escribe bits y compáralos en NRZ, NRZ-I, RZ, Manchester y AMI. Codifica con Hamming(7,4) y calcula un CRC.",
    run(root) {
      frame(root, {
        controls: [
          { id: "bits", label: "Bits", type: "text", value: "1011000110" },
          { id: "code", label: "Código", type: "select", value: "manchester", options: [["nrz-l", "NRZ-L"], ["nrz-i", "NRZ-I"], ["rz", "RZ"], ["manchester", "Manchester"], ["ami", "AMI"]] },
          { id: "gen", label: "Generador CRC", type: "text", value: "1011" },
        ],
        canvases: 1, height: 170,
        update(v, [cv], out) {
          const bits = (v.bits.match(/[01]/g) || []).join("").slice(0, 32) || "0";
          const lv = c.lineCode(bits, v.code);
          const pts = lv.map((y, i) => [i / 2, y]); pts.push([lv.length / 2, lv[lv.length - 1]]);
          plot(cv, { x: [0, bits.length], y: [-1.5, 1.5], xticks: Array.from({ length: bits.length + 1 }, (_, i) => i), yticks: [-1, 0, 1], series: [{ pts, step: true, color: css("--accent") }] });
          const { ctx, X } = { ctx: cv.getContext("2d"), X: (x) => PAD.l + (x / bits.length) * (cv.clientWidth - PAD.l - PAD.r) };
          ctx.fillStyle = css("--ink"); ctx.font = "bold 12px Nunito, sans-serif"; ctx.textAlign = "center";
          [...bits].forEach((b, i) => ctx.fillText(b, X(i + 0.5), 12));
          const d4 = bits.slice(0, 4).padEnd(4, "0"), h = c.hamming74(d4);
          const gen = (v.gen.match(/[01]/g) || []).join("");
          const crcOk = gen.length >= 2 && gen[0] === "1";
          out.innerHTML = kv([
            ["Hamming(7,4) de " + d4, h, "posiciones p1 p2 d1 p3 d2 d3 d4"],
            ["Si falla el bit 5", h.slice(0, 4) + (h[4] === "1" ? "0" : "1") + h.slice(5), `síndrome = ${c.hamming74Syndrome(h.slice(0, 4) + (h[4] === "1" ? "0" : "1") + h.slice(5))} → se corrige`],
            ["CRC de los bits", crcOk ? c.crc(bits, gen) : "—", crcOk ? `se envía ${bits}${c.crc(bits, gen)}` : "el generador debe empezar por 1"],
            ["Paridad par", c.evenParity(bits)],
          ]);
        },
      });
    },
  },
  {
    id: "fibra", titulo: "Fibra óptica: luz guiada y balance", icono: "💡", tema: "fibra",
    desc: "Cambia los índices de refracción y el ángulo de entrada; calcula el balance de potencia de un enlace.",
    run(root) {
      frame(root, {
        controls: [
          { id: "n1", label: "n₁ (núcleo)", min: 1.44, max: 1.6, step: 0.005, value: 1.48 },
          { id: "n2", label: "n₂ (revestimiento)", min: 1.4, max: 1.59, step: 0.005, value: 1.46 },
          { id: "ang", label: "Ángulo de entrada", min: 0, max: 40, value: 10, unit: "°" },
          { id: "km", label: "Longitud", min: 1, max: 120, value: 40, unit: "km" },
          { id: "w", label: "Ventana", type: "select", value: "1550", options: [["850", "850 nm (2,5 dB/km)"], ["1310", "1310 nm (0,35 dB/km)"], ["1550", "1550 nm (0,22 dB/km)"]] },
        ],
        canvases: 1, height: 180,
        update(v, [cv], out) {
          const { ctx, w, h } = setup(cv);
          const na = v.n1 > v.n2 ? c.numericalAperture(v.n1, v.n2) : 0, acc = na ? c.acceptanceAngleDeg(v.n1, v.n2) : 0;
          const y0 = h * 0.3, y1 = h * 0.7;
          ctx.fillStyle = css("--accent-soft"); ctx.fillRect(40, y0, w - 50, y1 - y0);
          ctx.strokeStyle = css("--line"); ctx.strokeRect(40, y0, w - 50, y1 - y0);
          const guided = v.ang <= acc;
          const th = Math.asin(Math.sin((v.ang * Math.PI) / 180) / v.n1);
          ctx.strokeStyle = guided ? css("--accent") : css("--bad"); ctx.lineWidth = 2; ctx.beginPath();
          let x = 40, y = (y0 + y1) / 2, dir = -1; ctx.moveTo(10, y + Math.tan((v.ang * Math.PI) / 180) * 30); ctx.lineTo(x, y);
          const slope = Math.tan(th);
          for (let i = 0; i < 40 && x < w - 10; i++) {
            const target = dir < 0 ? y0 : y1; const dx = slope > 1e-6 ? Math.abs(target - y) / slope : w;
            const nx = Math.min(w - 10, x + dx), ny = y + dir * (nx - x) * slope; ctx.lineTo(nx, ny); x = nx; y = ny;
            if (!guided) { ctx.lineTo(x + 40, y + dir * 40); break; }
            dir = -dir;
          }
          ctx.stroke(); ctx.lineWidth = 1;
          ctx.fillStyle = css("--muted"); ctx.font = "11px Nunito, sans-serif"; ctx.fillText("revestimiento n₂", 48, y0 - 6); ctx.fillText("núcleo n₁", 48, y0 + 14);
          const att = { 850: 2.5, 1310: 0.35, 1550: 0.22 }[v.w];
          const loss = v.km * att + 1 + Math.ceil(v.km / 4) * 0.1, margin = 0 - -28 - loss;
          out.innerHTML = kv([
            ["Apertura numérica", na ? f(na) : "—", v.n1 <= v.n2 ? "✘ n₁ debe ser mayor que n₂" : ""],
            ["Ángulo de aceptación", na ? `${f(acc)}°` : "—", guided ? "✔ El rayo queda guiado" : "✘ El rayo escapa al revestimiento"],
            ["Ángulo crítico", v.n1 > v.n2 ? `${f(c.criticalAngleDeg(v.n1, v.n2))}°` : "—", "respecto a la normal"],
            ["Pérdidas del enlace", `${f(loss)} dB`, `${v.km} km × ${att} + 2 conectores + ${Math.ceil(v.km / 4)} empalmes`],
            ["Margen (0 dBm, sensib. −28 dBm)", `${f(margin)} dB`, margin >= 3 ? "✔ Suficiente" : "✘ Insuficiente: usa 1550 nm, amplifica o acorta"],
          ]);
        },
      });
    },
  },
  {
    id: "antena", titulo: "Diagramas de radiación", icono: "🗼", tema: "antenas",
    desc: "Compara el diagrama de un dipolo, una agrupación de antenas con haz orientable y una parábola.",
    run(root) {
      frame(root, {
        controls: [
          { id: "t", label: "Antena", type: "select", value: "array", options: [["iso", "Isótropa"], ["dip", "Dipolo λ/2"], ["array", "Agrupación lineal (beamforming)"]] },
          { id: "n", label: "Elementos de la agrupación", min: 2, max: 16, value: 8 },
          { id: "steer", label: "Dirección del haz", min: -60, max: 60, value: 20, unit: "°" },
        ],
        canvases: 1, height: 300,
        update(v, [cv], out) {
          const { ctx, w, h } = setup(cv);
          const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 16;
          const st = (v.steer * Math.PI) / 180;
          const gain = (th) => {
            if (v.t === "iso") return 1;
            if (v.t === "dip") { const s = Math.sin(th); return Math.abs(s) < 1e-6 ? 0 : Math.abs(Math.cos((Math.PI / 2) * Math.cos(th)) / s); }
            // Agrupación vertical de elementos isótropos separados λ/2, con desfase para apuntar a «st».
            const psi = Math.PI * (Math.cos(th) - Math.cos(Math.PI / 2 - st));
            const num = Math.sin((v.n * psi) / 2), den = v.n * Math.sin(psi / 2);
            return Math.abs(den) < 1e-9 ? 1 : Math.abs(num / den);
          };
          ctx.strokeStyle = css("--line");
          for (const r of [0.25, 0.5, 0.75, 1]) { ctx.beginPath(); ctx.arc(cx, cy, R * r, 0, 7); ctx.stroke(); }
          ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke();
          ctx.fillStyle = css("--muted"); ctx.font = "11px Nunito, sans-serif"; ctx.fillText("−3 dB ≈ 0,71", cx + R * 0.71 + 3, cy - 3);
          ctx.beginPath(); ctx.strokeStyle = css("--accent"); ctx.lineWidth = 2; ctx.fillStyle = css("--accent-soft");
          for (let i = 0; i <= 720; i++) {
            const th = (i / 720) * 2 * Math.PI, g = gain(th); // th medido desde el eje vertical (eje de la agrupación)
            const x = cx + R * g * Math.sin(th), y = cy - R * g * Math.cos(th);
            i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke(); ctx.lineWidth = 1;
          const dirG = v.t === "iso" ? 0 : v.t === "dip" ? 2.15 : 10 * Math.log10(v.n) + 2.15;
          out.innerHTML = kv([
            ["Ganancia aproximada", `${f(dirG)} dBi`, v.t === "array" ? "≈ 10·log(N) sobre la de un elemento" : ""],
            ["Ancho de haz", v.t === "iso" ? "360°" : v.t === "dip" ? "78° (plano E)" : `≈ ${f(102 / v.n)}°`, v.t === "array" ? "≈ 102°/N en la dirección perpendicular" : ""],
            ["Idea clave", v.t === "array" ? "Desfasando cada elemento se orienta el haz sin mover la antena: así funciona el massive MIMO de 5G." : v.t === "dip" ? "Radia en forma de rosquilla: nada a lo largo de su eje." : "Referencia teórica: igual en todas direcciones (0 dBi)."],
          ]);
        },
      });
    },
  },
  {
    id: "enlace", titulo: "Balance de un radioenlace", icono: "🌐", tema: "propagacion",
    desc: "Calcula la potencia recibida, el margen y la zona de Fresnel de un enlace punto a punto.",
    run(root) {
      frame(root, {
        controls: [
          { id: "ptx", label: "Potencia Tx", min: 0, max: 40, value: 20, unit: "dBm" },
          { id: "g", label: "Ganancia de cada antena", min: 0, max: 45, value: 30, unit: "dBi" },
          { id: "f", label: "Frecuencia", min: 0.4, max: 40, step: 0.1, value: 5.8, unit: "GHz" },
          { id: "d", label: "Distancia", min: 0.1, max: 80, step: 0.1, value: 15, unit: "km" },
          { id: "sens", label: "Sensibilidad Rx", min: -100, max: -50, value: -78, unit: "dBm" },
          { id: "obs", label: "Altura del obstáculo central", min: 0, max: 60, value: 10, unit: "m" },
        ],
        canvases: 2, height: [170, 170],
        update(v, [cv, cp], out) {
          const L = c.fsplDb(v.d, v.f * 1000), prx = c.linkBudget({ ptx: v.ptx, gtx: v.g, grx: v.g, fspl: L, other: 2 });
          const margin = prx - v.sens, r1 = c.fresnelRadius(v.d / 2, v.d / 2, v.f);
          const hT = 30, clear = hT - v.obs;
          const pts = Array.from({ length: 101 }, (_, i) => [(i / 100) * v.d, hT]);
          const fr = (x) => c.fresnelRadius(Math.max(1e-6, x), Math.max(1e-6, v.d - x), v.f);
          plot(cv, { x: [0, v.d], y: [0, hT + r1 * 1.4 + 5], xlabel: "km", ylabel: "altura (m)", series: [
            { pts, color: css("--accent") },
            { fn: (x) => hT + fr(x), color: css("--blue"), width: 1, dash: [4, 3] },
            { fn: (x) => hT - fr(x), color: css("--blue"), width: 1, dash: [4, 3] },
            { pts: [[v.d * 0.45, 0], [v.d * 0.5, v.obs], [v.d * 0.55, 0]], color: css("--mark"), width: 3 },
          ] });
          const dd = Array.from({ length: 80 }, (_, i) => 0.1 + (i / 79) * 99.9);
          plot(cp, { x: [0, 100], y: [-110, -20], xlabel: "distancia (km)", ylabel: "Prx (dBm)", series: [
            { pts: dd.map((d) => [d, v.ptx + 2 * v.g - 2 - c.fsplDb(d, v.f * 1000)]), color: css("--accent") }],
            marks: [{ y: v.sens, label: "sensibilidad", color: css("--bad") }, { x: v.d, label: "tu enlace", color: css("--blue") }] });
          const dmax = Math.pow(10, (v.ptx + 2 * v.g - 2 - v.sens - 32.44 - 20 * Math.log10(v.f * 1000)) / 20);
          out.innerHTML = kv([
            ["Pérdida en espacio libre", `${f(L, 4)} dB`],
            ["Potencia recibida", `${f(prx, 4)} dBm`, "incluye 2 dB de cables y conectores"],
            ["Margen de desvanecimiento", `${f(margin)} dB`, margin > 20 ? "✔ Holgado" : margin > 10 ? "Justo: puede caer con lluvia o multitrayecto" : "✘ Insuficiente"],
            ["1.ª zona de Fresnel (centro)", `${f(r1)} m`, clear >= 0.6 * r1 ? "✔ Despejada al 60 %" : "✘ El obstáculo invade la zona de Fresnel"],
            ["Alcance máximo (espacio libre)", `${f(dmax)} km`],
            ["Horizonte con torres de 30 m", `${f(2 * c.radioHorizon(30))} km`],
          ]);
        },
      });
    },
  },
  {
    id: "subredes", titulo: "Calculadora de subredes", icono: "🔢", tema: "ip",
    desc: "Escribe una IP y un prefijo y obtén la red, la difusión, el rango de hosts y la máscara en binario.",
    run(root) {
      frame(root, {
        controls: [
          { id: "ip", label: "Dirección IP", type: "text", value: "192.168.10.77" },
          { id: "p", label: "Prefijo", min: 0, max: 32, value: 26, fmt: (x) => "/" + x },
          { id: "sub", label: "Dividir en subredes de", min: 0, max: 32, value: 28, fmt: (x) => "/" + x },
        ],
        canvases: 0,
        extra: `<div class="bits" aria-label="Representación binaria"></div>`,
        update(v, _c, out, root) {
          const s = c.subnet(v.ip, v.p);
          const box = root.querySelector(".bits");
          if (!s) { out.innerHTML = `<p class="note">Escribe una IPv4 válida (cuatro números de 0 a 255).</p>`; box.innerHTML = ""; return; }
          const n = c.ipToInt(v.ip), bin = n.toString(2).padStart(32, "0");
          box.innerHTML = `<div class="bitrow">${[...bin].map((b, i) => `<span class="${i < v.p ? "net" : "host"}${i % 8 === 7 && i < 31 ? " sep" : ""}">${b}</span>`).join("")}</div>
            <div class="note"><span class="sw" style="background:var(--accent)"></span>red (${v.p} bits) <span class="sw" style="background:var(--blue);margin-left:10px"></span>host (${32 - v.p} bits)</div>`;
          let subs = "";
          if (v.sub > v.p) {
            const cnt = Math.pow(2, v.sub - v.p), size = Math.pow(2, 32 - v.sub), base = c.ipToInt(s.network);
            const list = Array.from({ length: Math.min(cnt, 16) }, (_, i) => { const t = c.subnet(c.intToIp(base + i * size), v.sub); return `<li><code>${t.network}/${v.sub}</code> → ${t.first} – ${t.last}</li>`; }).join("");
            subs = `<div class="panel-in"><b>${cnt} subredes /${v.sub}</b> de ${Math.max(0, size - 2)} hosts cada una${cnt > 16 ? " (se muestran 16)" : ""}:<ul class="subs">${list}</ul></div>`;
          }
          out.innerHTML = kv([
            ["Red", `${s.network}/${v.p}`], ["Difusión", s.broadcast], ["Primer host", s.first], ["Último host", s.last],
            ["Hosts útiles", f(s.hosts, 10)], ["Máscara", s.mask, `wildcard ${s.wildcard}`], ["Clase (histórica)", s.cls], ["Tipo", s.private ? "Privada (RFC 1918)" : "Pública"],
          ]) + subs;
        },
      });
    },
  },
  {
    id: "erlang", titulo: "Dimensionado con Erlang B", icono: "☎️", tema: "telefonia",
    desc: "Calcula el tráfico y cuántas líneas hacen falta para un grado de servicio dado.",
    run(root) {
      frame(root, {
        controls: [
          { id: "calls", label: "Llamadas en la hora cargada", min: 10, max: 1000, step: 10, value: 120 },
          { id: "dur", label: "Duración media", min: 0.5, max: 15, step: 0.5, value: 3, unit: "min" },
          { id: "gos", label: "Bloqueo aceptado (GoS)", min: 0.1, max: 10, step: 0.1, value: 1, unit: "%" },
        ],
        canvases: 1, height: 220,
        update(v, [cv], out) {
          const A = c.erlangs(v.calls, v.dur), N = c.circuitsFor(A, v.gos / 100);
          const maxN = Math.max(N + 10, Math.ceil(A * 1.8));
          plot(cv, { x: [1, maxN], y: [0, 100], xlabel: "circuitos", ylabel: "bloqueo (%)", series: [
            { pts: Array.from({ length: maxN }, (_, i) => [i + 1, c.erlangB(A, i + 1) * 100]), color: css("--accent") }],
            marks: [{ x: N, label: `N = ${N}`, color: css("--blue") }, { y: v.gos, color: css("--bad") }] });
          out.innerHTML = kv([
            ["Tráfico ofrecido", `${f(A)} E`, `${v.calls} × ${f(v.dur)}/60`],
            ["Circuitos necesarios", `${N}`, `bloqueo real ${f(c.erlangB(A, N) * 100, 3)} %`],
            ["Ocupación media por circuito", `${f((A * (1 - c.erlangB(A, N)) / N) * 100)} %`],
            ["Con un circuito menos", `${f(c.erlangB(A, N - 1) * 100, 3)} % de bloqueo`],
          ]);
        },
      });
    },
  },
  {
    id: "celular", titulo: "Reutilización celular", icono: "📱", tema: "moviles",
    desc: "Dibuja clústeres hexagonales y mira cómo cambian la interferencia y la capacidad.",
    run(root) {
      frame(root, {
        controls: [
          { id: "i", label: "i", min: 1, max: 3, value: 2 },
          { id: "j", label: "j", min: 0, max: 2, value: 1 },
          { id: "n", label: "Exponente de pérdidas", min: 2, max: 5, step: 0.1, value: 4 },
          { id: "ch", label: "Canales totales", min: 50, max: 500, step: 10, value: 280 },
        ],
        canvases: 1, height: 320,
        update(v, [cv], out) {
          const { ctx, w, h } = setup(cv);
          const N = c.clusterSize(v.i, v.j), r = 17;
          const pal = [css("--accent"), css("--blue"), css("--mark"), css("--good"), "#b48be8", "#e89b6b", "#6bc4c4", "#d6a72b", "#8bb15e", "#e57a9f", "#7a8be5", "#c97b56", "#4fa8a8", "#a06cd5", "#cc6677", "#88aa33", "#5577cc", "#bb8844", "#669999"];
          // Coordenadas axiales. Las celdas cocanal forman la red generada por (i, j) y su giro de 60° (−j, i + j):
          // se reduce cada celda a su representante en el paralelogramo fundamental y se numera.
          const reps = new Map();
          const ux = v.i, uy = v.j, vx = -v.j, vy = v.i + v.j, det = ux * vy - uy * vx;
          const color = (q, rr) => {
            const s = Math.floor((q * vy - rr * vx) / det + 1e-9), t = Math.floor((ux * rr - uy * q) / det + 1e-9);
            const key = `${q - s * ux - t * vx},${rr - s * uy - t * vy}`;
            if (!reps.has(key)) reps.set(key, reps.size);
            return reps.get(key);
          };
          color(0, 0);
          ctx.font = "9px Nunito, sans-serif"; ctx.textAlign = "center";
          for (let q = -30; q <= 30; q++) for (let rr = -30; rr <= 30; rr++) {
            const x = w / 2 + r * 1.5 * q, y = h / 2 + r * Math.sqrt(3) * (rr + q / 2);
            if (x < -r || x > w + r || y < -r || y > h + r) continue;
            const k = color(q, rr);
            ctx.beginPath(); for (let a = 0; a < 6; a++) { const px = x + r * Math.cos((a * Math.PI) / 3), py = y + r * Math.sin((a * Math.PI) / 3); a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath();
            ctx.fillStyle = pal[k % pal.length]; ctx.globalAlpha = k === 0 ? 0.95 : 0.35; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = css("--bg"); ctx.stroke();
            ctx.fillStyle = css("--ink"); ctx.fillText(String(k + 1), x, y + 3);
          }
          const sir = c.sirHex(N, v.n);
          out.innerHTML = kv([
            ["Tamaño de clúster N", `${N}`, `${v.i}² + ${v.i}·${v.j} + ${v.j}²; las celdas «1» comparten frecuencias`],
            ["D/R", f(c.reuseRatio(N)), "√(3N)"],
            ["S/I aproximada", `${f(sir)} dB`, sir >= 18 ? "✔ Suficiente para voz analógica/GSM" : sir >= 9 ? "Válida para GSM con control de potencia" : "✘ Demasiada interferencia"],
            ["Canales por celda", f(Math.floor(v.ch / N)), "más canales por celda = más capacidad"],
          ]);
        },
      });
    },
  },
  {
    id: "orbitas", titulo: "Órbitas y retardo de satélites", icono: "🛰️", tema: "satelite",
    desc: "Cambia la altitud y compara periodo, velocidad, retardo y pérdida de un satélite LEO, MEO o GEO.",
    run(root) {
      let raf = 0, t0 = performance.now(), last = {};
      const draw = (cv) => {
        const { ctx, w, h } = setup(cv);
        const v = last, cx = w / 2, cy = h / 2, Rmax = Math.min(w, h) / 2 - 12;
        // Escala de altitud comprimida (raíz cuadrada) para que se vean a la vez LEO y GEO.
        const Re = Rmax * 0.3, alt = (km) => Re + (Rmax - Re) * Math.sqrt(km / 36000), Ro = alt(v.h), Rgeo = alt(35786);
        ctx.strokeStyle = css("--line"); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(cx, cy, Rgeo, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = css("--blue"); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(cx, cy, Re, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = css("--accent"); ctx.beginPath(); ctx.arc(cx, cy, Ro, 0, 7); ctx.stroke();
        const T = c.orbitalPeriodMin(v.h), ang = ((performance.now() - t0) / 1000) * (2 * Math.PI) / (T / 6); // 1 min real = 1 s simulado ×10
        ctx.fillStyle = css("--accent"); ctx.beginPath(); ctx.arc(cx + Ro * Math.cos(ang), cy + Ro * Math.sin(ang), 5, 0, 7); ctx.fill();
        const ea = ((performance.now() - t0) / 1000) * (2 * Math.PI) / (1436 / 6);
        ctx.strokeStyle = css("--ink"); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Re * Math.cos(ea), cy + Re * Math.sin(ea)); ctx.stroke();
        ctx.fillStyle = css("--muted"); ctx.font = "11px Nunito, sans-serif"; ctx.fillText("GEO", cx + Rgeo * 0.71 + 4, cy - Rgeo * 0.71); ctx.fillText("altitud en escala comprimida", 8, h - 8);
        if (cv.isConnected) raf = requestAnimationFrame(() => draw(cv)); else cancelAnimationFrame(raf);
      };
      frame(root, {
        controls: [{ id: "h", label: "Altitud", min: 300, max: 36000, step: 50, value: 550, unit: "km" }, { id: "f", label: "Frecuencia de bajada", min: 1, max: 30, step: 0.5, value: 12, unit: "GHz" }],
        canvases: 1, height: 300,
        update(v, [cv], out) {
          last = v; cancelAnimationFrame(raf); draw(cv);
          const T = c.orbitalPeriodMin(v.h), vel = (2 * Math.PI * (6371 + v.h)) / (T * 60);
          const tipo = v.h < 2000 ? "LEO" : Math.abs(v.h - 35786) < 300 ? "GEO" : v.h < 35786 ? "MEO" : "Por encima de GEO";
          out.innerHTML = kv([
            ["Tipo de órbita", tipo], ["Periodo", T > 120 ? `${f(T / 60)} h` : `${f(T)} min`], ["Velocidad", `${f(vel)} km/s`],
            ["Retardo subida + bajada (vertical)", `${f(c.propDelayMs(v.h) * 2)} ms`, `RTT ≈ ${f(c.propDelayMs(v.h) * 4)} ms`],
            ["Pérdida en espacio libre", `${f(c.fsplDb(v.h, v.f * 1000), 4)} dB`],
            ["Animación", "El radio marcado gira con la Tierra", "Satélite y Tierra a la misma escala de tiempo"],
          ]);
        },
      });
    },
  },
];

export const LAB = Object.fromEntries(LABS.map((l) => [l.id, l]));
