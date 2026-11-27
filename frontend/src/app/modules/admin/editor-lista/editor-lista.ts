import { booleanAttribute, Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Contenido, leerErrores, Recurso } from '../../../core/services/contenido';
import { AppWindow } from '../../../layout/window/window';
import { ConfirmarDialog, DatosConfirmar } from '../../shared/confirmar-dialog/confirmar-dialog';

export interface Campo {
  clave: string;
  etiqueta: string;
  tipo?: 'texto' | 'area' | 'color';
  ayuda?: string;
  opcional?: boolean;
}

export interface Fila {
  id: number;
  [clave: string]: unknown;
}

export const COLORES = [
  { valor: 'c-red', nombre: 'Rojo' },
  { valor: 'c-peach', nombre: 'Durazno' },
  { valor: 'c-yellow', nombre: 'Amarillo' },
  { valor: 'c-green', nombre: 'Verde' },
  { valor: 'c-teal', nombre: 'Turquesa' },
  { valor: 'c-sapphire', nombre: 'Zafiro' },
  { valor: 'c-blue', nombre: 'Azul' },
  { valor: 'c-mauve', nombre: 'Malva' },
  { valor: 'c-pink', nombre: 'Rosa' },
];

/** ventana para agregar, editar, ordenar y eliminar elementos de una lista de la API */
@Component({
  selector: 'app-editor-lista',
  imports: [AppWindow, FormsModule, RouterLink],
  templateUrl: './editor-lista.html',
  host: { style: 'display: contents' },
})
export class EditorLista implements OnInit {
  private contenido = inject(Contenido);
  private dialog = inject(MatDialog);

  titulo = input.required<string>();
  tag = input('');
  recurso = input.required<Recurso>();
  campos = input.required<Campo[]>();
  /** con artículo para los mensajes: "la experiencia", "el video" */
  singular = input.required<string>();
  /** campo que se usa como nombre de cada fila */
  claveNombre = input('titulo');
  /** campo que se muestra debajo del nombre */
  claveDetalle = input('');
  sitio = input('');
  principal = input(false, { transform: booleanAttribute });

  readonly colores = COLORES;

  filas = signal<Fila[]>([]);
  cargando = signal(true);
  guardando = signal(false);
  /** null = viendo la lista, 'nuevo' o un id = formulario abierto */
  editando = signal<number | 'nuevo' | null>(null);
  error = signal('');
  erroresCampo = signal<Record<string, string>>({});
  estado = signal('');
  borrador: Record<string, string> = {};

  /** el artículo va en minúscula en la frase y sin él en el botón: "el video" queda "agregar video" */
  nombreSingular = computed(() => this.singular().replace(/^(el|la) /, ''));

  ngOnInit(): void {
    this.contenido.listar<Fila>(this.recurso()).subscribe({
      next: filas => {
        this.filas.set(filas);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(leerErrores(error).general);
        this.cargando.set(false);
      },
    });
  }

  nombre(fila: Fila): string {
    return String(fila[this.claveNombre()] ?? '');
  }

  detalle(fila: Fila): string {
    return this.claveDetalle() ? String(fila[this.claveDetalle()] ?? '') : '';
  }

  nuevo(): void {
    this.borrador = {};
    for (const campo of this.campos()) {
      this.borrador[campo.clave] = campo.tipo === 'color' ? 'c-mauve' : '';
    }
    this.abrir('nuevo');
  }

  editar(fila: Fila): void {
    this.borrador = {};
    for (const campo of this.campos()) {
      this.borrador[campo.clave] = String(fila[campo.clave] ?? '');
    }
    this.abrir(fila.id);
  }

  private abrir(destino: number | 'nuevo'): void {
    this.limpiarAvisos();
    this.editando.set(destino);
  }

  cancelar(): void {
    this.limpiarAvisos();
    this.editando.set(null);
  }

  guardar(): void {
    const destino = this.editando();
    if (destino === null || this.guardando()) return;
    this.guardando.set(true);
    this.limpiarAvisos();

    const peticion = destino === 'nuevo'
      ? this.contenido.crear<Fila>(this.recurso(), this.borrador)
      : this.contenido.actualizar<Fila>(this.recurso(), destino, this.borrador);

    peticion.subscribe({
      next: guardada => {
        this.filas.update(filas =>
          destino === 'nuevo' ? [...filas, guardada] : filas.map(f => (f.id === guardada.id ? guardada : f)),
        );
        this.guardando.set(false);
        this.editando.set(null);
        this.estado.set(destino === 'nuevo' ? 'Agregado. Ya se ve en el sitio.' : 'Guardado. Ya se ve en el sitio.');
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
    const anteriores = this.filas();
    const destino = indice + paso;
    if (destino < 0 || destino >= anteriores.length) return;

    const nuevas = [...anteriores];
    [nuevas[indice], nuevas[destino]] = [nuevas[destino], nuevas[indice]];
    this.filas.set(nuevas);
    this.limpiarAvisos();

    this.contenido.reordenar(this.recurso(), nuevas.map(f => f.id)).subscribe({
      next: () => {
        this.estado.set('Orden guardado.');
        this.contenido.recargar();
      },
      error: (error: HttpErrorResponse) => {
        this.filas.set(anteriores);
        this.error.set(leerErrores(error).general);
      },
    });
  }

  eliminar(fila: Fila): void {
    const datos: DatosConfirmar = {
      titulo: `Eliminar ${this.nombreSingular()}`,
      texto: `Se eliminará "${this.nombre(fila)}" del sitio. Esto no se puede deshacer.`,
      accion: 'eliminar',
    };
    this.dialog.open(ConfirmarDialog, { width: '360px', data: datos }).afterClosed().subscribe(confirmado => {
      if (!confirmado) return;
      this.limpiarAvisos();
      this.contenido.borrar(this.recurso(), fila.id).subscribe({
        next: () => {
          this.filas.update(filas => filas.filter(f => f.id !== fila.id));
          this.estado.set('Eliminado.');
          this.contenido.recargar();
        },
        error: (error: HttpErrorResponse) => this.error.set(leerErrores(error).general),
      });
    });
  }

  private limpiarAvisos(): void {
    this.error.set('');
    this.erroresCampo.set({});
    this.estado.set('');
  }
}
