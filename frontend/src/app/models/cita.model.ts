
export type EstadoCita =
  | 'PENDIENTE'
  | 'ATENDIDA'
  | 'CANCELADA';

export interface CitaRequest {
  medicoId: number;
  pacienteId: number;
  fechaHora: string;
  motivo: string;
}

export interface CitaResponse {
  id: number;
  medicoId: number;
  medicoNombre: string;
  medicoApellido: string;
  medicoEspecialidad: string;
  pacienteId: number;
  pacienteNombre: string;
  pacienteApellido: string;
  fechaHora: string;
  motivo: string;
  estado: EstadoCita;
}

export interface CitaEstadoRequest {
  estado: EstadoCita;
}
