<!-- GENERADO por scripts/build-specs.mjs desde StatCard.contract.json. No editar a mano. -->
# StatCard

Una cifra grande con la etiqueta que dice qué mide.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: La etiqueta en mayúsculas arriba y la cifra grande debajo, con su unidad al lado.

## Interacción

- No es interactiva: no responde al pulsar ni al pasar el ratón.

## Contenido límite

- Una cifra larga no se corta ni se reduce: si no cabe con su unidad, la unidad pasa a la línea siguiente.
- Una etiqueta larga parte en varias líneas.

## Errores

- No tiene estado de error: value llega siempre con una cifra, también «0».

## Accesibilidad

- La cifra y su etiqueta son texto: no dependen del color para entenderse.
- color.data.1 solo cumple contraste como texto grande: no reducir la cifra por debajo de text-h1.
- La unidad es texto pequeño: usa el color de texto secundario, nunca el de la cifra.

## Reglas

- Máximo una StatCard inverse por pantalla.
- series solo tiene efecto en la variante inverse.
- Una cifra a cero es un dato, no un error: nunca en rojo ni con aviso.
- value llega ya formateado, con separadores en español: «2.480», «62,5».
