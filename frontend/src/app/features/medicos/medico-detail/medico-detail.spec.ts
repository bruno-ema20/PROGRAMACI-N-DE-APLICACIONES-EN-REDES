
import { TestBed } from '@angular/core/testing';

import {
  ActivatedRoute,
  convertToParamMap,
  provideRouter
} from '@angular/router';

import {
  HttpErrorResponse
} from '@angular/common/http';

import { of, throwError } from 'rxjs';

import { vi } from 'vitest';

import { MedicoDetail } from './medico-detail';

import {
  MedicoService
} from '../../../core/services/medico.service';

describe('MedicoDetail', () => {

  const medicoMock = {
    obtenerPorId: vi.fn()
  };

  const medicoPrueba = {

    id: 1,
    nombre: 'Carlos',
    apellido: 'García',
    especialidad: 'Cardiología',
    registroProfesional: 'MED-001',
    telefono: '0981000001',
    usuarioId: 2,
    username: 'dr.garcia',
    activo: true

  };

  const routeMock = {

    snapshot: {
      paramMap: convertToParamMap({ id: '1' })
    }

  };

  beforeEach(async () => {

    vi.resetAllMocks();

    routeMock.snapshot.paramMap =
      convertToParamMap({ id: '1' });

    medicoMock.obtenerPorId.mockReturnValue(
      of(medicoPrueba)
    );

    await TestBed.configureTestingModule({

      imports: [MedicoDetail],

      providers: [

        provideRouter([]),

        {
          provide: ActivatedRoute,
          useValue: routeMock
        },

        {
          provide: MedicoService,
          useValue: medicoMock
        }

      ]

    }).compileComponents();

  });

  function crearComponente(): MedicoDetail {

    const fixture = TestBed.createComponent(MedicoDetail);

    fixture.detectChanges();

    return fixture.componentInstance;

  }

  it('01 - consulta el medico por id', () => {

    const componente = crearComponente();

    expect(medicoMock.obtenerPorId).toHaveBeenCalledWith(1);

    expect(componente.medico()?.nombre).toBe('Carlos');

    expect(componente.cargando()).toBe(false);

  });

  it('02 - rechaza identificadores invalidos', () => {

    routeMock.snapshot.paramMap =
      convertToParamMap({ id: 'abc' });

    const componente = crearComponente();

    expect(componente.error()).not.toBe('');

    expect(medicoMock.obtenerPorId).not.toHaveBeenCalled();

  });

  it('03 - maneja medicos inexistentes', () => {

    medicoMock.obtenerPorId.mockReturnValue(

      throwError(() => new HttpErrorResponse({

        status: 404,

        error: {
          message: 'Médico no encontrado.'
        }

      }))

    );

    const componente = crearComponente();

    expect(componente.error()).toBe(
      'Médico no encontrado.'
    );

  });

  it('04 - permite reintentar la consulta', () => {

    medicoMock.obtenerPorId.mockReturnValue(

      throwError(() => new HttpErrorResponse({
        status: 0
      }))

    );

    const componente = crearComponente();

    expect(componente.error()).not.toBe('');

    medicoMock.obtenerPorId.mockReturnValue(
      of(medicoPrueba)
    );

    componente.cargarMedico();

    expect(componente.error()).toBe('');

    expect(componente.medico()?.id).toBe(1);

  });

});
