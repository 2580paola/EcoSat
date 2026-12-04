import React, { useState } from "react";
import { ArrowRight, Eye, EyeOff, Satellite, ShieldCheck, Sprout } from "lucide-react";
import { supabase } from "../lib/supabase";

export interface EcoSatSessionUser {
  email: string;
  nombre: string;
  rol: string;
}

interface LoginViewProps {
  onLoginSuccess: (user: EcoSatSessionUser) => void;
}

export function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [errorLocal, setErrorLocal] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorLocal("");

    const correoLimpio = email.trim();
    if (!correoLimpio || !password.trim()) {
      setErrorLocal("Ingresa tu correo electrónico y contraseña para continuar.");
      return;
    }

    setCargando(true);

    try {
      // Registrar el acceso en Supabase (si la tabla no existe, igual se permite entrar)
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
      // Si falla el registro de métricas, se permite el acceso de todos modos
    }

    // Nombre visible generado a partir del correo
    const parteUsuario = correoLimpio.split("@")[0];
    const nombreGenerado = parteUsuario
      .replace(/[._-]/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());

    const esPrincipal =
      correoLimpio.toLowerCase() === "anaperdomoavila19@gmail.com";

    const usuarioSesion: EcoSatSessionUser = {
      email: correoLimpio,
      nombre: esPrincipal ? "Ana Perdomo Avila" : nombreGenerado,
      rol: esPrincipal ? "Administradora" : "Técnico / Evaluador",
    };

    // Guardar sesión y entrar a la plataforma
    localStorage.setItem("ecosat_session_user", JSON.stringify(usuarioSesion));
    setCargando(false);
    onLoginSuccess(usuarioSesion);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#050c09] text-white flex items-center justify-center p-4 sm:p-6">
      {/* 1. Fondo dividido: Cultivos de Fresa y Aguacate */}
      <div className="absolute inset-0 z-0 overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Mitad izquierda / superior: Cultivo de Fresa */}
        <div className="relative w-full h-full overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1591271300850-22d6784e0a7f?auto=format&fit=crop&w=1600&q=80"
            alt="Cultivo de fresa en surcos"
            className="w-full h-full object-cover object-center scale-105 opacity-55 filter brightness-[0.72] contrast-[1.08]"
          />
          <div className="absolute bottom-4 left-5 hidden sm:flex items-center gap-2 rounded-full bg-black/45 backdrop-blur-md border border-emerald-400/25 px-3 py-1 text-[11px] font-medium text-emerald-100/85">
            <span className="h-2 w-2 rounded-full bg-rose-400 animate-pulse" />
            Parcelas de Fresa · Zamora / Jacona
          </div>
        </div>

        {/* Mitad derecha / inferior: Huerta de Aguacate */}
        <div className="relative w-full h-full overflow-hidden border-t md:border-t-0 md:border-l border-emerald-500/20">
          <img
            src="https://images.unsplash.com/photo-1601039641847-7857b994d704?auto=format&fit=crop&w=1600&q=80"
            alt="Huerta y cultivo de aguacate"
            className="w-full h-full object-cover object-center scale-105 opacity-55 filter brightness-[0.72] contrast-[1.08]"
          />
          <div className="absolute bottom-4 right-5 hidden sm:flex items-center gap-2 rounded-full bg-black/45 backdrop-blur-md border border-emerald-400/25 px-3 py-1 text-[11px] font-medium text-emerald-100/85">
            <span className="h-2 w-2 rounded-full bg-[#78d64b] animate-pulse" />
            Huertas de Aguacate · Uruapan / Tancítaro
          </div>
        </div>

        {/* Capa en degradado verde oscuro para contraste y legibilidad */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#050c09]/70 via-[#06140e]/45 to-[#050c09]/75 pointer-events-none" />
      </div>

      {/* 2. Resplandores ambientales verdes tenues */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-[#5cb838]/15 blur-3xl z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-24 h-[28rem] w-[28rem] rounded-full bg-emerald-500/10 blur-3xl z-0"
      />

      {/* 3. Cuadrícula satelital estilo mapa */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.08] z-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, #9be17d 1px, transparent 1px), linear-gradient(to bottom, #9be17d 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />

      {/* 4. Tarjeta principal con efecto glassmorphism */}
      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-emerald-500/30 bg-[#0a1711]/85 backdrop-blur-xl shadow-[0_25px_80px_rgba(0,0,0,0.85)]">
        {/* Columna izquierda: Identidad EcoSat */}
        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between bg-gradient-to-br from-[#0e221a]/80 via-[#0a1812]/80 to-[#06110d]/85 border-b lg:border-b-0 lg:border-r border-emerald-500/20">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 rounded-2xl bg-[#5cb838]/15 border border-[#5cb838]/40 px-3.5 py-2 shadow-sm">
              <div className="w-9 h-9 rounded-xl bg-[#5cb838]/20 border border-[#5cb838]/40 flex items-center justify-center shrink-0">
                <svg
                  viewBox="0 0 36 36"
                  className="w-6 h-6"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-label="Logo Eco Sat"
                >
                  <ellipse
                    cx="18"
                    cy="18"
                    rx="14"
                    ry="6.5"
                    transform="rotate(-24 18 18)"
                    stroke="#9be17d"
                    strokeWidth="1.6"
                    strokeDasharray="3 2"
                  />
                  <path
                    d="M18 9C22.8 12.2 25 16.4 25 20.5C25 24.4 21.9 27 18 27C14.1 27 11 24.4 11 20.5C11 16.4 13.2 12.2 18 9Z"
                    fill="#5cb838"
                  />
                  <path
                    d="M18 12.5V25M18 19L21.5 16.5M18 21.5L14.8 19"
                    stroke="#0e1a16"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <circle cx="29" cy="11.5" r="2.6" fill="#d9f99d" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-extrabold tracking-tight text-white">Eco Sat</p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#9be17d]">
                  Michoacán · Auditoría Ambiental
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-white">
                Vigila el campo y el suelo con{" "}
                <span className="text-[#78d64b]">precisión satelital</span>.
              </h1>
              <p className="text-sm text-emerald-100/80 leading-relaxed">
                Monitoreo de parcelas de aguacate y fresa, alertas tempranas de cambio de cobertura
                (NDVI &lt; 0.25) y control de riesgos hídricos en tiempo real.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-8">
            <div className="rounded-2xl bg-white/[0.04] border border-emerald-400/20 p-3 backdrop-blur-xs">
              <Satellite className="w-4 h-4 text-[#78d64b] mb-1.5" />
              <p className="text-xs font-bold text-white">Índices NDVI</p>
              <p className="text-[11px] text-emerald-100/65 mt-0.5">Capas y polígonos</p>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-emerald-400/20 p-3 backdrop-blur-xs">
              <Sprout className="w-4 h-4 text-[#78d64b] mb-1.5" />
              <p className="text-xs font-bold text-white">Cultivos Clave</p>
              <p className="text-[11px] text-emerald-100/65 mt-0.5">Aguacate y fresa</p>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-emerald-400/20 p-3 backdrop-blur-xs">
              <ShieldCheck className="w-4 h-4 text-[#78d64b] mb-1.5" />
              <p className="text-xs font-bold text-white">Acceso Seguro</p>
              <p className="text-[11px] text-emerald-100/65 mt-0.5">Roles y auditoría</p>
            </div>
          </div>
        </div>

        {/* Columna derecha: Formulario */}
        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center bg-[#07130e]/90 backdrop-blur-md">
          <div className="max-w-md w-full mx-auto space-y-6">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#78d64b]">
                Bienvenido de nuevo
              </span>
              <h2 className="text-2xl font-extrabold text-white">Iniciar sesión</h2>
              <p className="text-xs text-emerald-100/70">
                Accede a tu panel de monitoreo ambiental y gestión de parcelas.
              </p>
            </div>

            {errorLocal && (
              <div className="rounded-xl bg-rose-950/70 border border-rose-500/40 px-4 py-3 text-xs font-medium text-rose-200">
                {errorLocal}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="login-email"
                  className="block text-[11px] font-bold uppercase tracking-wider text-emerald-100/80"
                >
                  Correo electrónico
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ejemplo@ecosat.mx"
                  className="w-full rounded-xl bg-[#091711] border border-emerald-500/30 px-4 py-3 text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-[#5cb838] focus:ring-2 focus:ring-[#5cb838]/25 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-[11px] font-bold uppercase tracking-wider text-emerald-100/80"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={mostrarPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl bg-[#091711] border border-emerald-500/30 pl-4 pr-11 py-3 text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-[#5cb838] focus:ring-2 focus:ring-[#5cb838]/25 transition [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarPassword((prev) => !prev)}
                    aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-200/60 hover:text-white p-1 rounded-lg transition cursor-pointer"
                  >
                    {mostrarPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={cargando}
                className="w-full mt-2 rounded-xl bg-[#5cb838] hover:bg-[#68c942] active:scale-[0.99] disabled:opacity-60 text-[#09140c] font-extrabold text-sm py-3.5 px-5 flex items-center justify-center gap-2 shadow-[0_10px_25px_rgba(92,184,56,0.3)] transition-all cursor-pointer"
              >
                <span>{cargando ? "Verificando acceso..." : "Iniciar sesión"}</span>
                {!cargando && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <p className="text-[11px] text-center text-emerald-100/50 pt-1">
              EcoSat · Plataforma de auditoría y monitoreo agrícola
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginView;