# NetLab2.0 · Aprende redes y telecomunicaciones

Aplicación web interactiva para aprender **redes y telecomunicaciones**: de las señales y el ruido a la fibra, 5G y los satélites, y de las redes IP a las redes empresariales (switching, Spanning Tree, IPv6, OSPF, seguridad, Wi-Fi empresarial, automatización e IA). La fase de redes empresariales cubre los temas del examen CCNA 200-301 v2.0, que se aplica desde el 3 de febrero de 2027. Antes se llamaba TeleClau. Es un sitio estático (HTML, CSS y JavaScript sin compilar), funciona en el celular, se puede instalar como app y abre sin conexión.

## Qué incluye

| Sección | Qué hace |
|---|---|
| **Inicio** | Saludo, dato curioso del día, siguiente módulo, repasos pendientes, problema del día y progreso por fase con la actividad de las últimas dos semanas. |
| **Temario (portada)** | Es lo primero que se ve: los 56 temas como tarjetas de colores en 3D, numerados (Tema 1 a Tema 56), agrupados por fase y con buscador, sin plan por días: cada tema se estudia a su ritmo. Arriba hay un botón para seguir con el siguiente tema y accesos directos a los laboratorios. Cada tarjeta abre una ficha de consulta con enlaces al módulo, al laboratorio y al tutor. |
| **Ruta** | 56 módulos en 8 fases. La fase 8, «Ciberseguridad», tiene 8 temas largos (fundamentos y ética, Linux, redes desde la mirada del atacante y del defensor, criptografía, seguridad web I y II, pruebas de penetración y defensa con SOC y respuesta a incidentes). Los 11 temas de redes empresariales (fase 7) traen además una lectura «A fondo» larga, con preguntas «Piensa» que se abren para ver la respuesta, prácticas en el laboratorio y un resumen «Para recordar». Cada módulo trae teoría, un resumen en puntos clave, fórmulas, un ejemplo resuelto, el error típico, laboratorios relacionados, problemas y un test de 8 preguntas que cambia en cada intento. Con un 80 % el módulo queda completado. |
| **Diagnóstico** | Test adaptativo de 10 a 18 preguntas (modelo de respuesta al ítem de 3 parámetros) que estima tu nivel: básico, intermedio, avanzado o experto, y te dice qué módulos repasar. |
| **Laboratorio** | 30 simuladores con pantallas tipo instrumento (fondo de osciloscopio, trazos con brillo, barras y esferas con volumen): **router estilo Cisco IOS** (dos routers y dos PC en una terminal, con rutas estáticas, OSPF, ping y 9 misiones), **switches y VLAN estilo Cisco IOS** (dos switches, un router y cuatro PC con topología dibujada: VLAN, troncales 802.1Q, DTP, Spanning Tree rápido, EtherChannel LACP/PAgP, PortFast, BPDU Guard, port security con portátil intruso, router-on-a-stick, ACL, NAT/PAT hacia Internet y 12 misiones), **reto de banderas en una terminal Linux** (7 banderas: archivos ocultos, find, grep, Base64, sudo y SUID), **seguridad web** (una tienda de práctica con inyección SQL, XSS, IDOR y contraseñas débiles, cada fallo con su defensa y 8 misiones), modulación en el tiempo (AM, FM, PM, ASK, FSK, BPSK, QPSK), disponibilidad en serie y en paralelo, síntesis de Fourier, decibelios, ruido en cascada (Friis), AM, FM con Bessel, superheterodino, muestreo y aliasing, codificación de línea y diagrama de ojo, constelaciones con ruido, Shannon y BER, Hamming y CRC, OFDM, carta de Smith, arreglos de antenas, presupuesto de radioenlace con Fresnel, presupuesto óptico/GPON, encapsulado, subredes y VLSM, Dijkstra paso a paso, congestión TCP, Erlang B, reuso celular, órbitas satelitales y Diffie-Hellman con SHA-256. |
| **Práctica** | 68 generadores de problemas numéricos con datos nuevos cada vez y solución paso a paso. Repaso espaciado: lo que fallas vuelve a los 1, 2, 4, 8, 16 y 35 días. |
| **Examen** | Simulacro de 20 preguntas sin ayudas: de redes por dominios (con el peso de cada dominio en los temas del examen CCNA 200-301 v2.0: 25, 25, 20, 20 y 10 %), de todo el temario o de una sola fase. Nota sobre 10, desglose por fase o por dominio, revisión de errores e historial. Lo fallado pasa al repaso. |
| **Tarjetas** | 259 términos del glosario con sistema Leitner, en los dos sentidos (término → definición y al revés), filtrables por categoría. |
| **Fórmulas** | Todas las fórmulas del temario con buscador. |
| **Tutor** (opcional) | Claude en 5 modos: profesor, examinador, problemas paso a paso, entrevista técnica de trabajo y resolución de averías, con el contexto del módulo que estudias. |
| **Recursos** | Cursos gratuitos, herramientas (Wireshark, GNU Radio, Packet Tracer, GNS3…), normas (UIT, 3GPP, IETF, CONATEL), certificaciones (CCNA, Network+, CWNA) y libros clásicos. |
| **Ajustes** | Tema claro/oscuro, tamaño de la letra (normal, grande o muy grande), clave de API, exportar e importar el progreso. |

**Una sola app.** TeleClau y Telecomall (la versión creada en paralelo) están fusionadas aquí: los temas propios de Telecomall (par trenzado y coaxial, Wi-Fi y Bluetooth, gestión de redes, tendencias), sus preguntas, resúmenes, problemas y términos están dentro de los módulos. La dirección antigua `telecomall/` redirige a esta app, y el XP que tuvieras allí se suma una sola vez.

XP, racha, módulos completados, repasos y tiempo de estudio se guardan en el `localStorage` del navegador.

## Temario

1. **Fundamentos**: sistemas de comunicación y espectro · señales y Fourier · decibelios · ruido y SNR
2. **Comunicaciones analógicas**: AM · FM y PM · receptores, mezcladores y PLL
3. **Comunicaciones digitales**: muestreo y PCM · banda base · modulación digital · teoría de la información · corrección de errores · multiplexación y acceso múltiple
4. **Medios y RF**: par trenzado y coaxial · líneas de transmisión · microondas y guías de onda · antenas · propagación y presupuesto de enlace · fibra óptica
5. **Redes**: OSI y TCP/IP · Wi-Fi, Bluetooth e IoT · routers y switches estilo Cisco IOS · Ethernet, LAN y Wi-Fi · IP y subredes · enrutamiento · TCP y UDP · DNS, web, VoIP y QoS
6. **Sistemas**: telefonía y tráfico · móviles de 1G a 6G · satélites · acceso y banda ancha · radiodifusión y TV digital · IoT, SDN y NFV · seguridad · regulación y espectro · gestión y medidas de red · tendencias (6G, IA, cuántica)
7. **Redes empresariales** (temas del examen CCNA 200-301 v2.0): interfaces, cables y diagnóstico · VLAN, troncales, EtherChannel y puertos de borde · Spanning Tree (Rapid PVST+) · direccionamiento IPv6 · tabla de rutas y rutas estáticas · OSPFv2, OSPFv3, HSRP y VRRP · DHCPv4, DNS y NAT/PAT · ACL, AAA y SSH/SCP/SFTP · VPN IPsec y seguridad de capa 2 · virtualización, Wi-Fi empresarial y clientes · IA, automatización, SNMP y syslog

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
js/labs-a.js, labs-b.js, labs-c.js  los 30 laboratorios
js/ctflab.js, js/weblab.js  motores del reto de banderas y del laboratorio web
js/cli.js                simulador de routers estilo Cisco IOS (lógica pura)
js/switchlab.js          simulador de switches, VLAN, STP, ACL y NAT estilo Cisco IOS (lógica pura)
js/claude.js             conexión con la API de Claude
js/content/              temario (módulos, preguntas avanzadas), problemas, glosario, datos y recursos
                         (fusion.js trae lo que aportó Telecomall)
tests/                   pruebas automáticas
telecomall/              solo redirige a la app única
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

Comprueban la integridad del temario (respuestas válidas, laboratorios existentes, HTML equilibrado), que cada generador de problemas acepte su propia respuesta en 60 variantes, los cálculos numéricos (Erlang B, Friis, Bessel, Hamming, CRC, subredes, FFT…) el diagnóstico con estudiantes simulados (acierta el nivel exacto en ~86 % de los casos y nunca se desvía más de uno), el simulador de routers (las 9 misiones resueltas con comandos, adyacencias OSPF, abreviaturas y errores) y el de switches (las 12 misiones, guardado y recarga, err-disabled y pings bloqueados por ACL), el reto de banderas (las 7 se consiguen con los comandos de las pistas) y el laboratorio web (cada ataque funciona y cada defensa lo cierra).

Las dificultades del diagnóstico están asignadas por criterio docente, no calibradas con datos reales: el resultado orienta, no certifica.

## Marcas

NetLab2.0 es un material de estudio independiente: no está afiliado, patrocinado ni aprobado por Cisco Systems. CCNA y Cisco son marcas de Cisco Systems, Inc., y aquí solo se mencionan para describir qué temas cubre el contenido.

## App de Android (Google Play)

La carpeta `app-android/` empaqueta NetLab2.0 con Capacitor: la app web va completa dentro del APK y funciona sin conexión (salvo el tutor, que necesita Internet).

- **Compilar:** cada cambio en la rama `claude/ccna-2-0` dispara el flujo `.github/workflows/android.yml`, que deja en la rama `android-build` un APK de prueba (`NetLab2.0-prueba.apk`, se instala directo en un Android) y el paquete para Google Play (`NetLab2.0.aab`), con el registro de la compilación.
- **Firma:** el `.aab` sale firmado solo si el repositorio tiene estos secretos de GitHub Actions: `NETLAB_KEYSTORE_BASE64` (el archivo .jks en Base64), `NETLAB_KEYSTORE_PASSWORD`, `NETLAB_KEY_ALIAS` y `NETLAB_KEY_PASSWORD`. La clave de subida nunca se guarda en el repositorio.
- **En tu computadora:** `cd app-android && npm ci && npm run sync`, y luego abre `app-android/android` en Android Studio.
- **Marca:** `assets/brand/` tiene el logo animado (SVG y GIF), el ícono de 512 px y el gráfico destacado de 1024 × 500 para la ficha de Google Play. `assets/brand/index.html` los muestra todos.
