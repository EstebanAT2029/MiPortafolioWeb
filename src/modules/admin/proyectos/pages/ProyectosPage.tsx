
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  FolderKanban,
  RefreshCw,
  ExternalLink,
  GitBranch,
} from "lucide-react";

import { proyectoService } from "../services/proyectoService";

import type { Proyecto } from "../types/proyecto.types";
import ProyectoForm from "../components/ProyectoForm";
import type { ProyectoFormData } from "../types/proyecto.types";

export default function ProyectosPage() {
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [proyectoSeleccionado, setProyectoSeleccionado] = useState<Proyecto | null>(null);

  const cargarProyectos = async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await proyectoService.listar();

      if (respuesta.success) {
        setProyectos(respuesta.data ?? []);
      } else {
        setError(
          respuesta.mensaje || "No se pudieron cargar los proyectos."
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
    void cargarProyectos();
  }, []);

  const proyectosFiltrados = proyectos.filter((proyecto) => {
    const texto = busqueda.toLowerCase();

    return (
      proyecto.nombre.toLowerCase().includes(texto) ||
      (proyecto.categoria ?? "").toLowerCase().includes(texto) ||
      proyecto.tecnologias.some((t) =>
        t.tecnologia.toLowerCase().includes(texto)
      )
    );
  });

  const confirmarEliminacion = async (proyecto: Proyecto) => {
    const confirmar = window.confirm(
      `¿Estás seguro de eliminar el proyecto ${proyecto.nombre}?`
    );

    if (!confirmar) return;

    try {
      await proyectoService.eliminar(proyecto.id);
      await cargarProyectos();
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "No se pudo eliminar el proyecto."
      );
    }
  };

  const abrirNuevoProyecto = () => {
    setProyectoSeleccionado(null);
    setMostrarFormulario(true);
  };

  const abrirEdicion = async (proyecto: Proyecto) => {
    try {
      const respuesta = await proyectoService.obtener(proyecto.id);

      if (respuesta.success) {
        setProyectoSeleccionado(respuesta.data);
        setMostrarFormulario(true);
      }
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "No se pudo obtener el proyecto."
      );
    }
  };

  const guardarProyecto = async (datos: ProyectoFormData) => {
    if (proyectoSeleccionado) {
      await proyectoService.actualizar(proyectoSeleccionado.id, datos);
    } else {
      await proyectoService.crear(datos);
    }

    setMostrarFormulario(false);
    setProyectoSeleccionado(null);
    await cargarProyectos();
  };
  const obtenerEstado = (estado: Proyecto["estado"]) => {
    const estados = {
      en_desarrollo: {
        texto: "En desarrollo",
        clase: "bg-blue-100 text-blue-700",
      },
      completado: {
        texto: "Completado",
        clase: "bg-green-100 text-green-700",
      },
      pausado: {
        texto: "Pausado",
        clase: "bg-amber-100 text-amber-700",
      },
    };

    return estados[estado];
  };

  return (
    <div className="space-y-6">

      {/* Encabezado */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Gestión de proyectos
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Administra tus proyectos, tecnologías y publicaciones.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirNuevoProyecto}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Nuevo proyecto
        </button>
      </div>

      {/* Indicadores */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total de proyectos</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {proyectos.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Proyectos publicados</p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {proyectos.filter((p) => Boolean(p.publicado)).length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Proyectos privados</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {proyectos.filter((p) => !Boolean(p.publicado)).length}
          </p>
        </div>

      </div>

      {/* Tabla de proyectos */}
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
              placeholder="Buscar proyecto, categoría o tecnología..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            type="button"
            onClick={() => void cargarProyectos()}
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
            Cargando proyectos...
          </div>
        ) : proyectosFiltrados.length === 0 ? (
          <div className="p-12 text-center">
            <FolderKanban
              size={35}
              className="mx-auto text-slate-300"
            />

            <p className="mt-3 font-medium text-slate-700">
              No se encontraron proyectos
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Registra un proyecto o modifica tu búsqueda.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Proyecto</th>
                  <th className="px-5 py-4">Tecnologías</th>
                  <th className="px-5 py-4">Estado</th>
                  <th className="px-5 py-4">Publicación</th>
                  <th className="px-5 py-4 text-right">Acciones</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {proyectosFiltrados.map((proyecto) => {
                  const estado = obtenerEstado(proyecto.estado);

                  return (
                    <tr
                      key={proyecto.id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {proyecto.nombre}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {proyecto.categoria || "Sin categoría"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex max-w-xs flex-wrap gap-1">
                          {(proyecto.tecnologias ?? []).map((t) => (
                            <span
                              key={t.id ?? t.tecnologia}
                              className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
                            >
                              {t.tecnologia}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${estado.clase}`}>
                          {estado.texto}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {Boolean(proyecto.publicado) ? (
                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                            Publicado
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                            Privado
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">

                          {proyecto.github_url && (
                            <a
                              href={proyecto.github_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Ver GitHub"
                              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                            >
                              <GitBranch size={17} />
                            </a>
                          )}

                          {proyecto.demo_url && (
                            <a
                              href={proyecto.demo_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Ver demostración"
                              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                            >
                              <ExternalLink size={17} />
                            </a>
                          )}

                          <button
                            type="button"
                            title="Editar proyecto"
                            onClick={() => void abrirEdicion(proyecto)}
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title="Eliminar proyecto"
                            onClick={() => void confirmarEliminacion(proyecto)}
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={17} />
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        )}

        <div className="border-t border-slate-200 px-5 py-3 text-xs text-slate-500">
          Mostrando {proyectosFiltrados.length} de {proyectos.length} proyectos
        </div>
        {mostrarFormulario && (
            <ProyectoForm
              proyecto={proyectoSeleccionado}
              onClose={() => {
                setMostrarFormulario(false);
                setProyectoSeleccionado(null);
              }}
              onSave={guardarProyecto}
            />
          )}
      </div>
    </div>
  );
}
