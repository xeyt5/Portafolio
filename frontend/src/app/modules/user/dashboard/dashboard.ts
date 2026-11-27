import { afterNextRender, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../../core/services/dashboard/dashboard.service';
import { REDES } from '../../../core/data/portafolio';
import { Contenido } from '../../../core/services/contenido';
import { AppWindow } from '../../../layout/window/window';
import { Playlist } from '../../../layout/playlist/playlist';
import { Terminal } from '../../../layout/terminal/terminal';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, AppWindow, Playlist, Terminal],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private dashboardService = inject(DashboardService);

  readonly redes = REDES;
  private contenido = inject(Contenido);
  readonly estadisticas = this.contenido.estadisticas;
  /** el primero de la lista es el destacado, se cambia reordenando desde el panel */
  readonly destacado = computed(() => this.contenido.proyectos()[0] ?? null);

  /** se usan mientras el backend no tenga foto ni descripción */
  imagen = signal('perfil.webp');
  bio = signal('Creo aplicaciones web y programas de escritorio, y hago videos en español para que cualquiera pueda empezar a usar Linux.');

  readonly tecnologias = [
    { logo: 'javascript', nombre: 'JavaScript' },
    { logo: 'typescript', nombre: 'TypeScript' },
    { logo: 'python', nombre: 'Python' },
    { logo: 'bash', nombre: 'Bash' },
    { logo: 'c', nombre: 'C' },
    { logo: 'html5', nombre: 'HTML' },
    { logo: 'css3', nombre: 'CSS' },
    { logo: 'angular', nombre: 'Angular' },
    { logo: 'django', nombre: 'Django' },
    { logo: 'nodejs', nombre: 'Node.js' },
    { logo: 'tailwindcss', nombre: 'Tailwind' },
    { logo: 'bootstrap', nombre: 'Bootstrap' },
    { logo: 'git', nombre: 'Git' },
    { logo: 'github', nombre: 'GitHub' },
    { logo: 'linux', nombre: 'Linux' },
    { logo: 'mysql', nombre: 'MySQL' },
    { logo: 'vscode', nombre: 'VS Code' },
    { logo: 'postman', nombre: 'Postman' },
  ];

  constructor() {
    // solo en el navegador, en el prerender el perfil se quedaría fijo en el HTML
    afterNextRender(() => {
      this.dashboardService.getDashboardData().subscribe({
        next: res => {
          const { imagen, descripcion } = res.data.dashboard;
          if (imagen) this.imagen.set(imagen);
          if (descripcion) this.bio.set(descripcion);
        },
        // sin backend el workspace sigue funcionando con los textos por defecto
        error: () => {},
      });
    });
  }
}
