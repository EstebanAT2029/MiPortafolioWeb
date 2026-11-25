
import { useEffect, useState } from "react";
import { UserRound, AlertCircle, CheckCircle2 } from "lucide-react";

import PerfilForm from "../components/PerfilForm";
import { perfilService } from "../services/perfilService";

import type {
  PerfilFormData,
  Perfil,
} from "../types/perfil.types";

export default function PerfilPage() {
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const cargarPerfil = async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await perfilService.obtener();
      setPerfil(respuesta.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar el perfil."
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    void cargarPerfil();
  }, []);

  const guardarPerfil = async (datos: PerfilFormData) => {
    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      const respuesta = await perfilService.actualizar(datos);

      setMensaje(respuesta.mensaje);
      await cargarPerfil();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el perfil."
      );
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <div className="flex min-h-64 items-center justify-center text-slate-400">
        Cargando información del perfil...
      </div>
    );
  }

  if (!perfil) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-red-300">
        {error || "No se encontró información del perfil."}
      </div>
    );
  }

  const datosFormulario: PerfilFormData = {
    nombre_completo: perfil.nombre_completo ?? "",
    titulo_profesional: perfil.titulo_profesional ?? "",
    especialidad: perfil.especialidad ?? "",
    descripcion_corta: perfil.descripcion_corta ?? "",
    descripcion: perfil.descripcion ?? "",
    correo_contacto: perfil.correo_contacto ?? "",
    telefono: perfil.telefono ?? "",
    ubicacion: perfil.ubicacion ?? "",
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
            <UserRound size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white">
              Perfil profesional
            </h1>

            <p className="text-sm text-slate-400">
              Administra tu información profesional y de contacto.
            </p>
          </div>
        </div>
      </div>

      {mensaje && (
        <div className="flex items-center gap-2 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-green-400">
          <CheckCircle2 size={19} />
          {mensaje}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 md:p-8">
        <div className="mb-7">
          <h2 className="text-lg font-semibold text-white">
            Información general
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Los campos marcados con * son obligatorios.
          </p>
        </div>

        <PerfilForm
          key={perfil.id}
          datosIniciales={datosFormulario}
          guardando={guardando}
          onGuardar={guardarPerfil}
        />
      </div>
    </div>
  );
}
