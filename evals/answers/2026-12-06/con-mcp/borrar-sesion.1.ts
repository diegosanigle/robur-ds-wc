import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import 'robur-ds';

@customElement('robur-delete-session-sheet')
export class RoburDeleteSessionSheet extends LitElement {
  static styles = css`
    :host {
      display: contents;
    }
  `;

  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: Boolean }) loading = false;

  private _confirm() {
    this.dispatchEvent(new CustomEvent('confirm', { bubbles: true, composed: true }));
  }

  private _cancel() {
    this.dispatchEvent(new CustomEvent('cancel', { bubbles: true, composed: true }));
  }

  render() {
    return html`
      <robur-confirm-sheet
        ?open=${this.open}
        ?loading=${this.loading}
        title="¿Borrar esta sesión?"
        description="Se pierden los ejercicios y las cifras que registraste en ella. No se puede recuperar."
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
