
import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';

import { SessionService } from '../services/session.service';

export const authInterceptor: HttpInterceptorFn =
  (req, next) => {

    const session = inject(SessionService);

    const apiUrl = new URL(environment.apiUrl);

    const requestUrl = new URL(
      req.url,
      window.location.origin
    );

    const apiPath = apiUrl.pathname.replace(/\/$/, '');

    const esNuestraApi =
      requestUrl.origin === apiUrl.origin &&
      (
        requestUrl.pathname === apiPath ||
        requestUrl.pathname.startsWith(`${apiPath}/`)
      );

    if (!esNuestraApi) {
      return next(req);
    }

    const esLogin =
      requestUrl.pathname === `${apiPath}/auth/login`;

    if (esLogin) {
      return next(req);
    }

    const token = session.obtenerToken();

    const solicitud = token
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        })
      : req;

    return next(solicitud).pipe(

      catchError((error: HttpErrorResponse) => {

        if (
          error.status === 401 &&
          token !== null &&
          session.obtenerToken() === token
        ) {
          session.cerrarSesion();
        }

        return throwError(() => error);

      })

    );

  };
