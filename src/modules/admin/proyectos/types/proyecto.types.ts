export type ProyectoEstado =
  | "en_desarrollo"
  | "completado"
  | "pausado";

export interface ProyectoTecnologia {
  id?: number;
  tecnologia: string;
  orden?: number;
}

export interface ProyectoImagen {
  id?: number;
  imagen: string;
  descripcion?: string | null;
  orden?: number;
}

export interface Proyecto {
  id: number;
  nombre: string;
  slug: string;
  descripcion_corta: string | null;
  descripcion: string | null;
  categoria: string | null;
  estado: ProyectoEstado;
  imagen_principal: string | null;
  github_url: string | null;
  demo_url: string | null;
  publicado: boolean | number;
  orden: number;
  fecha_creacion?: string;
  tecnologias: ProyectoTecnologia[];
  imagenes: ProyectoImagen[];
}

export interface ProyectoFormData {
  nombre: string;
  descripcion_corta: string;
  descripcion: string;
  categoria: string;
  estado: ProyectoEstado;
  imagen_principal: string;
  github_url: string;
  demo_url: string;
  publicado: boolean;
  orden: number;
  tecnologias: string[];
  imagenes: ProyectoImagen[];
}

export interface ProyectoListaResponse {
  success: boolean;
  mensaje: string;
  total: number;
  data: Proyecto[];
}

export interface ProyectoDetalleResponse {
  success: boolean;
  mensaje: string;
  data: Proyecto;
}

export interface ProyectoOperacionResponse {
  success: boolean;
  mensaje: string;
  id?: number;
}

export interface ProyectoImagenUploadResponse {
  success: boolean;
  mensaje: string;
  data: {
    id?: number;
    archivo: string;
    url: string;
  };
}
