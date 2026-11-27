import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../services/auth/auth.service';

/**
 * lo guardado en el navegador se puede modificar, por eso se valida con el servidor,
 * la seguridad real está en la API y esto solo evita mostrar un panel que no va a funcionar
 */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const login = inject(Router).createUrlTree(['/auth/login']);

  if (!auth.isAdmin()) return login;

  return auth.verificar().pipe(
    map(() => true as const),
    catchError(error => {
      if (error.status === 401 || error.status === 403) {
        auth.limpiarSesion();
        return of(login);
      }
      // si el servidor no responde, cada pantalla lo muestra al cargar sus datos
      return of(true as const);
    }),
  );
};
