---
'@robur-ds/wc': patch
---

En `ExerciseRow` y `SessionLog`, si la pantalla no acepta el cambio, la casilla vuelve a lo que dicen
los datos. Antes se quedaba marcada aunque el ejercicio no se hubiera registrado. En `robur-checkbox`, quien escucha `change` ya puede devolver `checked` a su valor anterior.
No tienes que cambiar nada.
