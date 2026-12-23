// Temario completo: une los módulos y añade las preguntas avanzadas y de experto.
import { MODULOS_1 } from "./modulos-1.js";
import { MODULOS_2 } from "./modulos-2.js";
import { MODULOS_3 } from "./modulos-3.js";
import { MODULOS_4 } from "./modulos-4.js";
import { MODULOS_5 } from "./modulos-5.js";
import { MODULOS_6 } from "./modulos-6.js";
import { MODULOS_7 } from "./modulos-7.js";
import { EXTRA_TA, PUNTOS } from "./fusion.js";
import { PROFUNDIZA_1 } from "./profundiza-1.js";
import { PROFUNDIZA_2 } from "./profundiza-2.js";

const PROF = { ...PROFUNDIZA_1, ...PROFUNDIZA_2 };

const EXTRA = {
  m01: [{ q: "La banda 1 de UMTS/LTE usa 1920–1980 MHz de subida y 2110–2170 MHz de bajada. ¿Separación dúplex?", o: ["190 MHz", "60 MHz", "130 MHz", "250 MHz"], a: 0, d: 3, e: "2110 − 1920 = 190 MHz entre portadoras pareadas." }],
  m02: [{ q: "FFT de 1024 puntos con fs = 48 kHz: hay un pico en el índice k = 100. ¿Qué frecuencia es?", o: ["4687,5 Hz", "4800 Hz", "2343,75 Hz", "46,875 Hz"], a: 0, d: 4, e: "f = k·fs/N = 100·48000/1024 = 4687,5 Hz." }],
  m03: [{ q: "Un analizador de espectros con RBW = 10 kHz muestra un piso de ruido de −90 dBm. ¿Densidad de ruido?", o: ["−130 dBm/Hz", "−90 dBm/Hz", "−100 dBm/Hz", "−50 dBm/Hz"], a: 0, d: 4, e: "−90 − 10·log(10⁴) = −130 dBm/Hz." }],
  m04: [{ q: "Un LNB de satélite tiene NF = 0,5 dB. Su temperatura de ruido es aproximadamente…", o: ["35 K", "145 K", "0,5 K", "290 K"], a: 0, d: 4, e: "F = 10^0,05 = 1,122 → Te = 0,122·290 ≈ 35 K." }],
  m05: [{ q: "Una señal AM con m = 0,5 sufre un desvanecimiento selectivo que atenúa solo la portadora 6 dB. El índice efectivo pasa a…", o: ["1 (sobremodulación al límite)", "0,25", "0,5", "2"], a: 0, d: 4, e: "La portadora queda a la mitad de amplitud y las bandas igual: m se duplica a 1." }],
  m06: [{ q: "Una señal FM con β = 5 pasa por un multiplicador de frecuencia ×3. El nuevo índice es…", o: ["15", "5", "5/3", "8"], a: 0, d: 4, e: "Multiplicar la frecuencia multiplica la desviación; fm no cambia: β × 3." }],
  m07: [{ q: "Un receptor con IIP3 = −10 dBm recibe dos interferentes de −40 dBm cada uno. ¿Nivel del producto IM3 (referido a la entrada)?", o: ["−100 dBm", "−70 dBm", "−130 dBm", "−80 dBm"], a: 0, d: 4, e: "P_IM3 = 3·Pin − 2·IIP3 = −120 + 20 = −100 dBm." }],
  m08: [{ q: "Un ADC de 12 bits sobremuestrea ×16 y filtra (sin modelado de ruido). ¿Cuánto mejora la SQNR en la banda útil?", o: ["12 dB (2 bits)", "24 dB", "6 dB", "48 dB"], a: 0, d: 4, e: "El ruido de cuantización se reparte en 16 veces más ancho: 10·log 16 ≈ 12 dB." }],
  m09: [{ q: "Con Manchester a 10 Mbit/s, ¿cuál es la frecuencia fundamental más alta de la señal (una racha de unos)?", o: ["10 MHz", "5 MHz", "20 MHz", "2,5 MHz"], a: 0, d: 4, e: "Una racha de unos (o de ceros) da una onda cuadrada de periodo 1 bit: 10 MHz." }],
  m10: [{ q: "En 16-QAM cuadrada, la relación entre la potencia del símbolo más fuerte y la media es…", o: ["2,55 dB", "0 dB", "4,8 dB", "6 dB"], a: 0, d: 4, e: "Energías 2, 10 y 18 (media 10): 18/10 = 1,8 → 2,55 dB." }],
  m11: [{ q: "Un canal binario simétrico con probabilidad de error 0,11 tiene una capacidad aproximada de…", o: ["0,5 bit por uso", "0,89 bit por uso", "0,11 bit por uso", "1 bit por uso"], a: 0, d: 4, e: "C = 1 − H(0,11) ≈ 1 − 0,5 = 0,5 bit." }],
  m12: [{ q: "El código Reed-Solomon RS(255,223) puede corregir hasta…", o: ["16 símbolos (bytes) erróneos", "32 símbolos", "16 bits", "8 bytes"], a: 0, d: 4, e: "t = (n − k)/2 = 32/2 = 16 símbolos de 8 bits." }],
  m13: [{ q: "En LTE con prefijo cíclico normal, ¿cuántos símbolos OFDM hay en una ranura de 0,5 ms?", o: ["7", "6", "14", "12"], a: 0, d: 4, e: "7 símbolos por ranura (6 con prefijo extendido); 14 por subtrama de 1 ms." }],
  m14: [
    { q: "Un tramo λ/4 terminado en cortocircuito se ve desde su entrada como…", o: ["Un circuito abierto", "Un cortocircuito", "Una carga igual a Z0", "Una carga de 2·Z0"], a: 0, d: 3, e: "Zin = Z0²/ZL: con ZL = 0, Zin → ∞." },
    { q: "Carga ZL = 25 − j25 Ω en una línea de 50 Ω. |Γ| ≈", o: ["0,447", "0,333", "0,2", "0,5"], a: 0, d: 4, e: "Γ = (−25 − j25)/(75 − j25): |Γ| = 35,4/79,1 ≈ 0,447." },
  ],
  m15: [{ q: "Un acoplador direccional de 20 dB tiene una directividad de 30 dB. Su aislamiento es…", o: ["50 dB", "10 dB", "30 dB", "20 dB"], a: 0, d: 4, e: "Aislamiento = acoplamiento + directividad = 20 + 30 dB." }],
  m16: [{ q: "El área efectiva de una antena isotrópica a 1 GHz es aproximadamente…", o: ["71,6 cm²", "7,16 cm²", "0,3 m²", "900 cm²"], a: 0, d: 4, e: "Ae = λ²/(4π) = 0,09/12,57 ≈ 0,00716 m²." }],
  m17: [{ q: "En el modelo de dos rayos (tierra plana), a gran distancia la potencia recibida decae con…", o: ["d⁴ (40 dB por década)", "d² (20 dB por década)", "d³", "d"], a: 0, d: 4, e: "El rayo reflejado cancela al directo: Pr ∝ (ht·hr)²/d⁴." }],
  m19: [{ q: "Un datagrama IPv4 de 4000 B (20 de cabecera) cruza un enlace con MTU de 1500 B. ¿Cuántos fragmentos salen?", o: ["3", "2", "4", "1"], a: 0, d: 4, e: "3980 B de datos en trozos de 1480 (múltiplo de 8): 1480 + 1480 + 1020." }],
  m20: [{ q: "En Gigabit Ethernet, ¿cuánto ocupa el enlace una trama mínima (64 B + 8 de preámbulo + 12 de hueco)?", o: ["672 ns", "512 ns", "64 ns", "6,72 µs"], a: 0, d: 4, e: "84 B × 8 bit × 1 ns/bit = 672 ns." }],
  m21: [
    { q: "¿Cuántas subredes /64 caben en un prefijo IPv6 /48?", o: ["65 536", "256", "16", "4096"], a: 0, d: 3, e: "2^(64−48) = 2¹⁶ = 65 536." },
    { q: "La ruta resumida más pequeña que incluye 192.168.4.0/24 a 192.168.7.0/24 es…", o: ["192.168.4.0/22", "192.168.0.0/21", "192.168.4.0/23", "192.168.4.0/21"], a: 0, d: 4, e: "4–7 comparten los 6 primeros bits del tercer octeto (000001xx): /22." },
  ],
  m22: [{ q: "Ante dos rutas BGP al mismo prefijo, antes de mirar la longitud del AS-path se prefiere la de mayor…", o: ["LOCAL_PREF", "MED", "Router-ID", "Número de saltos IGP"], a: 0, d: 4, e: "LOCAL_PREF se evalúa antes que el AS-path (tras el weight propietario de Cisco)." }],
  m23: [
    { q: "En TCP Reno, tras vencer el temporizador de retransmisión (RTO), la ventana de congestión pasa a…", o: ["1 MSS", "La mitad", "ssthresh", "No cambia"], a: 0, d: 3, e: "Un timeout indica congestión grave: vuelve a arranque lento desde 1 MSS." },
    { q: "Con MSS = 1460 B, RTT = 100 ms y pérdidas p = 10⁻⁴, la fórmula de Mathis predice ≈", o: ["14 Mbit/s", "1,4 Mbit/s", "140 Mbit/s", "117 kbit/s"], a: 0, d: 4, e: "(1460·8/0,1)·1,22/√10⁻⁴ = 116,8 kbit/s × 122 ≈ 14,2 Mbit/s." },
  ],
  m24: [{ q: "Un MOS de 4,1 en VoIP corresponde aproximadamente a un factor R (modelo E) de…", o: ["≈ 82", "≈ 50", "≈ 100", "≈ 4,1"], a: 0, d: 4, e: "R entre 80 y 90 equivale a MOS 4,0–4,3 (usuarios satisfechos)." }],
  m25: [{ q: "Con un tráfico de 10 E ofrecido a 10 circuitos, el bloqueo Erlang B es aproximadamente…", o: ["21 %", "1 %", "50 %", "100 %"], a: 0, d: 4, e: "B(10, 10) ≈ 0,215: harían falta 18 circuitos para el 1 %." }],
  m27: [{ q: "Un satélite GEO visto con elevación de 0° está a una distancia aproximada de…", o: ["41 700 km", "35 786 km", "42 164 km", "50 000 km"], a: 0, d: 4, e: "d = √(42 164² − 6371²) ≈ 41 680 km." }],
  m28: [{ q: "El perfil 17a de VDSL2 usa un ancho de banda de hasta…", o: ["17,664 MHz", "2,2 MHz", "30 MHz", "1,1 MHz"], a: 0, d: 4, e: "17a = 17,664 MHz (30a llega a 30 MHz; ADSL2+ usa 2,2 MHz)." }],
  m30: [{ q: "LoRa con SF12, BW = 125 kHz y tasa de código 4/5 transmite aproximadamente…", o: ["293 bit/s", "5,5 kbit/s", "37 kbit/s", "30 bit/s"], a: 0, d: 4, e: "Rb = 12·(125 000/4096)·0,8 ≈ 293 bit/s." }],
  m32: [{ q: "Un campo eléctrico de 61 V/m equivale a una densidad de potencia de…", o: ["≈ 10 W/m²", "≈ 0,16 W/m²", "≈ 61 W/m²", "≈ 1 W/m²"], a: 0, d: 4, e: "S = E²/377 = 3721/377 ≈ 9,9 W/m²." }],
};

// Resumen por puntos clave (de Telecomall) al final de la teoría de cada módulo que lo tiene.
const puntos = (id) => (PUNTOS[id] ? `\n<details class="puntos"><summary>Resumen en puntos clave</summary>${PUNTOS[id].map(([t, p]) => `<p><b>${t}.</b> ${p}</p>`).join("")}</details>` : "");

// Orden de la ruta: por fase (orden estable); num es el número que ve el estudiante.
// Las preguntas se añaden siempre al final para no cambiar los índices guardados en el repaso.
const BASE = [...MODULOS_1, ...MODULOS_2, ...MODULOS_3];
const N = Object.fromEntries(MODULOS_4.map((m) => [m.id, m]));
const orden = BASE.flatMap((m) => ({ m14: [N.m33, m], m20: [m, N.m34], m22: [m, N.m37] })[m.id] || [m]);
orden.push(N.m35, N.m36, ...MODULOS_5, ...MODULOS_6, ...MODULOS_7);
export const MODULOS = orden
  .map((m) => ({ ...m, teoria: m.teoria + (PROF[m.id] || "") + puntos(m.id), quiz: [...m.quiz, ...(EXTRA[m.id] || []), ...(EXTRA_TA[m.id] || [])] }))
  .map((m, i) => ({ ...m, num: i + 1, labsExtra: { m05: ["modtiempo"], m06: ["modtiempo"], m10: ["modtiempo"], m22: ["cli"], m21: ["cli"] }[m.id] || [] }));
