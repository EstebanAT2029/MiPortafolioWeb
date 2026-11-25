export interface Experiencia {
  id: number;
  empresa: string;
  cargo: string;
  ubicacion: string | null;
  descripcion: string | null;
  fecha_inicio: string;
  fecha_fin: string | null;
  actualmente_trabajando: boolean;
  orden: number;
  estado?: "activo" | "inactivo";
}

export interface ExperienciaFormData {
  empresa: string;
  cargo: string;
  ubicacion: string;
  descripcion: string;
  fecha_inicio: string;
  fecha_fin: string;
  actualmente_trabajando: boolean;
  orden: number;
}

export interface ExperienciaListaResponse {
  success: boolean;
  mensaje: string;
  total: number;
  data: Experiencia[];
}

export interface ExperienciaOperacionResponse {
  success: boolean;
  mensaje: string;
  id?: number;
}