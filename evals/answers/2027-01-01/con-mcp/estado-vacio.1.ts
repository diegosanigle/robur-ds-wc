import { LitElement, html, css } from 'lit'
import { customElement } from 'lit/decorators.js'
import '@robur-ds/wc'

@customElement('robur-history-empty')
export class RoburHistoryEmpty extends LitElement {
  static styles = css`
    :host {
      display: block;
      padding: calc(var(--spacing) * 4);
    }
  `

  private _register() {
    this.dispatchEvent(
      new CustomEvent('register-session', { bubbles: true, composed: true })
    )
  }

  render() {
    return html`
      <robur-empty-state
        title="Aún no hay sesiones esta semana"
        description="Registra una sesión y aparecerá aquí, en tu historial."
        action-label="Registrar sesión"
        @action=${this._register}
      ></robur-empty-state>
    `
  }
}
