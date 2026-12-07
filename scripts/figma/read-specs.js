// Se ejecuta DENTRO de Figma, con la herramienta use_figma del MCP de Figma.
// Devuelve la foto de las specs de la página «Specs»: el Markdown de cada una y sus
// comentarios. El agente guarda el resultado en figma/specs.json (campo "specs") y después
// ejecuta `npm run check`.
const page = figma.root.children.find((p) => p.name === 'Specs')
if (!page) throw new Error('No hay página «Specs»: escríbelas antes con scripts/figma/write-specs.js')
await figma.setCurrentPageAsync(page)

/** getContent devuelve el documento por partes: se piden todas. */
async function read(specNodeId) {
  let markdown = ''
  let offset = 0
  for (;;) {
    const part = await figma.spec.getContent({ specNodeId, offset })
    markdown += (markdown ? '\n' : '') + part.markdown
    if (!part.hasMore) return markdown
    offset += part.linesReturned
  }
}

const specs = {}
const blocks = page.findAllWithCriteria({ types: ['SPEC_BLOCK'] }).filter((n) => n.specBlockType === 'DOCUMENT')
for (const node of blocks.sort((a, b) => a.name.localeCompare(b.name))) {
  const markdown = await read(node.id)
  const uuids = [...new Set([...markdown.matchAll(/\[comment:([0-9a-f-]+)\]/g)].map((m) => m[1]))]
  const comments = []
  for (const uuid of uuids) {
    const { root, replies } = await figma.spec.comments.getThread({ uuid })
    comments.push({
      uuid,
      author: root.user.handle,
      message: root.message,
      replies: replies.length,
      ...(replies.length ? { lastReply: replies[replies.length - 1].message } : {}),
    })
  }
  specs[node.name] = { id: node.id, markdown, comments }
}
return specs
