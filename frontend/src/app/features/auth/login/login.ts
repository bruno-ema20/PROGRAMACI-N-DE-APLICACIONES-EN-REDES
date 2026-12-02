
import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router } from '@angular/router';

import {
  HttpErrorResponse
} from '@angular/common/http';

import { finalize } from 'rxjs';

import {
  AuthService
} from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly cargando = signal(false);
  readonly error = signal('');
  readonly mostrarPassword = signal(false);

  readonly formulario = this.fb.nonNullable.group({

    username: [
      '',
      [
        Validators.required,
        Validators.maxLength(50)
      ]
    ],

    password: [
      '',
      Validators.required
    ]

  });

  iniciarSesion(): void {

    if (this.cargando()) {
      return;
    }

    if (this.formulario.invalid) {

      this.formulario.markAllAsTouched();

      return;

    }

    const request = this.formulario.getRawValue();

    if (!request.username.trim()) {

      this.error.set('Ingresa un nombre de usuario válido.');

      return;

    }

    this.error.set('');
    this.cargando.set(true);

    this.auth.login({
      username: request.username.trim(),
      password: request.password
    }).pipe(

      finalize(() => this.cargando.set(false))

    ).subscribe({

      next: () => {

        void this.router.navigate(
          ['/dashboard'],
          { replaceUrl: true }
        );

      },

      error: (error: HttpErrorResponse) => {

        if (error.status === 0) {

          this.error.set(
            'No se pudo conectar con el servidor.'
          );

        } else if (error.status === 401) {

          this.error.set(
            'Usuario o contraseña incorrectos.'
          );

        } else {

          this.error.set(
            error.error?.message ??
            'No se pudo iniciar sesión.'
          );

        }

      }

    });

  }

}
