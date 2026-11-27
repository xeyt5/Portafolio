import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface NavigationItem {
  id: string;
  title: string;
  /** ícono de Nerd Font, reemplaza al nombre en pantallas pequeñas */
  icon: string;
  link: string;
  /** nombre corto para la barra en el celular si el normal no cabe */
  corto?: string;
}

@Injectable({
  providedIn: 'root'
})
export class Navigation {
  private platformId = inject(PLATFORM_ID);

  private navigationItems: NavigationItem[] = [
    { id: 'inicio', title: 'Inicio', icon: '', link: '/inicio' },
    { id: 'proyectos', title: 'Proyectos', icon: '', link: '/proyectos' },
    { id: 'experience', title: 'Experiencia', icon: '', link: '/experience' },
    { id: 'social', title: 'Mi canal', icon: '', link: '/social' },
    { id: 'patrocinadores', title: 'Patrocinadores', corto: 'Patrocinios', icon: '\uf004', link: '/patrocinadores' },
  ];

  private adminNavigationItems: NavigationItem[] = [
    { id: 'dashboard-admin', title: 'Inicio', icon: '', link: '/dashboard-admin' },
    { id: 'proyectos-admin', title: 'Proyectos', icon: '', link: '/projects-admin' },
    { id: 'experience-admin', title: 'Experiencia', icon: '', link: '/experience-admin' },
    { id: 'social-admin', title: 'Mi canal', icon: '', link: '/social-admin' },
  ];

  get(): NavigationItem[] {
    if (!isPlatformBrowser(this.platformId)) {
      return this.navigationItems;
    }
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      const user = JSON.parse(userStr);
      const isAdmin = user.is_staff || user.is_superuser || user.role === 'admin';
      return isAdmin ? this.adminNavigationItems : this.navigationItems;
    }
    return this.navigationItems;
  }
}
