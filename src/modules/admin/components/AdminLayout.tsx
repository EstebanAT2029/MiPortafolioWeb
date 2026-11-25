import { Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  BriefcaseBusiness,
  FolderKanban,
  GraduationCap,
  Award,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useState } from "react";

const menuItems = [
  {
    nombre: "Dashboard",
    ruta: "/admin",
    icono: LayoutDashboard,
  },
  {
    nombre: "Perfil profesional",
    ruta: "/admin/perfil",
    icono: UserRound,
  },
  {
    nombre: "Experiencia laboral",
    ruta: "/admin/experiencia",
    icono: BriefcaseBusiness,
  },
  {
    nombre: "Proyectos",
    ruta: "/admin/proyectos",
    icono: FolderKanban,
  },
  {
    nombre: "Educación",
    ruta: "/admin/educacion",
    icono: GraduationCap,
  },
  {
    nombre: "Certificaciones",
    ruta: "/admin/certificaciones",
    icono: Award,
  },
  {
    nombre: "Investigación",
    ruta: "/admin/investigacion",
    icono: FileText,
  },
  {
    nombre: "Configuración",
    ruta: "/admin/configuracion",
    icono: Settings,
  },
];

export function AdminLayout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const [menuAbierto, setMenuAbierto] = useState(false);

  const cerrarSesion = async () => {
    await logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-slate-900 border-r border-slate-800 transform transition-transform duration-300 lg:translate-x-0 lg:static lg:flex lg:flex-col ${
          menuAbierto ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
              <LayoutDashboard size={21} />
            </div>

            <div>
              <h1 className="font-bold text-white">
                Portfolio CMS
              </h1>

              <p className="text-xs text-slate-400">
                Administración
              </p>
            </div>
          </div>

          <button
            onClick={() => setMenuAbierto(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navegación */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <p className="px-3 py-3 text-xs uppercase tracking-wider text-slate-500 font-semibold">
            Menú principal
          </p>

          {menuItems.map((item) => {
            const Icon = item.icono;

            return (
              <button
                key={item.ruta}
                onClick={() => {
                  navigate(item.ruta);
                  setMenuAbierto(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <Icon size={19} />

                <span className="text-sm font-medium">
                  {item.nombre}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Usuario */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-semibold">
              {usuario?.nombre?.charAt(0).toUpperCase() ?? "U"}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {usuario?.nombre}
              </p>

              <p className="text-xs text-slate-500 truncate">
                {usuario?.rol}
              </p>
            </div>
          </div>

          <button
            onClick={cerrarSesion}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
          >
            <LogOut size={18} />

            <span className="text-sm">
              Cerrar sesión
            </span>
          </button>
        </div>
      </aside>

      {/* Overlay móvil */}
      {menuAbierto && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMenuAbierto(false)}
        />
      )}

      {/* Contenido principal */}
      <div className="flex-1 min-w-0">

        {/* Header */}
        <header className="h-20 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMenuAbierto(true)}
              className="lg:hidden text-slate-400 hover:text-white"
            >
              <Menu size={23} />
            </button>

            <div>
              <p className="text-sm text-slate-400">
                Panel de administración
              </p>

              <h2 className="font-semibold text-white">
                Mi Portafolio Web
              </h2>
            </div>
          </div>

          <div className="text-sm text-slate-400 hidden sm:block">
            Bienvenido, {usuario?.nombre}
          </div>
        </header>

        {/* Página */}
        <main className="p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}