<!-- GENERADO por scripts/build-specs.mjs desde BottomNav.contract.json. No editar a mano. -->
# BottomNav

Navegación principal entre las secciones de la app.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: Icono y texto apagados.
- **current**: Fondo de página y texto principal: la sección en la que estás.
- **pressed**: Mientras se pulsa, se encoge al 95 %.
- **focus**: Llega con Tab y muestra el contorno de foco del navegador.

## Interacción

- Cada sección es un enlace: al pulsarla, la app va a su dirección.
- Pulsar la sección actual vuelve a la misma dirección.

## Contenido límite

- Las secciones se reparten el ancho, con el mismo hueco entre ellas.
- Un texto largo parte en varias líneas bajo el icono; nunca se corta.

## Errores

- No tiene estado de error.

## Accesibilidad

- Es un <nav> con nombre.
- La sección actual lleva aria-current="page".
- Cada enlace mide al menos 44 × 44 px.
- Los iconos son decorativos: el nombre lo da el texto.

## Reglas

- Entre tres y cinco secciones.
- Cada sección lleva icono y texto: nunca solo icono.
- Se coloca fija en la parte inferior de la pantalla; la posición la pone quien la usa.
- Los iconos son de trazo de 1,5 px y heredan el color del texto.
