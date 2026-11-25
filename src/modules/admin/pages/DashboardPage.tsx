import {
  BriefcaseBusiness,
  FolderKanban,
  GraduationCap,
  Award,
  UserRound,
  FileText,
  ArrowUpRight,
  Plus,
  Globe,
  Clock,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

const estadisticas = [
  {
    titulo: "Experiencia laboral",
    valor: "—",
    descripcion: "Registros profesionales",
    icono: BriefcaseBusiness,
    color: "blue",
    ruta: "/admin/experiencia",
  },
  {
    titulo: "Proyectos",
    valor: "—",
    descripcion: "Proyectos registrados",
    icono: FolderKanban,
    color: "violet",
    ruta: "/admin/proyectos",
  },
  {
    titulo: "Educación",
    valor: "—",
    descripcion: "Formación académica",
    icono: GraduationCap,
    color: "emerald",
    ruta: "/admin/educacion",
  },
  {
    titulo: "Certificaciones",
    valor: "—",
    descripcion: "Certificaciones obtenidas",
    icono: Award,
    color: "amber",
    ruta: "/admin/certificaciones",
  },
];

const accesosRapidos = [
  {
    titulo: "Editar perfil",
    descripcion: "Actualizar información profesional",
    icono: UserRound,
    ruta: "/admin/perfil",
  },
  {
    titulo: "Agregar experiencia",
    descripcion: "Registrar experiencia laboral",
    icono: BriefcaseBusiness,
    ruta: "/admin/experiencia",
  },
  {
    titulo: "Agregar proyecto",
    descripcion: "Registrar un nuevo proyecto",
    icono: FolderKanban,
    ruta: "/admin/proyectos",
  },
  {
    titulo: "Agregar investigación",
    descripcion: "Gestionar publicaciones",
    icono: FileText,
    ruta: "/admin/investigacion",
  },
];

export function DashboardPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-8">

      {/* Bienvenida */}
      <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            Dashboard
          </h1>

          <p className="text-slate-400 mt-2">
            Administra y controla el contenido de tu portafolio profesional.
          </p>
        </div>

        <button
          onClick={() => window.open("/portafolio/", "_blank")}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition"
        >
          <Globe size={18} />
          Ver portafolio
          <ArrowUpRight size={16} />
        </button>
      </section>

      {/* Estadísticas */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">
            Resumen general
          </h2>

          <span className="text-xs text-slate-500">
            Datos pendientes de conexión API
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {estadisticas.map((item) => {
            const Icon = item.icono;

            const colores: Record<string, string> = {
              blue: "bg-blue-500/10 text-blue-400",
              violet: "bg-violet-500/10 text-violet-400",
              emerald: "bg-emerald-500/10 text-emerald-400",
              amber: "bg-amber-500/10 text-amber-400",
            };

            return (
              <button
                key={item.titulo}
                onClick={() => navigate(item.ruta)}
                className="text-left bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 hover:bg-slate-900/80 transition group"
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${colores[item.color]}`}
                  >
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-slate-600 group-hover:text-white transition"
                  />
                </div>

                <div className="mt-5">
                  <p className="text-sm text-slate-400">
                    {item.titulo}
                  </p>

                  <p className="text-3xl font-bold text-white mt-1">
                    {item.valor}
                  </p>

                  <p className="text-xs text-slate-500 mt-2">
                    {item.descripcion}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Accesos rápidos */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-4">
          Accesos rápidos
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {accesosRapidos.map((item) => {
            const Icon = item.icono;

            return (
              <button
                key={item.titulo}
                onClick={() => navigate(item.ruta)}
                className="flex items-center gap-4 text-left bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-blue-500/40 transition group"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-blue-500/10 group-hover:text-blue-400 transition">
                  <Icon size={21} />
                </div>

                <div className="flex-1">
                  <h3 className="font-medium text-white">
                    {item.titulo}
                  </h3>

                  <p className="text-sm text-slate-400 mt-1">
                    {item.descripcion}
                  </p>
                </div>

                <ArrowUpRight
                  size={18}
                  className="text-slate-600 group-hover:text-white transition"
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Actividad y estado */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-4">

        {/* Actividad reciente */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Clock size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-white">
                Actividad reciente
              </h2>

              <p className="text-xs text-slate-400">
                Últimas acciones del sistema
              </p>
            </div>
          </div>

          <div className="py-8 text-center">
            <Clock
              size={32}
              className="mx-auto text-slate-700 mb-3"
            />

            <p className="text-sm text-slate-400">
              La actividad aparecerá aquí
            </p>

            <p className="text-xs text-slate-500 mt-1">
              Cuando conectemos el registro de actividad.
            </p>
          </div>
        </div>

        {/* Estado */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Globe size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-white">
                Estado del portafolio
              </h2>

              <p className="text-xs text-slate-400">
                Información general
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-slate-800">
              <span className="text-sm text-slate-400">
                Sitio web
              </span>

              <span className="flex items-center gap-2 text-sm text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Activo
              </span>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-slate-800">
              <span className="text-sm text-slate-400">
                Sistema CMS
              </span>

              <span className="flex items-center gap-2 text-sm text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Operativo
              </span>
            </div>

            <div className="flex items-center justify-between py-3">
              <span className="text-sm text-slate-400">
                API Backend
              </span>

              <span className="flex items-center gap-2 text-sm text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Conectada
              </span>
            </div>
          </div>

          <button
            onClick={() => navigate("/admin/configuracion")}
            className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 rounded-lg border border-slate-700 text-sm text-slate-300 hover:bg-slate-800 transition"
          >
            <Plus size={16} />
            Configurar sitio
          </button>
        </div>
      </section>

    </div>
  );
}