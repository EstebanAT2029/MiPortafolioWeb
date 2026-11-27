const API_URL = "http://localhost:8000";

interface MultimediaResponse {
  success: boolean;
  mensaje: string;
  data: {
    archivo: string;
    url: string;
  };
}

export const multimediaService = {
  subirFotografia: async (
    archivo: File
  ): Promise<MultimediaResponse> => {
    const formulario = new FormData();
    formulario.append("fotografia", archivo);

    const respuesta = await fetch(
      `${API_URL}/api/perfil/fotografia`,
      {
        method: "POST",
        credentials: "include",
        body: formulario,
      }
    );

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(
        resultado.mensaje || "No se pudo subir la fotografía."
      );
    }

    return resultado;
  },

  subirPortada: async (
    archivo: File
  ): Promise<MultimediaResponse> => {
    const formulario = new FormData();
    formulario.append("fotografia_portada", archivo);

    const respuesta = await fetch(
      `${API_URL}/api/perfil/portada`,
      {
        method: "POST",
        credentials: "include",
        body: formulario,
      }
    );

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(
        resultado.mensaje || "No se pudo subir la portada."
      );
    }

    return resultado;
  },
  
  obtenerUrlFotografia: (nombre: string): string => {
    return `${API_URL}/api/media/perfil/${encodeURIComponent(nombre)}`;
  },
};
