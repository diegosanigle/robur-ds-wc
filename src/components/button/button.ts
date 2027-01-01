import { LitElement, css, html, nothing } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { base } from '../../styles/shared'

/**
 * Lanza una acción: guardar, cancelar, borrar.
 *
 * @summary Botón del sistema.
 * @slot - El texto del botón.
 */
@customElement('robur-button')
export class RoburButton extends LitElement {
  /** @internal Participa en el `<form>` que lo contiene, como un `<button>` nativo. */
  static formAssociated = true
  /** @internal El foco pasa al `<button>` de dentro. */
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true }

  /** Jerarquía visual. Solo un `primary` por pantalla; `text` es una acción secundaria sin caja. */
  @property({ reflect: true }) variant: 'primary' | 'secondary' | 'danger' | 'text' = 'primary'
  /** Ocupa todo el ancho del contenedor. Atributo: `full-width`. */
  @property({ type: Boolean, reflect: true, attribute: 'full-width' }) fullWidth = false
  /** Muestra que la acción está en curso y bloquea nuevos clics. */
  @property({ type: Boolean, reflect: true }) loading = false

  // Atributos nativos del `<button>`. Una etiqueta propia no los tiene: se declaran aquí.
  // El clic no hace falta declararlo: el de dentro sale del Shadow DOM y llega a `<robur-button>`.
  /** Atributo nativo `type` del botón. */
  @property() type: 'button' | 'submit' | 'reset' = 'button'
  /** Atributo nativo `disabled` del botón. */
  @property({ type: Boolean, reflect: true }) disabled = false

  /** @internal */
  #internals = this.attachInternals()

  constructor() {
    super()
    // Un botón deshabilitado o cargando no deja pasar el clic a quien escucha fuera.
    this.addEventListener(
      'click',
      (event) => {
        if (this.disabled || this.loading) {
          event.preventDefault()
          event.stopImmediatePropagation()
        }
      },
      { capture: true },
    )
  }

  static styles = [
    base,
    css`
      /* En una fila no se estira hasta el alto del botón de al lado. */
      :host {
        display: inline-flex;
        height: fit-content;
        max-width: 100%;
      }
      :host([full-width]) {
        display: flex;
      }
      button {
        display: inline-flex;
        min-height: calc(var(--spacing) * 11);
        max-width: 100%;
        align-items: center;
        justify-content: center;
        border: 0;
        border-radius: var(--radius-pill);
        padding: calc(var(--spacing) * 3.5) calc(var(--spacing) * 6);
        font-family: inherit;
        font-size: var(--text-title);
        line-height: var(--text-title--line-height);
        font-weight: var(--text-title--font-weight);
        letter-spacing: var(--text-title--letter-spacing);
        cursor: pointer;
        transition-property: color, background-color, border-color, opacity, transform;
        transition-duration: var(--duration-fast);
        transition-timing-function: var(--ease-standard);
      }
      /* El texto va en su propia caja: una palabra más larga que el botón parte, pero en una fila estrecha
         «Cancelar» no se corta por la mitad. */
      .label {
        min-width: 0;
        overflow-wrap: break-word;
      }
      /* Con un icono, la caja los separa. */
      .label.with-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: calc(var(--spacing) * 2);
        overflow-wrap: anywhere;
      }
      button:active {
        transform: scale(0.98);
      }
      button:disabled,
      button[aria-disabled='true'] {
        cursor: not-allowed;
        opacity: 0.5;
        transform: none;
      }
      :host([full-width]) button {
        width: 100%;
      }
      .primary {
        background-color: var(--background-color-action);
        color: var(--text-color-on-action);
      }
      .secondary {
        border: 1px solid var(--border-color-strong);
        background-color: transparent;
        color: var(--text-color-primary);
      }
      .danger {
        border: 1px solid var(--border-color-danger);
        background-color: transparent;
        color: var(--text-color-danger);
      }
      .text {
        padding: calc(var(--spacing) * 2);
        background-color: transparent;
        color: var(--text-color-action);
      }
    `,
  ]

  render() {
    // Al cargar no se usa `disabled`: le quitaría el foco a quien navega con teclado.
    return html`
      <button
        type="button"
        class=${this.variant}
        ?disabled=${this.disabled}
        aria-busy=${this.loading ? 'true' : nothing}
        aria-disabled=${this.loading ? 'true' : nothing}
        @click=${this.#submit}
      >
        <span class="label"><slot @slotchange=${this.#onSlotChange}></slot></span>
      </button>
    `
  }

  /** Desde el Shadow DOM, el CSS no ve lo que hay en el slot: el icono se busca aquí. */
  #onSlotChange(event: Event) {
    const slot = event.target as HTMLSlotElement
    const icon = slot.assignedElements().some((element) => element.matches('robur-icon, svg, [aria-hidden="true"]'))
    slot.parentElement!.classList.toggle('with-icon', icon)
  }

  /** Un `<button>` dentro del Shadow DOM no envía el formulario de fuera: lo hace el componente. */
  #submit() {
    const form = this.#internals.form
    if (!form) return
    if (this.type === 'submit') form.requestSubmit()
    if (this.type === 'reset') form.reset()
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-button': RoburButton
  }
}
