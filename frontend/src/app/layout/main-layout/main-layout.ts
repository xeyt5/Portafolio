import { Component, DestroyRef, DOCUMENT, ElementRef, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, NavigationStart, Router, RouterOutlet } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { filter } from 'rxjs';
import { Waybar } from '../waybar/waybar';
import { Launcher } from '../launcher/launcher';
import { Navigation } from '../../core/services/navigation';
import { Escritorio } from '../../core/services/escritorio';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, Waybar, Launcher],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
  host: { '(document:keydown)': 'atajo($event)' },
})
export class MainLayout {
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private workspaces = inject(Navigation).get();
  private workspace = viewChild<ElementRef<HTMLElement>>('workspace');

  readonly escritorio = inject(Escritorio);

  constructor() {
    const raiz = inject(DOCUMENT).documentElement;
    // dirección de la animación: si el workspace es mayor se desliza a la izquierda
    this.router.events.pipe(
      filter((e): e is NavigationStart => e instanceof NavigationStart),
      takeUntilDestroyed(inject(DestroyRef)),
    ).subscribe(e => {
      const destino = this.indiceDe(e.url);
      raiz.dataset['ws'] = destino < this.indiceDe(this.router.url) ? 'prev' : 'next';
    });

    // cada sección empieza arriba, cambiar ?p= dentro de proyectos no mueve la vista
    let rutaActual = this.router.url.split(/[?#]/)[0];
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      takeUntilDestroyed(inject(DestroyRef)),
    ).subscribe(e => {
      const ruta = e.urlAfterRedirects.split(/[?#]/)[0];
      if (ruta !== rutaActual) {
        rutaActual = ruta;
        this.workspace()?.nativeElement.scrollTo(0, 0);
      }
    });
  }

  private indiceDe(url: string): number {
    const ruta = url.split(/[?#]/)[0];
    return this.workspaces.findIndex(ws => ws.link === ruta);
  }

  atajo(evento: KeyboardEvent): void {
    const objetivo = evento.target as HTMLElement;
    if (
      evento.ctrlKey || evento.metaKey || evento.altKey ||
      this.escritorio.launcherAbierto() || this.dialog.openDialogs.length ||
      objetivo.closest('input, textarea, select, [contenteditable]')
    ) {
      return;
    }
    if (evento.key === '/') {
      evento.preventDefault();
      this.escritorio.launcherAbierto.set(true);
      return;
    }
    const workspace = this.workspaces[Number(evento.key) - 1];
    if (workspace) {
      this.router.navigateByUrl(workspace.link);
    }
  }
}
