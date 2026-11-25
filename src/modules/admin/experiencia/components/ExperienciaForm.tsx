
import { useEffect, useState } from "react";
import { X, Save } from "lucide-react";

import type {
  Experiencia,
  ExperienciaFormData,
} from "../types/experiencia.types";

interface ExperienciaFormProps {
  experiencia?: Experiencia | null;
  onGuardar: (datos: ExperienciaFormData) => Promise<void>;
  onCancelar: () => void;
}

const formularioInicial: ExperienciaFormData = {
  empresa: "",
  cargo: "",
  ubicacion: "",
  descripcion: "",
  fecha_inicio: "",
  fecha_fin: "",
  actualmente_trabajando: false,
  orden: 0,
};

export default function ExperienciaForm({
  experiencia,
  onGuardar,
  onCancelar,
}: ExperienciaFormProps) {
  const [formulario, setFormulario] =
    useState<ExperienciaFormData>(formularioInicial);

  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (experiencia) {
      setFormulario({
        empresa: experiencia.empresa,
        cargo: experiencia.cargo,
        ubicacion: experiencia.ubicacion ?? "",
        descripcion: experiencia.descripcion ?? "",
        fecha_inicio: experiencia.fecha_inicio,
        fecha_fin: experiencia.fecha_fin ?? "",
        actualmente_trabajando: experiencia.actualmente_trabajando,
        orden: experiencia.orden,
      });
    } else {
      setFormulario(formularioInicial);
    }
  }, [experiencia]);

  const cambiarCampo = (
    campo: keyof ExperienciaFormData,
    valor: string | number | boolean
  ) => {
    setFormulario((actual) => ({
      ...actual,
      [campo]: valor,
    }));
  };

  const manejarEnvio = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (
      !formulario.empresa.trim() ||
      !formulario.cargo.trim() ||
      !formulario.fecha_inicio
    ) {
      setError("Completa los campos obligatorios.");
      return;
    }

    if (
      formulario.fecha_fin &&
      formulario.fecha_fin < formulario.fecha_inicio
    ) {
      setError("La fecha de fin no puede ser anterior a la fecha de inicio.");
      return;
    }

    if (
      !formulario.actualmente_trabajando &&
      !formulario.fecha_fin
    ) {
      setError("Indica la fecha de fin o marca que actualmente trabajas aquí.");
      return;
    }

    try {
      setGuardando(true);

      await onGuardar({
        ...formulario,
        empresa: formulario.empresa.trim(),
        cargo: formulario.cargo.trim(),
        ubicacion: formulario.ubicacion.trim(),
        descripcion: formulario.descripcion.trim(),
        fecha_fin: formulario.actualmente_trabajando
          ? ""
          : formulario.fecha_fin,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar la experiencia."
      );
    } finally {
      setGuardando(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-slate-700";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl">

        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {experiencia ? "Editar experiencia" : "Nueva experiencia"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Registra tu trayectoria profesional.
            </p>
          </div>

          <button
            type="button"
            onClick={onCancelar}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Cerrar formulario"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={manejarEnvio} className="space-y-5 p-6">

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>
                Empresa *
              </label>
              <input
                type="text"
                value={formulario.empresa}
                onChange={(e) => cambiarCampo("empresa", e.target.value)}
                className={inputClass}
                placeholder="Ej. Agrobanco"
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Cargo *
              </label>
              <input
                type="text"
                value={formulario.cargo}
                onChange={(e) => cambiarCampo("cargo", e.target.value)}
                className={inputClass}
                placeholder="Ej. Oficial de Riesgo de Crédito"
                required
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Ubicación
            </label>
            <input
              type="text"
              value={formulario.ubicacion}
              onChange={(e) => cambiarCampo("ubicacion", e.target.value)}
              className={inputClass}
              placeholder="Ej. Andahuaylas, Perú"
            />
          </div>

          <div>
            <label className={labelClass}>
              Descripción de funciones y responsabilidades
            </label>
            <textarea
              rows={4}
              value={formulario.descripcion}
              onChange={(e) => cambiarCampo("descripcion", e.target.value)}
              className={inputClass}
              placeholder="Describe tus principales funciones, responsabilidades y logros..."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>
                Fecha de inicio *
              </label>
              <input
                type="date"
                value={formulario.fecha_inicio}
                onChange={(e) => cambiarCampo("fecha_inicio", e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Fecha de fin
              </label>
              <input
                type="date"
                value={formulario.fecha_fin}
                onChange={(e) => cambiarCampo("fecha_fin", e.target.value)}
                className={inputClass}
                disabled={formulario.actualmente_trabajando}
                min={formulario.fecha_inicio || undefined}
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <input
              type="checkbox"
              checked={formulario.actualmente_trabajando}
              onChange={(e) => {
                cambiarCampo("actualmente_trabajando", e.target.checked);
                if (e.target.checked) {
                  cambiarCampo("fecha_fin", "");
                }
              }}
              className="h-4 w-4 accent-blue-600"
            />
            <span className="text-sm font-medium text-slate-700">
              Actualmente trabajo aquí
            </span>
          </label>

          <div>
            <label className={labelClass}>
              Orden de visualización
            </label>
            <input
              type="number"
              min="0"
              value={formulario.orden}
              onChange={(e) =>
                cambiarCampo("orden", Number(e.target.value))
              }
              className={inputClass}
            />
            <p className="mt-1 text-xs text-slate-500">
              Los valores menores aparecen primero.
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-200 pt-5 sm:flex-row">
            <button
              type="button"
              onClick={onCancelar}
              disabled={guardando}
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={guardando}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              <Save size={17} />
              {guardando ? "Guardando..." : "Guardar experiencia"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}