
export interface Perfil {
  id: number;
  nombre_completo: string;
  titulo_profesional: string | null;
  especialidad: string | null;
  descripcion_corta: string | null;
  descripcion: string | null;
  fotografia: string | null;
  fotografia_portada: string | null;
  correo_contacto: string | null;
  telefono: string | null;
  ubicacion: string | null;
  curriculum: string | null;
}

export interface PerfilFormData {
  nombre_completo: string;
  titulo_profesional: string;
  especialidad: string;
  descripcion_corta: string;
  descripcion: string;
  correo_contacto: string;
  telefono: string;
  ubicacion: string;
}

export interface PerfilResponse {
  success: boolean;
  mensaje: string;
  data: Perfil;
}

export interface PerfilOperacionResponse {
  success: boolean;
  mensaje: string;
}
