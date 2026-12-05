import { useState } from "react";

export interface MonitorRow {
  id: string;
  ubicacion: string;
  variable: string;
  registro: string;
  estado: string;
}

interface MonitorViewProps {
  monitorRows: MonitorRow[];
  onOpenModal: () => void;
}

function BadgeVariable({ variable }: { variable: string }) {
  const lower = (variable || "").toLowerCase();
  if (lower.includes("incendio") || lower.includes("temperatura")) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">
        🔥 {variable}
      </span>
    );
  }
  if (lower.includes("agua") || lower.includes("turbidez") || lower.includes("humedad")) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">
        💧 {variable}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
      🌿 {variable}
    </span>
  );
}

function BadgeEstadoMonitor({ estado }: { estado: string }) {
  const lower = (estado || "").toLowerCase();
  if (lower.includes("normal") || lower.includes("óptimo") || lower.includes("optimo")) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300 whitespace-nowrap">
        ● {estado}
      </span>
    );
  }
  if (lower.includes("crítico") || lower.includes("critico") || lower.includes("alerta")) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-rose-100 text-rose-800 border border-rose-300 whitespace-nowrap">
        ⛔ {estado}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 whitespace-nowrap">
      ⏳ {estado}
    </span>
  );
}

export function MonitorView({ monitorRows, onOpenModal }: MonitorViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterEstado, setFilterEstado] = useState("Todos");
  const [filterVariable, setFilterVariable] = useState("Todos");

  const variablesDisponibles = Array.from(
    new Set(monitorRows.map((r) => r.variable?.trim()).filter(Boolean))
  );

  const filteredRows = monitorRows.filter((row) => {
    const term = searchTerm.toLowerCase().trim();
    const rowId = (row.id || "").toLowerCase();
    const rowUbicacion = (row.ubicacion || "").toLowerCase();
    const rowVariable = (row.variable || "").toLowerCase();

    const matchesSearch =
      !term ||
      rowId.includes(term) ||
      rowUbicacion.includes(term) ||
      rowVariable.includes(term);

    const matchesEstado =
      filterEstado === "Todos" ||
      row.estado.toLowerCase() === filterEstado.toLowerCase();

    const matchesVariable =
      filterVariable === "Todos" ||
      row.variable.toLowerCase() === filterVariable.toLowerCase();

    return matchesSearch && matchesEstado && matchesVariable;
  });

  const totalRegistros = monitorRows.length;
  const pendientesRevision = monitorRows.filter((r) => {
    const st = (r.estado || "").toLowerCase();
    return !st.includes("normal") && !st.includes("óptimo") && !st.includes("optimo");
  }).length;

  const resueltosEstacion = monitorRows.filter((r) => {
    const st = (r.estado || "").toLowerCase();
    return st.includes("normal") || st.includes("óptimo") || st.includes("optimo");
  }).length;

  return (
    <div className="space-y-6 w-full min-w-0">
      <style>{`
        @keyframes ecosatKpiFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        .ecosat-kpi-1 { animation: ecosatKpiFloat 3.2s ease-in-out infinite; }
        .ecosat-kpi-2 { animation: ecosatKpiFloat 3.6s ease-in-out 0.3s infinite; }
        .ecosat-kpi-3 { animation: ecosatKpiFloat 3.4s ease-in-out 0.6s infinite; }
        .ecosat-kpi-1:hover, .ecosat-kpi-2:hover, .ecosat-kpi-3:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">
            ECO SAT / PLATAFORMA
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14231f] mt-0.5 leading-tight">
            Monitoreo ambiental
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Supervisión satelital y estaciones de control en tiempo real en Michoacán.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenModal}
          className="bg-[#5cb838] hover:bg-[#4ea22e] text-[#14231f] font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-sm flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto md:self-auto shrink-0"
        >
          + Nuevo punto de monitoreo
        </button>
      </div>

      {/* 3 Tarjetas de Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-1 sm:py-2">
        <div
          onClick={() => {
            setFilterEstado("Todos");
            setFilterVariable("Todos");
          }}
          className="ecosat-kpi-1 bg-white p-4 sm:p-5 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between gap-3 min-w-0 transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:rotate-[0.6deg] hover:shadow-xl hover:border-emerald-300 active:scale-[0.97] active:translate-y-0 cursor-pointer group"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-400 uppercase transition-colors group-hover:text-emerald-700 truncate">
              REGISTROS TOTALES
            </p>
            <h3 className="text-2xl font-bold text-[#14231f] mt-1 transition-transform duration-300 group-hover:translate-x-1">
              {totalRegistros}
            </h3>
            <p className="text-xs text-gray-400 font-medium mt-0.5">
              Estaciones activas en red
            </p>
          </div>
          <span className="text-2xl sm:text-3xl p-2.5 sm:p-3 bg-emerald-50 rounded-2xl text-emerald-700 shrink-0 transition-all duration-300 group-hover:scale-125 group-hover:rotate-12 group-hover:shadow-md">
            📡
          </span>
        </div>

        <div
          onClick={() => setFilterEstado("Atención")}
          className="ecosat-kpi-2 bg-white p-4 sm:p-5 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between gap-3 min-w-0 transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:-rotate-[0.6deg] hover:shadow-xl hover:border-amber-300 active:scale-[0.97] active:translate-y-0 cursor-pointer group"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-400 uppercase transition-colors group-hover:text-amber-600 truncate">
              PENDIENTES DE REVISIÓN
            </p>
            <h3 className="text-2xl font-bold text-[#14231f] mt-1 transition-transform duration-300 group-hover:translate-x-1">
              {pendientesRevision}
            </h3>
            <p className="text-xs text-amber-600 font-medium mt-0.5">
              Requieren atención inmediata
            </p>
          </div>
          <span className="text-2xl sm:text-3xl p-2.5 sm:p-3 bg-amber-50 rounded-2xl text-amber-600 shrink-0 transition-all duration-300 group-hover:scale-125 group-hover:-rotate-12 group-hover:shadow-md">
            ⚠️
          </span>
        </div>

        <div
          onClick={() => setFilterEstado("Normal")}
          className="ecosat-kpi-3 bg-white p-4 sm:p-5 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between gap-3 min-w-0 transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:rotate-[0.6deg] hover:shadow-xl hover:border-emerald-300 active:scale-[0.97] active:translate-y-0 cursor-pointer group"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-400 uppercase transition-colors group-hover:text-emerald-700 truncate">
              EN CONDICIÓN NORMAL
            </p>
            <h3 className="text-2xl font-bold text-[#14231f] mt-1 transition-transform duration-300 group-hover:translate-x-1">
              {resueltosEstacion}
            </h3>
            <p className="text-xs text-emerald-700 font-medium mt-0.5">
              Parámetros dentro del rango
            </p>
          </div>
          <span className="text-2xl sm:text-3xl p-2.5 sm:p-3 bg-emerald-50 rounded-2xl text-emerald-700 shrink-0 transition-all duration-300 group-hover:scale-125 group-hover:rotate-12 group-hover:shadow-md">
            🌿
          </span>
        </div>
      </div>

      {/* Buscador y Filtros */}
      <div className="flex flex-col lg:flex-row gap-3 bg-white p-3.5 sm:p-4 rounded-2xl border border-[#e2e8e5] shadow-sm min-w-0">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="🔍 Buscar registros por estación, ubicación o variable..."
          className="flex-1 min-w-0 bg-[#f9fbf9] border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-[#14231f] focus:outline-none focus:border-[#5cb838]"
        />

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="w-full sm:w-auto bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-bold text-gray-700 focus:outline-none focus:border-[#5cb838]"
          >
            <option value="Todos">Estado: Todos</option>
            <option value="Normal">Normal</option>
            <option value="Atención">Atención</option>
            <option value="Crítico">Crítico</option>
          </select>

          <select
            value={filterVariable}
            onChange={(e) => setFilterVariable(e.target.value)}
            className="w-full sm:w-auto bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-bold text-gray-700 focus:outline-none focus:border-[#5cb838]"
          >
            <option value="Todos">Variable: Todas</option>
            {variablesDisponibles.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla de Monitoreo */}
      <div className="bg-white rounded-2xl border border-[#e2e8e5] shadow-sm overflow-hidden min-w-0">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-sm min-w-[600px]">
            <thead className="bg-[#f7faf8] text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
              <tr>
                <th className="py-3 px-4 sm:py-3.5 sm:px-6 font-bold whitespace-nowrap">Estación</th>
                <th className="py-3 px-4 sm:py-3.5 sm:px-6 font-bold">Ubicación</th>
                <th className="py-3 px-4 sm:py-3.5 sm:px-6 font-bold whitespace-nowrap">Variable Ambiental</th>
                <th className="py-3 px-4 sm:py-3.5 sm:px-6 font-bold whitespace-nowrap">Último Registro</th>
                <th className="py-3 px-4 sm:py-3.5 sm:px-6 font-bold whitespace-nowrap">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8e5]">
              {filteredRows.map((row, idx) => (
                <tr key={`${row.id || 'est'}-${idx}`} className="hover:bg-[#f9fbf9] transition-colors">
                  <td className="py-3.5 px-4 sm:py-4 sm:px-6 font-mono text-xs font-bold text-[#14231f] whitespace-nowrap">
                    {row.id}
                  </td>
                  <td className="py-3.5 px-4 sm:py-4 sm:px-6 font-bold text-[#14231f]">
                    {row.ubicacion}
                  </td>
                  <td className="py-3.5 px-4 sm:py-4 sm:px-6 whitespace-nowrap">
                    <BadgeVariable variable={row.variable} />
                  </td>
                  <td className="py-3.5 px-4 sm:py-4 sm:px-6 text-xs text-gray-400 font-medium whitespace-nowrap">
                    {row.registro}
                  </td>
                  <td className="py-3.5 px-4 sm:py-4 sm:px-6 whitespace-nowrap">
                    <BadgeEstadoMonitor estado={row.estado} />
                  </td>
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-400 text-sm">
                    No se encontraron estaciones de monitoreo con los filtros actuales.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}