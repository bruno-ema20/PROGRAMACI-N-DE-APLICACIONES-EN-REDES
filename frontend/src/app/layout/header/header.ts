
import {
  Component,
  inject,
  input,
  output,
  computed
} from '@angular/core';

import {
  SessionService
} from '../../core/services/session.service';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {

  readonly session = inject(SessionService);

  readonly titulo = input('Dashboard');

  readonly abrirMenu = output<void>();

  readonly inicial = computed(() => {

    const username = this.session.usuario()?.username;

    return username?.charAt(0).toUpperCase() ?? 'U';

  });

  readonly nombreRol = computed(() => {

    return this.session.esAdmin()
      ? 'Administrador'
      : 'Médico';

  });

}
