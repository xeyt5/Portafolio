import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Navigation } from '../../core/services/navigation';
import { Theme } from '../../core/services/tema/theme';
import { AuthService } from '../../core/services/auth/auth.service';
import { Escritorio } from '../../core/services/escritorio';
import { REDES } from '../../core/data/portafolio';
import { ConfirmLogoutDialog } from '../../modules/shared/confirm-logout-dialog/confirm-logout-dialog';

@Component({
  selector: 'app-waybar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './waybar.html',
  styleUrl: './waybar.css',
})
export class Waybar {
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private formatoFecha = new Intl.DateTimeFormat('es', { weekday: 'short', day: '2-digit', month: 'short' });
  private formatoHora = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit', hour12: false });

  readonly auth = inject(AuthService);
  readonly tema = inject(Theme);
  readonly escritorio = inject(Escritorio);
  readonly redes = REDES;
  readonly workspaces = inject(Navigation).get();

  oscuro = toSignal(this.tema.isDarkTheme$, { requireSync: true });
  fecha = signal('');
  hora = signal('');

  constructor() {
    const destroyRef = inject(DestroyRef);
    // solo en el navegador para que el reloj no se quede fijo en el prerender
    afterNextRender(() => {
      this.actualizarReloj();
      const reloj = setInterval(() => this.actualizarReloj(), 10_000);
      destroyRef.onDestroy(() => clearInterval(reloj));
    });
  }

  private actualizarReloj(): void {
    const ahora = new Date();
    this.fecha.set(this.formatoFecha.format(ahora));
    this.hora.set(this.formatoHora.format(ahora));
  }

  cambiarTema(): void {
    this.tema.toggleTheme();
  }

  cerrarSesion(): void {
    this.dialog.open(ConfirmLogoutDialog, { width: '320px' }).afterClosed().subscribe(confirmado => {
      if (confirmado) {
        this.auth.logout();
        this.router.navigate(['/auth/login']);
      }
    });
  }
}
