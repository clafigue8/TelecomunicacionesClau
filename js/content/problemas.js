// Generadores de problemas numéricos. Cada uno recibe un generador aleatorio r()
// y devuelve { q, ans, unidad, tol, sol, tipo? }. tol = tolerancia relativa (o absoluta si abs:true).
import { fspl, erlangB, canalesPara, besselJ, subred, prefijoPara, fmt, log10 } from "../dsp.js";

const pick = (r, a) => a[Math.floor(r() * a.length)];
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const r1 = (x) => Math.round(x * 10) / 10;
const n = (x, d = 3) => fmt(x, d);

export const PROBLEMAS = [
  /* ---- m01 ---- */
  { id: "lambda", mod: "m01", titulo: "Longitud de onda", gen(r) {
    const [f, u, mult] = pick(r, [[int(r, 88, 108), "MHz", 1e6], [pick(r, [433, 868, 915, 900, 1800]), "MHz", 1e6], [pick(r, [2.4, 3.5, 5.8, 28]), "GHz", 1e9]]);
    const l = 3e8 / (f * mult);
    return { q: `¿Cuál es la longitud de onda de una señal de <b>${n(f)} ${u}</b>? (en metros)`, ans: l, unidad: "m", tol: 0.02,
      sol: `λ = c/f = 3×10⁸ / (${n(f)}×10<sup>${u === "GHz" ? 9 : 6}</sup>) = <b>${n(l)} m</b>.` };
  } },
  /* ---- m03 ---- */
  { id: "mw2dbm", mod: "m03", titulo: "De potencia a dBm", gen(r) {
    const [p, u, mw] = pick(r, [[pick(r, [2, 5, 10, 20, 50, 100]), "W", 1000], [pick(r, [0.5, 2, 25, 200, 500]), "mW", 1], [pick(r, [1, 10, 50, 100]), "µW", 1e-3]]);
    const v = 10 * log10(p * mw);
    return { q: `Expresa <b>${n(p)} ${u}</b> en dBm.`, ans: v, unidad: "dBm", tol: 0.15, abs: true,
      sol: `P = ${n(p * mw)} mW → 10·log(${n(p * mw)}) = <b>${n(v)} dBm</b>.` };
  } },
  { id: "dbm2mw", mod: "m03", titulo: "De dBm a mW", gen(r) {
    const d = pick(r, [-30, -20, -13, -10, -6, -3, 3, 7, 13, 17, 20, 23, 27]);
    const v = Math.pow(10, d / 10);
    return { q: `¿Cuántos <b>mW</b> son <b>${d} dBm</b>?`, ans: v, unidad: "mW", tol: 0.03,
      sol: `P = 10<sup>${d}/10</sup> = <b>${n(v)} mW</b>. (Truco: cada 10 dB es ×10 y cada 3 dB ≈ ×2.)` };
  } },
  { id: "pire", mod: "m03", titulo: "PIRE de un transmisor", gen(r) {
    const pw = pick(r, [1, 2, 5, 10, 20, 40]), lc = pick(r, [1, 1.5, 2, 3]), g = pick(r, [6, 9, 12, 15, 18]);
    const dbm = 10 * log10(pw * 1000), v = dbm - lc + g;
    return { q: `Un transmisor de <b>${pw} W</b> alimenta un cable con <b>${lc} dB</b> de pérdida y una antena de <b>${g} dBi</b>. ¿PIRE en dBm?`, ans: v, unidad: "dBm", tol: 0.15, abs: true,
      sol: `${pw} W = ${n(dbm)} dBm. PIRE = ${n(dbm)} − ${lc} + ${g} = <b>${n(v)} dBm</b>.` };
  } },
  /* ---- m04 ---- */
  { id: "ruido", mod: "m04", titulo: "Ruido térmico", gen(r) {
    const [b, txt] = pick(r, [[1e3, "1 kHz"], [3e3, "3 kHz"], [200e3, "200 kHz"], [1e6, "1 MHz"], [5e6, "5 MHz"], [20e6, "20 MHz"], [100e6, "100 MHz"]]);
    const v = -174 + 10 * log10(b);
    return { q: `Potencia de ruido térmico a 290 K en un ancho de banda de <b>${txt}</b> (dBm).`, ans: v, unidad: "dBm", tol: 0.2, abs: true,
      sol: `N = −174 + 10·log(${n(b)}) = −174 + ${n(10 * log10(b))} = <b>${n(v)} dBm</b>.` };
  } },
  { id: "sensib", mod: "m04", titulo: "Sensibilidad de un receptor", gen(r) {
    const [b, txt] = pick(r, [[200e3, "200 kHz"], [1.4e6, "1,4 MHz"], [5e6, "5 MHz"], [10e6, "10 MHz"], [20e6, "20 MHz"]]);
    const nf = pick(r, [3, 5, 6, 7, 9]), snr = pick(r, [0, 3, 6, 10, 15]);
    const v = -174 + 10 * log10(b) + nf + snr;
    return { q: `Receptor de <b>${txt}</b>, NF = <b>${nf} dB</b>, necesita SNR = <b>${snr} dB</b>. ¿Sensibilidad en dBm?`, ans: v, unidad: "dBm", tol: 0.2, abs: true,
      sol: `S = −174 + 10·log B + NF + SNR = −174 + ${n(10 * log10(b))} + ${nf} + ${snr} = <b>${n(v)} dBm</b>.` };
  } },
  { id: "friis2", mod: "m04", titulo: "Figura de ruido en cascada", gen(r) {
    const nf1 = pick(r, [0.8, 1, 1.5, 2]), g1 = pick(r, [10, 15, 20]), nf2 = pick(r, [6, 8, 10, 12]);
    const F1 = 10 ** (nf1 / 10), F2 = 10 ** (nf2 / 10), G1 = 10 ** (g1 / 10), F = F1 + (F2 - 1) / G1, v = 10 * log10(F);
    return { q: `Un LNA (NF = <b>${nf1} dB</b>, G = <b>${g1} dB</b>) va seguido de un mezclador con NF = <b>${nf2} dB</b>. ¿NF total en dB?`, ans: v, unidad: "dB", tol: 0.1, abs: true,
      sol: `F1 = ${n(F1)}, F2 = ${n(F2)}, G1 = ${n(G1)}. F = F1 + (F2−1)/G1 = ${n(F1)} + ${n(F2 - 1)}/${n(G1)} = ${n(F)} → <b>${n(v)} dB</b>.` };
  } },
  /* ---- m05 ---- */
  { id: "ampot", mod: "m05", titulo: "Potencia en AM", gen(r) {
    const pc = pick(r, [100, 250, 500, 1000, 5000]), m = pick(r, [0.3, 0.5, 0.6, 0.7, 0.8, 1]);
    const v = pc * (1 + (m * m) / 2);
    return { q: `Portadora de <b>${pc} W</b> modulada en AM con m = <b>${String(m).replace(".", ",")}</b>. ¿Potencia total (W)?`, ans: v, unidad: "W", tol: 0.01,
      sol: `P<sub>T</sub> = Pc(1 + m²/2) = ${pc}·(1 + ${n(m * m)}/2) = <b>${n(v)} W</b>.` };
  } },
  { id: "amef", mod: "m05", titulo: "Eficiencia de AM", gen(r) {
    const m = pick(r, [0.4, 0.5, 0.6, 0.8, 0.9, 1]);
    const v = (100 * m * m) / (2 + m * m);
    return { q: `¿Eficiencia (en %) de una señal AM con índice m = <b>${String(m).replace(".", ",")}</b>?`, ans: v, unidad: "%", tol: 0.02,
      sol: `η = m²/(2 + m²) = ${n(m * m)}/${n(2 + m * m)} = <b>${n(v)} %</b>.` };
  } },
  /* ---- m06 ---- */
  { id: "carson", mod: "m06", titulo: "Regla de Carson", gen(r) {
    const df = pick(r, [5, 10, 12, 25, 50, 75]), fm = pick(r, [1, 3, 5, 10, 15]);
    const v = 2 * (df + fm);
    return { q: `FM con desviación Δf = <b>${df} kHz</b> y tono de <b>${fm} kHz</b>. Ancho de banda de Carson (kHz).`, ans: v, unidad: "kHz", tol: 0.01,
      sol: `B = 2(Δf + fm) = 2(${df} + ${fm}) = <b>${v} kHz</b>. (β = ${n(df / fm)}).` };
  } },
  { id: "bessel", mod: "m06", titulo: "Amplitud de la portadora en FM", gen(r) {
    const b = pick(r, [0.5, 1, 1.5, 2, 3, 4]);
    const v = Math.abs(besselJ(0, b));
    return { q: `En FM con β = <b>${String(b).replace(".", ",")}</b>, ¿qué amplitud relativa |J₀(β)| conserva la portadora? (0 a 1)`, ans: v, unidad: "", tol: 0.03, abs: true,
      sol: `|J₀(${b})| = <b>${n(v)}</b>. La potencia que sale de la portadora (1 − J₀²) se reparte en las bandas laterales.` };
  } },
  /* ---- m07 ---- */
  { id: "imagen", mod: "m07", titulo: "Frecuencia imagen", gen(r) {
    const [rf, fi, u] = pick(r, [[pick(r, [600, 800, 1000, 1200, 1500]), 455, "kHz"], [pick(r, [88.5, 92.3, 98.1, 101.5, 105.7]), 10.7, "MHz"]]);
    const v = rf + 2 * fi;
    return { q: `Receptor sintonizado en <b>${n(rf)} ${u}</b>, FI = <b>${n(fi)} ${u}</b>, LO por encima. ¿Frecuencia imagen (${u})?`, ans: v, unidad: u, tol: 0.002,
      sol: `f<sub>LO</sub> = ${n(rf)} + ${n(fi)} = ${n(rf + fi)} ${u}. Imagen = f<sub>RF</sub> + 2·FI = <b>${n(v)} ${u}</b>.` };
  } },
  /* ---- m08 ---- */
  { id: "nyq", mod: "m08", titulo: "Frecuencia de muestreo mínima", gen(r) {
    const w = pick(r, [3.4, 4, 7, 15, 20, 22.05]);
    return { q: `Una señal tiene componentes hasta <b>${n(w)} kHz</b>. ¿Frecuencia de muestreo mínima (kHz)?`, ans: 2 * w, unidad: "kHz", tol: 0.01,
      sol: `Nyquist: fs ≥ 2W = <b>${n(2 * w)} kHz</b>.` };
  } },
  { id: "alias", mod: "m08", titulo: "Frecuencia alias", gen(r) {
    const fs = pick(r, [8, 10, 12, 20, 44.1]); const f = r1(fs * (0.55 + r() * 0.9));
    const k = Math.round(f / fs), v = Math.abs(f - k * fs);
    return { q: `Un tono de <b>${n(f)} kHz</b> se muestrea a <b>${n(fs)} kHz</b> sin filtro antialiasing. ¿En qué frecuencia aparece (kHz)?`, ans: v, unidad: "kHz", tol: 0.02, abs: true,
      sol: `Como ${n(f)} > fs/2 = ${n(fs / 2)}, hay aliasing: |${n(f)} − ${k}·${n(fs)}| = <b>${n(v)} kHz</b>.` };
  } },
  { id: "pcm", mod: "m08", titulo: "Tasa PCM", gen(r) {
    const fs = pick(r, [8, 16, 44.1, 48]), bits = pick(r, [8, 12, 16, 24]), ch = pick(r, [1, 2]);
    const v = fs * bits * ch;
    return { q: `PCM a <b>${n(fs)} kHz</b>, <b>${bits} bits</b> por muestra y <b>${ch}</b> canal(es). ¿Tasa en kbit/s?`, ans: v, unidad: "kbit/s", tol: 0.01,
      sol: `R = fs·n·canales = ${n(fs)}·${bits}·${ch} = <b>${n(v)} kbit/s</b>.` };
  } },
  { id: "sqnr", mod: "m08", titulo: "SQNR", gen(r) {
    const b = pick(r, [6, 8, 10, 12, 14, 16, 24]);
    const v = 6.02 * b + 1.76;
    return { q: `SQNR teórica (dB) de un conversor de <b>${b} bits</b> con una senoidal a plena escala.`, ans: v, unidad: "dB", tol: 0.3, abs: true,
      sol: `SQNR ≈ 6,02·${b} + 1,76 = <b>${n(v)} dB</b>.` };
  } },
  /* ---- m09 / m10 ---- */
  { id: "rcos", mod: "m09", titulo: "Ancho de banda con coseno alzado", gen(r) {
    const rs = pick(r, [1, 2, 5, 10, 16, 20]), a = pick(r, [0.2, 0.25, 0.35, 0.5, 1]);
    const v = rs * (1 + a);
    return { q: `Señal pasabanda a <b>${rs} Mbaudios</b> con coseno alzado α = <b>${String(a).replace(".", ",")}</b>. Ancho de banda (MHz).`, ans: v, unidad: "MHz", tol: 0.01,
      sol: `Pasabanda: B = Rs(1 + α) = ${rs}·${n(1 + a)} = <b>${n(v)} MHz</b>. (En banda base sería la mitad.)` };
  } },
  { id: "qamrate", mod: "m10", titulo: "Tasa de bits con M-QAM", gen(r) {
    const M = pick(r, [4, 16, 64, 256, 1024]), rs = pick(r, [1, 5, 10, 20, 25]);
    const v = rs * Math.log2(M);
    return { q: `Un enlace transmite <b>${rs} Mbaudios</b> con <b>${M === 4 ? "QPSK" : M + "-QAM"}</b>. ¿Tasa de bits (Mbit/s)?`, ans: v, unidad: "Mbit/s", tol: 0.01,
      sol: `k = log₂${M} = ${Math.log2(M)} bits/símbolo. R = ${rs}·${Math.log2(M)} = <b>${v} Mbit/s</b>.` };
  } },
  { id: "ebn0", mod: "m10", titulo: "De Eb/N0 a SNR", gen(r) {
    const eb = pick(r, [4, 6, 8, 10, 12]), rb = pick(r, [2, 4, 6, 10]), b = pick(r, [1, 2, 5]);
    const v = eb + 10 * log10(rb / b);
    return { q: `Eb/N0 = <b>${eb} dB</b>, tasa <b>${rb} Mbit/s</b> en un ancho de banda de <b>${b} MHz</b>. ¿SNR (dB)?`, ans: v, unidad: "dB", tol: 0.15, abs: true,
      sol: `SNR = Eb/N0 + 10·log(Rb/B) = ${eb} + 10·log(${n(rb / b)}) = <b>${n(v)} dB</b>.` };
  } },
  /* ---- m11 ---- */
  { id: "shannon", mod: "m11", titulo: "Capacidad de Shannon", gen(r) {
    const [b, bt] = pick(r, [[3e3, "3 kHz"], [1e6, "1 MHz"], [5e6, "5 MHz"], [20e6, "20 MHz"]]), snr = pick(r, [0, 3, 10, 15, 20, 25, 30]);
    const c = b * Math.log2(1 + 10 ** (snr / 10)), div = b >= 1e6 ? 1e6 : 1e3, u = b >= 1e6 ? "Mbit/s" : "kbit/s";
    return { q: `Canal de <b>${bt}</b> con SNR = <b>${snr} dB</b>. Capacidad de Shannon en ${u}.`, ans: c / div, unidad: u, tol: 0.02,
      sol: `S/N = 10<sup>${snr}/10</sup> = ${n(10 ** (snr / 10))}. C = B·log₂(1 + S/N) = ${bt}·${n(Math.log2(1 + 10 ** (snr / 10)))} = <b>${n(c / div)} ${u}</b>.` };
  } },
  { id: "entropia", mod: "m11", titulo: "Entropía de una fuente", gen(r) {
    const ps = pick(r, [[0.5, 0.25, 0.25], [0.5, 0.5], [0.9, 0.1], [0.7, 0.2, 0.1], [0.25, 0.25, 0.25, 0.25], [0.4, 0.3, 0.2, 0.1]]);
    const h = -ps.reduce((s, p) => s + p * Math.log2(p), 0);
    return { q: `Fuente con probabilidades <b>{${ps.map((p) => String(p).replace(".", ",")).join("; ")}}</b>. Entropía (bits/símbolo).`, ans: h, unidad: "bits", tol: 0.02,
      sol: `H = −Σ p·log₂p = ${ps.map((p) => `${String(p).replace(".", ",")}·${n(-Math.log2(p))}`).join(" + ")} = <b>${n(h)} bits</b>.` };
  } },
  /* ---- m12 ---- */
  { id: "dmin", mod: "m12", titulo: "Capacidad de corrección", gen(r) {
    const d = pick(r, [3, 4, 5, 7, 9]);
    const v = Math.floor((d - 1) / 2);
    return { q: `Un código tiene distancia mínima <b>${d}</b>. ¿Cuántos errores puede corregir?`, ans: v, unidad: "errores", tol: 0, abs: true,
      sol: `t = ⌊(d − 1)/2⌋ = ⌊${d - 1}/2⌋ = <b>${v}</b>. Detecta hasta ${d - 1}.` };
  } },
  { id: "hampar", mod: "m12", titulo: "Bits de paridad Hamming", gen(r) {
    const k = pick(r, [4, 8, 11, 16, 26, 32, 57]);
    let m = 1; while (2 ** m < k + m + 1) m++;
    return { q: `¿Cuántos bits de paridad necesita un código Hamming para proteger <b>${k}</b> bits de datos?`, ans: m, unidad: "bits", tol: 0, abs: true,
      sol: `Menor m con 2<sup>m</sup> ≥ k + m + 1: 2<sup>${m}</sup> = ${2 ** m} ≥ ${k + m + 1}. Respuesta: <b>${m}</b> (código (${k + m},${k})).` };
  } },
  /* ---- m13 ---- */
  { id: "aloha", mod: "m13", titulo: "Throughput de ALOHA ranurado", gen(r) {
    const G = pick(r, [0.25, 0.5, 1, 1.5, 2]);
    const v = G * Math.exp(-G);
    return { q: `ALOHA ranurado con carga ofrecida G = <b>${String(G).replace(".", ",")}</b>. ¿Throughput S (tramas por ranura)?`, ans: v, unidad: "", tol: 0.02,
      sol: `S = G·e<sup>−G</sup> = ${n(G)}·${n(Math.exp(-G))} = <b>${n(v)}</b>. El máximo es 1/e ≈ 0,368 con G = 1.` };
  } },
  /* ---- m14 ---- */
  { id: "gamma", mod: "m14", titulo: "Coeficiente de reflexión y ROE", gen(r) {
    const z0 = pick(r, [50, 75]), zl = pick(r, [25, 30, 100, 150, 200, 37.5, 60]);
    const g = Math.abs((zl - z0) / (zl + z0)), v = (1 + g) / (1 - g);
    return { q: `Carga resistiva de <b>${n(zl)} Ω</b> en una línea de <b>${z0} Ω</b>. ¿ROE?`, ans: v, unidad: "", tol: 0.01,
      sol: `|Γ| = |${n(zl)} − ${z0}|/(${n(zl)} + ${z0}) = ${n(g)}. ROE = (1 + |Γ|)/(1 − |Γ|) = <b>${n(v)}</b>. (Para cargas resistivas, ROE = mayor/menor.)` };
  } },
  { id: "rl", mod: "m14", titulo: "Pérdidas de retorno", gen(r) {
    const s = pick(r, [1.1, 1.2, 1.5, 2, 3]);
    const g = (s - 1) / (s + 1), v = -20 * log10(g);
    return { q: `Una antena tiene ROE = <b>${String(s).replace(".", ",")}</b>. ¿Pérdidas de retorno (dB)?`, ans: v, unidad: "dB", tol: 0.15, abs: true,
      sol: `|Γ| = (ROE − 1)/(ROE + 1) = ${n(g)}. RL = −20·log|Γ| = <b>${n(v)} dB</b>.` };
  } },
  /* ---- m15 ---- */
  { id: "guia", mod: "m15", titulo: "Corte de una guía de onda", gen(r) {
    const a = pick(r, [10.67, 15.8, 22.86, 34.85, 47.55, 72.14]);
    const v = 3e8 / (2 * a * 1e-3) / 1e9;
    return { q: `Guía rectangular con a = <b>${n(a)} mm</b>. Frecuencia de corte del modo TE₁₀ (GHz).`, ans: v, unidad: "GHz", tol: 0.01,
      sol: `fc = c/(2a) = 3×10⁸ / (2·${n(a)}×10⁻³) = <b>${n(v)} GHz</b>.` };
  } },
  /* ---- m16 ---- */
  { id: "parab", mod: "m16", titulo: "Ganancia de una parabólica", gen(r) {
    const D = pick(r, [0.6, 0.9, 1.2, 1.8, 2.4, 3]), f = pick(r, [4, 6, 11, 12, 18, 23]), eta = pick(r, [0.55, 0.6, 0.65]);
    const lam = 0.3 / f, G = eta * (Math.PI * D / lam) ** 2, v = 10 * log10(G);
    return { q: `Parabólica de <b>${n(D)} m</b> a <b>${f} GHz</b> con eficiencia <b>${String(eta).replace(".", ",")}</b>. Ganancia en dBi.`, ans: v, unidad: "dBi", tol: 0.15, abs: true,
      sol: `λ = 0,3/${f} = ${n(lam)} m. G = η(πD/λ)² = ${String(eta).replace(".", ",")}·(${n(Math.PI * D / lam)})² = ${n(G)} → <b>${n(v)} dBi</b>.` };
  } },
  { id: "dipolo", mod: "m16", titulo: "Longitud de un dipolo", gen(r) {
    const f = pick(r, [27, 50, 100, 144, 150, 300, 433]);
    const v = 150 / f;
    return { q: `Longitud teórica (λ/2, en metros) de un dipolo de media onda para <b>${f} MHz</b>.`, ans: v, unidad: "m", tol: 0.02,
      sol: `λ = 300/${f} = ${n(300 / f)} m → λ/2 = <b>${n(v)} m</b> (en la práctica ≈ 95 %: ${n(v * 0.95)} m).` };
  } },
  /* ---- m17 ---- */
  { id: "fspl", mod: "m17", titulo: "Pérdida en espacio libre", gen(r) {
    const d = pick(r, [0.1, 0.5, 1, 2, 5, 10, 20, 50]), f = pick(r, [433, 900, 1800, 2400, 3500, 5800]);
    const v = fspl(d, f);
    return { q: `FSPL (dB) a <b>${n(d)} km</b> y <b>${f} MHz</b>.`, ans: v, unidad: "dB", tol: 0.2, abs: true,
      sol: `FSPL = 20·log(${n(d)}) + 20·log(${f}) + 32,44 = ${n(20 * log10(d))} + ${n(20 * log10(f))} + 32,44 = <b>${n(v)} dB</b>.` };
  } },
  { id: "enlace", mod: "m17", titulo: "Presupuesto de enlace", gen(r) {
    const pt = pick(r, [20, 23, 27, 30]), gt = pick(r, [15, 20, 25, 30]), gr = pick(r, [15, 20, 25, 30]), d = pick(r, [5, 10, 15, 25]), f = pick(r, [2400, 5800, 6000, 11000]);
    const L = fspl(d, f), v = pt + gt + gr - L;
    return { q: `P<sub>TX</sub> = <b>${pt} dBm</b>, antenas de <b>${gt}</b> y <b>${gr} dBi</b>, <b>${d} km</b> a <b>${f} MHz</b> (sin pérdidas de cables). ¿Potencia recibida (dBm)?`, ans: v, unidad: "dBm", tol: 0.3, abs: true,
      sol: `FSPL = ${n(L)} dB. P<sub>RX</sub> = ${pt} + ${gt} + ${gr} − ${n(L)} = <b>${n(v)} dBm</b>.` };
  } },
  { id: "fresnel", mod: "m17", titulo: "Radio de Fresnel", gen(r) {
    const d = pick(r, [2, 5, 10, 20, 30]), f = pick(r, [2.4, 5.8, 6, 11]);
    const v = 17.32 * Math.sqrt((d / 2) * (d / 2) / (f * d));
    return { q: `Radio de la 1.ª zona de Fresnel en el punto medio de un enlace de <b>${d} km</b> a <b>${n(f)} GHz</b> (m).`, ans: v, unidad: "m", tol: 0.02,
      sol: `r₁ = 17,32·√(d₁d₂/(f·d)) = 17,32·√(${n(d / 2)}·${n(d / 2)}/(${n(f)}·${d})) = <b>${n(v)} m</b>. Debe quedar libre al menos el 60 % (${n(0.6 * v)} m).` };
  } },
  { id: "doppler", mod: "m17", titulo: "Desplazamiento Doppler", gen(r) {
    const kmh = pick(r, [60, 90, 120, 300]), f = pick(r, [0.9, 1.8, 2.6, 3.5]);
    const v = (kmh / 3.6) * f * 1e9 / 3e8;
    return { q: `Un móvil a <b>${kmh} km/h</b> se acerca a la antena a <b>${n(f)} GHz</b>. ¿Doppler máximo (Hz)?`, ans: v, unidad: "Hz", tol: 0.02,
      sol: `v = ${n(kmh / 3.6)} m/s. f<sub>D</sub> = v·f/c = ${n(kmh / 3.6)}·${n(f)}×10⁹/3×10⁸ = <b>${n(v)} Hz</b>.` };
  } },
  /* ---- m18 ---- */
  { id: "na", mod: "m18", titulo: "Apertura numérica", gen(r) {
    const n1 = pick(r, [1.46, 1.47, 1.48, 1.5]), dn = pick(r, [0.005, 0.01, 0.015, 0.02]);
    const n2 = +(n1 - dn).toFixed(3), v = Math.sqrt(n1 * n1 - n2 * n2);
    return { q: `Fibra con n₁ = <b>${String(n1).replace(".", ",")}</b> y n₂ = <b>${String(n2).replace(".", ",")}</b>. ¿Apertura numérica?`, ans: v, unidad: "", tol: 0.03,
      sol: `NA = √(n₁² − n₂²) = √(${n(n1 * n1, 5)} − ${n(n2 * n2, 5)}) = <b>${n(v)}</b>. Ángulo máximo: ${n(Math.asin(v) * 180 / Math.PI)}°.` };
  } },
  { id: "fibra", mod: "m18", titulo: "Presupuesto de fibra", gen(r) {
    const km = pick(r, [10, 20, 30, 40, 60, 80]), a = pick(r, [0.2, 0.22, 0.25, 0.35]), con = pick(r, [2, 4]), emp = pick(r, [4, 6, 10]);
    const v = km * a + con * 0.5 + emp * 0.1;
    return { q: `Pérdida total (dB): <b>${km} km</b> a <b>${String(a).replace(".", ",")} dB/km</b>, <b>${con}</b> conectores de 0,5 dB y <b>${emp}</b> empalmes de 0,1 dB.`, ans: v, unidad: "dB", tol: 0.01,
      sol: `${km}·${n(a)} + ${con}·0,5 + ${emp}·0,1 = ${n(km * a)} + ${n(con * 0.5)} + ${n(emp * 0.1)} = <b>${n(v)} dB</b>.` };
  } },
  { id: "split", mod: "m28", titulo: "Pérdida de un splitter", gen(r) {
    const N = pick(r, [2, 4, 8, 16, 32, 64]);
    const v = 10 * log10(N);
    return { q: `Pérdida ideal (dB) de un splitter óptico <b>1:${N}</b>.`, ans: v, unidad: "dB", tol: 0.15, abs: true,
      sol: `L = 10·log ${N} = <b>${n(v)} dB</b>. Los reales añaden ~0,5 dB por etapa (≈ 3,5·log₂N = ${n(3.5 * Math.log2(N))} dB).` };
  } },
  /* ---- m19 / m21 ---- */
  { id: "eth", mod: "m19", titulo: "Eficiencia de Ethernet", gen(r) {
    const datos = pick(r, [64, 128, 512, 1000, 1460]);
    const total = datos + 20 + 20 + 14 + 4 + 8 + 12, v = (100 * datos) / total;
    return { q: `Segmentos TCP con <b>${datos} bytes</b> de datos sobre Ethernet (IP 20, TCP 20, cabecera 14, FCS 4, preámbulo 8, IFG 12). Eficiencia (%).`, ans: v, unidad: "%", tol: 0.01,
      sol: `Total en el medio: ${datos} + 78 = ${total} bytes. η = ${datos}/${total} = <b>${n(v)} %</b>.` };
  } },
  { id: "hosts", mod: "m21", titulo: "Hosts por subred", gen(r) {
    const p = int(r, 20, 30);
    const v = 2 ** (32 - p) - 2;
    return { q: `¿Cuántos hosts utilizables tiene una subred <b>/${p}</b>?`, ans: v, unidad: "hosts", tol: 0, abs: true,
      sol: `2<sup>${32 - p}</sup> − 2 = <b>${v}</b>.` };
  } },
  { id: "prefijo", mod: "m21", titulo: "Prefijo para N hosts", gen(r) {
    const h = pick(r, [10, 25, 50, 100, 200, 300, 500, 1000, 2000]);
    const p = prefijoPara(h);
    return { q: `¿Qué prefijo (número tras la «/») es el más pequeño que admite <b>${h}</b> hosts?`, ans: p, unidad: "", tol: 0, abs: true,
      sol: `Bits de host: 2<sup>h</sup> − 2 ≥ ${h} → h = ${32 - p} (${2 ** (32 - p) - 2} hosts). Prefijo: <b>/${p}</b>.` };
  } },
  { id: "redip", mod: "m21", titulo: "Dirección de red", tipo: "texto", gen(r) {
    const ip = `${pick(r, [10, 172, 192])}.${int(r, 0, 255)}.${int(r, 0, 255)}.${int(r, 1, 254)}`, p = int(r, 18, 29);
    const s = subred(ip, p);
    return { q: `¿Cuál es la <b>dirección de red</b> de <b>${ip}/${p}</b>?`, ans: s.red, unidad: "", tipo: "texto",
      sol: `Máscara ${s.mascara}. IP AND máscara = <b>${s.red}</b>. Broadcast: ${s.broadcast}. Hosts: ${s.primera} – ${s.ultima}.` };
  } },
  { id: "bcip", mod: "m21", titulo: "Dirección de broadcast", tipo: "texto", gen(r) {
    const ip = `192.168.${int(r, 0, 255)}.${int(r, 1, 254)}`, p = int(r, 24, 30);
    const s = subred(ip, p);
    return { q: `¿Cuál es la <b>dirección de broadcast</b> de <b>${ip}/${p}</b>?`, ans: s.broadcast, unidad: "", tipo: "texto",
      sol: `Salto: ${256 - +s.mascara.split(".")[3]}. Red ${s.red} → broadcast <b>${s.broadcast}</b>.` };
  } },
  /* ---- m23 ---- */
  { id: "tcpw", mod: "m23", titulo: "Rendimiento TCP por ventana", gen(r) {
    const w = pick(r, [16, 32, 64, 128, 256]), rtt = pick(r, [10, 20, 50, 100, 200, 600]);
    const v = (w * 1024 * 8) / (rtt / 1000) / 1e6;
    return { q: `Ventana TCP de <b>${w} KB</b> (1 KB = 1024 B) y RTT de <b>${rtt} ms</b>. Rendimiento máximo (Mbit/s).`, ans: v, unidad: "Mbit/s", tol: 0.02,
      sol: `W/RTT = ${w * 1024}·8 / ${rtt / 1000} s = <b>${n(v)} Mbit/s</b>.` };
  } },
  { id: "bdp", mod: "m23", titulo: "Producto ancho de banda × retardo", gen(r) {
    const R = pick(r, [10, 100, 1000]), rtt = pick(r, [5, 20, 50, 100, 250]);
    const v = (R * 1e6 * rtt / 1000) / 8 / 1000;
    return { q: `Enlace de <b>${R} Mbit/s</b> con RTT de <b>${rtt} ms</b>. ¿BDP en kilobytes (1 kB = 1000 B)?`, ans: v, unidad: "kB", tol: 0.01,
      sol: `BDP = R·RTT = ${R}×10⁶·${rtt / 1000} = ${n(R * 1e3 * rtt)} bits = <b>${n(v)} kB</b>.` };
  } },
  { id: "retardo", mod: "m23", titulo: "Retardo de transmisión + propagación", gen(r) {
    const L = pick(r, [1500, 1000, 500]), R = pick(r, [1, 10, 100]), d = pick(r, [100, 1000, 3000, 8000]);
    const tt = (L * 8) / (R * 1e6) * 1000, tp = (d * 1000) / 2e8 * 1000, v = tt + tp;
    return { q: `Paquete de <b>${L} bytes</b> por un enlace de <b>${R} Mbit/s</b> y <b>${d} km</b> de fibra (v = 2×10⁸ m/s). Retardo total (ms).`, ans: v, unidad: "ms", tol: 0.02,
      sol: `Transmisión: ${L}·8/${R}×10⁶ = ${n(tt)} ms. Propagación: ${d}×10³/2×10⁸ = ${n(tp)} ms. Total: <b>${n(v)} ms</b>.` };
  } },
  /* ---- m24 ---- */
  { id: "voip", mod: "m24", titulo: "Ancho de banda VoIP", gen(r) {
    const [cod, kbps] = pick(r, [["G.711", 64], ["G.729", 8]]), ms = pick(r, [10, 20, 30]);
    const carga = (kbps * 1000 * ms / 1000) / 8, pps = 1000 / ms, v = ((carga + 40 + 18) * 8 * pps) / 1000;
    return { q: `Llamada <b>${cod}</b> (${kbps} kbit/s) con paquetes de <b>${ms} ms</b> sobre Ethernet (IP+UDP+RTP 40 B, Ethernet 18 B). Ancho por sentido (kbit/s).`, ans: v, unidad: "kbit/s", tol: 0.01,
      sol: `Carga: ${n(carga)} B; ${n(pps)} paquetes/s. (${n(carga)} + 58)·8·${n(pps)} = <b>${n(v)} kbit/s</b>.` };
  } },
  /* ---- m25 ---- */
  { id: "erlangA", mod: "m25", titulo: "Intensidad de tráfico", gen(r) {
    const c = pick(r, [60, 90, 120, 200, 300, 450]), h = pick(r, [2, 3, 4, 5]);
    const v = (c * h) / 60;
    return { q: `<b>${c}</b> llamadas en la hora cargada con duración media de <b>${h} min</b>. ¿Tráfico en Erlang?`, ans: v, unidad: "E", tol: 0.01,
      sol: `A = λ·h = ${c}·${h}/60 = <b>${n(v)} E</b>.` };
  } },
  { id: "erlangN", mod: "m25", titulo: "Circuitos con Erlang B", gen(r) {
    const A = pick(r, [2, 5, 8, 10, 15, 20]), gos = pick(r, [0.01, 0.02, 0.05]);
    const N = canalesPara(A, gos);
    return { q: `Tráfico de <b>${A} E</b> y grado de servicio <b>${gos * 100} %</b>. ¿Mínimo número de circuitos (Erlang B)?`, ans: N, unidad: "circuitos", tol: 0, abs: true,
      sol: `B(${A}, ${N - 1}) = ${n(erlangB(A, N - 1) * 100)} % &gt; ${gos * 100} % y B(${A}, ${N}) = ${n(erlangB(A, N) * 100)} %. Respuesta: <b>${N}</b>.` };
  } },
  /* ---- m26 ---- */
  { id: "reuso", mod: "m26", titulo: "Distancia de reuso", gen(r) {
    const N = pick(r, [3, 4, 7, 9, 12]), R = pick(r, [0.5, 1, 2, 3, 5]);
    const v = R * Math.sqrt(3 * N);
    return { q: `Celdas de radio <b>${n(R)} km</b> con clúster N = <b>${N}</b>. Distancia de reuso (km).`, ans: v, unidad: "km", tol: 0.01,
      sol: `D = R·√(3N) = ${n(R)}·√${3 * N} = <b>${n(v)} km</b>.` };
  } },
  { id: "si", mod: "m26", titulo: "Relación S/I celular", gen(r) {
    const N = pick(r, [3, 4, 7, 12]), ex = pick(r, [3, 3.5, 4]);
    const v = 10 * log10(Math.sqrt(3 * N) ** ex / 6);
    return { q: `Clúster N = <b>${N}</b>, exponente de pérdidas n = <b>${String(ex).replace(".", ",")}</b>, 6 interferentes. ¿S/I (dB)?`, ans: v, unidad: "dB", tol: 0.2, abs: true,
      sol: `S/I = (√(3N))ⁿ/6 = (${n(Math.sqrt(3 * N))})<sup>${ex}</sup>/6 = ${n(Math.sqrt(3 * N) ** ex / 6)} → <b>${n(v)} dB</b>.` };
  } },
  /* ---- m27 ---- */
  { id: "satdelay", mod: "m27", titulo: "Retardo satelital", gen(r) {
    const [h, nom] = pick(r, [[550, "LEO (550 km)"], [1200, "LEO (1200 km)"], [8062, "MEO (8062 km)"], [20200, "MEO GPS (20 200 km)"], [35786, "GEO (35 786 km)"]]);
    const v = (2 * h * 1000) / 3e8 * 1000;
    return { q: `Retardo mínimo (ms) estación → satélite → estación para un satélite <b>${nom}</b> justo encima (cénit).`, ans: v, unidad: "ms", tol: 0.02,
      sol: `τ = 2h/c = 2·${h}×10³/3×10⁸ = <b>${n(v)} ms</b>.` };
  } },
  { id: "orbita", mod: "m27", titulo: "Periodo orbital", gen(r) {
    const h = pick(r, [400, 550, 1200, 8062, 20200, 35786]);
    const a = 6371 + h, v = (2 * Math.PI * Math.sqrt(a ** 3 / 398600)) / 60;
    return { q: `Periodo (minutos) de una órbita circular a <b>${h} km</b> de altura. (R<sub>T</sub> = 6371 km, µ = 398 600 km³/s²)`, ans: v, unidad: "min", tol: 0.02,
      sol: `a = ${a} km. T = 2π√(a³/µ) = ${n(v * 60)} s = <b>${n(v)} min</b>.` };
  } },
  { id: "gt", mod: "m27", titulo: "Figura de mérito G/T", gen(r) {
    const g = pick(r, [30, 35, 40, 45, 50]), t = pick(r, [50, 80, 100, 150, 200, 300]);
    const v = g - 10 * log10(t);
    return { q: `Estación con antena de <b>${g} dBi</b> y temperatura de sistema <b>${t} K</b>. ¿G/T (dB/K)?`, ans: v, unidad: "dB/K", tol: 0.15, abs: true,
      sol: `G/T = ${g} − 10·log ${t} = ${g} − ${n(10 * log10(t))} = <b>${n(v)} dB/K</b>.` };
  } },
  /* ---- m30 / m32 ---- */
  { id: "bateria", mod: "m30", titulo: "Duración de batería IoT", gen(r) {
    const cap = pick(r, [1000, 2400, 3600]), ia = pick(r, [20, 40, 120]), ton = pick(r, [0.5, 1, 2]), per = pick(r, [60, 300, 600, 3600]), isl = pick(r, [0.002, 0.005, 0.01]);
    const D = ton / per, im = D * ia + (1 - D) * isl, v = cap / im / 24 / 365;
    return { q: `Pila de <b>${cap} mAh</b>. El nodo consume <b>${ia} mA</b> durante <b>${String(ton).replace(".", ",")} s</b> cada <b>${per} s</b> y <b>${isl * 1000} µA</b> en reposo. ¿Duración en años?`, ans: v, unidad: "años", tol: 0.03,
      sol: `D = ${ton}/${per}. I<sub>med</sub> = D·${ia} + (1−D)·${isl} = ${n(im)} mA. t = ${cap}/${n(im)} = ${n(cap / im)} h = <b>${n(v)} años</b>.` };
  } },
  { id: "densidad", mod: "m32", titulo: "Densidad de potencia RF", gen(r) {
    const p = pick(r, [10, 50, 100, 500, 1000, 2000]), d = pick(r, [1, 2, 5, 10, 20]);
    const v = p / (4 * Math.PI * d * d);
    return { q: `Densidad de potencia (W/m²) a <b>${d} m</b> de una antena con PIRE de <b>${p} W</b>.`, ans: v, unidad: "W/m²", tol: 0.02,
      sol: `S = PIRE/(4πr²) = ${p}/(4π·${d * d}) = <b>${n(v)} W/m²</b>.` };
  } },
  /* ---- Incorporados de Telecomall y del módulo de routers ---- */
  { id: "periodo", mod: "m02", titulo: "Periodo de una señal", gen(r) {
    const fk = pick(r, [1, 2, 4, 5, 8, 10, 20, 25, 50, 100, 250]);
    const v = 1000 / fk;
    return { q: `¿Cuál es el periodo de una señal de <b>${fk} kHz</b>? (en µs)`, ans: v, unidad: "µs", tol: 0.01,
      sol: `T = 1/f = 1/(${fk}×10³) s = <b>${n(v)} µs</b>.` };
  } },
  { id: "ganancia", mod: "m03", titulo: "Ganancia de un amplificador", gen(r) {
    const pin = pick(r, [1, 2, 5, 10]), g = pick(r, [10, 13, 20, 23, 30]), pout = pin * 10 ** (g / 10);
    return { q: `Un amplificador recibe <b>${pin} mW</b> y entrega <b>${n(pout)} mW</b>. ¿Cuál es su ganancia en dB?`, ans: g, unidad: "dB", tol: 0.1, abs: true,
      sol: `G = 10·log(${n(pout)}/${pin}) = <b>${g} dB</b>.` };
  } },
  { id: "snr", mod: "m04", titulo: "SNR a partir de dBm", gen(r) {
    const nn = int(r, -115, -95), sv = int(r, nn + 5, -40);
    return { q: `Señal recibida de <b>${sv} dBm</b> y ruido de <b>${nn} dBm</b>. ¿Cuál es la SNR? (en dB)`, ans: sv - nn, unidad: "dB", tol: 0,
      sol: `En dB las divisiones son restas: SNR = ${sv} − (${nn}) = <b>${sv - nn} dB</b>.` };
  } },
  { id: "nyquistc", mod: "m11", titulo: "Capacidad de Nyquist", gen(r) {
    const B = pick(r, [3, 4, 10, 20, 100]), M = pick(r, [2, 4, 8, 16, 64]), v = 2 * B * Math.log2(M);
    return { q: `Un canal <b>sin ruido</b> de <b>${B} kHz</b> usa <b>${M} niveles</b>. ¿Cuál es su capacidad máxima según Nyquist? (en kbit/s)`, ans: v, unidad: "kbit/s", tol: 0.01,
      sol: `C = 2·B·log₂M = 2·${B}·${Math.log2(M)} = <b>${n(v)} kbit/s</b>. (Con ruido manda Shannon, que no depende de M.)` };
  } },
  { id: "baudios", mod: "m10", titulo: "De baudios a bit/s", gen(r) {
    const M = pick(r, [4, 8, 16, 64, 256, 1024]), Rs = pick(r, [1, 2, 5, 10, 25]), v = Rs * Math.log2(M);
    return { q: `Una señal <b>${M}-QAM</b> transmite a <b>${Rs} Mbaudios</b>. ¿Cuál es la tasa binaria? (en Mbit/s)`, ans: v, unidad: "Mbit/s", tol: 0.01,
      sol: `Cada símbolo lleva log₂${M} = ${Math.log2(M)} bits: R = ${Rs} × ${Math.log2(M)} = <b>${v} Mbit/s</b>.` };
  } },
  { id: "bitsimb", mod: "m10", titulo: "Bits por símbolo", gen(r) {
    const k = int(r, 1, 12), M = 2 ** k;
    return { q: `¿Cuántos bits transporta cada símbolo de una modulación con <b>M = ${M}</b> puntos?`, ans: k, unidad: "bits", tol: 0,
      sol: `k = log₂M = log₂${M} = <b>${k} bits</b>.` };
  } },
  { id: "paridad", mod: "m12", titulo: "Bit de paridad par", gen(r) {
    const bits = Array.from({ length: 7 }, () => (r() < 0.5 ? 1 : 0)), unos = bits.reduce((a, b) => a + b, 0), v = unos % 2;
    return { q: `¿Qué bit de <b>paridad par</b> se añade a <b>${bits.join("")}</b>? (0 o 1)`, ans: v, unidad: "", tol: 0,
      sol: `Hay ${unos} unos. Para que el total sea par, el bit de paridad es <b>${v}</b>.` };
  } },
  { id: "tdm", mod: "m13", titulo: "Tasa de un multiplexor TDM", gen(r) {
    const c = pick(r, [4, 8, 24, 30, 32, 64]), t = pick(r, [8, 16, 64]), v = c * t;
    return { q: `Un multiplexor TDM combina <b>${c} canales de ${t} kbit/s</b> sin bits extra. ¿Cuál es la tasa de salida? (en kbit/s)`, ans: v, unidad: "kbit/s", tol: 0,
      sol: `R = ${c} × ${t} = <b>${v} kbit/s</b>. (Una trama E1 real añade 2 canales de control: 32 × 64 = 2048 kbit/s.)` };
  } },
  { id: "eficiencia", mod: "m19", titulo: "Eficiencia por cabeceras", gen(r) {
    const d = pick(r, [64, 128, 256, 512, 1024, 1460]), cab = 20 + 20 + 18, v = (100 * d) / (d + cab);
    return { q: `Se envían <b>${d} bytes</b> de datos por TCP/IPv4/Ethernet (cabeceras de 20 + 20 + 18 bytes). ¿Qué eficiencia se obtiene? (en %)`, ans: v, unidad: "%", tol: 0.01,
      sol: `η = ${d} / (${d} + ${cab}) = <b>${n(v)} %</b>. Con datos pequeños, las cabeceras pesan mucho.` };
  } },
  { id: "stm", mod: "m28", titulo: "Tasa de un STM-N (SDH)", gen(r) {
    const k = pick(r, [1, 4, 16, 64]), v = 155.52 * k;
    return { q: `¿Qué tasa tiene un <b>STM-${k}</b>? (en Mbit/s)`, ans: v, unidad: "Mbit/s", tol: 0.001,
      sol: `STM-N = N × 155,52 Mbit/s = ${k} × 155,52 = <b>${n(v, 6)} Mbit/s</b>.` };
  } },
  { id: "cluster", mod: "m26", titulo: "Tamaño del clúster celular", gen(r) {
    const i = int(r, 1, 3), j = int(r, 0, 3), v = i * i + i * j + j * j;
    return { q: `¿Cuántas celdas tiene un clúster hexagonal con <b>i = ${i}</b> y <b>j = ${j}</b>?`, ans: v, unidad: "celdas", tol: 0,
      sol: `N = i² + i·j + j² = ${i * i} + ${i * j} + ${j * j} = <b>${v}</b>.` };
  } },
  { id: "disponib", mod: "m35", titulo: "Disponibilidad en serie o en paralelo", gen(r) {
    const a1 = pick(r, [99, 99.5, 99.9, 99.95]), a2 = pick(r, [99, 99.5, 99.9, 99.99]), par = r() < 0.5;
    const v = 100 * (par ? 1 - (1 - a1 / 100) * (1 - a2 / 100) : (a1 / 100) * (a2 / 100));
    return { q: `Dos equipos de <b>${n(a1, 4)} %</b> y <b>${n(a2, 4)} %</b> de disponibilidad conectados en <b>${par ? "paralelo (redundancia)" : "serie"}</b>. ¿Disponibilidad total? (en %)`, ans: v, unidad: "%", tol: 0.006, abs: true,
      sol: par ? `A = 1 − (1 − ${a1 / 100})(1 − ${a2 / 100}) = <b>${n(v, 7)} %</b>. Basta con que funcione uno.` : `A = ${a1 / 100} × ${a2 / 100} = <b>${n(v, 6)} %</b>. Deben funcionar los dos.` };
  } },
  { id: "wildcard", mod: "m37", titulo: "Máscara comodín (wildcard)", tipo: "texto", gen(r) {
    const p = int(r, 8, 30), mask = p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0, w = (~mask) >>> 0;
    const ip = (x) => [24, 16, 8, 0].map((s) => (x >>> s) & 255).join(".");
    return { q: `¿Qué máscara comodín usarías en OSPF o en una ACL para una red <b>/${p}</b> (máscara ${ip(mask)})? Escríbela en formato a.b.c.d`, ans: ip(w), tipo: "texto", unidad: "",
      sol: `wildcard = 255.255.255.255 − ${ip(mask)} = <b>${ip(w)}</b>.` };
  } },
  { id: "ospfcost", mod: "m37", titulo: "Coste OSPF de un enlace", gen(r) {
    const [bw, txt] = pick(r, [[0.064, "64 kbit/s"], [1.544, "1,544 Mbit/s (T1)"], [2.048, "2,048 Mbit/s (E1)"], [10, "10 Mbit/s"], [45, "45 Mbit/s"], [100, "100 Mbit/s"], [1000, "1 Gbit/s"]]);
    const v = Math.max(1, Math.floor(100 / bw));
    return { q: `Con el ancho de banda de referencia por defecto (100 Mbit/s), ¿qué coste OSPF tiene un enlace de <b>${txt}</b>?`, ans: v, unidad: "", tol: 0,
      sol: `coste = 100 / ${n(bw, 4)} = ${n(100 / bw, 4)} → se trunca a entero y como mínimo 1: <b>${v}</b>.${bw >= 100 ? " Por eso conviene subir la referencia (auto-cost reference-bandwidth) en redes de 1 Gbit/s o más: si no, todo cuesta 1." : ""}` };
  } },
];

/** Comprueba una respuesta del estudiante. Acepta coma o punto decimal. */
export function comprobar(prob, txt) {
  const s = String(txt).trim();
  if (!s) return false;
  if (prob.tipo === "texto") return s.replace(/\s/g, "") === String(prob.ans);
  const x = parseFloat(s.replace(/\s/g, "").replace(",", "."));
  if (!isFinite(x)) return false;
  if (prob.tol === 0) return Math.round(x) === Math.round(prob.ans);
  if (prob.abs) return Math.abs(x - prob.ans) <= prob.tol + 1e-9;
  return Math.abs(x - prob.ans) <= Math.abs(prob.ans) * prob.tol + 1e-9;
}
