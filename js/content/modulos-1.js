// Temario, fases 1 a 3. Cada módulo: teoría (HTML), fórmulas, ejemplo resuelto,
// error típico, laboratorio asociado y preguntas (d: dificultad 1 básico … 4 experto).
export const MODULOS_1 = [
  /* ===================== FASE 1 · FUNDAMENTOS ===================== */
  {
    id: "m01", fase: 1, icono: "📡", titulo: "Sistemas de comunicación y espectro",
    resumen: "El modelo de Shannon, los elementos de un sistema y cómo se reparte el espectro radioeléctrico.",
    lab: "espectro",
    teoria: `
<p>Todo sistema de comunicación tiene los mismos bloques: una <b>fuente</b> genera el mensaje, el <b>transmisor</b> lo adapta al medio (codifica, modula, amplifica), el <b>canal</b> lo transporta (y lo atenúa, distorsiona y le suma ruido), el <b>receptor</b> intenta recuperarlo y el <b>destino</b> lo usa. Es el modelo que Claude Shannon publicó en 1948.</p>
<p>Las comunicaciones pueden ser <b>símplex</b> (un sentido: radio FM), <b>semidúplex</b> (ambos sentidos por turnos: walkie-talkie) o <b>dúplex completo</b> (a la vez: teléfono). El dúplex se logra separando en frecuencia (<b>FDD</b>) o en tiempo (<b>TDD</b>).</p>
<p>Las ondas electromagnéticas viajan a la velocidad de la luz y su <b>longitud de onda</b> es λ = c/f. Cuanto mayor es la frecuencia, menor es λ, más pequeñas son las antenas y más ancho de banda hay disponible, pero peor atraviesan obstáculos.</p>
<table class="t"><tr><th>Banda UIT</th><th>Frecuencia</th><th>Usos típicos</th></tr>
<tr><td>VLF / LF</td><td>3–300 kHz</td><td>Navegación, submarinos, radio de onda larga</td></tr>
<tr><td>MF</td><td>0,3–3 MHz</td><td>Radio AM (535–1705 kHz)</td></tr>
<tr><td>HF</td><td>3–30 MHz</td><td>Onda corta, radioaficionados (rebote ionosférico)</td></tr>
<tr><td>VHF</td><td>30–300 MHz</td><td>Radio FM (88–108 MHz), TV, aviación</td></tr>
<tr><td>UHF</td><td>0,3–3 GHz</td><td>TV digital, telefonía móvil, Wi-Fi 2,4 GHz, GPS</td></tr>
<tr><td>SHF</td><td>3–30 GHz</td><td>Wi-Fi 5/6 GHz, satélite, radioenlaces, 5G FR1/FR2 bajo</td></tr>
<tr><td>EHF</td><td>30–300 GHz</td><td>5G mmWave, radar de automóvil, enlaces E-band</td></tr></table>
<p>El <b>ancho de banda</b> (B) es el rango de frecuencias que ocupa una señal o que deja pasar un canal. Es el recurso escaso: el espectro lo administra la UIT a nivel mundial y cada país (en Honduras, CONATEL) lo asigna mediante licencias.</p>`,
    formulas: [["Longitud de onda", "λ = c / f &nbsp;&nbsp; (c ≈ 3×10<sup>8</sup> m/s)"], ["Periodo", "T = 1 / f"], ["Velocidad en un medio", "v = c / n = c / √ε<sub>r</sub>"]],
    ejemplo: `<p><b>¿Cuánto mide λ en Wi-Fi a 2,4 GHz?</b> λ = 3×10<sup>8</sup> / 2,4×10<sup>9</sup> = 0,125 m = 12,5 cm. Una antena de cuarto de onda mide unos 3,1 cm.</p>`,
    error: "Confundir ancho de banda (Hz, rango de frecuencias) con tasa de bits (bit/s). Están relacionados, pero no son lo mismo: con modulaciones eficientes caben más bits por cada hercio.",
    quiz: [
      { q: "¿Qué bloque del modelo de Shannon añade ruido a la señal?", o: ["El transmisor", "El canal", "El destino", "La fuente"], a: 1, d: 1, e: "El ruido y la distorsión se modelan en el canal." },
      { q: "La radio FM comercial está en la banda…", o: ["MF", "HF", "VHF", "UHF"], a: 2, d: 1, e: "88–108 MHz está en VHF (30–300 MHz)." },
      { q: "¿Cuál es la longitud de onda de una señal de 100 MHz?", o: ["30 cm", "3 m", "30 m", "0,3 m"], a: 1, d: 1, e: "λ = 3×10⁸ / 10⁸ = 3 m." },
      { q: "Una llamada telefónica donde ambos hablan a la vez es…", o: ["Símplex", "Semidúplex", "Dúplex completo", "Multicast"], a: 2, d: 1, e: "Dúplex completo: los dos sentidos al mismo tiempo." },
      { q: "TDD separa los sentidos de transmisión por…", o: ["Frecuencia", "Código", "Tiempo", "Polarización"], a: 2, d: 2, e: "Time Division Duplex: el mismo canal, turnos de tiempo." },
    ],
  },
  {
    id: "m02", fase: 1, icono: "〰️", titulo: "Señales y análisis de Fourier",
    resumen: "Dominio del tiempo y de la frecuencia, series y transformada de Fourier, sistemas LTI y filtros.",
    lab: "espectro",
    teoria: `
<p>Una señal se puede describir en el <b>tiempo</b> (cómo varía su amplitud) o en la <b>frecuencia</b> (qué sinusoides la forman). Fourier demostró que cualquier señal periódica es una suma de senos y cosenos en múltiplos de la frecuencia fundamental: los <b>armónicos</b>.</p>
<p>Una onda cuadrada, por ejemplo, contiene solo armónicos impares con amplitudes 4/(πn): la fundamental, 1/3 del tercer armónico, 1/5 del quinto… Por eso los bordes abruptos necesitan mucho ancho de banda.</p>
<p>La <b>transformada de Fourier</b> extiende la idea a señales no periódicas. Propiedades clave:</p>
<ul><li><b>Desplazamiento en frecuencia</b>: multiplicar por cos(2πf<sub>c</sub>t) traslada el espectro a ±f<sub>c</sub>. Es la base de toda modulación.</li>
<li><b>Dualidad tiempo-frecuencia</b>: un pulso corto ocupa mucho ancho de banda; un pulso de duración T ocupa del orden de 1/T Hz.</li>
<li><b>Convolución</b>: convolucionar en el tiempo equivale a multiplicar en frecuencia.</li></ul>
<p>Un <b>sistema LTI</b> (lineal e invariante en el tiempo) queda definido por su respuesta al impulso h(t), o por su función de transferencia H(f). Un <b>filtro</b> es un LTI que deja pasar unas frecuencias y atenúa otras: pasa-bajas, pasa-altas, pasa-banda y rechaza-banda. El ancho de banda a −3 dB marca dónde la potencia cae a la mitad.</p>
<p>En digital se usa la <b>DFT</b>, calculada con el algoritmo rápido <b>FFT</b> (N·log₂N operaciones en lugar de N²). La resolución en frecuencia es Δf = f<sub>s</sub>/N.</p>`,
    formulas: [["Serie de Fourier", "x(t) = a<sub>0</sub> + Σ [a<sub>n</sub> cos(2πnf<sub>0</sub>t) + b<sub>n</sub> sen(2πnf<sub>0</sub>t)]"], ["Transformada", "X(f) = ∫ x(t) e<sup>−j2πft</sup> dt"], ["Salida de un LTI", "y(t) = x(t) * h(t) ⇔ Y(f) = X(f)·H(f)"], ["Resolución FFT", "Δf = f<sub>s</sub> / N"]],
    ejemplo: `<p><b>Una cuadrada de 1 kHz pasa por un filtro pasa-bajas de 4 kHz. ¿Qué armónicos salen?</b> Solo tiene impares: 1, 3, 5, 7 kHz… Pasan 1 kHz y 3 kHz. La salida se parece a una cuadrada redondeada (la suma de dos senos).</p>`,
    error: "Pensar que una señal digital «solo tiene una frecuencia». Los cambios bruscos generan armónicos altos; filtrarlos redondea los pulsos y puede causar interferencia entre símbolos.",
    quiz: [
      { q: "Una onda cuadrada ideal contiene…", o: ["Solo la fundamental", "Solo armónicos pares", "Solo armónicos impares", "Todas las frecuencias por igual"], a: 2, d: 2, e: "Una cuadrada simétrica tiene armónicos impares con amplitud 4/(πn)." },
      { q: "Multiplicar una señal por cos(2πf꜀t) en el tiempo…", o: ["La filtra", "Traslada su espectro a ±f꜀", "Duplica su potencia", "No cambia su espectro"], a: 1, d: 2, e: "Teorema de modulación: desplaza el espectro." },
      { q: "Si un pulso se hace más corto en el tiempo, su ancho de banda…", o: ["Disminuye", "No cambia", "Aumenta", "Se vuelve cero"], a: 2, d: 2, e: "Dualidad: duración y ancho de banda son inversamente proporcionales." },
      { q: "Con fs = 8 kHz y una FFT de 1024 puntos, la resolución es aproximadamente…", o: ["7,8 Hz", "8 Hz", "1 Hz", "125 Hz"], a: 0, d: 3, e: "Δf = 8000/1024 ≈ 7,8 Hz." },
      { q: "La convolución en el tiempo corresponde en frecuencia a…", o: ["Una suma", "Una multiplicación", "Una derivada", "Una convolución"], a: 1, d: 3, e: "y = x*h ⇔ Y = X·H." },
    ],
  },
  {
    id: "m03", fase: 1, icono: "🔊", titulo: "Decibelios y unidades",
    resumen: "dB, dBm, dBW, dBi y dBc: el idioma de las potencias en telecomunicaciones.",
    lab: "db",
    teoria: `
<p>En telecomunicaciones las potencias varían en muchos órdenes de magnitud: un transmisor emite vatios y un receptor detecta picovatios. El <b>decibelio</b> comprime esa escala y convierte multiplicaciones en sumas.</p>
<ul><li><b>dB</b>: una <i>relación</i> entre dos potencias: 10·log(P<sub>2</sub>/P<sub>1</sub>). Ganancias y pérdidas.</li>
<li><b>dBm</b>: potencia absoluta referida a 1 mW. 0 dBm = 1 mW; 30 dBm = 1 W.</li>
<li><b>dBW</b>: referida a 1 W. dBW = dBm − 30.</li>
<li><b>dBi / dBd</b>: ganancia de antena respecto a la isotrópica o al dipolo (0 dBd = 2,15 dBi).</li>
<li><b>dBc</b>: relativo a la portadora (espurios, armónicos, ruido de fase).</li>
<li><b>dBµV</b>: tensión referida a 1 µV (medidas de campo y TV).</li></ul>
<p>Reglas de bolsillo: <b>+3 dB ≈ ×2</b>, <b>+10 dB = ×10</b>, <b>−3 dB ≈ ÷2</b>, +6 dB ≈ ×4, +20 dB = ×100.</p>
<p>Para <b>tensiones</b> (o corrientes) se usa 20·log porque la potencia es proporcional al cuadrado de la tensión (si la impedancia es la misma).</p>
<p>En una cadena, la potencia de salida en dBm es la entrada en dBm <b>más</b> las ganancias en dB <b>menos</b> las pérdidas en dB. Sumar dBm con dBm no tiene sentido: dos señales de 10 dBm juntas dan 13 dBm, no 20.</p>`,
    formulas: [["Relación de potencias", "G<sub>dB</sub> = 10·log<sub>10</sub>(P<sub>2</sub>/P<sub>1</sub>)"], ["Relación de tensiones", "G<sub>dB</sub> = 20·log<sub>10</sub>(V<sub>2</sub>/V<sub>1</sub>)"], ["Potencia absoluta", "P<sub>dBm</sub> = 10·log<sub>10</sub>(P / 1 mW)"], ["Cadena", "P<sub>out</sub>(dBm) = P<sub>in</sub>(dBm) + ΣG(dB) − ΣL(dB)"]],
    ejemplo: `<p><b>Un transmisor de 5 W alimenta un cable con 2 dB de pérdida y una antena de 12 dBi. ¿PIRE?</b> 5 W = 10·log(5000) = 37 dBm. PIRE = 37 − 2 + 12 = 47 dBm ≈ 50 W.</p>`,
    error: "Sumar potencias en dBm directamente. Para combinar dos señales hay que pasar a mW, sumar y volver a dBm.",
    quiz: [
      { q: "¿Cuántos dBm son 1 W?", o: ["0 dBm", "10 dBm", "30 dBm", "1000 dBm"], a: 2, d: 1, e: "10·log(1000 mW) = 30 dBm." },
      { q: "Una ganancia de +3 dB equivale aproximadamente a…", o: ["×3", "×2", "×1,5", "×10"], a: 1, d: 1, e: "10^(0,3) ≈ 2." },
      { q: "−20 dBm equivale a…", o: ["0,01 mW", "0,1 mW", "20 mW", "−20 mW"], a: 0, d: 1, e: "10^(−2) mW = 0,01 mW = 10 µW." },
      { q: "Dos señales de 10 dBm cada una, sumadas en potencia, dan…", o: ["20 dBm", "13 dBm", "10 dBm", "100 dBm"], a: 1, d: 2, e: "10 mW + 10 mW = 20 mW = 13 dBm." },
      { q: "Si la tensión se duplica sobre la misma carga, la ganancia es…", o: ["3 dB", "6 dB", "2 dB", "10 dB"], a: 1, d: 2, e: "20·log(2) ≈ 6 dB." },
      { q: "Una antena de 0 dBd tiene una ganancia de…", o: ["0 dBi", "2,15 dBi", "3 dBi", "−2,15 dBi"], a: 1, d: 2, e: "El dipolo de media onda tiene 2,15 dBi." },
    ],
  },
  {
    id: "m04", fase: 1, icono: "🌫️", titulo: "Ruido y relación señal-ruido",
    resumen: "Ruido térmico, figura de ruido, temperatura de ruido y la fórmula de Friis para cascadas.",
    lab: "ruido",
    teoria: `
<p>El <b>ruido</b> es toda señal indeseada que se suma al mensaje. El más fundamental es el <b>ruido térmico</b> (Johnson-Nyquist), producido por la agitación de los electrones en cualquier resistencia a temperatura T. Es blanco (densidad plana) y gaussiano: el modelo <b>AWGN</b>.</p>
<p>Su potencia es N = kTB. A 290 K la densidad es <b>−174 dBm/Hz</b>, así que en 1 MHz hay −114 dBm de ruido. Doblar el ancho de banda dobla el ruido (+3 dB).</p>
<p>Otros ruidos: de <b>disparo</b> (shot, en semiconductores), <b>1/f</b> o flicker (bajas frecuencias), de <b>intermodulación</b>, atmosférico, cósmico e impulsivo (motores, relámpagos).</p>
<p>La <b>relación señal-ruido</b> SNR = S/N mide la calidad. La <b>figura de ruido</b> NF de un dispositivo dice cuánto empeora la SNR: F = SNR<sub>in</sub>/SNR<sub>out</sub>. Un amplificador ideal tiene F = 1 (0 dB). La <b>temperatura equivalente de ruido</b> es T<sub>e</sub> = (F−1)·290 K, cómoda para receptores de satélite.</p>
<p>En una cadena de etapas, la <b>fórmula de Friis</b> muestra que la primera etapa domina: el ruido de las siguientes se divide por la ganancia acumulada. Por eso se coloca un <b>LNA</b> (amplificador de bajo ruido) con mucha ganancia lo más cerca posible de la antena, y un cable con pérdidas antes del LNA es lo peor que se puede hacer (un atenuador pasivo tiene NF igual a su pérdida).</p>
<p>La <b>sensibilidad</b> de un receptor es la mínima potencia que necesita: S<sub>min</sub>(dBm) = −174 + 10·log B + NF + SNR<sub>min</sub>.</p>`,
    formulas: [["Ruido térmico", "N = k·T·B &nbsp; → &nbsp; N(dBm) = −174 + 10·log<sub>10</sub>B (a 290 K)"], ["Figura de ruido", "F = SNR<sub>in</sub>/SNR<sub>out</sub>, &nbsp; NF = 10·log F"], ["Temperatura de ruido", "T<sub>e</sub> = (F − 1)·290 K"], ["Friis (cascada)", "F<sub>T</sub> = F<sub>1</sub> + (F<sub>2</sub>−1)/G<sub>1</sub> + (F<sub>3</sub>−1)/(G<sub>1</sub>G<sub>2</sub>) + …"], ["Sensibilidad", "S<sub>min</sub> = −174 + 10·log B + NF + SNR<sub>min</sub> (dBm)"]],
    ejemplo: `<p><b>Receptor LTE de 20 MHz con NF = 7 dB que necesita SNR = 0 dB.</b> Ruido: −174 + 10·log(2×10<sup>7</sup>) = −174 + 73 = −101 dBm. Sensibilidad: −101 + 7 + 0 = −94 dBm.</p>`,
    error: "Poner el amplificador después de un cable largo. La pérdida del cable suma directamente a la figura de ruido; el LNA debe ir antes.",
    quiz: [
      { q: "La densidad de ruido térmico a 290 K es…", o: ["−174 dBm/Hz", "−144 dBm/Hz", "−204 dBm/Hz", "0 dBm/Hz"], a: 0, d: 1, e: "kT = 4×10⁻²¹ W/Hz = −174 dBm/Hz." },
      { q: "Si el ancho de banda se multiplica por 10, el ruido térmico…", o: ["Sube 3 dB", "Sube 10 dB", "No cambia", "Sube 20 dB"], a: 1, d: 2, e: "N = kTB: ×10 en B es +10 dB." },
      { q: "Según Friis, ¿qué etapa influye más en la figura de ruido total?", o: ["La última", "La de mayor ganancia", "La primera", "Todas por igual"], a: 2, d: 2, e: "Las demás se dividen por la ganancia acumulada." },
      { q: "Un atenuador pasivo de 3 dB a temperatura ambiente tiene una NF de…", o: ["0 dB", "3 dB", "1,5 dB", "6 dB"], a: 1, d: 3, e: "Para un pasivo a 290 K, F = L." },
      { q: "Una NF de 3 dB corresponde a una temperatura de ruido de…", o: ["145 K", "290 K", "580 K", "3 K"], a: 1, d: 3, e: "F = 2 → Te = (2−1)·290 = 290 K." },
    ],
  },

  /* ===================== FASE 2 · COMUNICACIONES ANALÓGICAS ===================== */
  {
    id: "m05", fase: 2, icono: "📻", titulo: "Modulación de amplitud (AM)",
    resumen: "AM convencional, DSB-SC, SSB y VSB: espectro, potencia, eficiencia y demodulación.",
    lab: "am",
    teoria: `
<p><b>Modular</b> es variar un parámetro de una portadora de alta frecuencia según el mensaje. Se modula para poder usar antenas de tamaño razonable, para compartir el espectro (cada emisora en su frecuencia) y para adaptarse al canal.</p>
<p>En <b>AM convencional</b> (DSB-FC) la amplitud de la portadora sigue al mensaje: s(t) = A<sub>c</sub>[1 + m·cos(2πf<sub>m</sub>t)]·cos(2πf<sub>c</sub>t). El <b>índice de modulación</b> m debe estar entre 0 y 1; si m &gt; 1 hay <b>sobremodulación</b> y la envolvente se distorsiona.</p>
<p>El espectro tiene la portadora en f<sub>c</sub> y dos <b>bandas laterales</b> en f<sub>c</sub> ± f<sub>m</sub>, así que el ancho de banda es <b>2f<sub>m</sub></b> (2·W para un mensaje de ancho W). En radio AM, W ≈ 5 kHz y los canales están separados 10 kHz (9 kHz en algunas regiones).</p>
<p>El problema de la AM es la <b>eficiencia</b>: la portadora no lleva información y se lleva al menos 2/3 de la potencia. Con m = 1, solo 1/3 está en las bandas laterales. A cambio, se demodula con un simple <b>detector de envolvente</b> (diodo + RC), lo que hizo baratos los receptores.</p>
<p>Variantes: <b>DSB-SC</b> suprime la portadora (100 % eficiente, pero necesita detección coherente); <b>SSB</b> transmite una sola banda lateral (ancho W, la mitad), usada en HF y radioaficionados; <b>VSB</b> deja un vestigio de la otra banda, usada en la TV analógica y en 8-VSB (ATSC).</p>`,
    formulas: [["Señal AM", "s(t) = A<sub>c</sub>[1 + m·x(t)]·cos(2πf<sub>c</sub>t)"], ["Índice", "m = (A<sub>max</sub> − A<sub>min</sub>) / (A<sub>max</sub> + A<sub>min</sub>)"], ["Potencia total", "P<sub>T</sub> = P<sub>c</sub>(1 + m²/2)"], ["Eficiencia", "η = m² / (2 + m²)"], ["Ancho de banda", "B<sub>AM</sub> = 2W, &nbsp; B<sub>SSB</sub> = W"]],
    ejemplo: `<p><b>Portadora de 1 kW modulada al 80 %.</b> P<sub>T</sub> = 1000·(1 + 0,64/2) = 1320 W. Bandas laterales: 320 W (160 W cada una). Eficiencia: 320/1320 = 24 %.</p>`,
    error: "Pensar que sobremodular da «más volumen». Con m > 1 la envolvente se recorta, aparecen armónicos y la señal invade canales vecinos.",
    quiz: [
      { q: "Un tono de 5 kHz modula en AM una portadora de 1 MHz. El ancho de banda es…", o: ["5 kHz", "10 kHz", "1 MHz", "2 MHz"], a: 1, d: 1, e: "B = 2·fm = 10 kHz." },
      { q: "Con m = 1, la eficiencia de AM convencional es…", o: ["100 %", "50 %", "33 %", "25 %"], a: 2, d: 2, e: "η = 1/(2+1) = 1/3." },
      { q: "¿Qué ocurre si m > 1?", o: ["Mayor eficiencia sin problemas", "Sobremodulación y distorsión", "Desaparece la portadora", "El ancho de banda se reduce"], a: 1, d: 1, e: "La envolvente cruza cero y el detector distorsiona." },
      { q: "¿Qué variante necesita la mitad de ancho de banda que AM?", o: ["DSB-SC", "SSB", "VSB", "DSB-FC"], a: 1, d: 2, e: "SSB transmite una sola banda lateral (W)." },
      { q: "Portadora de 500 W con m = 0,6. Potencia total:", o: ["590 W", "800 W", "650 W", "530 W"], a: 0, d: 3, e: "500·(1 + 0,36/2) = 590 W." },
    ],
  },
  {
    id: "m06", fase: 2, icono: "🎚️", titulo: "Modulación angular (FM y PM)",
    resumen: "Desviación, índice de modulación, regla de Carson, funciones de Bessel y preénfasis.",
    lab: "fm",
    teoria: `
<p>En la modulación angular la amplitud es constante y lo que varía es el ángulo. En <b>FM</b> la frecuencia instantánea es f<sub>c</sub> + k<sub>f</sub>·x(t); en <b>PM</b> es la fase la que sigue al mensaje. Una es la integral de la otra: FM de x(t) = PM de ∫x(t).</p>
<p>La <b>desviación de frecuencia</b> Δf es cuánto se aleja la frecuencia de la portadora. El <b>índice de modulación</b> β = Δf/f<sub>m</sub>. La radio FM comercial usa Δf = 75 kHz y audio hasta 15 kHz (β = 5).</p>
<p>A diferencia de AM, el espectro FM tiene <b>infinitas</b> bandas laterales en f<sub>c</sub> ± n·f<sub>m</sub>, con amplitudes dadas por las <b>funciones de Bessel</b> J<sub>n</sub>(β). La portadora incluso desaparece cuando J<sub>0</sub>(β) = 0 (β ≈ 2,405), truco usado para calibrar la desviación.</p>
<p>La <b>regla de Carson</b> estima el ancho de banda que contiene ~98 % de la potencia: B ≈ 2(Δf + f<sub>m</sub>). FM comercial: 2(75 + 15) = 180 kHz (canales de 200 kHz). FM de banda estrecha (β &lt; 0,3) ocupa ≈ 2f<sub>m</sub>, como AM.</p>
<p>¿Por qué FM si gasta más ancho de banda? Porque <b>intercambia ancho de banda por SNR</b>: por encima del umbral (≈ 10 dB de CNR), la mejora es proporcional a 3β²(β+1). Además, la amplitud constante permite amplificadores no lineales eficientes y un limitador elimina el ruido de amplitud. Por debajo del umbral, la calidad cae bruscamente.</p>
<p>El ruido en FM crece con la frecuencia del audio (espectro parabólico), así que se usa <b>preénfasis</b> (realzar agudos al transmitir, 75 µs en América, 50 µs en Europa) y <b>deénfasis</b> al recibir.</p>`,
    formulas: [["Índice de modulación", "β = Δf / f<sub>m</sub>"], ["Regla de Carson", "B ≈ 2(Δf + f<sub>m</sub>) = 2f<sub>m</sub>(β + 1)"], ["Espectro (tono)", "s(t) = A<sub>c</sub> Σ J<sub>n</sub>(β)·cos[2π(f<sub>c</sub> + n f<sub>m</sub>)t]"], ["Potencia", "P = A<sub>c</sub>²/2 (constante, independiente de β)"]],
    ejemplo: `<p><b>Un tono de 3 kHz produce una desviación de 12 kHz.</b> β = 12/3 = 4. Carson: B = 2(12 + 3) = 30 kHz. Con β = 4 hay bandas laterales significativas hasta n ≈ β + 1 = 5, es decir, ±15 kHz.</p>`,
    error: "Creer que la potencia de FM aumenta con la modulación. La amplitud es constante: la potencia solo se redistribuye entre portadora y bandas laterales.",
    quiz: [
      { q: "En FM, el índice de modulación β es…", o: ["Δf·fm", "Δf/fm", "fm/Δf", "fc/fm"], a: 1, d: 1, e: "β = Δf/fm." },
      { q: "Ancho de banda de Carson para Δf = 75 kHz y fm = 15 kHz:", o: ["90 kHz", "150 kHz", "180 kHz", "200 kHz"], a: 2, d: 2, e: "2(75+15) = 180 kHz." },
      { q: "Las amplitudes de las bandas laterales de FM se calculan con…", o: ["Polinomios de Legendre", "Funciones de Bessel", "La serie de Taylor", "La función Q"], a: 1, d: 2, e: "Jn(β) da la amplitud de cada par de bandas." },
      { q: "¿Para qué β desaparece la portadora por primera vez?", o: ["1", "2,405", "3,14", "5,52"], a: 1, d: 3, e: "Primer cero de J₀(β) en β ≈ 2,405." },
      { q: "¿Qué hace el preénfasis?", o: ["Atenúa graves", "Realza agudos al transmitir", "Aumenta la desviación máxima", "Elimina la portadora"], a: 1, d: 3, e: "Compensa el ruido de FM, que crece con la frecuencia." },
    ],
  },
  {
    id: "m07", fase: 2, icono: "🎛️", titulo: "Receptores, mezcladores y PLL",
    resumen: "El superheterodino, la frecuencia imagen, osciladores, mezcladores y lazos de enganche de fase.",
    lab: "receptor",
    teoria: `
<p>Casi todos los receptores son <b>superheterodinos</b> (Armstrong, 1918): la señal de RF se <b>mezcla</b> con un oscilador local (LO) para trasladarla a una <b>frecuencia intermedia</b> (FI) fija, donde es fácil filtrar y amplificar con precisión. Radio AM usa FI = 455 kHz; FM usa 10,7 MHz.</p>
<p>Un <b>mezclador</b> es un multiplicador: produce f<sub>LO</sub> + f<sub>RF</sub> y |f<sub>LO</sub> − f<sub>RF</sub>|. Si f<sub>LO</sub> = f<sub>RF</sub> + f<sub>FI</sub> (inyección alta), la señal en f<sub>RF</sub> + 2f<sub>FI</sub> también cae en la FI: es la <b>frecuencia imagen</b>, y hay que rechazarla con un filtro de RF antes del mezclador. Una FI alta facilita rechazar la imagen; una FI baja facilita la selectividad. Por eso hay receptores de <b>doble conversión</b>.</p>
<p>Parámetros de un receptor: <b>sensibilidad</b> (señal mínima útil), <b>selectividad</b> (rechazo de canales adyacentes), <b>rango dinámico</b>, <b>IP3</b> (punto de intercepción de tercer orden: robustez a la intermodulación) y <b>punto de compresión de 1 dB</b>.</p>
<p>Los receptores modernos son de <b>conversión directa</b> (cero-FI) o de <b>FI baja</b>, y la radio definida por software (<b>SDR</b>) digitaliza lo antes posible y hace el resto en software.</p>
<p>Un <b>PLL</b> (lazo de enganche de fase) compara la fase de un VCO con una referencia y lo corrige hasta que quedan enganchados. Con un divisor ÷N en el lazo genera f<sub>out</sub> = N·f<sub>ref</sub>: es el <b>sintetizador de frecuencia</b> de cualquier radio. También demodula FM y recupera portadoras y relojes.</p>`,
    formulas: [["Frecuencia intermedia", "f<sub>FI</sub> = |f<sub>LO</sub> − f<sub>RF</sub>|"], ["Frecuencia imagen", "f<sub>img</sub> = f<sub>RF</sub> ± 2f<sub>FI</sub> (+ si f<sub>LO</sub> &gt; f<sub>RF</sub>)"], ["Sintetizador PLL", "f<sub>out</sub> = N·f<sub>ref</sub>"], ["Intermodulación 3.<sup>er</sup> orden", "2f<sub>1</sub> − f<sub>2</sub>, &nbsp; 2f<sub>2</sub> − f<sub>1</sub>"]],
    ejemplo: `<p><b>Radio FM sintonizada en 98,1 MHz, FI = 10,7 MHz, inyección alta.</b> f<sub>LO</sub> = 108,8 MHz. Imagen: 98,1 + 21,4 = 119,5 MHz (banda aeronáutica: el filtro de RF debe rechazarla).</p>`,
    error: "Olvidar la frecuencia imagen. Sin un filtro de preselección, dos emisoras distintas pueden llegar a la misma FI.",
    quiz: [
      { q: "La FI estándar de los receptores de radio FM es…", o: ["455 kHz", "10,7 MHz", "45 MHz", "88 MHz"], a: 1, d: 1, e: "10,7 MHz en FM y 455 kHz en AM." },
      { q: "Un mezclador produce principalmente…", o: ["La suma y la diferencia de frecuencias", "Solo el producto de amplitudes", "Solo la diferencia de fases", "El doble de la RF"], a: 0, d: 1, e: "cos·cos = ½[cos(suma) + cos(diferencia)]." },
      { q: "AM en 1000 kHz, FI 455 kHz, LO por encima. La imagen está en…", o: ["545 kHz", "1455 kHz", "1910 kHz", "2455 kHz"], a: 2, d: 2, e: "1000 + 2·455 = 1910 kHz." },
      { q: "Un PLL con fref = 100 kHz y divisor N = 1024 genera…", o: ["102,4 MHz", "10,24 MHz", "1,024 GHz", "97,6 Hz"], a: 0, d: 2, e: "1024 × 100 kHz = 102,4 MHz." },
      { q: "Los productos de intermodulación de tercer orden de 100 y 101 MHz caen en…", o: ["99 y 102 MHz", "201 MHz", "1 MHz", "300 y 303 MHz"], a: 0, d: 3, e: "2·100−101 = 99; 2·101−100 = 102 MHz: dentro de la banda." },
    ],
  },

  /* ===================== FASE 3 · COMUNICACIONES DIGITALES ===================== */
  {
    id: "m08", fase: 3, icono: "🎞️", titulo: "Muestreo, cuantización y PCM",
    resumen: "Teorema de Nyquist, aliasing, cuantización, SQNR, ley µ/A y modulación por pulsos codificados.",
    lab: "muestreo",
    teoria: `
<p>Para digitalizar una señal analógica: se <b>muestrea</b> (se toman valores cada T<sub>s</sub>), se <b>cuantiza</b> (se redondea cada valor a uno de L niveles) y se <b>codifica</b> (cada nivel se escribe con n = log₂L bits). Eso es <b>PCM</b>.</p>
<p>El <b>teorema de muestreo</b> (Nyquist-Shannon) dice que una señal limitada en banda a W Hz se reconstruye exactamente si f<sub>s</sub> ≥ 2W. Si se muestrea más lento, las frecuencias altas se «doblan» sobre las bajas: <b>aliasing</b>. Una componente f aparece en |f − k·f<sub>s</sub>| (la más cercana dentro de 0…f<sub>s</sub>/2). Por eso antes del conversor va un <b>filtro antialiasing</b>.</p>
<p>Ejemplos: telefonía 8 kHz (voz hasta 3,4 kHz); CD 44,1 kHz (audio hasta 20 kHz); audio profesional 48 o 96 kHz.</p>
<p>La <b>cuantización</b> introduce un error inevitable, el ruido de cuantización. Para una senoidal a plena escala, cada bit añade ~6 dB: SQNR ≈ 6,02n + 1,76 dB. Un CD (16 bits) llega a ~98 dB.</p>
<p>La voz tiene muchas amplitudes bajas, así que la telefonía usa <b>cuantización no uniforme</b> (compansión): <b>ley µ</b> (Norteamérica y Japón) y <b>ley A</b> (Europa y Latinoamérica). Con 8 bits y 8 kHz se obtiene el canal digital básico de <b>64 kbit/s (DS0)</b>, norma G.711.</p>
<p>Variantes para ahorrar bits: <b>DPCM</b> (codifica la diferencia con la muestra anterior), <b>ADPCM</b> (32 kbit/s, G.726), <b>modulación delta</b> (1 bit por muestra) y los vocoders/códecs modernos (AMR, Opus, EVS) de 6 a 24 kbit/s.</p>`,
    formulas: [["Criterio de Nyquist", "f<sub>s</sub> ≥ 2·W"], ["Tasa PCM", "R = n·f<sub>s</sub> (bit/s)"], ["Niveles", "L = 2<sup>n</sup>"], ["SQNR (senoide a plena escala)", "SQNR ≈ 6,02·n + 1,76 dB"], ["Alias", "f<sub>alias</sub> = |f − k·f<sub>s</sub>|, k entero más cercano a f/f<sub>s</sub>"]],
    ejemplo: `<p><b>Un tono de 7 kHz se muestrea a 10 kHz.</b> Como 7 &gt; 5 kHz (f<sub>s</sub>/2), hay aliasing: aparece en |7 − 10| = 3 kHz. Al reproducirlo se oye un tono de 3 kHz que no existía.</p>`,
    error: "Pensar que muestrear «justo» a 2W basta en la práctica. Los filtros reales no son ideales: se deja margen (8 kHz para voz de 3,4 kHz, 44,1 kHz para 20 kHz).",
    quiz: [
      { q: "Una señal de audio con componentes hasta 20 kHz debe muestrearse al menos a…", o: ["20 kHz", "40 kHz", "10 kHz", "44,1 kHz"], a: 1, d: 1, e: "fs ≥ 2W = 40 kHz (el CD usa 44,1 kHz con margen)." },
      { q: "La tasa de un canal telefónico PCM G.711 es…", o: ["8 kbit/s", "32 kbit/s", "64 kbit/s", "128 kbit/s"], a: 2, d: 1, e: "8 bits × 8000 muestras/s = 64 kbit/s." },
      { q: "¿Cuánto mejora la SQNR al pasar de 8 a 12 bits?", o: ["4 dB", "12 dB", "24 dB", "48 dB"], a: 2, d: 2, e: "≈ 6 dB por bit × 4 bits = 24 dB." },
      { q: "Un tono de 9 kHz muestreado a 12 kHz aparece como…", o: ["9 kHz", "3 kHz", "21 kHz", "6 kHz"], a: 1, d: 2, e: "|9 − 12| = 3 kHz." },
      { q: "Latinoamérica (incluida Honduras) usa para PCM telefónico la…", o: ["Ley µ", "Ley A", "Cuantización uniforme", "Modulación delta"], a: 1, d: 3, e: "La jerarquía europea E1 y la ley A predominan en la región." },
    ],
  },
  {
    id: "m09", fase: 3, icono: "〽️", titulo: "Transmisión en banda base",
    resumen: "Codificación de línea, interferencia entre símbolos, criterio de Nyquist, coseno alzado y diagrama de ojo.",
    lab: "linea",
    teoria: `
<p>En banda base los bits se envían como pulsos sin trasladarlos a una portadora (Ethernet por cobre, buses, enlaces cortos). La <b>codificación de línea</b> decide la forma de esos pulsos y busca: sin componente continua (DC), con transiciones suficientes para recuperar el reloj, buen uso del ancho de banda y detección de errores.</p>
<table class="t"><tr><th>Código</th><th>Regla</th><th>Notas</th></tr>
<tr><td>NRZ-L</td><td>1 = +V, 0 = −V</td><td>Simple; largas rachas sin transiciones y con DC</td></tr>
<tr><td>NRZ-I</td><td>1 = cambia de nivel</td><td>Inmune a inversión de polaridad (USB, 100BASE-FX con 4B5B)</td></tr>
<tr><td>RZ</td><td>Vuelve a 0 a mitad de bit</td><td>Doble ancho de banda</td></tr>
<tr><td>Manchester</td><td>Transición a mitad de bit</td><td>Autosincronizable, sin DC; Ethernet 10 Mbit/s</td></tr>
<tr><td>AMI</td><td>0 = 0 V, 1 alterna ±V</td><td>Sin DC; E1/T1 (con HDB3/B8ZS)</td></tr>
<tr><td>4B5B, 8B10B, 64B66B</td><td>Bloques con transiciones garantizadas</td><td>Fast/Gigabit/10G Ethernet</td></tr>
<tr><td>PAM-4</td><td>4 niveles = 2 bits por símbolo</td><td>Ethernet 400G, PCIe 6</td></tr></table>
<p>Al pasar por un canal de ancho de banda limitado los pulsos se ensanchan y se solapan con los vecinos: <b>interferencia entre símbolos (ISI)</b>. Nyquist demostró que sin ISI se pueden enviar como máximo <b>2B símbolos por segundo</b> por un canal de B Hz, usando pulsos sinc. Como el sinc es irrealizable, se usa el <b>coseno alzado</b> con factor de caída α (0 a 1): ancho de banda R<sub>s</sub>(1+α)/2 en banda base.</p>
<p>El <b>diagrama de ojo</b> superpone muchos símbolos en el osciloscopio: un ojo abierto indica poco ruido e ISI; su apertura vertical da el margen de ruido y la horizontal, el margen de temporización. Los <b>ecualizadores</b> compensan el canal para reabrir el ojo.</p>`,
    formulas: [["Tasa de Nyquist", "R<sub>s,max</sub> = 2B (símbolos/s)"], ["Tasa de bits", "R<sub>b</sub> = R<sub>s</sub>·log<sub>2</sub>M"], ["Coseno alzado (banda base)", "B = R<sub>s</sub>(1 + α)/2"], ["Coseno alzado (pasabanda)", "B = R<sub>s</sub>(1 + α)"]],
    ejemplo: `<p><b>Enviar 10 Mbit/s con PAM-4 y coseno alzado α = 0,25.</b> R<sub>s</sub> = 10/2 = 5 Mbaudios. B = 5·1,25/2 = 3,125 MHz.</p>`,
    error: "Confundir baudios con bit/s. Un baudio es un símbolo por segundo; solo coinciden cuando cada símbolo lleva 1 bit.",
    quiz: [
      { q: "¿Qué código garantiza una transición en cada bit?", o: ["NRZ-L", "Manchester", "AMI", "Unipolar"], a: 1, d: 1, e: "Manchester tiene transición a mitad de cada bit." },
      { q: "La máxima tasa de símbolos sin ISI por un canal de 4 kHz es…", o: ["4 kbaudios", "8 kbaudios", "2 kbaudios", "16 kbaudios"], a: 1, d: 2, e: "Nyquist: 2B = 8 kbaudios." },
      { q: "Con PAM-4 a 1 Gbaudio, la tasa de bits es…", o: ["1 Gbit/s", "2 Gbit/s", "4 Gbit/s", "0,5 Gbit/s"], a: 1, d: 2, e: "log₂4 = 2 bits/símbolo." },
      { q: "Un ojo cerrado verticalmente indica…", o: ["Mucho ruido o ISI", "Señal perfecta", "Exceso de potencia", "Reloj demasiado lento"], a: 0, d: 2, e: "La apertura vertical es el margen frente al ruido." },
      { q: "Ancho de banda en banda base de 2 Mbaudios con α = 0,5:", o: ["1 MHz", "1,5 MHz", "2 MHz", "3 MHz"], a: 1, d: 3, e: "2·1,5/2 = 1,5 MHz." },
    ],
  },
  {
    id: "m10", fase: 3, icono: "✳️", titulo: "Modulación digital",
    resumen: "ASK, FSK, PSK y QAM: constelaciones, Eb/N0, tasa de error y eficiencia espectral.",
    lab: "constelacion",
    teoria: `
<p>En modulación digital la portadora toma un conjunto finito de estados (símbolos). Con M símbolos cada uno lleva k = log₂M bits.</p>
<ul><li><b>ASK/OOK</b>: varía la amplitud. Simple (controles remotos, fibra óptica básica) pero sensible al ruido.</li>
<li><b>FSK</b>: varía la frecuencia. Robusta, de envolvente constante (Bluetooth usa GFSK; LoRa, chirp).</li>
<li><b>PSK</b>: varía la fase. BPSK (1 bit), QPSK (2 bits), 8-PSK (3 bits). Todos los puntos en un círculo.</li>
<li><b>QAM</b>: varía amplitud y fase, puntos en una rejilla. 16-QAM (4 bits), 64-QAM (6), 256-QAM (8), 1024-QAM (10, Wi-Fi 6), 4096-QAM (12, Wi-Fi 7).</li></ul>
<p>La <b>constelación</b> dibuja cada símbolo en el plano I/Q (fase y cuadratura). El ruido dispersa los puntos recibidos en nubes; si una nube invade la zona de un vecino, hay error. Más puntos = más bits por símbolo pero puntos más juntos = más sensibilidad al ruido.</p>
<p>La métrica justa para comparar es <b>E<sub>b</sub>/N<sub>0</sub></b> (energía por bit sobre densidad de ruido). Para BER = 10⁻⁶: BPSK y QPSK necesitan ~10,5 dB; 16-QAM ~14,5 dB; 64-QAM ~18,8 dB. Relación con la SNR: SNR = (E<sub>b</sub>/N<sub>0</sub>)·(R<sub>b</sub>/B).</p>
<p>El <b>código Gray</b> asigna los bits de modo que vecinos difieran en un solo bit: así un error de símbolo suele costar un único bit.</p>
<p>Los sistemas modernos usan <b>modulación adaptativa</b> (AMC): con buena señal 256-QAM, con mala QPSK. Es lo que hace tu móvil y tu Wi-Fi a cada momento.</p>`,
    formulas: [["Bits por símbolo", "k = log<sub>2</sub>M"], ["BER de BPSK/QPSK", "P<sub>b</sub> = Q(√(2E<sub>b</sub>/N<sub>0</sub>))"], ["SNR vs Eb/N0", "SNR = (E<sub>b</sub>/N<sub>0</sub>)·(R<sub>b</sub>/B)"], ["Eficiencia espectral", "η = R<sub>b</sub>/B (bit/s/Hz)"], ["SER de M-QAM (aprox.)", "P<sub>s</sub> ≈ 4(1 − 1/√M)·Q(√(3E<sub>s</sub>/((M−1)N<sub>0</sub>)))"]],
    ejemplo: `<p><b>Un enlace de 20 MHz con 64-QAM y coseno alzado α = 0,25.</b> R<sub>s</sub> = 20/1,25 = 16 Mbaudios. R<sub>b</sub> = 16 × 6 = 96 Mbit/s. Eficiencia: 4,8 bit/s/Hz.</p>`,
    error: "Pensar que QPSK necesita más Eb/N0 que BPSK. Por bit tienen la misma BER: QPSK son dos BPSK en cuadratura, con el doble de eficiencia espectral.",
    quiz: [
      { q: "¿Cuántos bits por símbolo transmite 64-QAM?", o: ["4", "6", "8", "64"], a: 1, d: 1, e: "log₂64 = 6." },
      { q: "¿Qué modulación tiene todos sus puntos en un círculo?", o: ["16-QAM", "8-PSK", "ASK", "256-QAM"], a: 1, d: 1, e: "PSK solo varía la fase: amplitud constante." },
      { q: "A igual Eb/N0, ¿cuál tiene menor BER?", o: ["QPSK", "16-QAM", "64-QAM", "256-QAM"], a: 0, d: 2, e: "Menos puntos, mayor distancia entre ellos." },
      { q: "El código Gray sirve para…", o: ["Cifrar los datos", "Que símbolos vecinos difieran en un bit", "Eliminar la portadora", "Aumentar la potencia"], a: 1, d: 2, e: "Un error de símbolo típico causa un solo bit erróneo." },
      { q: "BPSK y QPSK a igual Eb/N0 tienen…", o: ["La misma BER por bit", "QPSK el doble de BER", "BPSK el doble de BER", "QPSK 3 dB peor"], a: 0, d: 3, e: "QPSK = dos BPSK ortogonales." },
      { q: "Pasar de 16-QAM a 64-QAM manteniendo la BER exige aproximadamente…", o: ["+1 dB", "+4 dB", "+10 dB", "Nada"], a: 1, d: 4, e: "≈ 14,5 → 18,8 dB de Eb/N0 para BER 10⁻⁶." },
    ],
  },
  {
    id: "m11", fase: 3, icono: "🧮", titulo: "Teoría de la información",
    resumen: "Información, entropía, codificación de fuente (Huffman) y la capacidad de Shannon.",
    lab: "shannon",
    teoria: `
<p>Shannon definió la <b>información</b> de un suceso con probabilidad p como I = −log₂p bits: lo improbable informa más. La <b>entropía</b> H es la información media de una fuente: H = −Σ p<sub>i</sub>·log₂p<sub>i</sub>. Es el número mínimo de bits por símbolo con el que se puede codificar sin pérdidas.</p>
<p>Una moneda justa tiene H = 1 bit; una trucada (90/10) solo 0,47 bits. Un texto en español tiene ~4,1 bits/letra si se miran letras sueltas, y bastante menos si se aprovecha el contexto.</p>
<p>La <b>codificación de fuente</b> elimina redundancia: <b>Huffman</b> asigna códigos cortos a símbolos frecuentes (prefijo libre, óptimo para símbolos sueltos); <b>aritmética</b> y <b>LZ77/LZW</b> (ZIP, PNG) se acercan más a la entropía. Las compresiones con pérdidas (JPEG, MP3, H.265) descartan lo que no percibimos.</p>
<p>El resultado más famoso es la <b>capacidad de canal</b> (Shannon-Hartley): C = B·log₂(1 + S/N). Es el límite máximo de bits por segundo sin errores en un canal AWGN. Por debajo de C existen códigos con error tan pequeño como se quiera; por encima, es imposible.</p>
<p>Consecuencias: duplicar el ancho de banda casi duplica C; duplicar la potencia solo suma ~1 bit/s/Hz (a SNR alta). Con ancho de banda infinito, el mínimo absoluto es <b>E<sub>b</sub>/N<sub>0</sub> = −1,59 dB</b> (límite de Shannon). Los códigos LDPC y turbo de 4G/5G están a menos de 1 dB de ese límite.</p>
<p>Para un canal sin ruido con M niveles, Nyquist da C = 2B·log₂M.</p>`,
    formulas: [["Información", "I = −log<sub>2</sub> p (bits)"], ["Entropía", "H = −Σ p<sub>i</sub> log<sub>2</sub> p<sub>i</sub>"], ["Shannon-Hartley", "C = B·log<sub>2</sub>(1 + S/N)"], ["Nyquist (sin ruido)", "C = 2B·log<sub>2</sub>M"], ["Límite de Shannon", "E<sub>b</sub>/N<sub>0</sub> ≥ ln 2 = −1,59 dB"]],
    ejemplo: `<p><b>Línea telefónica de 3 kHz con SNR = 30 dB.</b> S/N = 1000. C = 3000·log₂(1001) ≈ 3000 × 9,97 ≈ 29,9 kbit/s. Los módems de 33,6 kbit/s estaban prácticamente en ese límite (con algo más de SNR y ancho).</p>`,
    error: "Usar la SNR en dB dentro del logaritmo de Shannon. Primero hay que pasarla a veces: 30 dB → 1000.",
    quiz: [
      { q: "La entropía de una moneda justa es…", o: ["0 bits", "0,5 bits", "1 bit", "2 bits"], a: 2, d: 1, e: "H = −2·(½·log₂½) = 1 bit." },
      { q: "Canal de 1 MHz con S/N = 15 (veces). Capacidad:", o: ["1 Mbit/s", "4 Mbit/s", "15 Mbit/s", "16 Mbit/s"], a: 1, d: 2, e: "C = 10⁶·log₂16 = 4 Mbit/s." },
      { q: "Huffman asigna códigos más cortos a…", o: ["Los símbolos menos probables", "Los símbolos más probables", "Todos por igual", "Los símbolos de control"], a: 1, d: 1, e: "Así minimiza la longitud media." },
      { q: "El mínimo Eb/N0 teórico para comunicación fiable es…", o: ["0 dB", "−1,59 dB", "3 dB", "9,6 dB"], a: 1, d: 3, e: "ln 2 ≈ 0,693 → −1,59 dB." },
      { q: "A SNR alta, duplicar la potencia de la señal aumenta C aproximadamente en…", o: ["El doble", "B bit/s (≈ 1 bit/s/Hz)", "Nada", "4 veces"], a: 1, d: 4, e: "log₂(2x) = 1 + log₂x." },
    ],
  },
  {
    id: "m12", fase: 3, icono: "🛡️", titulo: "Detección y corrección de errores",
    resumen: "Paridad, CRC, Hamming, distancia mínima, códigos convolucionales, Viterbi, LDPC, polares y ARQ.",
    lab: "hamming",
    teoria: `
<p>La <b>codificación de canal</b> añade redundancia controlada para detectar o corregir errores. La <b>tasa de código</b> r = k/n indica cuántos bits útiles hay por cada bit transmitido.</p>
<p>La <b>distancia de Hamming</b> entre dos palabras es el número de bits en que difieren. Un código con distancia mínima d<sub>min</sub> detecta hasta d<sub>min</sub>−1 errores y corrige hasta ⌊(d<sub>min</sub>−1)/2⌋.</p>
<ul><li><b>Paridad</b>: 1 bit que hace par el número de unos. Detecta errores simples.</li>
<li><b>CRC</b> (redundancia cíclica): divide el mensaje (en binario, módulo 2) por un polinomio generador y envía el resto. Detecta ráfagas y es el estándar en Ethernet (CRC-32), Wi-Fi, USB, etc.</li>
<li><b>Hamming (7,4)</b>: 3 bits de paridad protegen 4 de datos; d<sub>min</sub> = 3, corrige 1 error. El <b>síndrome</b> señala la posición errónea.</li>
<li><b>Reed-Solomon</b>: trabaja con símbolos de bytes; excelente contra ráfagas (CD, DVD, QR, DVB, discos).</li>
<li><b>Convolucionales</b> con decodificación de <b>Viterbi</b>: GSM, satélite, Wi-Fi antiguo.</li>
<li><b>Turbo</b> (3G/4G) y <b>LDPC</b> (Wi-Fi, DVB-S2, 5G datos) se acercan al límite de Shannon. Los <b>códigos polares</b> protegen el control en 5G.</li></ul>
<p>Si no se puede corregir, se retransmite: <b>ARQ</b> (stop-and-wait, go-back-N, selective repeat). Los sistemas móviles combinan ambos en <b>HARQ</b>. El <b>entrelazado</b> reparte las ráfagas de errores para que el decodificador las vea como errores sueltos.</p>`,
    formulas: [["Tasa de código", "r = k / n"], ["Detección", "detecta hasta d<sub>min</sub> − 1 errores"], ["Corrección", "t = ⌊(d<sub>min</sub> − 1)/2⌋"], ["Bits de paridad Hamming", "2<sup>m</sup> ≥ k + m + 1"]],
    ejemplo: `<p><b>Hamming (7,4) con datos 1011.</b> p1 = d1⊕d2⊕d4 = 1⊕0⊕1 = 0; p2 = d1⊕d3⊕d4 = 1⊕1⊕1 = 1; p3 = d2⊕d3⊕d4 = 0⊕1⊕1 = 0. Palabra: p1 p2 d1 p3 d2 d3 d4 = <b>0110011</b>. Si llega 0110111, el síndrome vale 5: se invierte el bit 5.</p>`,
    error: "Creer que el CRC corrige errores. Solo los detecta: la trama se descarta y otra capa decide si retransmitir.",
    quiz: [
      { q: "Un código con dmin = 5 puede corregir hasta…", o: ["1 error", "2 errores", "4 errores", "5 errores"], a: 1, d: 2, e: "⌊(5−1)/2⌋ = 2." },
      { q: "Ethernet protege cada trama con…", o: ["Hamming", "CRC-32", "Paridad simple", "Reed-Solomon"], a: 1, d: 1, e: "El FCS de Ethernet es un CRC-32." },
      { q: "La tasa de código de Hamming (7,4) es…", o: ["4/7", "7/4", "3/7", "1/2"], a: 0, d: 1, e: "r = k/n = 4/7." },
      { q: "¿Qué códigos usa 5G NR para el canal de datos?", o: ["Turbo", "LDPC", "Hamming", "Convolucionales"], a: 1, d: 3, e: "LDPC para datos y polares para control." },
      { q: "¿Cuántos bits de paridad necesita un Hamming para 11 bits de datos?", o: ["3", "4", "5", "11"], a: 1, d: 3, e: "2⁴ = 16 ≥ 11 + 4 + 1: Hamming (15,11)." },
      { q: "HARQ combina…", o: ["FEC y retransmisión", "Dos antenas", "CRC y cifrado", "FDD y TDD"], a: 0, d: 3, e: "Corrige lo que puede y pide retransmisión del resto." },
    ],
  },
  {
    id: "m13", fase: 3, icono: "🧩", titulo: "Multiplexación y acceso múltiple",
    resumen: "FDM, TDM, WDM, CDMA y OFDM; FDMA, TDMA, CDMA, OFDMA y acceso aleatorio.",
    lab: "ofdm",
    teoria: `
<p><b>Multiplexar</b> es combinar varias señales en un mismo medio; <b>acceso múltiple</b> es lo mismo cuando las señales vienen de usuarios distintos.</p>
<ul><li><b>FDM / FDMA</b>: cada canal en su banda de frecuencias, con bandas de guarda. Radio, TV, 1G (AMPS).</li>
<li><b>TDM / TDMA</b>: cada canal en su ranura de tiempo. E1 = 32 ranuras × 64 kbit/s = 2,048 Mbit/s; T1 = 24 × 64 kbit/s + entramado = 1,544 Mbit/s. GSM: 8 ranuras por portadora de 200 kHz.</li>
<li><b>WDM</b>: FDM en fibra óptica, con longitudes de onda. DWDM pone 80–96 canales separados 50–100 GHz.</li>
<li><b>CDMA</b>: todos a la vez y en la misma banda, cada uno con un código ortogonal (Walsh) o pseudoaleatorio. La <b>ganancia de procesado</b> es G<sub>p</sub> = R<sub>chip</sub>/R<sub>b</sub>. 3G (WCDMA, 3,84 Mchip/s) y GPS.</li>
<li><b>OFDM</b>: divide un canal ancho en muchas subportadoras estrechas y <b>ortogonales</b> (separadas 1/T<sub>u</sub>), que se solapan sin interferirse. Se implementa con una IFFT/FFT. Cada subportadora ve un canal casi plano y un <b>prefijo cíclico</b> absorbe los ecos: así se combate el multitrayecto. Wi-Fi, LTE, 5G, DVB-T, ISDB-T, DSL (DMT).</li>
<li><b>OFDMA</b>: OFDM donde grupos de subportadoras se reparten entre usuarios (LTE, 5G, Wi-Fi 6).</li></ul>
<p><b>Acceso aleatorio</b>: ALOHA puro (eficiencia máx. 18,4 %), ALOHA ranurado (36,8 %), <b>CSMA/CD</b> (Ethernet clásica: escucha y detecta colisiones) y <b>CSMA/CA</b> (Wi-Fi: escucha y evita colisiones con esperas aleatorias y RTS/CTS).</p>`,
    formulas: [["E1", "32 × 64 kbit/s = 2,048 Mbit/s"], ["Ganancia de procesado CDMA", "G<sub>p</sub> = R<sub>c</sub> / R<sub>b</sub>"], ["Separación OFDM", "Δf = 1 / T<sub>u</sub>"], ["Eficiencia ALOHA", "S = G·e<sup>−2G</sup> (puro), &nbsp; S = G·e<sup>−G</sup> (ranurado)"]],
    ejemplo: `<p><b>LTE: Δf = 15 kHz.</b> Duración útil del símbolo: 1/15 kHz ≈ 66,7 µs. En 20 MHz hay 1200 subportadoras útiles (100 bloques de 12). El prefijo cíclico normal (~4,7 µs) tolera ecos de ~1,4 km de diferencia de trayecto.</p>`,
    error: "Pensar que en OFDM las subportadoras no se solapan. Sí se solapan en frecuencia; la ortogonalidad hace que en el centro de cada una las demás valgan cero.",
    quiz: [
      { q: "¿Cuántos canales de voz de 64 kbit/s lleva un E1 (útiles)?", o: ["24", "30", "32", "64"], a: 1, d: 2, e: "32 ranuras: 30 de voz + sincronismo + señalización." },
      { q: "OFDM se implementa eficientemente con…", o: ["Filtros analógicos", "La IFFT/FFT", "Un PLL", "Códigos Walsh"], a: 1, d: 2, e: "Modulador = IFFT, demodulador = FFT." },
      { q: "El prefijo cíclico de OFDM sirve para…", o: ["Cifrar", "Absorber ecos del multitrayecto", "Aumentar la tasa", "Sincronizar la red"], a: 1, d: 2, e: "Evita ISI entre símbolos OFDM." },
      { q: "Wi-Fi accede al medio con…", o: ["CSMA/CD", "CSMA/CA", "TDMA fijo", "ALOHA puro"], a: 1, d: 1, e: "En radio no se pueden detectar colisiones: se evitan." },
      { q: "Ganancia de procesado de 3,84 Mchip/s para 12,2 kbit/s:", o: ["≈ 15 dB", "≈ 25 dB", "≈ 35 dB", "≈ 5 dB"], a: 1, d: 3, e: "3,84M/12,2k ≈ 315 → 25 dB." },
      { q: "Eficiencia máxima de ALOHA ranurado:", o: ["18,4 %", "36,8 %", "50 %", "100 %"], a: 1, d: 3, e: "1/e ≈ 36,8 % con G = 1." },
    ],
  },
];
