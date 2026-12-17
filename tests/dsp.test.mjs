// Pruebas numéricas de las utilidades de telecomunicaciones.
import assert from "node:assert/strict";
import * as D from "../js/dsp.js";
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} ≠ ${b}`);

near(D.fspl(1, 1000), 92.44, 0.01, "FSPL 1 km 1 GHz");
near(D.noiseDbm(1), -174, 0.1, "kT a 290 K");
near(D.noiseDbm(1e6), -114, 0.1, "kTB 1 MHz");
near(D.friisNoise([{ g: 20, nf: 1 }, { g: -4, nf: 4 }, { g: -7, nf: 8 }]).NF, 1.484, 0.005, "Friis");
near(D.shannon(3000, 1000), 29902, 5, "Shannon línea telefónica");
near(D.Q(0), 0.5, 1e-6, "Q(0)"); near(D.Q(3), 1.3499e-3, 1e-6, "Q(3)");
near(D.serTeorica("psk", 2, 10 ** (9.6 / 10)), 1e-5, 2e-6, "BPSK 9,6 dB ≈ 1e-5");
// Erlang B: valores de tabla
near(D.erlangB(4.46, 10), 0.01, 0.0005, "Erlang B 10 circuitos 1 %");
assert.equal(D.canalesPara(6, 0.01), 13, "6 E al 1 % → 13 circuitos");
near(D.erlangB(84.06, 100), 0.01, 0.0005, "Erlang B 100 circuitos");
// Bessel
near(D.besselJ(0, 2.405), 0, 1e-3, "primer cero de J0");
near(D.besselJ(1, 1), 0.4401, 1e-4, "J1(1)");
// Hamming y CRC
assert.deepEqual(D.hammingEncode([1, 0, 1, 1]), [0, 1, 1, 0, 0, 1, 1]);
for (let pos = 1; pos <= 7; pos++) { const c = D.hammingEncode([1, 0, 1, 1]); c[pos - 1] ^= 1; const d = D.hammingDecode(c); assert.equal(d.pos, pos); assert.deepEqual(d.data, [1, 0, 1, 1]); }
assert.equal(D.crc("11010011101100", "1011"), "100", "CRC de ejemplo clásico");
// Subredes
const s = D.subred("172.16.45.200", 20);
assert.equal(s.red, "172.16.32.0"); assert.equal(s.broadcast, "172.16.47.255"); assert.equal(s.hosts, 4094);
assert.equal(D.subred("10.1.1.130", 25).broadcast, "10.1.1.255");
assert.equal(D.prefijoPara(500), 23); assert.equal(D.prefijoPara(62), 26); assert.equal(D.prefijoPara(2), 30);
assert.equal(D.subred("300.1.1.1", 24), null);
// Reflexión
const g = D.reflexion(75, 0, 50); near(g.mag, 0.2, 1e-9, "Γ"); near(g.roe, 1.5, 1e-9, "ROE"); near(g.rl, 13.98, 0.01, "RL");
// Arreglo: broadside con β = 0 → máximo a 90°
near(D.factorArreglo(8, 0.5, 0, Math.PI / 2), 1, 1e-9, "AF broadside");
// FFT de una senoide pura
const x = Array.from({ length: 64 }, (_, n) => Math.cos((2 * Math.PI * 5 * n) / 64));
const X = D.espectro(x); near(X[5], 1, 1e-9, "FFT amplitud"); near(X[6], 0, 1e-9, "FFT fuga");
// Constelaciones de energía 1
for (const [t, M] of [["psk", 4], ["qam", 16], ["qam", 64]]) near(D.constelacion(t, M).reduce((a, p) => a + p[0] ** 2 + p[1] ** 2, 0) / M, 1, 1e-9, "energía " + M);
// Diffie-Hellman del ejemplo del módulo 31
const pm = (b, e, m) => { let r = 1; for (let i = 0; i < e; i++) r = (r * b) % m; return r; };
assert.equal(pm(5, 6, 23), 8); assert.equal(pm(5, 15, 23), 19); assert.equal(pm(19, 6, 23), 2); assert.equal(pm(8, 15, 23), 2);
// Codificación de línea
assert.deepEqual(D.codificarLinea([1, 0, 1, 1], "ami"), [1, 1, 0, 0, -1, -1, 1, 1]);
assert.deepEqual(D.codificarLinea([1, 0], "manchester"), [-1, 1, 1, -1]);
console.log("dsp OK");
// Comprobaciones de las preguntas avanzadas
near(D.erlangB(10, 10), 0.215, 0.002, "B(10,10)");
near(Math.hypot(-25, -25) / Math.hypot(75, -25), 0.447, 0.001, "|Γ| 25−j25");
near(Math.sqrt(42164 ** 2 - 6371 ** 2), 41680, 10, "GEO a 0°");
near(12 * (125000 / 4096) * 0.8, 293, 1, "LoRa SF12");
near(D.canalesPara(10, 0.01), 18, 0, "10 E al 1 %");
