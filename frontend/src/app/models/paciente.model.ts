
export interface PacienteRequest {
  nombre: string;
  apellido: string;
  cedula: string;
  telefono: string;
  fechaNacimiento: string;
}

export interface PacienteResponse {
  id: number;
  nombre: string;
  apellido: string;
  cedula: string;
  telefono: string;
  fechaNacimiento: string;
}
