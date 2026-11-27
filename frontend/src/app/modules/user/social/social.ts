import { Component, inject } from '@angular/core';
import { REDES } from '../../../core/data/portafolio';
import { Contenido } from '../../../core/services/contenido';
import { AppWindow } from '../../../layout/window/window';
import { Playlist } from '../../../layout/playlist/playlist';

@Component({
  selector: 'app-social',
  imports: [AppWindow, Playlist],
  templateUrl: './social.html',
  styleUrl: './social.css',
})
export class Social {
  readonly canal = REDES.youtube;

  private contenido = inject(Contenido);
  readonly estadisticas = this.contenido.estadisticas;
  readonly hitos = this.contenido.hitos;
}
