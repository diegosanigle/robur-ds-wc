// «Ignored Build Step» de Vercel: el MCP remoto solo se despliega cuando sale una versión.
// Sale con 1 (desplegar) si la versión de package.json cambia en este commit; con 0 si no.
import { execFileSync } from 'node:child_process'

const version = (ref) => JSON.parse(execFileSync('git', ['show', `${ref}:package.json`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })).version
try {
  const [before, now] = [version('HEAD^'), version('HEAD')]
  console.log(before === now ? `Versión ${now} sin cambios: no se despliega.` : `Versión ${before} → ${now}: se despliega.`)
  process.exit(before === now ? 0 : 1)
} catch {
  console.log('No se puede comparar con el commit anterior: se despliega.')
  process.exit(1)
}
