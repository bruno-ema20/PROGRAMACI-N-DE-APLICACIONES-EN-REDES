
import { TestBed } from '@angular/core/testing';

import { provideRouter } from '@angular/router';

import {
  HttpErrorResponse
} from '@angular/common/http';

import { of, throwError } from 'rxjs';

import { vi } from 'vitest';

import { MedicoList } from './medico-list';

import {
  MedicoService
} from '../../../core/services/medico.service';

import {
  MedicoResponse
} from '../../../models/medico.model';

describe('MedicoList', () => {

  const medicoMock = {

    listar: vi.fn(),

    eliminar: vi.fn()

  };

  const medicosPrueba: MedicoResponse[] = [

    {
      id: 1,
      nombre: 'Carlos',
      apellido: 'García',
      especialidad: 'Cardiología',
      registroProfesional: 'MED-001',
      telefono: '0981000001',
      usuarioId: 2,
      username: 'dr.garcia',
      activo: true
    },

    {
      id: 2,
      nombre: 'Ana',
      apellido: 'López',
      especialidad: 'Pediatría',
      registroProfesional: 'MED-002',
      telefono: null,
      usuarioId: 3,
      username: 'dra.lopez',
      activo: true
    }

  ];

  beforeEach(async () => {

    vi.resetAllMocks();

    medicoMock.listar.mockReturnValue(
      of(medicosPrueba)
    );

    medicoMock.eliminar.mockReturnValue(
      of(undefined)
    );

    await TestBed.configureTestingModule({

      imports: [MedicoList],

      providers: [

        provideRouter([]),

        {
          provide: MedicoService,
          useValue: medicoMock
        }

      ]

    }).compileComponents();

  });

  function crearComponente(): MedicoList {

    const fixture = TestBed.createComponent(MedicoList);

    fixture.detectChanges();

    return fixture.componentInstance;

  }

  it('01 - crea el componente', () => {

    expect(crearComponente()).toBeTruthy();

  });

  it('02 - carga los medicos', () => {

    const componente = crearComponente();

    expect(componente.medicos().length).toBe(2);

    expect(componente.cargando()).toBe(false);

  });

  it('03 - busca por nombre', () => {

    const componente = crearComponente();

    componente.busqueda.set('Carlos');

    expect(componente.medicosFiltrados().length).toBe(1);

  });

  it('04 - busca ignorando tildes y mayusculas', () => {

    const componente = crearComponente();

    componente.busqueda.set('GARCIA');

    expect(componente.medicosFiltrados()[0].id).toBe(1);

  });

  it('05 - busca por especialidad', () => {

    const componente = crearComponente();

    componente.busqueda.set('pediatria');

    expect(componente.medicosFiltrados()[0].id).toBe(2);

  });

  it('06 - busca por registro profesional', () => {

    const componente = crearComponente();

    componente.busqueda.set('MED-002');

    expect(componente.medicosFiltrados()[0].id).toBe(2);

  });

  it('07 - maneja busquedas sin resultados', () => {

    const componente = crearComponente();

    componente.busqueda.set('inexistente');

    expect(componente.medicosFiltrados()).toEqual([]);

  });

  it('08 - permite limpiar la busqueda', () => {

    const componente = crearComponente();

    componente.busqueda.set('Carlos');

    componente.limpiarBusqueda();

    expect(componente.medicosFiltrados().length).toBe(2);

  });

  it('09 - permite cancelar una eliminacion', () => {

    const componente = crearComponente();

    componente.solicitarEliminacion(medicosPrueba[0]);

    componente.cancelarEliminacion();

    expect(componente.medicoSeleccionado()).toBeNull();

    expect(medicoMock.eliminar).not.toHaveBeenCalled();

  });

  it('10 - elimina correctamente un medico', () => {

    const componente = crearComponente();

    componente.solicitarEliminacion(medicosPrueba[0]);

    componente.confirmarEliminacion();

    expect(medicoMock.eliminar).toHaveBeenCalledWith(1);

    expect(componente.medicos().length).toBe(1);

    expect(componente.exito()).not.toBe('');

  });

  it('11 - maneja conflicto al eliminar', () => {

    medicoMock.eliminar.mockReturnValue(

      throwError(() => new HttpErrorResponse({

        status: 409,

        error: {
          message: 'El médico tiene citas asociadas.'
        }

      }))

    );

    const componente = crearComponente();

    componente.solicitarEliminacion(medicosPrueba[0]);

    componente.confirmarEliminacion();

    expect(componente.medicos().length).toBe(2);

    expect(componente.errorOperacion()).toBe(
      'El médico tiene citas asociadas.'
    );

    expect(componente.eliminando()).toBe(false);

  });

  it('12 - maneja errores de conexion', () => {

    medicoMock.listar.mockReturnValue(

      throwError(() => new HttpErrorResponse({
        status: 0
      }))

    );

    const componente = crearComponente();

    expect(componente.error()).toBe(
      'No se pudo conectar con el servidor.'
    );

    expect(componente.cargando()).toBe(false);

  });

});
