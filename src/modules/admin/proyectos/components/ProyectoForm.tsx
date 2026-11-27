
import { useState, type FormEvent } from "react";
import { Plus, X, Save, XCircle } from "lucide-react";

import type {
  Proyecto,
  ProyectoEstado,
  ProyectoFormData,
} from "../types/proyecto.types";

interface ProyectoFormProps {
  proyecto?: Proyecto | null;
  onClose: () => void;
  onSave: (datos: ProyectoFormData) => Promise<void>;
}

export default function ProyectoForm({
  proyecto,
  onClose,
  onSave,
}: ProyectoFormProps) {
  const [nombre, setNombre] = useState(proyecto?.nombre ?? "");
  const [descripcionCorta, setDescripcionCorta] = useState(
    proyecto?.descripcion_corta ?? ""
  );
  const [descripcion, setDescripcion] = useState(
    proyecto?.descripcion ?? ""
  );
  const [categoria, setCategoria] = useState(
    proyecto?.categoria ?? ""
  );
  const [estado, setEstado] = useState<ProyectoEstado>(
    proyecto?.estado ?? "en_desarrollo"
  );
  const [imagenPrincipal, setImagenPrincipal] = useState(
    proyecto?.imagen_principal ?? ""
  );
  const [githubUrl, setGithubUrl] = useState(
    proyecto?.github_url ?? ""
  );
  const [demoUrl, setDemoUrl] = useState(
    proyecto?.demo_url ?? ""
  );
  const [publicado, setPublicado] = useState(
    Boolean(proyecto?.publicado)
  );
  const [orden, setOrden] = useState(proyecto?.orden ?? 1);

  const [tecnologias, setTecnologias] = useState<string[]>(
    proyecto?.tecnologias?.map((t) => t.tecnologia) ?? []
  );
  const [nuevaTecnologia, setNuevaTecnologia] = useState("");

  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const agregarTecnologia = () => {
    const tecnologia = nuevaTecnologia.trim();

    if (!tecnologia) return;

    const existe = tecnologias.some(
      (t) => t.toLowerCase() === tecnologia.toLowerCase()
    );

    if (existe) {
      setError("Esta tecnología ya fue agregada.");
      return;
    }

    setTecnologias((actuales) => [...actuales, tecnologia]);
    setNuevaTecnologia("");
    setError("");
  };

  const quitarTecnologia = (tecnologia: string) => {
    setTecnologias((actuales) =>
      actuales.filter((t) => t !== tecnologia)
    );
  };

  const manejarEnvio = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!nombre.trim()) {
      setError("El nombre del proyecto es obligatorio.");
      return;
    }

    try {
      setGuardando(true);

      const datos: ProyectoFormData = {
        nombre: nombre.trim(),
        descripcion_corta: descripcionCorta.trim(),
        descripcion: descripcion.trim(),
        categoria: categoria.trim(),
        estado,
        imagen_principal: imagenPrincipal.trim(),
        github_url: githubUrl.trim(),
        demo_url: demoUrl.trim(),
        publicado,
        orden,
        tecnologias,
        imagenes: proyecto?.imagenes ?? [],
      };

      await onSave(datos);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar el proyecto."
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">

        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {proyecto ? "Editar proyecto" : "Nuevo proyecto"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Completa la información del proyecto.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={guardando}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={manejarEnvio} className="overflow-y-auto">

          <div className="space-y-5 p-6">

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Nombre del proyecto *
              </label>
              <input
                type="text"
                required
                maxLength={200}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="Ej. SISCOMITE - Sistema de Gestión de Comités"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Categoría
                </label>
                <input
                  type="text"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  placeholder="Desarrollo de software"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Estado
                </label>
                <select
                  value={estado}
                  onChange={(e) =>
                    setEstado(e.target.value as ProyectoEstado)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value="en_desarrollo">En desarrollo</option>
                  <option value="completado">Completado</option>
                  <option value="pausado">Pausado</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Descripción corta
              </label>
              <input
                type="text"
                maxLength={500}
                value={descripcionCorta}
                onChange={(e) => setDescripcionCorta(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                placeholder="Resumen del proyecto"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Descripción completa
              </label>
              <textarea
                rows={4}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                placeholder="Describe las funcionalidades y objetivos del proyecto..."
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Tecnologías
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={nuevaTecnologia}
                  onChange={(e) => setNuevaTecnologia(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      agregarTecnologia();
                    }
                  }}
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  placeholder="Ej. PHP, MySQL, React..."
                />

                <button
                  type="button"
                  onClick={agregarTecnologia}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  <Plus size={17} />
                  Agregar
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {tecnologias.map((tecnologia) => (
                  <span
                    key={tecnologia}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-1.5 text-sm text-blue-700"
                  >
                    {tecnologia}
                    <button
                      type="button"
                      onClick={() => quitarTecnologia(tecnologia)}
                      className="text-blue-500 hover:text-red-600"
                      title={`Quitar ${tecnologia}`}
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  URL de GitHub
                </label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  placeholder="https://github.com/usuario/proyecto"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  URL de demostración
                </label>
                <input
                  type="url"
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  placeholder="https://..."
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Ruta de imagen principal
              </label>
              <input
                type="text"
                value={imagenPrincipal}
                onChange={(e) => setImagenPrincipal(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                placeholder="Se implementará la carga de imágenes posteriormente"
              />
              <p className="mt-1 text-xs text-slate-500">
                Por ahora puedes dejar este campo vacío.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Orden de visualización
                </label>
                <input
                  type="number"
                  min={0}
                  value={orden}
                  onChange={(e) => setOrden(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center gap-3 pt-6">
                <input
                  id="proyecto-publicado"
                  type="checkbox"
                  checked={publicado}
                  onChange={(e) => setPublicado(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                <label
                  htmlFor="proyecto-publicado"
                  className="text-sm font-medium text-slate-700"
                >
                  Publicar proyecto en mi portafolio
                </label>
              </div>
            </div>

          </div>

          <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={guardando}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-white"
            >
              <XCircle size={16} />
              Cancelar
            </button>

            <button
              type="submit"
              disabled={guardando}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Save size={16} />
              {guardando ? "Guardando..." : "Guardar proyecto"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
