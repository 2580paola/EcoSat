import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Home, Satellite, ShieldCheck, Sprout } from "lucide-react";
import { supabase } from "../lib/supabase";

export interface EcoSatSessionUser {
  id?: string;
  email: string;
  nombre: string;
  rol: string;
}

export interface LoginViewProps {
  onLoginSuccess: (user: EcoSatSessionUser) => void;
  onBackToWelcome?: () => void;
}

const ADMIN_EMAIL = "anaperdomoavila19@gmail.com";

export function LoginView({ onLoginSuccess, onBackToWelcome }: LoginViewProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [errorLocal, setErrorLocal] = useState("");

  const handleGoWelcome = () => {
    localStorage.removeItem("ecosat_welcome_seen");
    if (onBackToWelcome) {
      onBackToWelcome();
    } else {
      window.location.reload();
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorLocal("");

    const correoLimpio = email.trim().toLowerCase();
    if (!correoLimpio || !password.trim()) {
      setErrorLocal("Ingresa tu correo electrónico y contraseña para continuar.");
      return;
    }

    setCargando(true);

    // 1. Validación real con Supabase Auth (verifica correo + contraseña cifrada)
    const { data, error } = await supabase.auth.signInWithPassword({
      email: correoLimpio,
      password,
    });

    if (error || !data.user) {
      setCargando(false);
      setErrorLocal("Correo o contraseña incorrectos, o cuenta no autorizada.");
      return;
    }

    // 2. Registro de auditoría de acceso en Supabase
    try {
      await supabase.from("accesos_ecosat").insert([
        {
          correo: data.user.email ?? correoLimpio,
          ip_acceso: "web-client",
          sistema_operativo: navigator.userAgent.includes("Windows")
            ? "Windows PC"
            : "Navegador Web",
        },
      ]);
    } catch {
      // Si falla la métrica de acceso, no bloquea la sesión autenticada
    }

    const correoAutenticado = (data.user.email ?? correoLimpio).toLowerCase();
    const parteUsuario = correoAutenticado.split("@")[0];
    const nombreGenerado = parteUsuario
      .replace(/[._-]/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());

    const esPrincipal = correoAutenticado === ADMIN_EMAIL;

    const usuarioSesion: EcoSatSessionUser = {
      id: data.user.id,
      email: correoAutenticado,
      nombre: esPrincipal
        ? "Ana Perdomo Avila"
        : (data.user.user_metadata?.nombre as string) || nombreGenerado,
      rol: esPrincipal ? "Administradora" : "Técnico / Evaluador",
    };

    localStorage.setItem("ecosat_session_user", JSON.stringify(usuarioSesion));
    setPassword("");
    setCargando(false);
    onLoginSuccess(usuarioSesion);
  };

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden bg-[#050c09] text-white flex items-center justify-center p-3 sm:p-6">
      {/* 1. Fondo dividido: Cultivos de Fresa y Aguacate */}
      <div className="absolute inset-0 z-0 overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <div className="relative w-full h-full overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1591271300850-22d6784e0a7f?auto=format&fit=crop&w=1600&q=80"
            alt="Cultivo de fresa en surcos"
            className="w-full h-full object-cover object-center scale-105 opacity-50 filter brightness-[0.72] contrast-[1.08]"
          />
          <div className="absolute bottom-4 left-5 hidden sm:flex items-center gap-2 rounded-full bg-black/50 backdrop-blur-md border border-emerald-400/25 px-3 py-1 text-[11px] font-medium text-emerald-100/85">
            <span className="h-2 w-2 rounded-full bg-rose-400 animate-pulse" />
            Parcelas de Fresa · Zamora / Jacona
          </div>
        </div>

        <div className="relative w-full h-full overflow-hidden border-t md:border-t-0 md:border-l border-emerald-500/20">
          <img
            src="https://images.unsplash.com/photo-1601039641847-7857b994d704?auto=format&fit=crop&w=1600&q=80"
            alt="Huerta y cultivo de aguacate"
            className="w-full h-full object-cover object-center scale-105 opacity-50 filter brightness-[0.72] contrast-[1.08]"
          />
          <div className="absolute bottom-4 right-5 hidden sm:flex items-center gap-2 rounded-full bg-black/50 backdrop-blur-md border border-emerald-400/25 px-3 py-1 text-[11px] font-medium text-emerald-100/85">
            <span className="h-2 w-2 rounded-full bg-[#78d64b] animate-pulse" />
            Huertas de Aguacate · Uruapan / Tancítaro
          </div>
        </div>

        <div className="absolute inset-0 bg-gradient-to-b from-[#050c09]/80 via-[#06140e]/60 to-[#050c09]/85 pointer-events-none" />
      </div>

      {/* 2. Resplandores ambientales verdes tenues */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-24 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-[#5cb838]/15 blur-3xl z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-24 h-72 w-72 sm:h-[28rem] sm:w-[28rem] rounded-full bg-emerald-500/10 blur-3xl z-0"
      />

      {/* 3. Cuadrícula satelital estilo mapa */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] z-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, #9be17d 1px, transparent 1px), linear-gradient(to bottom, #9be17d 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />

      {/* 4. Tarjeta principal con efecto glassmorphism */}
      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl sm:rounded-3xl overflow-hidden border border-emerald-500/30 bg-[#0a1711]/90 backdrop-blur-xl shadow-[0_25px_80px_rgba(0,0,0,0.85)] max-h-[92dvh] sm:max-h-none overflow-y-auto">
        {/* Columna izquierda: Identidad EcoSat */}
        <div className="lg:col-span-6 p-5 sm:p-8 lg:p-10 flex flex-col justify-between bg-gradient-to-br from-[#0e221a]/90 via-[#0a1812]/85 to-[#06110d]/90 border-b lg:border-b-0 lg:border-r border-emerald-500/20">
          <div className="space-y-4 sm:space-y-6">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="inline-flex items-center gap-2.5 sm:gap-3 rounded-2xl bg-[#5cb838]/15 border border-[#5cb838]/40 px-3 sm:px-3.5 py-1.5 sm:py-2 shadow-sm w-max">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#5cb838]/20 border border-[#5cb838]/40 flex items-center justify-center shrink-0">
                  <svg
                    viewBox="0 0 36 36"
                    className="w-5 h-5 sm:w-6 sm:h-6"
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
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-extrabold tracking-tight text-white leading-tight">
                    Eco Sat
                  </p>
                  <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-[#9be17d] truncate">
                    Michoacán · Auditoría Ambiental
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoWelcome}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#5cb838]/20 hover:bg-[#5cb838]/30 border border-[#5cb838]/50 px-3.5 py-2 text-xs font-extrabold text-[#9be17d] hover:text-white transition cursor-pointer shrink-0 shadow-sm"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Inicio Principal</span>
              </button>
            </div>

            <div className="space-y-2 sm:space-y-3">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-snug sm:leading-tight text-white">
                Vigila el campo y el suelo con{" "}
                <span className="text-[#78d64b]">precisión satelital</span>.
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
                Monitoreo de parcelas de aguacate y fresa, alertas tempranas de cambio de cobertura
                (NDVI &lt; 0.25) y control de riesgos hídricos en tiempo real.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-6 sm:pt-8">
            <div className="rounded-xl sm:rounded-2xl bg-white/[0.04] border border-emerald-400/20 p-2.5 sm:p-3 backdrop-blur-xs min-w-0">
              <Satellite className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#78d64b] mb-1 shrink-0" />
              <p className="text-[11px] sm:text-xs font-bold text-white truncate">Índices NDVI</p>
              <p className="text-[9px] sm:text-[11px] text-emerald-100/65 mt-0.5 truncate">Capas y polígonos</p>
            </div>
            <div className="rounded-xl sm:rounded-2xl bg-white/[0.04] border border-emerald-400/20 p-2.5 sm:p-3 backdrop-blur-xs min-w-0">
              <Sprout className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#78d64b] mb-1 shrink-0" />
              <p className="text-[11px] sm:text-xs font-bold text-white truncate">Cultivos Clave</p>
              <p className="text-[9px] sm:text-[11px] text-emerald-100/65 mt-0.5 truncate">Aguacate y fresa</p>
            </div>
            <div className="rounded-xl sm:rounded-2xl bg-white/[0.04] border border-emerald-400/20 p-2.5 sm:p-3 backdrop-blur-xs min-w-0">
              <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#78d64b] mb-1 shrink-0" />
              <p className="text-[11px] sm:text-xs font-bold text-white truncate">Acceso Seguro</p>
              <p className="text-[9px] sm:text-[11px] text-emerald-100/65 mt-0.5 truncate">Roles y auditoría</p>
            </div>
          </div>
        </div>

        {/* Columna derecha: Formulario */}
        <div className="lg:col-span-6 p-5 sm:p-8 lg:p-10 flex flex-col justify-center bg-[#07130e]/95 backdrop-blur-md">
          <div className="max-w-md w-full mx-auto space-y-4 sm:space-y-5">
            <div className="space-y-1">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#78d64b] block">
                Bienvenido de nuevo
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">Iniciar sesión</h2>
              <p className="text-xs text-emerald-100/70">
                Accede a tu panel de monitoreo ambiental y gestión de parcelas.
              </p>
            </div>

            {errorLocal && (
              <div
                role="alert"
                className="rounded-xl bg-rose-950/80 border border-rose-500/40 px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs font-medium text-rose-200"
              >
                {errorLocal}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="login-email"
                  className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-100/80"
                >
                  Correo electrónico
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="anaperdomoavila19@gmail.com"
                  className="w-full rounded-xl bg-[#091711] border border-emerald-500/30 px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-[#5cb838] focus:ring-2 focus:ring-[#5cb838]/25 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-100/80"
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
                    className="w-full rounded-xl bg-[#091711] border border-emerald-500/30 pl-3.5 pr-10 sm:pl-4 sm:pr-11 py-2.5 sm:py-3 text-xs sm:text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-[#5cb838] focus:ring-2 focus:ring-[#5cb838]/25 transition [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarPassword((prev) => !prev)}
                    aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 text-emerald-200/60 hover:text-white p-1 rounded-lg transition cursor-pointer"
                  >
                    {mostrarPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={cargando}
                className="w-full mt-2 rounded-xl bg-[#5cb838] hover:bg-[#68c942] active:scale-[0.99] disabled:opacity-60 text-[#09140c] font-extrabold text-xs sm:text-sm py-3 sm:py-3.5 px-4 sm:px-5 flex items-center justify-center gap-2 shadow-[0_10px_25px_rgba(92,184,56,0.3)] transition-all cursor-pointer"
              >
                <span>{cargando ? "Verificando acceso..." : "Iniciar sesión"}</span>
                {!cargando && <ArrowRight className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={handleGoWelcome}
                className="w-full rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-emerald-500/35 text-[#9be17d] hover:text-white font-bold text-xs sm:text-sm py-2.5 px-4 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Ir al inicio Principal</span>
              </button>
            </form>

            <p className="text-[10px] sm:text-[11px] text-emerald-100/50 text-center">
              EcoSat · Plataforma de auditoría y monitoreo agrícola
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginView;