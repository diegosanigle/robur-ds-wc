---
description: Escribe la nota de cambio (Changesets) de una PR del sistema, con el salto de versión que exige el cambio y un texto para quien consume Robur DS. Úsala antes de abrir una PR que cambie contratos, patrones, tokens o componentes, o cuando check-version falle.
---

# Nota de cambio

Cada PR que cambia algo que usan los productos lleva una nota en `.changeset/`. De esas notas
salen la versión y el registro de cambios que leen los equipos antes de actualizar.

## 1. Qué exige el cambio

1. Ejecuta `node scripts/check-version.mjs`. Dice el salto mínimo (`patch`, `minor` o
   `major`) y, si algo no se puede hacer, por qué (por ejemplo, quitar una prop que no se
   marcó antes como obsoleta). Si hay errores, para y corrígelos: no se arreglan con una nota.
2. Lee el diff de la rama y los contratos que cambian. La nota cuenta lo que cambia para quien
   usa el sistema, no cómo se ha hecho.

## 2. La nota

Crea `.changeset/<nombre-corto-en-kebab>.md`:

```md
---
"@robur-ds/wc": minor
---

Button acepta `icon` para poner un icono delante del texto.
```

- **El tipo** es el que dice `check-version`. Nunca uno menor. Uno mayor solo si la persona
  lo pide con su motivo.
- **El texto**, en español, para un equipo de producto que va a actualizar:
  - Qué cambia, en una o dos frases, con los nombres de piezas y props en código.
  - Qué tiene que hacer quien lo usa, si tiene que hacer algo.
  - Si algo queda obsoleto: qué usar en su lugar y en qué versión desaparece.
  - Si algo desaparece (`major`): qué usar en su lugar, con un ejemplo antes y después.
- Una nota por cambio que se pueda contar por separado. Dos cambios sin relación, dos notas.

## 3. Comprobar

1. Ejecuta `node scripts/check-version.mjs` otra vez: tiene que pasar.
2. Enseña la nota a la persona antes de dar la PR por lista.
