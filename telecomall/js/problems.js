// Generadores de problemas numéricos. Cada uno devuelve un enunciado nuevo con valores aleatorios.
// { q: enunciado (HTML), a: respuesta (número o texto), unit, tol (relativa), sol: solución explicada }
import * as c from "./calc.js";

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rnd = (min, max, step = 1) => min + step * Math.floor(Math.random() * ((max - min) / step + 1));
const f = (v, d = 3) => c.fmt(v, d);
function privIp() {
  const t = pick([10, 172, 192]);
  if (t === 10) return `10.${rnd(0, 255)}.${rnd(0, 255)}.${rnd(1, 254)}`;
  if (t === 172) return `172.${rnd(16, 31)}.${rnd(0, 255)}.${rnd(1, 254)}`;
  return `192.168.${rnd(0, 255)}.${rnd(1, 254)}`;
}

export const GEN = {
  lambda() {
    const [fv, u, mult] = pick([[rnd(88, 108), "MHz", 1e6], [pick([2.4, 5, 0.9, 1.8, 3.5, 28]), "GHz", 1e9], [pick([500, 700, 800]), "MHz", 1e6]]);
    const a = c.wavelength(fv * mult) * 100;
    return { q: `¿Cuál es la longitud de onda (en cm) de una señal de <b>${f(fv)} ${u}</b> en el vacío?`, a, unit: "cm", tol: 0.02,
      sol: `λ = c/f = 3·10⁸ / ${f(fv * mult, 4)} = ${f(a / 100, 4)} m = <b>${f(a)} cm</b>.` };
  },
  periodo() {
    const fk = pick([1, 2, 5, 10, 20, 50, 100, 250]);
    const a = 1000 / fk;
    return { q: `¿Cuál es el periodo (en µs) de una señal de <b>${fk} kHz</b>?`, a, unit: "µs", tol: 0.01,
      sol: `T = 1/f = 1/${fk}·10³ s = <b>${f(a)} µs</b>.` };
  },
  db2mw() {
    const d = pick([-30, -20, -10, -3, 0, 3, 6, 10, 13, 17, 20, 23, 27, 30, 33]);
    const a = c.dbmToMw(d);
    return { q: `Convierte <b>${d} dBm</b> a milivatios.`, a, unit: "mW", tol: 0.03,
      sol: `P = 10^(${d}/10) = <b>${f(a)} mW</b>.` };
  },
  mw2db() {
    const mw = pick([0.001, 0.01, 0.1, 0.5, 1, 2, 4, 10, 25, 50, 100, 200, 500, 1000, 2000]);
    const a = c.mwToDbm(mw);
    return { q: `Convierte <b>${f(mw)} mW</b> a dBm.`, a, unit: "dBm", tol: 0.01,
      sol: `10·log₁₀(${f(mw)}) = <b>${f(a)} dBm</b>.` };
  },
  ganancia() {
    const pin = pick([1, 2, 5, 10]), g = pick([10, 13, 20, 23, 30]);
    const pout = pin * c.fromDb(g);
    return { q: `Un amplificador recibe <b>${pin} mW</b> y entrega <b>${f(pout)} mW</b>. ¿Cuál es su ganancia en dB?`, a: g, unit: "dB", tol: 0.01,
      sol: `G = 10·log₁₀(${f(pout)}/${pin}) = <b>${g} dB</b>.` };
  },
  pire() {
    const p = rnd(10, 40), l = rnd(1, 5), g = rnd(3, 24);
    return { q: `Transmisor de <b>${p} dBm</b>, cable con <b>${l} dB</b> de pérdida y antena de <b>${g} dBi</b>. ¿PIRE?`, a: p - l + g, unit: "dBm", tol: 0,
      sol: `PIRE = ${p} − ${l} + ${g} = <b>${p - l + g} dBm</b>.` };
  },
  ktb() {
    const [B, txt] = pick([[1e6, "1 MHz"], [5e6, "5 MHz"], [10e6, "10 MHz"], [20e6, "20 MHz"], [200e3, "200 kHz"], [100e6, "100 MHz"], [180e3, "180 kHz"]]);
    const a = c.thermalNoiseDbm(B);
    return { q: `Potencia de ruido térmico (dBm) a 290 K en un ancho de banda de <b>${txt}</b>.`, a, unit: "dBm", tol: 0.005,
      sol: `N = −174 + 10·log₁₀(${f(B, 4)}) = <b>${f(a)} dBm</b>.` };
  },
  snr() {
    const s = rnd(-95, -40), n = rnd(-115, -95);
    if (s <= n) return GEN.snr();
    return { q: `Señal recibida de <b>${s} dBm</b> y ruido de <b>${n} dBm</b>. ¿SNR en dB?`, a: s - n, unit: "dB", tol: 0,
      sol: `SNR = ${s} − (${n}) = <b>${s - n} dB</b>.` };
  },
  sensibilidad() {
    const [B, txt] = pick([[1e6, "1 MHz"], [10e6, "10 MHz"], [20e6, "20 MHz"], [5e6, "5 MHz"]]);
    const nf = rnd(3, 9), snr = rnd(0, 25);
    const a = -174 + 10 * Math.log10(B) + nf + snr;
    return { q: `Receptor con <b>B = ${txt}</b>, <b>NF = ${nf} dB</b> y SNR mínima de <b>${snr} dB</b>. ¿Sensibilidad (dBm)?`, a, unit: "dBm", tol: 0.005,
      sol: `S = −174 + 10·log(${f(B, 4)}) + ${nf} + ${snr} = <b>${f(a)} dBm</b>.` };
  },
  nyquist() {
    const B = pick([3, 4, 6, 8, 10, 20]), M = pick([2, 4, 8, 16, 64]);
    const a = c.nyquist(B, M);
    return { q: `Canal sin ruido de <b>${B} kHz</b> con <b>${M} niveles</b>. Capacidad de Nyquist en kbit/s.`, a, unit: "kbit/s", tol: 0.001,
      sol: `C = 2·${B}·log₂(${M}) = 2·${B}·${Math.log2(M)} = <b>${f(a)} kbit/s</b>.` };
  },
  shannon() {
    const B = pick([1, 3, 5, 10, 20]), snr = pick([0, 10, 15, 20, 25, 30]);
    const a = c.shannon(B, snr);
    return { q: `Capacidad de Shannon (Mbit/s) de un canal de <b>${B} MHz</b> con <b>SNR = ${snr} dB</b>.`, a, unit: "Mbit/s", tol: 0.02,
      sol: `SNR lineal = ${f(c.fromDb(snr))}. C = ${B}·log₂(1 + ${f(c.fromDb(snr))}) = <b>${f(a)} Mbit/s</b>.` };
  },
  baudios() {
    const Rs = pick([1, 2, 5, 10, 20]), M = pick([4, 16, 64, 256, 1024]);
    const a = Rs * Math.log2(M);
    return { q: `Una señal ${M === 4 ? "QPSK" : M + "-QAM"} transmite a <b>${Rs} Mbaudios</b>. ¿Tasa binaria en Mbit/s?`, a, unit: "Mbit/s", tol: 0,
      sol: `R = Rs·log₂M = ${Rs}·${Math.log2(M)} = <b>${a} Mbit/s</b>.` };
  },
  carson() {
    const df = pick([5, 25, 50, 75]), fm = pick([3, 5, 10, 15]);
    const a = c.carson(df, fm);
    return { q: `FM con desviación <b>Δf = ${df} kHz</b> y tono de <b>${fm} kHz</b>. Ancho de banda de Carson (kHz).`, a, unit: "kHz", tol: 0,
      sol: `B = 2(Δf + fm) = 2(${df} + ${fm}) = <b>${a} kHz</b>.` };
  },
  ampot() {
    const Pc = pick([100, 500, 1000, 5000]), m = pick([0.3, 0.5, 0.7, 0.8, 1]);
    const a = c.amPower(Pc, m);
    return { q: `Portadora AM de <b>${Pc} W</b> con índice <b>m = ${f(m)}</b>. ¿Potencia total (W)?`, a, unit: "W", tol: 0.005,
      sol: `Pt = Pc(1 + m²/2) = ${Pc}·(1 + ${f(m * m)}/2) = <b>${f(a, 4)} W</b>.` };
  },
  pcm() {
    const [fs, n, ch, name] = pick([[8, 8, 1, "telefonía"], [16, 16, 1, "voz de banda ancha"], [44.1, 16, 2, "CD estéreo"], [48, 24, 2, "audio profesional"], [96, 24, 2, "alta resolución"]]);
    const a = fs * n * ch;
    return { q: `PCM (${name}): <b>fs = ${f(fs)} kHz</b>, <b>${n} bits</b>, <b>${ch} canal${ch > 1 ? "es" : ""}</b>. ¿Tasa en kbit/s?`, a, unit: "kbit/s", tol: 0.001,
      sol: `R = fs·n·canales = ${f(fs)}·${n}·${ch} = <b>${f(a, 5)} kbit/s</b>.` };
  },
  sqnr() {
    const n = pick([4, 6, 8, 10, 12, 14, 16, 24]);
    const a = c.sqnr(n);
    return { q: `SQNR (dB) de un cuantificador uniforme de <b>${n} bits</b> con una senoide a plena escala.`, a, unit: "dB", tol: 0.01,
      sol: `SQNR ≈ 6,02·${n} + 1,76 = <b>${f(a, 4)} dB</b>.` };
  },
  alias() {
    const fs = pick([8, 10, 12, 20, 44.1]);
    const fsig = Number((fs * (0.55 + Math.random() * 0.8)).toFixed(1));
    const a = c.aliasFreq(fsig, fs);
    return { q: `Un tono de <b>${f(fsig)} kHz</b> se muestrea a <b>${f(fs)} kHz</b> sin filtro antialiasing. ¿En qué frecuencia aparece (kHz)?`, a, unit: "kHz", tol: 0.01,
      sol: `Como ${f(fsig)} > fs/2 = ${f(fs / 2)}, aparece en |${f(fsig)} − k·${f(fs)}| mínimo = <b>${f(a)} kHz</b>.` };
  },
  bitsimbolo() {
    const M = pick([2, 4, 8, 16, 32, 64, 256, 1024, 4096]);
    return { q: `¿Cuántos bits transporta cada símbolo de una modulación con <b>M = ${M}</b> puntos?`, a: Math.log2(M), unit: "bits", tol: 0,
      sol: `k = log₂(${M}) = <b>${Math.log2(M)} bits</b>.` };
  },
  rcos() {
    const Rs = pick([1, 5, 10, 20, 30]), al = pick([0.1, 0.2, 0.25, 0.35, 0.5]);
    const a = c.raisedCosineBw(Rs, al);
    return { q: `Ancho de banda (MHz) de una señal a <b>${Rs} Mbaudios</b> con coseno alzado <b>α = ${f(al)}</b>.`, a, unit: "MHz", tol: 0.001,
      sol: `B = Rs(1 + α) = ${Rs}·${f(1 + al)} = <b>${f(a)} MHz</b>.` };
  },
  hammingr() {
    const k = pick([4, 8, 11, 16, 26, 32, 57]);
    const a = c.hammingParityBits(k);
    return { q: `¿Cuántos bits de paridad necesita un código Hamming para <b>${k} bits</b> de datos?`, a, unit: "bits", tol: 0,
      sol: `El menor r con 2^r ≥ ${k} + r + 1 es <b>${a}</b> (2^${a} = ${2 ** a} ≥ ${k + a + 1}).` };
  },
  dmin() {
    const d = pick([3, 4, 5, 7, 9]);
    const a = Math.floor((d - 1) / 2);
    return { q: `Un código tiene distancia mínima <b>${d}</b>. ¿Cuántos errores puede corregir?`, a, unit: "errores", tol: 0,
      sol: `⌊(${d} − 1)/2⌋ = <b>${a}</b> (y detectar ${d - 1}).` };
  },
  paridad() {
    const bits = Array.from({ length: 7 }, () => pick(["0", "1"])).join("");
    const a = Number(c.evenParity(bits));
    return { q: `¿Qué bit de <b>paridad par</b> se añade a <code>${bits}</code>?`, a, unit: "", tol: 0,
      sol: `Hay ${bits.split("").filter((x) => x === "1").length} unos; para que el total sea par, el bit es <b>${a}</b>.` };
  },
  tdm() {
    const n = pick([8, 24, 30, 32, 64]), r = pick([8, 16, 64]);
    return { q: `Un multiplexor TDM combina <b>${n} canales</b> de <b>${r} kbit/s</b> (sin bits extra). ¿Tasa de salida (kbit/s)?`, a: n * r, unit: "kbit/s", tol: 0,
      sol: `${n} × ${r} = <b>${n * r} kbit/s</b>.` };
  },
  vswr() {
    const [z0, zl] = pick([[50, 75], [50, 100], [75, 50], [50, 25], [75, 300], [50, 60]]);
    const g = Math.abs((zl - z0) / (zl + z0));
    const a = (1 + g) / (1 - g);
    return { q: `Línea de <b>${z0} Ω</b> cargada con <b>${zl} Ω</b> (resistiva). ¿VSWR?`, a, unit: "", tol: 0.01,
      sol: `|Γ| = |${zl} − ${z0}|/(${zl} + ${z0}) = ${f(g)}; VSWR = (1 + ${f(g)})/(1 − ${f(g)}) = <b>${f(a)}</b>.` };
  },
  an() {
    const n1 = pick([1.46, 1.48, 1.5, 1.465]), n2 = Number((n1 - pick([0.005, 0.01, 0.015, 0.02])).toFixed(3));
    const a = c.numericalAperture(n1, n2);
    return { q: `Fibra con <b>n₁ = ${f(n1, 4)}</b> (núcleo) y <b>n₂ = ${f(n2, 4)}</b> (revestimiento). ¿Apertura numérica?`, a, unit: "", tol: 0.02,
      sol: `AN = √(${f(n1, 4)}² − ${f(n2, 4)}²) = <b>${f(a)}</b>.` };
  },
  optico() {
    const ptx = pick([-3, 0, 2, 3]), sens = pick([-18, -24, -28, -30]), km = rnd(5, 60), att = pick([0.2, 0.25, 0.35]), con = 2, emp = rnd(2, 12);
    const a = c.opticalMargin({ ptx, sens, km, attPerKm: att, connectors: con, splices: emp });
    return { q: `Enlace óptico: Ptx = <b>${ptx} dBm</b>, sensibilidad <b>${sens} dBm</b>, <b>${km} km</b> a <b>${f(att)} dB/km</b>, 2 conectores de 0,5 dB y <b>${emp} empalmes</b> de 0,1 dB. ¿Margen (dB)?`, a, unit: "dB", tol: 0.01,
      sol: `Pérdidas = ${km}·${f(att)} + 2·0,5 + ${emp}·0,1 = ${f(km * att + 1 + emp * 0.1)} dB. Margen = ${ptx} − (${sens}) − ${f(km * att + 1 + emp * 0.1)} = <b>${f(a)} dB</b>${a < 3 ? " (insuficiente: menos de 3 dB)" : ""}.` };
  },
  parabola() {
    const D = pick([0.6, 0.9, 1.2, 1.8, 2.4, 3]), fg = pick([4, 6, 11, 12, 18, 23]);
    const a = c.dishGain(D, fg * 1e9, 0.55);
    return { q: `Ganancia (dBi) de una parábola de <b>${f(D)} m</b> a <b>${fg} GHz</b> con eficiencia 55 %.`, a, unit: "dBi", tol: 0.01,
      sol: `λ = ${f(c.wavelength(fg * 1e9) * 100)} cm. G = 0,55·(π·${f(D)}/λ)² → <b>${f(a)} dBi</b>.` };
  },
  fspl() {
    const d = pick([0.1, 0.5, 1, 2, 5, 10, 20, 50]), fm = pick([433, 868, 900, 1800, 2400, 3500, 5800, 18000]);
    const a = c.fsplDb(d, fm);
    return { q: `Pérdida en espacio libre (dB) a <b>${f(d)} km</b> y <b>${fm} MHz</b>.`, a, unit: "dB", tol: 0.005,
      sol: `FSPL = 20·log(${f(d)}) + 20·log(${fm}) + 32,44 = <b>${f(a, 4)} dB</b>.` };
  },
  balance() {
    const p = rnd(10, 30), g1 = rnd(10, 35), g2 = rnd(10, 35), d = rnd(2, 40), fm = pick([2400, 5800, 11000, 18000]);
    const L = c.fsplDb(d, fm), a = p + g1 + g2 - L;
    return { q: `Ptx = <b>${p} dBm</b>, antenas de <b>${g1}</b> y <b>${g2} dBi</b>, distancia <b>${d} km</b>, f = <b>${fm} MHz</b>, sin otras pérdidas. ¿Potencia recibida (dBm)?`, a, unit: "dBm", tol: 0.005,
      sol: `FSPL = ${f(L, 4)} dB. Prx = ${p} + ${g1} + ${g2} − ${f(L, 4)} = <b>${f(a, 4)} dBm</b>.` };
  },
  fresnel() {
    const d = pick([2, 5, 10, 20, 30]), fg = pick([2.4, 5, 6, 11, 18]);
    const a = c.fresnelRadius(d / 2, d / 2, fg);
    return { q: `Radio (m) de la 1.ª zona de Fresnel en el punto medio de un enlace de <b>${d} km</b> a <b>${f(fg)} GHz</b>.`, a, unit: "m", tol: 0.01,
      sol: `r = 17,32·√(${f(d / 2)}·${f(d / 2)}/(${f(fg)}·${d})) = <b>${f(a)} m</b>. El 60 % = ${f(0.6 * a)} m debe quedar libre.` };
  },
  eficiencia() {
    const datos = pick([64, 100, 512, 1000, 1460]), proto = pick([["TCP", 20], ["UDP", 8]]);
    const tot = datos + proto[1] + 20 + 18;
    const a = (datos / tot) * 100;
    return { q: `Se envían <b>${datos} bytes</b> de datos por ${proto[0]}/IPv4/Ethernet (cabeceras ${proto[1]} + 20 + 18 bytes). ¿Eficiencia (%)?`, a, unit: "%", tol: 0.01,
      sol: `${datos}/(${datos} + ${proto[1]} + 20 + 18) = ${datos}/${tot} = <b>${f(a)} %</b>.` };
  },
  hosts() {
    const p = rnd(20, 30);
    const a = Math.pow(2, 32 - p) - 2;
    return { q: `¿Cuántos hosts utilizables tiene una subred <b>/${p}</b>?`, a, unit: "hosts", tol: 0,
      sol: `2^(32 − ${p}) − 2 = <b>${a}</b>.` };
  },
  red() {
    const addr = privIp(), p = rnd(17, 30), s = c.subnet(addr, p);
    return { q: `¿Cuál es la dirección de red de <b>${addr}/${p}</b>?`, a: s.network, text: true,
      sol: `Máscara ${s.mask}. IP AND máscara = <b>${s.network}</b> (hosts ${s.first} – ${s.last}).` };
  },
  broadcast() {
    const addr = privIp(), p = rnd(17, 30), s = c.subnet(addr, p);
    return { q: `¿Cuál es la dirección de difusión de <b>${addr}/${p}</b>?`, a: s.broadcast, text: true,
      sol: `Red ${s.network}, máscara ${s.mask}. Difusión = red OR wildcard (${s.wildcard}) = <b>${s.broadcast}</b>.` };
  },
  prefijo() {
    const h = pick([2, 5, 10, 14, 25, 30, 50, 60, 62, 63, 100, 120, 200, 254, 500, 1000, 2000]);
    const a = c.prefixForHosts(h);
    return { q: `¿Qué prefijo (el más largo posible) necesita una subred para <b>${h} hosts</b>?`, a, unit: "", prefix: "/", tol: 0,
      sol: `2^h − 2 ≥ ${h} → h = ${32 - a} bits de host (${2 ** (32 - a) - 2} hosts) → <b>/${a}</b>.` };
  },
  ospf() {
    const [bw, txt] = pick([[10e6, "10 Mbit/s"], [100e6, "100 Mbit/s"], [1.544e6, "1,544 Mbit/s (T1)"], [64e3, "64 kbit/s"], [2.048e6, "2,048 Mbit/s (E1)"]]);
    const a = Math.max(1, Math.floor(1e8 / bw));
    return { q: `Coste OSPF (referencia 100 Mbit/s) de un enlace de <b>${txt}</b>.`, a, unit: "", tol: 0,
      sol: `10⁸ / ${f(bw, 4)} = ${f(1e8 / bw, 4)} → <b>${a}</b> (parte entera, mínimo 1).` };
  },
  bdp() {
    const bw = pick([10, 50, 100, 1000]), rtt = pick([10, 20, 50, 80, 150, 600]);
    const a = (bw * 1e6 * rtt / 1000) / 8 / 1000;
    return { q: `Producto ancho de banda × retardo (en kB) de un enlace de <b>${bw} Mbit/s</b> con <b>RTT = ${rtt} ms</b>.`, a, unit: "kB", tol: 0.01,
      sol: `BDP = ${bw}·10⁶ × ${rtt}·10⁻³ = ${f(bw * rtt * 1000, 4)} bits = <b>${f(a, 4)} kB</b>.` };
  },
  retardo() {
    const L = pick([1500, 1000, 500]), R = pick([1, 10, 100]), km = pick([100, 1000, 5000]);
    const tx = (L * 8) / (R * 1e6) * 1000, pr = km / 200000 * 1000;
    const a = tx + pr;
    return { q: `Paquete de <b>${L} bytes</b> por un enlace de <b>${R} Mbit/s</b> y <b>${km} km</b> de fibra (v = 2·10⁸ m/s). Retardo de transmisión + propagación (ms).`, a, unit: "ms", tol: 0.01,
      sol: `Transmisión = ${L * 8}/${R}·10⁶ = ${f(tx)} ms; propagación = ${km}/200 000 = ${f(pr)} ms. Total = <b>${f(a)} ms</b>.` };
  },
  erlang() {
    const calls = pick([30, 60, 90, 120, 180, 240, 300]), dur = pick([2, 3, 4, 5, 6]);
    const a = c.erlangs(calls, dur);
    return { q: `En la hora cargada se cursan <b>${calls} llamadas</b> de <b>${dur} min</b> de media. ¿Tráfico en erlangs?`, a, unit: "E", tol: 0.001,
      sol: `A = ${calls} × ${dur}/60 = <b>${f(a)} E</b>. Para GoS 1 % harían falta ${c.circuitsFor(a, 0.01)} circuitos (Erlang B).` };
  },
  voip() {
    const [codec, pay, pps] = pick([["G.711", 160, 50], ["G.729", 20, 50], ["G.711 (30 ms)", 240, 33.33]]);
    const bytes = pay + 12 + 8 + 20 + 18;
    const a = (bytes * 8 * pps) / 1000;
    return { q: `Llamada ${codec}: <b>${pay} bytes</b> de voz por paquete, <b>${f(pps)} paquetes/s</b>, cabeceras RTP 12 + UDP 8 + IP 20 + Ethernet 18. ¿Ancho de banda (kbit/s) por sentido?`, a, unit: "kbit/s", tol: 0.01,
      sol: `(${pay} + 58) × 8 × ${f(pps)} = <b>${f(a)} kbit/s</b>.` };
  },
  splitter() {
    const N = pick([2, 4, 8, 16, 32, 64, 128]);
    const a = 10 * Math.log10(N);
    return { q: `Pérdida ideal (dB, sin pérdidas de exceso) de un divisor óptico <b>1:${N}</b>.`, a, unit: "dB", tol: 0.01,
      sol: `10·log₁₀(${N}) = <b>${f(a)} dB</b> (los reales añaden ~1–2 dB).` };
  },
  stm() {
    const N = pick([1, 4, 16, 64, 256]);
    const a = N * 155.52;
    return { q: `¿Qué tasa (Mbit/s) tiene un <b>STM-${N}</b>?`, a, unit: "Mbit/s", tol: 0.001,
      sol: `${N} × 155,52 = <b>${f(a, 6)} Mbit/s</b>.` };
  },
  cluster() {
    const i = rnd(1, 3), j = rnd(0, 2);
    const a = c.clusterSize(i, j);
    return { q: `Tamaño de clúster celular para <b>i = ${i}</b>, <b>j = ${j}</b>.`, a, unit: "celdas", tol: 0,
      sol: `N = i² + ij + j² = ${i * i} + ${i * j} + ${j * j} = <b>${a}</b>.` };
  },
  sir() {
    const N = pick([3, 4, 7, 9, 12]), n = pick([3, 4]);
    const a = c.sirHex(N, n);
    return { q: `S/I aproximada (dB) con clúster <b>N = ${N}</b>, exponente de pérdidas <b>n = ${n}</b> y 6 interferentes.`, a, unit: "dB", tol: 0.01,
      sol: `S/I = (√(3·${N}))^${n} / 6 = ${f(Math.pow(Math.sqrt(3 * N), n) / 6)} → <b>${f(a)} dB</b>.` };
  },
  orbita() {
    const h = pick([400, 550, 780, 1200, 8000, 20200, 35786]);
    const a = c.orbitalPeriodMin(h);
    return { q: `Periodo orbital (minutos) de un satélite en órbita circular a <b>${f(h, 5)} km</b> de altitud.`, a, unit: "min", tol: 0.01,
      sol: `T = 2π√((6371 + ${h})³/398 600) s = <b>${f(a, 4)} min</b>.` };
  },
  "retardo-sat"() {
    const [h, n] = pick([[35786, "GEO"], [550, "LEO (Starlink)"], [8062, "MEO (O3b)"], [1200, "LEO (OneWeb)"]]);
    const a = c.propDelayMs(h) * 2;
    return { q: `Retardo (ms) de subida + bajada (estación → satélite ${n} a ${f(h, 5)} km en la vertical → estación).`, a, unit: "ms", tol: 0.01,
      sol: `2 × ${f(h, 5)} km / 3·10⁵ km/s = <b>${f(a)} ms</b>. El RTT de una conversación duplica esta cifra.` };
  },
  disponibilidad() {
    const a1 = pick([99, 99.5, 99.9, 99.95]), a2 = pick([99, 99.5, 99.9]);
    const par = Math.random() < 0.5;
    const A = par ? 1 - (1 - a1 / 100) * (1 - a2 / 100) : (a1 / 100) * (a2 / 100);
    return { q: `Dos equipos de <b>${f(a1)} %</b> y <b>${f(a2)} %</b> de disponibilidad en <b>${par ? "paralelo (redundancia)" : "serie"}</b>. ¿Disponibilidad total (%)?`, a: A * 100, unit: "%", tol: 0.00001, abs: 0.001,
      sol: par ? `1 − (1 − ${f(a1 / 100, 4)})(1 − ${f(a2 / 100, 4)}) = <b>${f(A * 100, 7)} %</b>.` : `${f(a1 / 100, 4)} × ${f(a2 / 100, 4)} = <b>${f(A * 100, 6)} %</b>.` };
  },
};

/** Comprueba la respuesta del usuario frente a un problema generado. */
export function check(p, raw) {
  if (p.text) return String(raw).trim() === String(p.a);
  const v = c.parseNum(String(raw).replace(/^\//, ""));
  if (!isFinite(v)) return false;
  if (p.tol === 0) return Math.abs(v - p.a) < 0.5 * Math.pow(10, -2) || Math.abs(v - p.a) <= Math.max(Math.abs(p.a) * 0.001, 0.01);
  return c.close(v, p.a, p.tol, p.abs ?? 0.05);
}
