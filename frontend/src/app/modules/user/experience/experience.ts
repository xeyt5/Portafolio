import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { REDES } from '../../../core/data/portafolio';
import { Contenido } from '../../../core/services/contenido';
import { AppWindow } from '../../../layout/window/window';


@Component({
  selector: 'app-experience',
  imports: [AppWindow, RouterLink],
  templateUrl: './experience.html',
  styleUrl: './experience.css'
})
export class Experience {
  readonly redes = REDES;

  readonly experiencias = inject(Contenido).experiencias;
}
