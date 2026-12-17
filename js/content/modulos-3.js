// Temario, fase 6: sistemas y servicios de telecomunicaciones.
export const MODULOS_3 = [
  {
    id: "m25", fase: 6, icono: "☎️", titulo: "Telefonía, conmutación y tráfico",
    resumen: "Red telefónica, conmutación de circuitos y paquetes, señalización SS7, PDH/SDH y teoría de Erlang.",
    lab: "erlang",
    teoria: `
<p>La <b>red telefónica pública (RTPC/PSTN)</b> fue la primera gran red: bucle de abonado de cobre hasta la central local, troncales entre centrales y una jerarquía de conmutación. Usa <b>conmutación de circuitos</b>: al llamar se reserva un canal de 64 kbit/s de extremo a extremo durante toda la llamada. Internet usa <b>conmutación de paquetes</b>: los recursos se comparten y solo se ocupan cuando hay datos.</p>
<p>La <b>señalización</b> establece y libera llamadas. Entre centrales se usa <b>SS7</b> (por canal común, fuera de banda), que también da portabilidad numérica, SMS y roaming en redes móviles. Su sucesor en redes IP es SIP/Diameter.</p>
<p>Jerarquías de transmisión: <b>PDH</b> (E1 2,048 → E2 8,448 → E3 34,368 → E4 139,264 Mbit/s; en América T1 1,544 y T3 44,736) y <b>SDH/SONET</b>, síncrona y en anillos con protección en &lt; 50 ms: STM-1 = 155,52 Mbit/s, STM-4 = 622, STM-16 = 2,5 G, STM-64 = 10 G. Hoy el transporte se hace con OTN y Ethernet/IP-MPLS.</p>
<p><b>Ingeniería de tráfico</b>: la intensidad de tráfico se mide en <b>Erlang</b>: A = λ·h (llamadas por hora × duración media en horas). 1 Erlang = un circuito ocupado todo el tiempo. Se dimensiona para la <b>hora cargada</b>.</p>
<p>La fórmula <b>Erlang B</b> da la probabilidad de bloqueo (llamadas perdidas) con N circuitos y tráfico A. El <b>grado de servicio</b> (GoS) típico es 1 % o 2 %. Erlang C se usa cuando las llamadas esperan en cola (centros de llamadas).</p>
<p>Los grandes grupos son más eficientes: con GoS 1 %, 10 circuitos llevan 4,46 E (45 % de ocupación) y 100 circuitos llevan 84 E (84 %).</p>`,
    formulas: [["Intensidad de tráfico", "A = λ · h (Erlang)"], ["Erlang B", "B(A,N) = (A<sup>N</sup>/N!) / Σ<sub>k=0..N</sub> (A<sup>k</sup>/k!)"], ["Recursión", "B(A,k) = A·B(A,k−1) / (k + A·B(A,k−1))"], ["Tráfico cursado", "A<sub>c</sub> = A·(1 − B)"]],
    ejemplo: `<p><b>Una empresa hace 120 llamadas en la hora cargada de 3 minutos de media.</b> A = 120 × 3/60 = 6 E. Con GoS 1 % hacen falta <b>13 líneas</b> (B(6,13) ≈ 0,0057; con 12 líneas, 1,2 %).</p>`,
    error: "Dimensionar con el tráfico medio del día en lugar de la hora cargada. El bloqueo se sufre justo en las horas punta.",
    quiz: [
      { q: "200 llamadas/hora de 3 minutos generan…", o: ["6 E", "10 E", "600 E", "3 E"], a: 1, d: 1, e: "200 × 3/60 = 10 Erlang." },
      { q: "La telefonía clásica usa conmutación de…", o: ["Paquetes", "Circuitos", "Mensajes", "Etiquetas"], a: 1, d: 1, e: "Se reserva un circuito durante la llamada." },
      { q: "La tasa de un STM-1 es…", o: ["2,048 Mbit/s", "155,52 Mbit/s", "622 Mbit/s", "45 Mbit/s"], a: 1, d: 2, e: "STM-1 = 155,52 Mbit/s." },
      { q: "Si aumenta el número de circuitos con el mismo tráfico, el bloqueo Erlang B…", o: ["Aumenta", "Disminuye", "No cambia", "Llega a 1"], a: 1, d: 2, e: "Más recursos, menos llamadas perdidas." },
      { q: "¿Qué sistema de señalización usa la red telefónica entre centrales?", o: ["DTMF", "SS7", "Q.931 en el bucle", "SIP solamente"], a: 1, d: 3, e: "Sistema de señalización n.º 7 por canal común." },
    ],
  },
  {
    id: "m26", fase: 6, icono: "📱", titulo: "Comunicaciones móviles: de 1G a 6G",
    resumen: "Concepto celular, reuso, traspaso, arquitectura y evolución: GSM, UMTS, LTE, 5G NR y lo que viene.",
    lab: "celular",
    teoria: `
<p>El <b>concepto celular</b> divide el territorio en celdas, cada una con su estación base y parte de las frecuencias. Las mismas frecuencias se <b>reusan</b> en celdas lejanas. Con celdas hexagonales, el tamaño de clúster N = i² + ij + j² (1, 3, 4, 7, 12…) y la distancia de reuso D = R·√(3N). Más N = menos interferencia pero menos canales por celda.</p>
<p>La relación señal-interferencia con 6 interferentes y exponente de pérdidas n es S/I ≈ (√(3N))<sup>n</sup>/6. Si el tráfico crece, se hace <b>división de celdas</b> o <b>sectorización</b> (3 sectores de 120°). El <b>traspaso (handover)</b> mantiene la llamada al cambiar de celda.</p>
<table class="t"><tr><th>Gen.</th><th>Tecnología</th><th>Acceso / modulación</th><th>Hito</th></tr>
<tr><td>1G</td><td>AMPS, TACS</td><td>FDMA, FM analógica</td><td>Voz móvil</td></tr>
<tr><td>2G</td><td>GSM, CDMA IS-95</td><td>TDMA (8 ranuras, 200 kHz), GMSK</td><td>Voz digital, SMS, SIM</td></tr>
<tr><td>2.5G</td><td>GPRS, EDGE</td><td>8-PSK</td><td>Datos por paquetes</td></tr>
<tr><td>3G</td><td>UMTS/HSPA, CDMA2000</td><td>WCDMA 5 MHz</td><td>Internet móvil</td></tr>
<tr><td>4G</td><td>LTE / LTE-A</td><td>OFDMA (DL), SC-FDMA (UL), MIMO</td><td>Todo IP, VoLTE, agregación</td></tr>
<tr><td>5G</td><td>NR</td><td>OFDM flexible (15–120 kHz), Massive MIMO</td><td>eMBB, URLLC, mMTC</td></tr>
<tr><td>6G</td><td>(en estudio, ~2030)</td><td>Sub-THz, IA nativa</td><td>Sensado y comunicación integrados</td></tr></table>
<p><b>Arquitectura LTE</b>: el móvil (UE) se conecta a la eNodeB; el núcleo <b>EPC</b> tiene MME (control), S-GW y P-GW (datos) y HSS (abonados). En 5G: gNB y núcleo <b>5GC</b> basado en servicios (AMF, SMF, UPF, UDM), que permite <b>network slicing</b>.</p>
<p>5G trabaja en <b>FR1</b> (&lt; 7,125 GHz, p. ej. 3,5 GHz) y <b>FR2</b> (mmWave, 24–71 GHz). La numerología μ define Δf = 15·2<sup>μ</sup> kHz. Sus tres escenarios: banda ancha mejorada (eMBB), baja latencia y alta fiabilidad (URLLC, ~1 ms) e IoT masivo (mMTC).</p>`,
    formulas: [["Tamaño de clúster", "N = i² + i·j + j²"], ["Distancia de reuso", "D = R·√(3N)"], ["Relación S/I", "S/I ≈ (√(3N))<sup>n</sup> / 6"], ["Canales por celda", "canales totales / N"], ["Numerología 5G", "Δf = 15 · 2<sup>μ</sup> kHz"]],
    ejemplo: `<p><b>Operador con 420 canales, clúster N = 7, exponente n = 4.</b> Canales por celda: 60. S/I = (√21)⁴/6 = 441/6 = 73,5 → <b>18,7 dB</b> (GSM necesitaba ~9–12 dB, así que podría usar N = 4 o 3 con sectorización).</p>`,
    error: "Pensar que 5G es solo «más velocidad». Su diseño incluye baja latencia, conexión masiva de sensores y slicing para servicios con requisitos distintos.",
    quiz: [
      { q: "¿Qué generación introdujo los SMS y la tarjeta SIM?", o: ["1G", "2G", "3G", "4G"], a: 1, d: 1, e: "GSM (2G)." },
      { q: "LTE usa en el enlace descendente…", o: ["WCDMA", "OFDMA", "TDMA", "FDMA analógico"], a: 1, d: 1, e: "OFDMA en DL y SC-FDMA en UL." },
      { q: "¿Qué valor NO es un tamaño de clúster hexagonal válido?", o: ["3", "4", "5", "7"], a: 2, d: 2, e: "N = i² + ij + j²: 1, 3, 4, 7, 9, 12… El 5 no sale." },
      { q: "Distancia de reuso con N = 3 y R = 2 km:", o: ["6 km", "4,24 km", "3 km", "12 km"], a: 0, d: 3, e: "D = 2·√9 = 6 km." },
      { q: "En 5G NR, la numerología μ = 1 tiene una separación de…", o: ["15 kHz", "30 kHz", "60 kHz", "120 kHz"], a: 1, d: 3, e: "15·2¹ = 30 kHz." },
      { q: "¿Qué función del núcleo 5G gestiona el plano de usuario (datos)?", o: ["AMF", "UPF", "UDM", "SMF"], a: 1, d: 4, e: "User Plane Function." },
    ],
  },
  {
    id: "m27", fase: 6, icono: "🛰️", titulo: "Comunicaciones por satélite",
    resumen: "Órbitas GEO, MEO y LEO, retardo, bandas, presupuesto de enlace, G/T y constelaciones.",
    lab: "satelite",
    teoria: `
<p>Un satélite de comunicaciones es un repetidor en el cielo: recibe el <b>enlace ascendente</b> (uplink), cambia de frecuencia y lo reenvía en el <b>descendente</b> (downlink) con un <b>transpondedor</b> (típicamente 36 MHz en banda C o Ku).</p>
<table class="t"><tr><th>Órbita</th><th>Altura</th><th>Retardo ida (aprox.)</th><th>Ejemplos</th></tr>
<tr><td>LEO</td><td>500–2000 km</td><td>2–7 ms</td><td>Starlink, OneWeb, Iridium</td></tr>
<tr><td>MEO</td><td>8000–20 200 km</td><td>30–70 ms</td><td>GPS, Galileo, O3b/mPOWER</td></tr>
<tr><td>GEO</td><td>35 786 km</td><td>~120 ms</td><td>TV satelital, VSAT, meteorología</td></tr></table>
<p>La órbita <b>geoestacionaria</b> tiene un periodo de un día sidéreo y está sobre el ecuador: el satélite parece fijo y la antena no se mueve. El precio es el retardo: un salto completo (estación → satélite → estación) son ~240 ms y una conversación de ida y vuelta ~480 ms. LEO tiene poca latencia, pero los satélites se mueven y hace falta una constelación de cientos o miles, con antenas de seguimiento o phased arrays.</p>
<p>Bandas: <b>L</b> (1–2 GHz, móvil y GNSS), <b>S</b>, <b>C</b> (4/6 GHz, robusta a la lluvia), <b>Ku</b> (11–12/14 GHz, TV directa y VSAT), <b>Ka</b> (20/30 GHz, banda ancha, más sensible a la lluvia) y Q/V.</p>
<p>La calidad de una estación receptora se mide con su figura de mérito <b>G/T</b> (dB/K): ganancia de la antena entre temperatura de ruido del sistema. La ecuación de enlace en términos de densidad: C/N<sub>0</sub> = PIRE − L + G/T − 10·log k (con 10·log k = −228,6 dBW/K/Hz).</p>
<p>El periodo orbital sigue la tercera ley de Kepler: T = 2π√(a³/µ), con µ = 398 600 km³/s² y a = radio terrestre (6371 km) + altura.</p>`,
    formulas: [["Retardo de propagación", "τ = d / c"], ["Periodo orbital", "T = 2π·√(a³ / µ), &nbsp; µ = 3,986×10<sup>5</sup> km³/s²"], ["C/N₀", "C/N<sub>0</sub> = PIRE − L<sub>p</sub> + G/T + 228,6 (dB·Hz)"], ["Figura de mérito", "G/T = G<sub>dB</sub> − 10·log T<sub>sys</sub>"]],
    ejemplo: `<p><b>GEO: PIRE 50 dBW, pérdida 206 dB (Ku), estación con G/T = 15 dB/K.</b> C/N<sub>0</sub> = 50 − 206 + 15 + 228,6 = 87,6 dB·Hz. En un transpondedor de 36 MHz (75,6 dB·Hz): C/N = 12 dB.</p>`,
    error: "Pensar que los satélites GEO pueden servir los polos. Por encima de ~81° de latitud el satélite queda bajo el horizonte; por eso existen órbitas Molniya y constelaciones polares.",
    quiz: [
      { q: "Altura de la órbita geoestacionaria:", o: ["≈ 550 km", "≈ 20 200 km", "≈ 35 786 km", "≈ 384 000 km"], a: 2, d: 1, e: "35 786 km sobre el ecuador." },
      { q: "Retardo aproximado tierra-satélite-tierra en GEO:", o: ["5 ms", "50 ms", "240 ms", "1 s"], a: 2, d: 2, e: "2 × 35 786 km / c ≈ 240 ms." },
      { q: "Starlink usa principalmente órbitas…", o: ["GEO", "MEO", "LEO", "Molniya"], a: 2, d: 1, e: "LEO a ~550 km." },
      { q: "¿Qué banda es la más afectada por la lluvia?", o: ["L", "C", "Ku", "Ka"], a: 3, d: 2, e: "A mayor frecuencia, más atenuación por lluvia." },
      { q: "El GPS está en órbita…", o: ["LEO", "MEO", "GEO", "Elíptica alta"], a: 1, d: 2, e: "MEO a ~20 200 km, periodo de 12 h." },
      { q: "Una estación con G = 40 dBi y Tsys = 100 K tiene un G/T de…", o: ["20 dB/K", "40 dB/K", "−60 dB/K", "30 dB/K"], a: 0, d: 3, e: "40 − 10·log 100 = 20 dB/K." },
    ],
  },
  {
    id: "m28", fase: 6, icono: "🏠", titulo: "Redes de acceso y banda ancha",
    resumen: "xDSL, cable (DOCSIS), FTTH y GPON, acceso inalámbrico fijo y la última milla.",
    lab: "fibra",
    teoria: `
<p>La <b>red de acceso</b> (última milla) conecta al usuario con la red del operador; suele ser la parte más cara y el cuello de botella.</p>
<ul><li><b>xDSL</b> reutiliza el par telefónico de cobre separando voz (0–4 kHz) y datos (por encima) con un <b>splitter</b>. Usa DMT (OFDM): ADSL2+ (hasta 24 Mbit/s, 2,2 MHz), VDSL2 (hasta 100+ Mbit/s, 17–35 MHz) y G.fast (≈ 1 Gbit/s en &lt; 100 m). La velocidad cae rápido con la distancia a la central o al gabinete (DSLAM).</li>
<li><b>Cable (HFC)</b>: fibra hasta un nodo y coaxial hasta la casa. Norma <b>DOCSIS</b> 3.0 (canales unidos de 6 MHz con 256-QAM), 3.1 (OFDM, 4096-QAM, hasta 10 Gbit/s de bajada) y 4.0. El medio se comparte entre los usuarios del nodo.</li>
<li><b>FTTx</b>: fibra hasta el gabinete (FTTC), el edificio (FTTB) o el hogar (<b>FTTH</b>). La arquitectura más común es la <b>PON</b> (red óptica pasiva): un OLT en la central, splitters pasivos (1:32 o 1:64) y una ONT en cada casa.</li></ul>
<p><b>GPON</b> (ITU-T G.984): 2,488 Gbit/s de bajada (1490 nm) y 1,244 de subida (1310 nm), compartidos; hasta 20 km. La bajada es difusión cifrada (AES) y la subida TDMA. <b>XGS-PON</b> da 10/10 Gbit/s (1577/1270 nm) y convive en la misma fibra; 25G y 50G-PON son los siguientes pasos. Video RF por 1550 nm.</p>
<p>El presupuesto óptico se clasifica en clases: B+ (28 dB) y C+ (32 dB). Un splitter 1:64 ya consume ~21 dB.</p>
<p>Acceso inalámbrico: <b>FWA</b> (acceso fijo con LTE/5G), WISP con radioenlaces punto-multipunto, Wi-Fi comunitario y satélite LEO para zonas rurales.</p>`,
    formulas: [["Ancho por usuario PON", "R<sub>usuario</sub> ≈ R<sub>PON</sub> / N (en el peor caso)"], ["Presupuesto PON", "P<sub>TX</sub> − L<sub>fibra</sub> − L<sub>split</sub> − L<sub>con</sub> ≥ S<sub>RX</sub> + margen"], ["Pérdida de splitter real", "1:N ≈ 3,5·log<sub>2</sub>N dB"]],
    ejemplo: `<p><b>GPON con 15 km de fibra (0,35 dB/km a 1310 nm), splitter 1:32 (17,5 dB) y 1,5 dB de conectores y empalmes.</b> Pérdida: 5,25 + 17,5 + 1,5 = 24,25 dB. Cabe en clase B+ (28 dB) con 3,75 dB de margen.</p>`,
    error: "Pensar que GPON da 2,5 Gbit/s a cada casa. Esa tasa se comparte entre los usuarios del splitter; el operador vende planes contando con que no todos la usan a la vez.",
    quiz: [
      { q: "En una PON, el equipo en la casa del cliente es la…", o: ["OLT", "ONT", "DSLAM", "CMTS"], a: 1, d: 1, e: "Optical Network Terminal (u ONU)." },
      { q: "La tasa de bajada de GPON es…", o: ["1,244 Gbit/s", "2,488 Gbit/s", "10 Gbit/s", "100 Mbit/s"], a: 1, d: 2, e: "2,488 Gbit/s compartidos." },
      { q: "DOCSIS es la norma de…", o: ["DSL", "Cable coaxial (HFC)", "Fibra PON", "Wi-Fi"], a: 1, d: 1, e: "Data Over Cable Service Interface Specification." },
      { q: "¿Por qué la velocidad de ADSL baja con la distancia?", o: ["Por la ley de Ohm", "El cobre atenúa más las frecuencias altas a mayor longitud", "Por la interferencia de la voz", "Por el cifrado"], a: 1, d: 2, e: "Las subportadoras altas quedan por debajo del ruido." },
      { q: "La subida en GPON utiliza…", o: ["Difusión", "TDMA", "CDMA", "FDMA"], a: 1, d: 3, e: "Cada ONT transmite en ranuras asignadas por la OLT." },
    ],
  },
  {
    id: "m29", fase: 6, icono: "📺", titulo: "Radiodifusión y TV digital",
    resumen: "Radio AM/FM, radio digital, TV analógica y digital (ATSC, DVB, ISDB-T), compresión y TV por satélite e IP.",
    lab: "ofdm",
    teoria: `
<p>La <b>radiodifusión</b> envía el mismo contenido a muchos receptores (punto-multipunto). Radio AM (MF, onda de superficie: gran cobertura), FM (VHF, mejor calidad, estéreo con piloto de 19 kHz y RDS en 57 kHz) y radio digital (DAB+, HD Radio, DRM).</p>
<p>La <b>TV analógica</b> (NTSC en América, PAL y SECAM) usaba canales de 6, 7 u 8 MHz con video en VSB y audio en FM. El <b>apagón analógico</b> la reemplazó por TV digital, que en el mismo canal lleva varios programas en HD con mejor calidad y menos potencia.</p>
<p>Normas de TV digital terrestre:</p>
<ul><li><b>ATSC</b> (EE. UU., Canadá, México, Corea): 8-VSB, 19,39 Mbit/s en 6 MHz. ATSC 3.0 pasa a OFDM.</li>
<li><b>DVB-T/T2</b> (Europa, África, Colombia y Panamá): COFDM, hasta ~40 Mbit/s (T2).</li>
<li><b>ISDB-T / ISDB-Tb</b> (Japón y la mayoría de Sudamérica y parte de Centroamérica): OFDM en 13 segmentos; el segmento central puede llevar el servicio móvil <b>One-Seg</b>. Usa entrelazado en tiempo, robusto a los ecos.</li>
<li><b>DTMB</b> (China).</li></ul>
<p>La clave es la <b>compresión</b>: un video HD sin comprimir son ~1,5 Gbit/s; con <b>MPEG-2</b> ~15 Mbit/s, con <b>H.264/AVC</b> ~6–8 y con <b>H.265/HEVC</b> ~3–4 Mbit/s. Aprovecha la redundancia espacial (DCT, como JPEG) y temporal (cuadros I, P y B con compensación de movimiento). El audio usa AAC o AC-3. Todo se multiplexa en un <b>Transport Stream</b> MPEG de paquetes de 188 bytes.</p>
<p>Otras plataformas: satélite (DVB-S2, con LDPC y 8PSK/APSK), cable (DVB-C, 256-QAM), <b>IPTV</b> gestionada por el operador y <b>OTT</b> (streaming por Internet con tasa adaptativa).</p>
<p>Las <b>redes de frecuencia única (SFN)</b> de OFDM permiten que varios transmisores emitan lo mismo en la misma frecuencia: los ecos que crean caen dentro del intervalo de guarda.</p>`,
    formulas: [["Video sin comprimir", "R = píxeles × cuadros/s × bits/píxel"], ["Factor de compresión", "CR = R<sub>original</sub> / R<sub>comprimida</sub>"], ["Distancia SFN máxima", "d ≈ c·T<sub>guarda</sub>"]],
    ejemplo: `<p><b>1080p a 30 cuadros/s con 4:2:0 de 8 bits (12 bits por píxel).</b> 1920 × 1080 × 30 × 12 ≈ 746 Mbit/s. Con HEVC a 4 Mbit/s, la compresión es ~190:1.</p>`,
    error: "Pensar que en la TV digital la imagen empeora poco a poco con la distancia, como en la analógica. Sufre el «efecto acantilado»: perfecta hasta un umbral y luego se pierde de golpe.",
    quiz: [
      { q: "¿Qué norma de TV digital usa 8-VSB?", o: ["DVB-T", "ISDB-T", "ATSC 1.0", "DTMB"], a: 2, d: 2, e: "ATSC 1.0 usa 8-VSB." },
      { q: "El piloto estéreo de la radio FM está en…", o: ["15 kHz", "19 kHz", "38 kHz", "57 kHz"], a: 1, d: 2, e: "19 kHz; la subportadora estéreo está en 38 kHz y RDS en 57 kHz." },
      { q: "H.265/HEVC frente a H.264 consigue aproximadamente…", o: ["La misma tasa", "La mitad de tasa para igual calidad", "El doble de tasa", "Solo audio mejor"], a: 1, d: 2, e: "~50 % de ahorro." },
      { q: "ISDB-T divide el canal en…", o: ["8 segmentos", "13 segmentos", "64 segmentos", "2 segmentos"], a: 1, d: 3, e: "13 segmentos OFDM; One-Seg usa el central." },
      { q: "Los paquetes del Transport Stream MPEG miden…", o: ["64 bytes", "188 bytes", "1500 bytes", "53 bytes"], a: 1, d: 4, e: "188 bytes (204 con Reed-Solomon en DVB)." },
    ],
  },
  {
    id: "m30", fase: 6, icono: "🤖", titulo: "IoT, SDN, NFV y redes del futuro",
    resumen: "Tecnologías IoT (LoRaWAN, NB-IoT, Zigbee, BLE), redes definidas por software, virtualización y nube.",
    lab: "enlace",
    teoria: `
<p>El <b>Internet de las cosas (IoT)</b> conecta sensores y actuadores. Suelen enviar pocos datos, funcionan años con pila y deben ser baratos. Opciones según alcance:</p>
<ul><li><b>Corto alcance</b>: Bluetooth Low Energy (2,4 GHz, GFSK), Zigbee y Thread (802.15.4, mallas), NFC, RFID, Wi-Fi HaLow (sub-GHz).</li>
<li><b>LPWAN</b> (baja potencia, área amplia): <b>LoRaWAN</b> (modulación chirp CSS en bandas libres 915 MHz en América; kilómetros con kbit/s; factor de dispersión SF7–SF12 intercambia alcance por tasa), <b>Sigfox</b> (banda ultraestrecha) y las celulares <b>LTE-M</b> y <b>NB-IoT</b> (180 kHz, cobertura profunda en sótanos, ahorro de energía PSM/eDRX).</li></ul>
<p>Protocolos de aplicación ligeros: <b>MQTT</b> (publicar/suscribir sobre TCP), <b>CoAP</b> (tipo REST sobre UDP), LwM2M.</p>
<p><b>SDN</b> (redes definidas por software) separa el <b>plano de control</b> (la inteligencia, centralizada en un controlador) del <b>plano de datos</b> (los switches que reenvían). El controlador programa los equipos mediante interfaces como OpenFlow, NETCONF/YANG o gNMI. Facilita la automatización y SD-WAN.</p>
<p><b>NFV</b> (virtualización de funciones de red) ejecuta firewalls, routers, núcleos móviles o balanceadores como software en servidores comunes, en máquinas virtuales o contenedores (<b>CNF</b>, Kubernetes), orquestados con MANO. El núcleo 5G y el <b>Open RAN</b> (interfaces abiertas entre RU, DU y CU) se apoyan en esto.</p>
<p><b>Edge computing</b> (MEC) acerca el cómputo al usuario para bajar la latencia. La <b>automatización</b> e <b>IA para redes</b> (AIOps, redes autónomas, intent-based networking) es la tendencia. En el horizonte: 6G, comunicaciones con THz, superficies inteligentes reconfigurables (RIS), redes no terrestres integradas y comunicaciones cuánticas (QKD).</p>`,
    formulas: [["Duración de batería", "t ≈ capacidad (mAh) / corriente media (mA)"], ["Corriente media (ciclo de trabajo)", "I<sub>med</sub> = D·I<sub>activo</sub> + (1 − D)·I<sub>reposo</sub>"], ["Tasa LoRa", "R<sub>b</sub> = SF · (BW / 2<sup>SF</sup>) · CR"]],
    ejemplo: `<p><b>Sensor que transmite 1 s cada 10 min a 40 mA y duerme a 5 µA, con pila de 2400 mAh.</b> D = 1/600. I<sub>med</sub> = 40/600 + 0,005 ≈ 0,072 mA. Duración: 2400/0,072 ≈ 33 000 h ≈ <b>3,8 años</b>.</p>`,
    error: "Elegir Wi-Fi para un sensor a pila a 2 km. El alcance y el consumo de Wi-Fi no sirven: para eso existen LoRaWAN o NB-IoT.",
    quiz: [
      { q: "¿Qué tecnología usa modulación chirp (CSS)?", o: ["Zigbee", "LoRa", "NB-IoT", "BLE"], a: 1, d: 1, e: "LoRa = Chirp Spread Spectrum." },
      { q: "En SDN, la inteligencia de la red está en…", o: ["Cada switch por separado", "El controlador centralizado", "Los hosts", "El DNS"], a: 1, d: 1, e: "Plano de control separado y centralizado." },
      { q: "MQTT funciona con el modelo…", o: ["Petición-respuesta", "Publicar-suscribir", "Punto a punto sin servidor", "Difusión física"], a: 1, d: 2, e: "Clientes publican y se suscriben a temas en un broker." },
      { q: "NB-IoT ocupa un ancho de banda de…", o: ["20 MHz", "1,4 MHz", "180 kHz", "5 MHz"], a: 2, d: 3, e: "Un bloque de recursos LTE: 180 kHz." },
      { q: "NFV consiste en…", o: ["Cablear con fibra", "Ejecutar funciones de red como software en servidores comunes", "Usar frecuencias libres", "Cifrar el tráfico"], a: 1, d: 2, e: "Virtualización de funciones de red." },
    ],
  },
  {
    id: "m31", fase: 6, icono: "🔐", titulo: "Seguridad en telecomunicaciones",
    resumen: "Criptografía simétrica y asimétrica, hash, TLS, VPN, seguridad Wi-Fi y móvil, ataques y defensas.",
    lab: "dh",
    teoria: `
<p>Los objetivos de la seguridad son la tríada <b>CIA</b>: <b>confidencialidad</b>, <b>integridad</b> y <b>disponibilidad</b>; además, autenticación y no repudio.</p>
<ul><li><b>Cifrado simétrico</b>: la misma clave cifra y descifra. Rápido. <b>AES</b> (128/256 bits) en modos GCM o CTR, ChaCha20.</li>
<li><b>Cifrado asimétrico</b>: clave pública y privada. <b>RSA</b>, <b>curvas elípticas</b> (ECDH, ECDSA). Lento: se usa para intercambiar claves y firmar.</li>
<li><b>Intercambio Diffie-Hellman</b>: dos partes acuerdan un secreto por un canal público sin enviarlo nunca. Base de TLS, VPN y SSH.</li>
<li><b>Funciones hash</b> (SHA-256, SHA-3): huella de tamaño fijo; cualquier cambio altera el resultado. Con clave: <b>HMAC</b>. <b>Firma digital</b> = hash cifrado con la clave privada; los <b>certificados</b> X.509 vinculan una clave pública a una identidad, firmados por una autoridad (CA).</li></ul>
<p><b>TLS 1.3</b> protege la web: el cliente y el servidor negocian con ECDHE (secreto perfecto hacia adelante), autentican al servidor con su certificado y cifran con AES-GCM o ChaCha20-Poly1305.</p>
<p><b>VPN</b>: IPsec (AH/ESP, IKEv2), SSL/TLS VPN, WireGuard. <b>Wi-Fi</b>: WEP (roto) → WPA → WPA2 (AES-CCMP) → <b>WPA3</b> (SAE resistente a diccionario). En empresas: 802.1X con RADIUS.</p>
<p><b>Móvil</b>: GSM solo autenticaba al usuario (vulnerable a estaciones base falsas); 3G/4G añadieron autenticación mutua (AKA) y 5G cifra la identidad del abonado (SUCI).</p>
<p>Ataques comunes: suplantación (spoofing ARP/IP/DNS), <b>hombre en el medio</b>, <b>DoS/DDoS</b>, escaneo de puertos, phishing, inyección de señales y jamming en radio. Defensas: firewalls (con estado, de próxima generación), IDS/IPS, segmentación, <b>Zero Trust</b>, actualización y gestión de parches, monitoreo (SIEM). La computación cuántica amenaza RSA y ECC: ya se estandarizan algoritmos <b>poscuánticos</b> (ML-KEM, ML-DSA).</p>`,
    formulas: [["Diffie-Hellman", "A = g<sup>a</sup> mod p, &nbsp; B = g<sup>b</sup> mod p, &nbsp; K = B<sup>a</sup> = A<sup>b</sup> mod p"], ["RSA", "c = m<sup>e</sup> mod n, &nbsp; m = c<sup>d</sup> mod n"], ["Fuerza bruta", "intentos ≈ 2<sup>bits de clave</sup> (la mitad en promedio)"]],
    ejemplo: `<p><b>Diffie-Hellman con p = 23 y g = 5.</b> Ana elige a = 6 → A = 5⁶ mod 23 = 8. Beto elige b = 15 → B = 5¹⁵ mod 23 = 19. Ana calcula 19⁶ mod 23 = 2; Beto calcula 8¹⁵ mod 23 = 2. Comparten K = <b>2</b> sin haberlo enviado.</p>`,
    error: "Confundir codificar (Base64) o hacer hash con cifrar. Base64 se revierte sin clave; un hash no se «descifra».",
    quiz: [
      { q: "AES es un algoritmo de cifrado…", o: ["Asimétrico", "Simétrico", "Hash", "De firma"], a: 1, d: 1, e: "Misma clave para cifrar y descifrar." },
      { q: "¿Qué permite Diffie-Hellman?", o: ["Comprimir datos", "Acordar una clave secreta por un canal público", "Firmar documentos", "Detectar errores"], a: 1, d: 2, e: "Intercambio de claves." },
      { q: "La seguridad Wi-Fi más reciente es…", o: ["WEP", "WPA", "WPA2", "WPA3"], a: 3, d: 1, e: "WPA3 con SAE." },
      { q: "Un ataque DDoS ataca sobre todo la…", o: ["Confidencialidad", "Integridad", "Disponibilidad", "Autenticación"], a: 2, d: 1, e: "Busca dejar el servicio inaccesible." },
      { q: "En una firma digital, el emisor usa…", o: ["La clave pública del receptor", "Su propia clave privada", "Una clave simétrica compartida", "Ninguna clave"], a: 1, d: 3, e: "Firma con su privada; cualquiera verifica con su pública." },
      { q: "En 5G, el identificador permanente se protege enviándolo como…", o: ["IMSI en claro", "SUCI cifrado", "TMSI", "MSISDN"], a: 1, d: 4, e: "SUPI cifrado → SUCI." },
    ],
  },
  {
    id: "m32", fase: 6, icono: "⚖️", titulo: "Regulación, espectro y normalización",
    resumen: "UIT, organismos de normalización, gestión del espectro, licencias, el regulador en Honduras y la exposición a RF.",
    lab: "espectro",
    teoria: `
<p>Las telecomunicaciones necesitan reglas comunes para que los equipos funcionen juntos y para repartir el espectro sin interferencias.</p>
<ul><li><b>UIT (ITU)</b>, agencia de la ONU: <b>UIT-R</b> (radiocomunicaciones, Reglamento de Radiocomunicaciones, conferencias mundiales CMR/WRC que atribuyen bandas), <b>UIT-T</b> (normas como G.711, H.265, G.984) y <b>UIT-D</b> (desarrollo). Divide el mundo en 3 regiones; América es la Región 2.</li>
<li><b>Normalización técnica</b>: IEEE (802.3 Ethernet, 802.11 Wi-Fi), IETF (los RFC de Internet: IP, TCP, HTTP), <b>3GPP</b> (GSM, UMTS, LTE, 5G, por «releases»), ETSI, ISO/IEC, TIA/EIA (cableado estructurado 568).</li>
<li><b>Regional</b>: CITEL (OEA) en las Américas, CEPT en Europa.</li></ul>
<p>La <b>gestión del espectro</b> en cada país sigue un cuadro nacional de atribución de frecuencias. Modalidades: bandas <b>licenciadas</b> (uso exclusivo, por concurso o subasta: telefonía móvil, radiodifusión), <b>no licenciadas</b> o de uso libre con límites de potencia (ISM 2,4 GHz, 5 GHz, 915 MHz), y esquemas de <b>uso compartido</b> (CBRS, espacios blancos de TV).</p>
<p>En <b>Honduras</b> el regulador es <b>CONATEL</b> (Comisión Nacional de Telecomunicaciones), que otorga títulos habilitantes, asigna frecuencias, aprueba la homologación de equipos y administra la numeración. En otros países: FCC (EE. UU.), IFT (México), SUTEL (Costa Rica), SIGET (El Salvador), SIT (Guatemala).</p>
<p>Otros temas regulatorios: <b>servicio universal</b> y fondos para conectar zonas rurales, <b>interconexión</b> entre operadores, <b>portabilidad numérica</b>, <b>neutralidad de red</b>, protección de datos, compartición de infraestructura y homologación.</p>
<p><b>Exposición a RF</b>: los límites de la <b>ICNIRP</b> (adoptados por la UIT, K.52/K.91) protegen frente al calentamiento con amplio margen; se expresan como densidad de potencia (W/m²) o SAR (W/kg) para teléfonos. La densidad de potencia a distancia r de una antena es S = PIRE/(4πr²).</p>`,
    formulas: [["Densidad de potencia", "S = PIRE / (4π r²) (W/m²)"], ["Campo eléctrico", "E = √(30·PIRE) / r (V/m)"], ["Relación E–S", "S = E² / 377"]],
    ejemplo: `<p><b>Una antena con PIRE de 1000 W. ¿Densidad a 10 m?</b> S = 1000/(4π·100) ≈ 0,8 W/m², por debajo del límite poblacional ICNIRP en 900 MHz (~4,5 W/m²).</p>`,
    error: "Pensar que una banda «libre» no tiene reglas. Las bandas no licenciadas tienen límites de potencia, de PIRE y de etiqueta (escuchar antes de hablar, ciclos de trabajo) que hay que cumplir.",
    quiz: [
      { q: "¿Qué organismo estandariza 4G y 5G?", o: ["IEEE", "IETF", "3GPP", "ISO"], a: 2, d: 1, e: "3GPP, con releases (Rel-15 fue el primer 5G)." },
      { q: "El regulador de telecomunicaciones en Honduras es…", o: ["SUTEL", "CONATEL", "FCC", "IFT"], a: 1, d: 1, e: "Comisión Nacional de Telecomunicaciones." },
      { q: "Los RFC de Internet los publica…", o: ["La UIT", "El IETF", "El IEEE", "ETSI"], a: 1, d: 2, e: "Internet Engineering Task Force." },
      { q: "América está en la región UIT…", o: ["1", "2", "3", "4"], a: 1, d: 2, e: "Región 1: Europa y África; 2: América; 3: Asia-Pacífico." },
      { q: "Densidad de potencia a 2 m de una PIRE de 50 W:", o: ["≈ 1 W/m²", "≈ 12,5 W/m²", "≈ 4 W/m²", "≈ 0,1 W/m²"], a: 0, d: 3, e: "50/(4π·4) ≈ 0,99 W/m²." },
    ],
  },
];
