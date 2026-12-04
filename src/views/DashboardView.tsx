import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  ZoomControl,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface DashboardViewProps {
  onNavigate?: (tab: string) => void;
}

interface IncidenciaMes {
  mes: string;
  total: number;
  criticas: number;
}

interface EstadoSistemaItem {
  label: string;
  porcentaje: number;
  barColor: string;
}

interface AlertaRecienteItem {
  id: string;
  nivel: "CRÍTICO" | "ATENCIÓN" | "INFORMATIVA";
  zonaTiempo: string;
  titulo: string;
  cardClass: string;
  badgeClass: string;
  delayClass: string;
}

const INCIDENCIAS_INICIALES: IncidenciaMes[] = [
  { mes: "Ene", total: 36, criticas: 8 },
  { mes: "Feb", total: 26, criticas: 6 },
  { mes: "Mar", total: 30, criticas: 7 },
  { mes: "Abr", total: 88, criticas: 18 },
  { mes: "May", total: 23, criticas: 5 },
  { mes: "Jun", total: 86, criticas: 17 },
];

const ESTADO_SISTEMA_INICIAL: EstadoSistemaItem[] = [
  { label: "Satélites conectados", porcentaje: 100, barColor: "bg-[#5cb838]" },
  { label: "Sensores en línea", porcentaje: 98, barColor: "bg-[#5cb838]" },
  { label: "Procesamiento de datos", porcentaje: 77, barColor: "bg-[#5cb838]" },
  { label: "Almacenamiento", porcentaje: 75, barColor: "bg-amber-500" },
];

const ALERTAS_RECIENTES: AlertaRecienteItem[] = [
  {
    id: "ALT-1",
    nivel: "CRÍTICO",
    zonaTiempo: "Uruapan Norte · Hace 10 min",
    titulo: "Cambio de uso de suelo forestal",
    cardClass: "bg-rose-50/80 border-rose-200 hover:border-rose-300",
    badgeClass: "bg-rose-600 text-white",
    delayClass: "ecosat-float-1",
  },
  {
    id: "ALT-2",
    nivel: "ATENCIÓN",
    zonaTiempo: "Valle Zamora · Hace 30 min",
    titulo: "Monitoreo de turbidez acuífera",
    cardClass: "bg-amber-50/80 border-amber-200 hover:border-amber-300",
    badgeClass: "bg-amber-500 text-white",
    delayClass: "ecosat-float-2",
  },
  {
    id: "ALT-3",
    nivel: "ATENCIÓN",
    zonaTiempo: "Presa Jacona · Hace 1 h",
    titulo: "Variación de caudal hídrico",
    cardClass: "bg-amber-50/80 border-amber-200 hover:border-amber-300",
    badgeClass: "bg-amber-500 text-white",
    delayClass: "ecosat-float-3",
  },
  {
    id: "ALT-4",
    nivel: "INFORMATIVA",
    zonaTiempo: "Pico de Tancítaro · Hace 2 h",
    titulo: "Índice vegetativo NDVI estable",
    cardClass: "bg-slate-50/90 border-slate-200 hover:border-slate-300",
    badgeClass: "bg-slate-200 text-slate-700",
    delayClass: "ecosat-float-4",
  },
];

const crearIconoPersonalizado = (
  emoji: string,
  colorBg: string,
  esCritico = false
) => {
  return L.divIcon({
    className: "custom-leaflet-marker",
    html: `
      <div class="relative flex items-center justify-center">
        ${
          esCritico
            ? `<span class="absolute -top-1 -right-1 flex h-4 w-4">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-4 w-4 bg-rose-600 border-2 border-white"></span>
               </span>`
            : ""
        }
        <div class="w-10 h-10 rounded-2xl ${colorBg} text-white font-bold text-lg flex items-center justify-center shadow-lg border-2 border-white transform hover:scale-110 transition-transform cursor-pointer">
          ${emoji}
        </div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -42],
  });
};

const iconoCritico = crearIconoPersonalizado("🚨", "bg-rose-600", true);
const iconoAgua = crearIconoPersonalizado("💧", "bg-blue-600");
const iconoHuerto = crearIconoPersonalizado("🥑", "bg-emerald-600");

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const [mostrarTendenciaCritica, setMostrarTendenciaCritica] = useState(true);
  const [mesActivo, setMesActivo] = useState<string | null>(null);
  const [incidencias, setIncidencias] = useState<IncidenciaMes[]>(INCIDENCIAS_INICIALES);
  const [estadoSistema, setEstadoSistema] = useState<EstadoSistemaItem[]>(ESTADO_SISTEMA_INICIAL);
  const [pulsandoLive, setPulsandoLive] = useState(false);

  const actualizarDatosEnVivo = () => {
    setPulsandoLive(true);

    setIncidencias((prev) =>
      prev.map((item) => {
        const delta = Math.floor(Math.random() * 21) - 10;
        const nuevoTotal = Math.max(20, Math.min(98, item.total + delta));
        const nuevasCriticas = Math.max(3, Math.min(24, Math.round(nuevoTotal * 0.2)));
        return { ...item, total: nuevoTotal, criticas: nuevasCriticas };
      })
    );

    setEstadoSistema((prev) =>
      prev.map((srv) => {
        if (srv.label === "Satélites conectados") return srv;
        const delta = Math.floor(Math.random() * 7) - 3;
        const nuevoPct = Math.max(68, Math.min(100, srv.porcentaje + delta));
        const nuevoColor =
          srv.label === "Almacenamiento"
            ? nuevoPct >= 88
              ? "bg-rose-500"
              : "bg-amber-500"
            : "bg-[#5cb838]";
        return { ...srv, porcentaje: nuevoPct, barColor: nuevoColor };
      })
    );

    setTimeout(() => setPulsandoLive(false), 650);
  };

  useEffect(() => {
    const intervalo = setInterval(() => {
      actualizarDatosEnVivo();
    }, 2400);
    return () => clearInterval(intervalo);
  }, []);

  const svgWidth = 600;
  const svgHeight = 160;
  const puntosMontana = incidencias.map((item, idx) => {
    const x = ((idx + 0.5) / incidencias.length) * svgWidth;
    const nivelNormalizado = Math.min(100, Math.max(10, item.total));
    const y = svgHeight - (nivelNormalizado / 100) * (svgHeight - 28) - 14;
    return { x, y, mes: item.mes, total: item.total };
  });

  const polylinePoints = puntosMontana.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPoints =
    puntosMontana.length > 0
      ? `${puntosMontana[0].x},${svgHeight} ${polylinePoints} ${
          puntosMontana[puntosMontana.length - 1].x
        },${svgHeight}`
      : "";

  return (
    <div className="space-y-6 w-full min-w-0">
      <style>{`
        @keyframes ecosatFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-5px);
          }
        }
        @keyframes ecosatKpiFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-6px);
          }
        }
        .ecosat-float-1 { animation: ecosatFloat 3.6s ease-in-out infinite; }
        .ecosat-float-2 { animation: ecosatFloat 4.1s ease-in-out 0.4s infinite; }
        .ecosat-float-3 { animation: ecosatFloat 3.9s ease-in-out 0.8s infinite; }
        .ecosat-float-4 { animation: ecosatFloat 4.4s ease-in-out 1.2s infinite; }

        .ecosat-kpi-1 { animation: ecosatKpiFloat 3.2s ease-in-out infinite; }
        .ecosat-kpi-2 { animation: ecosatKpiFloat 3.6s ease-in-out 0.3s infinite; }
        .ecosat-kpi-3 { animation: ecosatKpiFloat 3.4s ease-in-out 0.6s infinite; }
        .ecosat-kpi-4 { animation: ecosatKpiFloat 3.9s ease-in-out 0.9s infinite; }

        .ecosat-float-1:hover,
        .ecosat-float-2:hover,
        .ecosat-float-3:hover,
        .ecosat-float-4:hover,
        .ecosat-kpi-1:hover,
        .ecosat-kpi-2:hover,
        .ecosat-kpi-3:hover,
        .ecosat-kpi-4:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* Encabezado Principal */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="text-xs font-bold text-gray-400 tracking-wider uppercase">
            ECO SAT / PLATAFORMA
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14231f] mt-0.5 leading-tight">
            Panel de control principal
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Resumen en tiempo real del monitoreo territorial, alertas de cambio de suelo e indicadores de red.
          </p>
        </div>

        <button
          type="button"
          onClick={actualizarDatosEnVivo}
          className="bg-[#5cb838] hover:bg-[#4ea22e] text-[#14231f] font-bold px-4 py-2.5 rounded-xl text-xs transition shadow-sm flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto md:self-auto shrink-0"
        >
          <span className={pulsandoLive ? "animate-spin inline-block" : "inline-block"}>
            🔄
          </span>
          <span>Actualizar telemetría</span>
        </button>
      </div>

      {/* 4 Tarjetas de Resumen Superior */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-1 sm:py-2">
        <div
          onClick={() => onNavigate && onNavigate("denuncias")}
          className="ecosat-kpi-1 bg-white p-4 sm:p-5 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between gap-3 min-w-0 transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:rotate-[0.6deg] hover:shadow-xl hover:border-rose-300 active:scale-[0.97] active:translate-y-0 cursor-pointer group"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-400 uppercase transition-colors group-hover:text-rose-500 truncate">
              ALERTAS ACTIVAS
            </p>
            <h3 className="text-2xl font-bold text-rose-600 mt-1 transition-transform duration-300 group-hover:translate-x-1">
              24
            </h3>
            <p className="text-xs text-rose-500 font-medium mt-0.5">
              Requieren atención inmediata
            </p>
          </div>
          <span className="text-2xl sm:text-3xl p-2.5 sm:p-3 bg-rose-50 rounded-2xl text-rose-600 shrink-0 transition-all duration-300 group-hover:scale-125 group-hover:rotate-12 group-hover:shadow-md">
            ⚠️
          </span>
        </div>

        <div
          onClick={() => onNavigate && onNavigate("parcelas")}
          className="ecosat-kpi-2 bg-white p-4 sm:p-5 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between gap-3 min-w-0 transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:-rotate-[0.6deg] hover:shadow-xl hover:border-emerald-300 active:scale-[0.97] active:translate-y-0 cursor-pointer group"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-400 uppercase transition-colors group-hover:text-emerald-600 truncate">
              ÁREA MONITOREADA
            </p>
            <h3 className="text-2xl font-bold text-[#14231f] mt-1 transition-transform duration-300 group-hover:translate-x-1">
              18,420 ha
            </h3>
            <p className="text-xs text-emerald-700 font-medium mt-0.5">
              Cobertura Uruapan - Zamora
            </p>
          </div>
          <span className="text-2xl sm:text-3xl p-2.5 sm:p-3 bg-emerald-50 rounded-2xl text-emerald-700 shrink-0 transition-all duration-300 group-hover:scale-125 group-hover:-rotate-12 group-hover:shadow-md">
            🗺️
          </span>
        </div>

        <div
          onClick={() => onNavigate && onNavigate("monitor")}
          className="ecosat-kpi-3 bg-white p-4 sm:p-5 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between gap-3 min-w-0 transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:rotate-[0.6deg] hover:shadow-xl hover:border-amber-300 active:scale-[0.97] active:translate-y-0 cursor-pointer group"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-400 uppercase transition-colors group-hover:text-amber-600 truncate">
              EXPEDIENTES ABIERTOS
            </p>
            <h3 className="text-2xl font-bold text-[#14231f] mt-1 transition-transform duration-300 group-hover:translate-x-1">
              38
            </h3>
            <p className="text-xs text-amber-600 font-medium mt-0.5">
              3 procesos de auditoría en curso
            </p>
          </div>
          <span className="text-2xl sm:text-3xl p-2.5 sm:p-3 bg-amber-50 rounded-2xl text-amber-600 shrink-0 transition-all duration-300 group-hover:scale-125 group-hover:rotate-12 group-hover:shadow-md">
            📂
          </span>
        </div>

        <div
          onClick={() => onNavigate && onNavigate("satelital")}
          className="ecosat-kpi-4 bg-white p-4 sm:p-5 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between gap-3 min-w-0 transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:-rotate-[0.6deg] hover:shadow-xl hover:border-blue-300 active:scale-[0.97] active:translate-y-0 cursor-pointer group"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-400 uppercase transition-colors group-hover:text-blue-600 truncate">
              IMÁGENES PROCESADAS
            </p>
            <h3 className="text-2xl font-bold text-[#14231f] mt-1 transition-transform duration-300 group-hover:translate-x-1">
              1,284
            </h3>
            <p className="text-xs text-gray-400 font-medium mt-0.5">
              Últimos 30 días
            </p>
          </div>
          <span className="text-2xl sm:text-3xl p-2.5 sm:p-3 bg-blue-50 rounded-2xl text-blue-600 shrink-0 transition-all duration-300 group-hover:scale-125 group-hover:-rotate-12 group-hover:shadow-md">
            🛰️
          </span>
        </div>
      </div>

      {/* Bloque Central: Mapa Monitoreo + Alertas Recientes Flotantes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-w-0">
        {/* Mapa Interactivo de Monitoreo Territorial (2 Columnas) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#e2e8e5] shadow-sm p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex items-start sm:items-center justify-between gap-2 flex-wrap">
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-[#14231f] leading-snug">
                Monitoreo territorial (Uruapan, Tancítaro, Zamora, Jacona)
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Haz clic o toca los marcadores para inspeccionar la alerta satelital en vivo.
              </p>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate("mapa")}
                className="text-xs font-bold text-[#5cb838] hover:text-[#4ea22e] flex items-center gap-1 transition cursor-pointer shrink-0"
              >
                Abrir mapa →
              </button>
            )}
          </div>

          <div className="h-[280px] sm:h-[350px] lg:h-[380px] w-full rounded-2xl overflow-hidden border border-gray-200 relative z-0">
            <MapContainer
              center={[19.418, -102.052]}
              zoom={10}
              scrollWheelZoom={false}
              zoomControl={false}
              className="h-full w-full"
            >
              <ZoomControl position="topleft" />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <Marker position={[19.418, -102.052]} icon={iconoCritico}>
                <Popup className="custom-ecosat-popup max-w-[260px] sm:min-w-[300px]">
                  <div className="p-1 space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2">
                      <span className="bg-rose-600 text-white font-extrabold text-[11px] px-3 py-1 rounded-full uppercase tracking-wider animate-pulse flex items-center gap-1">
                        🔴 CRÍTICO
                      </span>
                      <span className="text-[11px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-lg">
                        Uruapan Norte
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-black text-[#14231f] leading-tight">
                        Uruapan - Zona Forestal &amp; Huertas
                      </h4>
                      <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                        Detección satelital de cambio de uso de suelo y área forestal fraccionada no autorizada.
                      </p>
                    </div>

                    <div className="bg-[#f7faf8] p-3 rounded-xl border border-[#e2e8e5] space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#14231f]">
                        <span>🛰️</span> Telemetría en vivo (Eco Sat Michoacán):
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-white p-2 rounded-lg border border-gray-200">
                          <span className="text-[10px] text-gray-400 font-semibold block">
                            Temperatura
                          </span>
                          <span className="font-extrabold text-emerald-700">
                            14.4 °C
                          </span>
                        </div>
                        <div className="bg-white p-2 rounded-lg border border-gray-200">
                          <span className="text-[10px] text-gray-400 font-semibold block">
                            Viento
                          </span>
                          <span className="font-extrabold text-blue-700">
                            4.2 km/h
                          </span>
                        </div>
                      </div>
                    </div>

                    {onNavigate && (
                      <button
                        type="button"
                        onClick={() => onNavigate("denuncias")}
                        className="w-full bg-[#5cb838] hover:bg-[#4ea22e] text-[#14231f] font-bold text-xs py-2 rounded-xl transition shadow-sm text-center block cursor-pointer"
                      >
                        Ver expediente de denuncia →
                      </button>
                    )}
                  </div>
                </Popup>
              </Marker>

              <Marker position={[19.983, -102.283]} icon={iconoAgua}>
                <Popup>
                  <div className="p-1 space-y-2">
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-amber-300">
                      ⚠️ ATENCIÓN
                    </span>
                    <h4 className="font-bold text-xs text-[#14231f] mt-1">
                      Valle Zamora - Turbidez Acuífera
                    </h4>
                    <p className="text-[11px] text-gray-600">
                      Variación atípica en cuerpo hídrico monitoreado.
                    </p>
                  </div>
                </Popup>
              </Marker>

              <Marker position={[19.333, -102.366]} icon={iconoHuerto}>
                <Popup>
                  <div className="p-1 space-y-2">
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-300">
                      ● INFORMATIVA
                    </span>
                    <h4 className="font-bold text-xs text-[#14231f] mt-1">
                      Pico de Tancítaro - Cobertura NDVI
                    </h4>
                    <p className="text-[11px] text-gray-600">
                      Índice vegetativo estable en zona protegida.
                    </p>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        </div>

        {/* Alertas Recientes Flotantes (1 Columna) */}
        <div className="bg-white rounded-2xl border border-[#e2e8e5] shadow-sm p-4 sm:p-5 space-y-4 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-base sm:text-lg font-bold text-[#14231f]">
                Alertas recientes
              </h2>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                ● En vivo
              </span>
            </div>

            <div className="space-y-3 py-1">
              {ALERTAS_RECIENTES.map((alerta) => (
                <div
                  key={alerta.id}
                  onClick={() => onNavigate && onNavigate("denuncias")}
                  className={`p-3 rounded-xl border shadow-sm transition-all duration-300 hover:shadow-lg hover:scale-[1.015] cursor-pointer space-y-1 min-w-0 ${alerta.cardClass} ${alerta.delayClass}`}
                >
                  <div className="flex items-center justify-between text-[10px] sm:text-[11px] gap-2">
                    <span
                      className={`font-extrabold px-2 py-0.5 rounded-md uppercase shrink-0 ${alerta.badgeClass}`}
                    >
                      {alerta.nivel}
                    </span>
                    <span className="text-gray-400 font-medium truncate">
                      {alerta.zonaTiempo}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#14231f] pt-1 leading-snug">
                    {alerta.titulo}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bloque Inferior: Incidencias Detectadas con Línea Tipo Montaña + Estado del Sistema en Tiempo Real */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-w-0">
        {/* Componente 1: Incidencias detectadas (en tiempo real) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#e2e8e5] shadow-sm p-4 sm:p-5 space-y-4 min-w-0">
          <div className="flex items-start sm:items-center justify-between gap-2 flex-wrap">
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-[#14231f]">
                Incidencias detectadas (en tiempo real)
              </h2>
              <button
                type="button"
                onClick={() => setMostrarTendenciaCritica((prev) => !prev)}
                className="text-xs font-semibold text-gray-500 hover:text-[#14231f] flex items-center gap-1.5 mt-0.5 cursor-pointer text-left"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block animate-pulse shrink-0" />
                <span>
                  Línea de Tendencia Crítica ({mostrarTendenciaCritica ? "Visible" : "Oculta"})
                </span>
              </button>
            </div>

            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold flex items-center gap-1.5 shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              Sincronizando satélite
            </span>
          </div>

          <div className="relative h-56 sm:h-60 pt-8 pb-2 px-1 sm:px-2 border-b border-gray-100 min-w-0">
            {mostrarTendenciaCritica && (
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-x-1 sm:inset-x-2 bottom-7 h-36 sm:h-40 w-[calc(100%-0.5rem)] sm:w-[calc(100%-1rem)] z-10 overflow-visible"
              >
                <defs>
                  <linearGradient id="ecosatMountainGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                <polygon
                  points={areaPoints}
                  fill="url(#ecosatMountainGrad)"
                  className="transition-all duration-700 ease-out"
                />
                <polyline
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                  className="transition-all duration-700 ease-out"
                />
              </svg>
            )}

            <div className="relative z-20 h-full flex items-end justify-between gap-1.5 sm:gap-3">
              {incidencias.map((item) => {
                const alturaPorcentaje = Math.max(18, item.total);
                const esSeleccionado = mesActivo === item.mes;

                return (
                  <div
                    key={item.mes}
                    onMouseEnter={() => setMesActivo(item.mes)}
                    onMouseLeave={() => setMesActivo(null)}
                    onClick={() =>
                      setMesActivo((prev) => (prev === item.mes ? null : item.mes))
                    }
                    className="flex-1 flex flex-col items-center justify-end h-full gap-1 sm:gap-1.5 group cursor-pointer relative min-w-0"
                  >
                    {esSeleccionado && (
                      <div className="bg-[#14231f] text-white text-[10px] font-bold px-2 py-1 rounded-lg shadow-lg whitespace-nowrap -translate-y-1 transition-all z-30">
                        Total: {item.total} · Críticas: {item.criticas}
                      </div>
                    )}

                    <span className="text-[11px] sm:text-xs font-extrabold text-[#14231f] transition-all duration-500">
                      {item.total}
                    </span>

                    {mostrarTendenciaCritica && (
                      <span
                        title={`${item.criticas} alertas críticas en ${item.mes}`}
                        className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-rose-500 border-2 border-white shadow-sm transition-transform duration-300 group-hover:scale-125 z-20 shrink-0"
                      />
                    )}

                    <div
                      style={{ height: `${alturaPorcentaje}%` }}
                      className={`w-full max-w-[32px] sm:max-w-[44px] rounded-t-xl transition-all duration-700 ease-out ${
                        esSeleccionado
                          ? "bg-[#14231f] shadow-md -translate-y-1 scale-[1.04]"
                          : "bg-[#4b7c44] group-hover:bg-[#5cb838] group-hover:-translate-y-1"
                      }`}
                    />

                    <span className="text-[10px] sm:text-xs font-semibold text-gray-500">
                      {item.mes}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Componente 2: Estado del sistema con barritas moviéndose en tiempo real */}
        <div className="bg-white rounded-2xl border border-[#e2e8e5] shadow-sm p-4 sm:p-5 flex flex-col justify-between space-y-4 min-w-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-bold text-[#14231f]">
                Estado del sistema
              </h2>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                Tiempo real
              </span>
            </div>

            <div className="space-y-3.5">
              {estadoSistema.map((servicio) => (
                <div key={servicio.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold gap-2">
                    <span className="text-gray-700 truncate">{servicio.label}</span>
                    <span className="text-[#14231f] font-mono transition-all duration-500 shrink-0">
                      {servicio.porcentaje}%
                    </span>
                  </div>
                  <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden p-0.5">
                    <div
                      style={{ width: `${servicio.porcentaje}%` }}
                      className={`h-full rounded-full transition-all duration-700 ease-out ${servicio.barColor}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs gap-2">
            <span className="text-gray-400 font-medium truncate">Servidor: GeoServer WMS</span>
            <span className="font-bold text-[#5cb838] flex items-center gap-1 shrink-0">
              <span className="w-2 h-2 rounded-full bg-[#5cb838] animate-pulse" />
              100% Óptimo
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}