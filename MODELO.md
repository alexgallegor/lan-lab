# Contrato de datos y motor eléctrico
Todas las entidades tienen id único y tipo discriminante. Los campos que siguen son el contrato mínimo propuesto. Los objetos con puertos se resuelven por identificador estable, incluso tras renombrar o desplazar la pieza.

| Entidad | Campos y restricciones |
|---|---|
| Proyecto | schemaVersion, id, revision, catalogVersion, componentes, cables, acoplamientos, rutas, montajes y defectos. Coordenadas enteras en mm. |
| Componente | id, modelId, modelVersion, etiqueta, propiedades tipadas por tipo, estado de instalación, portIds y posición según soporte. Puertos vacíos en elementos pasivos sin interfaz eléctrica. |
| Puerto | id, componentId, tipo mecánico, cara, contactos identificados del 1 al 8 si procede. Ocupación derivada de un único acoplamiento. |
| Cable | id, modelo, función horizontal o latiguillo, categoría declarada, tipo de conductor, longitud disponible, routeId opcional, dos extremos y ocho conductores. Categoría declarada y prestaciones medidas son datos distintos. |
| Conductor | id, cableId, par físico inmutable, marca lisa o blanca con franja, extremos A y B. Exactamente dos hilos por par. |
| Extremo | id, lado, longitud pelada, preparación, terminalId opcional y asignación parcial hilo→ranura. Crimpar o impactar determina qué contactos conducen. |
| Terminación | id, tecnología modular o IDC, pieza y cara, mapa ranura→pin del modelo, hilo por ranura, contacto asentado por hilo, sujeción de cubierta. |
| Acoplamiento | id y dos puertos mecánicamente compatibles. El enchufe conecta pines homólogos al receptáculo. Extraerlo elimina las ocho uniones del acoplamiento. |
| Montaje y ruta | soporteId, objetoId, posición en pared, mesa o U, altura en U; polilínea por vértices, canaletas referenciadas, subidas y reserva en mm. Evitar solapamientos de U. |
| Defecto físico | interrupción en conductor o puente entre dos contactos en un punto del recorrido. Pueden coexistir. Ordenar mal hilos surge del mapa de terminación. |
| Intento y evidencia | attemptId, actividad y versión, escenario/semilla, modo, proyecto, secuencia de comandos, observaciones y respuestas del alumno. Evidencia con objeto y revisión física. |
| Resultado | tipo, versión, actividad, versión de motor y reglas, attemptId, puntos máximos y obtenidos por criterio, evidencia asociada y feedback. Identificador local, sin nombre ni correo obligatorios. |

## Catálogo de partida
| Pieza | Propiedades y uniones |
|---|---|
| Ordenador / impresora de red | Modelos distintos, etiqueta, ubicación y una boca 8P8C para latiguillo. Estado conectado derivado. |
| Switch | Modelo, altura U, bocas frontales numeradas. Cada puerto termina el recorrido físico; el motor nunca puentea entre bocas del switch. |
| Rack | Capacidad en U y posiciones ocupadas. Acepta switch y panel dentro de límites. |
| Patch panel | U y número de bocas. Cada puerto frontal tiene su grupo IDC posterior, con continuidad interna pin a pin según modelo. |
| Roseta RJ45 / keystone | La caja admite un módulo compatible. El keystone aporta boca frontal y regleta IDC trasera. Una caja vacía puede montarse y carece de contactos conductores. |
| Conector RJ45 | Clavija 8P8C con ocho posiciones, orientación y compatibilidad declarada con el cable. Puede estar vacío, preparado o crimpado. |
| Cable UTP / latiguillo | En P06 el horizontal une dos IDC. El latiguillo del taller admite dos clavijas compatibles. Son configuraciones didácticas; los productos reales se seleccionan por ficha. |
| Canaleta / pared / mesa | Polilínea y capacidad del modelo, superficie de montaje o huella del puesto. Admiten anclaje geométrico. Sus superficies carecen de continuidad eléctrica. |

## Correspondencia en cobre
La tabla expresa números de contacto. La vista de cada conector deberá indicar el lado observado y la posición del pin 1. Para IDC usar la leyenda específica de cada regleta.

| Pin | T568A | T568B |
|---|---|---|
| 1 | Blanco/verde | Blanco/naranja |
| 2 | Verde | Naranja |
| 3 | Blanco/naranja | Blanco/verde |
| 4 | Azul | Azul |
| 5 | Blanco/azul | Blanco/azul |
| 6 | Naranja | Verde |
| 7 | Blanco/marrón | Blanco/marrón |
| 8 | Marrón | Marrón |

## Algoritmo y observables
Crear vértices para contactos y extremos de los ocho conductores. Añadir aristas para segmentos intactos, contactos terminados, pares pin frontal–IDC y enchufes acoplados. En un defecto intermedio subdividir el segmento en el punto indicado antes de aplicar interrupciones o puentes. Desde cada pin local recorrer su componente conexa con conjunto de visitados. Devolver los conjuntos de pines locales y remotos alcanzables; conservar relaciones múltiples y fallos simultáneos. Comprobar pertenencia al par físico en cada tramo para los grupos (1,2), (3,6), (4,5), (7,8). Mantener separada esta inspección de la matriz eléctrica.

| Caso patrón | Construcción | Lectura prevista |
|---|---|---|
| Directo | A/A o B/B, ocho contactos asentados | Los ocho pines llegan a su homólogo. El mapa por sí solo no distingue A/A de B/B. |
| Abierto | Interrumpir hilo del pin 4 | Ningún remoto desde 4; los demás conservan su correspondencia. |
| Corto | Puentear 4 y 5 | Desde 4 y 5 se alcanzan ambos remotos en un cable directo intacto. Un corto combinado con un corte puede dar otro mapa. |
| Inversión dentro de par | Intercambiar 1 y 2 en un extremo | 1→2 y 2→1. |
| Pares cruzados | A en un extremo y B en el otro | 1→3, 2→6, 3→1, 6→2; los otros cuatro coinciden. El criterio decide si ese cable responde al encargo. |
| Par dividido | Partir de B/B e intercambiar los hilos de las posiciones 2 y 6 en ambos extremos | Mapa 1:1 completo. Los grupos 1–2 y 3–6 mezclan pares físicos. Solo el perfil con detección de pares informa del defecto. |
| Canal de aula | PC–latiguillo–keystone–horizontal–panel–latiguillo–switch | Ocho caminos de extremo a extremo. Retirar un latiguillo abre el canal y conserva la medición posible del enlace permanente con adaptadores. |

El perfil básico CC presenta la secuencia de pines y una indicación de corto si el perfil lo admite. El perfil avanzado añade «par dividido» a partir del modelo didáctico. Un generador de tonos identifica el cable en el extremo accesible. Ninguno genera un certificado de categoría. Las medidas se realizan sobre cableado pasivo aislado de equipos activos, con unidad remota o adaptador cuando proceda.
