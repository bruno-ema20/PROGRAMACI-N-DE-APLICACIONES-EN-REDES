
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  PacienteRequest,
  PacienteResponse
} from '../../models/paciente.model';

@Injectable({
  providedIn: 'root'
})
export class PacienteService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/pacientes`;

  listar(): Observable<PacienteResponse[]> {
    return this.http.get<PacienteResponse[]>(
      this.apiUrl
    );
  }

  obtenerPorId(id: number): Observable<PacienteResponse> {
    return this.http.get<PacienteResponse>(
      `${this.apiUrl}/${id}`
    );
  }

  crear(request: PacienteRequest): Observable<PacienteResponse> {
    return this.http.post<PacienteResponse>(
      this.apiUrl,
      request
    );
  }

  actualizar(
    id: number,
    request: PacienteRequest
  ): Observable<PacienteResponse> {

    return this.http.put<PacienteResponse>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

}
