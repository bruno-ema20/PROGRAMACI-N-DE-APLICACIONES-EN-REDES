
import { TestBed } from '@angular/core/testing';

import {
  HttpClient,
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { environment } from '../../../environments/environment';

import { authInterceptor } from './auth.interceptor';

import { SessionService } from '../services/session.service';

describe('AuthInterceptor', () => {

  let http: HttpClient;
  let httpTesting: HttpTestingController;
  let session: SessionService;

  const api = environment.apiUrl;

  beforeEach(() => {

    sessionStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([authInterceptor])
        ),
        provideHttpClientTesting()
      ]
    });

    http = TestBed.inject(HttpClient);

    httpTesting = TestBed.inject(
      HttpTestingController
    );

    session = TestBed.inject(SessionService);

  });

  afterEach(() => {

    httpTesting.verify();

    session.cerrarSesion();

    sessionStorage.clear();

  });

  function iniciarSesion(): void {

    session.iniciarSesion({
      token: 'jwt-token-prueba',
      tipo: 'Bearer',
      id: 1,
      username: 'admin',
      rol: 'ADMIN',
      expiresIn: 3600
    });

  }

  it('01 - debe agregar el JWT a nuestra API', () => {

    iniciarSesion();

    http.get(`${api}/medicos`).subscribe();

    const req = httpTesting.expectOne(
      `${api}/medicos`
    );

    expect(
      req.request.headers.get('Authorization')
    ).toBe('Bearer jwt-token-prueba');

    req.flush([]);

  });

  it('02 - no debe agregar JWT al login', () => {

    iniciarSesion();

    http.post(`${api}/auth/login`, {
      username: 'admin',
      password: 'PasswordPrueba123'
    }).subscribe();

    const req = httpTesting.expectOne(
      `${api}/auth/login`
    );

    expect(
      req.request.headers.has('Authorization')
    ).toBe(false);

    req.flush({});

  });

  it('03 - no debe enviar JWT a una API externa', () => {

    iniciarSesion();

    const externa = 'https://example.com/api';

    http.get(externa).subscribe();

    const req = httpTesting.expectOne(externa);

    expect(
      req.request.headers.has('Authorization')
    ).toBe(false);

    req.flush({});

  });

  it('04 - no debe agregar JWT sin sesion', () => {

    http.get(`${api}/medicos`).subscribe();

    const req = httpTesting.expectOne(
      `${api}/medicos`
    );

    expect(
      req.request.headers.has('Authorization')
    ).toBe(false);

    req.flush([]);

  });

  it('05 - debe cerrar la sesion ante un error 401', () => {

    iniciarSesion();

    http.get(`${api}/medicos`).subscribe({
      error: error => {
        expect(error.status).toBe(401);
      }
    });

    const req = httpTesting.expectOne(
      `${api}/medicos`
    );

    req.flush({}, {
      status: 401,
      statusText: 'Unauthorized'
    });

    expect(session.autenticado()).toBe(false);

  });

  it('06 - debe mantener la sesion ante un error 403', () => {

    iniciarSesion();

    http.get(`${api}/medicos`).subscribe({
      error: error => {
        expect(error.status).toBe(403);
      }
    });

    const req = httpTesting.expectOne(
      `${api}/medicos`
    );

    req.flush({}, {
      status: 403,
      statusText: 'Forbidden'
    });

    expect(session.autenticado()).toBe(true);

  });

  it('07 - debe mantener la sesion ante un error 409', () => {

    iniciarSesion();

    http.post(`${api}/citas`, {}).subscribe({
      error: error => {
        expect(error.status).toBe(409);
      }
    });

    const req = httpTesting.expectOne(
      `${api}/citas`
    );

    req.flush({}, {
      status: 409,
      statusText: 'Conflict'
    });

    expect(session.autenticado()).toBe(true);

  });

  it('08 - no debe enviar JWT fuera de la ruta base', () => {

    iniciarSesion();

    const url = `${api}-externa/datos`;

    http.get(url).subscribe();

    const req = httpTesting.expectOne(url);

    expect(
      req.request.headers.has('Authorization')
    ).toBe(false);

    req.flush({});

  });

});
