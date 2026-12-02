
import {
  Component,
  inject,
  signal,
  effect
} from '@angular/core';

import {
  Router,
  RouterOutlet,
  ActivatedRoute,
  NavigationEnd
} from '@angular/router';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import { filter } from 'rxjs';

import { Sidebar } from '../sidebar/sidebar';
import { Header } from '../header/header';

import {
  SessionService
} from '../../core/services/session.service';

@Component({
  selector: 'app-main-layout',
  imports: [
    RouterOutlet,
    Sidebar,
    Header
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css'
})
export class MainLayout {

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly session = inject(SessionService);

  readonly titulo = signal('Dashboard');

  readonly menuAbierto = signal(false);

  constructor() {


    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntilDestroyed()
    ).subscribe(() => {

      this.actualizarTitulo();
      this.menuAbierto.set(false);

    });

    effect(() => {

      if (!this.session.autenticado()) {

        void this.router.navigate(
          ['/login'],
          { replaceUrl: true }
        );

      }

    });

  }

  private actualizarTitulo(): void {

    let ruta = this.route;

    while (ruta.firstChild) {
      ruta = ruta.firstChild;
    }

    this.titulo.set(
      ruta.snapshot.data['title'] ?? 'Agenda Médica'
    );

  }

}
