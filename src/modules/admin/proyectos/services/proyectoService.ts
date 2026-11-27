import { apiRequest } from "../../../../services/api";

import type {
  ProyectoFormData,
  ProyectoListaResponse,
  ProyectoDetalleResponse,
  ProyectoOperacionResponse,
  ProyectoImagenUploadResponse,
} from "../types/proyecto.types";

export const proyectoService = {
  // Listar proyectos para administración
  async listar(): Promise<ProyectoListaResponse> {
    return apiRequest<ProyectoListaResponse>("/admin/proyectos", {
      method: "GET",
    });
  },

  // Obtener proyecto por ID
  async obtener(id: number): Promise<ProyectoDetalleResponse> {
    return apiRequest<ProyectoDetalleResponse>(
      `/admin/proyectos/${id}`,
      { method: "GET" }
    );
  },

  // Crear proyecto
  async crear(datos: ProyectoFormData): Promise<ProyectoOperacionResponse> {
    return apiRequest<ProyectoOperacionResponse>(
      "/admin/proyectos",
      {
        method: "POST",
        body: JSON.stringify(datos),
      }
    );
  },

  // Actualizar proyecto
  async actualizar(
    id: number,
    datos: ProyectoFormData
  ): Promise<ProyectoOperacionResponse> {
    return apiRequest<ProyectoOperacionResponse>(
      `/admin/proyectos/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(datos),
      }
    );
  },

  // Subir imagen principal
  async subirImagenPrincipal(
    proyectoId: number,
    archivo: File
  ): Promise<ProyectoImagenUploadResponse> {
    const formulario = new FormData();
    formulario.append("imagen", archivo);

    return apiRequest<ProyectoImagenUploadResponse>(
      `/admin/proyectos/${proyectoId}/imagen-principal`,
      {
        method: "POST",
        body: formulario,
      }
    );
  },

  // Subir imagen a la galería
  async subirImagenGaleria(
    proyectoId: number,
    archivo: File
  ): Promise<ProyectoImagenUploadResponse> {
    const formulario = new FormData();
    formulario.append("imagen", archivo);

    return apiRequest<ProyectoImagenUploadResponse>(
      `/admin/proyectos/${proyectoId}/galeria`,
      {
        method: "POST",
        body: formulario,
      }
    );
  },

  // Eliminar proyecto lógicamente
  async eliminar(id: number): Promise<ProyectoOperacionResponse> {
    return apiRequest<ProyectoOperacionResponse>(
      `/admin/proyectos/${id}`,
      { method: "DELETE" }
    );
  },
};
