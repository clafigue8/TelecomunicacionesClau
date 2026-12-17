# TeleClau · Aprende telecomunicaciones

Aplicación web interactiva para aprender **telecomunicaciones de principio a fin**: de las señales y el ruido a 5G, la fibra, las redes IP, los satélites, la seguridad y la regulación. Es un sitio estático (HTML, CSS y JavaScript sin compilar), funciona en el celular, se puede instalar como app y abre sin conexión.

## Qué incluye

| Sección | Qué hace |
|---|---|
| **Inicio** | Saludo, dato curioso del día, siguiente módulo, repasos pendientes, problema del día y progreso por fase con la actividad de las últimas dos semanas. |
| **Temario** | Los 61 temas de las dos apps como tarjetas de colores, una por día (DÍA 1 a DÍA 61), agrupadas por fase y con buscador. Cada tarjeta abre una ficha de consulta: lo esencial, fórmulas, ejemplo resuelto y error típico, con enlaces al módulo, al laboratorio y al tutor. Se puede marcar el día como estudiado e imprimir o guardar en PDF. |
| **Ruta** | 32 módulos en 6 fases. Cada uno trae teoría, fórmulas clave, un ejemplo resuelto, el error típico, un laboratorio relacionado, problemas y un test. Con un 80 % el módulo queda completado. |
| **Diagnóstico** | Test adaptativo de 10 a 18 preguntas (modelo de respuesta al ítem de 3 parámetros) que estima tu nivel: básico, intermedio, avanzado o experto, y te dice qué módulos repasar. |
| **Laboratorio** | 24 simuladores: síntesis de Fourier, decibelios, ruido en cascada (Friis), AM, FM con Bessel, superheterodino, muestreo y aliasing, codificación de línea y diagrama de ojo, constelaciones con ruido, Shannon y BER, Hamming y CRC, OFDM, carta de Smith, arreglos de antenas, presupuesto de radioenlace con Fresnel, presupuesto óptico/GPON, encapsulado, subredes y VLSM, Dijkstra paso a paso, congestión TCP, Erlang B, reuso celular, órbitas satelitales y Diffie-Hellman con SHA-256. |
| **Práctica** | 54 generadores de problemas numéricos con datos nuevos cada vez y solución paso a paso. Repaso espaciado: lo que fallas vuelve a los 1, 2, 4, 8, 16 y 35 días. |
| **Examen** | Simulacro de 20 preguntas sin ayudas, de todo el temario (repartidas entre las 6 fases) o de una sola fase. Nota sobre 10, desglose por fase, revisión de errores e historial. Lo fallado pasa al repaso. |
| **Tarjetas** | 166 términos del glosario con sistema Leitner, en los dos sentidos (término → definición y al revés), filtrables por categoría. |
| **Fórmulas** | Todas las fórmulas del temario con buscador. |
| **Tutor** (opcional) | Claude en 5 modos: profesor, examinador, problemas paso a paso, entrevista técnica de trabajo y resolución de averías, con el contexto del módulo que estudias. |
| **Recursos** | Cursos gratuitos, herramientas (Wireshark, GNU Radio, Packet Tracer, GNS3…), normas (UIT, 3GPP, IETF, CONATEL), certificaciones (CCNA, Network+, CWNA) y libros clásicos. |
| **Ajustes** | Tema claro/oscuro, clave de API, exportar e importar el progreso. |

**Telecomall incluida.** En `telecomall/` está completa la otra versión de la app, creada en paralelo: 29 temas, 15 laboratorios, 150 preguntas y 47 generadores de problemas, con temas propios como par trenzado y coaxial, Wi-Fi y Bluetooth, gestión de redes y tendencias. Se abre desde Inicio o Recursos y guarda su progreso por separado.

XP, racha, módulos completados, repasos y tiempo de estudio se guardan en el `localStorage` del navegador.

## Temario

1. **Fundamentos**: sistemas de comunicación y espectro · señales y Fourier · decibelios · ruido y SNR
2. **Comunicaciones analógicas**: AM · FM y PM · receptores, mezcladores y PLL
3. **Comunicaciones digitales**: muestreo y PCM · banda base · modulación digital · teoría de la información · corrección de errores · multiplexación y acceso múltiple
4. **Medios y RF**: líneas de transmisión · microondas y guías de onda · antenas · propagación y presupuesto de enlace · fibra óptica
5. **Redes**: OSI y TCP/IP · Ethernet, LAN y Wi-Fi · IP y subredes · enrutamiento · TCP y UDP · DNS, web, VoIP y QoS
6. **Sistemas**: telefonía y tráfico · móviles de 1G a 6G · satélites · acceso y banda ancha · radiodifusión y TV digital · IoT, SDN y NFV · seguridad · regulación y espectro

## Probarlo en tu computadora

El sitio usa módulos de JavaScript, así que hay que abrirlo desde un servidor local (con doble clic en `index.html` no funciona):

```bash
python3 -m http.server 8000
```

Después abre <http://localhost:8000>.

## Publicarlo gratis con GitHub Pages

1. En el repositorio, ve a **Settings → Pages**.
2. En **Source**, elige *Deploy from a branch*, la rama con el código y la carpeta `/ (root)`.
3. En uno o dos minutos estará en `https://<tu-usuario>.github.io/TelecomunicacionesClau/`.

En el celular, ábrelo y usa **Compartir → Agregar a inicio** para tenerlo como app.

## Activar el tutor (opcional)

El tutor llama a la API de Claude (modelo `claude-opus-5-5`) directamente desde el navegador:

1. Crea una clave de API en <https://platform.claude.com/>. El uso se cobra en esa cuenta.
2. Abre la app, ve a **Ajustes** y pega la clave.

La clave se guarda solo en el `localStorage` de tu navegador y se envía únicamente a la API de Claude; nunca se sube al repositorio. Todo lo demás funciona sin clave.

## Estructura

```
index.html               página principal
css/styles.css           estilos (tema claro y oscuro)
js/app.js                interfaz: rutas, vistas, progreso, XP, repaso y tutor
js/engine.js             diagnóstico adaptativo, repaso espaciado y racha (lógica pura)
js/dsp.js                matemáticas de telecom: FFT, Bessel, Q, Erlang B, Friis, Hamming, CRC, subredes…
js/labkit.js             controles y gráficos en canvas para los laboratorios
js/labs-a.js, labs-b.js  los 24 laboratorios
js/claude.js             conexión con la API de Claude
js/content/              temario (módulos, preguntas avanzadas), problemas, glosario, datos y recursos
tests/                   pruebas automáticas (tests/telecomall/ prueba la versión incluida)
telecomall/              la app Telecomall completa, independiente
sw.js, manifest.webmanifest   app instalable y sin conexión
```

Para añadir contenido no hace falta compilar nada:

- **Un módulo o preguntas**: edita `js/content/modulos-*.js` (preguntas avanzadas en `temario.js`). Cada pregunta lleva su dificultad `d` de 1 a 4, que usa el diagnóstico.
- **Un problema**: añade un generador en `js/content/problemas.js`; recibe un generador aleatorio y devuelve enunciado, respuesta, tolerancia y solución.
- **Una tarjeta**: añade una fila en `js/content/glosario.js`.

## Pruebas

```bash
npm test
```

Comprueban la integridad del temario (respuestas válidas, laboratorios existentes, HTML equilibrado), que cada generador de problemas acepte su propia respuesta en 60 variantes, los cálculos numéricos (Erlang B, Friis, Bessel, Hamming, CRC, subredes, FFT…) el diagnóstico con estudiantes simulados (acierta el nivel exacto en ~86 % de los casos y nunca se desvía más de uno), y además las pruebas propias de Telecomall.

Las dificultades del diagnóstico están asignadas por criterio docente, no calibradas con datos reales: el resultado orienta, no certifica.
