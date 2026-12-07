<!-- GENERADO por scripts/build-specs.mjs desde Tabs.contract.json. No editar a mano. -->
# Tabs

Cambia entre vistas del mismo contenido dentro de una pantalla.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: Texto apagado sobre el fondo del grupo.
- **selected**: Fondo oscuro y texto claro: la pestaña activa.
- **pressed**: Mientras se pulsa, se encoge al 95 %.
- **focus**: Solo la pestaña activa recibe el foco con Tab; muestra el contorno de foco del navegador.

## Interacción

- Al pulsar una pestaña, avisa con su valor; la activa la decide la pantalla.
- El contenido de debajo cambia sin animación.

## Contenido límite

- Todas las pestañas miden lo mismo: una etiqueta larga parte en dos líneas.

## Errores

- No tiene estado de error.

## Accesibilidad

- Usa los roles tablist, tab y tabpanel.
- Las flechas izquierda y derecha cambian de pestaña; Inicio y Fin van a la primera y a la última.
- Solo la pestaña activa entra en el orden de tabulación.
- Altura mínima de 44 px.

## Reglas

- Entre dos y cuatro pestañas, con etiquetas de una palabra.
- Siempre hay una pestaña activa.
