
import {
  Component,
  inject,
  signal,
  computed,
  OnInit,
  DestroyRef
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import {
  HttpErrorResponse
} from '@angular/common/http';

import {
  forkJoin,
  of,
  finalize
} from 'rxjs';

import {
  takeUntilDestroyed,
  toSignal
} from '@angular/core/rxjs-interop';

import {
  CitaService
} from '../../../core/services/cita.service';

import {
  MedicoService
} from '../../../core/services/medico.service';

import {
  PacienteService
} from '../../../core/services/paciente.service';

import {
  CitaRequest,
  CitaResponse
} from '../../../models/cita.model';

import {
  MedicoResponse
} from '../../../models/medico.model';

import {
  PacienteResponse
} from '../../../models/paciente.model';

import {
  obtenerMensajeError
} from '../../../core/utils/http-error.util';

import {
  fechaLocalHoy,
  fechaHoraLocalActual,
  generarTurnos
} from '../../../core/utils/fecha.util';

import {
  Loading
} from '../../../shared/components/loading/loading';

function textoNoVacio(
  control: AbstractControl
): ValidationErrors | null {

  return typeof control.value === 'string' &&
    !control.value.trim()
      ? { required: true }
      : null;

}

@Component({
  selector: 'app-cita-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Loading
  ],
  templateUrl: './cita-form.html',
  styleUrl: './cita-form.css'
})
export class CitaForm implements OnInit {

  private readonly fb = inject(FormBuilder);

  private readonly citaService = inject(CitaService);

  private readonly medicoService = inject(MedicoService);

  private readonly pacienteService = inject(PacienteService);

  private readonly route = inject(ActivatedRoute);

  private readonly router = inject(Router);

  private readonly destroyRef = inject(DestroyRef);

  private citaId: number | null = null;

  readonly editando = signal(false);

  readonly cargando = signal(true);

  readonly guardando = signal(false);

  readonly error = signal('');

  readonly errorCarga = signal('');

  readonly erroresServidor =
    signal<Record<string, string>>({});

  readonly medicos = signal<MedicoResponse[]>([]);

  readonly pacientes = signal<PacienteResponse[]>([]);

  readonly citas = signal<CitaResponse[]>([]);

  readonly fechaMinima = fechaLocalHoy();

  readonly turnos = generarTurnos();

  readonly formulario = this.fb.nonNullable.group({

    medicoId: [
      0,
      [Validators.required, Validators.min(1)]
    ],

    pacienteId: [
      0,
      [Validators.required, Validators.min(1)]
    ],

    fecha: [
      fechaLocalHoy(),
      Validators.required
    ],

    hora: [
      '',
      Validators.required
    ],

    motivo: [
      '',
      [
        Validators.required,
        textoNoVacio,
        Validators.maxLength(255)
      ]
    ]

  });

  private readonly medicoSeleccionado = toSignal(
    this.formulario.controls.medicoId.valueChanges,
    { initialValue: 0 }
  );

  private readonly fechaSeleccionada = toSignal(
    this.formulario.controls.fecha.valueChanges,
    { initialValue: fechaLocalHoy() }
  );

  readonly turnosDisponibles = computed(() => {

    const medicoId = this.medicoSeleccionado();

    const fecha = this.fechaSeleccionada();

    if (!medicoId || !fecha) {
      return [];
    }

    return this.turnos.map(hora => {

      const fechaHora = `${fecha}T${hora}:00`;

      const ocupado = this.citas().some(cita =>

        cita.id !== this.citaId &&
        cita.medicoId === medicoId &&
        cita.estado !== 'CANCELADA' &&
        cita.fechaHora.slice(0, 16) ===
          fechaHora.slice(0, 16)

      );

      const pasado =
        fechaHora <= fechaHoraLocalActual();

      return {

        hora,

        ocupado,

        pasado,

        disponible: !ocupado && !pasado

      };

    });

  });

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (id !== null) {

      this.editando.set(true);

      const numero = Number(id);

      if (
        !Number.isSafeInteger(numero) ||
        numero <= 0
      ) {

        this.errorCarga.set(
          'El identificador de la cita no es válido.'
        );

        this.cargando.set(false);

        return;

      }

      this.citaId = numero;

    }

    this.formulario.controls.medicoId.valueChanges.pipe(

      takeUntilDestroyed(this.destroyRef)

    ).subscribe(() => {

      this.formulario.controls.hora.setValue('');

    });

    this.formulario.controls.fecha.valueChanges.pipe(

      takeUntilDestroyed(this.destroyRef)

    ).subscribe(() => {

      this.formulario.controls.hora.setValue('');

    });

    this.formulario.valueChanges.pipe(

      takeUntilDestroyed(this.destroyRef)

    ).subscribe(() => {

      this.erroresServidor.set({});

    });

    this.cargarDatos();

  }

  cargarDatos(): void {

    this.cargando.set(true);

    this.errorCarga.set('');

    const cita$ = this.citaId !== null

      ? this.citaService.obtenerPorId(this.citaId)

      : of(null);

    forkJoin({

      medicos: this.medicoService.listar(),

      pacientes: this.pacienteService.listar(),

      citas: this.citaService.listar(),

      cita: cita$

    }).pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.cargando.set(false))

    ).subscribe({

      next: resultado => {

        this.medicos.set(resultado.medicos);

        this.pacientes.set(resultado.pacientes);

        this.citas.set(resultado.citas);

        if (resultado.cita) {

          const cita = resultado.cita;

          if (cita.estado !== 'PENDIENTE') {

            this.errorCarga.set(
              'Solo se pueden reprogramar citas pendientes.'
            );

            return;

          }

          this.formulario.patchValue({

            medicoId: cita.medicoId,

            pacienteId: cita.pacienteId,

            fecha: cita.fechaHora.slice(0, 10),

            hora: cita.fechaHora.slice(11, 16),

            motivo: cita.motivo

          });

        }

      },

      error: error => {

        this.errorCarga.set(
          obtenerMensajeError(
            error,
            'No se pudieron cargar los datos del formulario.'
          )
        );

      }

    });

  }

  seleccionarTurno(hora: string): void {

    const turno = this.turnosDisponibles()
      .find(item => item.hora === hora);

    if (turno?.disponible) {

      this.formulario.controls.hora.setValue(hora);

      this.formulario.controls.hora.markAsTouched();

    }

  }

  guardar(): void {

    if (
      this.guardando() ||
      this.cargando() ||
      this.errorCarga()
    ) {
      return;
    }

    this.error.set('');

    this.erroresServidor.set({});

    if (this.formulario.invalid) {

      this.formulario.markAllAsTouched();

      return;

    }

    const valores = this.formulario.getRawValue();

    const fechaHora =
      `${valores.fecha}T${valores.hora}:00`;

    if (fechaHora <= fechaHoraLocalActual()) {

      this.error.set(
        'La fecha y hora deben ser futuras.'
      );

      return;

    }

    const turno = this.turnosDisponibles()
      .find(item => item.hora === valores.hora);

    if (!turno?.disponible) {

      this.error.set(
        'El horario seleccionado no está disponible.'
      );

      return;

    }

    const datos: CitaRequest = {

      medicoId: valores.medicoId,

      pacienteId: valores.pacienteId,

      fechaHora,

      motivo: valores.motivo.trim()

    };

    const solicitud$ = this.citaId !== null

      ? this.citaService.actualizar(this.citaId, datos)

      : this.citaService.crear(datos);

    this.guardando.set(true);

    solicitud$.pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.guardando.set(false))

    ).subscribe({

      next: () => {

        void this.router.navigate(['/citas'], {

          state: {

            mensajeExito: this.editando()

              ? 'La cita fue reprogramada correctamente.'

              : 'La cita fue registrada correctamente.'

          }

        });

      },

      error: (error: HttpErrorResponse) => {

        this.error.set(
          obtenerMensajeError(
            error,
            'No se pudo guardar la cita.'
          )
        );

        const errores = error.error?.errors;

        if (
          errores &&
          typeof errores === 'object' &&
          !Array.isArray(errores)
        ) {

          this.erroresServidor.set(errores);

        }

        if (error.status === 409) {

          this.actualizarDisponibilidad();

        }

      }

    });

  }

  actualizarDisponibilidad(): void {

    this.citaService.listar().pipe(

      takeUntilDestroyed(this.destroyRef)

    ).subscribe({

      next: citas => {

        this.citas.set(citas);

        const hora = this.formulario.controls.hora.value;

        const turno = this.turnosDisponibles()
          .find(item => item.hora === hora);

        if (!turno?.disponible) {

          this.formulario.controls.hora.setValue('');

        }

      },

      error: () => {

        this.error.set(
          'No se pudo actualizar la disponibilidad. ' +
          'Reintenta antes de guardar.'
        );

      }

    });

  }

  mensajeCampo(
    campo: keyof typeof this.formulario.controls
  ): string {

    const claveServidor =
      campo === 'fecha' || campo === 'hora'
        ? 'fechaHora'
        : campo;

    const errorServidor =
      this.erroresServidor()[claveServidor];

    if (errorServidor) {
      return errorServidor;
    }

    const control = this.formulario.controls[campo];

    if (!control.touched || !control.errors) {
      return '';
    }

    if (
      control.hasError('required') ||
      control.hasError('min')
    ) {

      return 'Este campo es obligatorio.';

    }

    if (control.hasError('maxlength')) {

      return 'El motivo no puede superar 255 caracteres.';

    }

    return 'El valor ingresado no es válido.';

  }

}
