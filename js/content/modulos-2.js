// Temario, fases 4 (medios y RF) y 5 (redes).
export const MODULOS_2 = [
  /* ===================== FASE 4 · MEDIOS DE TRANSMISIÓN Y RF ===================== */
  {
    id: "m14", fase: 4, icono: "🔌", titulo: "Líneas de transmisión",
    resumen: "Impedancia característica, reflexiones, ROE, pérdidas de retorno, adaptación y carta de Smith.",
    lab: "tlinea",
    teoria: `
<p>Cuando la longitud de un cable es comparable a λ (en la práctica, más de λ/10), ya no basta con la teoría de circuitos: la señal viaja como una onda y el cable es una <b>línea de transmisión</b>. Ejemplos: coaxial, par trenzado, microstrip en un PCB, guía de onda.</p>
<p>Cada línea tiene una <b>impedancia característica</b> Z<sub>0</sub> = √(L/C) (sin pérdidas), que depende solo de su geometría y dieléctrico: 50 Ω en RF y equipos de medida, 75 Ω en TV y video, 100 Ω diferencial en par trenzado Ethernet.</p>
<p>Si la carga Z<sub>L</sub> ≠ Z<sub>0</sub>, parte de la onda se <b>refleja</b>. El <b>coeficiente de reflexión</b> Γ = (Z<sub>L</sub> − Z<sub>0</sub>)/(Z<sub>L</sub> + Z<sub>0</sub>) vale 0 si está adaptada, +1 en circuito abierto y −1 en cortocircuito. La onda incidente y la reflejada forman una <b>onda estacionaria</b>, medida con la <b>ROE</b> (VSWR) = (1 + |Γ|)/(1 − |Γ|).</p>
<p>Las <b>pérdidas de retorno</b> RL = −20·log|Γ| dicen cuánto está por debajo la onda reflejada: RL = 20 dB significa que se refleja el 1 % de la potencia (ROE ≈ 1,22). En antenas se suele exigir ROE &lt; 1,5 (RL &gt; 14 dB).</p>
<p>Una línea transforma impedancias: un tramo de <b>λ/4</b> convierte Z<sub>L</sub> en Z<sub>0</sub>²/Z<sub>L</sub> (transformador de cuarto de onda); un tramo de λ/2 la repite. Un tramo en cortocircuito o abierto (<b>stub</b>) se comporta como una bobina o un condensador.</p>
<p>La <b>carta de Smith</b> representa Γ en el plano complejo con círculos de resistencia y reactancia constantes. Permite diseñar redes de adaptación (L, stubs) de forma gráfica y es la pantalla de cualquier analizador de redes vectorial (VNA).</p>
<p>La velocidad en el cable es v = c/√ε<sub>r</sub> (el <b>factor de velocidad</b> de un coaxial típico es 0,66–0,85).</p>`,
    formulas: [["Impedancia característica", "Z<sub>0</sub> = √(L/C)"], ["Coeficiente de reflexión", "Γ = (Z<sub>L</sub> − Z<sub>0</sub>) / (Z<sub>L</sub> + Z<sub>0</sub>)"], ["ROE", "ROE = (1 + |Γ|) / (1 − |Γ|)"], ["Pérdidas de retorno", "RL = −20·log<sub>10</sub>|Γ| (dB)"], ["Pérdida por desadaptación", "ML = −10·log<sub>10</sub>(1 − |Γ|²)"], ["Transformador λ/4", "Z<sub>in</sub> = Z<sub>0</sub>² / Z<sub>L</sub>"]],
    ejemplo: `<p><b>Antena de 75 Ω en un cable de 50 Ω.</b> Γ = (75 − 50)/(75 + 50) = 0,2. ROE = 1,2/0,8 = 1,5. RL = −20·log 0,2 = 14 dB. Se refleja el 4 % de la potencia (0,18 dB de pérdida).</p>`,
    error: "Pensar que una ROE alta «quema la antena». La potencia reflejada vuelve al transmisor y puede dañar su etapa final; la antena simplemente radia menos.",
    quiz: [
      { q: "Con la carga adaptada (ZL = Z0), Γ vale…", o: ["1", "−1", "0", "∞"], a: 2, d: 1, e: "No hay onda reflejada." },
      { q: "La impedancia estándar de los equipos de RF es…", o: ["75 Ω", "50 Ω", "100 Ω", "600 Ω"], a: 1, d: 1, e: "50 Ω (75 Ω en TV/video)." },
      { q: "Una carga de 100 Ω en una línea de 50 Ω produce una ROE de…", o: ["1,5", "2", "3", "1"], a: 1, d: 2, e: "Γ = 50/150 = 1/3 → ROE = (4/3)/(2/3) = 2." },
      { q: "Un cortocircuito al final de la línea da Γ =", o: ["+1", "−1", "0", "j"], a: 1, d: 2, e: "(0 − Z0)/(0 + Z0) = −1." },
      { q: "Para adaptar 100 Ω a 50 Ω con un tramo λ/4, su Z0 debe ser…", o: ["75 Ω", "70,7 Ω", "150 Ω", "50 Ω"], a: 1, d: 3, e: "Z0 = √(50·100) ≈ 70,7 Ω." },
      { q: "Unas pérdidas de retorno de 20 dB significan que se refleja…", o: ["20 % de la potencia", "10 % de la potencia", "1 % de la potencia", "0,1 %"], a: 2, d: 3, e: "|Γ| = 0,1 → |Γ|² = 1 %." },
    ],
  },
  {
    id: "m15", fase: 4, icono: "🧲", titulo: "Microondas y guías de onda",
    resumen: "Guías rectangulares, frecuencia de corte, parámetros S, componentes pasivos y amplificadores.",
    lab: "tlinea",
    teoria: `
<p>Por encima de unos GHz los coaxiales pierden mucho y se usan <b>guías de onda</b>: tubos metálicos donde la onda se propaga rebotando en las paredes. Solo pasan frecuencias por encima de la <b>frecuencia de corte</b>; por debajo la onda se atenúa exponencialmente.</p>
<p>En una guía rectangular de lado mayor a, el modo dominante es el <b>TE<sub>10</sub></b>, con f<sub>c</sub> = c/(2a). La guía WR-90 (a = 22,86 mm) tiene f<sub>c</sub> = 6,56 GHz y se usa en banda X (8,2–12,4 GHz). Dentro de la guía, la longitud de onda es mayor que en el vacío y la velocidad de grupo menor.</p>
<p>Los circuitos de microondas se describen con <b>parámetros S</b> (de dispersión), que relacionan ondas incidentes y reflejadas en cada puerto:</p>
<ul><li><b>S<sub>11</sub></b>: reflexión en la entrada (= Γ<sub>in</sub>; RL = −20·log|S<sub>11</sub>|).</li>
<li><b>S<sub>21</sub></b>: transmisión de 1 a 2 (ganancia o pérdida de inserción).</li>
<li><b>S<sub>12</sub></b>: transmisión inversa (aislamiento). <b>S<sub>22</sub></b>: reflexión a la salida.</li></ul>
<p>Componentes típicos: <b>acopladores direccionales</b> (muestrean una fracción de la señal), <b>divisores Wilkinson</b>, <b>circuladores</b> y <b>aisladores</b> (con ferrita, no recíprocos: protegen al transmisor), <b>filtros</b> de cavidad, <b>duplexores</b> (separan TX y RX en FDD), atenuadores y cargas.</p>
<p>Activos: <b>LNA</b> (bajo ruido), <b>PA</b> (amplificador de potencia: compromiso entre linealidad y eficiencia, clases A, AB, C, Doherty), osciladores (DRO, YIG) y tecnologías GaAs, GaN, SiGe. El <b>punto de compresión de 1 dB</b> y el <b>IP3</b> limitan la potencia útil sin distorsión.</p>`,
    formulas: [["Corte TE₁₀", "f<sub>c</sub> = c / (2a)"], ["Longitud de onda en la guía", "λ<sub>g</sub> = λ / √(1 − (f<sub>c</sub>/f)²)"], ["Pérdida de inserción", "IL = −20·log<sub>10</sub>|S<sub>21</sub>|"], ["Acoplamiento", "C = −20·log<sub>10</sub>|S<sub>31</sub>|"]],
    ejemplo: `<p><b>¿Pasa una señal de 5 GHz por una guía WR-90?</b> f<sub>c</sub> = 3×10<sup>8</sup>/(2 × 0,02286) = 6,56 GHz. Como 5 &lt; 6,56 GHz, la guía está «en corte»: no se propaga.</p>`,
    error: "Pensar que una guía de onda deja pasar cualquier frecuencia, como un cable. Es un filtro pasa-altas: hay frecuencia de corte.",
    quiz: [
      { q: "Una guía de onda se comporta como un filtro…", o: ["Pasa-bajas", "Pasa-altas", "Rechaza-banda", "Todo-paso"], a: 1, d: 1, e: "Solo se propagan frecuencias mayores que fc." },
      { q: "El parámetro que da la reflexión en la entrada es…", o: ["S21", "S12", "S11", "S22"], a: 2, d: 1, e: "S11 = onda reflejada en 1 / incidente en 1." },
      { q: "Frecuencia de corte TE10 de una guía con a = 3 cm:", o: ["5 GHz", "10 GHz", "2,5 GHz", "3 GHz"], a: 0, d: 2, e: "fc = 3×10⁸/(2·0,03) = 5 GHz." },
      { q: "Un circulador con una carga en un puerto funciona como…", o: ["Amplificador", "Aislador", "Mezclador", "Filtro"], a: 1, d: 3, e: "Deja pasar en un sentido y absorbe la reflexión." },
      { q: "|S21| = 0,5 en un atenuador corresponde a…", o: ["3 dB", "6 dB", "0,5 dB", "10 dB"], a: 1, d: 3, e: "−20·log 0,5 ≈ 6 dB." },
    ],
  },
  {
    id: "m16", fase: 4, icono: "📶", titulo: "Antenas",
    resumen: "Patrón de radiación, directividad, ganancia, apertura, polarización, dipolos, parabólicas y arreglos.",
    lab: "antena",
    teoria: `
<p>Una <b>antena</b> convierte ondas guiadas en ondas en el espacio (y al revés: es recíproca, igual para transmitir que para recibir).</p>
<p>El <b>patrón de radiación</b> muestra cómo reparte la potencia en el espacio. La <b>antena isotrópica</b> (ideal, radia igual en todas direcciones) es la referencia. La <b>directividad</b> D compara la intensidad máxima con la isotrópica; la <b>ganancia</b> G = η·D incluye la eficiencia. El <b>ancho de haz a −3 dB</b> y los <b>lóbulos laterales</b> completan la descripción. Relación de bolsillo: G ≈ 41 253 / (θ<sub>E</sub>·θ<sub>H</sub>) con anchos en grados.</p>
<p>Tipos principales:</p>
<ul><li><b>Dipolo de media onda</b>: λ/2 de largo, 73 Ω, 2,15 dBi, patrón de «dona». <b>Monopolo</b> λ/4 sobre plano de tierra: 36,5 Ω (antenas de autos, radio AM).</li>
<li><b>Yagi-Uda</b>: dipolo con reflector y directores; 7–15 dBi (TV, enlaces).</li>
<li><b>Parche (microstrip)</b>: planas, en móviles, GPS, Wi-Fi.</li>
<li><b>Parabólica</b>: G = η(πD/λ)², muy directivas (satélite, radioenlaces).</li>
<li><b>Bocina</b>, <b>helicoidal</b> (polarización circular), <b>log-periódica</b> (banda ancha).</li>
<li><b>Arreglos (arrays)</b>: varios elementos con desfases controlados forman y orientan el haz electrónicamente: <b>beamforming</b>. Es la base de <b>Massive MIMO</b> en 5G (64T64R).</li></ul>
<p>El <b>área efectiva</b> A<sub>e</sub> = Gλ²/(4π) relaciona ganancia y captura. La <b>polarización</b> (lineal vertical/horizontal o circular) debe coincidir entre antenas: cruzarlas cuesta 20–30 dB.</p>
<p>La <b>región de campo lejano</b> empieza a 2D²/λ: ahí el patrón ya no depende de la distancia.</p>
<p><b>MIMO</b> usa varias antenas en ambos extremos para transmitir flujos paralelos (multiplexación espacial) o para mejorar la fiabilidad (diversidad).</p>`,
    formulas: [["Ganancia", "G = η·D"], ["Parabólica", "G = η·(πD/λ)²"], ["Área efectiva", "A<sub>e</sub> = G·λ² / (4π)"], ["Dipolo media onda", "L ≈ 0,95·λ/2, &nbsp; G = 2,15 dBi, &nbsp; R ≈ 73 Ω"], ["Campo lejano", "r &gt; 2D²/λ"], ["Ganancia por ancho de haz", "G ≈ 41 253 / (θ<sub>E</sub>·θ<sub>H</sub>)"]],
    ejemplo: `<p><b>Parabólica de 1,2 m a 12 GHz con η = 0,6.</b> λ = 2,5 cm. G = 0,6·(π·1,2/0,025)² = 0,6 × 22 739 ≈ 13 640 → <b>41,3 dBi</b>.</p>`,
    error: "Creer que una antena con más ganancia «crea» potencia. Solo la concentra en una dirección: gana en el haz principal y pierde en las demás.",
    quiz: [
      { q: "La ganancia de un dipolo de media onda es…", o: ["0 dBi", "2,15 dBi", "3 dBi", "6 dBi"], a: 1, d: 1, e: "Referencia habitual: 2,15 dBi = 0 dBd." },
      { q: "Longitud aproximada de un dipolo de media onda a 150 MHz:", o: ["2 m", "1 m", "0,5 m", "4 m"], a: 1, d: 2, e: "λ = 2 m → λ/2 = 1 m (≈ 0,95 m real)." },
      { q: "Si se duplica el diámetro de una parabólica, la ganancia aumenta…", o: ["3 dB", "6 dB", "2 dB", "12 dB"], a: 1, d: 2, e: "G ∝ D²: ×4 = 6 dB." },
      { q: "Una antena es recíproca, lo que significa que…", o: ["Solo transmite", "Su patrón es igual al transmitir y al recibir", "Solo recibe", "Cambia de polarización al recibir"], a: 1, d: 1, e: "Mismos parámetros en TX y RX." },
      { q: "El beamforming orienta el haz de un arreglo cambiando…", o: ["El tamaño de cada elemento", "Los desfases entre elementos", "La polarización", "La frecuencia de corte"], a: 1, d: 3, e: "El desfase progresivo inclina el lóbulo principal." },
      { q: "Una antena de polarización vertical recibe una onda horizontal. Pérdida típica:", o: ["0 dB", "3 dB", "20–30 dB", "6 dB"], a: 2, d: 3, e: "Polarizaciones cruzadas: en teoría infinita, en la práctica 20–30 dB." },
    ],
  },
  {
    id: "m17", fase: 4, icono: "🌍", titulo: "Propagación y presupuesto de enlace",
    resumen: "Espacio libre, ecuación de Friis, zonas de Fresnel, multitrayecto, desvanecimiento y modelos empíricos.",
    lab: "enlace",
    teoria: `
<p>En el vacío la potencia se reparte sobre esferas cada vez mayores: es la <b>pérdida en espacio libre</b> (FSPL), que crece 20 dB por década de distancia y 20 dB por década de frecuencia. La <b>ecuación de Friis</b> da la potencia recibida.</p>
<p>El <b>presupuesto de enlace</b> suma todo en dB: P<sub>RX</sub> = P<sub>TX</sub> + G<sub>TX</sub> − L<sub>cables</sub> − FSPL − L<sub>otras</sub> + G<sub>RX</sub>. El <b>margen</b> es P<sub>RX</sub> menos la sensibilidad; se exige un margen (10–30 dB) para el desvanecimiento.</p>
<p>Mecanismos de propagación según la frecuencia:</p>
<ul><li><b>Onda de superficie</b> (LF/MF): sigue la curvatura terrestre (radio AM de día).</li>
<li><b>Ionosférica</b> (HF): rebota en la ionosfera; alcance mundial.</li>
<li><b>Visión directa (LOS)</b> (VHF y superiores): limitada por el horizonte radioeléctrico d ≈ 4,12(√h<sub>1</sub> + √h<sub>2</sub>) km (factor k = 4/3).</li></ul>
<p>Para un enlace LOS no basta ver la otra antena: debe estar libre al menos el <b>60 % de la primera zona de Fresnel</b>, un elipsoide de radio r<sub>1</sub> = 17,32·√(d<sub>1</sub>d<sub>2</sub>/(f·d)) m (d en km, f en GHz).</p>
<p>En entornos reales hay <b>reflexión</b>, <b>difracción</b> y <b>dispersión</b>. Las copias de la señal que llegan por varios caminos (<b>multitrayecto</b>) se suman con distintas fases: <b>desvanecimiento rápido</b> (Rayleigh sin LOS, Rice con LOS), con caídas de 20–30 dB en distancias de λ/2. Los obstáculos grandes causan <b>desvanecimiento lento</b> (log-normal, sombra). El movimiento añade <b>efecto Doppler</b>: f<sub>D</sub> = v·f/c.</p>
<p>Por encima de 10 GHz pesan la <b>lluvia</b> y los gases (pico de oxígeno en 60 GHz). Para celular se usan modelos empíricos: <b>Okumura-Hata</b>, COST-231, 3GPP UMa/UMi; en ellos la pérdida crece con exponente n = 3–4 en lugar de 2.</p>`,
    formulas: [["FSPL", "FSPL(dB) = 20·log d<sub>km</sub> + 20·log f<sub>MHz</sub> + 32,44"], ["Friis", "P<sub>r</sub> = P<sub>t</sub>·G<sub>t</sub>·G<sub>r</sub>·(λ / 4πd)²"], ["Presupuesto", "P<sub>RX</sub> = P<sub>TX</sub> + G<sub>TX</sub> − L<sub>TX</sub> − FSPL − L<sub>m</sub> + G<sub>RX</sub> − L<sub>RX</sub>"], ["1.ª zona de Fresnel", "r<sub>1</sub> = 17,32·√(d<sub>1</sub>·d<sub>2</sub> / (f<sub>GHz</sub>·d)) m"], ["Horizonte (k = 4/3)", "d ≈ 4,12·(√h<sub>1</sub> + √h<sub>2</sub>) km, h en m"], ["Doppler", "f<sub>D</sub> = v·f/c·cos θ"]],
    ejemplo: `<p><b>Radioenlace de 20 km a 6 GHz, 30 dBm, antenas de 30 dBi, 2 dB de cables en cada lado.</b> FSPL = 20·log 20 + 20·log 6000 + 32,44 = 26 + 75,6 + 32,4 = 134 dB. P<sub>RX</sub> = 30 + 30 − 2 − 134 − 2 + 30 = <b>−48 dBm</b>. Con sensibilidad −78 dBm, el margen es 30 dB.</p>`,
    error: "Olvidar la zona de Fresnel. Ver la antena lejana con prismáticos no garantiza el enlace: un obstáculo dentro de la zona de Fresnel añade varios dB de pérdida.",
    quiz: [
      { q: "Si la distancia se duplica, la FSPL aumenta…", o: ["3 dB", "6 dB", "10 dB", "20 dB"], a: 1, d: 1, e: "20·log 2 ≈ 6 dB." },
      { q: "¿Qué porcentaje de la primera zona de Fresnel debe quedar libre?", o: ["10 %", "30 %", "60 %", "100 %"], a: 2, d: 2, e: "Regla práctica: al menos 60 %." },
      { q: "El desvanecimiento Rayleigh aparece cuando…", o: ["Hay visión directa dominante", "No hay trayecto directo y llegan muchos ecos", "La señal es muy fuerte", "Llueve"], a: 1, d: 2, e: "Suma de muchos ecos sin componente dominante." },
      { q: "FSPL a 1 km y 1000 MHz:", o: ["32,4 dB", "92,4 dB", "112,4 dB", "60 dB"], a: 1, d: 2, e: "0 + 60 + 32,44 ≈ 92,4 dB." },
      { q: "Un auto a 30 m/s recibe 2 GHz. Doppler máximo:", o: ["20 Hz", "200 Hz", "2 kHz", "60 Hz"], a: 1, d: 3, e: "30·2×10⁹/3×10⁸ = 200 Hz." },
      { q: "El pico de atenuación atmosférica por oxígeno está en…", o: ["2,4 GHz", "22 GHz", "60 GHz", "120 MHz"], a: 2, d: 4, e: "~15 dB/km a 60 GHz (22 GHz es el vapor de agua)." },
    ],
  },
  {
    id: "m18", fase: 4, icono: "💡", titulo: "Fibra óptica",
    resumen: "Reflexión total, apertura numérica, monomodo y multimodo, atenuación, dispersión, WDM y presupuesto óptico.",
    lab: "fibra",
    teoria: `
<p>La fibra óptica guía la luz por un <b>núcleo</b> de vidrio de índice n<sub>1</sub> rodeado de un <b>revestimiento</b> de índice n<sub>2</sub> &lt; n<sub>1</sub>. Por la ley de Snell, los rayos que inciden con un ángulo mayor que el <b>ángulo crítico</b> sen θ<sub>c</sub> = n<sub>2</sub>/n<sub>1</sub> sufren <b>reflexión total interna</b> y quedan atrapados.</p>
<p>La <b>apertura numérica</b> NA = √(n<sub>1</sub>² − n<sub>2</sub>²) indica el cono de aceptación de la luz.</p>
<ul><li><b>Multimodo</b> (núcleo de 50 o 62,5 µm): muchos modos, LED o VCSEL a 850 nm; distancias cortas (centros de datos, OM3/OM4/OM5).</li>
<li><b>Monomodo</b> (núcleo ~9 µm): un solo modo, láser a 1310/1550 nm; decenas a miles de km (G.652, G.655, G.657).</li></ul>
<p>La <b>atenuación</b> se debe a absorción y dispersión de Rayleigh. Hay «ventanas»: 850 nm (~2,5 dB/km), 1310 nm (~0,35 dB/km) y <b>1550 nm (~0,2 dB/km)</b>, la de menor pérdida, donde también trabajan los amplificadores <b>EDFA</b>.</p>
<p>La <b>dispersión</b> ensancha los pulsos y limita la tasa × distancia: <b>modal</b> (multimodo), <b>cromática</b> (distintas λ viajan a distinta velocidad; ~17 ps/(nm·km) a 1550 nm en G.652; cero a 1310 nm) y de <b>modo de polarización</b> (PMD).</p>
<p><b>WDM</b> transmite muchas longitudes de onda por la misma fibra: CWDM (18 canales, 20 nm) y DWDM (hasta 96 canales a 50 GHz, cada uno de 100–800 Gbit/s con modulación coherente).</p>
<p>El <b>presupuesto óptico</b> compara la potencia del transmisor con la sensibilidad del receptor y descuenta fibra (dB/km), empalmes (~0,1 dB por fusión), conectores (~0,5 dB) y divisores (splitter 1:32 ≈ 17 dB en GPON). Se mide con un <b>OTDR</b>.</p>`,
    formulas: [["Ángulo crítico", "sen θ<sub>c</sub> = n<sub>2</sub> / n<sub>1</sub>"], ["Apertura numérica", "NA = √(n<sub>1</sub>² − n<sub>2</sub>²) = sen θ<sub>max</sub>"], ["Pérdida total", "L = α·d + n<sub>emp</sub>·L<sub>emp</sub> + n<sub>con</sub>·L<sub>con</sub> + L<sub>split</sub>"], ["Splitter 1:N (ideal)", "L = 10·log N dB"], ["Dispersión cromática", "Δτ = D·Δλ·L"]],
    ejemplo: `<p><b>Enlace de 40 km a 1550 nm (0,22 dB/km), 2 conectores (0,5 dB), 8 empalmes (0,1 dB).</b> Pérdida: 8,8 + 1 + 0,8 = 10,6 dB. Con 0 dBm de salida, llegan −10,6 dBm. Si el receptor necesita −28 dBm, sobran 17,4 dB (se reservan ~3 dB de margen).</p>`,
    error: "Mezclar conectores de fibra monomodo y multimodo. El núcleo de 9 µm frente a 50 µm provoca pérdidas enormes en un sentido.",
    quiz: [
      { q: "La ventana de menor atenuación en fibra de sílice es…", o: ["850 nm", "1310 nm", "1550 nm", "650 nm"], a: 2, d: 1, e: "≈ 0,2 dB/km a 1550 nm." },
      { q: "El núcleo de una fibra monomodo mide aproximadamente…", o: ["9 µm", "50 µm", "125 µm", "1 mm"], a: 0, d: 1, e: "≈ 9 µm (el revestimiento mide 125 µm)." },
      { q: "NA con n1 = 1,48 y n2 = 1,46:", o: ["0,12", "0,24", "0,02", "0,48"], a: 1, d: 3, e: "√(2,1904 − 2,1316) = √0,0588 ≈ 0,24." },
      { q: "Pérdida ideal de un splitter 1:32:", o: ["32 dB", "15 dB", "5 dB", "3 dB"], a: 1, d: 2, e: "10·log 32 ≈ 15 dB (≈ 17 dB real)." },
      { q: "¿Qué dispositivo amplifica la luz directamente en 1550 nm?", o: ["EDFA", "APD", "LED", "OTDR"], a: 0, d: 2, e: "Amplificador de fibra dopada con erbio." },
      { q: "La dispersión cromática de la fibra G.652 es cero cerca de…", o: ["850 nm", "1310 nm", "1550 nm", "1625 nm"], a: 1, d: 4, e: "G.653 la desplaza a 1550 nm." },
    ],
  },

  /* ===================== FASE 5 · REDES DE DATOS ===================== */
  {
    id: "m19", fase: 5, icono: "🧱", titulo: "Modelos OSI y TCP/IP",
    resumen: "Las capas, el encapsulado, las PDU y qué hace cada protocolo en cada nivel.",
    lab: "encapsulado",
    teoria: `
<p>Las redes se organizan en <b>capas</b>: cada una ofrece servicios a la de arriba y usa los de la de abajo. Así se puede cambiar el Wi-Fi por fibra sin tocar el navegador.</p>
<table class="t"><tr><th>#</th><th>OSI</th><th>Función</th><th>PDU</th><th>Ejemplos</th></tr>
<tr><td>7</td><td>Aplicación</td><td>Servicios al usuario</td><td rowspan="3">Datos</td><td>HTTP, DNS, SMTP, SIP</td></tr>
<tr><td>6</td><td>Presentación</td><td>Formato, cifrado, compresión</td><td>TLS, JPEG, UTF-8</td></tr>
<tr><td>5</td><td>Sesión</td><td>Diálogo entre aplicaciones</td><td>RPC, NetBIOS</td></tr>
<tr><td>4</td><td>Transporte</td><td>Extremo a extremo, puertos, fiabilidad</td><td>Segmento</td><td>TCP, UDP, QUIC</td></tr>
<tr><td>3</td><td>Red</td><td>Direccionamiento lógico y enrutamiento</td><td>Paquete</td><td>IP, ICMP, OSPF</td></tr>
<tr><td>2</td><td>Enlace</td><td>Tramas, MAC, detección de errores</td><td>Trama</td><td>Ethernet, Wi-Fi, PPP</td></tr>
<tr><td>1</td><td>Física</td><td>Bits sobre el medio</td><td>Bit</td><td>Cable, fibra, radio</td></tr></table>
<p>El modelo <b>TCP/IP</b>, el que usa Internet, agrupa en 4 capas: acceso a la red (1–2), Internet (3), transporte (4) y aplicación (5–7).</p>
<p><b>Encapsulado</b>: al bajar por la pila, cada capa añade su cabecera (y Ethernet, una cola con el FCS). Un mensaje HTTP viaja dentro de un segmento TCP, dentro de un paquete IP, dentro de una trama Ethernet. Al subir, cada capa quita la suya.</p>
<p>Los dispositivos trabajan en distintas capas: <b>hub/repetidor</b> (1), <b>switch/puente</b> (2), <b>router</b> (3), <b>firewall/balanceador</b> (3–7).</p>
<p>La <b>MTU</b> de Ethernet es 1500 bytes: con 20 de IP y 20 de TCP, quedan 1460 bytes útiles (MSS) por trama.</p>`,
    formulas: [["Trama Ethernet", "preámbulo 8 + cabecera 14 + datos 46–1500 + FCS 4 bytes (+ IFG 12)"], ["MSS típico", "MSS = MTU − 20 (IP) − 20 (TCP) = 1460 B"], ["Eficiencia", "η = datos útiles / bytes totales en el medio"]],
    ejemplo: `<p><b>Eficiencia de Ethernet con tramas máximas y TCP.</b> En el cable: 8 + 14 + 1500 + 4 + 12 = 1538 bytes. Útiles: 1460. η = 1460/1538 = 94,9 %. Un enlace de 1 Gbit/s da como mucho ~949 Mbit/s de datos de aplicación.</p>`,
    error: "Decir que un router «trabaja con direcciones MAC». Reenvía según la IP (capa 3); la MAC solo sirve en cada salto y se reescribe en cada router.",
    quiz: [
      { q: "¿En qué capa OSI trabaja un switch tradicional?", o: ["1", "2", "3", "4"], a: 1, d: 1, e: "Conmuta tramas según la dirección MAC." },
      { q: "La PDU de la capa de transporte es…", o: ["Trama", "Paquete", "Segmento", "Bit"], a: 2, d: 1, e: "Segmento (TCP) o datagrama (UDP)." },
      { q: "¿Qué capa se encarga del enrutamiento?", o: ["Enlace", "Red", "Transporte", "Sesión"], a: 1, d: 1, e: "La capa 3: IP y protocolos de enrutamiento." },
      { q: "TLS, en el modelo OSI, se asocia sobre todo a la capa de…", o: ["Red", "Presentación", "Física", "Enlace"], a: 1, d: 2, e: "Cifrado y formato: presentación (aunque corre sobre TCP)." },
      { q: "Con MTU de 1500 bytes, IPv4 y TCP sin opciones, el MSS es…", o: ["1500", "1480", "1460", "1440"], a: 2, d: 2, e: "1500 − 20 − 20 = 1460 bytes." },
    ],
  },
  {
    id: "m20", fase: 5, icono: "🔀", titulo: "Ethernet, LAN y Wi-Fi",
    resumen: "Direcciones MAC, conmutación, VLAN, STP, ARP y las generaciones de Ethernet y Wi-Fi.",
    lab: "encapsulado",
    teoria: `
<p><b>Ethernet</b> (IEEE 802.3) domina las redes locales. Cada interfaz tiene una <b>dirección MAC</b> de 48 bits (6 bytes en hexadecimal: 3 del fabricante, OUI, y 3 del dispositivo). FF:FF:FF:FF:FF:FF es la dirección de difusión (broadcast).</p>
<p>Un <b>switch</b> aprende qué MAC hay en cada puerto observando el origen de las tramas (tabla CAM). Si conoce el destino, reenvía solo por ese puerto; si no, <b>inunda</b>. Cada puerto es su propio dominio de colisión; todos los puertos de una VLAN comparten el dominio de difusión.</p>
<p>Las <b>VLAN</b> (802.1Q) dividen un switch en redes lógicas separadas, marcando las tramas con una etiqueta de 4 bytes (12 bits de VLAN ID: hasta 4094 VLAN). Los enlaces entre switches que llevan varias VLAN se llaman <b>troncales</b>.</p>
<p>Los bucles en capa 2 son letales (tormentas de broadcast), así que <b>STP</b> (802.1D, y RSTP 802.1w) bloquea los enlaces redundantes formando un árbol y los reactiva si falla uno.</p>
<p><b>ARP</b> traduce una IP a su MAC dentro de la misma red: «¿quién tiene 192.168.1.1?» (broadcast) → «yo, mi MAC es…» (unicast).</p>
<p>Generaciones: 10BASE-T (Manchester, Cat 3) → 100BASE-TX (4B5B + MLT-3, Cat 5) → 1000BASE-T (PAM-5 en los 4 pares, Cat 5e) → 10GBASE-T (PAM-16, Cat 6A) → 25/40/100/400G en fibra. PoE (802.3af/at/bt) entrega 15–90 W por el mismo cable.</p>
<p><b>Wi-Fi</b> (IEEE 802.11): 802.11b/g (2,4 GHz) → n (Wi-Fi 4, MIMO) → ac (Wi-Fi 5, 5 GHz, 256-QAM) → ax (Wi-Fi 6/6E, OFDMA, 1024-QAM, 6 GHz) → be (Wi-Fi 7, 320 MHz, 4096-QAM, MLO). En 2,4 GHz solo hay 3 canales sin solape (1, 6, 11).</p>`,
    formulas: [["Dirección MAC", "48 bits = OUI (24) + NIC (24)"], ["VLAN 802.1Q", "TPID 0x8100 + PCP (3) + DEI (1) + VID (12 bits)"], ["Trama mínima", "64 bytes (sin preámbulo)"]],
    ejemplo: `<p><b>Un PC (192.168.1.20) quiere enviar a 8.8.8.8.</b> Como 8.8.8.8 está fuera de su red, envía la trama a la MAC de su <b>puerta de enlace</b> (la averigua con ARP), con IP de destino 8.8.8.8. El router quita la trama, consulta su tabla y la reenvía en una nueva trama.</p>`,
    error: "Pensar que las VLAN se comunican solas por estar en el mismo switch. Entre VLAN hace falta un router o un switch de capa 3.",
    quiz: [
      { q: "Una dirección MAC tiene…", o: ["32 bits", "48 bits", "64 bits", "128 bits"], a: 1, d: 1, e: "6 bytes = 48 bits." },
      { q: "Un switch que no conoce la MAC de destino…", o: ["Descarta la trama", "La inunda por todos los puertos de la VLAN", "La envía al router", "Pide ARP"], a: 1, d: 2, e: "Flooding: la envía por todos los puertos salvo el de entrada." },
      { q: "¿Qué protocolo evita los bucles en capa 2?", o: ["ARP", "STP", "OSPF", "DHCP"], a: 1, d: 1, e: "Spanning Tree Protocol." },
      { q: "¿Cuántos bits tiene el identificador de VLAN?", o: ["8", "10", "12", "16"], a: 2, d: 2, e: "12 bits: 4096 valores (0 y 4095 reservados)." },
      { q: "Canales sin solape en Wi-Fi de 2,4 GHz (América):", o: ["1, 6, 11", "1, 5, 9, 13", "1, 2, 3", "36, 40, 44"], a: 0, d: 2, e: "Canales de 20/22 MHz separados 5 MHz: solo 3 libres." },
      { q: "¿Qué novedad de Wi-Fi 6 reparte subportadoras entre usuarios?", o: ["CSMA/CD", "OFDMA", "DSSS", "MLO"], a: 1, d: 3, e: "OFDMA, heredado de LTE." },
    ],
  },
  {
    id: "m21", fase: 5, icono: "🔢", titulo: "Direccionamiento IP y subredes",
    resumen: "IPv4, máscaras, CIDR, subnetting, VLSM, NAT, DHCP e IPv6.",
    lab: "subred",
    teoria: `
<p>Una dirección <b>IPv4</b> tiene 32 bits, escritos como cuatro octetos decimales (192.168.10.25). La <b>máscara</b> (o prefijo CIDR, /24) separa la parte de <b>red</b> de la de <b>host</b>.</p>
<p>En cada subred hay dos direcciones reservadas: la de <b>red</b> (todos los bits de host a 0) y la de <b>broadcast</b> (todos a 1). Por eso los hosts útiles son 2<sup>h</sup> − 2, con h = 32 − prefijo. (Excepción: /31 en enlaces punto a punto, RFC 3021.)</p>
<p><b>Subnetting</b>: tomar bits de host para crear subredes. De una /24 con /26 salen 4 subredes de 62 hosts: .0, .64, .128, .192. El «número mágico» 256 − último octeto no cero de la máscara da el salto entre subredes.</p>
<p><b>VLSM</b>: usar máscaras distintas según cada necesidad (una /30 o /31 para enlaces, una /24 para una oficina grande). Se asigna de mayor a menor.</p>
<p>Rangos privados (RFC 1918): <b>10.0.0.0/8</b>, <b>172.16.0.0/12</b> y <b>192.168.0.0/16</b>. No se enrutan en Internet: el router hace <b>NAT/PAT</b> para que muchos equipos salgan con una IP pública, diferenciándolos por el puerto. 127.0.0.0/8 es loopback; 169.254.0.0/16 es link-local (APIPA); 100.64.0.0/10 es el CGNAT de los operadores.</p>
<p><b>DHCP</b> asigna IP, máscara, puerta de enlace y DNS automáticamente (Discover, Offer, Request, Ack: DORA).</p>
<p><b>IPv6</b> tiene 128 bits en hexadecimal (2001:db8::1). Se pueden omitir los ceros iniciales y una sola secuencia de grupos de ceros con «::». Las LAN usan /64; los hosts pueden autoconfigurarse (SLAAC). Sin broadcast: multicast y anycast. Sin NAT, porque hay direcciones de sobra (2<sup>128</sup> ≈ 3,4×10<sup>38</sup>).</p>`,
    formulas: [["Hosts por subred", "2<sup>(32 − prefijo)</sup> − 2"], ["Subredes creadas", "2<sup>bits prestados</sup>"], ["Dirección de red", "IP AND máscara"], ["Broadcast", "red OR (NOT máscara)"], ["Salto entre subredes", "256 − octeto interesante de la máscara"]],
    ejemplo: `<p><b>Host 172.16.45.200/20.</b> Máscara 255.255.240.0; el octeto interesante es el 3.º (240 → salto 16). 45 está entre 32 y 48: red <b>172.16.32.0</b>, broadcast <b>172.16.47.255</b>, hosts útiles 172.16.32.1 – 172.16.47.254 (4094).</p>`,
    error: "Olvidar restar 2 al calcular hosts, o asignar la dirección de red o de broadcast a un equipo.",
    quiz: [
      { q: "¿Cuántos hosts útiles tiene una /26?", o: ["64", "62", "30", "126"], a: 1, d: 1, e: "2⁶ − 2 = 62." },
      { q: "La máscara de /27 es…", o: ["255.255.255.224", "255.255.255.240", "255.255.255.192", "255.255.255.248"], a: 0, d: 1, e: "27 bits a 1: último octeto 11100000 = 224." },
      { q: "¿Cuál es una dirección privada?", o: ["172.32.1.1", "10.200.3.4", "192.169.1.1", "8.8.8.8"], a: 1, d: 1, e: "10.0.0.0/8 es privada; 172.32 queda fuera de 172.16/12." },
      { q: "Red de 192.168.5.77/28:", o: ["192.168.5.64", "192.168.5.72", "192.168.5.0", "192.168.5.80"], a: 0, d: 2, e: "Salto 16: 64 ≤ 77 < 80." },
      { q: "Prefijo mínimo para una subred de 500 hosts:", o: ["/22", "/23", "/24", "/25"], a: 1, d: 2, e: "2⁹ − 2 = 510 ≥ 500 → 32 − 9 = /23." },
      { q: "Una dirección IPv6 tiene…", o: ["32 bits", "64 bits", "128 bits", "256 bits"], a: 2, d: 1, e: "128 bits en 8 grupos de 16 bits." },
      { q: "Broadcast de 10.1.1.130/25:", o: ["10.1.1.255", "10.1.1.127", "10.1.1.128", "10.1.255.255"], a: 0, d: 3, e: "Red 10.1.1.128/25 → broadcast .255." },
    ],
  },
  {
    id: "m22", fase: 5, icono: "🗺️", titulo: "Enrutamiento",
    resumen: "Tablas de rutas, rutas estáticas, vector distancia (RIP), estado de enlace (OSPF) y BGP.",
    lab: "dijkstra",
    teoria: `
<p>Un <b>router</b> decide por qué interfaz reenviar cada paquete consultando su <b>tabla de rutas</b>. Gana la ruta de <b>prefijo más largo</b> (la más específica) que coincida con el destino. Si nada coincide, se usa la <b>ruta por defecto</b> 0.0.0.0/0.</p>
<p>Las rutas pueden ser <b>directamente conectadas</b>, <b>estáticas</b> (configuradas a mano: simples, sin adaptación) o <b>dinámicas</b> (aprendidas por un protocolo). Si dos fuentes ofrecen el mismo prefijo, decide la <b>distancia administrativa</b> (Cisco: conectada 0, estática 1, eBGP 20, OSPF 110, RIP 120).</p>
<ul><li><b>Vector distancia</b> (RIP): cada router comparte su tabla con los vecinos («a la red X estoy a 3 saltos»). Algoritmo de Bellman-Ford. Simple pero lento; máximo 15 saltos; riesgo de «cuenta a infinito», mitigado con horizonte dividido y envenenamiento de ruta.</li>
<li><b>Estado de enlace</b> (OSPF, IS-IS): cada router difunde el estado de sus enlaces (LSA), todos construyen el mismo mapa y calculan el camino más corto con <b>Dijkstra</b>. Coste OSPF = ancho de banda de referencia / ancho de banda del enlace (100 Mbit/s por defecto). Converge rápido; usa áreas (área 0 = troncal).</li>
<li><b>BGP</b> (vector de rutas): el protocolo de Internet entre <b>sistemas autónomos</b> (AS). Decide por políticas (AS-path, local-pref, MED) más que por coste.</li></ul>
<p>Protocolos dentro de un AS: <b>IGP</b> (OSPF, IS-IS, EIGRP, RIP). Entre AS: <b>EGP</b> (BGP).</p>
<p>Los operadores usan <b>MPLS</b>: los paquetes se etiquetan al entrar y se conmutan por etiqueta, lo que permite VPN de capa 2/3 e ingeniería de tráfico. SD-WAN y Segment Routing son su evolución.</p>`,
    formulas: [["Coste OSPF", "coste = 10<sup>8</sup> / BW (bit/s)"], ["Coincidencia", "gana el prefijo más largo"], ["Bellman-Ford", "D<sub>x</sub>(y) = min<sub>v</sub> { c(x,v) + D<sub>v</sub>(y) }"]],
    ejemplo: `<p><b>Tabla con 10.0.0.0/8 → R1, 10.1.0.0/16 → R2 y 0.0.0.0/0 → R3. ¿A dónde va 10.1.5.9?</b> Coinciden las tres, pero /16 es la más larga: va a <b>R2</b>. Y 10.2.0.1 va a R1; 11.0.0.1 a R3.</p>`,
    error: "Pensar que gana la ruta de menor coste aunque sea menos específica. Primero se elige el prefijo más largo; la métrica solo desempata rutas del mismo prefijo y protocolo.",
    quiz: [
      { q: "Ante varias rutas que coinciden, el router elige…", o: ["La de menor métrica", "La de prefijo más largo", "La más antigua", "La ruta por defecto"], a: 1, d: 2, e: "Longest prefix match." },
      { q: "OSPF calcula las rutas con el algoritmo de…", o: ["Bellman-Ford", "Dijkstra", "Viterbi", "Huffman"], a: 1, d: 1, e: "Shortest Path First (Dijkstra)." },
      { q: "El máximo número de saltos válido en RIP es…", o: ["15", "16", "255", "Ilimitado"], a: 0, d: 2, e: "16 significa inalcanzable." },
      { q: "¿Qué protocolo intercambia rutas entre sistemas autónomos?", o: ["OSPF", "RIP", "BGP", "EIGRP"], a: 2, d: 1, e: "BGP es el EGP de Internet." },
      { q: "Coste OSPF por defecto de un enlace FastEthernet (100 Mbit/s):", o: ["1", "10", "100", "1000"], a: 0, d: 3, e: "10⁸/10⁸ = 1 (por eso conviene subir el ancho de referencia)." },
    ],
  },
  {
    id: "m23", fase: 5, icono: "🚚", titulo: "Capa de transporte: TCP y UDP",
    resumen: "Puertos, conexión en tres pasos, control de flujo, ventana, congestión, retardos y QUIC.",
    lab: "tcp",
    teoria: `
<p>La capa de transporte conecta <b>procesos</b>, identificados por <b>puertos</b> de 16 bits: bien conocidos 0–1023 (HTTP 80, HTTPS 443, DNS 53, SSH 22, SMTP 25), registrados y dinámicos (efímeros).</p>
<p><b>UDP</b> es mínimo: 8 bytes de cabecera, sin conexión, sin garantías. Ideal para voz, video en vivo, juegos y DNS: mejor un paquete perdido que uno tardío.</p>
<p><b>TCP</b> ofrece un flujo de bytes fiable y ordenado:</p>
<ul><li><b>Conexión en tres pasos</b>: SYN → SYN-ACK → ACK. Cierre con FIN/ACK.</li>
<li><b>Números de secuencia y ACK</b> acumulativos; retransmisión por temporizador (RTO) o por 3 ACK duplicados (fast retransmit).</li>
<li><b>Control de flujo</b>: el receptor anuncia su ventana (rwnd) para no ser desbordado.</li>
<li><b>Control de congestión</b>: arranque lento (la ventana se duplica cada RTT), evitación de congestión (+1 MSS por RTT), y reducción a la mitad ante pérdidas (AIMD). Variantes: Reno, CUBIC (Linux), BBR (Google, basado en ancho de banda y RTT).</li></ul>
<p>Con una ventana W y un tiempo de ida y vuelta RTT, el rendimiento máximo es <b>W/RTT</b>. Para llenar un enlace hace falta una ventana ≥ <b>producto ancho de banda × retardo</b> (BDP). Por eso existe la opción de escalado de ventana (la ventana básica es de 64 KB).</p>
<p>Retardo total de un paquete: <b>transmisión</b> (L/R), <b>propagación</b> (d/v, unos 5 µs/km en fibra), <b>procesamiento</b> y <b>cola</b>.</p>
<p><b>QUIC</b> (base de HTTP/3) corre sobre UDP, integra TLS 1.3, establece la conexión en 1 RTT (o 0) y evita el bloqueo de cabeza de línea entre flujos.</p>`,
    formulas: [["Rendimiento máximo", "Throughput ≤ W / RTT"], ["Producto BW×retardo", "BDP = R · RTT"], ["Retardo de transmisión", "d<sub>trans</sub> = L / R"], ["Retardo de propagación", "d<sub>prop</sub> = d / v"], ["Fórmula de Mathis", "Throughput ≈ (MSS/RTT)·(1,22/√p)"]],
    ejemplo: `<p><b>Enlace de 100 Mbit/s con RTT = 80 ms.</b> BDP = 10<sup>8</sup> × 0,08 = 8 Mbit = 1 MB. Con la ventana clásica de 64 KB, el máximo es 65 535 × 8 / 0,08 ≈ 6,5 Mbit/s: se desperdicia el 93 % del enlace sin escalado de ventana.</p>`,
    error: "Pensar que más ancho de banda siempre acelera las descargas. Con RTT alto y ventana pequeña, el límite es W/RTT, no la velocidad del enlace.",
    quiz: [
      { q: "La cabecera UDP mide…", o: ["8 bytes", "20 bytes", "40 bytes", "4 bytes"], a: 0, d: 1, e: "Puertos, longitud y checksum: 8 bytes." },
      { q: "El orden de la conexión TCP es…", o: ["SYN, ACK, SYN-ACK", "SYN, SYN-ACK, ACK", "ACK, SYN, FIN", "HELLO, ACK"], a: 1, d: 1, e: "Three-way handshake." },
      { q: "HTTPS usa por defecto el puerto…", o: ["80", "8080", "443", "22"], a: 2, d: 1, e: "443." },
      { q: "Ventana 64 KB y RTT 100 ms. Rendimiento máximo:", o: ["≈ 5,2 Mbit/s", "≈ 640 kbit/s", "≈ 52 Mbit/s", "≈ 64 Mbit/s"], a: 0, d: 3, e: "65 535·8/0,1 ≈ 5,24 Mbit/s." },
      { q: "En arranque lento, la ventana de congestión…", o: ["Crece +1 MSS por RTT", "Se duplica cada RTT", "Es fija", "Se reduce a la mitad"], a: 1, d: 2, e: "Crecimiento exponencial hasta el umbral." },
      { q: "HTTP/3 funciona sobre…", o: ["TCP", "UDP (QUIC)", "SCTP", "IP directo"], a: 1, d: 2, e: "QUIC sobre UDP." },
    ],
  },
  {
    id: "m24", fase: 5, icono: "🌐", titulo: "Servicios: DNS, web, correo, VoIP y QoS",
    resumen: "DNS, HTTP, correo, voz sobre IP (SIP/RTP), códecs, calidad de servicio y CDN.",
    lab: "tcp",
    teoria: `
<p><b>DNS</b> traduce nombres a direcciones. Es una base de datos jerárquica: raíz → TLD (.hn, .com) → dominio autoritativo. El resolutor del cliente pregunta de forma recursiva y guarda en caché según el <b>TTL</b>. Registros: A (IPv4), AAAA (IPv6), CNAME (alias), MX (correo), NS, TXT, PTR (inverso).</p>
<p><b>HTTP</b> es petición-respuesta (GET, POST, PUT, DELETE; códigos 200 OK, 301 movido, 404 no encontrado, 500 error del servidor). HTTP/1.1 reutiliza conexiones, HTTP/2 multiplexa flujos sobre una conexión TCP y HTTP/3 lo hace sobre QUIC. HTTPS = HTTP + TLS.</p>
<p><b>Correo</b>: SMTP (25/587) envía entre servidores; IMAP (143/993) y POP3 (110/995) para leer. SPF, DKIM y DMARC autentican al remitente.</p>
<p><b>VoIP</b>: la señalización usa <b>SIP</b> (INVITE, 180 Ringing, 200 OK, ACK, BYE) y la voz viaja en <b>RTP</b> sobre UDP (con RTCP para estadísticas). Códecs: G.711 (64 kbit/s), G.729 (8 kbit/s), Opus (6–510 kbit/s). En redes móviles: VoLTE / VoNR con IMS.</p>
<p>La voz es exigente: retardo en un sentido &lt; 150 ms (ITU-T G.114), jitter &lt; 30 ms, pérdidas &lt; 1 %. La calidad se mide con el <b>MOS</b> (1 a 5) o el factor R (modelo E).</p>
<p><b>QoS</b> da prioridad al tráfico sensible: se <b>clasifica y marca</b> (DSCP en IP: EF = 46 para voz; AF para datos críticos; CoS en 802.1Q), se encola con prioridad (LLQ, WFQ), se descarta de forma inteligente (WRED) y se limita (policing, shaping con token bucket). Modelos: IntServ (reserva con RSVP) y DiffServ (por clases, el que se usa).</p>
<p>Las <b>CDN</b> replican el contenido cerca del usuario para bajar el retardo; el streaming usa HLS/DASH con tasa adaptativa.</p>`,
    formulas: [["Ancho de banda VoIP por llamada", "BW = (carga + cabeceras)·8·paquetes/s"], ["Cabeceras VoIP", "RTP 12 + UDP 8 + IP 20 = 40 bytes (+ capa 2)"], ["Jitter buffer", "retardo extra ≈ 1–2 × jitter"]],
    ejemplo: `<p><b>G.711 con paquetes de 20 ms sobre Ethernet.</b> Carga: 64 000 × 0,02 / 8 = 160 bytes. Con 40 de IP/UDP/RTP y 18 de Ethernet: 218 bytes × 50 paquetes/s × 8 = <b>87,2 kbit/s</b> por sentido.</p>`,
    error: "Pensar que la QoS crea ancho de banda. Solo decide quién espera cuando hay congestión; si el enlace está saturado de forma permanente, hay que ampliarlo.",
    quiz: [
      { q: "El registro DNS que indica el servidor de correo es…", o: ["A", "MX", "CNAME", "PTR"], a: 1, d: 1, e: "Mail eXchanger." },
      { q: "La voz en VoIP se transporta con…", o: ["TCP", "RTP sobre UDP", "SIP sobre TCP", "HTTP"], a: 1, d: 1, e: "SIP señaliza, RTP transporta." },
      { q: "Retardo máximo recomendado en un sentido para voz (G.114):", o: ["15 ms", "150 ms", "400 ms", "1 s"], a: 1, d: 2, e: "Hasta 150 ms es aceptable para la mayoría." },
      { q: "El valor DSCP típico para voz es…", o: ["0 (BE)", "EF (46)", "AF11", "CS1"], a: 1, d: 3, e: "Expedited Forwarding = 46." },
      { q: "Un código HTTP 404 significa…", o: ["Error del servidor", "Recurso no encontrado", "Redirección", "Correcto"], a: 1, d: 1, e: "Not Found." },
    ],
  },
];
