
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  LoginRequest,
  LoginResponse
} from '../../models/auth.model';

import {
  UsuarioResponse
} from '../../models/usuario.model';

import { SessionService } from './session.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);

  private readonly session = inject(SessionService);

  private readonly apiUrl =
    `${environment.apiUrl}/auth`;

  login(request: LoginRequest): Observable<LoginResponse> {

    return this.http.post<LoginResponse>(
      `${this.apiUrl}/login`,
      request
    ).pipe(
      tap(response => {
        this.session.iniciarSesion(response);
      })
    );
  }

  obtenerUsuarioActual(): Observable<UsuarioResponse> {

    return this.http.get<UsuarioResponse>(
      `${this.apiUrl}/me`
    ).pipe(
      tap(usuario => {
        this.session.actualizarUsuario(usuario);
      })
    );
  }

  logout(): void {
    this.session.cerrarSesion();
  }

}
