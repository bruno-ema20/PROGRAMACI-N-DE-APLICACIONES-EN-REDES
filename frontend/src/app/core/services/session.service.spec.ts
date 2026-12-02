
import { TestBed } from '@angular/core/testing';

import { SessionService } from './session.service';

import { LoginResponse } from '../../models/auth.model';

describe('SessionService', () => {

  let service: SessionService;

  const loginResponse: LoginResponse = {
    token: 'jwt-token-prueba',
    tipo: 'Bearer',
    id: 1,
    username: 'admin',
    rol: 'ADMIN',
    expiresIn: 3600
  };

  beforeEach(() => {

    sessionStorage.clear();

    TestBed.configureTestingModule({});

    service = TestBed.inject(SessionService);

  });

  afterEach(() => {
    service.cerrarSesion();
    sessionStorage.clear();
  });

  it('01 - debe iniciar sin autenticacion', () => {

    expect(service.autenticado()).toBe(false);
    expect(service.obtenerToken()).toBeNull();
    expect(service.usuario()).toBeNull();

  });

  it('02 - debe iniciar una sesion', () => {

    service.iniciarSesion(loginResponse);

    expect(service.autenticado()).toBe(true);
    expect(service.obtenerToken())
      .toBe('jwt-token-prueba');

  });

  it('03 - debe identificar el rol ADMIN', () => {

    service.iniciarSesion(loginResponse);

    expect(service.esAdmin()).toBe(true);
    expect(service.esMedico()).toBe(false);

  });

  it('04 - debe identificar el rol MEDICO', () => {

    service.iniciarSesion({
      ...loginResponse,
      rol: 'MEDICO'
    });

    expect(service.esAdmin()).toBe(false);
    expect(service.esMedico()).toBe(true);

  });

  it('05 - debe guardar la sesion en sessionStorage', () => {

    service.iniciarSesion(loginResponse);

    const almacenada = sessionStorage.getItem(
      'agenda_medica_session'
    );

    expect(almacenada).not.toBeNull();

    expect(JSON.parse(almacenada!).token)
      .toBe('jwt-token-prueba');

  });

  it('06 - debe cerrar la sesion', () => {

    service.iniciarSesion(loginResponse);

    service.cerrarSesion();

    expect(service.autenticado()).toBe(false);
    expect(service.obtenerToken()).toBeNull();

    expect(
      sessionStorage.getItem('agenda_medica_session')
    ).toBeNull();

  });

  it('07 - debe rechazar una sesion expirada', () => {

    service.iniciarSesion({
      ...loginResponse,
      expiresIn: -1
    });

    expect(service.tieneSesionValida()).toBe(false);
    expect(service.obtenerToken()).toBeNull();

  });

  it('08 - debe verificar los roles permitidos', () => {

    service.iniciarSesion(loginResponse);

    expect(service.tieneRol(['ADMIN'])).toBe(true);

    expect(service.tieneRol(['MEDICO'])).toBe(false);

    expect(
      service.tieneRol(['ADMIN', 'MEDICO'])
    ).toBe(true);

  });

  it('09 - debe restaurar una sesion almacenada', () => {

    service.iniciarSesion(loginResponse);

    const restaurado = new SessionService();

    try {

      expect(restaurado.autenticado()).toBe(true);
      expect(restaurado.rol()).toBe('ADMIN');

      expect(restaurado.obtenerToken())
        .toBe('jwt-token-prueba');

    } finally {
      restaurado.cerrarSesion();
    }

  });

  it('10 - debe descartar datos almacenados invalidos', () => {

    sessionStorage.setItem(
      'agenda_medica_session',
      'json-invalido'
    );

    const restaurado = new SessionService();

    expect(restaurado.autenticado()).toBe(false);

    expect(
      sessionStorage.getItem('agenda_medica_session')
    ).toBeNull();

  });

  it('11 - debe actualizar el usuario actual', () => {

    service.iniciarSesion(loginResponse);

    service.actualizarUsuario({
      id: 1,
      username: 'admin',
      rol: 'ADMIN',
      activo: true
    });

    expect(service.usuario()?.username).toBe('admin');
    expect(service.usuario()?.activo).toBe(true);

  });

  it('12 - debe cerrar la sesion de un usuario inactivo', () => {

    service.iniciarSesion(loginResponse);

    service.actualizarUsuario({
      id: 1,
      username: 'admin',
      rol: 'ADMIN',
      activo: false
    });

    expect(service.autenticado()).toBe(false);

  });

});
