<!-- GENERADO por scripts/build-specs.mjs desde Sheet.contract.json. No editar a mano. -->
# Sheet

Hoja modal anclada abajo para un detalle o una tarea corta.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **closed**: No se ve ni ocupa sitio.
- **open**: Anclada abajo, sobre un fondo oscurecido; el resto de la pantalla no responde.

## Interacción

- Al abrirse, el foco va al botón Cerrar.
- Cerrar, Escape o tocar fuera avisan a la pantalla una vez; es la pantalla la que la cierra.
- Aparece y desaparece sin animación.

## Contenido límite

- Un contenido más alto que la pantalla se desplaza dentro de la hoja.
- Un título largo parte en varias líneas; el botón Cerrar sigue a su derecha.

## Errores

- No tiene estado de error: si algo falla, lo dice su contenido.

## Accesibilidad

- Es un <dialog> modal: el foco queda dentro mientras está abierta.
- Se cierra con Escape, con el botón Cerrar y tocando fuera.
- Al cerrar, el foco vuelve al elemento que la abrió.
- title es obligatorio y da nombre al diálogo.

## Reglas

- Siempre anclada abajo, nunca centrada.
- Una sola hoja abierta a la vez.
- El título dice qué se está viendo: «Semana 14».
