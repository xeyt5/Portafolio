import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { ActivatedRouteSnapshot, provideRouter, withViewTransitions } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

function rutaFinal(ruta: ActivatedRouteSnapshot) {
  while (ruta.firstChild) ruta = ruta.firstChild;
  return ruta.routeConfig;
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes, withViewTransitions({
      skipInitialTransition: true,
      // solo hace la animación al cambiar de workspace, no al cambiar ?p= en proyectos
      onViewTransitionCreated: ({ transition, from, to }) => {
        if (rutaFinal(from) === rutaFinal(to)) transition.skipTransition();
      },
    })),
    provideClientHydration(withEventReplay())
  ]
};
