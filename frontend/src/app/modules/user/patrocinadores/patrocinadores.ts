import { Component } from '@angular/core';
import { PATROCINADORES } from '../../../core/data/portafolio';
import { AppWindow } from '../../../layout/window/window';

@Component({
  selector: 'app-patrocinadores',
  imports: [AppWindow],
  templateUrl: './patrocinadores.html',
  styleUrl: './patrocinadores.css',
})
export class Patrocinadores {
  readonly patrocinadores = PATROCINADORES;
}
