<!-- GENERADO por scripts/build-specs.mjs desde Checkbox.contract.json. No editar a mano. -->
# Checkbox

Casilla para marcar algo como hecho o activado.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: Casilla vacía con el borde de control.
- **checked**: Casilla rellena con el color de acción y la marca blanca; el texto no se tacha.
- **focus**: Llega con Tab y muestra el contorno de foco del navegador.
- **disabled**: Al 50 % de opacidad; no se puede marcar.

## Interacción

- Cada vez que se marca o se desmarca, avisa a la pantalla con el nuevo estado.

## Contenido límite

- Una etiqueta larga parte en varias líneas, siempre a la derecha de la casilla, que queda centrada en vertical.
- La ayuda va debajo de la etiqueta, también en varias líneas si hace falta.

## Errores

- No tiene estado de error: si guardar la marca falla, lo dice la pantalla.

## Accesibilidad

- label es obligatorio y pulsarlo marca la casilla.
- El nombre de la casilla es solo label; hint se anuncia como descripción.
- La zona pulsable mide al menos 44 px de alto.
- Es un input nativo: funciona con la barra espaciadora.
- El borde de la casilla cumple 3:1 contra su fondo.

## Reglas

- La etiqueta describe el elemento, no la acción: «Flexiones», no «Marcar flexiones».
- Marcado no tacha el texto: tachar sugiere anulación, no logro.
