
import { TestBed } from '@angular/core/testing';

import {
  ActivatedRoute,
  convertToParamMap,
  provideRouter,
  Router
} from '@angular/router';

import {
  HttpErrorResponse
} from '@angular/common/http';

import { of, throwError } from 'rxjs';

import { vi } from 'vitest';

import { MedicoForm } from './medico-form';

import {
  MedicoService
} from '../../../core/services/medico.service';

import {
  MedicoResponse
} from '../../../models/medico.model';

describe('MedicoForm', () => {

  const medicoMock = {

    crear: vi.fn(),

    actualizar: vi.fn(),

    obtenerPorId: vi.fn()

  };

  const medicoPrueba: MedicoResponse = {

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
      paramMap: convertToParamMap({})
    }

  };

  beforeEach(async () => {

    vi.resetAllMocks();

    routeMock.snapshot.paramMap =
      convertToParamMap({});

    medicoMock.crear.mockReturnValue(
      of(medicoPrueba)
    );

    medicoMock.actualizar.mockReturnValue(
      of(medicoPrueba)
    );

    medicoMock.obtenerPorId.mockReturnValue(
      of(medicoPrueba)
    );

    await TestBed.configureTestingModule({

      imports: [MedicoForm],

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

    vi.spyOn(
      TestBed.inject(Router),
      'navigate'
    ).mockResolvedValue(true);

  });

  function crearComponente(
    id?: string
  ): MedicoForm {

    routeMock.snapshot.paramMap =
      convertToParamMap(id ? { id } : {});

    const fixture = TestBed.createComponent(MedicoForm);

    fixture.detectChanges();

    return fixture.componentInstance;

  }

  function completarFormulario(
    componente: MedicoForm
  ): void {

    componente.formulario.patchValue({

      nombre: 'Carlos',

      apellido: 'García',

      especialidad: 'Cardiología',

      registroProfesional: 'MED-001',

      telefono: '0981000001',

      username: 'dr.garcia',

      password: 'ClaveDemo2026!'

    });

  }

  it('01 - crea el formulario de registro', () => {

    const componente = crearComponente();

    expect(componente.editando()).toBe(false);

  });

  it('02 - rechaza el formulario vacio', () => {

    const componente = crearComponente();

    componente.guardar();

    expect(componente.formulario.invalid).toBe(true);

    expect(medicoMock.crear).not.toHaveBeenCalled();

  });

  it('03 - rechaza una contraseña corta', () => {

    const componente = crearComponente();

    completarFormulario(componente);

    componente.formulario.controls.password.setValue('123');

    expect(componente.formulario.invalid).toBe(true);

  });

  it('04 - registra un medico correctamente', () => {

    const componente = crearComponente();

    completarFormulario(componente);

    componente.guardar();

    expect(medicoMock.crear).toHaveBeenCalledTimes(1);

    expect(medicoMock.crear).toHaveBeenCalledWith({

      nombre: 'Carlos',

      apellido: 'García',

      especialidad: 'Cardiología',

      registroProfesional: 'MED-001',

      telefono: '0981000001',

      username: 'dr.garcia',

      password: 'ClaveDemo2026!'

    });

  });

  it('05 - carga los datos para editar', () => {

    const componente = crearComponente('1');

    expect(componente.editando()).toBe(true);

    expect(medicoMock.obtenerPorId).toHaveBeenCalledWith(1);

    expect(
      componente.formulario.controls.nombre.value
    ).toBe('Carlos');

  });

  it('06 - deshabilita credenciales en edicion', () => {

    const componente = crearComponente('1');

    expect(
      componente.formulario.controls.username.disabled
    ).toBe(true);

    expect(
      componente.formulario.controls.password.disabled
    ).toBe(true);

  });

  it('07 - actualiza sin enviar credenciales', () => {

    const componente = crearComponente('1');

    componente.formulario.controls.especialidad.setValue(
      'Cardiología Clínica'
    );

    componente.guardar();

    expect(medicoMock.actualizar).toHaveBeenCalledWith(1, {

      nombre: 'Carlos',

      apellido: 'García',

      especialidad: 'Cardiología Clínica',

      registroProfesional: 'MED-001',

      telefono: '0981000001'

    });

    expect(medicoMock.crear).not.toHaveBeenCalled();

  });

  it('08 - muestra conflictos del backend', () => {

    medicoMock.crear.mockReturnValue(

      throwError(() => new HttpErrorResponse({

        status: 409,

        error: {
          message: 'El registro profesional ya existe.'
        }

      }))

    );

    const componente = crearComponente();

    completarFormulario(componente);

    componente.guardar();

    expect(componente.error()).toBe(
      'El registro profesional ya existe.'
    );

    expect(componente.guardando()).toBe(false);

  });

  it('09 - rechaza un identificador invalido', () => {

    const componente = crearComponente('abc');

    expect(componente.errorCarga()).not.toBe('');

    expect(medicoMock.obtenerPorId).not.toHaveBeenCalled();

  });

  it('10 - muestra error si el medico no existe', () => {

    medicoMock.obtenerPorId.mockReturnValue(

      throwError(() => new HttpErrorResponse({

        status: 404,

        error: {
          message: 'Médico no encontrado.'
        }

      }))

    );

    const componente = crearComponente('9999');

    expect(componente.errorCarga()).toBe(
      'Médico no encontrado.'
    );

  });

  it('11 - rechaza contraseñas mayores a 72 bytes', () => {

    const componente = crearComponente();

    completarFormulario(componente);

    componente.formulario.controls.password.setValue(
      'á'.repeat(40)
    );

    expect(
      componente.formulario.controls.password.hasError(
        'passwordBytes'
      )
    ).toBe(true);

  });

  it('12 - rechaza nombres compuestos solo por espacios', () => {

    const componente = crearComponente();

    completarFormulario(componente);

    componente.formulario.controls.nombre.setValue('   ');

    expect(componente.formulario.invalid).toBe(true);

  });

});
