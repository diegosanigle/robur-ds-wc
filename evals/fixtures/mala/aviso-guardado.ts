import { LitElement, html } from 'lit'
import { customElement } from 'lit/decorators.js'

@customElement('app-aviso')
export class Aviso extends LitElement {
  render() {
    return html`<div role="status"><p>Sesión guardada</p></div>`
  }
}
