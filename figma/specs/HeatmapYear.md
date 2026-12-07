<!-- GENERADO por scripts/build-specs.mjs desde HeatmapYear.contract.json. No editar a mano. -->
# HeatmapYear

El heatmap anual: una celda por semana ISO, en rejilla de trece columnas, con su leyenda.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: La rejilla de trece columnas con la leyenda debajo, a la derecha.

## Interacción

- Al pulsar una celda, avisa con su número de semana.
- Sin onWeekSelect, las celdas siguen siendo botones pero no hacen nada.

## Contenido límite

- Con 53 semanas, la última abre una quinta fila con una sola celda.

## Errores

- No tiene estado de error: cada semana llega con su cifra, también con 0.

## Accesibilidad

- La rejilla es un grupo con nombre («Semanas de 2026»).
- Cada celda dice su semana y sus sesiones: el dato no depende del color.
- La leyenda es decorativa para lectores de pantalla, porque cada celda ya da su dato.

## Reglas

- Va dentro de una Card de superficie clara: la escala de color necesita fondo claro para leerse.
- Trece columnas y cuatro de separación: 52 semanas son cuatro filas, y la 53 abre una quinta.
- La leyenda va siempre: «menos», los cinco niveles y «más». Nunca «peor» ni «mejor».
- Los niveles los decide la app con umbrales fijos: una semana no cambia de color porque lleguen semanas mejores.
