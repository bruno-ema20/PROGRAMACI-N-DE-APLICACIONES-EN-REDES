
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
  formatearFechaHora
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

type AccionCita = 'ATENDIDA' | 'CANCELADA' | 'ELIMINAR';

@Component({
  selector: 'app-cita-list',
  imports: [
    RouterLink,
    Loading,
    EmptyState,
    StatusBadge,
    ConfirmDialog
  ],
  templateUrl: './cita-list.html',
  styleUrl: './cita-list.css'
})
export class CitaList implements OnInit {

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

  readonly formatearFechaHora = formatearFechaHora;

  readonly seleccion = signal<{
    cita: CitaResponse;
    accion: AccionCita;
  } | null>(null);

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

      const contenido = this.normalizar([

        cita.medicoNombre,
        cita.medicoApellido,
        cita.medicoEspecialidad,
        cita.pacienteNombre,
        cita.pacienteApellido,
        cita.motivo

      ].join(' '));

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

  readonly tituloConfirmacion = computed(() => {

    switch (this.seleccion()?.accion) {

      case 'ATENDIDA':
        return '¿Marcar cita como atendida?';

      case 'CANCELADA':
        return '¿Cancelar cita médica?';

      default:
        return '¿Eliminar cita médica?';

    }

  });

  readonly mensajeConfirmacion = computed(() => {

    const seleccion = this.seleccion();

    if (!seleccion) {
      return '';
    }

    const cita = seleccion.cita;

    return `Cita de ${cita.pacienteNombre} ` +
      `${cita.pacienteApellido}, programada para ` +
      `${formatearFechaHora(cita.fechaHora)}. ` +
      'Esta operación no se puede deshacer.';

  });

  readonly textoConfirmar = computed(() => {

    switch (this.seleccion()?.accion) {

      case 'ATENDIDA':
        return 'Marcar como atendida';

      case 'CANCELADA':
        return 'Cancelar cita';

      default:
        return 'Eliminar cita';

    }

  });

  ngOnInit(): void {

    const mensaje = history.state?.mensajeExito;

    if (typeof mensaje === 'string') {

      this.exito.set(mensaje);

      const estado = { ...history.state };

      delete estado.mensajeExito;

      history.replaceState(estado, '');

    }

    this.cargarCitas();

  }

  cargarCitas(): void {

    this.cargando.set(true);

    this.error.set('');

    this.citaService.listar().pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.cargando.set(false))

    ).subscribe({

      next: citas => this.citas.set(citas),

      error: error => this.error.set(
        obtenerMensajeError(
          error,
          'No se pudieron cargar las citas.'
        )
      )

    });

  }

  actualizarBusqueda(event: Event): void {

    this.busqueda.set(
      (event.target as HTMLInputElement).value
    );

  }

  actualizarFecha(event: Event): void {

    this.filtroFecha.set(
      (event.target as HTMLInputElement).value
    );

  }

  actualizarEstado(event: Event): void {

    this.filtroEstado.set(
      (event.target as HTMLSelectElement)
        .value as EstadoCita | 'TODAS'
    );

  }

  limpiarFiltros(): void {

    this.busqueda.set('');

    this.filtroEstado.set('TODAS');

    this.filtroFecha.set('');

  }

  solicitarAccion(
    cita: CitaResponse,
    accion: AccionCita
  ): void {

    if (this.procesando()) {
      return;
    }

    if (cita.estado === 'ATENDIDA') {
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

    this.seleccion.set({ cita, accion });

  }

  cancelarAccion(): void {

    if (!this.procesando()) {

      this.seleccion.set(null);

    }

  }

  confirmarAccion(): void {

    const seleccion = this.seleccion();

    if (!seleccion || this.procesando()) {
      return;
    }

    const { cita, accion } = seleccion;

    this.procesando.set(true);

    if (accion === 'ELIMINAR') {

      this.citaService.eliminar(cita.id).pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => this.procesando.set(false))

      ).subscribe({

        next: () => {

          this.citas.update(citas =>
            citas.filter(item => item.id !== cita.id)
          );

          this.seleccion.set(null);

          this.exito.set(
            'La cita fue eliminada correctamente.'
          );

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

        this.citas.update(citas =>
          citas.map(item =>
            item.id === actualizada.id
              ? actualizada
              : item
          )
        );

        this.seleccion.set(null);

        this.exito.set(
          accion === 'ATENDIDA'
            ? 'La cita fue marcada como atendida.'
            : 'La cita fue cancelada correctamente.'
        );

      },

      error: error => this.manejarError(error)

    });

  }

  private manejarError(error: unknown): void {

    this.seleccion.set(null);

    this.errorOperacion.set(
      obtenerMensajeError(
        error,
        'No se pudo realizar la operación.'
      )
    );

    this.cargarCitas();

  }

  private normalizar(texto: string): string {

    return texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  }

}
