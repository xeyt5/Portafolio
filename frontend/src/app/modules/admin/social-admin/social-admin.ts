import { Component } from '@angular/core';
import { Campo, EditorLista } from '../editor-lista/editor-lista';

@Component({
  selector: 'app-social-admin',
  imports: [EditorLista],
  templateUrl: './social-admin.html',
  styleUrl: './social-admin.css'
})
export class SocialAdmin {
  readonly camposEstadistica: Campo[] = [
    { clave: 'valor', etiqueta: 'Número', ayuda: 'Por ejemplo: 20K' },
    { clave: 'texto', etiqueta: 'Qué mide', ayuda: 'Por ejemplo: suscriptores en YouTube' },
    { clave: 'color', etiqueta: 'Color', tipo: 'color' },
  ];

  readonly camposVideo: Campo[] = [
    { clave: 'youtube_id', etiqueta: 'Enlace del video', ayuda: 'Pega el enlace de YouTube tal cual.' },
    { clave: 'titulo', etiqueta: 'Título' },
    { clave: 'descripcion', etiqueta: 'Texto debajo del título', ayuda: 'Por ejemplo: 238K vistas', opcional: true },
  ];

  readonly camposHito: Campo[] = [
    { clave: 'fecha', etiqueta: 'Fecha', ayuda: 'Por ejemplo: Noviembre 2026' },
    { clave: 'titulo', etiqueta: 'Qué pasó' },
    { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'area' },
    { clave: 'etiqueta', etiqueta: 'Etiqueta corta', ayuda: 'Por ejemplo: hito' },
    { clave: 'color', etiqueta: 'Color', tipo: 'color' },
  ];
}
