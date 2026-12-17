# Telecomall

Sitio web estático e interactivo para aprender **telecomunicaciones** de cero a experto, en español. Sigue el mismo estilo que el proyecto de idiomas *Learningall*: diagnóstico inicial, ruta por fases, práctica con repetición espaciada, tarjetas Leitner, tutor de Claude opcional y progreso guardado en el navegador.

## Qué incluye

| Sección | Qué hace |
|---|---|
| **Diagnóstico** | Test adaptativo de 10 a 14 preguntas: si aciertas, la siguiente es de una fase más avanzada; si fallas, de una más básica. Estima tu nivel (de Principiante a Experto) y la fase por la que empezar. |
| **Ruta** | 6 fases y 29 temas. Cada tema tiene 4 tareas (leer, aprobar el cuestionario, resolver 3 problemas, usar el laboratorio) que se marcan solas. |
| **Temas** | Teoría, fórmulas clave, ejemplo resuelto, error típico, cuestionario (150 preguntas en total) y problemas numéricos. Buscador incluido. |
| **Laboratorio** | 15 simuladores: decibelios, síntesis de Fourier, ruido y SNR, Shannon vs. Nyquist, AM/FM/PM/ASK/FSK/BPSK, muestreo y aliasing, constelaciones con ruido, códigos de línea + Hamming + CRC, fibra óptica, diagramas de antenas y beamforming, balance de radioenlace con zona de Fresnel, calculadora de subredes, Erlang B, reutilización celular y órbitas de satélites. |
| **Práctica** | Repaso de errores (vuelven a los 1, 3, 7, 16 y 35 días), 47 tipos de problemas con valores aleatorios y solución explicada, y simulacro de examen de 20 preguntas con nota por fase e historial. |
| **Tarjetas** | 151 conceptos y siglas del glosario con sistema Leitner (5 cajas), en ambos sentidos. |
| **Tutor** | Conversación con Claude en 5 modos: profesor, examinador, problemas paso a paso, entrevista técnica y resolución de averías. Necesita tu clave de API (se guarda solo en tu navegador). |
| **Recursos** | Cursos, normas, herramientas (Wireshark, GNS3…) y certificaciones. |
| **Ajustes** | Tema claro/oscuro, clave de API, exportar/importar el progreso y borrarlo. |

XP, racha, minutos de estudio, tareas, repasos y tarjetas se guardan en `localStorage`. Funciona sin conexión (PWA con service worker) y se puede instalar en el móvil.

## Temario

1. **Fundamentos**: sistemas de telecomunicación · señales y espectro · decibelios · ruido y SNR · capacidad (Nyquist y Shannon)
2. **Transmisión**: modulación analógica · muestreo y PCM · modulación digital y OFDM · codificación de línea y control de errores · multiplexación y acceso múltiple
3. **Medios y propagación**: par trenzado y coaxial · fibra óptica · antenas · propagación y radioenlaces · espectro y regulación
4. **Redes de datos**: OSI y TCP/IP · Ethernet, switches y VLAN · direccionamiento IP y subredes · enrutamiento · transporte y aplicaciones
5. **Sistemas**: telefonía, tráfico y VoIP · redes de acceso y transporte (xDSL, HFC, GPON, SDH, OTN) · comunicaciones móviles 1G–5G · Wi-Fi, Bluetooth e IoT · satélites
6. **Avanzado**: seguridad · gestión y medidas · SDN, NFV, nube y edge · tendencias (6G, NTN, IA, cuántica)

## Cómo usarlo

```bash
python3 -m http.server 8080   # o: npm start
# abre http://localhost:8080
```

No hay que compilar nada. Para publicarlo, sirve la carpeta en cualquier hosting estático (GitHub Pages incluido: el repositorio ya tiene `.nojekyll`).

## Pruebas

```bash
npm test
```

- `tests/calc.test.mjs`: fórmulas (dB, kTB, Shannon, Carson, FSPL, Fresnel, fibra, subredes, Hamming, CRC, Erlang B, órbitas…).
- `tests/content.test.mjs`: coherencia del contenido y 300 ejecuciones de cada generador de problemas.
- `tests/store.test.mjs`: racha, repaso espaciado, Leitner y simulación de estudiantes en el diagnóstico.

## Estructura

```
index.html            página principal
css/styles.css        estilos (tema claro y oscuro)
js/app.js             interfaz y vistas
js/calc.js            cálculos de telecomunicaciones (funciones puras)
js/labs.js            laboratorios interactivos (canvas)
js/problems.js        generadores de problemas numéricos
js/diag.js            diagnóstico adaptativo
js/store.js           progreso, racha, repaso espaciado y tarjetas
js/claude.js          conexión con la API de Claude (tutor)
js/data/fase1-6.js    contenido de cada fase
js/data/glosario.js   tarjetas del glosario
js/data/index.js      fases, recursos y modos del tutor
sw.js                 funcionamiento sin conexión
CLAUDE.md             instrucciones del proyecto
```

## Añadir contenido

Un tema es un objeto en `js/data/faseN.js`:

```js
{
  id: "mi-tema", titulo: "…", icono: "📡", resumen: "…",
  teoria: [["Subtítulo", "Texto con <b>HTML</b>"], …],
  formulas: [["C = B·log₂(1 + SNR)", "Explicación"], …],
  ejemplo: "…", error: "…",
  lab: "shannon",               // opcional: id de un laboratorio de js/labs.js
  problemas: ["shannon"],       // opcional: ids de generadores de js/problems.js
  quiz: [{ q: "¿…?", o: ["A", "B", "C", "D"], a: 1, why: "Porque…" }, …],
}
```

Después ejecuta `npm test`: comprueba que las respuestas, los laboratorios y los generadores existen.
