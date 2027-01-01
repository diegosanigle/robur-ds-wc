# @robur-ds/wc

## 1.1.0

### Minor Changes

- [`fbf6014`](https://github.com/diegosanigle/robur-ds-wc/commit/fbf60140ff32f33c9060680ef2d8ef3b90fa6e2a) Thanks [@diegosanigle](https://github.com/diegosanigle)! - Dos variables de movimiento: `--duration-fast` (150 ms) y `--ease-standard`. Las usan los siete componentes
  que se animan, con los mismos valores de antes: nada cambia a la vista.

  El validador marca como error una duración o una curva escrita a mano en el CSS. Cámbiala por estas variables.

  El MCP las enseña en `get_tokens`, en el grupo `motion`.

## 1.0.9

### Patch Changes

- [`5c33199`](https://github.com/diegosanigle/robur-ds-wc/commit/5c331995198704ec29070bfe5c8931c85eb92eb8) Thanks [@diegosanigle](https://github.com/diegosanigle)! - `BarChart`: si las cifras no caben sobre sus barras, toda la gráfica pasa a miles o a millones y lo dice bajo el título («En miles»). El lector de pantalla sigue leyendo la cifra exacta.

## 1.0.8

### Patch Changes

- [`774427d`](https://github.com/diegosanigle/robur-ds-wc/commit/774427d97bb0e215b84a1999c62852a87729c466) Thanks [@diegosanigle](https://github.com/diegosanigle)! - Diez componentes aguantan mejor los casos raros. No tienes que cambiar nada.

  - `Sheet`: pulsar dentro y soltar fuera, como al seleccionar un texto, ya no avisa con `close`.
  - `HeatmapCell`: la semana en curso enseña el foco. Antes se veía igual con el foco que sin él.
  - `Tabs`: todas las pestañas miden lo mismo aunque una etiqueta sea larga; un valor con espacios no deja el
    panel sin nombre; si `value` no es de ninguna, se llega a la primera con Tab; y una flecha con Alt, Ctrl o Cmd
    es del navegador.
  - `ListRow`, `Card`, `StatCard`, `BarChart` y `LineChart`: una palabra muy larga parte en líneas y no se sale.
  - `StatCard`: si la unidad no cabe junto a la cifra, pasa a la línea siguiente.
  - `BottomNav`: un texto de varias líneas queda centrado bajo su icono y no pisa al de al lado.
  - `LineChart`: dos fechas largas ya no se tocan.

  El MCP avisa también cuando una etiqueta cualquiera hace de control: `role="button"`, o `tabindex` con clic.

## 1.0.7

### Patch Changes

- [`af04661`](https://github.com/diegosanigle/robur-ds-wc/commit/af0466109233d639d674ed3e94b87abb87b84f65) Thanks [@diegosanigle](https://github.com/diegosanigle)! - Los patrones se comportan mejor mientras algo está en curso y en los casos raros:

  - `FormLayout`: con `submitting`, el botón de cancelar se deshabilita. Salir no detenía el envío.
  - `FormLayout`: Intro envía también desde `Select` y `Checkbox`, como en un formulario nativo.
  - `SessionLog`: con `saving`, no emite `day-type-change` ni `exercise-change`. Lo que se ve es lo que se está guardando.
  - `Sheet` y `ConfirmSheet`: si la pantalla deja la hoja abierta, cada Escape avisa una sola vez. Antes, a la segunda, se emitía dos veces `close` o `cancel`.
  - `ScreenState`: un `message` vacío enseña el texto de siempre, no un hueco.

  No tienes que cambiar nada si quitas `submitting` y `saving` al terminar, también cuando el envío falla. Si no
  los quitas, la persona no puede cancelar ni corregir.

## 1.0.6

### Patch Changes

- [`4bce000`](https://github.com/diegosanigle/robur-ds-wc/commit/4bce000db0623e6229f8dd7afa5ca3e6c39f7ee6) Thanks [@diegosanigle](https://github.com/diegosanigle)! - Si la pantalla no acepta el cambio, la casilla de `robur-exercise-row` y `robur-session-log` vuelve a lo que
  dicen los datos. Antes se quedaba marcada.

  En `robur-input` y `robur-checkbox`, quien escucha `input` o `change` ya puede devolver `value` o `checked` a su
  valor anterior, como en un campo nativo. No tienes que cambiar nada.

## 1.0.5

### Patch Changes

- [`6385188`](https://github.com/diegosanigle/robur-ds-wc/commit/6385188ec122d50cc913b44aa656012b3d8fb60b) Thanks [@diegosanigle](https://github.com/diegosanigle)! - En `FormLayout`, la tecla Intro ya no envía el formulario otra vez si hay un envío en curso. Antes, con
  `submitting`, solo se bloqueaba el botón.

  Los contratos de `ConfirmSheet` y `FormLayout` dicen dos cosas que faltaban: la hoja se cierra y la
  fila se quita a la vez, y los campos pueden ser también `Select`. No tienes que cambiar nada.

## 1.0.4

### Patch Changes

- [`e42cd0a`](https://github.com/diegosanigle/robur-ds-wc/commit/e42cd0af6c2b8eb1f7f77e6f15d92af6b912dd32) Thanks [@diegosanigle](https://github.com/diegosanigle)! - Una palabra muy larga, sin espacios, parte en líneas en `EmptyState`, `ScreenState`, `FormLayout`,
  `ConfirmSheet`, `SessionLog`, `Sheet`, `Chip` y `Checkbox`. Antes se salía de la pantalla en un móvil.
  No tienes que cambiar nada.

  El foco ya no se pierde cuando desaparece el botón que lo tenía. En `Sheet` y `ConfirmSheet`, al
  borrar la fila que abrió la hoja, se queda en la lista. En `ScreenState`, al pulsar Reintentar, se
  queda en la pantalla.

## 1.0.3

### Patch Changes

- [`1d0a2b6`](https://github.com/diegosanigle/robur-ds-wc/commit/1d0a2b616426d5f2b6a9f5478aa949c8b9de1188) Thanks [@diegosanigle](https://github.com/diegosanigle)! - `Button` ya no dice «Guardando…» al cargar, y se corrigen más casos límite.

  - `Button` con `loading` mantiene su texto. Si quieres que cambie, cambia tú el texto mientras carga.
  - `Button`: en una fila estrecha, una palabra corta como «Cancelar» ya no se parte por la mitad (fallo de la
    1.0.2), y un botón de una línea no se estira hasta el alto del de al lado.
  - `Input` y `Select`: un error que aparece después se anuncia en el lector de pantalla.
  - `Sheet`: Escape emite `close` una sola vez, y la hoja se cierra solo cuando cambias `open`. Si al recibir
    `close` no cambias `open`, ahora la hoja sigue abierta.
  - `ConfirmSheet` no se puede cerrar mientras `loading` está activo.
  - El validador avisa de una etiqueta o un botón vacíos.

## 1.0.2

### Patch Changes

- [`8f1fc55`](https://github.com/diegosanigle/robur-ds-wc/commit/8f1fc5507108404ca414456b65e9be84e069274b) Thanks [@diegosanigle](https://github.com/diegosanigle)! - Corrige `Button`, `Input` y `Select` en casos límite. No tienes que cambiar nada.

  - `Button` conserva el foco al pasar a `loading`. Mientras carga sigue sin admitir
    clics ni enviar el formulario.
  - Una palabra muy larga, sin espacios, parte en líneas en `Button` y en las etiquetas y mensajes de
    `Input` y `Select`. Antes se salía de la pantalla en un móvil.

## 1.0.1

### Patch Changes

- [`51c15c3`](https://github.com/diegosanigle/robur-ds-wc/commit/51c15c38962df365a8e85d21ce67206530eaa586) Thanks [@diegosanigle](https://github.com/diegosanigle)! - El validador (y `validate_code` del MCP) propone el token más cercano a un color o una medida escritos a mano, con su variable. Si no hay ninguno parecido, pide proponer uno nuevo; nunca lo da por bueno. `get_tokens` no cambia; `mcp/data.json` añade el valor de cada token por tema y los pasos de la escala.

## 1.0.0

Primera versión publicada: 18 componentes, 5 patrones, los tokens en `tokens.css` y el MCP
(`robur-ds-mcp`). Desde aquí, cada cambio que afecte a quien consume el sistema queda anotado en
este registro.
