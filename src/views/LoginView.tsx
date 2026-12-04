import React, { useState } from "react";
import { supabase } from "../lib/supabase";

export interface EcoSatSessionUser {
  email: string;
  nombre: string;
  rol: string;
}

interface LoginViewProps {
  onLoginSuccess: (user: EcoSatSessionUser) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const correoLimpio = email.trim();
    if (!correoLimpio || !password) {
      setErrorMsg("Por favor, ingresa un correo y una contraseña.");
      return;
    }

    setLoading(true);

    try {
      // 1. Intentar registrar el inicio de sesión en Supabase (si existe la tabla accesos_ecosat)
      await supabase.from("accesos_ecosat").insert([
        {
          correo: correoLimpio,
          ip_acceso: "127.0.0.1",
          sistema_operativo: navigator.userAgent.includes("Windows")
            ? "Windows PC"
            : "Navegador Web",
        },
      ]);
    } catch {
      // Si la tabla no existe o falla la inserción de métricas, permite el acceso de todos modos
    }

    // 2. Extraer un nombre visible dinámico basado en el correo ingresado
    const parteUsuario = correoLimpio.split("@")[0];
    const nombreGenerado = parteUsuario
      .replace(/[._-]/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());

    // Asignar rol de Administradora si es tu cuenta principal, o Técnico para accesos libres
    const esPrincipal =
      correoLimpio.toLowerCase() === "anaperdomoavila19@gmail.com";
    const rolAsignado = esPrincipal ? "Administradora" : "Técnico / Evaluador";

    const usuarioSesion: EcoSatSessionUser = {
      email: correoLimpio,
      nombre: esPrincipal ? "Ana Perdomo Avila" : nombreGenerado,
      rol: rolAsignado,
    };

    // 3. Guardar la sesión localmente e ingresar inmediatamente a la plataforma
    localStorage.setItem("ecosat_session_user", JSON.stringify(usuarioSesion));
    setLoading(false);
    onLoginSuccess(usuarioSesion);
  };

  return (
    <div className="min-h-screen bg-[#070e0b] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#0d1a15] border border-[#1a3329] rounded-3xl p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#5cb838]/20 border border-[#5cb838]/40 flex items-center justify-center mx-auto text-[#5cb838] text-2xl font-bold">
            🌱
          </div>
          <h1 className="text-2xl font-bold text-white tracking-wide">Eco Sat</h1>
          <p className="text-xs text-emerald-300/70">
            Sistema de Monitoreo y Auditoría Ambiental
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
            <span>⚠️</span>
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-emerald-100/80 uppercase tracking-wider mb-2">
              Correo Electrónico
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ejemplo@ecosat.mx"
              className="w-full bg-[#14261f] border border-[#234233] focus:border-[#5cb838] rounded-xl px-4 py-3 text-sm text-white placeholder-emerald-100/30 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-emerald-100/80 uppercase tracking-wider mb-2">
              Contraseña
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#14261f] border border-[#234233] focus:border-[#5cb838] rounded-xl px-4 py-3 text-sm text-white placeholder-emerald-100/30 focus:outline-none transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#5cb838] hover:bg-[#4ea22e] disabled:opacity-60 text-[#0d180b] font-bold py-3 rounded-xl transition-all cursor-pointer text-sm shadow-md mt-2 flex items-center justify-center gap-2"
          >
            {loading ? "Ingresando..." : "➔ Iniciar Sesión"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginView;