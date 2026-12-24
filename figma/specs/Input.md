<!-- GENERADO por scripts/build-specs.mjs desde Input.contract.json. No editar a mano. -->
# Input

Campo de una línea para escribir texto o una cifra.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: Borde de control y fondo de superficie.
- **focus**: Borde del color de acción y un anillo suave alrededor.
- **error**: Borde y mensaje en el color de peligro.
- **disabled**: Al 50 % de opacidad; no se puede escribir.

## Interacción

- Al pulsar la etiqueta, el foco va al campo.
- Con numeric, el móvil abre el teclado numérico con decimales.

## Contenido límite

- Un texto más largo que el campo se desplaza dentro de él; el campo no crece.
- Una etiqueta o un mensaje largos parten en varias líneas.

## Errores

- El campo no valida por sí mismo: el error lo pone y lo quita la pantalla.
- Mientras hay error, el mensaje de error sustituye a la ayuda.

## Accesibilidad

- label es obligatorio y está asociado al campo.
- La ayuda y el error se vinculan con aria-describedby.
- Con error lleva aria-invalid.
- Un error que aparece después se anuncia sin mover el foco.
- El borde del campo cumple 3:1 contra su fondo.

## Reglas

- La etiqueta dice qué dato se pide, sin dos puntos al final.
- El mensaje de error dice cómo arreglarlo: «Escribe un nombre», no «Campo inválido».
- El placeholder es un ejemplo, nunca la etiqueta.
