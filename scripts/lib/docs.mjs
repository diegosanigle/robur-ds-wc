// Qué le falta a una página de documentación: secciones que no están o que están vacías.

/** Las secciones de nivel 2 de una página, con su texto hasta la siguiente del mismo nivel. */
export function sections(markdown) {
  const out = {}
  for (const part of markdown.split(/^## /m).slice(1)) {
    const [title, ...body] = part.split('\n')
    out[title.trim()] = body.join('\n').trim()
  }
  return out
}

/** Una frase por cada sección obligatoria que falta o que no tiene contenido. */
export function docsGaps(markdown, required) {
  const found = sections(markdown)
  const gaps = []
  for (const title of required) {
    if (!(title in found)) gaps.push(`a la página le falta la sección «${title}»`)
    // Vacía: sin texto, o solo viñetas sin nada detrás.
    else if (!found[title].replace(/^[-*]\s*$/gm, '').trim()) gaps.push(`la sección «${title}» está vacía`)
  }
  return gaps
}

/** La story que se enseña en vivo: la que lleva la etiqueta `example` o, si no hay, la primera que no sea de interacción. */
export const exampleStory = (stories) => stories.find((s) => s.example) ?? stories.find((s) => s.name !== 'Interaccion')
