---
description: Lleva a Figma los cambios de tokens o de componentes de Robur DS y comprueba la paridad. Úsala después de cambiar tokens/, un contrato o las props de un componente, o cuando pidan actualizar Figma.
---

# Sincronizar Figma

El código manda. Esta skill lleva a Figma lo que ya está en el repo; nunca trae cambios de Figma.

Archivo: https://www.figma.com/design/lTMwgNScwy7MEq8CaafRGC

**Límite del plan gratuito:** con un asiento View, 20 llamadas al mes al MCP de Figma, también
las de la herramienta que ejecuta código (comprobado el 07-12-2026). Junta el trabajo en pocas
llamadas: las capturas y los datos se devuelven desde ese mismo código.
Solo hay un modo de variables: Figma lleva el tema claro.

## 1. Antes de tocar Figma

Ejecuta `npm test`. Si no pasa, para: no se sincroniza un sistema roto.

## 2. Si cambiaron los tokens

1. Ejecuta `npm run figma:tokens` para obtener el JSON.
2. Ejecuta en el archivo el contenido de `scripts/figma/sync-variables.js`, sustituyendo
   `__TOKENS__` por ese JSON.
3. Enseña el resumen. `created` debe ser el número de tokens nuevos; el resto, `updated`.

## 3. Si cambiaron componentes

1. Lee el contrato del componente, incluido su campo `figma`.
2. Cambia el componente en Figma para que tenga exactamente esas propiedades y valores:
   `enum` y `boolean` son variantes; `string` es una propiedad de texto.
3. Todo color, radio y espaciado va enlazado a una variable; todo texto, a un estilo de texto.
4. Devuelve una captura del componente desde el mismo código y compárala con su story.
5. Si el contrato marca la pieza como obsoleta (`deprecated`), en el mismo código pon al
   principio de la descripción del componente de Figma: «Obsoleto: usa <replacement>.
   Desaparece en la <removeIn>.» (sin sustituto: «Obsoleto. Desaparece en la <removeIn>.»).
   Si deja de estar obsoleta, quita esa frase. No hagas una llamada aparte para esto.

## 4. Foto y comprobación

1. Ejecuta en el archivo `scripts/figma/snapshot.js`.
2. Guarda el resultado en el campo `components` de `figma/library.json` y actualiza `date`.
3. Ejecuta `npm run check`. Si la paridad falla, corrige Figma, no el contrato.
   `check` también regenera y comprueba `figma/code-connect/`.

## 5. Specs de comportamiento

Cada componente tiene en la página «Specs» una spec generada desde su contrato. Diseño puede
haberla tocado: **lee antes de escribir**, o pisarás sus propuestas. Son dos llamadas.

1. Ejecuta en el archivo `scripts/figma/read-specs.js`, guarda el resultado en el campo
   `specs` de `figma/specs.json` y ejecuta `node scripts/check-specs.mjs`. Una diferencia que
   no viene de tu cambio de contrato es una propuesta de diseño: para y sigue
   `/revisar-specs` antes de seguir aquí.
2. Escribe las specs de los componentes que cambiaron: `node scripts/build-specs.mjs --json
   <Nombre>…` (o `npm run figma:specs` para todas) y ejecuta en el archivo
   `scripts/figma/write-specs.js`, sustituyendo `__SPECS__` por esa salida. Si `lostComments`
   no está vacío, dilo: un hilo de diseño ha perdido su texto.
3. El resultado trae la foto en `specs`: guárdala en `figma/specs.json` sin otra llamada.
   `check-specs` debe quedar en verde.

## 6. Code Connect (solo con plan de pago)

Robur está en el plan gratuito, donde Code Connect no está disponible: salta este paso.
Con un plan Organization o Enterprise y `FIGMA_ACCESS_TOKEN` en el entorno, ejecuta
`npm run figma:connect` para publicar los snippets.

## Al terminar

Resume qué cambió en Figma y pega las líneas de paridad y de specs de `npm run check`.
