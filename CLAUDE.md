# Instrucciones del proyecto (NetLab2.0, antes TeleClau + Telecomall)

Este archivo guarda las instrucciones de la dueña del proyecto para que cualquier sesión de Claude las siga. Añade aquí cada instrucción nueva que dé en el chat.

## Encargo original

> «Quiero que me crees un repositorio con temáticas de aprendizaje de telecomunicaciones (todo). La app sea interactiva tipo el proyecto de inglés (la sesión "Método para mejorar inglés a B1/B2").»

- **Temática**: telecomunicaciones completas, de los fundamentos (señales, dB, ruido) a redes, móviles, satélite, seguridad, regulación y tendencias.
- **Estilo**: como el proyecto de inglés de la dueña (`clafigue8/InglesTest`): sitio estático en HTML + CSS + JavaScript sin compilar, todo en español, estética pastel, tema claro y oscuro, progreso en `localStorage`, XP y racha, test inicial, ruta por fases, repaso espaciado, tarjetas Leitner, tutor de Claude opcional con clave de API, recursos y PWA sin conexión.

## Estructura

- La app principal es **TeleClau** (raíz del repositorio).
- Desde el 2026-12-21 hay **una sola app**: Telecomall (creada en paralelo por otra sesión) está fusionada en TeleClau (`js/content/fusion.js`, `modulos-4.js`). `telecomall/` solo redirige a la raíz; no debe volver a existir una segunda copia.

## Reglas de trabajo

- Idioma de la interfaz, del contenido y de los mensajes de commit: **español**.
- Sin dependencias ni compilación: basta un servidor estático (`python3 -m http.server`). Node solo para `npm test`.
- Fórmulas y datos técnicos correctos y verificables; cada cálculo nuevo lleva su prueba en `tests/`.
- Antes de subir cambios: `npm test` y revisar la página en el navegador (escritorio y móvil, claro y oscuro).
- La clave de API de Claude nunca se sube al repositorio: solo se guarda en el navegador.

## Historial de instrucciones

1. 2026-12-17 — Crear el repositorio con todas las temáticas de telecomunicaciones y una app interactiva al estilo del proyecto de inglés.
2. 2026-12-17 — «Ambas»: conservar las dos versiones (TeleClau y Telecomall) en un solo sitio, combinando lo mejor de cada una. Se añadieron a TeleClau el simulacro de examen, los 5 modos del tutor y los recursos de Telecomall, y Telecomall completa en `telecomall/`.
3. 2026-12-17 — «Ponlo en el repositorio telecomunicacionesclau»: la versión combinada va también a la rama principal (`claude/awesome-hawking-069ps8`), que es la que publica GitHub Pages.
4. 2026-12-17 — Un temario visual como una cuadrícula de tarjetas de colores con «DÍA N» (a partir de una imagen de ejemplo), con todos los temas de los dos temarios y fichas para consultarlos en la práctica. Pestaña «Temario».
5. 2026-12-21 — Juntar las dos versiones en una sola app, con lo mejor de ambas «incluido lo de Cisco y routers», sin segunda copia; preguntar antes de quitar o archivar otro repositorio o página publicada (no había otro: Telecomall vivía en `telecomall/`). Mejorar los gráficos para que no parezcan hechos con IA y se vean casi en 3D. Se añadieron 5 módulos (m33–m37, entre ellos routers y switches estilo Cisco IOS), el laboratorio de router con terminal, modulación en el tiempo, disponibilidad y pantallas tipo instrumento.
6. 2026-12-23 — «Primero actualiza a la nueva versión, añade los temas que faltan, que la visualización de la letra y la lectura sea amena»: contenido al temario nuevo del examen CCNA 200-301 v2.0 (vigente desde el 3 de febrero de 2027). Se añadió la fase 7 «Redes empresariales» (m38–m48, `modulos-5.js` y `modulos-6.js`), el mapa de dominios (`js/content/ccna.js`), el simulacro de redes por dominios, 35 términos del glosario, letra más grande y ajustable (Ajustes) y una lectura más aireada.
7. 2026-12-23 — La app cambia de nombre a **NetLab2.0** y su objetivo es aprender redes, no una certificación. No usar el logo de Cisco ni «CCNA» en el nombre o los títulos: CCNA solo puede aparecer para describir qué temas cubre, siempre con el aviso de que la app no está afiliada ni aprobada por Cisco (`AVISO_MARCAS` en `js/content/ccna.js`). La dueña quiere ver los cambios antes de que se publiquen en GitHub Pages.
8. 2026-12-23 — «Agrégale los switch y todo para que se vea pro», el temario «de primera portada sin los días» y «Hazlo extenso a propósito, cada conocimiento cuenta… de forma interactiva y que no aburra». «Integra todo»: se conservan los módulos de telecom junto a los de redes. Se añadió el laboratorio de switches (`js/switchlab.js`, 12 misiones), el temario como página de inicio numerado por temas y lecturas «A fondo» para m38–m48 (`profundiza-1.js` y `profundiza-2.js`) con preguntas «Piensa», prácticas y resúmenes.
9. 2026-12-23 — «Metámosle ciberseguridad», siguiendo la ruta de especialización de una creadora (redes, seguridad web, ciberseguridad desde cero y retos prácticos). «No menciones los cursos que te mostré, solo adapta el temario»: no se nombra ningún curso ni plataforma; el contenido es propio. Se añadió la fase 8 «Ciberseguridad» (`modulos-7.js`, m49–m56), el reto de banderas en Linux (`js/ctflab.js`) y el laboratorio web (`js/weblab.js`). La práctica ofensiva se enseña solo para entornos propios o autorizados.
10. 2026-12-23 — «Empieza el paquete y el logo animado»: logo nuevo (una N de nodos de red con un paquete que la recorre), sin parecer hecho con IA y sin nada de Cisco; íconos para Google Play; app de Android con Capacitor en `app-android/` que compila con GitHub Actions hacia la rama `android-build`. La cuenta de Play Console la abre ella; la clave de subida va solo en secretos de GitHub.
