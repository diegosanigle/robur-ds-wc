<!-- GENERADO por scripts/build-specs.mjs desde LineChart.contract.json. No editar a mano. -->
# LineChart

Gráfica de línea en una tarjeta: cómo cambia una cifra registro a registro.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: Una línea con un punto por registro; el máximo y el mínimo a la derecha, y la primera y la última fecha debajo.

## Interacción

- No es interactiva: no responde al pulsar ni al pasar el ratón.

## Contenido límite

- Con un solo registro, un punto en el centro y una sola fecha.
- Si todos los valores son iguales, la línea queda plana en el centro.
- Sin registros, la tarjeta solo muestra el título.

## Errores

- No tiene estado de error.

## Accesibilidad

- Es una figura con nombre: el título visible, repetido en aria-label.
- Los datos están además en una tabla oculta: el lector de pantalla los lee sin depender del dibujo.

## Reglas

- Máximo una gráfica o tarjeta inverse por pantalla.
- series secondary solo en la variante inverse: sobre fondo claro no se distingue.
- El eje se ajusta a los datos: se escriben el máximo y el mínimo, y la primera y la última fecha.
- El título lleva la unidad: «Press de hombro, peso (kg)».
- Solo cifras registradas, nunca objetivos ni líneas de meta.
