# Registro de decisiones · 03/12/2026
Estado de las decisiones D01–D07: propuesta adoptada para el diseño, pendiente de revisión antes de implementar.

| ID | Decisión | Razón y consecuencia |
|---|---|---|
| D01 | Desarrollar dominio, herramientas, contenidos y evaluación propios. Reutilizar bibliotecas de interfaz y pruebas. | Un desarrollo íntegramente artesanal duplicaría selección, eventos y renderizado. Una adaptación de NetCAD adelantaría el plano, pero habría que introducir ocho conductores, terminaciones parciales, instrumentos con distinta visibilidad y evidencia por operación. Esas capacidades atraviesan todas las prácticas. |
| D02 | React + TypeScript estricto + Vite. Publicar el directorio de compilación con rutas de recursos relativas. | Instalación estática también bajo un subdirectorio. Node solo en desarrollo y compilación. Recursos empaquetados localmente. |
| D03 | React Konva y Konva en el plano. DOM y SVG originales en inspector, rack y banco. | El plano utiliza coordenadas métricas, varias capas y trazados libres. Los pines y unidades del rack necesitan etiquetas, foco y edición por teclado. React Flow queda como candidato para una futura vista lógica de Ethernet. |
| D04 | Un solo proyecto serializable. Zustand gestiona el acceso de la interfaz y el estado temporal. | Cambiar de vista conserva conectores, cableados y etiquetas. Los objetos Canvas y el zoom quedan fuera de la evaluación. |
| D05 | Grafo por contacto con identidad de par y adaptadores de instrumento. | Permite derivar fallos compuestos y limitar la respuesta de cada tester. La primera versión simula cobre pasivo sin tensión. |
| D06 | JSON versionado, Zod en fronteras, IndexedDB y exportación manual. | Aulas sin cuentas. El fichero de resultados puede entregarse en Moodle como evidencia docente. Una calificación calculada en el cliente es editable fuera de la aplicación. |
| D07 | Vitest en el núcleo y Playwright sobre la compilación estática. | Los casos eléctricos se reproducen sin cargar un navegador. Las pruebas de interacción cubren el funcionamiento real de las cinco vistas. |

## Opciones para revisión
Se propone un conector modular 8P8C convencional y un keystone de impacto con leyenda A/B. Confirmar modelos disponibles en el taller, perfil del comprobador y ponderaciones de las prácticas. Una roseta con módulo sin herramienta requerirá otra estrategia de terminación. Seleccionar licencias de los materiales propios antes de su publicación.

## Aprobación de fase 0
El 03/12/2026 se aprueba la arquitectura y el inicio de la fase 1 en rama independiente. Se prevé una vista 3D futura con puertos orientados respecto de la pieza. GitHub Pages alojará las versiones aprobadas.

Para la primera comprobación del núcleo se usa el ejecutor integrado de Node 24. Las suites de integración de Vitest y Playwright se incorporarán con el banco interactivo.

El banco de revisión usa React, TypeScript estricto, Vite, Zod e IndexedDB. Su sesión cabe en el controlador React del banco; la integración con Zustand se reserva para el estado compartido con otras vistas. La entrega HTML autónoma se genera desde la compilación de Vite.

## Taller 3D de terminación pasante
Se añade Three.js al banco para representar pares helicoidales, clavija transparente, crimpadora articulada y emisor/remoto. Los modelos propios toman como referencia la Platinum Tools EZ-RJPRO HD 100054C azul y su clavija pasante EZ-RJ45 Cat 6+ 100010C y el TC-NT2. La interacción prioriza el gesto, admite errores de montaje y reserva el diagnóstico para después de la lectura. Se conserva el banco de análisis anterior.
