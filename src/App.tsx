import { useState, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { SuccessModal } from "./components/SuccessModal";
import { ReportModal } from "./components/ReportModal";
import { type IconName } from "./components/Icon";

import { DashboardView } from "./views/DashboardView";
import { MonitorView } from "./views/MonitorView";
import { MapaView } from "./views/MapaView";
import { ParcelasView, type ParcelaRow } from "./views/ParcelasView";
import { DenunciasView } from "./views/DenunciasView";
import { SatelitalView } from "./views/SatelitalView";
import { UsuariosView } from "./views/UsuariosView";
import { ConfiguracionView } from "./views/ConfiguracionView";

import WelcomeView from "./views/WelcomeView";
import LoginView, { type EcoSatSessionUser } from "./views/LoginView";

import { supabase } from "./lib/supabase";

export interface DenunciaRow {
  folio: string;
  categoria: string;
  ubicacion: string;
  descripcion: string;
  estado: string;
}

export interface UsuarioRow {
  usuario: string;
  correo: string;
  rol: string;
  ultimoAcceso: string;
  estado: string;
}

const STORAGE_KEY_VIEW = "ecosat_active_view";
const STORAGE_KEY_THEME = "ecosat_theme_mode";
const STORAGE_KEY_FONT = "ecosat_font_size";
const STORAGE_KEY_USER = "ecosat_session_user";

const navigation = [
  { id: "dashboard", label: "Panel de control", icon: "grid" as IconName },
  { id: "monitor", label: "Monitoreo ambiental", icon: "activity" as IconName },
  { id: "mapa", label: "Mapa interactivo", icon: "map" as IconName },
  { id: "parcelas", label: "Registro de parcelas", icon: "file" as IconName },
  { id: "denuncias", label: "Denuncia ciudadana", icon: "shield" as IconName },
  { id: "satelital", label: "Imágenes satelitales", icon: "image" as IconName },
  { id: "usuarios", label: "Usuarios", icon: "users" as IconName },
  { id: "configuracion", label: "Configuración", icon: "settings" as IconName },
];

export default function App() {
  const [usuarioSession, setUsuarioSession] = useState<EcoSatSessionUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER);
      return saved ? (JSON.parse(saved) as EcoSatSessionUser) : null;
    } catch {
      return null;
    }
  });

  const [mostrarBienvenida, setMostrarBienvenida] = useState<boolean>(true);

  const [active, setActive] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEY_VIEW) || "parcelas";
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEY_THEME) === "dark";
  });

  const [fontSize, setFontSize] = useState<"normal" | "large" | "xlarge">(() => {
    const saved = localStorage.getItem(STORAGE_KEY_FONT);
    return (saved as "normal" | "large" | "xlarge") || "normal";
  });

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [monitorRows, setMonitorRows] = useState<any[]>([]);
  const [parcelaRows, setParcelaRows] = useState<ParcelaRow[]>([
    { codigo: "PAR-URU-001", predio: "Huerto Los Pinos", cultivo: "Aguacate", municipio: "Uruapan", superficie: "12.5 ha", actualizacion: "Hoy 09:42", estado: "Validada" },
    { codigo: "PAR-ZAM-014", predio: "Rancho Santa María", cultivo: "Fresa", municipio: "Zamora", superficie: "4.8 ha", actualizacion: "Ayer 16:10", estado: "En revisión" },
    { codigo: "PAR-REY-008", predio: "Don Francisco", cultivo: "Aguacate", municipio: "Los Reyes", superficie: "8.2 ha", actualizacion: "12 jun 11:30", estado: "Alerta" },
    { codigo: "PAR-URU-022", predio: "El Manantial", cultivo: "Aguacate", municipio: "Uruapan", superficie: "15.0 ha", actualizacion: "10 jun 08:25", estado: "En revisión" },
  ]);

  const [denunciasRows, setDenunciasRows] = useState<DenunciaRow[]>([
    { folio: "DEN-00841", categoria: "Contaminación hídrica", ubicacion: "Uruapan", descripcion: "Hace 22 min", estado: "Nueva" },
    { folio: "DEN-00840", categoria: "Tala no autorizada", ubicacion: "Zamora", descripcion: "Hace 1 h", estado: "En análisis" },
    { folio: "DEN-00839", categoria: "Cambio de uso de suelo", ubicacion: "Los Reyes", descripcion: "Hace 3 h", estado: "Asignada" },
  ]);

  const [usuariosRows, setUsuariosRows] = useState<UsuarioRow[]>([
    { usuario: "Carlos Valdés", correo: "c.valdes@ecosat.mich", rol: "Técnico", ultimoAcceso: "Hace 8 min", estado: "Activo" },
    { usuario: "María Soto", correo: "m.soto@ecosat.mich", rol: "Auditora", ultimoAcceso: "Hace 1 h", estado: "Activo" },
    { usuario: "Javier Rivas", correo: "j.rivas@ecosat.mich", rol: "Analista", ultimoAcceso: "Ayer", estado: "Activo" },
  ]);

  const handleSetActive = (tab: string) => {
    setActive(tab);
    localStorage.setItem(STORAGE_KEY_VIEW, tab);
    setIsMobileMenuOpen(false);
  };

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEY_THEME, next ? "dark" : "light");
      return next;
    });
  };

  const changeFontSize = (size: "normal" | "large" | "xlarge") => {
    setFontSize(size);
    localStorage.setItem(STORAGE_KEY_FONT, size);
  };

  const handleContinuarDesdeBienvenida = () => {
    setMostrarBienvenida(false);
  };

  const handleVerBienvenida = () => {
    setMostrarBienvenida(true);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem(STORAGE_KEY_USER);
    setUsuarioSession(null);
    setMostrarBienvenida(true);
  };

  useEffect(() => {
    async function fetchAllData() {
      const { data: monData } = await supabase
        .from("monitoreo_ambiental")
        .select("*")
        .order("created_at", { ascending: false });

      if (monData) {
        setMonitorRows(
          monData
            .filter((item) => item.codigo && item.codigo.startsWith("EST-"))
            .map((item) => ({
              id: item.codigo,
              ubicacion: item.ubicacion,
              variable: item.variable,
              registro: "En tiempo real",
              estado: item.estado,
            }))
        );
      }

      const { data: parcData } = await supabase
        .from("parcelas")
        .select("*")
        .order("created_at", { ascending: false });

      if (parcData && parcData.length > 0) {
        setParcelaRows((prev) => {
          const existing = new Set(prev.map((p) => p.codigo));
          const newRows = parcData
            .filter((p) => {
              const cod = p.codigo_parcela || p.codigo;
              const mun = p.municipio;
              return cod && !existing.has(cod) && mun !== "Activo";
            })
            .map((p) => ({
              codigo: p.codigo_parcela || p.codigo,
              predio: p.nombre_predio || p.predio || "Predio Sin Nombre",
              cultivo: p.cultivo === "Fresa" ? "Fresa" : "Aguacate",
              municipio: p.municipio || "Uruapan",
              superficie: `${p.superficie_ha || 5.0} ha`,
              actualizacion: "Hace un momento",
              estado: p.estado || p.estatus || "En revisión",
            }));
          return [...newRows, ...prev];
        });
      }

      const { data: denData } = await supabase
        .from("denuncias_ciudadanas")
        .select("*")
        .order("created_at", { ascending: false });

      if (denData && denData.length > 0) {
        setDenunciasRows((prev) => {
          const existing = new Set(prev.map((p) => p.folio));
          const newRows = denData
            .filter((d) => !existing.has(d.folio))
            .map((d) => ({
              folio: d.folio,
              categoria: d.categoria,
              ubicacion: d.ubicacion || d.localidad || "Uruapan",
              descripcion: d.descripcion || "Reporte ingresado",
              estado: d.estado || d.estatus || "Nueva",
            }));
          return [...newRows, ...prev];
        });
      }

      const { data: usrData } = await supabase
        .from("usuarios_sistema")
        .select("*")
        .order("created_at", { ascending: false });

      if (usrData && usrData.length > 0) {
        setUsuariosRows((prev) => {
          const existing = new Set(prev.map((p) => p.correo));
          const newRows = usrData
            .filter((u) => !existing.has(u.correo))
            .map((u) => ({
              usuario: u.usuario,
              correo: u.correo,
              rol: u.rol,
              ultimoAcceso: "Hace un momento",
              estado: u.estado,
            }));
          return [...newRows, ...prev];
        });
      }
    }

    if (usuarioSession) {
      fetchAllData();
    }
  }, [usuarioSession]);

  useEffect(() => {
    if (!usuarioSession) return;

    setUsuariosRows((prev) => {
      const idx = prev.findIndex(
        (u) => u.correo.toLowerCase() === usuarioSession.email.toLowerCase()
      );
      if (idx !== -1) {
        const copia = [...prev];
        copia[idx] = {
          ...copia[idx],
          usuario: usuarioSession.nombre,
          ultimoAcceso: "Ahora",
          estado: "Activo",
        };
        return copia;
      }
      return [
        {
          usuario: usuarioSession.nombre,
          correo: usuarioSession.email,
          rol: "Técnico",
          ultimoAcceso: "Ahora",
          estado: "Activo",
        },
        ...prev,
      ];
    });
  }, [usuarioSession]);

  // Prioridad 1: Si se pidió ver la portada/welcome, mostrar WelcomeView directo
  if (mostrarBienvenida) {
    return <WelcomeView onContinueToLogin={handleContinuarDesdeBienvenida} />;
  }

  // Prioridad 2: Si no hay sesión activa, mostrar LoginView
  if (!usuarioSession) {
    return (
      <LoginView
        onLoginSuccess={(userData: EcoSatSessionUser) => {
          setUsuarioSession(userData);
        }}
        onBackToWelcome={handleVerBienvenida}
      />
    );
  }

  const fontClass =
    fontSize === "xlarge"
      ? "text-lg"
      : fontSize === "large"
      ? "text-base"
      : "text-sm";

  const activeNavLabel =
    navigation.find((item) => item.id === active)?.label || "EcoSat";

  return (
    <div
      className={`flex flex-col lg:flex-row min-h-screen font-sans antialiased relative transition-colors duration-200 ${fontClass} ${
        isDarkMode
          ? "bg-[#0b1411] text-[#e3ece8]"
          : "bg-[#f4f7f5] text-[#1e2925]"
      }`}
    >
      {/* Barra móvil superior para abrir el menú lateral */}
      <header
        className={`lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b backdrop-blur-md ${
          isDarkMode
            ? "bg-[#0d1915]/95 border-emerald-500/20 text-white"
            : "bg-white/95 border-gray-200 text-[#14231f]"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label="Abrir menú de navegación"
            className={`p-2 rounded-xl border transition cursor-pointer ${
              isDarkMode
                ? "bg-[#14231f] border-emerald-500/30 text-emerald-400"
                : "bg-[#f4f7f5] border-gray-200 text-[#14231f]"
            }`}
          >
            {isMobileMenuOpen ? "✕" : "☰"}
          </button>
          <div className="truncate">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5cb838] block leading-none">
              EcoSat
            </span>
            <span className="text-sm font-bold truncate block mt-0.5">
              {activeNavLabel}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-red-950/40 text-red-400 border border-red-500/40 cursor-pointer shrink-0"
        >
          Salir
        </button>
      </header>

      {/* Fondo oscuro en móvil al desplegar Sidebar */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
        />
      )}

      {/* Contenedor del Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-40 transform transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar
          navigation={navigation}
          active={active}
          setActive={handleSetActive}
          usuario={{
            nombre: usuarioSession.nombre,
            rol: "Administradora",
          }}
          onLogout={handleLogout}
        />
      </div>

      <SuccessModal message={toastMessage} onClose={() => setToastMessage(null)} />

      <main className="flex-1 w-full min-w-0 p-4 sm:p-6 md:p-8 overflow-y-auto overflow-x-hidden flex flex-col space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-gray-200/40">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#5cb838]/20 border border-[#5cb838]/40 flex items-center justify-center font-bold text-xs text-[#5cb838] shrink-0">
              {usuarioSession.nombre.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold leading-none truncate">
                {usuarioSession.nombre}
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5 leading-none truncate">
                {usuarioSession.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider hidden md:inline">
              Accesibilidad:
            </span>

            <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 shadow-sm gap-1">
              <button
                type="button"
                title="Tamaño Normal"
                onClick={() => changeFontSize("normal")}
                className={`px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  fontSize === "normal"
                    ? "bg-[#5cb838] text-[#14231f]"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                A
              </button>
              <button
                type="button"
                title="Tamaño Grande"
                onClick={() => changeFontSize("large")}
                className={`px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  fontSize === "large"
                    ? "bg-[#5cb838] text-[#14231f]"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                A+
              </button>
              <button
                type="button"
                title="Tamaño Muy Grande"
                onClick={() => changeFontSize("xlarge")}
                className={`px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  fontSize === "xlarge"
                    ? "bg-[#5cb838] text-[#14231f]"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                A++
              </button>
            </div>

            <button
              type="button"
              onClick={toggleDarkMode}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition shadow-sm cursor-pointer ${
                isDarkMode
                  ? "bg-[#14231f] text-emerald-400 border-emerald-500/40 hover:bg-[#1a2e29]"
                  : "bg-white text-gray-800 border-gray-200 hover:bg-gray-50"
              }`}
            >
              {isDarkMode ? "🌙 Oscuro" : "☀️ Claro"}
            </button>

            <button
              type="button"
              onClick={handleVerBienvenida}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition shadow-sm cursor-pointer ${
                isDarkMode
                  ? "bg-[#14231f] text-emerald-200 border-emerald-500/30 hover:bg-[#1a2e29]"
                  : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
              }`}
            >
              Ver portada
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="hidden lg:inline-flex px-3 py-1.5 rounded-xl text-xs font-bold bg-red-950/40 text-red-300 border border-red-500/40 hover:bg-red-900/60 transition cursor-pointer"
            >
              Salir
            </button>
          </div>
        </div>

        <div className="flex-1 w-full min-w-0">
          {active === "dashboard" && (
            <DashboardView onNavigate={(tab) => handleSetActive(tab)} />
          )}

          {active === "monitor" && (
            <MonitorView
              monitorRows={monitorRows}
              onOpenModal={() => setIsModalOpen(true)}
            />
          )}

          {active === "mapa" && <MapaView />}

          {active === "parcelas" && (
            <ParcelasView
              rows={parcelaRows}
              onOpenModal={() => setIsModalOpen(true)}
            />
          )}

          {active === "denuncias" && <DenunciasView />}

          {active === "satelital" && <SatelitalView />}

          {active === "usuarios" && <UsuariosView />}

          {active === "configuracion" && <ConfiguracionView />}
        </div>
      </main>

      <ReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        type={active}
        onSubmit={async (formData) => {
          if (active === "parcelas") {
            const [predio, cultivo, municipio, estadoSeleccionado] = formData;

            const randomNum = Math.floor(100 + Math.random() * 900);
            const prefijo = municipio
              ? municipio.trim().substring(0, 3).toUpperCase()
              : "URU";
            const codigoParcela = `PAR-${prefijo}-${randomNum}`;

            const predioVal = predio ? predio.trim() : "Huerto San Francisco";
            const cultivoVal = cultivo === "Fresa" ? "Fresa" : "Aguacate";
            const municipioVal = municipio ? municipio.trim() : "Uruapan";
            const estadoVal = estadoSeleccionado || "En revisión";

            const { data, error } = await supabase
              .from("parcelas")
              .insert([
                {
                  codigo_parcela: codigoParcela,
                  nombre_predio: predioVal,
                  cultivo: cultivoVal,
                  municipio: municipioVal,
                  superficie_ha: 6.5,
                  estado: estadoVal,
                },
              ])
              .select();

            if (!error && data && data.length > 0) {
              const nuevaParcela: ParcelaRow = {
                codigo: data[0].codigo_parcela || codigoParcela,
                predio: data[0].nombre_predio || predioVal,
                cultivo: data[0].cultivo || cultivoVal,
                municipio: data[0].municipio || municipioVal,
                superficie: `${data[0].superficie_ha || 6.5} ha`,
                actualizacion: "Hace un momento",
                estado: data[0].estado || estadoVal,
              };

              setParcelaRows((prev) => [nuevaParcela, ...prev]);
              setToastMessage("La parcela se ha registrado correctamente.");
            } else {
              console.error("Error Supabase Parcelas:", error);
              setToastMessage(
                `Error al guardar la parcela: ${error?.message || "Verifica Supabase"}`
              );
            }
            setIsModalOpen(false);
            return;
          }

          const [campo1, campo2, campo3] = formData;

          if (active === "denuncias") {
            const randomNum = Math.floor(100 + Math.random() * 900);
            const nuevoFolio = `DEN-00${randomNum}`;
            const cat = campo1 || "Tala ilegal";
            const loc = campo2 || "Uruapan";
            const est = campo3 || "Nueva";

            const { data, error } = await supabase
              .from("denuncias_ciudadanas")
              .insert([
                {
                  folio: nuevoFolio,
                  categoria: cat,
                  ubicacion: loc,
                  descripcion: "Reporte ingresado en plataforma",
                  estado: est,
                },
              ])
              .select();

            if (!error && data) {
              setDenunciasRows((prev) => [
                {
                  folio: nuevoFolio,
                  categoria: cat,
                  ubicacion: loc,
                  descripcion: "Hace un momento",
                  estado: est,
                },
                ...prev,
              ]);
              setToastMessage("La denuncia se ha guardado en 'denuncias_ciudadanas'.");
            } else {
              setToastMessage("Error al guardar la denuncia en Supabase.");
            }
            return;
          }

          if (active === "usuarios") {
            const randomNum = Math.floor(100 + Math.random() * 900);
            const cod = `USR-${randomNum}`;
            const nom = campo1 || "Nuevo Usuario";
            const email = campo2 || "usuario@ecosat.mich";
            const rolVal = campo3 || "Técnico";

            const { data, error } = await supabase
              .from("usuarios_sistema")
              .insert([
                {
                  codigo: cod,
                  usuario: nom,
                  correo: email,
                  rol: rolVal,
                  estado: "Activo",
                },
              ])
              .select();

            if (!error && data) {
              setUsuariosRows((prev) => [
                {
                  usuario: nom,
                  correo: email,
                  rol: rolVal,
                  ultimoAcceso: "Hace un momento",
                  estado: "Activo",
                },
                ...prev,
              ]);
              setToastMessage("El usuario se ha guardado en 'usuarios_sistema'.");
            } else {
              setToastMessage("Error al registrar usuario en Supabase.");
            }
            return;
          }

          const num = Math.floor(10 + Math.random() * 90);
          const codigoEstacion = `EST-0${num}`;

          const { data, error } = await supabase
            .from("monitoreo_ambiental")
            .insert([
              {
                codigo: codigoEstacion,
                ubicacion: campo1,
                variable: campo2,
                estado: campo3,
              },
            ])
            .select();

          if (!error && data && data.length > 0) {
            setMonitorRows((prev) => [
              {
                id: data[0].codigo,
                ubicacion: data[0].ubicacion,
                variable: data[0].variable,
                registro: "Hace un momento",
                estado: data[0].estado,
              },
              ...prev,
            ]);
            setToastMessage("La estación de monitoreo se ha guardado correctamente.");
          } else {
            setToastMessage("Ocurrió un problema al guardar en monitoreo_ambiental.");
          }
        }}
      />
    </div>
  );
}