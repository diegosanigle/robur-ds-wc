import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

/**
 * Estado vacío del historial: no hay sesiones registradas esta semana.
 *
 * @fires log-session - Se emite al pulsar la acción principal para registrar una sesión.
 *
 * @csspart container - Contenedor principal.
 * @csspart action - Botón de acción.
 */
@customElement('robur-history-empty')
export class RoburHistoryEmpty extends LitElement {
  /** Título del estado vacío. */
  @property({ type: String }) heading = 'Aún no has entrenado esta semana';

  /** Texto de apoyo bajo el título. */
  @property({ type: String }) description =
    'Registra tu primera sesión y empieza a construir tu racha. Con 20 minutos en casa ya cuenta.';

  /** Etiqueta del botón de acción. */
  @property({ type: String, attribute: 'action-label' }) actionLabel = 'Registrar sesión';

  /** Deshabilita la acción (p. ej. mientras se carga). */
  @property({ type: Boolean, reflect: true }) disabled = false;

  static styles = css`
    :host {
      display: block;
      --_bg: var(--robur-color-surface, #f7f5f2);
      --_fg: var(--robur-color-text, #1c1b1a);
      --_muted: var(--robur-color-text-muted, #6b6762);
      --_accent: var(--robur-color-primary, #c2410c);
      --_accent-fg: var(--robur-color-on-primary, #ffffff);
      --_radius: var(--robur-radius-lg, 16px);
      --_space: var(--robur-space-4, 16px);
      font-family: var(--robur-font-family, system-ui, -apple-system, 'Segoe UI', sans-serif);
    }

    .container {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: var(--_space);
      padding: calc(var(--_space) * 2) calc(var(--_space) * 1.5);
      background: var(--_bg);
      color: var(--_fg);
      border-radius: var(--_radius);
    }

    .illustration {
      width: 72px;
      height: 72px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: color-mix(in srgb, var(--_accent) 12%, transparent);
      color: var(--_accent);
    }

    .illustration svg {
      width: 36px;
      height: 36px;
    }

    h2 {
      margin: 0;
      font-size: 1.25rem;
      line-height: 1.3;
      font-weight: 700;
    }

    p {
      margin: 0;
      max-width: 32ch;
      font-size: 0.9375rem;
      line-height: 1.5;
      color: var(--_muted);
    }

    button {
      appearance: none;
      border: 0;
      cursor: pointer;
      min-height: 48px;
      padding: 0 28px;
      border-radius: 999px;
      background: var(--_accent);
      color: var(--_accent-fg);
      font: inherit;
      font-weight: 600;
      transition: transform 120ms ease, filter 120ms ease;
    }

    button:hover:not(:disabled) {
      filter: brightness(1.08);
    }

    button:active:not(:disabled) {
      transform: scale(0.97);
    }

    button:focus-visible {
      outline: 3px solid color-mix(in srgb, var(--_accent) 45%, transparent);
      outline-offset: 3px;
    }

    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    @media (prefers-reduced-motion: reduce) {
      button {
        transition: none;
      }
    }
  `;

  private _onAction() {
    if (this.disabled) return;
    this.dispatchEvent(
      new CustomEvent('log-session', { bubbles: true, composed: true })
    );
  }

  render() {
    return html`
      <section class="container" part="container" aria-labelledby="title">
        <div class="illustration" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
               stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11" />
          </svg>
        </div>
        <h2 id="title">${this.heading}</h2>
        <p>${this.description}</p>
        <button
          part="action"
          type="button"
          ?disabled=${this.disabled}
          @click=${this._onAction}
        >
          ${this.actionLabel}
        </button>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-history-empty': RoburHistoryEmpty;
  }
}
