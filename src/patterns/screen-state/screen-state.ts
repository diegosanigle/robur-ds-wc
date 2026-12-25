import { LitElement, css, html, nothing, type PropertyValues } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { base } from '../../styles/shared'
import { rememberFocus } from '../../utils/focus'
import { watchListeners } from '../../utils/listeners'
import '../../components/button'

/**
 * Lo que se ve mientras una pantalla carga sus datos o cuando no han podido llegar.
 *
 * @summary Carga y error de una pantalla.
 * @fires retry - Al pulsar Reintentar. Si nadie lo escucha, el error no ofrece reintento.
 */
@customElement('robur-screen-state')
export class RoburScreenState extends LitElement {
  /** `loading` mientras llegan los datos; `error` si no han podido llegar. */
  @property({ reflect: true }) state!: 'loading' | 'error'
  /** Qué ha pasado y qué hacer, en una frase. Solo en `error`. */
  @property() message?: string

  /** @internal Alguien escucha `retry`. */
  #retryable = watchListeners(this, 'retry', () => this.requestUpdate())
  /** @internal Al reintentar, el botón desaparece con el foco puesto: se queda en la pantalla al cargar y al llegar los datos. */
  #restoreFocus?: () => void

  // Un patrón solo dispone y escribe texto: fondos, bordes y radios los ponen los componentes.
  static styles = [
    base,
    css`
      :host {
        display: block;
      }
      .loading,
      .error {
        padding: calc(var(--spacing) * 8) calc(var(--spacing) * 5);
        text-align: center;
      }
      .loading {
        color: var(--text-color-tertiary);
        font-size: var(--text-body);
        line-height: var(--text-body--line-height);
      }
      .error {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: calc(var(--spacing) * 2);
      }
      h2 {
        margin: 0;
        color: var(--text-color-primary);
        font-size: var(--text-h3);
        line-height: var(--text-h3--line-height);
        font-weight: var(--text-h3--font-weight);
        letter-spacing: var(--text-h3--letter-spacing);
      }
      p {
        overflow-wrap: anywhere;
        margin: 0;
        color: var(--text-color-secondary);
        font-size: var(--text-body);
        line-height: var(--text-body--line-height);
      }
      .action {
        margin-top: calc(var(--spacing) * 4);
      }
    `,
  ]

  render() {
    if (this.state === 'loading') return html`<div role="status" class="loading">Cargando…</div>`
    return html`
      <div role="alert" class="error">
        <h2>No se han podido cargar los datos</h2>
        <p>${this.message || 'Comprueba la conexión y vuelve a intentarlo.'}</p>
        ${this.#retryable()
          ? html`<div class="action"><robur-button variant="secondary" @click=${this.#retry}>Reintentar</robur-button></div>`
          : nothing}
      </div>
    `
  }

  updated(changed: PropertyValues<this>) {
    if (!changed.has('state')) return
    this.#restoreFocus?.()
    // Si ha vuelto a fallar, el reintento ha terminado.
    if (this.state === 'error') this.#restoreFocus = undefined
  }

  /** @internal */
  disconnectedCallback() {
    super.disconnectedCallback()
    this.#restoreFocus?.()
  }

  #retry() {
    this.#restoreFocus = rememberFocus()
    this.dispatchEvent(new CustomEvent('retry', { bubbles: true, composed: true }))
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-screen-state': RoburScreenState
  }
}
