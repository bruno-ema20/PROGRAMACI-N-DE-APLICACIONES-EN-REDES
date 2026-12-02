
import { TestBed } from '@angular/core/testing';

import {
  provideRouter
} from '@angular/router';

import {
  HttpErrorResponse
} from '@angular/common/http';

import {
  of,
  throwError
} from 'rxjs';

import { vi } from 'vitest';

import { Dashboard } from './dashboard';

import {
  SessionService
} from '../../core/services/session.service';

import {
  MedicoService
} from '../../core/services/medico.service';

import {
  PacienteService
} from '../../core/services/paciente.service';

import {
  CitaService
} from '../../core/services/cita.service';

import {
  CitaResponse
} from '../../models/cita.model';

import {
  Rol
} from '../../models/usuario.model';

describe('Dashboard', () => {

  let session: SessionService;

  const medicoMock = {
    listar: vi.fn()
  };

  const pacienteMock = {
    listar: vi.fn()
  };

  const citaMock = {
    listar: vi.fn(),
    listarMisCitas: vi.fn()
  };

  const citaBase: CitaResponse = {

    id: 1,

    medicoId: 1,
    medicoNombre: 'Carlos',
    medicoApellido: 'Garcia',
    medicoEspecialidad: 'Cardiologia',

    pacienteId: 1,
    pacienteNombre: 'Maria',
    pacienteApellido: 'Gonzalez',

    fechaHora: '2099-12-03T09:00:00',

    motivo: 'Consulta de prueba',

    estado: 'PENDIENTE'

  };

  const citasPrueba: CitaResponse[] = [

    {
      ...citaBase,
      id: 1
    },

    {
      ...citaBase,
      id: 2,
      estado: 'ATENDIDA'
    },

    {
      ...citaBase,
      id: 3,
      estado: 'CANCELADA'
    },

    {
      ...citaBase,
      id: 4,
      fechaHora: '2099-12-03T10:00:00'
    }

  ];

  beforeEach(async () => {

    sessionStorage.clear();

    vi.resetAllMocks();

    medicoMock.listar.mockReturnValue(
      of([{ id: 1 }, { id: 2 }])
    );

    pacienteMock.listar.mockReturnValue(
      of([{ id: 1 }, { id: 2 }, { id: 3 }])
    );

    citaMock.listar.mockReturnValue(
      of(citasPrueba)
    );

    citaMock.listarMisCitas.mockReturnValue(
      of([citasPrueba[0]])
    );

    await TestBed.configureTestingModule({

      imports: [Dashboard],

      providers: [

        provideRouter([]),

        {
          provide: MedicoService,
          useValue: medicoMock
        },

        {
          provide: PacienteService,
          useValue: pacienteMock
        },

        {
          provide: CitaService,
          useValue: citaMock
        }

      ]

    }).compileComponents();

    session = TestBed.inject(SessionService);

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

  function crearDashboard(rol: Rol): Dashboard {

    iniciarSesion(rol);

    const fixture = TestBed.createComponent(Dashboard);

    fixture.detectChanges();

    return fixture.componentInstance;

  }

  it('01 - debe crear el dashboard', () => {

    const dashboard = crearDashboard('ADMIN');

    expect(dashboard).toBeTruthy();

  });

  it('02 - ADMIN consulta los tres servicios', () => {

    crearDashboard('ADMIN');

    expect(medicoMock.listar).toHaveBeenCalledTimes(1);

    expect(pacienteMock.listar).toHaveBeenCalledTimes(1);

    expect(citaMock.listar).toHaveBeenCalledTimes(1);

    expect(citaMock.listarMisCitas).not.toHaveBeenCalled();

  });

  it('03 - calcula el total de medicos', () => {

    const dashboard = crearDashboard('ADMIN');

    expect(dashboard.totalMedicos()).toBe(2);

  });

  it('04 - calcula el total de pacientes', () => {

    const dashboard = crearDashboard('ADMIN');

    expect(dashboard.totalPacientes()).toBe(3);

  });

  it('05 - calcula el total de citas', () => {

    const dashboard = crearDashboard('ADMIN');

    expect(dashboard.totalCitas()).toBe(4);

  });

  it('06 - calcula los estados correctamente', () => {

    const dashboard = crearDashboard('ADMIN');

    expect(dashboard.citasPendientes()).toBe(2);

    expect(dashboard.citasAtendidas()).toBe(1);

    expect(dashboard.citasCanceladas()).toBe(1);

  });

  it('07 - calcula los porcentajes', () => {

    const dashboard = crearDashboard('ADMIN');

    expect(dashboard.porcentajePendientes()).toBe(50);

    expect(dashboard.porcentajeAtendidas()).toBe(25);

    expect(dashboard.porcentajeCanceladas()).toBe(25);

  });

  it('08 - muestra solamente proximas citas pendientes', () => {

    const dashboard = crearDashboard('ADMIN');

    expect(dashboard.proximasCitas().length).toBe(2);

    expect(
      dashboard.proximasCitas().map(cita => cita.id)
    ).toEqual([1, 4]);

  });

  it('09 - excluye las citas pasadas', () => {

    citaMock.listar.mockReturnValue(

      of([

        {
          ...citaBase,
          fechaHora: '2000-01-01T09:00:00'
        }

      ])

    );

    const dashboard = crearDashboard('ADMIN');

    expect(dashboard.proximasCitas()).toEqual([]);

  });

  it('10 - MEDICO consulta solamente sus citas', () => {

    const dashboard = crearDashboard('MEDICO');

    expect(citaMock.listarMisCitas).toHaveBeenCalledTimes(1);

    expect(citaMock.listar).not.toHaveBeenCalled();

    expect(medicoMock.listar).not.toHaveBeenCalled();

    expect(pacienteMock.listar).not.toHaveBeenCalled();

    expect(dashboard.totalCitas()).toBe(1);

  });

  it('11 - MEDICO tiene la ruta mis citas', () => {

    const dashboard = crearDashboard('MEDICO');

    expect(dashboard.rutaCitas()).toBe('/mis-citas');

  });

  it('12 - ADMIN tiene la ruta citas', () => {

    const dashboard = crearDashboard('ADMIN');

    expect(dashboard.rutaCitas()).toBe('/citas');

  });

  it('13 - maneja correctamente una lista vacia', () => {

    citaMock.listar.mockReturnValue(of([]));

    const dashboard = crearDashboard('ADMIN');

    expect(dashboard.totalCitas()).toBe(0);

    expect(dashboard.porcentajePendientes()).toBe(0);

    expect(dashboard.porcentajeAtendidas()).toBe(0);

    expect(dashboard.porcentajeCanceladas()).toBe(0);

    expect(dashboard.proximasCitas()).toEqual([]);

  });

  it('14 - maneja errores de conexion', () => {

    citaMock.listar.mockReturnValue(

      throwError(() => new HttpErrorResponse({

        status: 0,

        statusText: 'Unknown Error'

      }))

    );

    const dashboard = crearDashboard('ADMIN');

    expect(dashboard.error()).toBe(
      'No se pudo conectar con el servidor.'
    );

    expect(dashboard.cargando()).toBe(false);

  });

  it('15 - permite reintentar despues de un error', () => {

    citaMock.listar.mockReturnValue(

      throwError(() => new HttpErrorResponse({
        status: 0
      }))

    );

    const dashboard = crearDashboard('ADMIN');

    expect(dashboard.error()).not.toBe('');

    citaMock.listar.mockReturnValue(
      of(citasPrueba)
    );

    dashboard.cargarDatos();

    expect(dashboard.error()).toBe('');

    expect(dashboard.totalCitas()).toBe(4);

    expect(dashboard.cargando()).toBe(false);

  });

});
