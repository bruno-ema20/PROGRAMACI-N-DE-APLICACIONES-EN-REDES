
import { Rol, UsuarioResponse } from './usuario.model';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  tipo: string;
  id: number;
  username: string;
  rol: Rol;
  expiresIn: number;
}

export interface AuthSession {
  token: string;
  usuario: UsuarioResponse;
  expiresAt: number;
}
