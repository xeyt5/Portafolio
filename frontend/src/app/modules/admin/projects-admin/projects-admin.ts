import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Observable, of } from 'rxjs';
import { Contenido, ImagenApi, leerErrores, ProyectoApi } from '../../../core/services/contenido';
import { Enlace } from '../../../core/data/portafolio';
import { AppWindow } from '../../../layout/window/window';
import { ConfirmarDialog, DatosConfirmar } from '../../shared/confirmar-dialog/confirmar-dialog';

interface Borrador {
  titulo: string;
  resumen: string;
  descripcion: string;
  stack: string;
  plataformas: string;
  arbol: string;
  enlaces: Enlace[];
}

const MAXIMO_IMAGENES = 3;

function vacio(): Borrador {
  return { titulo: '', resumen: '', descripcion: '', stack: '', plataformas: '', arbol: '', enlaces: [] };
}

function desdeProyecto(p: ProyectoApi): Borrador {
  return {
    titulo: p.titulo,
    resumen: p.resumen,
    descripcion: p.descripcion,
    stack: p.stack.join(', '),
    plataformas: p.plataformas,
    arbol: p.arbol.join(', '),
    enlaces: p.enlaces.map(e => ({ ...e })),
  };
}

function lista(texto: string): string[] {
  return texto.split(',').map(t => t.trim()).filter(Boolean);
}

/** lista de proyectos a la izquierda y el formulario a la derecha, igual que en la parte pública */
@Component({
  selector: 'app-projects-admin',
  imports: [AppWindow, FormsModule, RouterLink],
  templateUrl: './projects-admin.html',
  styleUrl: './projects-admin.css'
})
export class ProjectsAdmin implements OnInit {
  private contenido = inject(Contenido);
  private dialog = inject(MatDialog);

  readonly maximoImagenes = MAXIMO_IMAGENES;

  proyectos = signal<ProyectoApi[]>([]);
  cargando = signal(true);
  guardando = signal(false);
  subiendo = signal(false);
  /** null = nada abierto, 'nuevo' o un id = proyecto que está en el formulario */
  seleccion = signal<number | 'nuevo' | null>(null);
  error = signal('');
  erroresCampo = signal<Record<string, string>>({});
  estado = signal('');

  borrador: Borrador = vacio();
  private original = JSON.stringify(this.borrador);

  actual = computed(() => this.proyectos().find(p => p.id === this.seleccion()) ?? null);
  tagFicha = computed(() => {
    const proyecto = this.actual();
    return proyecto ? `nvim ${proyecto.slug}/README.md` : 'nvim README.md';
  });

  ngOnInit(): void {
    this.contenido.listar<ProyectoApi>('proyectos').subscribe({
      next: proyectos => {
        this.proyectos.set(proyectos);
        if (proyectos.length) this.abrir(proyectos[0]);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(leerErrores(error).general);
        this.cargando.set(false);
      },
    });
  }

  private abrir(proyecto: ProyectoApi): void {
    this.cargarBorrador(desdeProyecto(proyecto));
    this.seleccion.set(proyecto.id);
    this.limpiarAvisos();
  }

  private cargarBorrador(borrador: Borrador): void {
    this.borrador = borrador;
    this.original = JSON.stringify(borrador);
  }

  /** antes de cambiar de proyecto se avisa para no perder lo que se estaba escribiendo */
  private puedeSalir(): Observable<boolean> {
    if (JSON.stringify(this.borrador) === this.original) return of(true);
    const datos: DatosConfirmar = {
      titulo: 'Cambios sin guardar',
      texto: 'Si sales de esta ficha perderás lo que escribiste.',
      accion: 'descartar',
    };
    return this.dialog.open<ConfirmarDialog, DatosConfirmar, boolean>(ConfirmarDialog, { width: '360px', data: datos })
      .afterClosed() as Observable<boolean>;
  }

  elegir(proyecto: ProyectoApi): void {
    if (proyecto.id === this.seleccion()) return;
    this.puedeSalir().subscribe(salir => {
      if (salir) this.abrir(proyecto);
    });
  }

  nuevo(): void {
    if (this.seleccion() === 'nuevo') return;
    this.puedeSalir().subscribe(salir => {
      if (!salir) return;
      this.cargarBorrador(vacio());
      this.seleccion.set('nuevo');
      this.limpiarAvisos();
    });
  }

  agregarEnlace(): void {
    this.borrador.enlaces.push({ texto: '', url: '' });
  }

  quitarEnlace(indice: number): void {
    this.borrador.enlaces.splice(indice, 1);
  }

  guardar(): void {
    const destino = this.seleccion();
    if (destino === null || this.guardando()) return;
    this.guardando.set(true);
    this.limpiarAvisos();

    const datos = {
      titulo: this.borrador.titulo,
      resumen: this.borrador.resumen,
      descripcion: this.borrador.descripcion,
      stack: lista(this.borrador.stack),
      plataformas: this.borrador.plataformas,
      arbol: lista(this.borrador.arbol),
      enlaces: this.borrador.enlaces.filter(e => e.texto.trim() || e.url.trim()),
    };
    const peticion = destino === 'nuevo'
      ? this.contenido.crear<ProyectoApi>('proyectos', datos)
      : this.contenido.actualizar<ProyectoApi>('proyectos', destino, datos);

    peticion.subscribe({
      next: guardado => {
        this.proyectos.update(lista =>
          destino === 'nuevo' ? [...lista, guardado] : lista.map(p => (p.id === guardado.id ? guardado : p)),
        );
        this.abrir(guardado);
        this.guardando.set(false);
        this.estado.set(
          destino === 'nuevo' ? 'Proyecto creado. Ya puedes agregarle capturas.' : 'Guardado. Ya se ve en el sitio.',
        );
        this.contenido.recargar();
      },
      error: (error: HttpErrorResponse) => {
        const errores = leerErrores(error);
        this.error.set(errores.general);
        this.erroresCampo.set(errores.campos);
        this.guardando.set(false);
      },
    });
  }

  mover(indice: number, paso: -1 | 1): void {
    const anteriores = this.proyectos();
    const destino = indice + paso;
    if (destino < 0 || destino >= anteriores.length) return;

    const nuevos = [...anteriores];
    [nuevos[indice], nuevos[destino]] = [nuevos[destino], nuevos[indice]];
    this.proyectos.set(nuevos);
    this.limpiarAvisos();

    this.contenido.reordenar('proyectos', nuevos.map(p => p.id)).subscribe({
      next: () => {
        this.estado.set('Orden guardado.');
        this.contenido.recargar();
      },
      error: (error: HttpErrorResponse) => {
        this.proyectos.set(anteriores);
        this.error.set(leerErrores(error).general);
      },
    });
  }

  eliminar(proyecto: ProyectoApi): void {
    const datos: DatosConfirmar = {
      titulo: 'Eliminar proyecto',
      texto: `Se eliminará "${proyecto.titulo}" del sitio, junto con sus capturas. Esto no se puede deshacer.`,
      accion: 'eliminar',
    };
    this.dialog.open(ConfirmarDialog, { width: '360px', data: datos }).afterClosed().subscribe(confirmado => {
      if (!confirmado) return;
      this.limpiarAvisos();
      this.contenido.borrar('proyectos', proyecto.id).subscribe({
        next: () => {
          const restantes = this.proyectos().filter(p => p.id !== proyecto.id);
          this.proyectos.set(restantes);
          if (this.seleccion() === proyecto.id) {
            if (restantes.length) {
              this.abrir(restantes[0]);
            } else {
              this.cargarBorrador(vacio());
              this.seleccion.set(null);
            }
          }
          this.estado.set('Proyecto eliminado.');
          this.contenido.recargar();
        },
        error: (error: HttpErrorResponse) => this.error.set(leerErrores(error).general),
      });
    });
  }

  subirImagen(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const archivo = campo.files?.[0];
    const proyecto = this.actual();
    campo.value = '';
    if (!archivo || !proyecto) return;

    this.subiendo.set(true);
    this.limpiarAvisos();
    this.contenido.subirImagen(proyecto.id, archivo).subscribe({
      next: actualizado => {
        this.actualizarImagenes(actualizado);
        this.subiendo.set(false);
        this.estado.set('Captura agregada.');
      },
      error: (error: HttpErrorResponse) => {
        const errores = leerErrores(error);
        this.error.set(errores.campos['imagen'] ?? errores.general);
        this.subiendo.set(false);
      },
    });
  }

  quitarImagen(imagen: ImagenApi): void {
    const proyecto = this.actual();
    if (!proyecto) return;
    const datos: DatosConfirmar = {
      titulo: 'Quitar captura',
      texto: 'La captura se borrará del sitio. Esto no se puede deshacer.',
      accion: 'quitar',
    };
    this.dialog.open(ConfirmarDialog, { width: '360px', data: datos }).afterClosed().subscribe(confirmado => {
      if (!confirmado) return;
      this.limpiarAvisos();
      this.contenido.borrarImagen(proyecto.id, imagen.id).subscribe({
        next: actualizado => {
          this.actualizarImagenes(actualizado);
          this.estado.set('Captura quitada.');
        },
        error: (error: HttpErrorResponse) => this.error.set(leerErrores(error).general),
      });
    });
  }

  /** solo actualiza las imágenes, no toca lo que se está escribiendo en el formulario */
  private actualizarImagenes(actualizado: ProyectoApi): void {
    this.proyectos.update(lista => lista.map(p => (p.id === actualizado.id ? actualizado : p)));
    this.contenido.recargar();
  }

  private limpiarAvisos(): void {
    this.error.set('');
    this.erroresCampo.set({});
    this.estado.set('');
  }
}
