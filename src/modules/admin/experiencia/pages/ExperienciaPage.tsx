
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  BriefcaseBusiness,
  RefreshCw,
} from "lucide-react";

import { experienciaService } from "../services/experienciaService";
import ExperienciaForm from "../components/ExperienciaForm";

import type {
  Experiencia,
  ExperienciaFormData,
} from "../types/experiencia.types";

export default function ExperienciaPage() {
  const [experiencias, setExperiencias] = useState<Experiencia[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [experienciaSeleccionada, setExperienciaSeleccionada] =
    useState<Experiencia | null>(null);

  const cargarExperiencias = async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await experienciaService.listar();

      if (respuesta.success) {
        setExperiencias(respuesta.data ?? []);
      } else {
        setError(
          respuesta.mensaje || "No se pudieron cargar las experiencias."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error al conectar con el servidor."
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    void cargarExperiencias();
  }, []);

  const experienciasFiltradas = experiencias.filter((experiencia) => {
    const texto = busqueda.toLowerCase();

    return (
      experiencia.empresa.toLowerCase().includes(texto) ||
      experiencia.cargo.toLowerCase().includes(texto) ||
      (experiencia.ubicacion ?? "").toLowerCase().includes(texto)
    );
  });

  const formatearFecha = (fecha: string | null) => {
    if (!fecha) return "Actualidad";

    const [anio, mes, dia] = fecha.split("-").map(Number);
    const valor = new Date(anio, mes - 1, dia);

    return valor.toLocaleDateString("es-PE", {
      month: "short",
      year: "numeric",
    });
  };

  const abrirNuevo = () => {
    setExperienciaSeleccionada(null);
    setMostrarFormulario(true);
  };

  const abrirEdicion = (experiencia: Experiencia) => {
    setExperienciaSeleccionada(experiencia);
    setMostrarFormulario(true);
  };

  const cerrarFormulario = () => {
    setMostrarFormulario(false);
    setExperienciaSeleccionada(null);
  };

  const guardarExperiencia = async (datos: ExperienciaFormData) => {
    if (experienciaSeleccionada) {
      await experienciaService.actualizar(
        experienciaSeleccionada.id,
        datos
      );
    } else {
      await experienciaService.crear(datos);
    }

    cerrarFormulario();
    await cargarExperiencias();
  };

  const eliminarExperiencia = async (experiencia: Experiencia) => {
    const confirmar = window.confirm(
      `¿Estás seguro de eliminar la experiencia en ${experiencia.empresa}?`
    );

    if (!confirmar) return;

    try {
      await experienciaService.eliminar(experiencia.id);
      await cargarExperiencias();
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "No se pudo eliminar la experiencia."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Experiencia laboral
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Administra tu trayectoria y experiencia profesional.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirNuevo}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Nueva experiencia
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total de experiencias</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {experiencias.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Experiencia actual</p>
          <p className="mt-2 text-2xl font-bold text-blue-600">
            {experiencias.filter((e) => e.actualmente_trabajando).length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Registros encontrados</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {experienciasFiltradas.length}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar empresa, cargo o ubicación..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            type="button"
            onClick={() => void cargarExperiencias()}
            disabled={cargando}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={cargando ? "animate-spin" : ""}
            />
            Actualizar
          </button>
        </div>

        {error && (
          <div className="m-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {cargando ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Cargando experiencias laborales...
          </div>
        ) : experienciasFiltradas.length === 0 ? (
          <div className="p-12 text-center">
            <BriefcaseBusiness
              size={35}
              className="mx-auto text-slate-300"
            />

            <p className="mt-3 font-medium text-slate-700">
              No se encontraron experiencias
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Registra una experiencia o modifica tu búsqueda.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Empresa y cargo</th>
                  <th className="px-5 py-4">Ubicación</th>
                  <th className="px-5 py-4">Periodo</th>
                  <th className="px-5 py-4">Estado</th>
                  <th className="px-5 py-4 text-right">Acciones</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {experienciasFiltradas.map((experiencia) => (
                  <tr
                    key={experiencia.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {experiencia.empresa}
                      </p>

                      <p className="mt-1 text-slate-500">
                        {experiencia.cargo}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {experiencia.ubicacion || "No especificada"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatearFecha(experiencia.fecha_inicio)}
                      {" - "}
                      {experiencia.actualmente_trabajando
                        ? "Actualidad"
                        : formatearFecha(experiencia.fecha_fin)}
                    </td>

                    <td className="px-5 py-4">
                      {experiencia.actualmente_trabajando ? (
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                          Actual
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                          Finalizado
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          title="Editar experiencia"
                          onClick={() => abrirEdicion(experiencia)}
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          title="Eliminar experiencia"
                          onClick={() => void eliminarExperiencia(experiencia)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-slate-200 px-5 py-3 text-xs text-slate-500">
          Mostrando {experienciasFiltradas.length} de {experiencias.length} experiencias
        </div>
      </div>

      {mostrarFormulario && (
        <ExperienciaForm
          experiencia={experienciaSeleccionada}
          onGuardar={guardarExperiencia}
          onCancelar={cerrarFormulario}
        />
      )}
    </div>
  );
}
