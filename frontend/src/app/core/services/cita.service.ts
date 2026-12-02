
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  CitaRequest,
  CitaResponse,
  CitaEstadoRequest
} from '../../models/cita.model';

@Injectable({
  providedIn: 'root'
})
export class CitaService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/citas`;

  listar(): Observable<CitaResponse[]> {
    return this.http.get<CitaResponse[]>(
      this.apiUrl
    );
  }

  obtenerPorId(id: number): Observable<CitaResponse> {
    return this.http.get<CitaResponse>(
      `${this.apiUrl}/${id}`
    );
  }

  listarMisCitas(): Observable<CitaResponse[]> {
    return this.http.get<CitaResponse[]>(
      `${this.apiUrl}/mis-citas`
    );
  }

  crear(request: CitaRequest): Observable<CitaResponse> {
    return this.http.post<CitaResponse>(
      this.apiUrl,
      request
    );
  }

  actualizar(
    id: number,
    request: CitaRequest
  ): Observable<CitaResponse> {

    return this.http.put<CitaResponse>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  cambiarEstado(
    id: number,
    request: CitaEstadoRequest
  ): Observable<CitaResponse> {

    return this.http.patch<CitaResponse>(
      `${this.apiUrl}/${id}/estado`,
      request
    );
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }

}
