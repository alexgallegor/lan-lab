# Arquitectura propuesta
Una aplicación estática carga catálogo y escenarios del mismo origen. Las cinco vistas consultan una sola instalación. Un puerto de un switch representa el extremo de un canal físico. El modelo puede incorporar más adelante el comportamiento Ethernet del equipo sin alterar sus contactos.

## Módulos y estructura prevista
Los documentos de la raíz, MODELO.md, PRACTICAS.md y BOCETO.svg se entregan en fase 0. Las rutas siguientes corresponden a la implementación futura.

| Ruta | Responsabilidad y dependencias permitidas |
|---|---|
| src/domain/ | Identidades, magnitudes, puertos, conductores, terminaciones y proyecto. TypeScript puro. |
| src/engine/ | Comandos atómicos, eventos, construcción y consulta del grafo. Importa dominio. |
| src/rules/ | Registro de predicados puros con versión, parámetros y mensajes. Usa consultas del motor. |
| src/catalog/ | Definiciones técnicas y claves de ilustración. La instancia conserva la versión del modelo. |
| src/tools/ | Perfiles de herramientas, precondiciones y traducción de operaciones a comandos del motor. |
| src/content/ | JSON de actividades, escenarios y textos en español. |
| src/evaluation/ | Rúbrica, evidencia, puntuación y contrato de resultados. Usa el registro de reglas. |
| src/io/ | Esquemas Zod, migraciones, importación y exportación de proyectos y resultados. |
| src/persistence/ | Repositorio IndexedDB y control de revisiones. Recibe documentos validados. |
| src/application/ | Coordina comandos, historial, guardado y selectores Zustand. |
| src/ui/ | Shell DOM, catálogo, inspector, eventos y vistas plano, rack, detalle, banco y diagnóstico. Envía intenciones a application. |
| public/assets/ | SVG locales propios con clave de catálogo, orientación y procedencia. |
| tests/unit/, tests/fixtures/, tests/e2e/, tests/visual/ | Casos eléctricos, datos patrón, flujos Playwright y capturas revisadas. |

## Ejecución de una operación
1. La interfaz convierte «impactar ranura 3» en una petición con herramienta, componente, ranura e hilo. El adaptador resuelve las claves de catálogo.
2. El motor recibe estado y comando, valida disponibilidad, compatibilidad y ocupación. Una operación físicamente imposible devuelve motivo y conserva el estado. Un error realizable, como sentar el hilo equivocado, queda instalado.
3. Una transición aceptada devuelve el nuevo proyecto y eventos con secuencia creciente. Un comando lleva ID estable; repetirlo tras un reintento devuelve el resultado previo. UUID y semilla se asignan al entrar; las reglas evitan reloj, aleatoriedad y DOM.
4. Los contactos afectados invalidan sus mediciones. La aplicación registra la operación y publica el nuevo estado. Una medida guarda revisión física, extremos, perfil y resultado observado. Una medida anterior a una reparación queda marcada como histórica.
5. Cada gesto completo ocupa un paso de historial. Deshacer restaura la instantánea anterior; rehacer reaplica la posterior. Una edición nueva descarta la rama de rehacer. Ambas acciones añaden eventos al diario, que conserva los intentos previos. La rúbrica puntúa el estado vigente y las evidencias compatibles con él.

## Guardado e intercambio
Un guardado escribe proyecto, intento, diario y puntero de historial coherentes en una transacción IndexedDB. Guardar al confirmar el comando, agrupar movimientos de puntero y señalar «guardado» solo tras confirmar la transacción. Comparar la revisión leída con la almacenada dentro de la misma transacción; si otra pestaña escribió, ofrecer recargar o guardar una copia. Si se agota la cuota, mantener la edición en memoria y permitir exportar el JSON.

Importar en memoria, validar versión y tamaño, migrar secuencialmente una copia, validar IDs, referencias, capacidades, rangos y regla registrada; incorporar como proyecto nuevo solo al completar el proceso. Rechazar versiones futuras con explicación. Exportar proyecto y resultado por separado con tipo y versión. Guardar actividad, escenario y motor por versión para reproducir una calificación. Los contenidos importados solo designan reglas registradas mediante parámetros de datos.

## Interfaz
Plano en milímetros, origen superior izquierdo, giro en grados y transformación única mundo/pantalla. Ajustar al punto próximo de la canaleta o a la cuadrícula según la herramienta; resaltar el destino antes de confirmar. El zoom mantiene el punto bajo el cursor. Tabulador abre un inventario DOM equivalente al lienzo; el inspector permite mover por coordenadas, elegir puerto y conectar sin arrastre.

El rack visualiza huecos U y ocupación frontal. El detalle muestra puertos del objeto seleccionado y sus referencias. El banco amplía el extremo, con numeración de pines, orientación y patrones de hilo. Diagnóstico muestra únicamente las lecturas del perfil elegido. En pantallas estrechas catálogo e inspector se alternan sobre el plano; eventos se expanden a petición. El boceto corresponde a un instante de P06.

## Banco de revisión
Las transiciones puras de src/application/banco.ts operan sobre instantáneas de dos clavijas. El adaptador de IndexedDB guarda la sesión y comprueba su revisión en la misma transacción. Las sondas y el patrón de consulta pertenecen a la vista. La última lectura conserva el perfil y la revisión física medidos.

## Taller 3D
La secuencia y el diagnóstico están en src/taller/proceso.ts. La escena Three.js genera geometría propia, recibe el estado y devuelve acciones al controlador React. El taller guarda su historial en IndexedDB separado del banco 2D.
