import { LitElement, css, html, type PropertyValues } from 'lit'
import { customElement, property, query } from 'lit/decorators.js'
import { base } from '../../styles/shared'
import { rememberFocus } from '../../utils/focus'

/**
 * Hoja que sube desde abajo, encima de la pantalla, para una tarea corta.
 *
 * Usa un `<dialog>` con `showModal()`: atrapa el foco, cierra con Escape y devuelve el foco
 * a quien la abrió.
 *
 * @summary Hoja modal del sistema.
 * @fires close - Cuando la persona cierra la hoja: botón, tecla Escape o toque fuera.
 * @slot - El contenido de la hoja.
 */
@customElement('robur-sheet')
export class RoburSheet extends LitElement {
  /** La hoja está abierta. */
  @property({ type: Boolean, reflect: true }) open!: boolean
  /** Título visible. Obligatorio: es el nombre de la hoja para lectores de pantalla. */
  @property() title!: string

  /** @internal */
  @query('dialog') private dialog!: HTMLDialogElement
  /** @internal Si quien la abrió ya no existe al cerrar, el foco va a lo más cercano que lo contenía. */
  #restoreFocus?: () => void
  /** Quien pulsa dentro y suelta fuera, como al seleccionar un texto, no está tocando fuera. */
  #pressedInside = false

  static styles = [
    base,
    css`
      dialog {
        position: fixed;
        inset: auto 0 0 0;
        width: 100%;
        max-width: calc(var(--spacing) * 120);
        margin: 0 auto;
        border: 0;
        border-radius: var(--radius-xl) var(--radius-xl) 0 0;
        padding: 0;
        background-color: var(--background-color-surface);
        color: var(--text-color-primary);
        box-shadow: var(--shadow-md);
      }
      dialog::backdrop {
        background-color: var(--background-color-overlay);
      }
      .content {
        padding: calc(var(--spacing) * 5) calc(var(--spacing) * 5) calc(var(--spacing) * 8);
      }
      .handle {
        width: calc(var(--spacing) * 9);
        margin: 0 auto calc(var(--spacing) * 2);
        border-top: calc(var(--spacing) * 1) solid var(--border-color-default);
        border-radius: var(--radius-pill);
      }
      header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: calc(var(--spacing) * 3);
        margin-bottom: calc(var(--spacing) * 3);
      }
      h2 {
        min-width: 0;
        overflow-wrap: break-word;
        margin: 0;
        font-size: var(--text-h3);
        line-height: var(--text-h3--line-height);
        font-weight: var(--text-h3--font-weight);
        letter-spacing: var(--text-h3--letter-spacing);
      }
      .close {
        display: grid;
        width: calc(var(--spacing) * 11);
        height: calc(var(--spacing) * 11);
        flex-shrink: 0;
        place-items: center;
        border: 0;
        border-radius: var(--radius-pill);
        background: transparent;
        color: var(--text-color-tertiary);
        cursor: pointer;
        transition: transform var(--duration-fast) var(--ease-standard);
      }
      .close:active {
        transform: scale(0.95);
      }
      .close svg {
        width: calc(var(--spacing) * 6);
        height: calc(var(--spacing) * 6);
      }
    `,
  ]

  render() {
    return html`
      <dialog aria-labelledby="title" @cancel=${this.#onNativeCancel} @close=${this.#onNativeClose} @pointerdown=${this.#onPointerDown} @click=${this.#onClick}>
        <div class="content">
          <div class="handle" aria-hidden="true"></div>
          <header>
            <h2 id="title">${this.title}</h2>
            <button class="close" type="button" aria-label="Cerrar" @click=${this.#requestClose}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </header>
          <slot></slot>
        </div>
      </dialog>
    `
  }

  updated(changed: PropertyValues<this>) {
    if (!changed.has('open')) return
    if (this.open && !this.dialog.open) {
      this.#restoreFocus = rememberFocus()
      this.dialog.showModal()
    }
    if (!this.open && this.dialog.open) {
      this.dialog.close()
      this.#restoreFocus?.()
      this.#restoreFocus = undefined
    }
  }

  /** @internal Lo que no hace el navegador: si la hoja se quita abierta, el foco se perdería. */
  disconnectedCallback() {
    super.disconnectedCallback()
    this.#restoreFocus?.()
  }

  #requestClose() {
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }))
  }

  /** La hoja solo se cierra cuando cambia `open`: Escape avisa, y decide quien la usa. */
  #onNativeCancel(event: Event) {
    if (event.target !== this.dialog) return
    // La segunda Escape seguida no se puede impedir, y detrás llega `close`: avisa él, para no avisar dos veces.
    if (!event.cancelable) return
    event.preventDefault()
    this.#requestClose()
  }

  /** A la segunda Escape seguida, Chrome cierra sin preguntar: si seguía abierta, se vuelve a abrir. */
  #onNativeClose() {
    if (!this.open) return
    this.dialog.showModal()
    this.#requestClose()
  }

  #onPointerDown(event: PointerEvent) {
    this.#pressedInside = event.target !== this.dialog
  }

  /** Un toque en el velo llega al propio `<dialog>`, no a su contenido. */
  #onClick(event: MouseEvent) {
    if (event.target === this.dialog && !this.#pressedInside) this.#requestClose()
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-sheet': RoburSheet
  }
}
