<!-- GENERADO por scripts/build-specs.mjs desde Select.contract.json. No editar a mano. -->
# Select

Desplegable para elegir una opción de una lista larga o que cambia.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: Borde de control, fondo de superficie y la flecha a la derecha.
- **focus**: Borde del color de acción y un anillo suave alrededor.
- **error**: Borde y mensaje en el color de peligro.
- **disabled**: Al 50 % de opacidad; no se puede abrir.

## Interacción

- Al pulsarlo se abre la lista del sistema operativo; en el móvil, la suya.
- Al elegir una opción, avisa a la pantalla.

## Contenido límite

- Una opción más larga que el campo no se ve entera con el campo cerrado; en la lista abierta, sí.
- Con placeholder, la primera opción es la vacía y se puede volver a ella.

## Errores

- El campo no valida por sí mismo: el error lo pone y lo quita la pantalla.
- Mientras hay error, el mensaje de error sustituye a la ayuda.

## Accesibilidad

- label es obligatorio y está asociado al campo.
- La ayuda y el error se vinculan con aria-describedby.
- Con error lleva aria-invalid.
- Un error que aparece después se anuncia sin mover el foco.
- La flecha es decorativa: el control ya se anuncia como desplegable.

## Reglas

- Es un <select> nativo: la lista la abre el sistema operativo, también en el móvil.
- La etiqueta dice qué se elige, sin dos puntos al final.
- El placeholder es una invitación en neutro: «Elige un ejercicio», no «Selecciona…».
- El mensaje de error dice cómo arreglarlo: «Elige un ejercicio», no «Campo obligatorio».
