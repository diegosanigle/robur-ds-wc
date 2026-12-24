---
'@robur-ds/wc': patch
---

En `FormLayout`, la tecla Intro ya no envía el formulario otra vez si hay un envío en curso. Antes, con
`submitting`, solo se bloqueaba el botón.

Los contratos de `ConfirmSheet` y `FormLayout` dicen dos cosas que faltaban: la hoja se cierra y la
fila se quita a la vez, y los campos pueden ser también `Select`. No tienes que cambiar nada.
