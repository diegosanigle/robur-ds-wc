# @robur-ds/wc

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
