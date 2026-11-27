import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Proyecto } from '../../../core/data/portafolio';
import { Contenido } from '../../../core/services/contenido';
import { AppWindow } from '../../../layout/window/window';

/** lista de proyectos a la izquierda y detalle a la derecha, estilo yazi */
@Component({
  selector: 'app-proyectos',
  imports: [AppWindow],
  templateUrl: './proyectos.html',
  styleUrl: './proyectos.css',
  host: { '(document:keydown)': 'tecla($event)' },
})
export class Proyectos {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly proyectos = inject(Contenido).proyectos;
  slug = signal(this.proyectos()[0]?.slug ?? '');
  captura = signal(0);

  indice = computed(() => Math.max(0, this.proyectos().findIndex(p => p.slug === this.slug())));
  actual = computed<Proyecto>(() => this.proyectos()[this.indice()]);

  constructor() {
    // ?p=slug sirve para abrir un proyecto directo desde el launcher o el inicio
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      const pedido = params.get('p');
      if (pedido && pedido !== this.slug()) {
        this.slug.set(pedido);
        this.captura.set(0);
      }
    });
  }

  elegir(proyecto: Proyecto): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: { p: proyecto.slug }, replaceUrl: true });
    this.slug.set(proyecto.slug);
    this.captura.set(0);
  }

  /** en pantallas pequeñas el detalle queda debajo de la lista, así que se hace scroll hasta él */
  abrir(proyecto: Proyecto): void {
    this.elegir(proyecto);
    if (window.matchMedia('(max-width: 999px)').matches) {
      document.querySelector('app-window.vista')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  tecla(evento: KeyboardEvent): void {
    const objetivo = evento.target as HTMLElement;
    if (
      evento.ctrlKey || evento.metaKey || evento.altKey ||
      objetivo.closest('input, textarea, select, [role="dialog"], .cdk-overlay-container')
    ) {
      return;
    }
    const lista = this.proyectos();
    const total = lista.length;
    if (!total) return;
    if (evento.key === 'j' || evento.key === 'ArrowDown') {
      this.elegir(lista[(this.indice() + 1) % total]);
    } else if (evento.key === 'k' || evento.key === 'ArrowUp') {
      this.elegir(lista[(this.indice() - 1 + total) % total]);
    } else {
      return;
    }
    evento.preventDefault();
  }
}
