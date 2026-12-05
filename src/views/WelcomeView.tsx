import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  ShieldCheck,
  Activity,
  Layers,
  ChevronRight,
  Sparkles,
  MapPin,
  Radar,
} from "lucide-react";

interface WelcomeViewProps {
  onContinueToLogin: () => void;
}

const PERFILES_DEMO = {
  aguacate: {
    etiqueta: "Aguacate Hass",
    parcela: "PARCELA URUAPAN-014",
    municipio: "Uruapan · Tancítaro",
    ndvi: "0.78 (Óptimo)",
    hidrico: "94.2%",
    alerta: "Sin cambio de uso de suelo",
    imagen:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80",
  },
  fresa: {
    etiqueta: "Fresa / Berries",
    parcela: "PARCELA ZAMORA-009",
    municipio: "Zamora · Jacona",
    ndvi: "0.72 (Vigoroso)",
    hidrico: "89.6%",
    alerta: "Humedad radicular estable",
    imagen:
      "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1400&q=80",
  },
} as const;

export function WelcomeView({ onContinueToLogin }: WelcomeViewProps) {
  const [cultivoActivo, setCultivoActivo] = useState<"aguacate" | "fresa">("aguacate");
  const [escaneando, setEscaneando] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const perfil = PERFILES_DEMO[cultivoActivo];

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleSimularEscaneo = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    setEscaneando(true);
    timeoutRef.current = window.setTimeout(() => {
      setEscaneando(false);
      timeoutRef.current = null;
    }, 650);
  };

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#040907] text-[#e2ece7] font-sans flex flex-col justify-between selection:bg-[#5cb838] selection:text-[#040907]">
      <style>{`
        @keyframes ecosatSlowFloat {
          0%, 100% { transform: scale(1.04) translate3d(0, 0, 0); }
          50% { transform: scale(1.11) translate3d(-1.5%, -1%, 0); }
        }
        .ecosat-img-animate {
          animation: ecosatSlowFloat 12s ease-in-out infinite;
        }
      `}</style>

      {/* Fondo satelital y malla */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[40vw] left-1/2 -translate-x-1/2 w-[140vw] h-[65vw] rounded-[100%] bg-gradient-to-b from-sky-400/10 via-emerald-500/10 to-transparent blur-3xl opacity-60" />
        <div className="absolute top-1/3 left-1/4 w-[28rem] sm:w-[45rem] h-[28rem] sm:h-[45rem] rounded-full bg-[#5cb838]/15 blur-[120px]" />
        <div className="absolute bottom-10 right-10 w-[22rem] sm:w-[35rem] h-[22rem] sm:h-[35rem] rounded-full bg-emerald-600/10 blur-[100px]" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `
              linear-gradient(to right, #9be17d 1px, transparent 1px),
              linear-gradient(to bottom, #9be17d 1px, transparent 1px)
            `,
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      {/* Barra superior */}
      <header className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#5cb838] to-[#3b8720] text-[#040907] font-black text-sm flex items-center justify-center shadow-lg shadow-[#5cb838]/20 shrink-0 border border-emerald-300/40">
            ES
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-base sm:text-lg font-black tracking-tight text-white leading-none truncate">
              ECO SAT
            </span>
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#9be17d] mt-0.5 truncate">
              Michoacán · Auditoría Ambiental
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onContinueToLogin}
            className="text-xs font-bold text-emerald-100 hover:text-white px-3 py-2 transition cursor-pointer"
          >
            Acceso Portal
          </button>
          <button
            type="button"
            onClick={onContinueToLogin}
            className="rounded-xl bg-gradient-to-r from-[#d97706] via-[#b45309] to-[#92400e] hover:brightness-110 active:scale-[0.99] text-white font-extrabold text-xs px-4 py-2.5 shadow-lg shadow-amber-900/40 transition-all cursor-pointer border border-amber-400/30 shrink-0 flex items-center gap-1.5"
          >
            <span>Acceder auditoría</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Hero principal */}
      <main className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12 my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-6 space-y-5 sm:space-y-6 min-w-0 text-left">
          <div className="inline-flex items-center gap-2.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 px-3.5 py-1.5 backdrop-blur-md shadow-sm max-w-full">
            <span className="h-2 w-2 rounded-full bg-[#5cb838] animate-pulse shrink-0" />
            <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-widest text-[#9be17d] truncate">
              Monitoreo Multispectral Orbital Activo
            </span>
          </div>

          <div className="space-y-2.5">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-white">
              EcoSAT
            </h1>
            <p className="text-base sm:text-xl font-bold text-emerald-200/90 leading-snug">
              Auditoría ambiental y salud foliar de tu suelo en tiempo real.
            </p>
          </div>

          <p className="text-xs sm:text-sm text-emerald-100/75 leading-relaxed max-w-xl">
            Explora índices NDVI, humedad de suelo y cobertura forestal en huertas de aguacate y
            berries de Michoacán, y entra directo a tu panel de auditoría.
          </p>

          {/* Selector interactivo de cultivo */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setCultivoActivo("aguacate");
                handleSimularEscaneo();
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                cultivoActivo === "aguacate"
                  ? "bg-[#5cb838]/20 border-[#5cb838] text-[#9be17d]"
                  : "bg-white/[0.03] border-emerald-500/20 text-emerald-100/70 hover:text-white"
              }`}
            >
              Vista Aguacate Hass
            </button>
            <button
              type="button"
              onClick={() => {
                setCultivoActivo("fresa");
                handleSimularEscaneo();
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                cultivoActivo === "fresa"
                  ? "bg-[#5cb838]/20 border-[#5cb838] text-[#9be17d]"
                  : "bg-white/[0.03] border-emerald-500/20 text-emerald-100/70 hover:text-white"
              }`}
            >
              Vista Fresa / Berries
            </button>
            <button
              type="button"
              onClick={handleSimularEscaneo}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-950/70 hover:bg-emerald-900/70 border border-emerald-500/30 text-emerald-200 transition cursor-pointer inline-flex items-center gap-1.5"
            >
              <Radar className={`w-3.5 h-3.5 text-[#78d64b] ${escaneando ? "animate-spin" : ""}`} />
              <span>{escaneando ? "Escaneando..." : "Pulsar barrido"}</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
            <button
              type="button"
              onClick={onContinueToLogin}
              className="rounded-2xl bg-[#d97706] hover:bg-[#b45309] active:scale-[0.99] text-white font-extrabold text-xs sm:text-sm px-6 py-3.5 flex items-center justify-center gap-2 shadow-xl shadow-amber-900/30 transition-all cursor-pointer border border-amber-400/40"
            >
              <span>Acceder auditoría</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onContinueToLogin}
              className="rounded-2xl bg-white/5 hover:bg-white/10 border border-emerald-500/30 backdrop-blur-md text-emerald-100 font-bold text-xs sm:text-sm px-6 py-3.5 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>Iniciar sesión en EcoSat</span>
              <ChevronRight className="w-4 h-4 text-[#5cb838]" />
            </button>
          </div>

          <div className="pt-1 flex items-center gap-2 text-[11px] text-emerald-300/70 flex-wrap">
            <MapPin className="w-3.5 h-3.5 text-[#5cb838] shrink-0" />
            <span>Uruapan · Zamora · Los Reyes · Morelia · Maravatío</span>
          </div>
        </div>

        {/* Tarjeta flotante con imagen animada y responsiva */}
        <div className="lg:col-span-6 relative min-w-0">
          <div className="relative rounded-3xl border border-emerald-500/30 bg-[#07130e]/90 backdrop-blur-xl p-3.5 sm:p-5 shadow-[0_25px_80px_rgba(0,0,0,0.85)] space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-emerald-500/20 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                <span className="text-[10px] font-mono text-emerald-300/80 ml-1 sm:ml-2">
                  SAT-09: {perfil.etiqueta.toUpperCase()}
                </span>
              </div>
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-md bg-[#5cb838]/20 text-[#9be17d] border border-[#5cb838]/40">
                {escaneando ? "SINCRONIZANDO..." : "LIVE TELEMETRY"}
              </span>
            </div>

            <div className="relative h-48 sm:h-64 md:h-72 rounded-2xl overflow-hidden bg-emerald-950 border border-emerald-500/20">
              <img
                src={perfil.imagen}
                alt={`Vista satelital de ${perfil.etiqueta}`}
                className="w-full h-full object-cover filter contrast-[1.18] brightness-[0.82] opacity-85 ecosat-img-animate"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-emerald-600/35 via-lime-400/10 to-transparent mix-blend-overlay pointer-events-none" />
              <div
                aria-hidden="true"
                className={`absolute inset-x-0 h-12 bg-gradient-to-b from-transparent via-[#78d64b]/25 to-transparent pointer-events-none transition-all duration-700 ${
                  escaneando ? "top-2/3 opacity-100" : "top-1/4 opacity-60 animate-pulse"
                }`}
              />

              <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-[#040907]/85 backdrop-blur-md border border-emerald-500/30 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <p className="text-[10px] font-mono text-emerald-300/70 truncate">
                    {perfil.parcela} · {perfil.municipio}
                  </p>
                  <p className="font-bold text-white text-xs sm:text-sm truncate">
                    Vigor Vegetal NDVI: {perfil.ndvi}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] font-mono text-emerald-400 block">ESTADO HÍDRICO</span>
                  <span className="font-extrabold text-[#9be17d]">{perfil.hidrico}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-emerald-500/20 min-w-0">
                <Layers className="w-4 h-4 text-[#5cb838] mb-1" />
                <p className="font-bold text-white text-[11px] truncate">Sentinel-2</p>
                <p className="text-[9px] text-emerald-200/60 truncate">Resolución 10m</p>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-emerald-500/20 min-w-0">
                <Activity className="w-4 h-4 text-[#5cb838] mb-1" />
                <p className="font-bold text-white text-[11px] truncate">Humedad Suelo</p>
                <p className="text-[9px] text-emerald-200/60 truncate">{perfil.hidrico} disponible</p>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-emerald-500/20 min-w-0">
                <ShieldCheck className="w-4 h-4 text-[#5cb838] mb-1" />
                <p className="font-bold text-white text-[11px] truncate">Auditoría</p>
                <p className="text-[9px] text-emerald-200/60 truncate">{perfil.alerta}</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Barra inferior de certificaciones */}
      <footer className="relative z-10 border-t border-emerald-500/20 bg-[#020604]/90 backdrop-blur-md py-4 sm:py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex items-center gap-2 justify-center md:justify-start">
            <Sparkles className="w-4 h-4 text-[#5cb838] shrink-0" />
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#9be17d]">
              Cumplimiento y Certificaciones Internacionales:
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-7 text-[11px] sm:text-xs font-bold text-emerald-100/70 tracking-wider">
            <span className="hover:text-white transition">GLOBALG.A.P.</span>
            <span className="hover:text-white transition">SENASICA</span>
            <span className="hover:text-white transition">USDA ORGANIC</span>
            <span className="hover:text-white transition">FDA LMR-COMPLIANT</span>
            <span className="hover:text-white transition">EUROPEAN COMMISSION</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default WelcomeView;