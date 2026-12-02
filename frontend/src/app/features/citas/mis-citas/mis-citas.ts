
import {
  Component,
  inject,
  signal,
  computed,
  OnInit,
  DestroyRef
} from '@angular/core';

import { RouterLink } from '@angular/router';

import { finalize } from 'rxjs';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  CitaService
} from '../../../core/services/cita.service';

import {
  CitaResponse,
  EstadoCita
} from '../../../models/cita.model';

import {
  obtenerMensajeError
} from '../../../core/utils/http-error.util';

import {
  formatearFechaHora,
  fechaLocalHoy
} from '../../../core/utils/fecha.util';

import {
  Loading
} from '../../../shared/components/loading/loading';

import {
  EmptyState
} from '../../../shared/components/empty-state/empty-state';

import {
  StatusBadge
} from '../../../shared/components/status-badge/status-badge';

import {
  ConfirmDialog
} from '../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-mis-citas',
  imports: [
    RouterLink,
    Loading,
    EmptyState,
    StatusBadge,
    ConfirmDialog
  ],
  templateUrl: './mis-citas.html',
  styleUrl: './mis-citas.css'
})
export class MisCitas implements OnInit {

  private readonly citaService = inject(CitaService);

  private readonly destroyRef = inject(DestroyRef);

  readonly citas = signal<CitaResponse[]>([]);

  readonly cargando = signal(true);

  readonly procesando = signal(false);

  readonly error = signal('');

  readonly errorOperacion = signal('');

  readonly exito = signal('');

  readonly busqueda = signal('');

  readonly filtroEstado =
    signal<EstadoCita | 'TODAS'>('TODAS');

  readonly filtroFecha = signal('');

  readonly seleccion = signal<CitaResponse | null>(null);

  readonly formatearFechaHora = formatearFechaHora;

  readonly pendientes = computed(() =>
    this.citas().filter(
      cita => cita.estado === 'PENDIENTE'
    ).length
  );

  readonly atendidas = computed(() =>
    this.citas().filter(
      cita => cita.estado === 'ATENDIDA'
    ).length
  );

  readonly canceladas = computed(() =>
    this.citas().filter(
      cita => cita.estado === 'CANCELADA'
    ).length
  );

  readonly citasFiltradas = computed(() => {

    const termino = this.normalizar(this.busqueda());

    return this.citas().filter(cita => {

      const contenido = this.normalizar(
        `${cita.pacienteNombre} ` +
        `${cita.pacienteApellido} ${cita.motivo}`
      );

      const coincideBusqueda =
        contenido.includes(termino);

      const coincideEstado =
        this.filtroEstado() === 'TODAS' ||
        cita.estado === this.filtroEstado();

      const coincideFecha =
        !this.filtroFecha() ||
        cita.fechaHora.slice(0, 10) === this.filtroFecha();

      return coincideBusqueda &&
        coincideEstado &&
        coincideFecha;

    });

  });

  readonly mensajeConfirmacion = computed(() => {

    const cita = this.seleccion();

    if (!cita) {
      return '';
    }

    return `¿Confirmas la atención de ` +
      `${cita.pacienteNombre} ${cita.pacienteApellido}? ` +
      'Esta operación no se puede deshacer.';

  });

  ngOnInit(): void {

    this.cargarCitas();

  }

  cargarCitas(): void {

    this.cargando.set(true);

    this.error.set('');

    this.citaService.listarMisCitas().pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.cargando.set(false))

    ).subscribe({

      next: citas => this.citas.set(citas),

      error: error => {

        this.citas.set([]);

        this.error.set(
          obtenerMensajeError(
            error,
            'No se pudieron cargar tus citas.'
          )
        );

      }

    });

  }

  actualizarBusqueda(event: Event): void {

    this.busqueda.set(
      (event.target as HTMLInputElement).value
    );

  }

  actualizarEstado(event: Event): void {

    this.filtroEstado.set(
      (event.target as HTMLSelectElement)
        .value as EstadoCita | 'TODAS'
    );

  }

  actualizarFecha(event: Event): void {

    this.filtroFecha.set(
      (event.target as HTMLInputElement).value
    );

  }

  mostrarCitasDeHoy(): void {

    this.filtroFecha.set(fechaLocalHoy());

  }

  limpiarFiltros(): void {

    this.busqueda.set('');

    this.filtroEstado.set('TODAS');

    this.filtroFecha.set('');

  }

  solicitarAtencion(cita: CitaResponse): void {

    if (
      cita.estado !== 'PENDIENTE' ||
      this.procesando()
    ) {
      return;
    }

    this.errorOperacion.set('');

    this.exito.set('');

    this.seleccion.set(cita);

  }

  cancelarAccion(): void {

    if (!this.procesando()) {

      this.seleccion.set(null);

    }

  }

  confirmarAtencion(): void {

    const cita = this.seleccion();

    if (
      !cita ||
      cita.estado !== 'PENDIENTE' ||
      this.procesando()
    ) {
      return;
    }

    this.procesando.set(true);

    this.citaService.cambiarEstado(
      cita.id,
      { estado: 'ATENDIDA' }
    ).pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.procesando.set(false))

    ).subscribe({

      next: actualizada => {

        this.citas.update(citas =>
          citas.map(item =>
            item.id === actualizada.id
              ? actualizada
              : item
          )
        );

        this.seleccion.set(null);

        this.exito.set(
          'La cita fue marcada como atendida correctamente.'
        );

      },

      error: error => {

        this.seleccion.set(null);

        this.errorOperacion.set(
          obtenerMensajeError(
            error,
            'No se pudo actualizar el estado de la cita.'
          )
        );

        this.cargarCitas();

      }

    });

  }

  private normalizar(texto: string): string {

    return texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  }

}
