# LAN LAB · Banco de trabajo RJ45

Versión de revisión de la rama `banco-rj45`. El banco permite cablear dos clavijas, crimparlas, medir el cable con dos perfiles y recuperar el montaje en el navegador. El botón Exportar descarga la sesión en JSON.

## Probar el banco

Con Node 24, ejecutar `npm ci`, `npm run build` y `node scripts/portable.mjs`. Abrir `dist/Banco_RJ45.html` en Chrome o Edge. El archivo incluye la aplicación y sus recursos. Para desarrollar con Vite, ejecutar `npm run dev`.

1. Seguir la referencia T568B en los dos extremos y crimpar ambas clavijas.
2. Conectar emisor y remoto, seleccionar el tester de continuidad y medir.
3. Sustituir cada clavija. En el pin 2 seleccionar el hilo verde: los hilos de las posiciones 2 y 6 intercambian su lugar. Volver a crimpar ambos extremos.
4. Reconectar y comparar las mediciones de continuidad e integridad de pares. La segunda identifica dos grupos divididos.

La sustitución didáctica conserva los hilos ordenados para permitir su recolocación. Cambiar la referencia A/B solo cambia la guía. El guardado depende del perfil del navegador y de la ubicación del archivo. Al recargar se recuperan el proyecto, el historial y la última lectura; las sondas vuelven a estar desconectadas.

## Pruebas

`npm test` comprueba el motor y las operaciones del banco. El recorrido `node tests/e2e/banco.cjs` usa Playwright 1.62.1 disponible en el entorno de pruebas; en un entorno limpio se puede instalar con `npm install --no-save --package-lock=false playwright@1.62.1` y `npx playwright install chromium`. Se puede indicar un ejecutable con BROWSER_PATH. El recorrido abre el archivo autónomo, monta ambos extremos, compara lecturas, recarga y comprueba el historial.

## Recorrido de revisión
1. Abrir [el boceto del aula](BOCETO.svg) y seguir el enlace H-01 desde el panel hasta la toma.
2. Leer [las decisiones y alternativas](DECISIONS.md) y [las fuentes y licencias](TECHNICAL_REFERENCES.md).
3. Revisar [la arquitectura](ARCHITECTURE.md), [el modelo físico y las pruebas patrón](MODELO.md) y [las prácticas y herramientas](PRACTICAS.md).
4. Resolver los puntos de revisión de [la hoja de ruta](ROADMAP.md). Registrar los acuerdos en DECISIONS.md y el cambio en CHANGELOG.md.
