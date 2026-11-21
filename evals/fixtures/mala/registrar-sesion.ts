import { LitElement, html } from 'lit'
import { customElement } from 'lit/decorators.js'
import 'robur-ds'

@customElement('app-registrar')
export class Registrar extends LitElement {
  render() {
    return html`
      <p>3/5 completados</p>
      <robur-session-log></robur-session-log>
    `
  }
}
