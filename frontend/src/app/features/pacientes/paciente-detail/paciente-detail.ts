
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
  PacienteService
} from '../../../core/services/paciente.service';

import {
  PacienteResponse
} from '../../../models/paciente.model';

import {
  obtenerMensajeError
} from '../../../core/utils/http-error.util';

import {
  calcularEdad,
  formatearFecha
} from '../../../core/utils/fecha.util';

import {
  Loading
} from '../../../shared/components/loading/loading';

@Component({
  selector: 'app-paciente-detail',
  imports: [
    RouterLink,
    Loading
  ],
  templateUrl: './paciente-detail.html',
  styleUrl: './paciente-detail.css'
})
export class PacienteDetail implements OnInit {

  private readonly route = inject(ActivatedRoute);

  private readonly pacienteService =
    inject(PacienteService);

  private readonly destroyRef = inject(DestroyRef);

  readonly paciente =
    signal<PacienteResponse | null>(null);

  readonly cargando = signal(true);

  readonly error = signal('');

  readonly calcularEdad = calcularEdad;

  readonly formatearFecha = formatearFecha;

  ngOnInit(): void {

    this.cargarPaciente();

  }

  cargarPaciente(): void {

    const id = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (
      !Number.isSafeInteger(id) ||
      id <= 0
    ) {

      this.error.set(
        'El identificador del paciente no es válido.'
      );

      this.cargando.set(false);

      return;

    }

    this.cargando.set(true);

    this.error.set('');

    this.pacienteService.obtenerPorId(id).pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.cargando.set(false))

    ).subscribe({

      next: paciente => {

        this.paciente.set(paciente);

      },

      error: error => {

        this.error.set(
          obtenerMensajeError(
            error,
            'No se pudo consultar el paciente.'
          )
        );

      }

    });

  }

}
