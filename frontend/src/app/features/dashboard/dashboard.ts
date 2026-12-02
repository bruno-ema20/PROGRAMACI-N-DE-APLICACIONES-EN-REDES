
import {
  Component,
  inject,
  signal,
  computed,
  OnInit,
  DestroyRef
} from '@angular/core';

import {
  DatePipe
} from '@angular/common';

import {
  RouterLink
} from '@angular/router';

import {
  HttpErrorResponse
} from '@angular/common/http';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  forkJoin,
  map,
  finalize,
  Observable
} from 'rxjs';

import {
  SessionService
} from '../../core/services/session.service';

import {
  MedicoService
} from '../../core/services/medico.service';

import {
  PacienteService
} from '../../core/services/paciente.service';

import {
  CitaService
} from '../../core/services/cita.service';

import {
  CitaResponse
} from '../../models/cita.model';

import {
  Loading
} from '../../shared/components/loading/loading';

import {
  EmptyState
} from '../../shared/components/empty-state/empty-state';

import {
  StatusBadge
} from '../../shared/components/status-badge/status-badge';

interface DashboardData {
  totalMedicos: number;
  totalPacientes: number;
  citas: CitaResponse[];
}

@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink,
    DatePipe,
    Loading,
    EmptyState,
    StatusBadge
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  readonly session = inject(SessionService);

  private readonly medicoService = inject(MedicoService);
  private readonly pacienteService = inject(PacienteService);
  private readonly citaService = inject(CitaService);
  private readonly destroyRef = inject(DestroyRef);

  readonly cargando = signal(true);
  readonly error = signal('');

  readonly totalMedicos = signal(0);
  readonly totalPacientes = signal(0);

  readonly citas = signal<CitaResponse[]>([]);

  readonly fechaReferencia = signal(Date.now());

  readonly totalCitas = computed(
    () => this.citas().length
  );

  readonly citasPendientes = computed(
    () => this.citas().filter(
      cita => cita.estado === 'PENDIENTE'
    ).length
  );

  readonly citasAtendidas = computed(
    () => this.citas().filter(
      cita => cita.estado === 'ATENDIDA'
    ).length
  );

  readonly citasCanceladas = computed(
    () => this.citas().filter(
      cita => cita.estado === 'CANCELADA'
    ).length
  );

  readonly citasHoy = computed(() => {

    const hoy = new Date(this.fechaReferencia());

    return this.citas().filter(cita => {

      const fecha = new Date(cita.fechaHora);

      return fecha.getFullYear() === hoy.getFullYear()
        && fecha.getMonth() === hoy.getMonth()
        && fecha.getDate() === hoy.getDate();

    }).length;

  });

  readonly proximasCitas = computed(() => {

    const ahora = this.fechaReferencia();

    return this.citas()
      .filter(cita =>
        cita.estado === 'PENDIENTE'
        && new Date(cita.fechaHora).getTime() >= ahora
      )
      .sort((a, b) =>
        new Date(a.fechaHora).getTime()
        - new Date(b.fechaHora).getTime()
      )
      .slice(0, 5);

  });

  readonly porcentajePendientes = computed(
    () => this.calcularPorcentaje(
      this.citasPendientes()
    )
  );

  readonly porcentajeAtendidas = computed(
    () => this.calcularPorcentaje(
      this.citasAtendidas()
    )
  );

  readonly porcentajeCanceladas = computed(
    () => this.calcularPorcentaje(
      this.citasCanceladas()
    )
  );

  readonly rutaCitas = computed(
    () => this.session.esAdmin()
      ? '/citas'
      : '/mis-citas'
  );

  ngOnInit(): void {

    this.cargarDatos();

  }

  cargarDatos(): void {

    this.cargando.set(true);
    this.error.set('');

    let solicitud$: Observable<DashboardData>;

    if (this.session.esAdmin()) {

      solicitud$ = forkJoin({

        medicos: this.medicoService.listar(),

        pacientes: this.pacienteService.listar(),

        citas: this.citaService.listar()

      }).pipe(

        map(resultado => ({

          totalMedicos: resultado.medicos.length,

          totalPacientes: resultado.pacientes.length,

          citas: resultado.citas

        }))

      );

    } else if (this.session.esMedico()) {

      solicitud$ = this.citaService.listarMisCitas()
        .pipe(

          map(citas => ({

            totalMedicos: 0,

            totalPacientes: 0,

            citas

          }))

        );

    } else {

      this.error.set('No se pudo identificar el rol del usuario.');
      this.cargando.set(false);

      return;

    }

    solicitud$.pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.cargando.set(false))

    ).subscribe({

      next: resultado => {

        this.totalMedicos.set(
          resultado.totalMedicos
        );

        this.totalPacientes.set(
          resultado.totalPacientes
        );

        this.citas.set(resultado.citas);

        this.fechaReferencia.set(Date.now());

      },

      error: (error: HttpErrorResponse) => {

        if (error.status === 0) {

          this.error.set(
            'No se pudo conectar con el servidor.'
          );

        } else {

          this.error.set(
            error.error?.message ??
            'No se pudo cargar la información del dashboard.'
          );

        }

      }

    });

  }

  private calcularPorcentaje(cantidad: number): number {

    const total = this.totalCitas();

    if (total === 0) {
      return 0;
    }

    return Math.round((cantidad / total) * 100);

  }

}
