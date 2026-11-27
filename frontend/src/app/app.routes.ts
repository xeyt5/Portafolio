import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [


  //rutas del usuario
    {
    path: 'auth/login',
    loadComponent: () =>
      import('./modules/auth/login/login').then(m => m.LoginComponent)
  },
  {
    path: '',
    loadComponent: () =>
      import('./layout/main-layout/main-layout').then(m => m.MainLayout),
    children: [
      {
        path: '',
        redirectTo: 'inicio',
        pathMatch: 'full'
      },
      {
        path: 'inicio',
        loadComponent: () =>
          import('./modules/user/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'proyectos',
        loadComponent: () =>
          import('./modules/user/proyectos/proyectos').then(m => m.Proyectos)
      },
      {
        path: 'experience',
        loadComponent: () =>
          import('./modules/user/experience/experience').then(m => m.Experience)
      },
      {
        path: 'social',
        loadComponent: () =>
          import('./modules/user/social/social').then(m => m.Social)
      },
      {
        path: 'patrocinadores',
        loadComponent: () =>
          import('./modules/user/patrocinadores/patrocinadores').then(m => m.Patrocinadores)
      },
      //rutas del admin
      {
        path: 'dashboard-admin',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./modules/admin/dashboard-admin/dashboard-admin').then(m => m.DashboardAdmin)
      },
      {
        path: 'projects-admin',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./modules/admin/projects-admin/projects-admin').then(m => m.ProjectsAdmin)
      },
      {
        path: 'experience-admin',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./modules/admin/experience-admin/experience-admin').then(m => m.ExperienceAdmin)
      },
      {
        path: 'social-admin',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./modules/admin/social-admin/social-admin').then(m => m.SocialAdmin)
      }

    ]
  },
  {
    path: '**',
    redirectTo: 'inicio' 
  },

];
