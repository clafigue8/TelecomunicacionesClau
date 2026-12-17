// Índice del contenido: fases, temas, glosario, recursos y situaciones del tutor.
import f1 from "./fase1.js";
import f2 from "./fase2.js";
import f3 from "./fase3.js";
import f4 from "./fase4.js";
import f5 from "./fase5.js";
import f6 from "./fase6.js";
import GLOSARIO from "./glosario.js";

export const FASES = [
  { n: 1, nombre: "Fundamentos", desc: "Señales, decibelios, ruido y los límites de la información.", temas: f1 },
  { n: 2, nombre: "Transmisión", desc: "Modulación, digitalización, codificación y multiplexación.", temas: f2 },
  { n: 3, nombre: "Medios y propagación", desc: "Cobre, fibra, antenas, radioenlaces y espectro.", temas: f3 },
  { n: 4, nombre: "Redes de datos", desc: "Capas, Ethernet, IP, enrutamiento, TCP y aplicaciones.", temas: f4 },
  { n: 5, nombre: "Sistemas", desc: "Telefonía, acceso, móviles, Wi-Fi e IoT, satélite.", temas: f5 },
  { n: 6, nombre: "Avanzado", desc: "Seguridad, operación, redes programables y futuro.", temas: f6 },
];

export const TEMAS = FASES.flatMap((F) => F.temas.map((t) => ({ ...t, fase: F.n })));
export const TEMA = Object.fromEntries(TEMAS.map((t) => [t.id, t]));

/** Tareas de cada tema en el plan. */
export const TAREAS = [
  ["leer", "Leer la teoría y las fórmulas"],
  ["quiz", "Aprobar el cuestionario (≥ 80 %)"],
  ["problemas", "Resolver 3 problemas numéricos"],
  ["lab", "Experimentar en el laboratorio"],
];
export const tareasDe = (t) => TAREAS.filter(([k]) => (k === "lab" ? !!t.lab : k === "problemas" ? !!(t.problemas && t.problemas.length) : true));

export { GLOSARIO };

export const RECURSOS = [
  ["Cursos y libros", [
    ["https://ocw.mit.edu/courses/6-02-introduction-to-eecs-ii-digital-communication-systems-fall-2012/", "MIT OCW 6.02 · Comunicaciones digitales", "Curso completo del MIT con apuntes y problemas (inglés)."],
    ["https://www.coursera.org/learn/telecommunications-networks", "Coursera · redes de telecomunicaciones", "Cursos gratuitos en modo oyente."],
    ["https://www.netacad.com/", "Cisco Networking Academy", "Cursos gratuitos de redes, ciberseguridad e IoT, con simulador Packet Tracer."],
    ["https://book.systemsapproach.org/", "Computer Networks: A Systems Approach", "Libro de redes libre y actualizado (inglés)."],
    ["https://www.sharetechnote.com/", "ShareTechNote", "Explicaciones muy visuales de LTE y 5G."],
  ]],
  ["Normas y organismos", [
    ["https://www.itu.int/es/", "UIT", "Recomendaciones UIT-T y UIT-R, reglamento de radiocomunicaciones."],
    ["https://www.3gpp.org/specifications-technologies", "3GPP", "Especificaciones de GSM a 5G-Advanced."],
    ["https://www.rfc-editor.org/", "RFC Editor (IETF)", "Todos los RFC de los protocolos de Internet."],
    ["https://standards.ieee.org/ieee/802.11/", "IEEE 802", "Ethernet, Wi-Fi y otras normas de redes locales."],
    ["https://avancedigital.mineco.gob.es/espectro/Paginas/cnaf.aspx", "CNAF (España)", "Cuadro Nacional de Atribución de Frecuencias."],
  ]],
  ["Herramientas para practicar", [
    ["https://www.wireshark.org/", "Wireshark", "Captura y analiza los paquetes de tu propia red."],
    ["https://www.gns3.com/", "GNS3", "Emulador de redes con routers y switches reales virtualizados."],
    ["https://www.falstad.com/circuit/", "Falstad Circuit Simulator", "Simula circuitos, filtros y señales en el navegador."],
    ["https://www.subnet-calculator.com/", "Calculadora de subredes", "Para comprobar tus ejercicios de IP."],
    ["https://www.cellmapper.net/", "CellMapper", "Mapa colaborativo de antenas y celdas móviles."],
    ["https://satellitemap.space/", "Satellite Map", "Visualiza constelaciones LEO como Starlink en tiempo real."],
  ]],
  ["Certificaciones", [
    ["https://www.cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccna/index.html", "Cisco CCNA", "La certificación de redes más conocida."],
    ["https://www.comptia.org/certifications/network", "CompTIA Network+", "Certificación neutral de fundamentos de redes."],
    ["https://www.cwnp.com/", "CWNP (CWNA)", "Especialización en redes Wi-Fi."],
  ]],
];

export const SITUACIONES = [
  { id: "profe", nombre: "Profesor: explícame un tema", intro: "¡Hola! Soy tu profesor de telecomunicaciones. ¿Qué tema quieres que te explique? Puedo empezar por lo básico o ir directo a lo avanzado.",
    sys: "Eres un profesor paciente de telecomunicaciones. Explica en español con ejemplos cotidianos, analogías y, cuando ayude, fórmulas con un ejemplo numérico. Termina cada respuesta con una pregunta corta para comprobar que el estudiante lo ha entendido." },
  { id: "examen", nombre: "Examinador: hazme preguntas", intro: "Vamos a repasar. Dime un tema (o «todo») y te haré preguntas de una en una. Te corregiré cada respuesta.",
    sys: "Eres un examinador de telecomunicaciones. Haz una sola pregunta cada vez (conceptual o con un cálculo sencillo), espera la respuesta, corrígela en español explicando el porqué y la puntuación sobre 10, y luego haz la siguiente, ajustando la dificultad." },
  { id: "problemas", nombre: "Resolver problemas paso a paso", intro: "Escribe un problema (de enlaces, subredes, Shannon, fibra, tráfico…) y lo resolvemos juntos paso a paso. No te daré la solución de golpe.",
    sys: "Eres un tutor que guía la resolución de problemas de telecomunicaciones con el método socrático. No des la solución completa de golpe: plantea el primer paso, pide al estudiante que lo calcule, corrige y continúa. Usa unidades y comprueba órdenes de magnitud." },
  { id: "entrevista", nombre: "Entrevista técnica de trabajo", intro: "Buenos días. Soy responsable de ingeniería en un operador de telecomunicaciones. Empecemos: cuéntame qué sabes de redes y en qué área te gustaría trabajar.",
    sys: "Eres un entrevistador técnico de un operador de telecomunicaciones. Haz preguntas de entrevista reales (redes IP, radio, fibra, móviles, resolución de averías), una cada vez. Tras cada respuesta, da en español una breve valoración y un consejo para mejorarla." },
  { id: "averias", nombre: "Resolver una avería (caso práctico)", intro: "Tienes un caso: un cliente de fibra dice que «no tiene Internet». Su ONT tiene la luz LOS en rojo. ¿Qué compruebas primero?",
    sys: "Eres un supervisor de un centro de operaciones de red. Plantea casos prácticos de averías (fibra, Wi-Fi, IP, DNS, móvil) y deja que el estudiante diagnostique paso a paso. Da la información que pida como si fueran los resultados de las pruebas y al final evalúa su metodología." },
];

/** Contexto para el tutor: lista de temas. */
export const INDICE_TEXTO = FASES.map((F) => `Fase ${F.n} (${F.nombre}): ${F.temas.map((t) => t.titulo).join("; ")}`).join("\n");
