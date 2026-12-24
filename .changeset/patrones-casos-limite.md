---
"@robur-ds/wc": patch
---

Una palabra muy larga, sin espacios, parte en líneas en `EmptyState`, `ScreenState`, `FormLayout`,
`ConfirmSheet`, `SessionLog`, `Sheet`, `Chip` y `Checkbox`. Antes se salía de la pantalla en un móvil.
No tienes que cambiar nada.

El foco ya no se pierde cuando desaparece el botón que lo tenía. En `Sheet` y `ConfirmSheet`, al
borrar la fila que abrió la hoja, se queda en la lista. En `ScreenState`, al pulsar Reintentar, se
queda en la pantalla.
