<!-- GENERADO por scripts/build-specs.mjs desde Chip.contract.json. No editar a mano. -->
# Chip

Opción compacta que se puede seleccionar.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: Borde y texto apagados: una opción sin elegir.
- **selected**: Fondo oscuro y texto claro: la opción elegida.
- **pressed**: Mientras se pulsa, se encoge al 95 %.
- **focus**: Llega con Tab y muestra el contorno de foco del navegador.
- **disabled**: Al 50 % de opacidad; no responde.

## Interacción

- Al pulsarlo con el dedo, el ratón, Enter o Espacio, avisa a la pantalla; selected lo decide quien lo usa, no el chip.
- En un grupo de selección única, elegir uno quita la selección del anterior: lo hace la pantalla.

## Contenido límite

- Si no cabe en su fila, el texto parte en dos líneas y el chip crece en alto; nunca se corta.

## Errores

- No tiene estado de error.

## Accesibilidad

- Altura mínima de 44 px.
- El estado se anuncia con aria-pressed, no solo con el color.

## Reglas

- Texto de una o dos palabras.
- En un grupo de selección única, solo un chip está selected.
