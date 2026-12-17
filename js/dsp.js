// Utilidades matemáticas de telecomunicaciones: sin dependencias, usadas por los
// laboratorios, los problemas y las pruebas (node tests/*.test.mjs).

export const C = 299792458; // velocidad de la luz (m/s)
export const K_BOLTZ = 1.380649e-23; // J/K

export const log10 = Math.log10;
export const toDb = (ratio) => 10 * Math.log10(ratio);
export const fromDb = (db) => Math.pow(10, db / 10);
export const mwToDbm = (mw) => 10 * Math.log10(mw);
export const dbmToMw = (dbm) => Math.pow(10, dbm / 10);
export const wToDbm = (w) => 10 * Math.log10(w * 1000);
export const dbmToW = (dbm) => Math.pow(10, dbm / 10) / 1000;

/** Pérdida de trayecto en espacio libre (dB), d en km y f en MHz. */
export const fspl = (dKm, fMHz) => 20 * log10(dKm) + 20 * log10(fMHz) + 32.44;
/** Potencia de ruido térmico en dBm: kTB con T en K y B en Hz. */
export const noiseDbm = (B, T = 290) => wToDbm(K_BOLTZ * T * B);

/** Factor de ruido total de una cascada (fórmula de Friis). etapas: [{g: dB, nf: dB}] */
export function friisNoise(etapas) {
  let F = 0, G = 1;
  etapas.forEach((e, i) => {
    const f = fromDb(e.nf);
    F += i === 0 ? f : (f - 1) / G;
    G *= fromDb(e.g);
  });
  return { F, NF: toDb(F), G: toDb(G) };
}

/** Capacidad de Shannon (bit/s). snr en veces (no dB). */
export const shannon = (B, snr) => B * Math.log2(1 + snr);

/** Función de error complementaria (Abramowitz-Stegun 7.1.26, error < 1.5e-7). */
export function erfc(x) {
  const z = Math.abs(x), t = 1 / (1 + 0.3275911 * z);
  const y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z);
  return x >= 0 ? y : 2 - y;
}
export const Q = (x) => 0.5 * erfc(x / Math.SQRT2);

/** Probabilidad de error de símbolo teórica en AWGN. esn0 en veces. */
export function serTeorica(tipo, M, esn0) {
  if (tipo === "psk") {
    if (M === 2) return Q(Math.sqrt(2 * esn0));
    if (M === 4) { const p = Q(Math.sqrt(esn0)); return 2 * p - p * p; }
    return Math.min(1, 2 * Q(Math.sqrt(2 * esn0) * Math.sin(Math.PI / M)));
  }
  // M-QAM cuadrada
  const p = 2 * (1 - 1 / Math.sqrt(M)) * Q(Math.sqrt((3 * esn0) / (M - 1)));
  return 1 - (1 - p) * (1 - p);
}

/** Número aleatorio normal estándar (Box-Muller). */
export function gauss(rand = Math.random) {
  let u = 0;
  while (u === 0) u = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

/** Generador pseudoaleatorio reproducible (mulberry32). */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Constelación normalizada a energía media 1. */
export function constelacion(tipo, M) {
  const pts = [];
  if (tipo === "psk") {
    const off = M === 4 ? Math.PI / 4 : 0;
    for (let k = 0; k < M; k++) pts.push([Math.cos(off + (2 * Math.PI * k) / M), Math.sin(off + (2 * Math.PI * k) / M)]);
    return pts;
  }
  const L = Math.sqrt(M);
  for (let i = 0; i < L; i++) for (let q = 0; q < L; q++) pts.push([2 * i - L + 1, 2 * q - L + 1]);
  const e = pts.reduce((s, p) => s + p[0] * p[0] + p[1] * p[1], 0) / M;
  return pts.map((p) => [p[0] / Math.sqrt(e), p[1] / Math.sqrt(e)]);
}

/** FFT radix-2 in situ. re e im: arrays de longitud potencia de 2. */
export function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr;
      }
    }
  }
}

/** Magnitud del espectro unilateral (amplitud de pico) de una señal real. */
export function espectro(x) {
  const n = x.length, re = Float64Array.from(x), im = new Float64Array(n);
  fft(re, im);
  const out = new Float64Array(n / 2);
  for (let k = 0; k < n / 2; k++) out[k] = (k === 0 ? 1 : 2) * Math.hypot(re[k], im[k]) / n;
  return out;
}

/** Función de Bessel de primera especie Jn(x), por integral (exacta para uso didáctico). */
export function besselJ(n, x) {
  const N = 400; let s = 0;
  for (let i = 0; i <= N; i++) {
    const t = (Math.PI * i) / N, w = i === 0 || i === N ? 0.5 : 1;
    s += w * Math.cos(n * t - x * Math.sin(t));
  }
  return s / N;
}

/** Probabilidad de bloqueo Erlang B. A en Erlang, N canales. */
export function erlangB(A, N) {
  let b = 1;
  for (let k = 1; k <= N; k++) b = (A * b) / (k + A * b);
  return b;
}
/** Canales mínimos para un bloqueo objetivo. */
export function canalesPara(A, gos) {
  let N = 1;
  while (erlangB(A, N) > gos && N < 2000) N++;
  return N;
}

/** Coeficiente de reflexión (complejo) para carga ZL = r + jx y Z0 real. */
export function reflexion(r, x, z0) {
  const nr = r - z0, ni = x, dr = r + z0, di = x, d = dr * dr + di * di;
  const gr = (nr * dr + ni * di) / d, gi = (ni * dr - nr * di) / d;
  const mag = Math.hypot(gr, gi);
  return { re: gr, im: gi, mag, ang: (Math.atan2(gi, gr) * 180) / Math.PI, roe: mag >= 1 ? Infinity : (1 + mag) / (1 - mag), rl: mag === 0 ? Infinity : -20 * log10(mag), ml: -10 * log10(1 - mag * mag) };
}

/** Factor de arreglo normalizado de N elementos isotrópicos, separación d (en λ) y desfase beta (grados). */
export function factorArreglo(N, d, betaDeg, thetaRad) {
  const psi = 2 * Math.PI * d * Math.cos(thetaRad) + (betaDeg * Math.PI) / 180;
  const den = N * Math.sin(psi / 2);
  if (Math.abs(den) < 1e-9) return 1;
  return Math.abs(Math.sin((N * psi) / 2) / den);
}

/* ---------- Codificación ---------- */

/** Código Hamming (7,4): datos 4 bits -> palabra de 7 (posiciones p1 p2 d1 p3 d2 d3 d4). */
export function hammingEncode(d) {
  const [d1, d2, d3, d4] = d;
  const p1 = d1 ^ d2 ^ d4, p2 = d1 ^ d3 ^ d4, p3 = d2 ^ d3 ^ d4;
  return [p1, p2, d1, p3, d2, d3, d4];
}
/** Devuelve síndrome (posición 1-7 del error, 0 si no hay) y palabra corregida. */
export function hammingDecode(c) {
  const s1 = c[0] ^ c[2] ^ c[4] ^ c[6], s2 = c[1] ^ c[2] ^ c[5] ^ c[6], s3 = c[3] ^ c[4] ^ c[5] ^ c[6];
  const pos = s1 + 2 * s2 + 4 * s3, fixed = c.slice();
  if (pos) fixed[pos - 1] ^= 1;
  return { pos, fixed, data: [fixed[2], fixed[4], fixed[5], fixed[6]] };
}
/** Resto CRC: mensaje y generador como cadenas de bits ("1101"). */
export function crc(msg, gen) {
  const g = gen.split("").map(Number), r = g.length - 1;
  const a = (msg + "0".repeat(r)).split("").map(Number);
  for (let i = 0; i + r < a.length; i++) if (a[i]) for (let j = 0; j <= r; j++) a[i + j] ^= g[j];
  return a.slice(-r).join("");
}

/** Codificación de línea: devuelve niveles por medio bit (2 muestras por bit). */
export function codificarLinea(bits, tipo) {
  const out = []; let ultimoUno = -1, nivel = 1;
  for (const b of bits) {
    switch (tipo) {
      case "nrz-l": out.push(b ? 1 : -1, b ? 1 : -1); break;
      case "unipolar": out.push(b, b); break;
      case "rz": out.push(b ? 1 : -1, 0); break;
      case "nrz-i": if (b) nivel = -nivel; out.push(nivel, nivel); break;
      case "manchester": out.push(b ? -1 : 1, b ? 1 : -1); break; // IEEE 802.3: 1 = transición bajo→alto
      case "ami": if (b) { ultimoUno = -ultimoUno; out.push(ultimoUno, ultimoUno); } else out.push(0, 0); break;
      default: out.push(b, b);
    }
  }
  return out;
}

/* ---------- Redes IPv4 ---------- */
export function ipToInt(s) {
  const p = String(s).trim().split(".");
  if (p.length !== 4) return null;
  let n = 0;
  for (const x of p) { if (!/^\d{1,3}$/.test(x) || +x > 255) return null; n = n * 256 + +x; }
  return n >>> 0;
}
export const intToIp = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");
export const maskInt = (p) => (p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0);
export function subred(ip, prefijo) {
  const n = ipToInt(ip), m = maskInt(prefijo);
  if (n === null || prefijo < 0 || prefijo > 32) return null;
  const red = (n & m) >>> 0, bc = (red | (~m >>> 0)) >>> 0, total = 2 ** (32 - prefijo);
  const hosts = prefijo >= 31 ? (prefijo === 31 ? 2 : 1) : total - 2;
  return {
    red: intToIp(red), broadcast: intToIp(bc), mascara: intToIp(m), wildcard: intToIp(~m >>> 0),
    primera: prefijo >= 31 ? intToIp(red) : intToIp(red + 1), ultima: prefijo >= 31 ? intToIp(bc) : intToIp(bc - 1),
    hosts, total, clase: claseIp(n), privada: esPrivada(n),
  };
}
function claseIp(n) {
  const a = n >>> 24;
  return a < 128 ? "A" : a < 192 ? "B" : a < 224 ? "C" : a < 240 ? "D (multicast)" : "E (reservada)";
}
function esPrivada(n) {
  const a = n >>> 24, b = (n >>> 16) & 255;
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}
/** Prefijo mínimo para alojar h hosts. */
export const prefijoPara = (h) => 32 - Math.ceil(Math.log2(h + 2));

/* ---------- Formato ---------- */
export function fmt(x, d = 3) {
  if (!isFinite(x)) return x > 0 ? "∞" : "−∞";
  if (x === 0) return "0";
  const a = Math.abs(x);
  if (a >= 1e5 || a < 1e-3) return x.toExponential(2).replace("e", "×10^").replace("+", "");
  return (+x.toPrecision(d + 1)).toLocaleString("es", { maximumFractionDigits: 6 });
}
/** Formato con prefijo SI: fmtSI(2.4e9, "Hz") -> "2,4 GHz" */
export function fmtSI(x, unidad = "", d = 3) {
  if (x === 0 || !isFinite(x)) return fmt(x) + " " + unidad;
  const pre = [["T", 1e12], ["G", 1e9], ["M", 1e6], ["k", 1e3], ["", 1], ["m", 1e-3], ["µ", 1e-6], ["n", 1e-9], ["p", 1e-12]];
  const a = Math.abs(x);
  for (const [p, v] of pre) if (a >= v * 0.9999) return (+(x / v).toPrecision(d)).toLocaleString("es") + " " + p + unidad;
  return x.toExponential(2) + " " + unidad;
}
