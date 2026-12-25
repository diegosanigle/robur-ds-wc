---
'@robur-ds/wc': patch
---

Si la pantalla no acepta el cambio, la casilla de `robur-exercise-row` y `robur-session-log` vuelve a lo que
dicen los datos. Antes se quedaba marcada.

En `robur-input` y `robur-checkbox`, quien escucha `input` o `change` ya puede devolver `value` o `checked` a su
valor anterior, como en un campo nativo. No tienes que cambiar nada.
