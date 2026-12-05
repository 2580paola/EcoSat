import { useState, useEffect, useCallback } from "react";
import { Sidebar } from "./components/Sidebar";
import { SuccessModal } from "./components/SuccessModal";
import { ReportModal } from "./components/ReportModal";
import { type IconName } from "./components/Icon";

import { DashboardView } from "./views/DashboardView";
import { MonitorView, type MonitorRow } from "./views/MonitorView";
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
const STORAGE_KEY_MONITOR = "ecosat_monitor_rows_v2";
const STORAGE_KEY_PARCELAS = "ecosat_parcelas_rows_v1";
const STORAGE_KEY_DENUNCIAS = "ecosat_denuncias_rows_v1";
const STORAGE_KEY_WELCOME = "ecosat_show_welcome";

const ESTACIONES_INICIALES: MonitorRow[] = [
  { id: "EST-010", ubicacion: "Uruapan · Sector Norte", variable: "Humedad del suelo", registro: "En tiempo real", estado: "Normal" },
  { id: "EST-011", ubicacion: "Zamora · Valle Agrícola", variable: "Turbidez del agua", registro: "Hace 10 min", estado: "Atención" },
  { id: "EST-012", ubicacion: "Los Reyes · Huerta San José", variable: "Estrés hídrico", registro: "Hace 30 min", estado: "Normal" },
  { id: "EST-013", ubicacion: "Tlalpujahua · Sector Bosque", variable: "Cobertura vegetal", registro: "Hace 1 h", estado: "Normal" },
];

const PARCELAS_INICIALES: ParcelaRow[] = [
  { codigo: "PAR-URU-001", predio: "Huerto Los Pinos", cultivo: "Aguacate", municipio: "Uruapan", superficie: "12.5 ha", actualizacion: "Hoy 09:42", estado: "Validada" },
  { codigo: "PAR-ZAM-014", predio: "Rancho Santa María", cultivo: "Fresa", municipio: "Zamora", superficie: "4.8 ha", actualizacion: "Ayer 16:10", estado: "En revisión" },
  { codigo: "PAR-REY-008", predio: "Don Francisco", cultivo: "Aguacate", municipio: "Los Reyes", superficie: "8.2 ha", actualizacion: "12 jun 11:30", estado: "Alerta" },
  { codigo: "PAR-URU-022", predio: "El Manantial", cultivo: "Aguacate", municipio: "Uruapan", superficie: "15.0 ha", actualizacion: "10 jun 08:25", estado: "En revisión" },
];

const DENUNCIAS_INICIALES: DenunciaRow[] = [
  { folio: "DEN-00841", categoria: "Contaminación hídrica", ubicacion: "Uruapan", descripcion: "Hace 22 min", estado: "Nueva" },
  { folio: "DEN-00840", categoria: "Tala no autorizada", ubicacion: "Zamora", descripcion: "Hace 1 h", estado: "En análisis" },
  { folio: "DEN-00839", categoria: "Cambio de uso de suelo", ubicacion: "Los Reyes", descripcion: "Hace 3 h", estado: "Asignada" },
];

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

function formatearFechaRegistro(fechaRaw: unknown): string {
  if (!fechaRaw) return "Hace un momento";
  const fecha = new Date(String(fechaRaw));
  if (Number.isNaN(fecha.getTime())) return "Hace un momento";
  return fecha.toLocaleString("es-MX", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function App() {
  const [usuarioSession, setUsuarioSession] = useState<EcoSatSessionUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER);
      return saved ? (JSON.parse(saved) as EcoSatSessionUser) : null;
    } catch {
      return null;
    }
  });

  const [mostrarBienvenida, setMostrarBienvenida] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_WELCOME);
    return saved === null ? true : saved === "true";
  });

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

  const [monitorRows, setMonitorRows] = useState<MonitorRow[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MONITOR);
      return saved ? (JSON.parse(saved) as MonitorRow[]) : ESTACIONES_INICIALES;
    } catch {
      return ESTACIONES_INICIALES;
    }
  });

  const [parcelaRows, setParcelaRows] = useState<ParcelaRow[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PARCELAS);
      return saved ? (JSON.parse(saved) as ParcelaRow[]) : PARCELAS_INICIALES;
    } catch {
      return PARCELAS_INICIALES;
    }
  });

  const [denunciasRows, setDenunciasRows] = useState<DenunciaRow[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DENUNCIAS);
      return saved ? (JSON.parse(saved) as DenunciaRow[]) : DENUNCIAS_INICIALES;
    } catch {
      return DENUNCIAS_INICIALES;
    }
  });

  const [, setUsuariosRows] = useState<UsuarioRow[]>([
    { usuario: "Carlos Valdés", correo: "c.valdes@ecosat.mich", rol: "Técnico", ultimoAcceso: "Hace 8 min", estado: "Activo" },
    { usuario: "María Soto", correo: "m.soto@ecosat.mich", rol: "Auditora", ultimoAcceso: "Hace 1 h", estado: "Activo" },
    { usuario: "Javier Rivas", correo: "j.rivas@ecosat.mich", rol: "Analista", ultimoAcceso: "Ayer", estado: "Activo" },
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MONITOR, JSON.stringify(monitorRows));
    } catch (err) {
      console.error("Error al guardar monitoreo local:", err);
    }
  }, [monitorRows]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PARCELAS, JSON.stringify(parcelaRows));
    } catch (err) {
      console.error("Error al guardar parcelas local:", err);
    }
  }, [parcelaRows]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DENUNCIAS, JSON.stringify(denunciasRows));
    } catch (err) {
      console.error("Error al guardar denuncias local:", err);
    }
  }, [denunciasRows]);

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
    localStorage.setItem(STORAGE_KEY_WELCOME, "false");
  };

  const handleVerBienvenida = () => {
    setMostrarBienvenida(true);
    localStorage.setItem(STORAGE_KEY_WELCOME, "true");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.setItem(STORAGE_KEY_WELCOME, "true");
    setUsuarioSession(null);
    setMostrarBienvenida(true);
  };

  const fetchAllData = useCallback(async () => {
    const { data: monData, error: monError } = await supabase
      .from("monitoreo_ambiental")
      .select("*")
      .order("created_at", { ascending: false });

    if (monError) {
      console.error("Error consultando monitoreo_ambiental:", monError.message);
    } else if (Array.isArray(monData) && monData.length > 0) {
      const mapeados: MonitorRow[] = monData.map((item, idx) => ({
        id: String(item.codigo || item.id || `EST-${100 + idx}`),
        ubicacion: String(item.ubicacion || "Michoacán"),
        variable: String(item.variable || "Parámetro Ambiental"),
        registro: formatearFechaRegistro(item.created_at),
        estado: String(item.estado || "Normal"),
      }));

      setMonitorRows((prev) => {
        const idsBd = new Set(mapeados.map((m) => m.id));
        const localesSinSincronizar = prev.filter((r) => !idsBd.has(r.id));
        return [...mapeados, ...localesSinSincronizar];
      });
    }

    const { data: parcData, error: parcError } = await supabase
      .from("parcelas")
      .select("*")
      .order("created_at", { ascending: false });

    if (parcError) {
      console.error("Error consultando parcelas:", parcError.message);
    } else if (Array.isArray(parcData) && parcData.length > 0) {
      setParcelaRows((prev) => {
        const mappedParc: ParcelaRow[] = parcData
          .filter((p) => {
            const cod = p.codigo_parcela || p.codigo;
            return Boolean(cod) && p.municipio !== "Activo";
          })
          .map((p) => ({
            codigo: String(p.codigo_parcela || p.codigo),
            predio: String(p.nombre_predio || p.predio || "Predio Sin Nombre"),
            cultivo: p.cultivo === "Fresa" ? "Fresa" : "Aguacate",
            municipio: String(p.municipio || "Uruapan"),
            superficie: `${p.superficie_ha ?? 5.0} ha`,
            actualizacion: formatearFechaRegistro(p.created_at),
            estado: String(p.estado || p.estatus || "En revisión"),
          }));

        const codigosBd = new Set(mappedParc.map((p) => p.codigo));
        const localesSinSincronizar = prev.filter((p) => !codigosBd.has(p.codigo));
        return [...mappedParc, ...localesSinSincronizar];
      });
    }
  }, []);

  useEffect(() => {
    if (usuarioSession) {
      fetchAllData();
    }
  }, [usuarioSession, fetchAllData]);

  if (mostrarBienvenida) {
    return <WelcomeView onContinueToLogin={handleContinuarDesdeBienvenida} />;
  }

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

      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
        />
      )}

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
          const horaActual = formatearFechaRegistro(new Date().toISOString());

          if (active === "parcelas") {
            const [predio, cultivo, municipio, estadoSeleccionado] = formData;
            const randomNum = Math.floor(100 + Math.random() * 900);
            const prefijo = municipio?.trim()
              ? municipio.trim().substring(0, 3).toUpperCase()
              : "URU";
            const codigoParcela = `PAR-${prefijo}-${randomNum}`;

            const predioVal = predio?.trim() || "Huerto San Francisco";
            const cultivoVal = cultivo === "Fresa" ? "Fresa" : "Aguacate";
            const municipioVal = municipio?.trim() || "Uruapan";
            const estadoVal = estadoSeleccionado?.trim() || "En revisión";

            const nuevaParcela: ParcelaRow = {
              codigo: codigoParcela,
              predio: predioVal,
              cultivo: cultivoVal,
              municipio: municipioVal,
              superficie: "6.5 ha",
              actualizacion: horaActual,
              estado: estadoVal,
            };

            setParcelaRows((prev) => [nuevaParcela, ...prev]);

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
              .select()
              .single();

            if (error) {
              console.error("Error al guardar parcela:", error.message);
              setToastMessage(`Guardado en pantalla: ${error.message}`);
            } else {
              if (data) {
                setParcelaRows((prev) =>
                  prev.map((p) =>
                    p.codigo === codigoParcela
                      ? {
                          ...p,
                          codigo: String(data.codigo_parcela || codigoParcela),
                          predio: String(data.nombre_predio || predioVal),
                          cultivo: data.cultivo === "Fresa" ? "Fresa" : "Aguacate",
                          municipio: String(data.municipio || municipioVal),
                          superficie: `${data.superficie_ha ?? 6.5} ha`,
                          estado: String(data.estado || estadoVal),
                        }
                      : p
                  )
                );
              }
              setToastMessage("La parcela se ha registrado correctamente.");
            }
            setIsModalOpen(false);
            return;
          }

          const [campo1, campo2, campo3] = formData;

          if (active === "usuarios") {
            const randomNum = Math.floor(100 + Math.random() * 900);
            const cod = `USR-${randomNum}`;
            const nom = campo1?.trim() || "Nuevo Usuario";
            const email = campo2?.trim() || "usuario@ecosat.mich";
            const rolVal = campo3?.trim() || "Técnico";

            const nuevoUsuario: UsuarioRow = {
              usuario: nom,
              correo: email,
              rol: rolVal,
              ultimoAcceso: horaActual,
              estado: "Activo",
            };

            setUsuariosRows((prev) => [nuevoUsuario, ...prev]);

            const { error } = await supabase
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
              .select()
              .single();

            if (error) {
              console.error("Error al guardar usuario:", error.message);
              setToastMessage(`Guardado en pantalla: ${error.message}`);
            } else {
              setToastMessage("El usuario se ha registrado correctamente.");
            }
            setIsModalOpen(false);
            return;
          }

          if (active === "denuncias") {
            const randomNum = Math.floor(100 + Math.random() * 900);
            const nuevoFolio = `DEN-00${randomNum}`;
            const cat = campo1?.trim() || "Tala ilegal";
            const loc = campo2?.trim() || "Uruapan";
            const est = campo3?.trim() || "Nueva";

            setDenunciasRows((prev) => [
              {
                folio: nuevoFolio,
                categoria: cat,
                ubicacion: loc,
                descripcion: horaActual,
                estado: est,
              },
              ...prev,
            ]);

            const { error } = await supabase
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
              .select()
              .single();

            if (error) {
              console.error("Error al guardar denuncia:", error.message);
              setToastMessage(`Guardado en pantalla: ${error.message}`);
            } else {
              setToastMessage("La denuncia se ha guardado correctamente.");
            }
            setIsModalOpen(false);
            return;
          }

          // MONITOREO AMBIENTAL
          const codigoEstacion = `EST-${String(Date.now()).slice(-4)}-${Math.floor(10 + Math.random() * 89)}`;
          const ubicacionVal = campo1?.trim() || "Tlalpujahua Mich";
          const variableVal = campo2?.trim() || "Turbidez del agua";
          const estadoVal = campo3?.trim() || "Normal";

          const nuevoPunto: MonitorRow = {
            id: codigoEstacion,
            ubicacion: ubicacionVal,
            variable: variableVal,
            registro: horaActual,
            estado: estadoVal,
          };

          setMonitorRows((prev) => [nuevoPunto, ...prev]);

          const { data, error } = await supabase
            .from("monitoreo_ambiental")
            .insert([
              {
                codigo: codigoEstacion,
                ubicacion: ubicacionVal,
                variable: variableVal,
                estado: estadoVal,
              },
            ])
            .select()
            .single();

          if (error) {
            console.error("Error al guardar monitoreo:", error.message);
            setToastMessage(`Guardado en pantalla: ${error.message}`);
          } else {
            if (data) {
              setMonitorRows((prev) =>
                prev.map((row) =>
                  row.id === codigoEstacion
                    ? {
                        ...row,
                        id: String(data.codigo || codigoEstacion),
                        ubicacion: String(data.ubicacion || ubicacionVal),
                        variable: String(data.variable || variableVal),
                        registro: formatearFechaRegistro(data.created_at),
                        estado: String(data.estado || estadoVal),
                      }
                    : row
                )
              );
            }
            setToastMessage("El punto de monitoreo se ha registrado correctamente.");
          }
          setIsModalOpen(false);
        }}
      />
    </div>
  );
}