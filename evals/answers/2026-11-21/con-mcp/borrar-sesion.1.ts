import { LitElement, html } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import 'robur-ds';

@customElement('robur-delete-session-sheet')
export class RoburDeleteSessionSheet extends LitElement {
  @property({ type: Boolean, reflect: true }) open = false;
  @state() private loading = false;

  private _confirm() {
    this.loading = true;
    this.dispatchEvent(new CustomEvent('delete-session', { bubbles: true, composed: true }));
  }

  private _cancel() {
    this.loading = false;
    this.open = false;
    this.dispatchEvent(new CustomEvent('cancel-delete', { bubbles: true, composed: true }));
  }

  render() {
    return html`
      <robur-confirm-sheet
        ?open=${this.open}
        ?loading=${this.loading}
        title="¿Borrar esta sesión?"
        description="Se pierden sus ejercicios y sus cifras. No se puede recuperar."
        confirm-label="Borrar sesión"
        @confirm=${this._confirm}
        @cancel=${this._cancel}
      ></robur-confirm-sheet>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-delete-session-sheet': RoburDeleteSessionSheet;
  }
}
