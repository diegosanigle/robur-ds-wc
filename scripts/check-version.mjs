// Comprueba que la versión que se va a publicar cuadra con lo que ha cambiado desde la última
// publicada: quitar algo es major, añadir es minor, los textos son patch. Ver scripts/lib/versions.mjs.
// Uso: node scripts/check-version.mjs
import { join } from 'node:path'
import { pendingLevel, verdict } from './lib/changesets.mjs'
import { root } from './lib/tokens.mjs'
import { diff, lastTag, snapshot, snapshotAt } from './lib/versions.mjs'

const tag = lastTag(root)
const current = snapshot(root)
const hasNext = JSON.stringify(current.pieces).includes('"since":"next"')
const result = tag
  ? verdict({ tag: tag.slice(1), version: current.version, diff: diff(snapshotAt(root, tag), current), pending: pendingLevel(join(root, '.changeset')), hasNext })
  : verdict({ tag: null })

for (const message of result.messages) (result.ok ? console.log : console.error)(result.ok ? message : `✗ ${message}`)
if (!result.ok) process.exit(1)
