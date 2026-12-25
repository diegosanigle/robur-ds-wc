---
'@robur-ds/wc': patch
---

Diez componentes aguantan mejor los casos raros. No tienes que cambiar nada.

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
