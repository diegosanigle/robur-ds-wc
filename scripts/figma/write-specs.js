// Se ejecuta DENTRO de Figma, con la herramienta use_figma del MCP de Figma.
// Escribe una spec por componente en la página «Specs». Sustituye __SPECS__ por la salida de
// `npm run figma:specs` (o de `node scripts/build-specs.mjs --json Nombre…` para unas pocas).
// - Si la spec no existe, la crea.
// - Si existe y dice otra cosa, cambia solo las líneas distintas con editContent y deja las
//   marcas de comentario alrededor del texto nuevo: los hilos de diseño no se pierden.
// - Responde en los hilos de REPLIES, si los hay.
// - Devuelve la foto, como scripts/figma/read-specs.js: guárdala en figma/specs.json.
// Todo en una sola llamada: en Starter, cada llamada al MCP de Figma cuenta para el límite.
const SPECS = __SPECS__
// Respuestas a hilos de diseño: [{ uuid: '…', message: '… — Claude' }]
const REPLIES = []

let page = figma.root.children.find((p) => p.name === 'Specs')
if (!page) {
  page = figma.createPage()
  page.name = 'Specs'
}
await figma.setCurrentPageAsync(page)

const MARK = /\[comment:([0-9a-f-]+)\]|\[\/comment:[0-9a-f-]+\]/g
// Figma devuelve «\<select>» donde se escribió «<select>»: para comparar, es el mismo texto.
const strip = (line) => line.replace(MARK, '').replace(/\\</g, '<')
const uuidsIn = (line) => [...line.matchAll(/\[comment:([0-9a-f-]+)\]/g)].map((m) => m[1])
/** Pone las marcas de los comentarios alrededor del texto de una línea nueva, sin el «- **estado**: ». */
const wrap = (line, uuids) => {
  const [, prefix, rest] = /^(- (?:\*\*[^*]+\*\*: )?|#+ |)(.*)$/.exec(line)
  return prefix + uuids.map((u) => `[comment:${u}]`).join('') + rest + [...uuids].reverse().map((u) => `[/comment:${u}]`).join('')
}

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

/** Trozos distintos entre las líneas actuales y las nuevas (diferencia por la subsecuencia común más larga). */
function hunks(a, b) {
  const n = a.length
  const m = b.length
  const lcs = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
  const out = []
  let i = 0
  let j = 0
  let current = null
  const flush = () => current && (out.push(current), (current = null))
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) {
      flush()
      i++
      j++
    } else {
      current ??= { i0: i, i1: i, j0: j, j1: j }
      if (j < m && (i === n || lcs[i][j + 1] >= lcs[i + 1][j])) current.j1 = ++j
      else current.i1 = ++i
    }
  }
  flush()
  return out
}

const existing = Object.fromEntries(
  page.findAllWithCriteria({ types: ['SPEC_BLOCK'] }).filter((n) => n.specBlockType === 'DOCUMENT').map((n) => [n.name, n]),
)
const result = { page: page.id, created: [], updated: [], same: [], lostComments: [], ids: {} }
const names = Object.keys(SPECS).sort()

for (const [index, name] of names.entries()) {
  const target = SPECS[name].replace(/\n+$/, '')
  const node = existing[name]
  if (!node) {
    const { specNodeId } = await figma.spec.createOnCanvasAsync({ title: name, content: target })
    const created = await figma.getNodeByIdAsync(specNodeId)
    created.name = name
    created.x = (index % 6) * 950
    created.y = Math.floor(index / 6) * 1200
    result.created.push(name)
    result.ids[name] = specNodeId
    continue
  }
  result.ids[name] = node.id
  const raw = (await read(node.id)).split('\n')
  const now = raw.map(strip)
  const want = target.split('\n')
  if (now.join('\n') === want.join('\n')) {
    result.same.push(name)
    continue
  }

  const edits = hunks(now, want).map(({ i0, i1, j0, j1 }) => {
    const lines = want.slice(j0, j1).map((line, k) => {
      const old = i0 + k < i1 ? uuidsIn(raw[i0 + k]) : []
      return old.length ? wrap(line, old) : line
    })
    for (let k = i0 + (j1 - j0); k < i1; k++) for (const u of uuidsIn(raw[k])) result.lostComments.push(`${name}: ${u}`)
    // Una línea igual de contexto hace que el texto que se busca sea único.
    if (i0 > 0) return { oldText: raw.slice(i0 - 1, i1).join('\n'), newText: [raw[i0 - 1], ...lines].join('\n') }
    return { oldText: raw.slice(i0, i1 + 1).join('\n'), newText: [...lines, raw[i1]].join('\n') }
  })
  await figma.spec.editContent({ specNodeId: node.id, edits })
  const after = (await read(node.id)).split('\n').map(strip).join('\n')
  if (after !== want.join('\n')) throw new Error(`${name}: después de editar, la spec no coincide con la generada`)
  result.updated.push(name)
}
result.notInSpecs = Object.keys(existing).filter((name) => !SPECS[name])
for (const { uuid, message } of REPLIES) await figma.spec.comments.reply({ uuid, message })
result.replied = REPLIES.length

// La foto de todas las specs de la página, igual que la de read-specs.js.
result.specs = {}
const blocks = page.findAllWithCriteria({ types: ['SPEC_BLOCK'] }).filter((n) => n.specBlockType === 'DOCUMENT')
for (const node of blocks.sort((a, b) => a.name.localeCompare(b.name))) {
  const markdown = await read(node.id)
  const comments = []
  for (const uuid of new Set([...markdown.matchAll(/\[comment:([0-9a-f-]+)\]/g)].map((m) => m[1]))) {
    const { root, replies } = await figma.spec.comments.getThread({ uuid })
    comments.push({ uuid, author: root.user.handle, message: root.message, replies: replies.length, ...(replies.length ? { lastReply: replies[replies.length - 1].message } : {}) })
  }
  result.specs[node.name] = { id: node.id, markdown, comments }
}
return result
