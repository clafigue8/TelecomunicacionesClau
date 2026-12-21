// Kit para los laboratorios: controles, lienzos y gráficos sin dependencias.

export function h(tag, attrs = {}, kids = []) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "cls") e.className = v;
    else if (k === "html") e.innerHTML = v;
    else if (k === "text") e.textContent = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of [].concat(kids)) if (c != null) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}

export const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
/**
 * Paleta de las pantallas de los laboratorios. Todas las gráficas se dibujan como la pantalla de un
 * instrumento real (osciloscopio, analizador de espectro): fondo oscuro con cuadrícula y trazos
 * luminosos, igual en tema claro y oscuro.
 */
export const PAL = () => ({
  ink: "#e9f1ff", muted: "#8fa3c2", line: "rgba(140,185,255,.16)", accent: "#5cb3ff",
  a2: "#ffb547", a3: "#ff7eb9", a4: "#7ee38c", good: "#3fe08d", bad: "#ff5f72", bg: "#0f1728",
});
const PANT = { top: "#18233a", bot: "#0a101c", major: "rgba(150,195,255,.22)", minor: "rgba(150,195,255,.09)", text: "#9db1cf" };

/** Control deslizante con etiqueta y valor. */
export function slider(label, { min, max, step = 1, value, fmt = (v) => v, onInput, log = false }) {
  const toPos = (v) => (log ? Math.log10(v) : v), fromPos = (p) => (log ? 10 ** p : p);
  const out = h("output", { text: fmt(value) });
  const inp = h("input", { type: "range", min: toPos(min), max: toPos(max), step: log ? "any" : step, value: toPos(value), "aria-label": label });
  const box = h("label", { cls: "ctl" }, [h("span", { cls: "ctl-l" }, [label, out]), inp]);
  let val = value;
  inp.addEventListener("input", () => {
    val = fromPos(+inp.value);
    if (log) val = +val.toPrecision(3);
    out.textContent = fmt(val);
    onInput && onInput(val);
  });
  box.get = () => val;
  box.set = (v) => { val = v; inp.value = toPos(v); out.textContent = fmt(v); };
  return box;
}

/** Selector de opciones. opts: [[valor, texto], …] */
export function select(label, opts, value, onChange) {
  const s = h("select", { "aria-label": label }, opts.map(([v, t]) => h("option", { value: v, text: t })));
  s.value = value;
  s.addEventListener("change", () => onChange(s.value));
  const box = h("label", { cls: "ctl" }, [h("span", { cls: "ctl-l" }, [label]), s]);
  box.get = () => s.value;
  return box;
}

/** Entrada numérica corta. */
export function num(label, value, onInput, attrs = {}) {
  const i = h("input", { type: "number", value, step: "any", "aria-label": label, ...attrs });
  i.addEventListener("input", () => { const v = parseFloat(i.value); if (isFinite(v)) onInput(v); });
  const box = h("label", { cls: "ctl" }, [h("span", { cls: "ctl-l" }, [label]), i]);
  box.get = () => parseFloat(i.value);
  return box;
}

/** Tarjetas de resultados: [[etiqueta, valor, clase?], …] */
export function lecturas(el, items) {
  el.innerHTML = "";
  for (const [k, v, c] of items) el.append(h("div", { cls: "read" + (c ? " " + c : "") }, [h("span", { cls: "label", text: k }), h("b", { html: v })]));
}

/** Lienzo de alta resolución que se adapta al ancho del contenedor. */
export function lienzo(alto = 220, ratio) {
  const cv = h("canvas", { cls: "plot", role: "img" });
  cv.dataset.h = alto;
  if (ratio) cv.dataset.ratio = ratio;
  return cv;
}
export function ctx2d(cv) {
  const dpr = window.devicePixelRatio || 1, w = cv.clientWidth || 600;
  const hgt = cv.dataset.ratio ? Math.round(w * +cv.dataset.ratio) : +cv.dataset.h;
  cv.style.height = hgt + "px";
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(hgt * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(hgt * dpr); }
  const c = cv.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, hgt);
  pantalla(c, w, hgt);
  c.font = "12px Nunito, system-ui, sans-serif";
  return { c, w, h: hgt };
}

/** Fondo de pantalla de instrumento: degradado, viñeta y un leve reflejo del cristal. */
function pantalla(c, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, PANT.top); g.addColorStop(1, PANT.bot);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const v = c.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.75);
  v.addColorStop(0, "rgba(60,110,200,.10)"); v.addColorStop(1, "rgba(0,0,0,.35)");
  c.fillStyle = v; c.fillRect(0, 0, w, h);
  const r = c.createLinearGradient(0, 0, 0, h * 0.5);
  r.addColorStop(0, "rgba(255,255,255,.05)"); r.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = r; c.fillRect(0, 0, w, h * 0.5);
}

/** Esfera con brillo (para puntos de constelación y extremos de rayas), cacheada por color y radio. */
const ESF = new Map();
export function esfera(c, x, y, r, color) {
  const k = color + "|" + r, dpr = window.devicePixelRatio || 1;
  let img = ESF.get(k);
  if (!img) {
    const S = Math.ceil((r * 2 + 4) * dpr), cv = document.createElement("canvas"); cv.width = cv.height = S;
    const g = cv.getContext("2d"), R = r * dpr, o = S / 2;
    const rg = g.createRadialGradient(o - R * 0.35, o - R * 0.4, R * 0.1, o, o, R);
    rg.addColorStop(0, "#ffffff"); rg.addColorStop(0.25, color); rg.addColorStop(1, mezcla(color, "#000000", 0.55));
    g.fillStyle = rg; g.beginPath(); g.arc(o, o, R, 0, 7); g.fill();
    img = cv; ESF.set(k, img);
  }
  const S = img.width / dpr;
  c.drawImage(img, x - S / 2, y - S / 2, S, S);
}
/** Mezcla dos colores #rrggbb (t = 0 → a, 1 → b). */
export function mezcla(a, b, t) {
  const p = (x) => (x.length === 4 ? [1, 2, 3].map((i) => parseInt(x[i] + x[i], 16)) : [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)));
  if (!/^#[0-9a-f]{3,6}$/i.test(a) || !/^#[0-9a-f]{3,6}$/i.test(b)) return a;
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
const alfa = (col, a) => (/^#[0-9a-f]{6}$/i.test(col) ? col + Math.round(a * 255).toString(16).padStart(2, "0") : col);

/**
 * Gráfico cartesiano.
 * series: [{ x:[], y:[], color, width, dash, stem, dots, fill, label }]
 * o: { xlim:[a,b], ylim:[a,b], xlabel, ylabel, xticks, yticks, marks:[{x, color, label}], hmarks:[{y,…}] }
 */
export function plot(cv, series, o = {}) {
  const { c, w, h: H } = ctx2d(cv), P = PAL();
  const m = { l: 46, r: 12, t: 12, b: o.xlabel ? 34 : 22 };
  const all = (k) => series.flatMap((s) => Array.from(s[k]));
  let [x0, x1] = o.xlim || [Math.min(...all("x")), Math.max(...all("x"))];
  let [y0, y1] = o.ylim || (() => { const ys = all("y").filter(isFinite); let a = Math.min(...ys), b = Math.max(...ys); if (a === b) { a -= 1; b += 1; } const p = (b - a) * 0.08; return [a - p, b + p]; })();
  if (x1 === x0) x1 = x0 + 1;
  const X = (x) => m.l + ((x - x0) / (x1 - x0)) * (w - m.l - m.r);
  const Y = (y) => m.t + (1 - (y - y0) / (y1 - y0)) * (H - m.t - m.b);
  // Retícula de instrumento: líneas principales punteadas, subdivisiones y marco del área de trazado.
  c.lineWidth = 1; c.fillStyle = PANT.text;
  const ticks = (a, b, n) => { const st = nice((b - a) / n), out = []; for (let v = Math.ceil(a / st) * st; v <= b + st * 1e-6; v += st) out.push(+v.toPrecision(10)); return out; };
  const ty = o.yticks || ticks(y0, y1, 4), tx = o.xticks || ticks(x0, x1, Math.max(3, Math.floor(w / 90)));
  c.strokeStyle = PANT.minor; c.setLineDash([1, 3]);
  const sub = (ts, f) => { for (let i = 0; i + 1 < ts.length; i++) for (let k = 1; k < 5; k++) f(ts[i] + ((ts[i + 1] - ts[i]) * k) / 5); };
  sub(ty, (v) => { c.beginPath(); c.moveTo(m.l, Y(v)); c.lineTo(w - m.r, Y(v)); c.stroke(); });
  sub(tx, (v) => { c.beginPath(); c.moveTo(X(v), m.t); c.lineTo(X(v), H - m.b); c.stroke(); });
  c.strokeStyle = PANT.major; c.setLineDash([2, 3]);
  for (const v of ty) {
    c.beginPath(); c.moveTo(m.l, Y(v)); c.lineTo(w - m.r, Y(v)); c.stroke();
    c.textAlign = "right"; c.textBaseline = "middle"; c.fillText(lab(v, o.yfmt), m.l - 6, Y(v));
  }
  for (const v of tx) {
    c.beginPath(); c.moveTo(X(v), m.t); c.lineTo(X(v), H - m.b); c.stroke();
    c.textAlign = "center"; c.textBaseline = "top"; c.fillText(lab(v, o.xfmt), X(v), H - m.b + 5);
  }
  c.setLineDash([]);
  c.strokeStyle = "rgba(150,195,255,.35)"; c.strokeRect(m.l + 0.5, m.t + 0.5, w - m.l - m.r - 1, H - m.t - m.b - 1);
  if (o.xlabel) { c.textAlign = "right"; c.textBaseline = "bottom"; c.fillText(o.xlabel, w - m.r, H - 1); }
  if (o.ylabel) { c.save(); c.textAlign = "left"; c.textBaseline = "top"; c.fillStyle = PANT.text; c.fillText(o.ylabel, m.l + 6, m.t + 4); c.restore(); }
  if (y0 < 0 && y1 > 0) { c.strokeStyle = "rgba(170,210,255,.45)"; c.beginPath(); c.moveTo(m.l, Y(0)); c.lineTo(w - m.r, Y(0)); c.stroke(); }
  c.save(); c.beginPath(); c.rect(m.l, m.t - 2, w - m.l - m.r, H - m.t - m.b + 4); c.clip();
  for (const mk of o.hmarks || []) { c.strokeStyle = mk.color || P.bad; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(m.l, Y(mk.y)); c.lineTo(w - m.r, Y(mk.y)); c.stroke(); c.setLineDash([]); if (mk.label) { c.fillStyle = mk.color || P.bad; c.textAlign = "left"; c.textBaseline = "bottom"; c.fillText(mk.label, m.l + 4, Y(mk.y) - 2); } }
  for (const mk of o.marks || []) { c.strokeStyle = mk.color || P.bad; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(X(mk.x), m.t); c.lineTo(X(mk.x), H - m.b); c.stroke(); c.setLineDash([]); if (mk.label) { c.fillStyle = mk.color || P.bad; c.textAlign = "left"; c.textBaseline = "top"; c.fillText(mk.label, X(mk.x) + 4, m.t + 2); } }
  for (const s of series) {
    const col = s.color || P.accent; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = s.width || 2; c.setLineDash(s.dash || []);
    if (s.stem) {
      // rayas espectrales como pilares con volumen y una esfera en la punta
      const bw = Math.max(3, Math.min(10, (w - m.l - m.r) / (s.x.length * 4)));
      for (let i = 0; i < s.x.length; i++) {
        const x = X(s.x[i]), yb = Y(Math.max(y0, 0)), yt = Y(s.y[i]);
        const g = c.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0);
        g.addColorStop(0, mezcla(col, "#000000", 0.45)); g.addColorStop(0.45, col); g.addColorStop(1, mezcla(col, "#000000", 0.6));
        c.fillStyle = g; c.fillRect(x - bw / 2, Math.min(yt, yb), bw, Math.abs(yb - yt));
        esfera(c, x, yt, bw * 0.75 + 1.5, col);
      }
    } else if (s.dots) {
      const r = s.r || 2.5; c.globalAlpha = s.alpha ?? 1;
      if (s.x.length > 1500 || r < 2) { for (let i = 0; i < s.x.length; i++) { c.beginPath(); c.arc(X(s.x[i]), Y(s.y[i]), r, 0, 7); c.fill(); } }
      else for (let i = 0; i < s.x.length; i++) esfera(c, X(s.x[i]), Y(s.y[i]), r + 0.5, col);
      c.globalAlpha = 1;
    } else {
      const camino = () => { c.beginPath(); let up = false;
        for (let i = 0; i < s.x.length; i++) { const yy = s.y[i]; if (!isFinite(yy)) { up = false; continue; } const px = X(s.x[i]), py = Y(yy); up ? c.lineTo(px, py) : c.moveTo(px, py); up = true; } };
      if (s.fill) {
        // relleno con volumen: degradado del color hacia la base
        camino(); c.lineTo(X(s.x[s.x.length - 1]), Y(Math.max(y0, 0))); c.lineTo(X(s.x[0]), Y(Math.max(y0, 0))); c.closePath();
        const g = c.createLinearGradient(0, m.t, 0, Y(Math.max(y0, 0)));
        g.addColorStop(0, alfa(col, 0.42)); g.addColorStop(1, alfa(col, 0.03));
        c.fillStyle = g; c.fill();
      }
      // sombra proyectada (profundidad) y trazo luminoso con halo, como el fósforo de un osciloscopio
      c.save(); c.translate(0, 3); c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = (s.width || 2) + 1.5; camino(); c.stroke(); c.restore();
      c.save(); c.shadowColor = col; c.shadowBlur = 8; c.strokeStyle = col; camino(); c.stroke(); c.restore();
      if (!s.dash && (s.width || 2) >= 1.5) { c.save(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = Math.max(0.6, (s.width || 2) * 0.35); c.translate(0, -0.6); camino(); c.stroke(); c.restore(); }
    }
    c.setLineDash([]);
  }
  c.restore();
  // leyenda
  const leg = series.filter((s) => s.label);
  if (leg.length) {
    let x = m.l + 8; c.textAlign = "left"; c.textBaseline = "middle";
    for (const s of leg) {
      const tw = c.measureText(s.label).width, bx = x + 4, by = m.t + 6, bw = tw + 30, bh = 18;
      c.fillStyle = "rgba(10,16,30,.72)"; c.strokeStyle = "rgba(150,195,255,.25)"; c.beginPath(); c.roundRect ? c.roundRect(bx, by, bw, bh, 9) : c.rect(bx, by, bw, bh); c.fill(); c.stroke();
      c.save(); c.shadowColor = s.color || P.accent; c.shadowBlur = 6; c.fillStyle = s.color || P.accent; c.fillRect(bx + 7, by + bh / 2 - 1.5, 12, 3); c.restore();
      c.fillStyle = P.ink; c.fillText(s.label, bx + 23, by + bh / 2 + 0.5); x += bw + 6;
    }
  }
  return { X, Y, c, w, h: H, m };
}

/**
 * Barras en relieve (cara frontal, superior y lateral).
 * items: [{ label, value, color, texto }]; o: { log, ylabel }
 */
export function barras3d(cv, items, o = {}) {
  const { c, w, h: H } = ctx2d(cv), P = PAL();
  const m = { l: 52, r: 18, t: 26, b: 46 }, d = 10; // d: profundidad de la extrusión
  const vals = items.map((i) => i.value), T = (v) => (o.log ? Math.log10(v) : v);
  let lo = o.log ? Math.floor(Math.log10(Math.min(...vals))) : 0, hi = o.log ? Math.ceil(Math.log10(Math.max(...vals))) : Math.max(...vals) * 1.15;
  if (hi === lo) hi = lo + 1;
  const Y = (v) => m.t + d + (1 - (T(v) - lo) / (hi - lo)) * (H - m.t - m.b - d);
  c.font = "12px Nunito, system-ui, sans-serif"; c.fillStyle = PANT.text; c.lineWidth = 1;
  // suelo y pared del fondo en perspectiva
  c.strokeStyle = PANT.major; c.setLineDash([2, 3]);
  for (let k = lo; k <= hi; k += o.log ? 1 : (hi - lo) / 4) {
    const y = Y(o.log ? 10 ** k : k);
    c.beginPath(); c.moveTo(m.l, y); c.lineTo(m.l + d, y - d); c.lineTo(w - m.r, y - d); c.stroke();
    c.textAlign = "right"; c.textBaseline = "middle"; c.fillText(o.log ? lab(10 ** k) : lab(k), m.l - 6, y);
  }
  c.setLineDash([]);
  if (o.ylabel) { c.textAlign = "left"; c.textBaseline = "top"; c.fillText(o.ylabel, m.l + d + 4, 4); }
  const n = items.length, slot = (w - m.l - m.r - d) / n, bw = Math.min(70, slot * 0.58);
  items.forEach((it, i) => {
    const x = m.l + slot * i + (slot - bw) / 2, y = Y(it.value), yb = Y(o.log ? 10 ** lo : 0), col = it.color || P.accent;
    const fr = c.createLinearGradient(x, 0, x + bw, 0);
    fr.addColorStop(0, mezcla(col, "#ffffff", 0.15)); fr.addColorStop(1, mezcla(col, "#000000", 0.25));
    c.save(); c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 12; c.shadowOffsetY = 6;
    c.fillStyle = fr; c.fillRect(x, y, bw, yb - y); c.restore();
    c.fillStyle = mezcla(col, "#ffffff", 0.35); c.beginPath(); c.moveTo(x, y); c.lineTo(x + d, y - d); c.lineTo(x + bw + d, y - d); c.lineTo(x + bw, y); c.closePath(); c.fill();
    c.fillStyle = mezcla(col, "#000000", 0.45); c.beginPath(); c.moveTo(x + bw, y); c.lineTo(x + bw + d, y - d); c.lineTo(x + bw + d, yb - d); c.lineTo(x + bw, yb); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(x + 3, y + 2, 3, Math.max(0, yb - y - 4));
    c.fillStyle = P.ink; c.textAlign = "center"; c.textBaseline = "bottom"; c.font = "700 12px Nunito, system-ui, sans-serif";
    c.fillText(it.texto ?? lab(it.value), x + bw / 2 + d / 2, y - d - 3);
    c.font = "11px Nunito, system-ui, sans-serif"; c.fillStyle = PANT.text; c.textBaseline = "top";
    const pal = String(it.label).split(" "), lin = []; let cur = "";
    for (const p of pal) { if (c.measureText(cur + " " + p).width > slot - 6 && cur) { lin.push(cur); cur = p; } else cur = cur ? cur + " " + p : p; }
    lin.push(cur); lin.slice(0, 3).forEach((t, k) => c.fillText(t, x + bw / 2, yb + 6 + k * 13));
  });
}

function nice(x) {
  const p = 10 ** Math.floor(Math.log10(x)), f = x / p;
  return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
}
function lab(v, f) {
  if (f) return f(v);
  const a = Math.abs(v);
  if (a >= 1e6) return +(v / 1e6).toPrecision(3) + "M";
  if (a >= 1e4) return +(v / 1e3).toPrecision(3) + "k";
  return String(+v.toPrecision(3)).replace(".", ",");
}

/** Repinta cuando cambia el tamaño del lienzo. Devuelve una función para desconectar. */
export function alRedimensionar(el, fn) {
  if (!window.ResizeObserver) return () => {};
  let w = el.clientWidth;
  const ro = new ResizeObserver(() => { if (el.clientWidth !== w) { w = el.clientWidth; fn(); } });
  ro.observe(el);
  return () => ro.disconnect();
}

export const es = (x, d = 3) => {
  if (!isFinite(x)) return x > 0 ? "∞" : "−∞";
  return (+x.toPrecision(d)).toLocaleString("es", { maximumFractionDigits: 8 });
};
