// Cálculos de telecomunicaciones usados por los laboratorios y los problemas.
// Funciones puras, sin DOM: se prueban en tests/calc.test.mjs.

export const C = 299792458;          // velocidad de la luz (m/s)
export const K_BOLTZ = 1.380649e-23; // constante de Boltzmann (J/K)

// ---------- Decibelios ----------
export const toDb = (ratio) => 10 * Math.log10(ratio);
export const fromDb = (db) => Math.pow(10, db / 10);
export const mwToDbm = (mw) => 10 * Math.log10(mw);
export const dbmToMw = (dbm) => Math.pow(10, dbm / 10);
export const wToDbm = (w) => mwToDbm(w * 1000);
export const dbmToW = (dbm) => dbmToMw(dbm) / 1000;
export const dbmToDbw = (dbm) => dbm - 30;
export const voltDb = (v2, v1) => 20 * Math.log10(v2 / v1);
/** Suma de potencias expresadas en dBm (suma en mW, resultado en dBm). */
export const sumDbm = (...dbms) => mwToDbm(dbms.reduce((s, d) => s + dbmToMw(d), 0));

// ---------- Ondas ----------
export const wavelength = (f) => C / f;                 // m
export const period = (f) => 1 / f;                     // s

// ---------- Ruido ----------
/** Potencia de ruido térmico kTB en dBm (T en kelvin, B en Hz). */
export const thermalNoiseDbm = (B, T = 290) => mwToDbm(K_BOLTZ * T * B * 1000);
/** Temperatura equivalente de ruido a partir de la figura de ruido (dB). */
export const noiseTemp = (nfDb, T0 = 290) => T0 * (fromDb(nfDb) - 1);
/** Fórmula de Friis para etapas en cascada: [{g: dB, nf: dB}, ...] → NF total (dB). */
export function friisNf(stages) {
  let F = 0, G = 1;
  stages.forEach((s, i) => {
    const f = fromDb(s.nf);
    F += i === 0 ? f : (f - 1) / G;
    G *= fromDb(s.g);
  });
  return toDb(F);
}
/** Eb/N0 (dB) a partir de SNR (dB), tasa binaria R y ancho de banda B. */
export const ebn0FromSnr = (snrDb, R, B) => snrDb + toDb(B / R);

// ---------- Capacidad ----------
/** Nyquist (canal sin ruido): C = 2B·log2(M). */
export const nyquist = (B, M) => 2 * B * Math.log2(M);
/** Shannon: C = B·log2(1 + SNR), con SNR en dB. */
export const shannon = (B, snrDb) => B * Math.log2(1 + fromDb(snrDb));
/** SNR mínima (dB) para alcanzar la capacidad Cap en el ancho de banda B. */
export const shannonMinSnr = (Cap, B) => toDb(Math.pow(2, Cap / B) - 1);

// ---------- Modulación ----------
/** Regla de Carson: B ≈ 2(Δf + fm). */
export const carson = (df, fm) => 2 * (df + fm);
export const modIndexFm = (df, fm) => df / fm;
/** Potencia total AM con portadora: Pt = Pc(1 + m²/2). */
export const amPower = (Pc, m) => Pc * (1 + (m * m) / 2);
/** Eficiencia de AM (potencia útil en bandas laterales). */
export const amEfficiency = (m) => (m * m) / (2 + m * m);
export const bitsPerSymbol = (M) => Math.log2(M);
/** Ancho de banda con filtro de coseno alzado: B = Rs(1 + α). */
export const raisedCosineBw = (Rs, alpha) => Rs * (1 + alpha);

// ---------- Muestreo y PCM ----------
export const nyquistRate = (fmax) => 2 * fmax;
/** SQNR de un cuantificador uniforme con señal senoidal a plena escala (dB). */
export const sqnr = (n) => 6.02 * n + 1.76;
export const pcmBitrate = (fs, n, channels = 1) => fs * n * channels;
/** Frecuencia aparente (alias) de un tono f muestreado a fs. */
export function aliasFreq(f, fs) {
  const r = ((f % fs) + fs) % fs;
  return Math.min(r, fs - r);
}

// ---------- Propagación y enlaces ----------
/** Pérdida en espacio libre (dB): d en km, f en MHz. */
export const fsplDb = (dKm, fMHz) => 20 * Math.log10(dKm) + 20 * Math.log10(fMHz) + 32.44;
/** Radio de la n-ésima zona de Fresnel (m) en el punto medio o en d1/d2 (km), f en GHz. */
export const fresnelRadius = (d1Km, d2Km, fGHz, n = 1) =>
  17.32 * Math.sqrt((n * d1Km * d2Km) / (fGHz * (d1Km + d2Km)));
/** Horizonte radioeléctrico (km) con k=4/3: d ≈ 4.12·√h (h en m). */
export const radioHorizon = (hM) => 4.12 * Math.sqrt(hM);
/** Potencia recibida (dBm): Ptx + Gtx + Grx − pérdidas. */
export const linkBudget = ({ ptx, gtx, grx, fspl, other = 0 }) => ptx + gtx + grx - fspl - other;
export const eirp = (ptxDbm, gDbi, lossDb = 0) => ptxDbm + gDbi - lossDb;
/** Ganancia de una antena parabólica (dBi): G = η(πD/λ)². */
export const dishGain = (Dm, fHz, eff = 0.55) => toDb(eff * Math.pow((Math.PI * Dm) / wavelength(fHz), 2));
/** Retardo de propagación (ms) para una distancia en km. */
export const propDelayMs = (km, v = C) => ((km * 1000) / v) * 1000;

// ---------- Fibra óptica ----------
export const numericalAperture = (n1, n2) => Math.sqrt(n1 * n1 - n2 * n2);
export const acceptanceAngleDeg = (n1, n2) => (Math.asin(Math.min(1, numericalAperture(n1, n2))) * 180) / Math.PI;
export const criticalAngleDeg = (n1, n2) => (Math.asin(n2 / n1) * 180) / Math.PI;
/** Parámetro V de una fibra: monomodo si V < 2.405. a = radio del núcleo (µm), λ (nm). */
export const vNumber = (aUm, lambdaNm, na) => ((2 * Math.PI * aUm) / (lambdaNm / 1000)) * na;
/** Balance óptico: margen (dB). */
export const opticalMargin = ({ ptx, sens, km, attPerKm, connectors = 0, connLoss = 0.5, splices = 0, spliceLoss = 0.1 }) =>
  ptx - sens - (km * attPerKm + connectors * connLoss + splices * spliceLoss);

// ---------- Redes IP ----------
export function ipToInt(ip) {
  const p = String(ip).trim().split(".");
  if (p.length !== 4) return null;
  let n = 0;
  for (const s of p) {
    if (!/^\d{1,3}$/.test(s)) return null;
    const v = Number(s);
    if (v > 255) return null;
    n = n * 256 + v;
  }
  return n >>> 0;
}
export const intToIp = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");
export const prefixToMask = (p) => (p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0);
export function maskToPrefix(mask) {
  const n = typeof mask === "number" ? mask : ipToInt(mask);
  if (n === null) return null;
  const bits = n.toString(2).padStart(32, "0");
  if (!/^1*0*$/.test(bits)) return null;
  return bits.indexOf("0") === -1 ? 32 : bits.indexOf("0");
}
/** Datos de la subred que contiene ip/prefix. */
export function subnet(ip, prefix) {
  const n = ipToInt(ip);
  if (n === null || !(prefix >= 0 && prefix <= 32)) return null;
  const mask = prefixToMask(prefix);
  const net = (n & mask) >>> 0;
  const bcast = (net | (~mask >>> 0)) >>> 0;
  const total = Math.pow(2, 32 - prefix);
  const hosts = prefix >= 31 ? (prefix === 31 ? 2 : 1) : total - 2;
  return {
    network: intToIp(net),
    broadcast: intToIp(bcast),
    mask: intToIp(mask),
    wildcard: intToIp(~mask >>> 0),
    first: prefix >= 31 ? intToIp(net) : intToIp(net + 1),
    last: prefix >= 31 ? intToIp(bcast) : intToIp(bcast - 1),
    hosts,
    total,
    cls: ipClass(n),
    private: isPrivate(n),
  };
}
export function ipClass(n) {
  const a = n >>> 24;
  if (a < 128) return "A";
  if (a < 192) return "B";
  if (a < 224) return "C";
  if (a < 240) return "D (multicast)";
  return "E (reservada)";
}
export function isPrivate(n) {
  const a = n >>> 24, b = (n >>> 16) & 255;
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}
/** Prefijo mínimo que admite h hosts útiles. */
export const prefixForHosts = (h) => 32 - Math.ceil(Math.log2(h + 2));

// ---------- Codificación ----------
/** Distancia de Hamming entre dos cadenas binarias de igual longitud. */
export function hamming(a, b) {
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
  return d;
}
/** Bits de paridad necesarios en un código Hamming para k bits de datos: 2^r ≥ k + r + 1. */
export function hammingParityBits(k) {
  let r = 0;
  while (Math.pow(2, r) < k + r + 1) r++;
  return r;
}
/** Codifica 4 bits de datos con Hamming(7,4); posiciones 1,2,4 = paridad. Devuelve cadena de 7 bits. */
export function hamming74(d) {
  const b = d.split("").map(Number);
  const [d1, d2, d3, d4] = b;
  const p1 = d1 ^ d2 ^ d4, p2 = d1 ^ d3 ^ d4, p3 = d2 ^ d3 ^ d4;
  return [p1, p2, d1, p3, d2, d3, d4].join("");
}
/** Síndrome de Hamming(7,4): 0 si no hay error; si no, posición (1-7) del bit erróneo. */
export function hamming74Syndrome(c) {
  const b = c.split("").map(Number);
  const s1 = b[0] ^ b[2] ^ b[4] ^ b[6];
  const s2 = b[1] ^ b[2] ^ b[5] ^ b[6];
  const s3 = b[3] ^ b[4] ^ b[5] ^ b[6];
  return s1 + 2 * s2 + 4 * s3;
}
/** CRC por división módulo 2. data y gen son cadenas binarias. Devuelve el resto (gen.length − 1 bits). */
export function crc(data, gen) {
  const r = gen.length - 1;
  const bits = (data + "0".repeat(r)).split("").map(Number);
  const g = gen.split("").map(Number);
  for (let i = 0; i <= bits.length - g.length; i++) {
    if (bits[i] === 1) for (let j = 0; j < g.length; j++) bits[i + j] ^= g[j];
  }
  return bits.slice(-r).join("");
}
/** Paridad par: bit que hace par el número de unos. */
export const evenParity = (bits) => String(bits.split("").filter((x) => x === "1").length % 2);

/** Codificación de línea: devuelve niveles por medio bit (2 valores por bit). */
export function lineCode(bits, code) {
  const out = [];
  let last = 1, ami = 1, nrzi = -1;
  for (const ch of bits) {
    const b = ch === "1";
    switch (code) {
      case "nrz-l": out.push(b ? 1 : -1, b ? 1 : -1); break;          // 1 = alto
      case "nrz-i": if (b) nrzi = -nrzi; out.push(nrzi, nrzi); break; // 1 = transición
      case "rz": out.push(b ? 1 : 0, 0); break;
      case "manchester": out.push(b ? -1 : 1, b ? 1 : -1); break;      // IEEE 802.3: 1 = subida
      case "ami": if (b) { out.push(ami, ami); ami = -ami; } else out.push(0, 0); break;
      default: out.push(last, last);
    }
    last = out[out.length - 1];
  }
  return out;
}

// ---------- Tráfico ----------
/** Erlang B: probabilidad de bloqueo para A erlangs y N circuitos. */
export function erlangB(A, N) {
  let b = 1;
  for (let k = 1; k <= N; k++) b = (A * b) / (k + A * b);
  return b;
}
/** Circuitos necesarios para que el bloqueo sea ≤ gos. */
export function circuitsFor(A, gos) {
  let N = 1;
  while (erlangB(A, N) > gos && N < 2000) N++;
  return N;
}
/** Tráfico en erlangs: llamadas por hora × duración media (min) / 60. */
export const erlangs = (callsPerHour, minutes) => (callsPerHour * minutes) / 60;

// ---------- Celulares ----------
/** Tamaño de clúster N = i² + ij + j². */
export const clusterSize = (i, j) => i * i + i * j + j * j;
/** Distancia de reutilización D/R = √(3N). */
export const reuseRatio = (N) => Math.sqrt(3 * N);
/** Relación S/I aproximada (dB) con 6 interferentes y exponente n: (√(3N))^n / 6. */
export const sirHex = (N, n = 4) => toDb(Math.pow(Math.sqrt(3 * N), n) / 6);

// ---------- Satélite ----------
export const EARTH_R = 6371; // km
export const GM = 398600.4418; // km³/s²
/** Periodo orbital (min) para una altitud en km. */
export const orbitalPeriodMin = (hKm) => (2 * Math.PI * Math.sqrt(Math.pow(EARTH_R + hKm, 3) / GM)) / 60;

// ---------- Utilidades ----------
/** Formatea un número con unidades SI (k, M, G...). */
export function si(v, unit = "", digits = 3) {
  if (!isFinite(v)) return "—";
  if (v === 0) return "0 " + unit;
  const pre = [[1e12, "T"], [1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"]];
  const a = Math.abs(v);
  for (const [f, p] of pre) if (a >= f) return fmt(v / f, digits) + " " + p + unit;
  return v.toExponential(2) + " " + unit;
}
export function fmt(v, digits = 3) {
  if (!isFinite(v)) return "—";
  const r = Number(v.toPrecision(digits));
  return r.toLocaleString("es-ES", { maximumFractionDigits: 6 });
}
/** ¿La respuesta está dentro de la tolerancia relativa (o absoluta para valores pequeños)? */
export function close(answer, expected, rel = 0.02, abs = 0.05) {
  if (!isFinite(answer)) return false;
  return Math.abs(answer - expected) <= Math.max(Math.abs(expected) * rel, abs);
}
/** Interpreta un número escrito por el usuario (acepta coma decimal y sufijos k, M, G). */
export function parseNum(s) {
  if (typeof s === "number") return s;
  let t = String(s).trim().replace(/\s/g, "").replace(",", ".");
  const m = t.match(/^(-?\d*\.?\d+(?:e-?\d+)?)([kKMGmµu]?)$/);
  if (!m) return NaN;
  const mult = { "": 1, k: 1e3, K: 1e3, M: 1e6, G: 1e9, m: 1e-3, "µ": 1e-6, u: 1e-6 }[m[2]];
  return Number(m[1]) * mult;
}
