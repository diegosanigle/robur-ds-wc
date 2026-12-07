<!-- GENERADO por scripts/build-specs.mjs desde ExerciseRow.contract.json. No editar a mano. -->
# ExerciseRow

Fila de un ejercicio dentro de una sesión: se marca como hecho y se registran sus cifras.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: Fondo de superficie y la casilla vacía.
- **completed**: Fondo de acción suave y la casilla marcada; el nombre no se tacha.

## Interacción

- Al marcar o desmarcar la casilla, avisa con el nuevo estado.
- Los campos de registro siguen editables con el ejercicio marcado o sin marcar.

## Contenido límite

- Un nombre largo parte en varias líneas; nunca se corta.
- Sin campos de registro, la fila es solo la casilla.
- Un cuarto campo pasaría a otra fila: por eso el máximo es tres.

## Errores

- Los errores de las cifras los muestra cada Input, en su campo.

## Accesibilidad

- El nombre del ejercicio es la etiqueta de la casilla.
- El estado completado lo dice la casilla, no solo el color de fondo.

## Reglas

- Los campos son Input con numeric, tres como máximo.
- Completado cambia el fondo y no tacha el texto.
- Un ejercicio sin completar no se marca como fallo: no hay objetivos que cumplir.
