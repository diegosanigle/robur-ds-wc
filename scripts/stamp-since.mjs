// Tras `changeset version`: cambia "since": "next" por la versión que se va a publicar.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { stampSince } from './lib/changesets.mjs'
import { root } from './lib/tokens.mjs'

const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
console.log(`Since: ${stampSince(root, version)} marca(s) "next" pasan a ${version}.`)
