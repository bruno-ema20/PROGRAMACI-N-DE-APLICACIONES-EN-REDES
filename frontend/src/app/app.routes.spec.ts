
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { MedicoService } from './core/services/medico.service';

import { PacienteService } from './core/services/paciente.service';

import { CitaService } from './core/services/cita.service';
import {
  Router,
  provideRouter
} from '@angular/router';

import {
  RouterTestingHarness
} from '@angular/router/testing';

import {
  provideHttpClient
} from '@angular/common/http';

import {
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { routes } from './app.routes';

import {
  SessionService
} from './core/services/session.service';

import {
  Rol
} from './models/usuario.model';

describe('Navegacion y autorizacion', () => {

  let session: SessionService;
  let router: Router;

  beforeEach(() => {

    sessionStorage.clear();

    TestBed.configureTestingModule({

      
providers: [

  provideRouter(routes),

  provideHttpClient(),

  provideHttpClientTesting(),

  {
    provide: MedicoService,
    useValue: {
      listar: () => of([])
    }
  },

  {
    provide: PacienteService,
    useValue: {
      listar: () => of([])
    }
  },

  {
    provide: CitaService,
    useValue: {
      listar: () => of([]),
      listarMisCitas: () => of([])
    }
  }

]


    });

    session = TestBed.inject(SessionService);

    router = TestBed.inject(Router);

  });

  afterEach(() => {

    session.cerrarSesion();

    sessionStorage.clear();

  });

  function iniciarSesion(rol: Rol): void {

    session.iniciarSesion({
      token: 'jwt-prueba',
      tipo: 'Bearer',
      id: 1,
      username: 'usuario-prueba',
      rol,
      expiresIn: 3600
    });

  }

  async function navegar(ruta: string): Promise<void> {

    const harness =
      await RouterTestingHarness.create();

    await harness.navigateByUrl(ruta);

  }

  it('01 - invitado debe ser enviado al login', async () => {

    await navegar('/dashboard');

    expect(router.url).toBe('/login');

  });

  it('02 - invitado puede acceder al login', async () => {

    await navegar('/login');

    expect(router.url).toBe('/login');

  });

  it('03 - ADMIN puede acceder al dashboard', async () => {

    iniciarSesion('ADMIN');

    await navegar('/dashboard');

    expect(router.url).toBe('/dashboard');

  });

  it('04 - ADMIN puede acceder a medicos', async () => {

    iniciarSesion('ADMIN');

    await navegar('/medicos');

    expect(router.url).toBe('/medicos');

  });

  it('05 - ADMIN puede acceder a pacientes', async () => {

    iniciarSesion('ADMIN');

    await navegar('/pacientes');

    expect(router.url).toBe('/pacientes');

  });

  it('06 - ADMIN puede acceder a citas', async () => {

    iniciarSesion('ADMIN');

    await navegar('/citas');

    expect(router.url).toBe('/citas');

  });

  it('07 - MEDICO no puede acceder a medicos', async () => {

    iniciarSesion('MEDICO');

    await navegar('/medicos');

    expect(router.url).toBe('/forbidden');

  });

  it('08 - MEDICO no puede acceder a pacientes', async () => {

    iniciarSesion('MEDICO');

    await navegar('/pacientes');

    expect(router.url).toBe('/forbidden');

  });

  it('09 - MEDICO no puede listar todas las citas', async () => {

    iniciarSesion('MEDICO');

    await navegar('/citas');

    expect(router.url).toBe('/forbidden');

  });

  it('10 - MEDICO puede acceder a mis citas', async () => {

    iniciarSesion('MEDICO');

    await navegar('/mis-citas');

    expect(router.url).toBe('/mis-citas');

  });

  it('11 - MEDICO puede acceder a la ruta detalle', async () => {

    iniciarSesion('MEDICO');

    await navegar('/citas/1');

    expect(router.url).toBe('/citas/1');

  });

  it('12 - usuario autenticado no vuelve al login', async () => {

    iniciarSesion('ADMIN');

    await navegar('/login');

    expect(router.url).toBe('/dashboard');

  });

  it('13 - ADMIN no puede acceder a mis citas', async () => {

    iniciarSesion('ADMIN');

    await navegar('/mis-citas');

    expect(router.url).toBe('/forbidden');

  });

  it('14 - MEDICO no puede registrar citas', async () => {

    iniciarSesion('MEDICO');

    await navegar('/citas/nueva');

    expect(router.url).toBe('/forbidden');

  });

  it('15 - una sesion expirada no permite navegar', async () => {

    session.iniciarSesion({
      token: 'jwt-expirado',
      tipo: 'Bearer',
      id: 1,
      username: 'admin',
      rol: 'ADMIN',
      expiresIn: -1
    });

    await navegar('/dashboard');

    expect(router.url).toBe('/login');

  });

});
