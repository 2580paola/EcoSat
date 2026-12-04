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
  const lower = variable.toLowerCase();
  if (lower.includes("incendio") || lower.includes("temperatura")) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
        🔥 {variable}
      </span>
    );
  }
  if (lower.includes("agua") || lower.includes("turbidez") || lower.includes("humedad")) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
        💧 {variable}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
      🌿 {variable}
    </span>
  );
}

function BadgeEstadoMonitor({ estado }: { estado: string }) {
  const lower = estado.toLowerCase();
  if (lower.includes("normal") || lower.includes("óptimo") || lower.includes("optimo")) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
        ● {estado}
      </span>
    );
  }
  if (lower.includes("crítico") || lower.includes("critico") || lower.includes("alerta")) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-rose-100 text-rose-800 border border-rose-300">
        ⛔ {estado}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
      ⏳ {estado}
    </span>
  );
}

export function MonitorView({ monitorRows, onOpenModal }: MonitorViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterEstado, setFilterEstado] = useState("Todos");
  const [filterVariable, setFilterVariable] = useState("Todos");

  const variablesDisponibles = Array.from(
    new Set(monitorRows.map((r) => r.variable).filter(Boolean))
  );

  const filteredRows = monitorRows.filter((row) => {
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !term ||
      row.id.toLowerCase().includes(term) ||
      row.ubicacion.toLowerCase().includes(term) ||
      row.variable.toLowerCase().includes(term);

    const matchesEstado = filterEstado === "Todos" || row.estado === filterEstado;
    const matchesVariable = filterVariable === "Todos" || row.variable === filterVariable;

    return matchesSearch && matchesEstado && matchesVariable;
  });

  const totalRegistros = monitorRows.length;
  const pendientesRevision = monitorRows.filter((r) => {
    const st = r.estado.toLowerCase();
    return st !== "normal" && st !== "óptimo" && st !== "optimo";
  }).length;
  const resueltosEstacion = monitorRows.filter((r) => {
    const st = r.estado.toLowerCase();
    return st === "normal" || st === "óptimo" || st === "optimo";
  }).length;

  return (
    <div className="space-y-6">
      <style>{`
        @keyframes ecosatKpiFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-6px);
          }
        }
        .ecosat-kpi-1 { animation: ecosatKpiFloat 3.2s ease-in-out infinite; }
        .ecosat-kpi-2 { animation: ecosatKpiFloat 3.6s ease-in-out 0.3s infinite; }
        .ecosat-kpi-3 { animation: ecosatKpiFloat 3.4s ease-in-out 0.6s infinite; }
        .ecosat-kpi-1:hover,
        .ecosat-kpi-2:hover,
        .ecosat-kpi-3:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">
            ECO SAT / PLATAFORMA
          </span>
          <h1 className="text-3xl font-bold text-[#14231f] mt-0.5">
            Monitoreo ambiental
          </h1>
          <p className="text-sm text-gray-500">
            Supervisión satelital y estaciones de control en tiempo real en Michoacán.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenModal}
          className="bg-[#5cb838] hover:bg-[#4ea22e] text-[#14231f] font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          + Nuevo punto de monitoreo
        </button>
      </div>

      {/* 3 Tarjetas de Resumen con animación flotante e interacción */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-2">
        <div
          onClick={() => {
            setFilterEstado("Todos");
            setFilterVariable("Todos");
          }}
          className="ecosat-kpi-1 bg-white p-5 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:rotate-[0.6deg] hover:shadow-xl hover:border-emerald-300 active:scale-[0.97] active:translate-y-0 cursor-pointer group"
        >
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase transition-colors group-hover:text-emerald-700">
              REGISTROS TOTALES
            </p>
            <h3 className="text-2xl font-bold text-[#14231f] mt-1 transition-transform duration-300 group-hover:translate-x-1">
              {totalRegistros}
            </h3>
            <p className="text-xs text-gray-400 font-medium mt-0.5">
              Estaciones activas en red
            </p>
          </div>
          <span className="text-3xl p-3 bg-emerald-50 rounded-2xl text-emerald-700 transition-all duration-300 group-hover:scale-125 group-hover:rotate-12 group-hover:shadow-md">
            📡
          </span>
        </div>

        <div
          onClick={() => setFilterEstado("Atención")}
          className="ecosat-kpi-2 bg-white p-5 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:-rotate-[0.6deg] hover:shadow-xl hover:border-amber-300 active:scale-[0.97] active:translate-y-0 cursor-pointer group"
        >
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase transition-colors group-hover:text-amber-600">
              PENDIENTES DE REVISIÓN
            </p>
            <h3 className="text-2xl font-bold text-[#14231f] mt-1 transition-transform duration-300 group-hover:translate-x-1">
              {pendientesRevision}
            </h3>
            <p className="text-xs text-amber-600 font-medium mt-0.5">
              Requieren atención inmediata
            </p>
          </div>
          <span className="text-3xl p-3 bg-amber-50 rounded-2xl text-amber-600 transition-all duration-300 group-hover:scale-125 group-hover:-rotate-12 group-hover:shadow-md">
            ⚠️
          </span>
        </div>

        <div
          onClick={() => setFilterEstado("Normal")}
          className="ecosat-kpi-3 bg-white p-5 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:rotate-[0.6deg] hover:shadow-xl hover:border-emerald-300 active:scale-[0.97] active:translate-y-0 cursor-pointer group"
        >
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase transition-colors group-hover:text-emerald-700">
              EN CONDICIÓN NORMAL
            </p>
            <h3 className="text-2xl font-bold text-[#14231f] mt-1 transition-transform duration-300 group-hover:translate-x-1">
              {resueltosEstacion}
            </h3>
            <p className="text-xs text-emerald-700 font-medium mt-0.5">
              Parámetros dentro del rango
            </p>
          </div>
          <span className="text-3xl p-3 bg-emerald-50 rounded-2xl text-emerald-700 transition-all duration-300 group-hover:scale-125 group-hover:rotate-12 group-hover:shadow-md">
            🌿
          </span>
        </div>
      </div>

      {/* Buscador y Filtros */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-2xl border border-[#e2e8e5] shadow-sm">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="🔍 Buscar registros por estación, ubicación o variable..."
          className="flex-1 bg-[#f9fbf9] border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-[#14231f] focus:outline-none focus:border-[#5cb838]"
        />

        <select
          value={filterEstado}
          onChange={(e) => setFilterEstado(e.target.value)}
          className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-bold text-gray-700 focus:outline-none focus:border-[#5cb838]"
        >
          <option value="Todos">Estado: Todos</option>
          <option value="Normal">Normal</option>
          <option value="Atención">Atención</option>
          <option value="Crítico">Crítico</option>
        </select>

        <select
          value={filterVariable}
          onChange={(e) => setFilterVariable(e.target.value)}
          className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-bold text-gray-700 focus:outline-none focus:border-[#5cb838]"
        >
          <option value="Todos">Variable: Todas</option>
          {variablesDisponibles.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </div>

      {/* Tabla de Monitoreo */}
      <div className="bg-white rounded-2xl border border-[#e2e8e5] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f7faf8] text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
              <tr>
                <th className="py-3.5 px-6 font-bold">Estación</th>
                <th className="py-3.5 px-6 font-bold">Ubicación</th>
                <th className="py-3.5 px-6 font-bold">Variable Ambiental</th>
                <th className="py-3.5 px-6 font-bold">Último Registro</th>
                <th className="py-3.5 px-6 font-bold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8e5]">
              {filteredRows.map((row) => (
                <tr key={`${row.id}-${row.ubicacion}`} className="hover:bg-[#f9fbf9] transition-colors">
                  <td className="py-4 px-6 font-mono text-xs font-bold text-[#14231f]">
                    {row.id}
                  </td>
                  <td className="py-4 px-6 font-bold text-[#14231f]">{row.ubicacion}</td>
                  <td className="py-4 px-6">
                    <BadgeVariable variable={row.variable} />
                  </td>
                  <td className="py-4 px-6 text-xs text-gray-400 font-medium">{row.registro}</td>
                  <td className="py-4 px-6">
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