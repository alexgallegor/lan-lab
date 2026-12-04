# LAN LAB · Laboratorios de cableado

La portada abre dos prácticas 3D:

- **Crimpado RJ45** (`#rj45`). Preparación del cable, montaje de una clavija pasante y comprobación con el tester.
- **Roseta IDC** (`#roseta`). Interpretación de la leyenda A/B, terminación del keystone e instalación en canaleta UNEX.

Ambos talleres enlazan de vuelta a la portada. El antiguo enlace `#banco-2d` lleva a la portada.

## Compilación y pruebas

Con Node 24, ejecutar `npm ci`, `npm run build` y `node scripts/portable.mjs`. Abrir `dist/Banco_RJ45.html` para usar la aplicación con sus recursos integrados. Para desarrollar con Vite, ejecutar `npm run dev`.

`npm test` comprueba el motor. Los recorridos `node tests/e2e/taller.cjs` y `node tests/e2e/roseta.cjs` comprueban los talleres en Playwright. Se puede indicar un ejecutable con `BROWSER_PATH`.


## Recorrido de revisión
1. Abrir [el boceto del aula](BOCETO.svg) y seguir el enlace H-01 desde el panel hasta la toma.
2. Leer [las decisiones y alternativas](DECISIONS.md) y [las fuentes y licencias](TECHNICAL_REFERENCES.md).
3. Revisar [la arquitectura](ARCHITECTURE.md), [el modelo físico y las pruebas patrón](MODELO.md) y [las prácticas y herramientas](PRACTICAS.md).
4. Resolver los puntos de revisión de [la hoja de ruta](ROADMAP.md). Registrar los acuerdos en DECISIONS.md y el cambio en CHANGELOG.md.
