import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';
import { base } from '../../styles/shared';
import '../../patterns/empty-state';

/**
 * Estado del historial cuando la semana en curso no tiene sesiones.
 *
 * @fires register-session - La persona pulsa la acción para registrar una sesión.
 */
@customElement('robur-history-empty-week')
export class RoburHistoryEmptyWeek extends LitElement {
  static styles = [
    base,
    css`
      :host {
        display: block;
      }
      robur-empty-state {
        width: 100%;
      }
    `,
  ];

  private _onAction(event: Event) {
    event.stopPropagation();
    this.dispatchEvent(
      new CustomEvent('register-session', { bubbles: true, composed: true }),
    );
  }

  render() {
    return html`
      <robur-empty-state
        title="Aún no hay sesiones esta semana"
        description="Cuando registres una, la verás aquí junto al resto de tu historial."
        action-label="Registrar sesión"
        @action=${this._onAction}
      ></robur-empty-state>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-history-empty-week': RoburHistoryEmptyWeek;
  }
}
