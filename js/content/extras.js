// Fases, datos curiosos y recursos.
export const FASES = [
  { n: 1, nombre: "Fundamentos", desc: "Señales, espectro, decibelios y ruido: el idioma común de todo lo demás." },
  { n: 2, nombre: "Comunicaciones analógicas", desc: "AM, FM y los receptores que las captan." },
  { n: 3, nombre: "Comunicaciones digitales", desc: "Del muestreo a OFDM: cómo viajan los bits." },
  { n: 4, nombre: "Medios de transmisión y RF", desc: "Líneas, microondas, antenas, propagación y fibra óptica." },
  { n: 5, nombre: "Redes de datos", desc: "Capas, Ethernet, IP, enrutamiento, TCP y servicios." },
  { n: 6, nombre: "Sistemas y servicios", desc: "Telefonía, móviles, satélites, acceso, TV, IoT, seguridad y regulación." },
  { n: 7, nombre: "Redes empresariales", desc: "Switching, Spanning Tree, IPv6, OSPF, servicios, seguridad, Wi-Fi empresarial e IA. Cubre los temas del examen CCNA 200-301 v2.0." },
  { n: 8, nombre: "Ciberseguridad", desc: "De las bases a la práctica: ética, Linux, reconocimiento, criptografía, seguridad web, pruebas de penetración y defensa." },
];

export const DATOS = [
  "El primer cable telegráfico transatlántico (1858) funcionó solo 3 semanas: transmitía menos de una palabra por minuto.",
  "Un solo par de fibras de un cable submarino moderno puede llevar más de 20 Tbit/s.",
  "La señal de GPS llega al suelo con unos −130 dBm: más débil que el ruido térmico. Se recupera gracias a la ganancia de procesado del código.",
  "La Voyager 1 transmite con 23 W desde más de 24 000 millones de km; la Tierra recibe unos 10⁻²¹ W.",
  "Hedy Lamarr, actriz de Hollywood, patentó en 1942 un sistema de salto de frecuencia: un antepasado del espectro ensanchado.",
  "El ruido de fondo de la TV analógica sin señal incluía, en parte, la radiación del Big Bang (fondo cósmico de microondas).",
  "En 2,4 GHz el agua absorbe bien la energía: por eso los hornos de microondas y el Wi-Fi comparten banda (ISM).",
  "Más del 95 % del tráfico internacional de Internet viaja por cables submarinos, no por satélite.",
  "El primer SMS se envió en 1992 y decía «Merry Christmas».",
  "Shannon publicó «Una teoría matemática de la comunicación» en 1948, el mismo año en que se presentó el transistor.",
  "Una antena parabólica de 70 m de la red de espacio profundo de la NASA tiene más de 74 dBi en banda X.",
  "En el código Morse la E, la letra más frecuente en inglés, es un solo punto: las letras frecuentes llevan los códigos más cortos, la misma idea que Huffman.",
  "Los satélites GEO están a la misma altura que si la Tierra tuviera el tamaño de una pelota de baloncesto y el satélite estuviera a unos 67 cm.",
  "La luz en la fibra viaja a unos 200 000 km/s: Tegucigalpa–Miami en línea recta (≈ 1500 km) tardaría ~7,5 ms solo de propagación.",
  "El 5G mmWave puede usar canales de 400 MHz: más que toda la banda de FM, AM y TV analógica juntas.",
  "La primera llamada desde un teléfono móvil la hizo Martin Cooper (Motorola) en 1973; el aparato pesaba 1,1 kg.",
];

export const RECURSOS = [
  { cat: "Cursos gratuitos", items: [
    ["MIT OpenCourseWare", "https://ocw.mit.edu/", "Busca 6.450 (Principios de comunicación digital), 6.02 (Comunicación digital) y 6.013 (Electromagnetismo)."],
    ["Cisco Networking Academy", "https://www.netacad.com/", "Cursos de redes (CCNA) con Packet Tracer; muchos en español y gratuitos."],
    ["NPTEL", "https://nptel.ac.in/", "Cursos completos en video de comunicaciones, antenas, microondas y redes."],
    ["Khan Academy (ondas y electricidad)", "https://es.khanacademy.org/", "Repaso de física: ondas, electricidad y magnetismo."],
  ] },
  { cat: "Herramientas para practicar", items: [
    ["Wireshark", "https://www.wireshark.org/", "Captura y analiza paquetes reales: la mejor forma de ver las capas en acción."],
    ["GNU Radio", "https://www.gnuradio.org/", "Radio definida por software: construye moduladores y receptores con bloques."],
    ["Packet Tracer", "https://www.netacad.com/cisco-packet-tracer", "Simulador de redes Cisco (gratuito con cuenta de NetAcad)."],
    ["ns-3", "https://www.nsnam.org/", "Simulador de redes de investigación (Wi-Fi, LTE, TCP)."],
    ["Octave", "https://octave.org/", "Alternativa libre a MATLAB para señales y comunicaciones."],
    ["GNS3", "https://www.gns3.com/", "Emulador de redes con imágenes reales de routers y switches."],
    ["CellMapper", "https://www.cellmapper.net/", "Mapa colaborativo de antenas y celdas móviles."],
    ["Satellite Map", "https://satellitemap.space/", "Constelaciones LEO como Starlink en tiempo real."],
  ] },
  { cat: "Certificaciones", items: [
    ["Cisco CCNA", "https://www.cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccna/index.html", "La certificación de redes más conocida."],
    ["CompTIA Network+", "https://www.comptia.org/certifications/network", "Certificación neutral de fundamentos de redes."],
    ["CWNP (CWNA)", "https://www.cwnp.com/", "Especialización en redes Wi-Fi."],
  ] },
  { cat: "Normas y organismos", items: [
    ["UIT (ITU)", "https://www.itu.int/", "Recomendaciones UIT-T y UIT-R gratuitas, Reglamento de Radiocomunicaciones."],
    ["3GPP", "https://www.3gpp.org/", "Especificaciones de GSM, LTE y 5G (series 36 y 38)."],
    ["IETF RFC Editor", "https://www.rfc-editor.org/", "Todos los RFC de Internet: IP, TCP, HTTP, DNS…"],
    ["CONATEL Honduras", "https://www.conatel.gob.hn/", "Regulador hondureño: plan de frecuencias, normativa y concesiones."],
  ] },
  { cat: "Referencias de RF y microondas", items: [
    ["Microwaves101", "https://www.microwaves101.com/", "Enciclopedia práctica de microondas, calculadoras y conceptos."],
    ["RF Cafe", "https://www.rfcafe.com/", "Fórmulas, tablas y conversores de RF."],
  ] },
  { cat: "Libros clásicos (biblioteca)", items: [
    ["Tomasi — Sistemas de comunicaciones electrónicas", "", "Muy usado en Latinoamérica para AM, FM, líneas y antenas."],
    ["Haykin — Sistemas de comunicación", "", "Señales, modulación analógica y digital, ruido."],
    ["Proakis y Salehi — Comunicaciones digitales", "", "Referencia avanzada de modulación, detección y codificación."],
    ["Kurose y Ross — Redes de computadoras: un enfoque descendente", "", "El libro de redes por excelencia."],
    ["Pozar — Microwave Engineering", "", "Líneas, carta de Smith, parámetros S y microondas."],
    ["Balanis — Antenna Theory", "", "Teoría de antenas a fondo."],
    ["Rappaport — Wireless Communications", "", "Propagación, celular y sistemas móviles."],
    ["Agrawal — Fiber-Optic Communication Systems", "", "Fibra óptica y sistemas ópticos."],
  ] },
];
