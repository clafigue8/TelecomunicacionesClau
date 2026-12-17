// Pruebas de los cálculos de telecomunicaciones (node tests/calc.test.mjs).
import * as c from "../../telecomall/js/calc.js";

let fails = 0, n = 0;
function eq(name, got, want, tol = 0.01) {
  n++;
  const ok = typeof want === "number" ? Math.abs(got - want) <= Math.max(Math.abs(want) * tol, 1e-9) : got === want;
  if (!ok) { fails++; console.error(`✗ ${name}: obtenido ${got}, esperado ${want}`); }
}

// Decibelios
eq("1 W = 30 dBm", c.wToDbm(1), 30);
eq("0 dBm = 1 mW", c.dbmToMw(0), 1);
eq("x2 ≈ 3 dB", c.toDb(2), 3.0103);
eq("20 dBm + 20 dBm ≈ 23 dBm", c.sumDbm(20, 20), 23.0103);
eq("tensión x10 = 20 dB", c.voltDb(10, 1), 20);
// Ondas
eq("λ a 2,4 GHz ≈ 12,5 cm", c.wavelength(2.4e9), 0.1249);
// Ruido
eq("kTB 1 Hz ≈ -174 dBm", c.thermalNoiseDbm(1), -173.98, 0.001);
eq("kTB 20 MHz ≈ -101 dBm", c.thermalNoiseDbm(20e6), -100.97, 0.001);
eq("NF 3 dB → T ≈ 289 K", c.noiseTemp(3), 288.6);
eq("Friis LNA", c.friisNf([{ g: 20, nf: 1 }, { g: 10, nf: 10 }]), 1.29, 0.02);
// Capacidad
eq("Nyquist 3 kHz, M=2", c.nyquist(3000, 2), 6000);
eq("Nyquist 3 kHz, M=16", c.nyquist(3000, 16), 24000);
eq("Shannon 3 kHz, 30 dB", c.shannon(3000, 30), 29902, 0.001);
eq("SNR mínima", c.shannonMinSnr(29902, 3000), 30, 0.001);
// Modulación
eq("Carson FM radio", c.carson(75e3, 15e3), 180e3);
eq("AM m=1 Pt", c.amPower(100, 1), 150);
eq("AM eficiencia m=1", c.amEfficiency(1), 1 / 3);
eq("bits 64-QAM", c.bitsPerSymbol(64), 6);
// PCM
eq("SQNR 8 bits", c.sqnr(8), 49.92);
eq("PCM telefónico", c.pcmBitrate(8000, 8), 64000);
eq("CD estéreo", c.pcmBitrate(44100, 16, 2), 1411200);
eq("alias 7 kHz @ 10 kHz", c.aliasFreq(7000, 10000), 3000);
eq("alias 12 kHz @ 10 kHz", c.aliasFreq(12000, 10000), 2000);
// Propagación
eq("FSPL 1 km 2400 MHz", c.fsplDb(1, 2400), 100.04, 0.001);
eq("Fresnel 10 km 5 GHz punto medio", c.fresnelRadius(5, 5, 5), 12.25);
eq("horizonte 100 m", c.radioHorizon(100), 41.2);
eq("balance", c.linkBudget({ ptx: 20, gtx: 10, grx: 10, fspl: 100 }), -60);
eq("parábola 1 m 10 GHz", c.dishGain(1, 10e9), 37.6, 0.01);
eq("retardo GEO", c.propDelayMs(35786), 119.37);
// Fibra
eq("AN", c.numericalAperture(1.48, 1.46), 0.2425);
eq("ángulo crítico", c.criticalAngleDeg(1.48, 1.46), 80.57);
eq("margen óptico", c.opticalMargin({ ptx: 0, sens: -28, km: 20, attPerKm: 0.35, connectors: 2, splices: 4 }), 19.6);
// IP
const s = c.subnet("192.168.10.77", 26);
eq("red", s.network, "192.168.10.64");
eq("broadcast", s.broadcast, "192.168.10.127");
eq("primera", s.first, "192.168.10.65");
eq("hosts /26", s.hosts, 62);
eq("máscara", s.mask, "255.255.255.192");
eq("privada", s.private, true);
eq("/31 hosts", c.subnet("10.0.0.0", 31).hosts, 2);
eq("clase B", c.subnet("172.20.1.1", 16).cls, "B");
eq("máscara → prefijo", c.maskToPrefix("255.255.240.0"), 20);
eq("máscara no válida", c.maskToPrefix("255.0.255.0"), null);
eq("prefijo para 50 hosts", c.prefixForHosts(50), 26);
eq("prefijo para 62 hosts", c.prefixForHosts(62), 26);
eq("prefijo para 63 hosts", c.prefixForHosts(63), 25);
eq("ip inválida", c.ipToInt("300.1.1.1"), null);
// Codificación
eq("hamming dist", c.hamming("1011101", "1001001"), 2);
eq("paridad hamming 4", c.hammingParityBits(4), 3);
eq("paridad hamming 11", c.hammingParityBits(11), 4);
eq("hamming74 1011", c.hamming74("1011"), "0110011");
eq("síndrome sin error", c.hamming74Syndrome("0110011"), 0);
eq("síndrome bit 5", c.hamming74Syndrome("0110111"), 5);
eq("CRC ejemplo clásico", c.crc("11010011101100", "1011"), "100");
eq("paridad par", c.evenParity("1011"), "1");
eq("manchester", c.lineCode("10", "manchester").join(","), "-1,1,1,-1");
eq("AMI", c.lineCode("1101", "ami").join(","), "1,1,-1,-1,0,0,1,1");
// Tráfico
eq("Erlang B A=2 N=5", c.erlangB(2, 5), 0.0367, 0.01);
eq("circuitos 10 E 1%", c.circuitsFor(10, 0.01), 18);
eq("erlangs", c.erlangs(120, 3), 6);
// Celulares
eq("cluster i=2 j=1", c.clusterSize(2, 1), 7);
eq("S/I N=7 n=4", c.sirHex(7), 18.66);
// Satélite
eq("periodo GEO", c.orbitalPeriodMin(35786), 1436.1, 0.002);
eq("periodo ISS", c.orbitalPeriodMin(420), 92.8, 0.01);
// Utilidades
eq("parseNum coma", c.parseNum("3,5"), 3.5);
eq("parseNum k", c.parseNum("20k"), 20000);
eq("parseNum M", c.parseNum("1.5M"), 1.5e6);
eq("close", c.close(100.5, 100), true);

console.log(fails ? `${fails} de ${n} pruebas fallan` : `✓ ${n} pruebas de cálculo correctas`);
process.exit(fails ? 1 : 0);
