<!-- GENERADO por scripts/build-specs.mjs desde Icon.contract.json. No editar a mano. -->
# Icon

Un icono del juego cerrado de Robur, de trazo y del color del texto.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: El trazo, del color del texto que lo rodea.

## Interacción

- No es interactivo: si hay que pulsarlo, va dentro de un Button con texto.

## Contenido límite

- Solo dibuja los iconos del juego, en tamaño sm, md o lg.

## Errores

- No tiene estado de error.

## Accesibilidad

- Sin label es decorativo: lleva aria-hidden y el nombre lo da el texto de al lado.
- Con label es una imagen con nombre (role="img").

## Reglas

- Trazo de 1,5 px, extremos redondeados y sin relleno.
- Hereda el color del texto que lo rodea: nunca lleva un color propio.
- El juego es cerrado: un icono nuevo se propone, no se copia de una librería.
