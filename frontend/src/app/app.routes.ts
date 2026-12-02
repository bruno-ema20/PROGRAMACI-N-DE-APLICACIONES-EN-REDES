
import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { guestGuard } from './core/guards/guest.guard';

import { MainLayout } from './layout/main-layout/main-layout';

import { Login } from './features/auth/login/login';

import {
  Forbidden
} from './features/errors/forbidden/forbidden';

import {
  NotFound
} from './features/errors/not-found/not-found';

import {
  Placeholder
} from './shared/components/placeholder/placeholder';
import { Dashboard } from './features/dashboard/dashboard';
import { MedicoList } from './features/medicos/medico-list/medico-list';

import { MedicoForm } from './features/medicos/medico-form/medico-form';

import { MedicoDetail } from './features/medicos/medico-detail/medico-detail';
import { PacienteList } from './features/pacientes/paciente-list/paciente-list';

import { PacienteForm } from './features/pacientes/paciente-form/paciente-form';

import { PacienteDetail } from './features/pacientes/paciente-detail/paciente-detail';
import { CitaList } from './features/citas/cita-list/cita-list';

import { CitaForm } from './features/citas/cita-form/cita-form';

import { CitaDetail } from './features/citas/cita-detail/cita-detail';
import { MisCitas } from './features/citas/mis-citas/mis-citas';
export const routes: Routes = [

  {
    path: 'login',
    component: Login,
    canActivate: [guestGuard],
    title: 'Iniciar sesión | Agenda Médica'
  },

  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    canActivateChild: [authGuard],

    children: [

      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },

      {
        path: 'dashboard',
        component: Dashboard,
        data: { title: 'Dashboard' }
      },

      // MEDICOS - ADMIN

      {
        path: 'medicos',
        component: MedicoList,
        canActivate: [roleGuard(['ADMIN'])],
        data: { title: 'Médicos' }
      },

      {
        path: 'medicos/nuevo',
        component: MedicoForm,
        canActivate: [roleGuard(['ADMIN'])],
        data: { title: 'Registrar médico' }
      },

      {
        path: 'medicos/:id/editar',
        component: MedicoForm,
        canActivate: [roleGuard(['ADMIN'])],
        data: { title: 'Editar médico' }
      },

      {
        path: 'medicos/:id',
        component: MedicoDetail,
        canActivate: [roleGuard(['ADMIN'])],
        data: { title: 'Detalle del médico' }
      },

      // PACIENTES - ADMIN

      {
        path: 'pacientes',
        component: PacienteList,
        canActivate: [roleGuard(['ADMIN'])],
        data: { title: 'Pacientes' }
      },

      {
        path: 'pacientes/nuevo',
        component: PacienteForm,
        canActivate: [roleGuard(['ADMIN'])],
        data: { title: 'Registrar paciente' }
      },

      {
        path: 'pacientes/:id/editar',
        component: PacienteForm,
        canActivate: [roleGuard(['ADMIN'])],
        data: { title: 'Editar paciente' }
      },

      {
        path: 'pacientes/:id',
        component: PacienteDetail,
        canActivate: [roleGuard(['ADMIN'])],
        data: { title: 'Detalle del paciente' }
      },

      // CITAS - ADMIN

      {
        path: 'citas',
        component: CitaList,
        canActivate: [roleGuard(['ADMIN'])],
        data: { title: 'Citas médicas' }
      },

      {
        path: 'citas/nueva',
        component: CitaForm,
        canActivate: [roleGuard(['ADMIN'])],
        data: { title: 'Registrar cita' }
      },

      {
        path: 'citas/:id/editar',
        component: CitaForm,
        canActivate: [roleGuard(['ADMIN'])],
        data: { title: 'Reprogramar cita' }
      },

      // CITAS - ADMIN Y MEDICO

      {
        path: 'citas/:id',
        component: CitaDetail,
        canActivate: [
          roleGuard(['ADMIN', 'MEDICO'])
        ],
        data: { title: 'Detalle de la cita' }
      },

      // CITAS PROPIAS - MEDICO

      {
        path: 'mis-citas',
        component: MisCitas,
        canActivate: [roleGuard(['MEDICO'])],
        data: { title: 'Mis citas' }
      },

      {
        path: 'forbidden',
        component: Forbidden,
        data: { title: 'Acceso denegado' }
      },

      {
        path: '**',
        component: NotFound,
        data: { title: 'Página no encontrada' }
      }

    ]

  }

];
