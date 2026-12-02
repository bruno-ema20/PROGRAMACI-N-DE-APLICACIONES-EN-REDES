
import {
  Component,
  inject,
  signal,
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

import { finalize } from 'rxjs';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  PacienteService
} from '../../../core/services/paciente.service';

import {
  PacienteRequest
} from '../../../models/paciente.model';

import {
  obtenerMensajeError
} from '../../../core/utils/http-error.util';

import {
  fechaLocalHoy
} from '../../../core/utils/fecha.util';

import {
  Loading
} from '../../../shared/components/loading/loading';

function textoNoVacio(
  control: AbstractControl
): ValidationErrors | null {

  const valor = control.value;

  if (typeof valor === 'string' && !valor.trim()) {

    return { required: true };

  }

  return null;

}

function fechaNoFutura(
  control: AbstractControl
): ValidationErrors | null {

  const valor = control.value;

  if (!valor) {
    return null;
  }

  if (valor > fechaLocalHoy()) {

    return { fechaFutura: true };

  }

  return null;

}

@Component({
  selector: 'app-paciente-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Loading
  ],
  templateUrl: './paciente-form.html',
  styleUrl: './paciente-form.css'
})
export class PacienteForm implements OnInit {

  private readonly fb = inject(FormBuilder);

  private readonly pacienteService =
    inject(PacienteService);

  private readonly route = inject(ActivatedRoute);

  private readonly router = inject(Router);

  private readonly destroyRef = inject(DestroyRef);

  readonly editando = signal(false);

  readonly cargando = signal(false);

  readonly guardando = signal(false);

  readonly error = signal('');

  readonly errorCarga = signal('');

  readonly fechaMaxima = fechaLocalHoy();

  readonly erroresServidor =
    signal<Record<string, string>>({});

  private pacienteId: number | null = null;

  readonly formulario = this.fb.nonNullable.group({

    nombre: [
      '',
      [
        Validators.required,
        textoNoVacio,
        Validators.maxLength(80)
      ]
    ],

    apellido: [
      '',
      [
        Validators.required,
        textoNoVacio,
        Validators.maxLength(80)
      ]
    ],

    cedula: [
      '',
      [
        Validators.required,
        textoNoVacio,
        Validators.maxLength(20)
      ]
    ],

    telefono: [
      '',
      [
        Validators.required,
        textoNoVacio,
        Validators.maxLength(20)
      ]
    ],

    fechaNacimiento: [
      '',
      [
        Validators.required,
        fechaNoFutura
      ]
    ]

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
          'El identificador del paciente no es válido.'
        );

        return;

      }

      this.pacienteId = numero;

      this.cargarPaciente();

    }

    this.formulario.valueChanges.pipe(

      takeUntilDestroyed(this.destroyRef)

    ).subscribe(() => {

      this.erroresServidor.set({});

    });

  }

  cargarPaciente(): void {

    if (this.pacienteId === null) {
      return;
    }

    this.cargando.set(true);

    this.errorCarga.set('');

    this.pacienteService.obtenerPorId(
      this.pacienteId
    ).pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.cargando.set(false))

    ).subscribe({

      next: paciente => {

        this.formulario.patchValue({

          nombre: paciente.nombre,

          apellido: paciente.apellido,

          cedula: paciente.cedula,

          telefono: paciente.telefono,

          fechaNacimiento: paciente.fechaNacimiento

        });

      },

      error: error => {

        this.errorCarga.set(
          obtenerMensajeError(
            error,
            'No se pudieron cargar los datos del paciente.'
          )
        );

      }

    });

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

    const datos: PacienteRequest = {

      nombre: valores.nombre.trim(),

      apellido: valores.apellido.trim(),

      cedula: valores.cedula.trim(),

      telefono: valores.telefono.trim(),

      fechaNacimiento: valores.fechaNacimiento

    };

    if (
      this.editando() &&
      this.pacienteId === null
    ) {
      return;
    }

    const solicitud$ = this.pacienteId !== null

      ? this.pacienteService.actualizar(
          this.pacienteId,
          datos
        )

      : this.pacienteService.crear(datos);

    this.guardando.set(true);

    solicitud$.pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.guardando.set(false))

    ).subscribe({

      next: () => {

        const mensaje = this.editando()

          ? 'El paciente fue actualizado correctamente.'

          : 'El paciente fue registrado correctamente.';

        void this.router.navigate(['/pacientes'], {

          state: {
            mensajeExito: mensaje
          }

        });

      },

      error: (error: HttpErrorResponse) => {

        this.error.set(
          obtenerMensajeError(
            error,
            'No se pudo guardar el paciente.'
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

      }

    });

  }

  mensajeCampo(
    campo: keyof typeof this.formulario.controls
  ): string {

    const errorServidor =
      this.erroresServidor()[campo];

    if (errorServidor) {
      return errorServidor;
    }

    const control = this.formulario.controls[campo];

    if (!control.touched || !control.errors) {
      return '';
    }

    if (control.hasError('required')) {

      return 'Este campo es obligatorio.';

    }

    if (control.hasError('maxlength')) {

      return 'Se superó la longitud máxima permitida.';

    }

    if (control.hasError('fechaFutura')) {

      return 'La fecha de nacimiento no puede ser futura.';

    }

    return 'El valor ingresado no es válido.';

  }

}
