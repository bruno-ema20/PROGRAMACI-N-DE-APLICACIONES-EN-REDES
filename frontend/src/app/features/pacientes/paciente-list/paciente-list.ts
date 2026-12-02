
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
  PacienteService
} from '../../../core/services/paciente.service';

import {
  PacienteResponse
} from '../../../models/paciente.model';

import {
  obtenerMensajeError
} from '../../../core/utils/http-error.util';

import {
  calcularEdad
} from '../../../core/utils/fecha.util';

import {
  Loading
} from '../../../shared/components/loading/loading';

import {
  EmptyState
} from '../../../shared/components/empty-state/empty-state';

import {
  ConfirmDialog
} from '../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-paciente-list',
  imports: [
    RouterLink,
    Loading,
    EmptyState,
    ConfirmDialog
  ],
  templateUrl: './paciente-list.html',
  styleUrl: './paciente-list.css'
})
export class PacienteList implements OnInit {

  private readonly pacienteService =
    inject(PacienteService);

  private readonly destroyRef = inject(DestroyRef);

  readonly pacientes = signal<PacienteResponse[]>([]);

  readonly busqueda = signal('');

  readonly cargando = signal(true);

  readonly eliminando = signal(false);

  readonly error = signal('');

  readonly errorOperacion = signal('');

  readonly exito = signal('');

  readonly calcularEdad = calcularEdad;

  readonly pacienteSeleccionado =
    signal<PacienteResponse | null>(null);

  readonly pacientesFiltrados = computed(() => {

    const termino = this.normalizar(this.busqueda());

    if (!termino) {
      return this.pacientes();
    }

    return this.pacientes().filter(paciente => {

      const contenido = this.normalizar([

        paciente.nombre,
        paciente.apellido,
        paciente.cedula,
        paciente.telefono

      ].join(' '));

      return contenido.includes(termino);

    });

  });

  ngOnInit(): void {

    const mensaje = history.state?.mensajeExito;

    if (typeof mensaje === 'string') {

      this.exito.set(mensaje);

      const estado = { ...history.state };

      delete estado.mensajeExito;

      history.replaceState(estado, '');

    }

    this.cargarPacientes();

  }

  cargarPacientes(): void {

    this.cargando.set(true);

    this.error.set('');

    this.pacienteService.listar().pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.cargando.set(false))

    ).subscribe({

      next: pacientes => {

        this.pacientes.set(pacientes);

      },

      error: error => {

        this.error.set(
          obtenerMensajeError(
            error,
            'No se pudo cargar el listado de pacientes.'
          )
        );

      }

    });

  }

  actualizarBusqueda(event: Event): void {

    const input = event.target as HTMLInputElement;

    this.busqueda.set(input.value);

  }

  limpiarBusqueda(): void {

    this.busqueda.set('');

  }

  solicitarEliminacion(
    paciente: PacienteResponse
  ): void {

    this.errorOperacion.set('');

    this.exito.set('');

    this.pacienteSeleccionado.set(paciente);

  }

  cancelarEliminacion(): void {

    if (!this.eliminando()) {

      this.pacienteSeleccionado.set(null);

    }

  }

  confirmarEliminacion(): void {

    const paciente = this.pacienteSeleccionado();

    if (!paciente || this.eliminando()) {
      return;
    }

    this.eliminando.set(true);

    this.pacienteService.eliminar(paciente.id).pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.eliminando.set(false))

    ).subscribe({

      next: () => {

        this.pacientes.update(pacientes =>
          pacientes.filter(
            item => item.id !== paciente.id
          )
        );

        this.pacienteSeleccionado.set(null);

        this.exito.set(
          'El paciente fue eliminado correctamente.'
        );

      },

      error: error => {

        this.pacienteSeleccionado.set(null);

        this.errorOperacion.set(
          obtenerMensajeError(
            error,
            'No se pudo eliminar el paciente.'
          )
        );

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
