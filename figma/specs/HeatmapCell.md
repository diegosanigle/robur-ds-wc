<!-- GENERADO por scripts/build-specs.mjs desde HeatmapCell.contract.json. No editar a mano. -->
# HeatmapCell

Una semana del heatmap anual. Su color dice cuántas sesiones hubo.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: El color del nivel de la semana, de heat-0 a heat-4; la semana actual, con un contorno.
- **pressed**: Mientras se pulsa, se encoge al 95 %.
- **focus**: Llega con Tab y muestra el contorno de foco del navegador.

## Interacción

- Al pulsarla con el dedo, el ratón, Enter o Espacio, avisa a la pantalla.

## Contenido límite

- Más de cuatro sesiones se ven con el color del nivel 4.
- Una semana de descanso solo lleva el borde discontinuo, aunque tenga sesiones.
- Es cuadrada y su tamaño lo da la rejilla.

## Errores

- No tiene estado de error: sessions llega siempre, también con 0.

## Accesibilidad

- El dato no depende del color: cada celda lo dice en su aria-label («Semana 14, 3 sesiones»).
- Es un botón: al pulsarlo se abre el detalle de la semana en una Sheet.

## Reglas

- Cinco niveles: 0, 1, 2, 3 y más de 3 sesiones.
- Si la app pondera las sesiones, calcula el nivel y lo pasa en level; sessions sigue siendo el número de sesiones que se anuncia.
- Sin borde: la rejilla se ve por el espacio de 4 px entre celdas.
- El descanso se distingue por el borde discontinuo, nunca por un color de la escala.
- Una semana a cero es neutra: nunca roja ni con aviso.
