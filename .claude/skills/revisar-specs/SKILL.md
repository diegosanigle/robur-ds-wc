---
description: Lee en Figma lo que diseño ha cambiado o comentado en las specs de comportamiento y lo convierte en propuestas de cambio de contrato. Úsala cuando pidan revisar las specs, cuando check-specs falle o cuando diseño avise de que ha tocado una spec.
---

# Revisar specs

Diseño escribe propuestas; el contrato decide. Nada de Figma entra en el contrato sin que una
persona lo acepte.

Archivo: https://www.figma.com/design/lTMwgNScwy7MEq8CaafRGC, página «Specs». Con un asiento
View, cada llamada al MCP de Figma cuenta para el límite de 20 al mes: una revisión son dos
llamadas, la foto y la respuesta. No hagas otras.

## 1. La foto

1. Ejecuta en el archivo `scripts/figma/read-specs.js`.
2. Guarda el resultado en el campo `specs` de `figma/specs.json` y actualiza `date`.
3. Ejecuta `node scripts/check-specs.mjs`. Si no hay diferencias ni comentarios sin
   respuesta, dilo y termina.

## 2. Una propuesta por diferencia

Cada diferencia trae su componente, su sección y su campo del contrato. Para cada una:

1. Mira si es una spec sin regenerar: si el texto de Figma es el que tenía el contrato antes
   (`git log -p` del contrato), no es una propuesta. Regenera esa spec (paso 4) y sigue.
2. Si no, es una propuesta de diseño. Escríbela así:
   - **Qué cambia:** el campo, lo que dice ahora y lo que propone Figma.
   - **Qué más cambia:** código, stories, tests, el componente de Figma y otras piezas que
     lo usen.
   - **Choques:** reglas de `CLAUDE.md` o de `.claude/rules/` que rompe, y si el código
     puede cumplirla.
3. Un comentario sin edición es una pregunta o una propuesta: léelo con su texto anclado y
   trátalo igual.

**Enseña las propuestas y espera.** La persona decide cuál se acepta, cuál se rechaza y cuál
se habla antes con diseño.

## 3. Si se acepta

1. Cambia el contrato y, en el mismo cambio, el código, las stories y los tests, como en la
   fase 2 de `/nuevo-componente`.
2. `npm test` y `npm run build` en verde.
3. Si cambia lo que se ve, lleva el componente a Figma con `/sincronizar-figma`.

## 4. Regenera y responde, en una sola llamada

1. Ejecuta en el archivo `scripts/figma/write-specs.js` con las specs de los componentes
   tocados (`node scripts/build-specs.mjs --json <Nombre>`) y, en `REPLIES`, una respuesta
   por hilo: qué se decidió y por qué, en una o dos frases, firmada con «— Claude» (sale con
   la cuenta de quien te usa). Si se aceptó, la spec ya dice lo mismo que el contrato y no
   cambia; si se rechazó, vuelve al texto del contrato sin perder los comentarios.
2. El resultado trae la foto en `specs`: guárdala en `figma/specs.json` y ejecuta
   `node scripts/check-specs.mjs`. Debe quedar en verde.
3. Si una propuesta no tenía comentario y hay que avisar a diseño, crea uno anclado al texto
   (`figma.spec.comments.create`). Cuesta otra llamada: no lo hagas en la misma que edita,
   porque el ancla aún no existe.

## Al terminar

Resume qué propuestas se aceptaron, cuáles no y qué cambió en el código.
