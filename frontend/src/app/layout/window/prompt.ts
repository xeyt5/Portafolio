import { Component, input } from '@angular/core';

/** línea de prompt de la terminal */
@Component({
  selector: 'app-prompt',
  template: `
    <p class="prompt">
      <span class="c-blue">{{ ruta() }}</span>
      <span class="c-green"> ❯ </span>
      <span>{{ cmd() }}</span>
    </p>
  `,
  styles: `
    :host {
      display: block;
      margin-bottom: 8px;
    }
    .prompt {
      font-family: 'JetBrainsMono NF', ui-monospace, monospace;
      font-size: 0.85rem;
      overflow-wrap: anywhere;
      font-weight: 700;
    }
  `,
})
export class Prompt {
  cmd = input.required<string>();
  ruta = input('~');
}
