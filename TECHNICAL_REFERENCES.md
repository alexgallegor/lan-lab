# Investigación y procedencia
Consulta documental de repositorios y manuales públicos. Fecha de revisión del proyecto: 03/12/2026. Las prestaciones de los simuladores son las documentadas por sus autores. La auditoría de versiones transitivas corresponderá al primer archivo de bloqueo. Se ha elaborado el boceto con geometría propia.

| Recurso | Funciones y arquitectura observadas | Licencia, uso propuesto y límite |
|---|---|---|
| NetCAD | Aplicación estática React/TypeScript y Vite, flujo de desarrollo con Bun. Plano a escala, trazado ortogonal, ajuste a canaletas, historial, escenarios, auditoría y presupuesto. Serializa la topología. | MIT. Referencia para la interacción y los casos de recorrido. Si se incorpora una utilidad concreta, registrar revisión, procedencia y aviso MIT. Las reglas didácticas del repositorio necesitan contraste independiente. |
| TeleSim 3D | Estaciones para terminación, fibra y diagnóstico. React/JSX, Vite, Zustand, Three.js, React Three Fiber, Drei y Rapier. API Express con MySQL para usuarios e intentos. | Se han localizado avisos de dependencias, sin confirmar permiso general de redistribución para la obra propia. Adoptar la idea de estaciones. Crear modelos, textos y recursos propios. |
| React Konva | Adaptador declarativo de React para el grafo de escena Canvas de Konva. Capas, formas, eventos y arrastre. Depende de Konva y exige alinear las versiones de React/React DOM. | MIT. Incorporar el paquete en fase 1 y comprobar compatibilidad de pares y avisos en las versiones fijadas. |
| React Flow | Editor de diagramas con nodos React, conectores, aristas, desplazamiento y selección. Paquete @xyflow/react, estilos y estado interno con Zustand. | Núcleo MIT. Su modelo encaja en topologías lógicas. Añadirlo ahora duplicaría la gestión de selección y cámara. Revisar por separado cualquier ejemplo Pro. |

Fuentes: [NetCAD](https://github.com/unfantasmaenelsistema/NetCAD) · [Licencia](https://github.com/unfantasmaenelsistema/NetCAD/blob/main/LICENSE) · [TeleSim](https://github.com/rytechx/interactive-telecom-training) · [Avisos de TeleSim](https://github.com/rytechx/interactive-telecom-training/blob/main/docs/THIRD_PARTY_NOTICES.md) · [React Konva](https://github.com/konvajs/react-konva) · [React Flow](https://reactflow.dev/) · [Estado interno de React Flow](https://reactflow.dev/learn/troubleshooting/common-errors).

## Complementos y guías
Los cinco nombres se contrastaron con el inventario de la sesión y la búsqueda en el directorio. Ninguno apareció como coincidencia exacta habilitada o instalable directamente en esta sesión. Las cinco guías públicas sí pudieron consultarse. Se aplican como referencias metodológicas. No se instaló software ni se ejecutaron scripts de esos repositorios.

| Guía pública | Aplicación al proyecto |
|---|---|
| [OpenAI Game Studio](https://github.com/openai/plugins/blob/main/plugins/game-studio/skills/web-game-foundations/SKILL.md) | Separar simulación, acciones, cámara y renderizado. El ciclo de trabajo se cierra al medir y corregir una terminación. |
| [OpenAI Build Web Apps](https://github.com/openai/plugins/blob/main/plugins/build-web-apps/skills/frontend-app-builder/SKILL.md) | Conservar la superficie de edición, densidad y legibilidad del inspector al pasar del boceto a la aplicación. |
| [OpenAI Playwright](https://github.com/openai/skills/blob/main/skills/.curated/playwright/SKILL.md) | Reproducir acciones, capturar el estado visible y guardar trazas ante fallos. La suite del repositorio usará Playwright Test. |
| [Anthropic Frontend Design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) | Derivar el lenguaje visual de un plano técnico y de piezas identificables de taller. |
| [Vercel React Best Practices](https://github.com/vercel-labs/agent-skills/blob/main/skills/react-best-practices/SKILL.md) | Cargar vistas pesadas bajo demanda, suscribir el inspector al elemento seleccionado y medir los redibujados. |

## Cableado e instrumentos
| Fuente | Qué justifica | Uso didáctico |
|---|---|---|
| [Belden, Copper Structured Cabling Design Guide, tabla de pines](https://www.belden.com/-/media/project/belden/catalog-assets/assets/2021/10/30/20/04/174662.pdf#page=28) | Correspondencia de contacto y conductor de T568A/B. | Tabla de ocho pines en MODELO.md. |
| [Leviton, instrucciones de terminación 41108](https://leviton.com/content/dam/leviton/network-solutions/product_documents/instruction_sheet/Instruction%20Sheet%2041108-RG5.pdf) | La colocación en las regletas IDC se lee en la leyenda del modelo. | Asociar cada ranura trasera al pin frontal del fabricante y enseñar la orientación de la pieza. |
| [Fluke Networks, instrumentos de instalación](https://www.flukenetworks.com/expertise/learn-about/cable-installation) y [mapa de hilos en CableIQ](https://www.flukenetworks.com/knowledge-base/cableiq/wire-map-result-red-link-qualified) | Las capacidades dependen del instrumento. Un verificador con función específica puede detectar pares divididos. Verificación, cualificación y certificación tienen alcances diferentes. | Dos perfiles simulados con capacidad declarada. La prueba CC escolar devuelve conectividad; el segundo añade integridad del par. |

La geometría será plana con subidas y reserva introducidas explícitamente. Se omiten retardos, impedancia, NEXT cuantitativo, pérdida de retorno, calidad del contacto bajo carga y propagación del tono por acoplamiento. Los límites de longitud, destrenzado, radios de curvatura y ocupación no serán criterios normativos puntuables hasta documentar edición aplicable, tipo de enlace, cable seleccionado, fuente autorizada y alcance en España. Una guía de fabricante sirve para su producto. Registrar futuras reglas normativas con referencia a UNE-EN/ISO/TIA aplicable y revisión docente.

## Taller pasante 3D
Modelos geométricos propios de referencia didáctica. [Crimpadora Platinum Tools EZ-RJPRO HD y cavidades](https://www.platinumtools.com/upload_doc/1274109344100054_PF_lowresD.pdf). [Manual TRENDnet TC-NT2](https://downloads.trendnet.com/TC-NT2/Manual/UG_TC-NT2.pdf). La geometría ilustra el encaje y el movimiento de las piezas; las cotas y las fuerzas no se han calibrado contra una unidad física.
