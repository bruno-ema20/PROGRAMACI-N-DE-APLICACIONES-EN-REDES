
import { TestBed } from '@angular/core/testing';

import {
  provideHttpClient
} from '@angular/common/http';

import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import { AuthService } from './auth.service';
import { MedicoService } from './medico.service';
import { PacienteService } from './paciente.service';
import { CitaService } from './cita.service';

import { LoginRequest } from '../../models/auth.model';

import {
  MedicoRequest,
  MedicoUpdateRequest
} from '../../models/medico.model';

import { PacienteRequest } from '../../models/paciente.model';
import { SessionService } from './session.service';
import {
  CitaRequest,
  CitaEstadoRequest
} from '../../models/cita.model';

describe('Servicios HTTP - Agenda Médica', () => {

  let httpTesting: HttpTestingController;
let session: SessionService;
  let auth: AuthService;
  let medico: MedicoService;
  let paciente: PacienteService;
  let cita: CitaService;

  const api = environment.apiUrl;

  const loginRequest: LoginRequest = {
    username: 'admin',
    password: 'PasswordPrueba123'
  };

  const medicoRequest: MedicoRequest = {
    nombre: 'Carlos',
    apellido: 'García',
    especialidad: 'Cardiología',
    registroProfesional: 'MED-001',
    telefono: '0981000001',
    username: 'dr.garcia',
    password: 'PasswordPrueba123'
  };

  const medicoUpdate: MedicoUpdateRequest = {
    nombre: 'Carlos',
    apellido: 'García',
    especialidad: 'Cardiología Clínica',
    registroProfesional: 'MED-001',
    telefono: '0981000099'
  };

  const pacienteRequest: PacienteRequest = {
    nombre: 'María',
    apellido: 'González',
    cedula: '9000001',
    telefono: '0981000001',
    fechaNacimiento: '1995-05-15'
  };

  const citaRequest: CitaRequest = {
    medicoId: 1,
    pacienteId: 1,
    fechaHora: '2099-12-03T09:00:00',
    motivo: 'Consulta de prueba'
  };

  const estadoRequest: CitaEstadoRequest = {
    estado: 'ATENDIDA'
  };
  beforeEach(() => {
    sessionStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    httpTesting = TestBed.inject(HttpTestingController);

    auth = TestBed.inject(AuthService);
    medico = TestBed.inject(MedicoService);
    paciente = TestBed.inject(PacienteService);
    cita = TestBed.inject(CitaService);

    session = TestBed.inject(SessionService);
  });
  afterEach(() => {
    httpTesting.verify();
      session.cerrarSesion();
  });

  function verificarSolicitud(
    observable: Observable<unknown>,
    metodo: string,
    ruta: string,
    body: unknown = null
  ): void {

    let respuestaRecibida = false;

    observable.subscribe(() => {
      respuestaRecibida = true;
    });

    const req = httpTesting.expectOne(`${api}${ruta}`);

    expect(req.request.method).toBe(metodo);
    expect(req.request.body).toEqual(body);

    if (metodo === 'DELETE') {
      req.flush(null, {
        status: 204,
        statusText: 'No Content'
      });
    } else if (ruta === '/auth/login') {

    req.flush({
      token: 'jwt-token-prueba',
      tipo: 'Bearer',
      id: 1,
      username: 'admin',
      rol: 'ADMIN',
      expiresIn: 3600
    });

  } else if (ruta === '/auth/me') {

    req.flush({
      id: 1,
      username: 'admin',
      rol: 'ADMIN',
      activo: true
    });

  } else {

    req.flush({});

  }


    expect(respuestaRecibida).toBe(true);
  }

  // AUTENTICACION: 2 ENDPOINTS

  it('01 - POST auth/login', () => {
    verificarSolicitud(
      auth.login(loginRequest),
      'POST', '/auth/login', loginRequest
    );
  });

  it('02 - GET auth/me', () => {
    verificarSolicitud(
      auth.obtenerUsuarioActual(),
      'GET', '/auth/me'
    );
  });

  // MEDICOS: 5 ENDPOINTS

  it('03 - GET medicos', () => {
    verificarSolicitud(
      medico.listar(),
      'GET', '/medicos'
    );
  });

  it('04 - GET medicos/id', () => {
    verificarSolicitud(
      medico.obtenerPorId(1),
      'GET', '/medicos/1'
    );
  });

  it('05 - POST medicos', () => {
    verificarSolicitud(
      medico.crear(medicoRequest),
      'POST', '/medicos', medicoRequest
    );
  });

  it('06 - PUT medicos/id', () => {
    verificarSolicitud(
      medico.actualizar(1, medicoUpdate),
      'PUT', '/medicos/1', medicoUpdate
    );
  });

  it('07 - DELETE medicos/id', () => {
    verificarSolicitud(
      medico.eliminar(1),
      'DELETE', '/medicos/1'
    );
  });

  // PACIENTES: 5 ENDPOINTS

  it('08 - GET pacientes', () => {
    verificarSolicitud(
      paciente.listar(),
      'GET', '/pacientes'
    );
  });

  it('09 - GET pacientes/id', () => {
    verificarSolicitud(
      paciente.obtenerPorId(1),
      'GET', '/pacientes/1'
    );
  });

  it('10 - POST pacientes', () => {
    verificarSolicitud(
      paciente.crear(pacienteRequest),
      'POST', '/pacientes', pacienteRequest
    );
  });

  it('11 - PUT pacientes/id', () => {
    verificarSolicitud(
      paciente.actualizar(1, pacienteRequest),
      'PUT', '/pacientes/1', pacienteRequest
    );
  });

  it('12 - DELETE pacientes/id', () => {
    verificarSolicitud(
      paciente.eliminar(1),
      'DELETE', '/pacientes/1'
    );
  });

  // CITAS: 7 ENDPOINTS

  it('13 - GET citas', () => {
    verificarSolicitud(
      cita.listar(),
      'GET', '/citas'
    );
  });

  it('14 - GET citas/id', () => {
    verificarSolicitud(
      cita.obtenerPorId(1),
      'GET', '/citas/1'
    );
  });

  it('15 - GET citas/mis-citas', () => {
    verificarSolicitud(
      cita.listarMisCitas(),
      'GET', '/citas/mis-citas'
    );
  });

  it('16 - POST citas', () => {
    verificarSolicitud(
      cita.crear(citaRequest),
      'POST', '/citas', citaRequest
    );
  });

  it('17 - PUT citas/id', () => {
    verificarSolicitud(
      cita.actualizar(1, citaRequest),
      'PUT', '/citas/1', citaRequest
    );
  });

  it('18 - PATCH citas/id/estado', () => {
    verificarSolicitud(
      cita.cambiarEstado(1, estadoRequest),
      'PATCH', '/citas/1/estado', estadoRequest
    );
  });

  it('19 - DELETE citas/id', () => {
    verificarSolicitud(
      cita.eliminar(1),
      'DELETE', '/citas/1'
    );
  });

});
