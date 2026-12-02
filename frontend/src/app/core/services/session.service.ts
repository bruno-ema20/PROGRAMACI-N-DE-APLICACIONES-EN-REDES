
import {
  Injectable,
  signal,
  computed
} from '@angular/core';

import {
  AuthSession,
  LoginResponse
} from '../../models/auth.model';

import {
  Rol,
  UsuarioResponse
} from '../../models/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class SessionService {

  private readonly storageKey = 'agenda_medica_session';

  private expirationTimer:
    ReturnType<typeof setTimeout> | undefined;

  private readonly session = signal<AuthSession | null>(
    this.restaurarSesion()
  );

  readonly usuario = computed(
    () => this.session()?.usuario ?? null
  );

  readonly rol = computed(
    () => this.usuario()?.rol ?? null
  );

  readonly autenticado = computed(
    () => this.session() !== null
  );

  readonly esAdmin = computed(
    () => this.rol() === 'ADMIN'
  );

  readonly esMedico = computed(
    () => this.rol() === 'MEDICO'
  );

  constructor() {
    this.programarExpiracion();
  }

  iniciarSesion(response: LoginResponse): void {

    const nuevaSesion: AuthSession = {
      token: response.token,
      usuario: {
        id: response.id,
        username: response.username,
        rol: response.rol,
        activo: true
      },
      expiresAt: Date.now() + response.expiresIn * 1000
    };

    this.guardarSesion(nuevaSesion);
  }

  obtenerToken(): string | null {

    const actual = this.session();

    if (!actual) {
      return null;
    }

    if (actual.expiresAt <= Date.now()) {
      this.cerrarSesion();
      return null;
    }

    return actual.token;
  }

  tieneSesionValida(): boolean {
    return this.obtenerToken() !== null;
  }

  tieneRol(roles: readonly Rol[]): boolean {

    if (!this.tieneSesionValida()) {
      return false;
    }

    const rolActual = this.rol();

    return rolActual !== null &&
      roles.includes(rolActual);
  }

  actualizarUsuario(usuario: UsuarioResponse): void {

    const actual = this.session();

    if (!actual || !this.tieneSesionValida()) {
      return;
    }

    if (!usuario.activo || usuario.id !== actual.usuario.id) {
      this.cerrarSesion();
      return;
    }

    this.guardarSesion({
      ...actual,
      usuario
    });
  }

  cerrarSesion(): void {

    if (this.expirationTimer !== undefined) {
      clearTimeout(this.expirationTimer);
      this.expirationTimer = undefined;
    }

    sessionStorage.removeItem(this.storageKey);

    this.session.set(null);
  }

  private guardarSesion(sesion: AuthSession): void {

    sessionStorage.setItem(
      this.storageKey,
      JSON.stringify(sesion)
    );

    this.session.set(sesion);

    this.programarExpiracion();
  }

  private programarExpiracion(): void {

    if (this.expirationTimer !== undefined) {
      clearTimeout(this.expirationTimer);
      this.expirationTimer = undefined;
    }

    const actual = this.session();

    if (!actual) {
      return;
    }

    const restante = actual.expiresAt - Date.now();

    if (restante <= 0) {
      this.cerrarSesion();
      return;
    }

    this.expirationTimer = setTimeout(
      () => this.cerrarSesion(),
      restante
    );
  }

  private restaurarSesion(): AuthSession | null {

    const almacenada = sessionStorage.getItem(
      this.storageKey
    );

    if (!almacenada) {
      return null;
    }

    try {

      const sesion = JSON.parse(
        almacenada
      ) as AuthSession;

      const valida =
        typeof sesion.token === 'string' &&
        sesion.token.length > 0 &&
        Number.isFinite(sesion.expiresAt) &&
        sesion.expiresAt > Date.now() &&
        typeof sesion.usuario?.id === 'number' &&
        typeof sesion.usuario?.username === 'string' &&
        sesion.usuario?.activo === true &&
        (
          sesion.usuario?.rol === 'ADMIN' ||
          sesion.usuario?.rol === 'MEDICO'
        );

      if (!valida) {
        sessionStorage.removeItem(this.storageKey);
        return null;
      }

      return sesion;

    } catch {

      sessionStorage.removeItem(this.storageKey);

      return null;
    }
  }

}
