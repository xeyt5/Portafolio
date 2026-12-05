import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth/auth.service';

/**
 * agrega el token solo a las peticiones que necesitan sesión, las lecturas públicas van sin él
 * para que un token vencido en el navegador no le rompa la página a los visitantes
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(`${environment.apiUrl}/api/`) ||req.url.endsWith('/api/auth/login/')) {
    return next(req);
  }

  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token();
  const necesitaSesion = req.method !== 'GET' || req.url.endsWith('/api/auth/me/');
  const conToken =
    token && necesitaSesion && !req.headers.has('Authorization')
      ? req.clone({ setHeaders: { Authorization: `Token ${token}` } })
      : req;

  return next(conToken).pipe(
    catchError((error: HttpErrorResponse) => {
      const esLogout = req.url.endsWith('/api/auth/logout/');
      if (error.status === 401 && necesitaSesion && !esLogout) {
        auth.limpiarSesion();
        router.navigate(['/auth/login']);
      }
      return throwError(() => error);
    }),
  );
};
