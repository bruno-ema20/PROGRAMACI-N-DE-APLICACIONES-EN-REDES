
import {
  Component,
  inject,
  signal,
  computed,
  OnInit,
  DestroyRef
} from '@angular/core';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { finalize } from 'rxjs';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  CitaService
} from '../../../core/services/cita.service';

import {
  SessionService
} from '../../../core/services/session.service';

import {
  CitaResponse,
  EstadoCita
} from '../../../models/cita.model';

import {
  obtenerMensajeError
} from '../../../core/utils/http-error.util';

import {
  formatearFechaHora
} from '../../../core/utils/fecha.util';

import {
  Loading
} from '../../../shared/components/loading/loading';

import {
  StatusBadge
} from '../../../shared/components/status-badge/status-badge';

import {
  ConfirmDialog
} from '../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-cita-detail',
  imports: [
    RouterLink,
    Loading,
    StatusBadge,
    ConfirmDialog
  ],
  templateUrl: './cita-detail.html',
  styleUrl: './cita-detail.css'
})
export class CitaDetail implements OnInit {

  private readonly citaService = inject(CitaService);

  private readonly route = inject(ActivatedRoute);

  private readonly router = inject(Router);

  private readonly destroyRef = inject(DestroyRef);

  readonly session = inject(SessionService);

  readonly cita = signal<CitaResponse | null>(null);

  readonly cargando = signal(true);

  readonly procesando = signal(false);

  readonly error = signal('');

  readonly errorOperacion = signal('');

  readonly exito = signal('');

  readonly accion =
    signal<EstadoCita | 'ELIMINAR' | null>(null);

  readonly formatearFechaHora = formatearFechaHora;

  readonly rutaRegreso = computed(() =>

    this.session.esAdmin()
      ? '/citas'
      : '/mis-citas'

  );

  readonly tituloConfirmacion = computed(() => {

    switch (this.accion()) {

      case 'ATENDIDA':
        return '¿Marcar cita como atendida?';

      case 'CANCELADA':
        return '¿Cancelar cita?';

      default:
        return '¿Eliminar cita?';

    }

  });

  ngOnInit(): void {

    this.cargarCita();

  }

  cargarCita(): void {

    const id = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (
      !Number.isSafeInteger(id) ||
      id <= 0
    ) {

      this.error.set(
        'El identificador de la cita no es válido.'
      );

      this.cargando.set(false);

      return;

    }

    this.cargando.set(true);

    this.error.set('');

    this.citaService.obtenerPorId(id).pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.cargando.set(false))

    ).subscribe({

      next: cita => this.cita.set(cita),

      error: error => {

        this.cita.set(null);

        this.error.set(
          obtenerMensajeError(
            error,
            'No se pudo consultar la cita.'
          )
        );

      }

    });

  }

  solicitarAccion(
    accion: 'ATENDIDA' | 'CANCELADA' | 'ELIMINAR'
  ): void {

    const cita = this.cita();

    if (!cita || this.procesando()) {
      return;
    }

    if (cita.estado === 'ATENDIDA') {
      return;
    }

    if (
      accion !== 'ATENDIDA' &&
      !this.session.esAdmin()
    ) {
      return;
    }

    if (
      accion !== 'ELIMINAR' &&
      cita.estado !== 'PENDIENTE'
    ) {
      return;
    }

    this.errorOperacion.set('');

    this.exito.set('');

    this.accion.set(accion);

  }

  cancelarAccion(): void {

    if (!this.procesando()) {

      this.accion.set(null);

    }

  }

  confirmarAccion(): void {

    const cita = this.cita();

    const accion = this.accion();

    if (!cita || !accion || this.procesando()) {
      return;
    }

    this.procesando.set(true);

    if (accion === 'ELIMINAR') {

      this.citaService.eliminar(cita.id).pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.procesando.set(false))

      ).subscribe({

        next: () => {

          this.accion.set(null);

          void this.router.navigate(['/citas'], {

            state: {
              mensajeExito:
                'La cita fue eliminada correctamente.'
            }

          });

        },

        error: error => this.manejarError(error)

      });

      return;

    }

    this.citaService.cambiarEstado(
      cita.id,
      { estado: accion }
    ).pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.procesando.set(false))

    ).subscribe({

      next: actualizada => {

        this.cita.set(actualizada);

        this.accion.set(null);

        this.exito.set(
          'El estado de la cita fue actualizado correctamente.'
        );

      },

      error: error => this.manejarError(error)

    });

  }

  private manejarError(error: unknown): void {

    this.accion.set(null);

    this.errorOperacion.set(
      obtenerMensajeError(
        error,
        'No se pudo realizar la operación.'
      )
    );

    this.cargarCita();

  }

}
