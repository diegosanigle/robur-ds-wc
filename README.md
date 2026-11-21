# Robur DS (Web Components)

Design System agéntico de Robur, escrito como Web Components con Lit. Es el mismo sistema
que [robur-ds-react](https://github.com/diegosanigle/robur-ds-react): mismos tokens, mismos
contratos y mismos componentes, construidos de forma nativa como etiquetas `<robur-*>` con
Shadow DOM y CSS propio, sin Tailwind.

```bash
npm install
npm run storybook
```

Storybook: https://diegosanigle.github.io/robur-ds-wc/
Documentación: https://diegosanigle.github.io/robur-ds-wc/docs/

Figma: https://www.figma.com/design/lTMwgNScwy7MEq8CaafRGC (la misma librería que el resto de tecnologías)

Estado: tokens en dos temas como variables CSS, 11 componentes y 3 patrones con contrato,
reglas y skills para agentes, documentación generada, un MCP, evals y métricas, y
comprobaciones de contraste, contratos (props, eventos, slots y CSS), patrones, paridad con
Figma, uso y accesibilidad en `npm test`.

Los tokens (`tokens/`), los contratos (`*.contract.json` y `*.pattern.json`), `evals/cases.json` y `figma/library.json` no se editan aquí: se cambian en `robur-ds-react` y se copian.

## Usar los componentes

```html
<link rel="stylesheet" href="tokens.css" />
<script type="module">
  import 'robur-ds'
</script>

<robur-button variant="secondary">Cancelar</robur-button>
<robur-input label="Peso (kg)" numeric></robur-input>
```

`tokens.css` se carga una vez en la página: sus variables atraviesan el Shadow DOM de cada
componente.

## Usar el sistema desde otro proyecto

Añade el MCP a la configuración de tu agente (en Claude Code, un fichero `.mcp.json` en la raíz del proyecto):

```json
{
  "mcpServers": {
    "robur-ds": { "command": "npx", "args": ["-y", "github:diegosanigle/robur-ds-wc"] }
  }
}
```

El agente tendrá cinco herramientas: `get_catalog`, `get_component`, `get_tokens`, `get_text_on` y `validate_code`.

## Usar el sistema por URL

El mismo MCP está publicado en Vercel, sin instalar nada: `https://robur-ds-wc.vercel.app/mcp`.

En Claude Code:

```bash
claude mcp add --transport http robur-ds https://robur-ds-wc.vercel.app/mcp
```

O en `.mcp.json`:

```json
{
  "mcpServers": {
    "robur-ds": { "type": "http", "url": "https://robur-ds-wc.vercel.app/mcp" }
  }
}
```

Es público y tiene un límite de peticiones por IP. La función está en `api/mcp.mjs`: si el proyecto de Vercel tiene la variable `MCP_TOKEN`, exige la cabecera `Authorization: Bearer <token>`. `npm run mcp:remote` comprueba las dos formas sin desplegar.
