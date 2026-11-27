import { useEffect, useState } from "react";
import {
  UserRound,
  AlertCircle,
  CheckCircle2,
  Camera,
  Upload,
  Image as ImageIcon,
  ImagePlus,
} from "lucide-react";

import PerfilForm from "../components/PerfilForm";
import { perfilService } from "../services/perfilService";
import { multimediaService } from "../services/multimediaService";

import type {
  PerfilFormData,
  Perfil,
} from "../types/perfil.types";

export default function PerfilPage() {
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [subiendoPortada, setSubiendoPortada] = useState(false);

  const [fotografiaSeleccionada, setFotografiaSeleccionada] =
    useState<File | null>(null);

  const [portadaSeleccionada, setPortadaSeleccionada] =
    useState<File | null>(null);

  const [vistaPrevia, setVistaPrevia] = useState("");
  const [vistaPreviaPortada, setVistaPreviaPortada] = useState("");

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
        err instanceof Error ? err.message : "No se pudo cargar el perfil."
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    void cargarPerfil();
  }, []);

  useEffect(() => {
    if (!fotografiaSeleccionada) {
      setVistaPrevia("");
      return;
    }

    const url = URL.createObjectURL(fotografiaSeleccionada);
    setVistaPrevia(url);

    return () => URL.revokeObjectURL(url);
  }, [fotografiaSeleccionada]);

  useEffect(() => {
    if (!portadaSeleccionada) {
      setVistaPreviaPortada("");
      return;
    }

    const url = URL.createObjectURL(portadaSeleccionada);
    setVistaPreviaPortada(url);

    return () => URL.revokeObjectURL(url);
  }, [portadaSeleccionada]);

  const validarImagen = (archivo: File): string | null => {
    const formatos = ["image/jpeg", "image/png", "image/webp"];

    if (!formatos.includes(archivo.type)) {
      return "Selecciona una imagen JPG, PNG o WebP.";
    }

    if (archivo.size > 5 * 1024 * 1024) {
      return "La imagen no debe superar los 5 MB.";
    }

    return null;
  };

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
        err instanceof Error ? err.message : "No se pudo actualizar el perfil."
      );
    } finally {
      setGuardando(false);
    }
  };

  const seleccionarFotografia = (
    evento: React.ChangeEvent<HTMLInputElement>
  ) => {
    const archivo = evento.target.files?.[0];
    evento.target.value = "";

    if (!archivo) return;

    const errorValidacion = validarImagen(archivo);

    if (errorValidacion) {
      setError(errorValidacion);
      return;
    }

    setError("");
    setMensaje("");
    setFotografiaSeleccionada(archivo);
  };

  const seleccionarPortada = (
    evento: React.ChangeEvent<HTMLInputElement>
  ) => {
    const archivo = evento.target.files?.[0];
    evento.target.value = "";

    if (!archivo) return;

    const errorValidacion = validarImagen(archivo);

    if (errorValidacion) {
      setError(errorValidacion);
      return;
    }

    setError("");
    setMensaje("");
    setPortadaSeleccionada(archivo);
  };

  const subirFotografia = async () => {
    if (!fotografiaSeleccionada) return;

    try {
      setSubiendoFoto(true);
      setError("");
      setMensaje("");

      const respuesta = await multimediaService.subirFotografia(
        fotografiaSeleccionada
      );

      setFotografiaSeleccionada(null);
      await cargarPerfil();
      setMensaje(respuesta.mensaje);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo cargar la fotografía."
      );
    } finally {
      setSubiendoFoto(false);
    }
  };

  const subirPortada = async () => {
    if (!portadaSeleccionada) return;

    try {
      setSubiendoPortada(true);
      setError("");
      setMensaje("");

      const respuesta = await multimediaService.subirPortada(
        portadaSeleccionada
      );

      setPortadaSeleccionada(null);
      await cargarPerfil();
      setMensaje(respuesta.mensaje);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo cargar la portada."
      );
    } finally {
      setSubiendoPortada(false);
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

  const urlFotografia = perfil.fotografia
    ? multimediaService.obtenerUrlFotografia(perfil.fotografia)
    : "";

  const urlPortada = perfil.fotografia_portada
    ? multimediaService.obtenerUrlFotografia(perfil.fotografia_portada)
    : "";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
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

      {/* FOTOGRAFÍA PROFESIONAL */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 md:p-8">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-white">
            Fotografía profesional
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Fotografía principal de tu perfil.
          </p>
        </div>

        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <div className="flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-slate-700 bg-slate-800">
            {vistaPrevia || urlFotografia ? (
              <img
                src={vistaPrevia || urlFotografia}
                alt="Fotografía profesional"
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageIcon size={45} className="text-slate-500" />
            )}
          </div>

          <div className="flex-1 space-y-4 text-center sm:text-left">
            <div>
              <p className="font-medium text-white">
                {fotografiaSeleccionada?.name ||
                  (perfil.fotografia ? "Fotografía actual" : "Sin fotografía")}
              </p>
              <p className="mt-1 text-sm text-slate-400">
                JPG, PNG o WebP. Máximo 5 MB.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-3 sm:justify-start">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800">
                <Camera size={18} />
                Seleccionar fotografía
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={seleccionarFotografia}
                  disabled={subiendoFoto}
                />
              </label>

              <button
                type="button"
                onClick={subirFotografia}
                disabled={!fotografiaSeleccionada || subiendoFoto}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
              >
                <Upload size={18} />
                {subiendoFoto ? "Subiendo..." : "Guardar fotografía"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* IMAGEN DE PORTADA */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 md:p-8">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-white">
            Imagen de portada
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Imagen horizontal para la presentación principal de tu portafolio.
          </p>
        </div>

        <div className="space-y-5">
          <div className="aspect-[16/6] w-full overflow-hidden rounded-xl border border-slate-700 bg-slate-800">
            {vistaPreviaPortada || urlPortada ? (
              <img
                src={vistaPreviaPortada || urlPortada}
                alt="Portada del portafolio"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-500">
                <ImagePlus size={38} />
                <span className="text-sm">Sin imagen de portada</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800">
              <Camera size={18} />
              Seleccionar portada
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={seleccionarPortada}
                disabled={subiendoPortada}
              />
            </label>

            <button
              type="button"
              onClick={subirPortada}
              disabled={!portadaSeleccionada || subiendoPortada}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Upload size={18} />
              {subiendoPortada ? "Subiendo..." : "Guardar portada"}
            </button>

            <span className="text-xs text-slate-500">
              {portadaSeleccionada?.name ||
                (perfil.fotografia_portada ? "Portada actual" : "JPG, PNG o WebP · Máximo 5 MB")}
            </span>
          </div>
        </div>
      </section>

      {/* INFORMACIÓN PROFESIONAL */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 md:p-8">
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
      </section>
    </div>
  );
}