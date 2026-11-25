export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: "administrador" | "editor";
}

export interface RespuestaAPI<T> {
  success: boolean;
  mensaje: string;
  data?: T;
}

export interface LoginData {
  correo: string;
  contrasena: string;
}

export interface LoginResponse {
  success: boolean;
  mensaje: string;
  data: Usuario;
}

export interface AuthResponse {
  success: boolean;
  mensaje: string;
  data: Usuario;
}