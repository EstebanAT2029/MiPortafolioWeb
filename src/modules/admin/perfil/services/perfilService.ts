
import { apiRequest } from "../../../../services/api";

import type {
  PerfilResponse,
  PerfilOperacionResponse,
  PerfilFormData,
} from "../types/perfil.types";

export const perfilService = {
  obtener: async (): Promise<PerfilResponse> => {
    return apiRequest<PerfilResponse>("/perfil");
  },

  actualizar: async (
    datos: PerfilFormData
  ): Promise<PerfilOperacionResponse> => {
    return apiRequest<PerfilOperacionResponse>("/perfil", {
      method: "PUT",
      body: JSON.stringify(datos),
    });
  },
};
