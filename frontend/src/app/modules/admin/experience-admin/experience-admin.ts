import { Component } from '@angular/core';
import { Campo, EditorLista } from '../editor-lista/editor-lista';

@Component({
  selector: 'app-experience-admin',
  imports: [EditorLista],
  templateUrl: './experience-admin.html',
  styleUrl: './experience-admin.css'
})
export class ExperienceAdmin {
  readonly campos: Campo[] = [
    { clave: 'titulo', etiqueta: 'Puesto' },
    { clave: 'empresa', etiqueta: 'Empresa o lugar' },
    { clave: 'periodo', etiqueta: 'Periodo', ayuda: 'Por ejemplo: 2025 - 2026' },
    { clave: 'descripcion', etiqueta: 'Qué hiciste', tipo: 'area' },
  ];
}
