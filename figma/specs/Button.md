<!-- GENERADO por scripts/build-specs.mjs desde Button.contract.json. No editar a mano. -->
# Button

Lanza una acción: guardar, cancelar, borrar.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: Lista para pulsar.
- **pressed**: Mientras se pulsa, se encoge un poco (98 %).
- **focus**: Llega con Tab y muestra el contorno de foco del navegador.
- **disabled**: Al 50 % de opacidad; no responde a clics ni al teclado.
- **loading**: Mantiene su texto, se ve como deshabilitado y no admite clics.

## Interacción

- Al pulsarlo con el dedo, el ratón, Enter o Espacio, lanza su acción una vez.
- No confirma nada por sí mismo: si la acción borra, la pantalla pide confirmación antes.

## Contenido límite

- Un texto largo parte en varias líneas y el botón crece en alto; nunca se corta.
- Sin fullWidth, el ancho lo da el texto.
- En una fila, no se estira hasta el alto del botón de al lado.

## Errores

- No tiene estado de error: si la acción falla, lo dice la pantalla y quita el loading.

## Accesibilidad

- Altura mínima de 44 px.
- Con loading lleva aria-busy y no admite clics.
- El contenido es texto visible: no hay botones de solo icono en la v1.

## Reglas

- Un solo primary por pantalla.
- El texto es un verbo en infinitivo y dice qué pasa: «Guardar sesión», no «Aceptar».
- danger siempre va acompañado de un secondary para cancelar.
- text nunca es la acción principal de una pantalla, y no se usa para borrar sin confirmación.
