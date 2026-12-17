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
export const PAL = () => ({
  ink: css("--ink"), muted: css("--muted"), line: css("--line"), accent: css("--accent"),
  a2: css("--c2"), a3: css("--c3"), a4: css("--c4"), good: css("--good"), bad: css("--bad"), bg: css("--solid"),
});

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
  c.font = "12px Nunito, system-ui, sans-serif";
  return { c, w, h: hgt };
}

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
  // rejilla y ejes
  c.strokeStyle = P.line; c.fillStyle = P.muted; c.lineWidth = 1;
  const ticks = (a, b, n) => { const st = nice((b - a) / n), out = []; for (let v = Math.ceil(a / st) * st; v <= b + st * 1e-6; v += st) out.push(+v.toPrecision(10)); return out; };
  for (const v of o.yticks || ticks(y0, y1, 4)) {
    c.beginPath(); c.moveTo(m.l, Y(v)); c.lineTo(w - m.r, Y(v)); c.stroke();
    c.textAlign = "right"; c.textBaseline = "middle"; c.fillText(lab(v, o.yfmt), m.l - 6, Y(v));
  }
  for (const v of o.xticks || ticks(x0, x1, Math.max(3, Math.floor(w / 90)))) {
    c.beginPath(); c.moveTo(X(v), m.t); c.lineTo(X(v), H - m.b); c.stroke();
    c.textAlign = "center"; c.textBaseline = "top"; c.fillText(lab(v, o.xfmt), X(v), H - m.b + 5);
  }
  if (o.xlabel) { c.textAlign = "right"; c.textBaseline = "bottom"; c.fillText(o.xlabel, w - m.r, H - 1); }
  if (o.ylabel) { c.save(); c.textAlign = "left"; c.textBaseline = "top"; c.fillText(o.ylabel, m.l + 4, m.t + 2); c.restore(); }
  if (y0 < 0 && y1 > 0) { c.strokeStyle = P.muted; c.beginPath(); c.moveTo(m.l, Y(0)); c.lineTo(w - m.r, Y(0)); c.stroke(); }
  c.save(); c.beginPath(); c.rect(m.l, m.t - 2, w - m.l - m.r, H - m.t - m.b + 4); c.clip();
  for (const mk of o.hmarks || []) { c.strokeStyle = mk.color || P.bad; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(m.l, Y(mk.y)); c.lineTo(w - m.r, Y(mk.y)); c.stroke(); c.setLineDash([]); if (mk.label) { c.fillStyle = mk.color || P.bad; c.textAlign = "left"; c.textBaseline = "bottom"; c.fillText(mk.label, m.l + 4, Y(mk.y) - 2); } }
  for (const mk of o.marks || []) { c.strokeStyle = mk.color || P.bad; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(X(mk.x), m.t); c.lineTo(X(mk.x), H - m.b); c.stroke(); c.setLineDash([]); if (mk.label) { c.fillStyle = mk.color || P.bad; c.textAlign = "left"; c.textBaseline = "top"; c.fillText(mk.label, X(mk.x) + 4, m.t + 2); } }
  for (const s of series) {
    const col = s.color || P.accent; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = s.width || 2; c.setLineDash(s.dash || []);
    if (s.stem) {
      for (let i = 0; i < s.x.length; i++) { c.beginPath(); c.moveTo(X(s.x[i]), Y(Math.max(y0, 0))); c.lineTo(X(s.x[i]), Y(s.y[i])); c.stroke(); c.beginPath(); c.arc(X(s.x[i]), Y(s.y[i]), 3, 0, 7); c.fill(); }
    } else if (s.dots) {
      const r = s.r || 2.5; c.globalAlpha = s.alpha ?? 1;
      for (let i = 0; i < s.x.length; i++) { c.beginPath(); c.arc(X(s.x[i]), Y(s.y[i]), r, 0, 7); c.fill(); }
      c.globalAlpha = 1;
    } else {
      c.beginPath(); let up = false;
      for (let i = 0; i < s.x.length; i++) { const yy = s.y[i]; if (!isFinite(yy)) { up = false; continue; } const px = X(s.x[i]), py = Y(yy); up ? c.lineTo(px, py) : c.moveTo(px, py); up = true; }
      c.stroke();
      if (s.fill) { c.lineTo(X(s.x[s.x.length - 1]), Y(Math.max(y0, 0))); c.lineTo(X(s.x[0]), Y(Math.max(y0, 0))); c.globalAlpha = 0.15; c.fill(); c.globalAlpha = 1; }
    }
    c.setLineDash([]);
  }
  c.restore();
  // leyenda
  const leg = series.filter((s) => s.label);
  if (leg.length) {
    let x = m.l + 8; c.textAlign = "left"; c.textBaseline = "middle";
    for (const s of leg) { c.fillStyle = s.color || P.accent; c.fillRect(x, m.t + 8, 12, 3); c.fillStyle = P.ink; c.fillText(s.label, x + 16, m.t + 9); x += 26 + c.measureText(s.label).width; }
  }
  return { X, Y, c, w, h: H, m };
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
