<!-- GENERADO por scripts/build-specs.mjs desde BarChart.contract.json. No editar a mano. -->
# BarChart

Gráfica de barras en una tarjeta: una cifra por periodo, con su valor encima.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: Barras con su cifra encima y su etiqueta debajo.

## Interacción

- No es interactiva: no responde al pulsar ni al pasar el ratón.

## Contenido límite

- Una barra a cero no se dibuja ni lleva cifra; su etiqueta sí aparece.
- Si todas valen cero, el área queda vacía con las etiquetas debajo.
- Una etiqueta que no cabe bajo su barra se corta con «…».
- Si las cifras no caben sobre sus barras, toda la gráfica pasa a miles o a millones y lo dice bajo el título; la tabla oculta conserva la cifra exacta.

## Errores

- No tiene estado de error.

## Accesibilidad

- Es una figura con nombre: el título visible, repetido en aria-label.
- Los datos están además en una tabla oculta: el lector de pantalla los lee sin depender del dibujo.
- Cada barra lleva su cifra escrita: no hace falta un tooltip.

## Reglas

- Máximo una gráfica o tarjeta inverse por pantalla.
- series secondary solo en la variante inverse: sobre fondo claro no se distingue.
- Las barras empiezan en cero. Una barra a cero es un dato, no un hueco que avisar.
- Entre cuatro y doce barras: con más, las etiquetas no caben.
- El título dice qué se mide y en qué periodo: «Volumen semanal, últimas 12 semanas».
