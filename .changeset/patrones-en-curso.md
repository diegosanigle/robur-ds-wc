---
'@robur-ds/wc': patch
---

Los patrones se comportan mejor mientras algo está en curso y en los casos raros:

- `FormLayout`: con `submitting`, el botón de cancelar se deshabilita. Salir no detenía el envío.
- `FormLayout`: Intro envía también desde `Select` y `Checkbox`, como en un formulario nativo.
- `SessionLog`: con `saving`, no emite `day-type-change` ni `exercise-change`. Lo que se ve es lo que se está guardando.
- `Sheet` y `ConfirmSheet`: si la pantalla deja la hoja abierta, cada Escape avisa una sola vez. Antes, a la segunda, se emitía dos veces `close` o `cancel`.
- `ScreenState`: un `message` vacío enseña el texto de siempre, no un hueco.

No tienes que cambiar nada si quitas `submitting` y `saving` al terminar, también cuando el envío falla. Si no
los quitas, la persona no puede cancelar ni corregir.
