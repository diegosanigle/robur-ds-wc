---
description: Crea un componente nuevo en Robur DS, o añade una variante o una prop a uno existente, empezando por el contrato. Úsala cuando pidan un componente, una variante, una prop o un estado nuevos.
---

# Nuevo componente

Trabaja en dos fases y **para entre una y otra**.

## Antes de empezar

1. Lee `docs/catalogo.md`. Si un componente existente resuelve la necesidad, dilo y no crees nada.
2. Si es una variante o una prop de un componente que ya existe, el procedimiento es el mismo
   sobre sus ficheros.

## Fase 1 — Contrato

1. Lee el contrato de un componente parecido como referencia de formato.
2. Escribe `src/components/<nombre>/<Nombre>.contract.json` (carpeta en kebab-case) con todos los campos: `name`,
   `description`, `useWhen`, `avoidWhen` (cada frase dice qué usar en su lugar), `props`,
   `extends` si hereda de un elemento nativo, `states`, `tokens`, `composes`, `rules`,
   `accessibility`, `behavior` (una frase por estado, y qué pasa al pulsar, con contenido límite y al fallar) y `figma`. En `props`, los eventos se anotan como props función con el
   prefijo `on` en camelCase (`completed-change` es `onCompletedChange`) y el slot como
   `children`. Las propiedades que son atributos del elemento nativo no se anotan.
3. Comprueba que los tokens que necesitas existen en `docs/catalogo.md`. Si falta alguno,
   propónlo aparte: nombre, primitivo en cada tema y parejas de contraste.
4. No inventes reglas de uso. Lo que no sepas, pregúntalo.
5. **Enseña el contrato y espera la aprobación.**

## Fase 2 — Código

1. `<nombre>.ts`: clase `Robur<Nombre>` de Lit, con `@customElement('robur-<nombre>')`,
   Shadow DOM y `static styles` que empiezan por `base`. Props con `@property()`, eventos con
   `@fires` y el slot con `@slot`, cada uno con su comentario de una línea; en el CSS, solo
   `var(--…)` del catálogo. Sigue `.claude/rules/componentes.md` para los atributos nativos,
   los formularios y la caja de la etiqueta. Declara la etiqueta en `HTMLElementTagNameMap`.
2. `<nombre>.stories.ts`: `component: 'robur-<nombre>'`, título `Componentes/<Nombre>`,
   `tags: ['autodocs']`, un `render` con una plantilla `html` de Lit, una story por variante y
   por estado, y una story `Interaccion` si el componente es interactivo. Si tiene foco, una story `Teclado` que lo use con el foco puesto a mano (`userEvent.tab()` no entra en el Shadow DOM) y `userEvent.keyboard()`; `check-stories` lo comprueba. Si es interactivo, también una story `CasosLimite`:
   texto muy largo a 320 px, valores vacíos, doble clic y dónde queda el foco al cambiar de estado. Los tests entran en
   el Shadow DOM con `inside()` de `src/stories/shadow.ts`.
3. `index.ts` y la exportación en `src/index.ts`.
4. Añade el componente a `src/foundations/sampler.ts`, para que se pruebe en los dos temas.
5. Ejecuta `npm test` y `npm run build`. Si algo falla, explica la causa antes de arreglarlo.
   Si el arreglo cambia lo que el componente garantiza, actualiza el contrato.

## Al terminar

- Resume: ficheros creados, tokens añadidos y resultado de los tests.
- Propón revisarlo en una sesión nueva, que intente romperlo sin arreglar nada: quien lo escribe
  repite sus puntos ciegos.
- Recuerda que falta llevarlo a Figma con `/sincronizar-figma`, que escribe también su spec. No lo hagas sin que te lo pidan.
