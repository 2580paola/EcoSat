import React from "react";
import { Icon, type IconName } from "./Icon";
import { LogOut, X } from "lucide-react";

export interface NavItem {
  id: string;
  label: string;
  icon: IconName;
}

export interface SidebarProps {
  navigation: NavItem[];
  active: string;
  setActive: (id: string) => void;
  usuario?: {
    nombre: string;
    rol?: string;
  };
  onLogout?: () => void;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  navigation,
  active,
  setActive,
  usuario,
  onLogout,
  onCloseMobile,
}) => {
  const nombreCompleto = usuario?.nombre || "Ana Perdomo Avila";
  const iniciales =
    nombreCompleto
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "AP";

  return (
    <aside className="w-64 h-screen lg:min-h-screen lg:sticky lg:top-0 bg-[#0d1a15] border-r border-[#1a3329] flex flex-col justify-between p-4 shrink-0 overflow-y-auto">
      <div className="space-y-6">
        {/* Cabecera con Logotipo Oficial EcoSat */}
        <div className="flex items-center justify-between gap-2 px-2 py-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#5cb838]/15 border border-[#5cb838]/40 flex items-center justify-center shrink-0 shadow-sm">
              <svg
                viewBox="0 0 36 36"
                className="w-6 h-6"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="Logo Eco Sat"
              >
                {/* Órbita satelital */}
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
                {/* Hoja agrícola central */}
                <path
                  d="M18 9C22.8 12.2 25 16.4 25 20.5C25 24.4 21.9 27 18 27C14.1 27 11 24.4 11 20.5C11 16.4 13.2 12.2 18 9Z"
                  fill="#5cb838"
                />
                {/* Nervadura de la hoja */}
                <path
                  d="M18 12.5V25M18 19L21.5 16.5M18 21.5L14.8 19"
                  stroke="#0e1a16"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                {/* Satélite en órbita */}
                <circle cx="29" cy="11.5" r="2.6" fill="#d9f99d" />
              </svg>
            </div>

            <div className="leading-tight min-w-0">
              <span className="text-lg font-extrabold tracking-tight text-white block truncate">
                Eco Sat
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-[#9be17d] block truncate">
                Monitoreo Ambiental
              </span>
            </div>
          </div>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Cerrar menú"
              className="lg:hidden p-1.5 rounded-lg text-emerald-200/80 hover:text-white hover:bg-[#172d24] transition cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActive(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer text-left ${
                  isActive
                    ? "bg-[#5cb838] text-[#0d180b] font-bold"
                    : "text-emerald-100/80 hover:bg-[#172d24] hover:text-white"
                }`}
              >
                <span className="w-4 h-4 shrink-0 flex items-center justify-center">
                  <Icon name={item.icon} />
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tarjeta de usuario: al dar clic cierra sesión directamente */}
      <div className="mt-6 pt-2">
        <button
          type="button"
          onClick={() => onLogout?.()}
          title="Haz clic para cerrar sesión"
          className="w-full bg-[#172d24] hover:bg-red-950/40 border border-[#234233] hover:border-red-500/40 rounded-2xl p-3 flex items-center justify-between transition-all group cursor-pointer text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#d2e7d3] text-[#142920] font-bold text-sm flex items-center justify-center shrink-0 shadow-sm">
              {iniciales}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white truncate leading-tight group-hover:text-red-200">
                {nombreCompleto}
              </p>
              <p className="text-xs text-emerald-300/70 truncate mt-0.5 group-hover:text-red-300/70">
                {usuario?.rol || "Administradora"}
              </p>
            </div>
          </div>

          <LogOut className="w-4 h-4 text-emerald-400/70 group-hover:text-red-400 transition-colors shrink-0" />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;