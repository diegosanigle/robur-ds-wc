---
"@robur-ds/wc": patch
---

El validador (y `validate_code` del MCP) propone el token más cercano a un color o una medida escritos a mano, con su variable. Si no hay ninguno parecido, pide proponer uno nuevo; nunca lo da por bueno. `get_tokens` no cambia; `mcp/data.json` añade el valor de cada token por tema y los pasos de la escala.
