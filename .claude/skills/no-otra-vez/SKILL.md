---
description: Revisa las correcciones apuntadas en docs/correcciones.md, busca las que se repiten y propone dónde debe vivir cada una (comprobación, regla, skill o caso de eval) para no volver a hacerla. Úsala una vez al mes, cuando la persona diga «otra vez lo mismo» o «esto ya te lo dije», o cuando la lista pase de diez pendientes.
---

# No otra vez

Una corrección que se hace dos veces es una regla que falta. Esta skill la convierte en algo
que queda escrito. Propone; decide una persona.

## 1. Leer

1. Lee `docs/correcciones.md`. Solo cuentan las filas con «Dónde acabó» vacío.
2. Agrupa las que son el mismo error con otras palabras. Una fila suelta se queda como está,
   salvo que el error llegara a publicarse.
3. Si no hay ningún grupo, dilo y termina. No busques trabajo.

## 2. Proponer

Para cada grupo, mira primero si ya hay una regla o una comprobación que lo cubra. Si la hay,
el problema es que no se cumple: propón reescribirla o convertirla en comprobación, no añadir otra.

Si no la hay, elige el primer sitio que sirva, en este orden:

1. **Comprobación** (`scripts/`): una máquina puede verlo leyendo ficheros.
2. **Regla por zona** (`.claude/rules/`): solo importa al tocar una parte del repo.
3. **`CLAUDE.md`**: vale en cualquier tarea. Tiene que seguir por debajo de 60 líneas.
4. **Skill** (`.claude/skills/`): son pasos en orden, o un paso que le falta a una que existe.

Además, si el error es usar mal el sistema desde fuera (otra pieza, una prop inventada), propón
un caso en `evals/cases.json`: dice si el arreglo funciona.

Enseña una tabla con el error, cuántas veces, dónde iría y el texto exacto que añadirías.
**Espera la aprobación** de cada fila.

## 3. Aplicar lo aprobado

1. Haz solo los cambios aprobados.
2. Una comprobación nueva se prueba rompiendo a propósito lo que vigila: tiene que fallar, y
   volver a pasar al deshacerlo.
3. En `docs/correcciones.md`, rellena «Dónde acabó» con el fichero. Si la persona dijo que no,
   escribe «No se hace» y el motivo: así no se vuelve a proponer.
4. Ejecuta `npm test`.
