
import { inject } from '@angular/core';

import {
  CanActivateFn,
  Router
} from '@angular/router';

import { Rol } from '../../models/usuario.model';

import { SessionService } from '../services/session.service';

export const roleGuard = (
  rolesPermitidos: readonly Rol[]
): CanActivateFn => {

  return (route, state) => {

    const session = inject(SessionService);
    const router = inject(Router);

    if (!session.tieneSesionValida()) {
      return router.createUrlTree(['/login']);
    }

    if (session.tieneRol(rolesPermitidos)) {
      return true;
    }

    return router.createUrlTree(['/forbidden']);

  };

};
