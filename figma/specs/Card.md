<!-- GENERADO por scripts/build-specs.mjs desde Card.contract.json. No editar a mano. -->
# Card

Superficie que agrupa contenido relacionado.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: Fondo de superficie, o el oscuro en inverse, sin borde ni sombra.

## Interacción

- No es interactiva: si algo se pulsa, es un Button o una ListRow de dentro.

## Contenido límite

- Crece en alto con su contenido; el ancho lo da su contenedor.
- Vacía solo se vería el fondo: no se usa sin contenido.

## Errores

- No tiene estado de error.

## Accesibilidad

- Es un contenedor sin rol: el orden de lectura es el del contenido.

## Reglas

- Máximo una tarjeta inverse por pantalla.
- Sin sombra ni borde: la jerarquía la dan el color y el tamaño.
- Dentro de una tarjeta inverse, el texto secundario usa text-on-inverse-muted.
