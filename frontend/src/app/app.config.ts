import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { provideHttpClient,withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import {
  inject,
  provideAppInitializer
} from '@angular/core';

import {
  firstValueFrom,
  catchError,
  of,
  timeout
} from 'rxjs';

import {
  SessionService
} from './core/services/session.service';

import {
  AuthService
} from './core/services/auth.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes), provideClientHydration(),
    provideHttpClient(withInterceptors([authInterceptor])),provideAppInitializer(() => {
    const session = inject(SessionService);
    const auth = inject(AuthService);
    if (!session.tieneSesionValida()) {
      return;
    }
    return firstValueFrom(
      auth.obtenerUsuarioActual().pipe(
        timeout(10000),
        catchError(() => {
          session.cerrarSesion();
          return of(null);
        })
      )

    );

  })

  ]
};
