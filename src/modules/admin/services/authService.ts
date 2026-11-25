import { apiRequest } from "../../../services/api";

import type {
  LoginData,
  LoginResponse,
  AuthResponse,
} from "../types/auth.types";

export const authService = {
  /**
   * Iniciar sesión
   */
  async login(datos: LoginData): Promise<LoginResponse> {
    return apiRequest<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(datos),
    });
  },

  /**
   * Obtener usuario autenticado
   */
  async obtenerUsuario(): Promise<AuthResponse> {
    return apiRequest<AuthResponse>("/auth/me", {
      method: "GET",
    });
  },

  /**
   * Cerrar sesión
   */
  async logout(): Promise<{ success: boolean; mensaje: string }> {
    return apiRequest<{ success: boolean; mensaje: string }>("/auth/logout", {
      method: "POST",
    });
  },
};