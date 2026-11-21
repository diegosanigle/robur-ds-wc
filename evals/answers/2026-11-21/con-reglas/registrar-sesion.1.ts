import { LitElement, css, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { base } from '../../styles/shared';
import '../../patterns/session-log';

/**
 * Pantalla para registrar la sesión de hoy: elegir el tipo de día,
 * marcar los ejercicios hechos y guardar. La resuelve el patrón
 * `<robur-session-log>`; la pantalla solo le da espacio en la página.
 */
@customElement('robur-session-screen')
export class RoburSessionScreen extends LitElement {
  static styles = [
    base,
    css`
      :host {
        display: block;
        padding: calc(var(--spacing) * 4);
        background-color: var(--background-color-page);
        color: var(--text-color-primary);
      }
    `,
  ];

  render() {
    return html`<robur-session-log></robur-session-log>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-session-screen': RoburSessionScreen;
  }
}
