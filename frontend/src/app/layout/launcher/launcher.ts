import { afterNextRender, Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Escritorio } from '../../core/services/escritorio';
import { Navigation } from '../../core/services/navigation';
import { Theme } from '../../core/services/tema/theme';
import { REDES } from '../../core/data/portafolio';
import { Contenido } from '../../core/services/contenido';

interface Entrada {
  nombre: string;
  detalle: string;
  icono: string;
  accion: () => void;
}

/** launcher estilo rofi: workspaces, proyectos y enlaces */
@Component({
  selector: 'app-launcher',
  templateUrl: './launcher.html',
  styleUrl: './launcher.css',
  host: { '(keydown)': 'tecla($event)' },
})
export class Launcher {
  private escritorio = inject(Escritorio);
  private router = inject(Router);
  private tema = inject(Theme);
  private foco = (typeof document !== 'undefined' ? document.activeElement : null) as HTMLElement | null;

  private buscador = viewChild.required<ElementRef<HTMLInputElement>>('buscador');
  private lista = viewChild.required<ElementRef<HTMLElement>>('lista');

  private entradas: Entrada[] = [
    ...inject(Navigation).get().map(ws => ({
      nombre: ws.title,
      detalle: 'sección',
      icono: ws.icon,
      accion: () => this.router.navigateByUrl(ws.link),
    })),
    ...inject(Contenido).proyectos().map(p => ({
      nombre: p.titulo,
      detalle: p.resumen,
      icono: '',
      accion: () => this.router.navigate(['/proyectos'], { queryParams: { p: p.slug } }),
    })),
    { nombre: 'GitHub', detalle: 'github.com/xeyt5', icono: '', accion: () => window.open(REDES.github, '_blank', 'noopener') },
    { nombre: 'YouTube', detalle: 'youtube.com/@xxeyt', icono: '', accion: () => window.open(REDES.youtube, '_blank', 'noopener') },
    { nombre: 'Cambiar tema', detalle: 'claro u oscuro', icono: '', accion: () => this.tema.toggleTheme() },
  ];

  consulta = signal('');
  indice = signal(0);
  visibles = computed(() => {
    const q = this.consulta().trim().toLowerCase();
    return this.entradas.filter(e => `${e.nombre} ${e.detalle}`.toLowerCase().includes(q));
  });

  constructor() {
    afterNextRender(() => this.buscador().nativeElement.focus());
  }

  escribir(valor: string): void {
    this.consulta.set(valor);
    this.indice.set(0);
  }

  tecla(evento: KeyboardEvent): void {
    const total = this.visibles().length;
    if (evento.key === 'Escape') {
      this.cerrar();
    } else if (evento.key === 'Enter') {
      const entrada = this.visibles()[this.indice()];
      if (entrada) this.ejecutar(entrada);
    } else if ((evento.key === 'ArrowDown' || evento.key === 'ArrowUp' || evento.key === 'Tab') && total) {
      const paso = evento.key === 'ArrowUp' || (evento.key === 'Tab' && evento.shiftKey) ? -1 : 1;
      this.indice.update(i => (i + paso + total) % total);
      queueMicrotask(() => this.lista().nativeElement.children[this.indice()]?.scrollIntoView({ block: 'nearest' }));
    } else {
      return;
    }
    evento.preventDefault();
    evento.stopPropagation();
  }

  ejecutar(entrada: Entrada): void {
    this.cerrar();
    entrada.accion();
  }

  cerrar(): void {
    this.escritorio.launcherAbierto.set(false);
    this.foco?.focus?.();
  }
}
