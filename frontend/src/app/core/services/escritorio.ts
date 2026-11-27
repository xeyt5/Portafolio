import { Injectable, signal } from '@angular/core';

/** estado compartido del escritorio: ventana enfocada y launcher */
@Injectable({ providedIn: 'root' })
export class Escritorio {
  /** título de la ventana enfocada */
  readonly ventanaActiva = signal('');
  /** programa de Linux de esa ventana, el que se muestra en la Waybar */
  readonly programaActivo = signal('');
  readonly launcherAbierto = signal(false);
}
