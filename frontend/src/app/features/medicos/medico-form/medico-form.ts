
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

import {
  finalize,
  Observable
} from 'rxjs';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  MedicoService
} from '../../../core/services/medico.service';

import {
  MedicoRequest,
  MedicoUpdateRequest,
  MedicoResponse
} from '../../../models/medico.model';

import {
  obtenerMensajeError
} from '../../../core/utils/http-error.util';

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

function limitePasswordBytes(
  control: AbstractControl
): ValidationErrors | null {

  const valor = String(control.value ?? '');

  return new TextEncoder().encode(valor).length > 72
    ? { passwordBytes: true }
    : null;

}

@Component({
  selector: 'app-medico-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Loading
  ],
  templateUrl: './medico-form.html',
  styleUrl: './medico-form.css'
})
export class MedicoForm implements OnInit {

  private readonly fb = inject(FormBuilder);

  private readonly medicoService = inject(MedicoService);

  private readonly route = inject(ActivatedRoute);

  private readonly router = inject(Router);

  private readonly destroyRef = inject(DestroyRef);

  readonly editando = signal(false);

  readonly cargando = signal(false);

  readonly guardando = signal(false);

  readonly error = signal('');

  readonly errorCarga = signal('');

  readonly mostrarPassword = signal(false);

  readonly erroresServidor =
    signal<Record<string, string>>({});

  private medicoId: number | null = null;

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

    especialidad: [
      '',
      [
        Validators.required,
        textoNoVacio,
        Validators.maxLength(100)
      ]
    ],

    registroProfesional: [
      '',
      [
        Validators.required,
        textoNoVacio,
        Validators.maxLength(30)
      ]
    ],

    telefono: [
      '',
      [Validators.maxLength(20)]
    ],

    username: [
      '',
      [
        Validators.required,
        textoNoVacio,
        Validators.minLength(4),
        Validators.maxLength(50)
      ]
    ],

    password: [
      '',
      [
        Validators.required,
        textoNoVacio,
        Validators.minLength(8),
        Validators.maxLength(72),
        limitePasswordBytes
      ]
    ]

  });

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (id !== null) {

      this.editando.set(true);

      this.formulario.controls.username.disable();

      this.formulario.controls.password.disable();

      const numero = Number(id);

      if (!Number.isSafeInteger(numero) || numero <= 0) {

        this.errorCarga.set('El identificador del médico no es válido.');

        return;

      }

      this.medicoId = numero;

      this.cargarMedico();

    }

    this.formulario.valueChanges.pipe(

      takeUntilDestroyed(this.destroyRef)

    ).subscribe(() => {

      this.erroresServidor.set({});

    });

  }

  cargarMedico(): void {

    if (this.medicoId === null) {
      return;
    }

    this.cargando.set(true);

    this.errorCarga.set('');

    this.medicoService.obtenerPorId(this.medicoId).pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.cargando.set(false))

    ).subscribe({

      next: medico => {

        this.formulario.patchValue({

          nombre: medico.nombre,

          apellido: medico.apellido,

          especialidad: medico.especialidad,

          registroProfesional: medico.registroProfesional,

          telefono: medico.telefono ?? '',

          username: medico.username

        });

      },

      error: error => {

        this.errorCarga.set(
          obtenerMensajeError(
            error,
            'No se pudieron cargar los datos del médico.'
          )
        );

      }

    });

  }

  guardar(): void {

    if (
      this.guardando()
      || this.cargando()
      || this.errorCarga()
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

    const datos: MedicoUpdateRequest = {

      nombre: valores.nombre.trim(),

      apellido: valores.apellido.trim(),

      especialidad: valores.especialidad.trim(),

      registroProfesional:
        valores.registroProfesional.trim(),

      telefono: valores.telefono.trim() || null

    };

    let solicitud$: Observable<MedicoResponse>;

    if (this.editando()) {

      if (this.medicoId === null) {
        return;
      }

      solicitud$ = this.medicoService.actualizar(
        this.medicoId,
        datos
      );

    } else {

      if (valores.username.trim().length < 4) {

        this.formulario.controls.username.setErrors({
          minlength: true
        });

        this.formulario.controls.username.markAsTouched();

        return;

      }

      const request: MedicoRequest = {

        ...datos,

        username: valores.username.trim(),

        password: valores.password

      };

      solicitud$ = this.medicoService.crear(request);

    }

    this.guardando.set(true);

    solicitud$.pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => this.guardando.set(false))

    ).subscribe({

      next: () => {

        const mensaje = this.editando()
          ? 'El médico fue actualizado correctamente.'
          : 'El médico fue registrado correctamente.';

        void this.router.navigate(['/medicos'], {

          state: {
            mensajeExito: mensaje
          }

        });

      },

      error: (error: HttpErrorResponse) => {

        this.error.set(
          obtenerMensajeError(
            error,
            'No se pudo guardar el médico.'
          )
        );

        const errores = error.error?.errors;

        if (
          errores
          && typeof errores === 'object'
          && !Array.isArray(errores)
        ) {

          this.erroresServidor.set(errores);

        }

      }

    });

  }

  mensajeCampo(
    campo: keyof typeof this.formulario.controls
  ): string {

    const errorServidor = this.erroresServidor()[campo];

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

    if (control.hasError('minlength')) {

      return campo === 'password'
        ? 'La contraseña debe tener al menos 8 caracteres.'
        : 'El usuario debe tener al menos 4 caracteres.';

    }

    if (control.hasError('maxlength')) {
      return 'Se superó la longitud máxima permitida.';
    }

    if (control.hasError('passwordBytes')) {
      return 'La contraseña no puede superar los 72 bytes.';
    }

    return 'El valor ingresado no es válido.';

  }

}
