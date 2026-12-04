# Fases y criterios de aceptación
| Fase | Entrega prevista | Evidencia necesaria para cerrarla |
|---|---|---|
| 0 · Diseño | Documentos, fuentes, boceto y propuesta de decisiones | Revisión docente del modelo físico, de lo que muestra cada instrumento y de los criterios de prácticas. Documentar acuerdos antes de abrir fase 1. |
| 1 · Núcleo y banco mínimo | Un cable, dos terminaciones, contactos, lectura básica y avanzada; historial y primer guardado | Vitest reproduce todos los fallos simples de MODELO y un corto combinado con un abierto. El caso dividido produce 1:1 y diagnóstico distinto por perfil. Deshacer y rehacer recuperan lecturas coherentes. Playwright completa una terminación desde el banco y conserva el resultado al recargar. |
| 2 · Taller | Catálogo de piezas y herramientas del banco; detalle; P01–P05 en tres modos | Completar y fallar intencionalmente un criterio de cada práctica. Un mal crimpado o un IDC sin asentar modifica la lectura. Confirmar con material real la orientación de todas las vistas. |
| 3 · Aula y rack | Plano, canaletas, despliegue de cable, rack frontal, etiquetado y P06–P07 | Conectar dos puestos del plano a bocas distintas del switch. Eliminar un latiguillo afecta solo a su canal. Ningún hueco U se comparte. Probar zoom, desplazamiento, imán, edición por teclado y continuidad entre vistas. |
| 4 · Diagnóstico y evaluación | P08, tono/sonda, escenarios reproducibles y exportación completa | Dos ejecuciones con los mismos datos dan idéntico desglose. La vista de evaluación oculta defectos internos. Medir, reparar y volver a medir deja dos evidencias distintas. Exportación/importación conserva topología e intento. |
| 5 · Validación de aula y publicación estática | Compilación local de recursos, revisión docente y guía breve | Servir en raíz y subruta sin servicios remotos ni cuentas. Probar perfiles de navegador de aula, fallos de guardado y migración. Revisar capturas del plano, rack, banco y diagnóstico a 1366×768 y 1024×768. Completar P03 y P06 por teclado y ratón. |
| Posterior · Redes lógicas | Ethernet, switching, direccionamiento y VLAN | Diseñar un motor lógico independiente que consuma el estado de los enlaces físicos. Definir aceptación cuando se encargue este bloque. |

## Riesgos y dependencias de aprobación
| Riesgo | Medida y comprobación | Momento |
|---|---|---|
| Vista especular del RJ45 o ranuras IDC inventadas | Docente contrasta ocho pines y leyenda con la pieza del taller, vista frontal y trasera. | Antes de cerrar los SVG de P03/P04 |
| Atribuir certificación a continuidad | Aprobar perfiles y mensajes con el tester del centro. Probar par dividido oculto en CC y visible en perfil avanzado. | Revisión de fase 0 y prueba de fase 1 |
| Falsos positivos en canales compuestos | Casos aislados y canales con dos latiguillos, panel, toma, defectos combinados y desconexiones. | Fases 1 y 3 |
| Arrastre lento o inaccesible en equipos de FP | Propuesta de ensayo: 30 puestos, 60 tramos, arrastre de 5 s; medir percentil 95 de tiempo de fotograma, objetivo inicial ≤33 ms en equipo del centro. Revisar también foco y tamaño de los pines. | Fases 3 y 5 |
| Pérdida de trabajo en perfil temporal o dos pestañas | Exportación JSON, aviso de error de guardado y prueba de escritura concurrente sin sobrescritura silenciosa. | Fases 1 y 5 |
| Cambios de paquetes o de licencia | Fijar versiones compatibles y lockfile, registrar licencias de dependencias y gráficos. Revisar scripts antes de instalación. | Inicio de fase 1 y cada actualización |
| Resultado local modificable | Exportar evidencia y versiones para revisión docente. Para evaluación acreditativa se necesitaría otro modelo de confianza. | Fase 4 |
| Regla normativa o baremo inaplicable al centro | Registrar fuente, edición y condiciones; aprobar perfiles de producto y baremos. | Antes de puntuar esa regla |

**Revisión pendiente.** Confirmar tipo de clavija y keystone, capacidades del tester y si los pesos de P01–P08 reflejan la práctica del módulo. La arquitectura propuesta admite cambiar estos perfiles sin modificar el plano.

## Avance de fase 1
Banco RJ45 disponible para revisión. Verificados siete casos de prueba de Node y el recorrido de montaje, diagnóstico y recuperación con Playwright en Chrome. Pendientes del cierre de fase: cortocircuitos, fallos compuestos y suite Vitest.

El taller de terminación pasante dispone de un recorrido 3D para revisión docente. Queda pendiente el contraste de la geometría con la herramienta física.
