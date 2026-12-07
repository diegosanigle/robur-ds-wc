<!-- GENERADO por scripts/build-specs.mjs desde ListRow.contract.json. No editar a mano. -->
# ListRow

Una fila de una lista: título, detalle, una cifra opcional y sus acciones.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: Título y detalle a la izquierda, la cifra a la derecha.
- **pressed**: Con onSelect, mientras se pulsa, la fila se encoge un poco (99 %).
- **focus**: Con onSelect, llega con Tab y muestra el contorno de foco del navegador.

## Interacción

- Con onSelect, pulsar la zona del título abre su detalle; sin acciones, lleva una flecha a la derecha.
- Pulsar una acción no abre el detalle.
- Sin onSelect, la fila no responde al pulsar.

## Contenido límite

- Un título o un detalle largos parten en varias líneas; la cifra y las acciones se quedan a la derecha.

## Errores

- No tiene estado de error.

## Accesibilidad

- Es un <li>: quien la usa pone el <ul> alrededor.
- Con onSelect, la zona del título es un botón de al menos 44 px de alto cuyo nombre es el título y el detalle.
- Las acciones son botones aparte, cada uno con su texto.

## Reglas

- Va siempre dentro de una lista (<ul>): las filas se separan con una línea, y la última no la lleva.
- Las acciones son Button con variant text, como mucho dos por fila.
- Borrar desde una fila pide confirmación con ConfirmSheet.
- detail y value llegan ya formateados, con cifras en español.
