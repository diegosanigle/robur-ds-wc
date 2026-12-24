// Compara las props que una pieza tiene en su código con las que declara su contrato.
// La usan check-contracts (componentes) y check-patterns (patrones).

// Lo que dice el ciclo de vida no está en el código: no cuenta al comparar.
const LIFECYCLE = ['since', 'deprecated', 'deprecatedValues']
const withoutLifecycle = (prop) => Object.fromEntries(Object.entries(prop).filter(([key]) => !LIFECYCLE.includes(key)))
const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort())
const text = (prop) => JSON.stringify(prop, Object.keys(prop).sort())

/** Mismos nombres, tipos, valores, obligatoriedad y valores por defecto: una frase por cada diferencia. */
export function propProblems(fromCode, contractProps = []) {
  const problems = []
  for (const { prop, event } of fromCode) {
    const found = contractProps.find((p) => p.name === prop.name)
    if (!found) {
      problems.push(`la prop "${prop.name}" está en el código y no en el contrato`)
      continue
    }
    let declared = withoutLifecycle(found)
    // Un evento no puede ser obligatorio en el código: solo se comparan el nombre y el tipo.
    if (event) declared = { name: declared.name, type: declared.type }
    // TypeScript no siempre conserva el orden de una unión de literales: si los valores son los mismos, valen.
    if (declared.values && prop.values && same(declared.values, prop.values)) declared = { ...declared, values: prop.values }
    if (text(declared) !== text(prop)) {
      problems.push(`la prop "${prop.name}" no coincide. Código: ${JSON.stringify(prop)} · Contrato: ${JSON.stringify(declared)}`)
    }
  }
  for (const [i, { name }] of contractProps.entries()) {
    if (contractProps.findIndex((p) => p.name === name) !== i) problems.push(`la prop "${name}" está repetida en el contrato`)
    if (!fromCode.some(({ prop }) => prop.name === name)) problems.push(`la prop "${name}" está en el contrato y no en el código`)
  }
  return problems
}
