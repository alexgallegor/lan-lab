# P06 · Enlace fijo entre una roseta y un panel de parcheo

## Alcance del primer prototipo

Una toma, un tramo de cable fijo y un puerto asignado en un panel de parcheo pasivo. La práctica reutiliza el keystone de P04 y añade las vistas frontal y trasera del panel. Se propone inicialmente un panel didáctico con terminación IDC. La distribución física de las ranuras y la herramienta se confirmarán con la ficha del modelo que se vaya a reproducir.

## Recorrido del alumno

1. **Identificar el enlace.** Localizar la toma y el puerto asignado por sus etiquetas. Girar el panel para identificar ese mismo puerto por detrás.
2. **Tender el cable.** Guiarlo por la canaleta hasta el rack. Dejar holgura para trabajar y presentar el cable sobre el punto de sujeción del panel.
3. **Preparar el extremo del rack.** Retirar la cubierta exterior y separar los pares cerca de la regleta. Leer la leyenda del puerto y conservar el esquema indicado para la roseta. La actividad propone T568B por defecto y admite T568A.
4. **Terminar el puerto.** Pulsar una ranura IDC, elegir el hilo y asentarlo con el filo de la herramienta hacia el sobrante. El banco permite una conexión incorrecta y conserva sus efectos para la comprobación.
5. **Sujetar y etiquetar.** Fijar la cubierta al soporte del panel y asignar a los dos extremos el mismo identificador de enlace.
6. **Medir el enlace fijo.** Conectar el comprobador al frontal del panel y el remoto a la roseta mediante latiguillos comprobados. Leer el mapa de los ocho pines.
7. **Diagnosticar y repetir.** Interpretar el mapa, inspeccionar los dos extremos, corregir la terminación sospechosa y repetir la medida. Para atribuir un fallo a un extremo, contrastar el mapa con la inspección de la regleta.

## Criterios de aceptación

| Caso | Resultado esperado |
|---|---|
| T568A en ambos extremos o T568B en ambos extremos | Mapa directo 1 a 1. |
| Un contacto sin asentar | El mapa muestra el circuito abierto correspondiente. |
| Dos hilos intercambiados en un solo extremo | El mapa muestra las correspondencias alteradas. |
| Tester conectado a un puerto vecino del panel | El comprobador no encuentra el remoto de ese enlace. |
| Etiquetas distintas en los extremos | El criterio de identificación queda pendiente aunque el mapa eléctrico sea correcto. |
| Reparación posterior a la medición | Se conserva la lectura anterior en el historial y se requiere otra para evaluar la reparación. |

El mapa eléctrico y la revisión del montaje se comprobarán por separado. Quedan pendientes el modelo físico de panel y la validación del orden y orientación de su regleta.
