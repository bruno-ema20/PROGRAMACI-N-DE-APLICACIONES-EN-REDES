
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  MedicoRequest,
  MedicoUpdateRequest,
  MedicoResponse
} from '../../models/medico.model';

@Injectable({
  providedIn: 'root'
})
export class MedicoService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/medicos`;

  listar(): Observable<MedicoResponse[]> {
    return this.http.get<MedicoResponse[]>(
      this.apiUrl
    );
  }

  obtenerPorId(id: number): Observable<MedicoResponse> {
    return this.http.get<MedicoResponse>(
      `${this.apiUrl}/${id}`
    );
  }

  crear(request: MedicoRequest): Observable<MedicoResponse> {
    return this.http.post<MedicoResponse>(
      this.apiUrl,
      request
    );
  }

  actualizar(
    id: number,
    request: MedicoUpdateRequest
  ): Observable<MedicoResponse> {

    return this.http.put<MedicoResponse>(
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
