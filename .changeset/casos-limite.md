---
"@robur-ds/wc": patch
---

Corrige `Button`, `Input` y `Select` en casos límite. No tienes que cambiar nada.

- `Button` conserva el foco al pasar a `loading`. Mientras carga sigue sin admitir
  clics ni enviar el formulario.
- Una palabra muy larga, sin espacios, parte en líneas en `Button` y en las etiquetas y mensajes de
  `Input` y `Select`. Antes se salía de la pantalla en un móvil.
