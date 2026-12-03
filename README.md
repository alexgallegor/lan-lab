# LAN LAB · Fase 0
Propuesta de arquitectura para revisión docente | 3 de diciembre de 2026

El alumnado montará una instalación de cobre desde la mesa del aula hasta el rack. Podrá preparar un extremo, colocar los hilos, terminar un conector, comprobar el enlace y justificar una reparación. El proyecto inicial contiene documentación y un boceto estático. La revisión de esta arquitectura precede al desarrollo.

## Recorrido de revisión
1. Abrir [el boceto del aula](BOCETO.svg) y seguir el enlace H-01 desde el panel hasta la toma.
2. Leer [las decisiones y alternativas](DECISIONS.md) y [las fuentes y licencias](TECHNICAL_REFERENCES.md).
3. Revisar [la arquitectura](ARCHITECTURE.md), [el modelo físico y las pruebas patrón](MODELO.md) y [las prácticas y herramientas](PRACTICAS.md).
4. Resolver los puntos de revisión de [la hoja de ruta](ROADMAP.md). Registrar los acuerdos en DECISIONS.md y el cambio en CHANGELOG.md.

El primer incremento propuesto será un banco pequeño con un cable y dos extremos. Su prueba decisiva será distinguir lo que ha construido el alumno de lo que puede observar con el instrumento elegido. Plano, rack y prácticas de aula se incorporarán sobre ese mismo modelo.

## Primer incremento de la fase 1
En Node 24, ejecutar npm test para comprobar el mapa de un cable pasivo con dos clavijas. El perfil de continuidad y el perfil de pares producen lecturas distintas ante un par dividido. Quedan pendientes el banco interactivo y el motor de canal completo.
