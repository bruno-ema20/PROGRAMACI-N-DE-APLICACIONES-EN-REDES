
export type Rol = 'ADMIN' | 'MEDICO';

export interface UsuarioResponse {
  id: number;
  username: string;
  rol: Rol;
  activo: boolean;
}
