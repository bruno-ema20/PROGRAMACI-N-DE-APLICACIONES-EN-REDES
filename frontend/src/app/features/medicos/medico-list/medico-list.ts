
import {
  Component,
  inject,
  signal,
  computed,
  OnInit,
  DestroyRef
} from '@angular/core';

import { Router, RouterLink } from '@angular/router';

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

import {
  EmptyState
} from '../../../shared/components/empty-state/empty-state';

import {
  ConfirmDialog
} from '../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-medico-list',
  imports: [
    RouterLink,
    Loading,
    EmptyState,
    ConfirmDialog
  ],
  templateUrl: './medico-list.html',
  styleUrl: './medico-list.css'
})
export class MedicoList implements OnInit {

  private readonly medicoService = inject(MedicoService);

  private readonly router = inject(Router);

  private readonly destroyRef = inject(DestroyRef);

  readonly medicos = signal<MedicoResponse[]>([]);

  readonly busqueda = signal('');

  readonly cargando = signal(true);

  readonly eliminando = signal(false);

  readonly error = signal('');

  readonly errorOperacion = signal('');

  readonly exito = signal('');

  readonly medicoSeleccionado =
    signal<MedicoResponse | null>(null);

  readonly medicosFiltrados = computed(() => {

    const termino = this.normalizar(this.busqueda());

    if (!termino) {
      return this.medicos();
    }

    return this.medicos().filter(medico => {

      const contenido = this.normalizar([

        medico.nombre,
        medico.apellido,
        medico.especialidad,
        medico.registroProfesional,
        medico.telefono ?? '',
        medico.username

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

    this.cargarMedicos();

  }

  cargarMedicos(): void {

    this.cargando.set(true);

    this.error.set('');

    this.medicoService.listar().pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.cargando.set(false))

    ).subscribe({

      next: medicos => {

        this.medicos.set(medicos);

      },

      error: error => {

        this.error.set(
          obtenerMensajeError(
            error,
            'No se pudo cargar el listado de médicos.'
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

  solicitarEliminacion(medico: MedicoResponse): void {

    this.errorOperacion.set('');

    this.exito.set('');

    this.medicoSeleccionado.set(medico);

  }

  cancelarEliminacion(): void {

    if (!this.eliminando()) {

      this.medicoSeleccionado.set(null);

    }

  }

  confirmarEliminacion(): void {

    const medico = this.medicoSeleccionado();

    if (!medico || this.eliminando()) {
      return;
    }

    this.eliminando.set(true);

    this.medicoService.eliminar(medico.id).pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.eliminando.set(false))

    ).subscribe({

      next: () => {

        this.medicos.update(medicos =>
          medicos.filter(item => item.id !== medico.id)
        );

        this.medicoSeleccionado.set(null);

        this.exito.set(
          'El médico fue eliminado correctamente.'
        );

      },

      error: error => {

        this.medicoSeleccionado.set(null);

        this.errorOperacion.set(
          obtenerMensajeError(
            error,
            'No se pudo eliminar el médico.'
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
