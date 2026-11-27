import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface Usuario {
  id: number;
  email: string;
  username: string;
  is_staff: boolean;
  is_superuser: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private enNavegador = isPlatformBrowser(inject(PLATFORM_ID));
  private baseUrl = `${environment.apiUrl}/api/auth`;

  currentUser = signal<Usuario | null>(null);

  constructor() {
    // se revisa antes de la primera navegación porque los guards necesitan saber si hay sesión
    this.loadSesion();
  }

  login(credentials: { username: string; password: string }): Observable<{ token: string; user: Usuario }> {
    return this.http.post<{ token: string; user: Usuario }>(`${this.baseUrl}/login/`, credentials).pipe(
      tap(response => {
        if (this.enNavegador) {
          localStorage.setItem('token', response.token);
          localStorage.setItem('user', JSON.stringify(response.user));
        }
        this.currentUser.set(response.user);
      })
    );
  }

  /** consulta al servidor si el token guardado sigue siendo de un admin */
  verificar(): Observable<{ user: Usuario }> {
    return this.http.get<{ user: Usuario }>(`${this.baseUrl}/me/`);
  }

  private loadSesion(): void {
    if (!this.enNavegador) return;
    const user = localStorage.getItem('user');
    if (!this.token() || !user) return;
    try {
      this.currentUser.set(JSON.parse(user));
    } catch {
      this.limpiarSesion();
    }
  }

  /** invalida el token en el servidor, si falla igual se cierra la sesión local */
  logout(): void {
    const token = this.token();
    if (token) {
      const headers = new HttpHeaders({ Authorization: `Token ${token}` });
      this.http.post(`${this.baseUrl}/logout/`, {}, { headers }).subscribe({ error: () => {} });
    }
    this.limpiarSesion();
  }

  limpiarSesion(): void {
    if (this.enNavegador) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    this.currentUser.set(null);
  }

  token(): string | null {
    return this.enNavegador ? localStorage.getItem('token') : null;
  }

  isLoggedIn(): boolean {
    return this.currentUser() !== null;
  }

  isAdmin(): boolean {
    return this.token() !== null && this.currentUser()?.is_staff === true;
  }
}
