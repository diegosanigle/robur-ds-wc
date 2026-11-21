import { LitElement, html, css, nothing, PropertyValues } from 'lit';

/**
 * <robur-delete-session-sheet>
 *
 * Hoja inferior que pide confirmación antes de borrar una sesión de entrenamiento.
 *
 * Propiedades:
 *  - open: boolean            Muestra u oculta la hoja.
 *  - sessionName: string      Nombre de la sesión a borrar.
 *  - sessionDate: string      Fecha o detalle opcional de la sesión.
 *  - loading: boolean         Bloquea la hoja mientras se procesa el borrado.
 *
 * Eventos:
 *  - robur-confirm  El usuario confirma el borrado.
 *  - robur-cancel   El usuario cancela (botón, Escape o fondo).
 */
export class RoburDeleteSessionSheet extends LitElement {
  static properties = {
    open: { type: Boolean, reflect: true },
    sessionName: { type: String, attribute: 'session-name' },
    sessionDate: { type: String, attribute: 'session-date' },
    loading: { type: Boolean, reflect: true },
  };

  declare open: boolean;
  declare sessionName: string;
  declare sessionDate: string;
  declare loading: boolean;

  private _previouslyFocused: HTMLElement | null = null;

  constructor() {
    super();
    this.open = false;
    this.sessionName = '';
    this.sessionDate = '';
    this.loading = false;
  }

  static styles = css`
    :host {
      --_surface: var(--robur-color-surface, #1c1c1e);
      --_on-surface: var(--robur-color-on-surface, #f5f5f7);
      --_muted: var(--robur-color-on-surface-muted, #a1a1a8);
      --_border: var(--robur-color-border, #3a3a3e);
      --_danger: var(--robur-color-danger, #e5484d);
      --_on-danger: var(--robur-color-on-danger, #ffffff);
      --_focus: var(--robur-color-focus, #7aa7ff);
      --_radius: var(--robur-radius-lg, 20px);
      --_font: var(--robur-font-family, system-ui, -apple-system, 'Segoe UI', sans-serif);

      display: contents;
      font-family: var(--_font);
    }

    .backdrop {
      position: fixed;
      inset: 0;
      z-index: var(--robur-z-overlay, 1000);
      background: rgb(0 0 0 / 0.55);
      display: flex;
      align-items: flex-end;
      justify-content: center;
      animation: fade-in 180ms ease-out;
    }

    .sheet {
      box-sizing: border-box;
      width: 100%;
      max-width: 480px;
      max-height: 90dvh;
      overflow-y: auto;
      background: var(--_surface);
      color: var(--_on-surface);
      border-radius: var(--_radius) var(--_radius) 0 0;
      padding: 12px 20px calc(20px + env(safe-area-inset-bottom, 0px));
      box-shadow: 0 -8px 32px rgb(0 0 0 / 0.35);
      animation: slide-up 240ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .handle {
      width: 40px;
      height: 4px;
      border-radius: 2px;
      background: var(--_border);
      margin: 0 auto 16px;
    }

    .icon {
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      margin: 0 auto 12px;
      border-radius: 50%;
      background: color-mix(in srgb, var(--_danger) 18%, transparent);
      color: var(--_danger);
    }

    .icon svg {
      width: 24px;
      height: 24px;
    }

    h2 {
      margin: 0 0 8px;
      font-size: 1.25rem;
      line-height: 1.3;
      text-align: center;
    }

    p {
      margin: 0;
      font-size: 0.95rem;
      line-height: 1.5;
      text-align: center;
      color: var(--_muted);
    }

    .session {
      margin: 16px 0 0;
      padding: 12px 14px;
      border: 1px solid var(--_border);
      border-radius: 12px;
      text-align: center;
    }

    .session strong {
      display: block;
      color: var(--_on-surface);
      font-size: 1rem;
      overflow-wrap: anywhere;
    }

    .session span {
      display: block;
      margin-top: 2px;
      font-size: 0.85rem;
      color: var(--_muted);
    }

    .actions {
      display: grid;
      gap: 10px;
      margin-top: 20px;
    }

    button {
      appearance: none;
      border: 0;
      min-height: 48px;
      padding: 0 16px;
      border-radius: 14px;
      font: inherit;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: filter 120ms ease, transform 120ms ease;
    }

    button:active:not(:disabled) {
      transform: scale(0.98);
    }

    button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    button:focus-visible {
      outline: 3px solid var(--_focus);
      outline-offset: 2px;
    }

    .danger {
      background: var(--_danger);
      color: var(--_on-danger);
    }

    .danger:hover:not(:disabled) {
      filter: brightness(1.08);
    }

    .cancel {
      background: transparent;
      color: var(--_on-surface);
      border: 1px solid var(--_border);
    }

    .cancel:hover:not(:disabled) {
      background: rgb(255 255 255 / 0.06);
    }

    @keyframes fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes slide-up {
      from { transform: translateY(100%); }
      to { transform: translateY(0); }
    }

    @media (min-width: 640px) {
      .backdrop {
        align-items: center;
      }
      .sheet {
        border-radius: var(--_radius);
        padding-bottom: 20px;
      }
      .handle {
        display: none;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .backdrop,
      .sheet {
        animation: none;
      }
      button {
        transition: none;
      }
    }
  `;

  protected updated(changed: PropertyValues<this>) {
    if (!changed.has('open')) return;

    if (this.open) {
      this._previouslyFocused = document.activeElement as HTMLElement | null;
      document.addEventListener('keydown', this._onKeydown);
      // Foco inicial en "Cancelar": la opción segura.
      this.updateComplete.then(() => {
        this.renderRoot.querySelector<HTMLButtonElement>('.cancel')?.focus();
      });
    } else {
      document.removeEventListener('keydown', this._onKeydown);
      this._previouslyFocused?.focus?.();
      this._previouslyFocused = null;
    }
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this._onKeydown);
    super.disconnectedCallback();
  }

  private _onKeydown = (e: KeyboardEvent) => {
    if (!this.open) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      this._cancel();
      return;
    }

    if (e.key === 'Tab') {
      const buttons = Array.from(
        this.renderRoot.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')
      );
      if (buttons.length === 0) {
        e.preventDefault();
        return;
      }
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      const active = this.renderRoot.activeElement as HTMLElement | null;

      if (e.shiftKey && (active === first || !active)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !active)) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  private _cancel() {
    if (this.loading) return;
    this.dispatchEvent(
      new CustomEvent('robur-cancel', { bubbles: true, composed: true })
    );
  }

  private _confirm() {
    if (this.loading) return;
    this.dispatchEvent(
      new CustomEvent('robur-confirm', { bubbles: true, composed: true })
    );
  }

  private _onBackdropClick(e: MouseEvent) {
    if (e.target === e.currentTarget) this._cancel();
  }

  render() {
    if (!this.open) return nothing;

    return html`
      <div class="backdrop" @click=${this._onBackdropClick}>
        <div
          class="sheet"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="title"
          aria-describedby="desc"
          aria-busy=${this.loading ? 'true' : 'false'}
        >
          <div class="handle" aria-hidden="true"></div>

          <div class="icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 6h18" />
              <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
            </svg>
          </div>

          <h2 id="title">¿Borrar esta sesión?</h2>
          <p id="desc">
            Se eliminará de tu historial junto con sus series y repeticiones.
            Esta acción no se puede deshacer.
          </p>

          ${this.sessionName
            ? html`
                <div class="session">
                  <strong>${this.sessionName}</strong>
                  ${this.sessionDate ? html`<span>${this.sessionDate}</span>` : nothing}
                </div>
              `
            : nothing}

          <div class="actions">
            <button
              class="danger"
              type="button"
              ?disabled=${this.loading}
              @click=${this._confirm}
            >
              ${this.loading ? 'Borrando…' : 'Borrar sesión'}
            </button>
            <button
              class="cancel"
              type="button"
              ?disabled=${this.loading}
              @click=${this._cancel}
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    `;
  }
}

if (!customElements.get('robur-delete-session-sheet')) {
  customElements.define('robur-delete-session-sheet', RoburDeleteSessionSheet);
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-delete-session-sheet': RoburDeleteSessionSheet;
  }
}
