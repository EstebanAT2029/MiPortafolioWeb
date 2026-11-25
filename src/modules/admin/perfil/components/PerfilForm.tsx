
import { useState } from "react";
import { Save, LoaderCircle } from "lucide-react";

import type { PerfilFormData } from "../types/perfil.types";

interface Props {
  datosIniciales: PerfilFormData;
  guardando: boolean;
  onGuardar: (datos: PerfilFormData) => Promise<void>;
}

export default function PerfilForm({
  datosIniciales,
  guardando,
  onGuardar,
}: Props) {
  const [datos, setDatos] = useState<PerfilFormData>(datosIniciales);

  const cambiarCampo = (
    campo: keyof PerfilFormData,
    valor: string
  ) => {
    setDatos((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
  };

  const enviarFormulario = async (
    evento: React.FormEvent<HTMLFormElement>
  ) => {
    evento.preventDefault();
    await onGuardar(datos);
  };

  const campos = [
    {
      nombre: "nombre_completo",
      etiqueta: "Nombre completo",
      requerido: true,
    },
    {
      nombre: "titulo_profesional",
      etiqueta: "Título profesional",
    },
    {
      nombre: "especialidad",
      etiqueta: "Especialidad",
    },
    {
      nombre: "correo_contacto",
      etiqueta: "Correo electrónico",
      tipo: "email",
    },
    {
      nombre: "telefono",
      etiqueta: "Teléfono",
    },
    {
      nombre: "ubicacion",
      etiqueta: "Ubicación",
    },
  ] as const;

  return (
    <form onSubmit={enviarFormulario} className="space-y-6">

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {campos.map((campo) => (
          <div key={campo.nombre}>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {campo.etiqueta}
              {"requerido" in campo && campo.requerido && (
                <span className="text-red-400"> *</span>
              )}
            </label>

            <input
              type={"tipo" in campo ? campo.tipo : "text"}
              required={"requerido" in campo && campo.requerido}
              value={datos[campo.nombre]}
              onChange={(e) =>
                cambiarCampo(campo.nombre, e.target.value)
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        ))}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Descripción corta
        </label>

        <textarea
          rows={3}
          maxLength={500}
          value={datos.descripcion_corta}
          onChange={(e) =>
            cambiarCampo("descripcion_corta", e.target.value)
          }
          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Descripción profesional
        </label>

        <textarea
          rows={6}
          value={datos.descripcion}
          onChange={(e) =>
            cambiarCampo("descripcion", e.target.value)
          }
          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
        />
      </div>

      <div className="flex justify-end border-t border-slate-800 pt-5">
        <button
          type="submit"
          disabled={guardando}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {guardando ? (
            <LoaderCircle size={19} className="animate-spin" />
          ) : (
            <Save size={19} />
          )}

          {guardando ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>
    </form>
  );
}
