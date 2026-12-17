# Instrucciones del proyecto (Telecomall)

Este archivo guarda las instrucciones de la dueña del proyecto para que cualquier sesión de Claude las siga. Añade aquí cada instrucción nueva que dé en el chat.

## Encargo original

> «Quiero que me crees un repositorio con temáticas de aprendizaje de telecomunicaciones (todo). La app sea interactiva tipo el proyecto de inglés. Este chat es solo para esta tarea, que ahí se guarden todas las instrucciones.»

- **Temática**: telecomunicaciones completas, desde fundamentos (señales, dB, ruido) hasta redes, móviles, satélite, seguridad y tendencias.
- **Estilo**: igual que el proyecto de inglés de la dueña (`clafigue8/InglesTest`, «Learningall»): sitio estático en HTML + CSS + JavaScript sin compilar, todo en español, estética pastel con degradados, tarjetas redondeadas, tema claro y oscuro, progreso en `localStorage`, XP y racha, test inicial, plan por fases, práctica con repetición espaciada, tarjetas Leitner, tutor de Claude opcional con clave de API, recursos gratuitos y PWA que funciona sin conexión.
- Las instrucciones nuevas se registran en la sección «Historial de instrucciones».

## Reglas de trabajo

- Idioma de la interfaz, del contenido y de los mensajes de commit: **español**.
- Sin dependencias ni paso de compilación: se abre `index.html` con un servidor estático (`python3 -m http.server`). Node solo para las pruebas (`npm test`).
- El contenido vive en `js/data/`; la lógica en `js/`. Para añadir un tema, sigue el formato descrito en `README.md`.
- Las fórmulas y datos técnicos deben ser correctos y verificables; cada cálculo nuevo de `js/calc.js` lleva su prueba en `tests/`.
- Antes de subir cambios: `npm test` y revisar la página en el navegador (escritorio y móvil, claro y oscuro).
- Rama de trabajo de esta sesión: `claude/awesome-hawking-069ps8`.
- La clave de API de Claude nunca se sube al repositorio: solo se guarda en el navegador del usuario.

## Historial de instrucciones

1. 2026-12-17 — Crear el repositorio con todas las temáticas de telecomunicaciones y una app interactiva al estilo del proyecto de inglés. Guardar las instrucciones en este archivo.
