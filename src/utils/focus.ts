/** El elemento con el foco, también dentro de un Shadow DOM. */
function focused(): Element | null {
  let element = document.activeElement
  while (element?.shadowRoot?.activeElement) element = element.shadowRoot.activeElement
  return element
}

/** El foco se ha perdido si no lo tiene nadie o si lo tiene algo que ya no se ve, como un botón de una hoja cerrada. */
function lost() {
  const element = focused()
  return !element || element === document.body || element.getClientRects().length === 0
}

/** Da el foco a un elemento aunque no sea un control. El tabindex se quita al salir de él, no al cambiar de ventana. */
function focusOn(element: HTMLElement) {
  element.focus({ preventScroll: true })
  if (!lost() || element.hasAttribute('tabindex')) return
  element.setAttribute('tabindex', '-1')
  element.focus({ preventScroll: true })
  if (lost()) return element.removeAttribute('tabindex')
  const leave = () => {
    if ((element.getRootNode() as Document | ShadowRoot).activeElement === element) return
    element.removeAttribute('tabindex')
    element.removeEventListener('blur', leave)
  }
  element.addEventListener('blur', leave)
}

/**
 * Recuerda dónde está el foco y devuelve una función que lo recupera si se ha perdido, porque el
 * elemento que lo tenía ya no existe: lo lleva a lo más cercano que lo contenía y sigue en la
 * página. Si el foco ya está en otro sitio, no lo mueve.
 */
export function rememberFocus(): () => void {
  const trail: HTMLElement[] = []
  let node: Node | null = focused()
  while (node && node !== document.body) {
    if (node instanceof HTMLElement) trail.push(node)
    node = node instanceof ShadowRoot ? node.host : node.parentNode
  }
  // Un fotograma después, la pantalla ya ha quitado lo que tenía que quitar.
  return () =>
    requestAnimationFrame(() => {
      for (const element of trail) {
        if (!lost()) return
        if (element.isConnected) focusOn(element)
      }
    })
}
