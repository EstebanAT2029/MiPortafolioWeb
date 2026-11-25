import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { authService } from "../services/authService";
import type { Usuario, LoginData } from "../types/auth.types";

interface AuthContextType {
  usuario: Usuario | null;
  autenticado: boolean;
  cargando: boolean;
  login: (datos: LoginData) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  /**
   * Verificar si existe una sesión PHP activa
   */
  useEffect(() => {
    const verificarSesion = async () => {
      try {
        const respuesta = await authService.obtenerUsuario();

        if (respuesta.success) {
          setUsuario(respuesta.data);
        }
      } catch {
        setUsuario(null);
      } finally {
        setCargando(false);
      }
    };

    verificarSesion();
  }, []);

  /**
   * Iniciar sesión
   */
  const login = async (datos: LoginData): Promise<void> => {
    const respuesta = await authService.login(datos);

    if (respuesta.success) {
      setUsuario(respuesta.data);
    }
  };

  /**
   * Cerrar sesión
   */
  const logout = async (): Promise<void> => {
    try {
      await authService.logout();
    } finally {
      setUsuario(null);
    }
  };

  const autenticado = usuario !== null;

  return (
    <AuthContext.Provider
      value={{
        usuario,
        autenticado,
        cargando,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook para utilizar autenticación en los componentes
 */
export function useAuth(): AuthContextType {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error(
      "useAuth debe utilizarse dentro de un AuthProvider."
    );
  }

  return contexto;
}