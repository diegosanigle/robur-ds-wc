import { LitElement, css, html, nothing } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { styleMap } from 'lit/directives/style-map.js'
import { base } from '../../styles/shared'
import '../card'

const number = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1, useGrouping: true })
const whole = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0, useGrouping: true })

/** La unidad para abreviar la gráfica entera, según la barra más alta. Por debajo de mil no hay. */
function unitFor(max: number) {
  if (max >= 999_500) return { size: 1_000_000, label: 'En millones' }
  return max >= 1000 ? { size: 1000, label: 'En miles' } : null
}

/** La cifra en esa unidad, con un decimal solo por debajo de diez: «2,5», «13». */
function short(value: number, size: number) {
  const n = value / size
  return (n < 9.95 ? number : whole).format(n)
}

/**
 * Gráfica de barras en una tarjeta: una cifra por periodo, con su valor encima.
 *
 * @summary Gráfica de barras.
 */
@customElement('robur-bar-chart')
export class RoburBarChart extends LitElement {
  /** Qué mide la gráfica. Es su título visible y su nombre. */
  @property() title!: string
  /** Una barra por elemento, en orden: la etiqueta va debajo y la cifra encima. */
  @property({ attribute: false }) data!: { label: string; value: number }[]
  /** `surface` es la tarjeta normal; `inverse` es la destacada oscura, máximo una por pantalla. */
  @property({ reflect: true }) variant: 'surface' | 'inverse' = 'surface'
  /** Color de las barras: serie principal o segunda serie (solo en `inverse`). */
  @property({ reflect: true }) series: 'primary' | 'secondary' = 'primary'

  /** Las cifras completas no caben sobre las barras. */
  @state() private tight = false
  private observed: Element | null = null
  private observer?: ResizeObserver

  static styles = [
    base,
    css`
      :host {
        display: block;
      }
      figure {
        display: flex;
        flex-direction: column;
        gap: calc(var(--spacing) * 3);
        margin: 0;
        color: var(--text-color-tertiary);
      }
      :host([variant='inverse']) figure {
        color: var(--text-color-on-inverse-muted);
      }
      figcaption {
        font-size: var(--text-title);
        line-height: var(--text-title--line-height);
        font-weight: var(--text-title--font-weight);
        letter-spacing: var(--text-title--letter-spacing);
      }
      .plot {
        display: flex;
        height: calc(var(--spacing) * 40);
        align-items: flex-end;
        gap: calc(var(--spacing) * 1);
        padding-top: calc(var(--spacing) * 5);
      }
      .column {
        display: flex;
        height: 100%;
        min-width: 0;
        flex: 1;
        flex-direction: column;
        align-items: center;
        justify-content: flex-end;
        gap: calc(var(--spacing) * 1);
      }
      .bar {
        width: 100%;
        flex-shrink: 0;
        border-radius: var(--radius-xs) var(--radius-xs) 0 0;
        background-color: var(--color-data-1);
      }
      :host([series='secondary']) .bar {
        background-color: var(--color-data-2);
      }
      .labels {
        display: flex;
        gap: calc(var(--spacing) * 1);
      }
      .labels span {
        min-width: 0;
        flex: 1;
        overflow: hidden;
        text-align: center;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .unit {
        display: block;
      }
      .widest {
        position: absolute;
        visibility: hidden;
        white-space: nowrap;
      }
      .figure,
      .unit,
      .widest,
      .labels span {
        font-variant-numeric: tabular-nums;
        font-size: var(--text-label);
        line-height: var(--text-label--line-height);
        font-weight: var(--text-label--font-weight);
        letter-spacing: var(--text-label--letter-spacing);
      }
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `,
  ]

  connectedCallback() {
    super.connectedCallback()
    this.requestUpdate()
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    this.observer?.disconnect()
    this.observed = null
  }

  /** Las cifras caben si la más larga no es más ancha que una barra. */
  private measure = () => {
    const column = this.renderRoot.querySelector('.column')
    const figure = this.renderRoot.querySelector('.widest')
    if (column && figure) this.tight = figure.getBoundingClientRect().width > column.getBoundingClientRect().width
  }

  protected updated() {
    const column = this.renderRoot.querySelector('.column')
    if (column === this.observed) return
    this.observer?.disconnect()
    this.observed = column
    if (!column) return
    this.observer = new ResizeObserver(this.measure)
    this.observer.observe(column)
    this.observer.observe(this.renderRoot.querySelector('.widest')!)
  }

  render() {
    const data = this.data ?? []
    const max = Math.max(...data.map((d) => d.value), 0) || 1
    const compact = this.tight ? unitFor(max) : null
    const longest = data.map((d) => number.format(d.value)).reduce((a, b) => (b.length > a.length ? b : a), '')
    return html`
      <robur-card variant=${this.variant}>
        <figure aria-label=${this.title}>
          <figcaption>
            ${this.title}${compact ? html`<span aria-hidden="true" class="unit">${compact.label}</span>` : nothing}
          </figcaption>
          <div aria-hidden="true" class="plot">
            ${data.map(
              (d) => html`
                <div class="column">
                  <span class="figure">${d.value > 0 ? (compact ? short(d.value, compact.size) : number.format(d.value)) : ''}</span>
                  <span class="bar" style=${styleMap({ height: `${(d.value / max) * 100}%` })}></span>
                </div>
              `,
            )}
          </div>
          <div aria-hidden="true" class="labels">${data.map((d) => html`<span>${d.label}</span>`)}</div>
          <span aria-hidden="true" class="widest">${longest}</span>
          <table class="sr-only">
            <tbody>
              ${data.map((d) => html`<tr><th scope="row">${d.label}</th><td>${number.format(d.value)}</td></tr>`)}
            </tbody>
          </table>
        </figure>
      </robur-card>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-bar-chart': RoburBarChart
  }
}
