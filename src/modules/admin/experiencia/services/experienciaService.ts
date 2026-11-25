import { apiRequest } from "../../../../services/api";

import type {
  Experiencia,
  ExperienciaFormData,
  ExperienciaListaResponse,
  ExperienciaOperacionResponse,
} from "../types/experiencia.types";

export const experienciaService = {
  // Listar experiencias
  async listar(): Promise<ExperienciaListaResponse> {
    return apiRequest<ExperienciaListaResponse>("/experiencia", {
      method: "GET",
    });
  },

  // Obtener experiencia por ID
  async obtener(id: number): Promise<{
    success: boolean;
    mensaje: string;
    data: Experiencia;
  }> {
    return apiRequest(`/experiencia/${id}`, {
      method: "GET",
    });
  },

  // Crear experiencia
  async crear(
    datos: ExperienciaFormData
  ): Promise<ExperienciaOperacionResponse> {
    return apiRequest<ExperienciaOperacionResponse>("/experiencia", {
      method: "POST",
      body: JSON.stringify(datos),
    });
  },

  // Actualizar experiencia
  async actualizar(
    id: number,
    datos: ExperienciaFormData
  ): Promise<ExperienciaOperacionResponse> {
    return apiRequest<ExperienciaOperacionResponse>(
      `/experiencia/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(datos),
      }
    );
  },

  // Eliminar experiencia (lógica)
  async eliminar(
    id: number
  ): Promise<ExperienciaOperacionResponse> {
    return apiRequest<ExperienciaOperacionResponse>(
      `/experiencia/${id}`,
      {
        method: "DELETE",
      }
    );
  },
};