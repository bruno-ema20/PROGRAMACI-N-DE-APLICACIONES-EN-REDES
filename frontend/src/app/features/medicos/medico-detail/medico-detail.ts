
import {
  Component,
  inject,
  signal,
  OnInit,
  DestroyRef
} from '@angular/core';

import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';

import { finalize } from 'rxjs';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  MedicoService
} from '../../../core/services/medico.service';

import {
  MedicoResponse
} from '../../../models/medico.model';

import {
  obtenerMensajeError
} from '../../../core/utils/http-error.util';

import {
  Loading
} from '../../../shared/components/loading/loading';

@Component({
  selector: 'app-medico-detail',
  imports: [
    RouterLink,
    Loading
  ],
  templateUrl: './medico-detail.html',
  styleUrl: './medico-detail.css'
})
export class MedicoDetail implements OnInit {

  private readonly route = inject(ActivatedRoute);

  private readonly medicoService = inject(MedicoService);

  private readonly destroyRef = inject(DestroyRef);

  readonly medico = signal<MedicoResponse | null>(null);

  readonly cargando = signal(true);

  readonly error = signal('');

  ngOnInit(): void {

    this.cargarMedico();

  }

  cargarMedico(): void {

    const id = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (!Number.isSafeInteger(id) || id <= 0) {

      this.error.set('El identificador del médico no es válido.');

      this.cargando.set(false);

      return;

    }

    this.cargando.set(true);

    this.error.set('');

    this.medicoService.obtenerPorId(id).pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.cargando.set(false))

    ).subscribe({

      next: medico => {

        this.medico.set(medico);

      },

      error: error => {

        this.error.set(
          obtenerMensajeError(
            error,
            'No se pudo consultar el médico.'
          )
        );

      }

    });

  }

}
