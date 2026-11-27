
import { createBrowserRouter } from "react-router-dom";

import { MainLayout } from "./MainLayout";
import { HomePage } from "../modules/home/pages/HomePage";

import { ProtectedRoute } from "../modules/admin/components/ProtectedRoute";
import { AdminLayout } from "../modules/admin/components/AdminLayout";

import { LoginPage } from "../modules/admin/pages/LoginPage";
import { DashboardPage } from "../modules/admin/pages/DashboardPage";
import ExperienciaPage from "../modules/admin/experiencia/pages/ExperienciaPage";
import PerfilPage from "../modules/admin/perfil/pages/PerfilPage";
import ProyectosPage from "../modules/admin/proyectos/pages/ProyectosPage";

export const router = createBrowserRouter(
  [
    // PORTAFOLIO PÚBLICO
    {
      path: "/",
      element: <MainLayout />,
      children: [
        {
          index: true,
          element: <HomePage />,
        },
      ],
    },

    // LOGIN
    {
      path: "/admin/login",
      element: <LoginPage />,
    },

    // CMS PROTEGIDO
    {
      path: "/admin",
      element: <ProtectedRoute />,
      children: [
        {
          element: <AdminLayout />,
          children: [
            {
              index: true,
              element: <DashboardPage />,
            },
            {
              path: "perfil",
              element: <PerfilPage />,
            },
            {
              path: "experiencia",
              element: <ExperienciaPage />,
            },
            {
              path: "proyectos",
              element: <ProyectosPage />,
            },
          ],
        },
      ],
    },
  ],
  {
    basename: "/portafolio",
  }
);
