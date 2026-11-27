import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // el panel depende de la sesión del navegador, por eso no se genera en el servidor
  { path: 'dashboard-admin', renderMode: RenderMode.Client },
  { path: 'projects-admin', renderMode: RenderMode.Client },
  { path: 'experience-admin', renderMode: RenderMode.Client },
  { path: 'social-admin', renderMode: RenderMode.Client },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
