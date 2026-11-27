import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../../core/services/dashboard/dashboard.service';
import { leerErrores } from '../../../core/services/contenido';
import { AppWindow } from '../../../layout/window/window';

interface Perfil {
  descripcion: string;
  imagen: string | null;
}

@Component({
  selector: 'app-dashboard-admin',
  imports: [FormsModule, AppWindow, RouterLink],
  templateUrl: './dashboard-admin.html',
  styleUrl: './dashboard-admin.css'
})
export class DashboardAdmin implements OnInit {
  private dashboardService = inject(DashboardService);

  readonly maximo = 255;

  perfil = signal<Perfil | null>(null);
  cargando = signal(true);
  guardando = signal(false);
  editando = signal(false);
  error = signal('');
  estado = signal('');
  vistaPrevia = signal<string | null>(null);

  descripcion = signal('');
  private imagenFile: File | null = null;

  foto = computed(() => this.vistaPrevia() || this.perfil()?.imagen || 'perfil.webp');

  constructor() {
    inject(DestroyRef).onDestroy(() => this.soltarVistaPrevia());
  }

  ngOnInit(): void {
    this.dashboardService.getDashboardData().subscribe({
      next: res => {
        this.perfil.set(res.data.dashboard);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(leerErrores(error).general);
        this.cargando.set(false);
      },
    });
  }

  editar(): void {
    this.descripcion.set(this.perfil()?.descripcion ?? '');
    this.error.set('');
    this.estado.set('');
    this.editando.set(true);
  }

  cancelar(): void {
    this.soltarVistaPrevia();
    this.imagenFile = null;
    this.error.set('');
    this.editando.set(false);
  }

  elegirImagen(evento: Event): void {
    const archivo = (evento.target as HTMLInputElement).files?.[0];
    if (!archivo) return;
    this.soltarVistaPrevia();
    this.imagenFile = archivo;
    this.vistaPrevia.set(URL.createObjectURL(archivo));
  }

  guardar(): void {
    if (this.guardando()) return;
    this.guardando.set(true);
    this.error.set('');

    const datos = new FormData();
    datos.append('descripcion', this.descripcion());
    if (this.imagenFile) datos.append('imagen', this.imagenFile);

    this.dashboardService.updateDashboardData(datos).subscribe({
      next: res => {
        this.perfil.set(res.data.dashboard);
        this.soltarVistaPrevia();
        this.imagenFile = null;
        this.guardando.set(false);
        this.editando.set(false);
        this.estado.set('Guardado. Ya se ve en el sitio.');
      },
      error: (error: HttpErrorResponse) => {
        const errores = leerErrores(error);
        this.error.set(errores.campos['imagen'] ?? errores.campos['descripcion'] ?? errores.general);
        this.guardando.set(false);
      },
    });
  }

  private soltarVistaPrevia(): void {
    const url = this.vistaPrevia();
    if (url) URL.revokeObjectURL(url);
    this.vistaPrevia.set(null);
  }
}
