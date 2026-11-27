import { booleanAttribute, Component, computed, inject, input, OnInit } from '@angular/core';
import { Escritorio } from '../../core/services/escritorio';

/**
 * ventana en mosaico sin barra de título como en Hyprland, el foco sigue al
 * mouse y su título aparece en la Waybar
 */
@Component({
  selector: 'app-window',
  template: `
    <div class="win-barra">
      <span>{{ titulo() }}</span>
      @if (tag()) { <span class="win-tag mono" aria-hidden="true">{{ tag() }}</span> }
    </div>
    <div class="win-body"><ng-content /></div>
  `,
  host: {
    role: 'region',
    '[attr.aria-label]': 'titulo()',
    '[class.activa]': 'activa()',
    '(mouseenter)': 'enfocar()',
    '(focusin)': 'enfocar()',
  },
})
export class AppWindow implements OnInit {
  private escritorio = inject(Escritorio);

  titulo = input('');
  /** programa de Linux en el que se inspira la ventana, es solo un detalle visual */
  tag = input('');
  /** ventana que recibe el foco al entrar al workspace */
  principal = input(false, { transform: booleanAttribute });

  activa = computed(() => this.escritorio.ventanaActiva() === this.titulo());

  ngOnInit(): void {
    if (this.principal()) {
      this.enfocar();
    }
  }

  enfocar(): void {
    // si el cursor ya está encima al crearse, mouseenter llega antes que el título
    if (!this.titulo()) return;
    this.escritorio.ventanaActiva.set(this.titulo());
    this.escritorio.programaActivo.set(this.tag() || this.titulo());
  }
}
