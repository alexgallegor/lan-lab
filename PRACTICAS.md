# Prácticas y herramientas
Las herramientas comparten una ficha con id, versión, ilustración SVG original, finalidad, procedimiento, tipos admitidos, precondiciones, errores, comando y práctica. Los instrumentos registran su conexión y lectura en el intento; los útiles de montaje modifican la instalación.

| Herramienta | Acción y cambio observable | Error que se trabaja | Práctica |
|---|---|---|---|
| Pelacables | Elegir extremo y longitud; retirar cubierta y exponer hilos. | Pelado insuficiente para el terminal elegido. | P03 |
| Tijeras de electricista | Alinear y cortar al largo elegido; actualizar longitud y preparación. | Recorte excesivo que impide sujetar la cubierta. | P03 |
| Crimpadora | Insertar clavija preparada y cerrar mordaza compatible; fijar contactos según inserción. | Un hilo que no llega al frente queda abierto. | P03 |
| Herramienta de impacto | Elegir ranura, colocar hilo y orientar cuchilla hacia sobrante; asentar contacto IDC. | Color equivocado deja un mapa erróneo; orientar mal el corte puede seccionar el lado útil. | P04 |
| Guía pasacables | Seleccionar recorrido continuo, introducir guía y tirar del cable. Registrar ruta ocupada y longitud consumida. | Canaletas discontinuas o longitud insuficiente. | P06 |
| Etiquetadora | Elegir extremo o puerto, escribir código y aplicar etiqueta visible en todas las vistas. | Código duplicado en un ámbito donde se exige identificación unívoca. | P07 |
| Tester | Conectar emisor y remoto, elegir perfil y medir. Guardar matriz observable, extremos y revisión. | Remoto sin conectar o informe anterior a la reparación. | P05 |
| Generador de tonos y sonda | Conectar emisor, activar señal y sondear candidatos. Guardar cable localizado y lectura. | Sondear otro cable da ausencia de tono en el modelo simplificado. | P08 |

## Diseño de contenidos
Cada JSON incluye id, versión, título, objetivos, escenario con versión, modos, instrucciones por paso, herramientas permitidas y criterios con ruleId, versión, parámetros, puntos y mensajes de éxito o revisión. Una respuesta de identificación o diagnóstico se registra explícitamente. En guiado se muestra el siguiente paso y se permite explorar. En autónomo se muestran objetivo y materiales. En evaluación se conservan diario y evidencias y se entrega el desglose al cerrar el intento. Los criterios se calculan sobre evidencias distintas y no descuentan intentos exploratorios.

| ID y escenario inicial | Objetivo y secuencia guiada | Reglas propuestas y puntos sobre 10 |
|---|---|---|
| P01 · Mesa con cinco piezas | Localizar equipo de red, panel, roseta, keystone y clavija; seleccionar cada pieza cuando se pida su función. | Cinco asociaciones función–modelo correctas × 2. Selección como herramienta. |
| P02 · Banco equipado | Elegir el útil para pelar, cortar, crimpar, impactar y verificar en cinco situaciones. | Cinco asociaciones tarea–herramienta × 2. La elección se conserva como respuesta. |
| P03 · Cable con extremo libre y clavija | Pelar, ordenar según B, cortar, insertar y crimpar. | Ocho hilos en orden B (4), ocho contactos asentados (4), cubierta sujeta (2). |
| P04 · Roseta abierta | Instalar keystone, seguir leyenda B, impactar y cerrar caja. | Montaje correcto (2), correspondencia en IDC (4), ocho contactos asentados (4). |
| P05 · Cable y remoto separados | Conectar ambas unidades, obtener mapa e interpretar su alcance. | Medición vigente con extremos correctos (4), mapa interpretado (4), identificar límite de la prueba (2). |
| P06 · Aula con dos puestos y armario | Unir canaletas, tender dos horizontales, terminar y enlazar los puestos. | Recorridos continuos (2), horizontales IDC–IDC correctos (2 por puesto), canal físico completo (2 por puesto). |
| P07 · Rack vacío y material etiquetable | Montar panel y switch, enlazar bocas asignadas, etiquetar. | Unidades correctas sin solape (3), correspondencia de puertos (4), códigos coherentes en ambos extremos (3). |
| P08 · Canal con avería sembrada | Localizar cable con tono, medir, formular diagnóstico, reparar y volver a medir con el perfil adecuado. | Cable localizado (2), evidencia inicial (2), diagnóstico compatible (2), reparación verificada (4). |

Ejemplo de un criterio JSON de P05. El registro del motor resuelve el identificador y valida los parámetros. Un criterio incumplido aporta cero y el mensaje indica qué revisar.

```json
{"id":"P05-medicion","ruleId":"medicion.vigente","ruleVersion":1,"params":{"objetivo":"cableDePrueba","perfil":"continuidadCC"},"puntos":4,"exito":"Has comprobado el cable asignado.","revision":"Conecta el remoto al cable asignado y repite la medición."}
```

La nota es la suma de criterios cumplidos. Para ejercicios con varios puestos se instancian criterios por puesto. La puntuación y los escenarios son propuestas docentes para revisión. El resultado JSON incluye la explicación de cada criterio; una futura capa de Moodle podrá traducir ese contrato.
