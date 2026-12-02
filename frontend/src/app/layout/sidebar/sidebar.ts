
import {
  Component,
  inject,
  computed,
  output
} from '@angular/core';

import {
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import {
  SessionService
} from '../../core/services/session.service';

import {
  AuthService
} from '../../core/services/auth.service';

interface MenuItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar {

  readonly session = inject(SessionService);

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly cerrarMenu = output<void>();

  readonly menuItems = computed<MenuItem[]>(() => {

    const dashboard: MenuItem = {
      label: 'Dashboard',
      route: '/dashboard',
      icon: 'layout-dashboard'
    };

    if (this.session.esAdmin()) {

      return [
        dashboard,
        {
          label: 'Médicos',
          route: '/medicos',
          icon: 'stethoscope'
        },
        {
          label: 'Pacientes',
          route: '/pacientes',
          icon: 'users'
        },
        {
          label: 'Citas médicas',
          route: '/citas',
          icon: 'calendar-days'
        }
      ];

    }

    if (this.session.esMedico()) {

      return [
        dashboard,
        {
          label: 'Mis citas',
          route: '/mis-citas',
          icon: 'calendar-days'
        }
      ];

    }

    return [];

  });

  logout(): void {

    this.auth.logout();

    this.cerrarMenu.emit();

    void this.router.navigate(['/login']);

  }

}
