
export interface MedicoRequest {
  nombre: string;
  apellido: string;
  especialidad: string;
  registroProfesional: string;
  telefono?: string | null;
  username: string;
  password: string;
}

export interface MedicoUpdateRequest {
  nombre: string;
  apellido: string;
  especialidad: string;
  registroProfesional: string;
  telefono?: string | null;
}

export interface MedicoResponse {
  id: number;
  nombre: string;
  apellido: string;
  especialidad: string;
  registroProfesional: string;
  telefono: string | null;
  usuarioId: number;
  username: string;
  activo: boolean;
}
