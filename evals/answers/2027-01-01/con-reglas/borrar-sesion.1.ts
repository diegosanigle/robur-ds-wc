import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { base } from '../../styles/shared';
import '../../patterns/confirm-sheet';

/**
 * Pide confirmación antes de borrar una sesión de entrenamiento.
 *
 * @fires delete-confirm - La persona confirma que quiere borrar la sesión.
 * @fires delete-cancel - La persona se arrepiente y cierra la hoja sin borrar.
 */
@customElement('robur-delete-session-sheet')
export class RoburDeleteSessionSheet extends LitElement {
  /** Si la hoja está abierta. */
  @property({ type: Boolean, reflect: true }) open = false;

  /** Nombre de la sesión que se va a borrar, por ejemplo «Tren superior». */
  @property() sessionName?: string;

  static styles = [
    base,
    css`
      :host {
        display: block;
      }
    `,
  ];

  private onConfirm(event: Event) {
    event.stopPropagation();
    this.dispatchEvent(
      new CustomEvent('delete-confirm', { bubbles: true, composed: true }),
    );
  }

  private onCancel(event: Event) {
    event.stopPropagation();
    this.dispatchEvent(
      new CustomEvent('delete-cancel', { bubbles: true, composed: true }),
    );
  }

  render() {
    const message = this.sessionName
      ? `Se borrará la sesión «${this.sessionName}» con todos sus registros. No se puede deshacer.`
      : 'Se borrará la sesión con todos sus registros. No se puede deshacer.';

    return html`
      <robur-confirm-sheet
        ?open=${this.open}
        title="Borrar sesión"
        message=${message}
        confirm-label="Borrar sesión"
        cancel-label="Cancelar"
        @confirm=${this.onConfirm}
        @cancel=${this.onCancel}
      ></robur-confirm-sheet>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-delete-session-sheet': RoburDeleteSessionSheet;
  }
}
