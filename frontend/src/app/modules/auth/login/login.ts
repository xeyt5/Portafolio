import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth/auth.service';

/** pantalla de bloqueo estilo hyprlock: escribes la contraseña, Enter y entra al escritorio */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  private campoUsuario = viewChild.required<ElementRef<HTMLInputElement>>('campoUsuario');
  private campoClave = viewChild.required<ElementRef<HTMLInputElement>>('campoClave');

  form = { username: '', password: '' };

  cargando = signal(false);
  mensaje = signal('');
  /** cambia en cada error para repetir la animación de sacudida */
  fallos = signal(0);
  mayusculas = signal(false);
  hora = signal('');
  fecha = signal('');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (this.auth.isAdmin()) {
        this.router.navigate(['/dashboard-admin']);
        return;
      }
      this.campoUsuario().nativeElement.focus();
      this.actualizarReloj();
      const reloj = setInterval(() => this.actualizarReloj(), 10_000);
      destroyRef.onDestroy(() => clearInterval(reloj));
    });
  }

  private actualizarReloj(): void {
    const ahora = new Date();
    this.hora.set(new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit', hour12: false }).format(ahora));
    this.fecha.set(new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' }).format(ahora));
  }

  revisarMayusculas(evento: KeyboardEvent): void {
    this.mayusculas.set(evento.getModifierState?.('CapsLock') ?? false);
  }

  onSubmit(evento: Event): void {
    evento.preventDefault();
    if (this.cargando()) return;

    const username = this.form.username.trim();
    if (!username) {
      this.fallar('Escribe tu usuario.', this.campoUsuario());
      return;
    }
    if (!this.form.password) {
      this.fallar('Escribe tu contraseña.', this.campoClave());
      return;
    }

    this.cargando.set(true);
    this.mensaje.set('');
    this.auth.login({ username, password: this.form.password }).subscribe({
      next: () => {
        // si el servidor no confirma la sesión el guard regresa aquí, así que se desbloquea el formulario
        this.router.navigate(['/dashboard-admin']).finally(() => {
          this.cargando.set(false);
          if (!this.auth.isAdmin()) {
            this.fallar('No se pudo abrir la sesión. Inténtalo de nuevo.', this.campoClave());
          }
        });
      },
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);
        this.form.password = '';
        // el campo sigue deshabilitado hasta el siguiente render, por eso se enfoca después
        setTimeout(() => this.fallar(this.textoDeError(error), this.campoClave()));
      },
    });
  }

  private fallar(mensaje: string, campo: ElementRef<HTMLInputElement>): void {
    this.mensaje.set(mensaje);
    this.fallos.update(n => n + 1);
    campo.nativeElement.focus();
  }

  private textoDeError(error: HttpErrorResponse): string {
    if (error.status === 0) return 'No se pudo conectar con el servidor.';
    if (error.status === 429) return 'Demasiados intentos. Espera un minuto.';
    if (error.status >= 500) return 'El servidor tuvo un problema. Inténtalo más tarde.';
    return 'Usuario o contraseña incorrectos.';
  }
}
