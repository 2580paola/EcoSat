import { useState } from "react";

export interface ParcelaRow {
  codigo: string;
  predio: string;
  cultivo: string;
  municipio: string;
  superficie: string;
  actualizacion: string;
  estado: string;
}

interface ParcelasViewProps {
  rows: ParcelaRow[];
  onOpenModal: () => void;
}

function BadgeEstadoParcela({ estado }: { estado: string }) {
  if (estado === "Validada") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
        ● Validada
      </span>
    );
  }
  if (estado === "En revisión") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
        ⏳ En revisión
      </span>
    );
  }
  if (estado === "Alerta") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-rose-100 text-rose-800 border border-rose-300">
        ⛔ Alerta
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-300">
      ○ {estado}
    </span>
  );
}

export function ParcelasView({ rows, onOpenModal }: ParcelasViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCultivo, setFilterCultivo] = useState<"Todos" | "Aguacate" | "Fresa">("Todos");
  const [filterEstado, setFilterEstado] = useState("Todos");

  const filteredRows = rows.filter((row) => {
    const matchesSearch =
      row.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.predio.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.municipio.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCultivo = filterCultivo === "Todos" || row.cultivo === filterCultivo;
    const matchesEstado = filterEstado === "Todos" || row.estado === filterEstado;

    return matchesSearch && matchesCultivo && matchesEstado;
  });

  const totalParcelas = rows.length;
  const pendientesRevision = rows.filter((r) => r.estado === "En revisión").length;
  const alertasDeforestacion = rows.filter((r) => r.estado === "Alerta").length;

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
            Registro y gestión de parcelas
          </h1>
          <p className="text-sm text-gray-500">
            Georeferenciación, evidencia fotográfica y validación de predios de fresa y aguacate en Michoacán.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenModal}
          className="bg-[#5cb838] hover:bg-[#4ea22e] text-[#14231f] font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          + Registrar parcela
        </button>
      </div>

      {/* 3 Tarjetas de Métricas Dinámicas con animación flotante e interacción */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-2">
        <div
          onClick={() => setFilterEstado("Todos")}
          className="ecosat-kpi-1 bg-white p-5 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:rotate-[0.6deg] hover:shadow-xl hover:border-emerald-300 active:scale-[0.97] active:translate-y-0 cursor-pointer group"
        >
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase transition-colors group-hover:text-emerald-700">
              PARCELAS REGISTRADAS
            </p>
            <h3 className="text-2xl font-bold text-[#14231f] mt-1 transition-transform duration-300 group-hover:translate-x-1">
              {totalParcelas}
            </h3>
            <p className="text-xs text-gray-400 font-medium mt-0.5">
              Datos consolidados
            </p>
          </div>
          <span className="text-3xl p-3 bg-emerald-50 rounded-2xl text-emerald-700 transition-all duration-300 group-hover:scale-125 group-hover:rotate-12 group-hover:shadow-md">
            🥑
          </span>
        </div>

        <div
          onClick={() => setFilterEstado("En revisión")}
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
              Requieren validación remota
            </p>
          </div>
          <span className="text-3xl p-3 bg-amber-50 rounded-2xl text-amber-600 transition-all duration-300 group-hover:scale-125 group-hover:-rotate-12 group-hover:shadow-md">
            ⏳
          </span>
        </div>

        <div
          onClick={() => setFilterEstado("Alerta")}
          className="ecosat-kpi-3 bg-white p-5 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:rotate-[0.6deg] hover:shadow-xl hover:border-rose-300 active:scale-[0.97] active:translate-y-0 cursor-pointer group"
        >
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase transition-colors group-hover:text-rose-500">
              CON ALERTA DEFORESTACIÓN
            </p>
            <h3 className="text-2xl font-bold text-[#14231f] mt-1 transition-transform duration-300 group-hover:translate-x-1">
              {alertasDeforestacion}
            </h3>
            <p className="text-xs text-rose-500 font-medium mt-0.5">
              Prioridad de inspección
            </p>
          </div>
          <span className="text-3xl p-3 bg-rose-50 rounded-2xl text-rose-600 transition-all duration-300 group-hover:scale-125 group-hover:rotate-12 group-hover:shadow-md">
            🚨
          </span>
        </div>
      </div>

      {/* Pestañas de Filtro por Cultivo */}
      <div className="flex items-center gap-2 border-b border-[#e2e8e5] pb-3 flex-wrap">
        <button
          type="button"
          onClick={() => setFilterCultivo("Todos")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            filterCultivo === "Todos"
              ? "bg-[#14231f] text-white shadow-sm"
              : "bg-white text-gray-600 hover:bg-gray-100 border border-[#e2e8e5]"
          }`}
        >
          Todas las parcelas ({rows.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterCultivo("Aguacate")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            filterCultivo === "Aguacate"
              ? "bg-[#5cb838] text-[#14231f] shadow-sm"
              : "bg-white text-gray-600 hover:bg-gray-100 border border-[#e2e8e5]"
          }`}
        >
          🥑 Solo Aguacate ({rows.filter((r) => r.cultivo === "Aguacate").length})
        </button>
        <button
          type="button"
          onClick={() => setFilterCultivo("Fresa")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            filterCultivo === "Fresa"
              ? "bg-[#5cb838] text-[#14231f] shadow-sm"
              : "bg-white text-gray-600 hover:bg-gray-100 border border-[#e2e8e5]"
          }`}
        >
          🍓 Solo Fresa ({rows.filter((r) => r.cultivo === "Fresa").length})
        </button>
      </div>

      {/* Buscador y Filtro de Estado */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-2xl border border-[#e2e8e5] shadow-sm">
        <input
          type="text"
          placeholder="🔍 Buscar por código, predio o municipio..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 bg-[#f9fbf9] border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-[#14231f] focus:outline-none focus:border-[#5cb838]"
        />
        <select
          value={filterEstado}
          onChange={(e) => setFilterEstado(e.target.value)}
          className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-bold text-gray-700 focus:outline-none focus:border-[#5cb838]"
        >
          <option value="Todos">Estado: Todos</option>
          <option value="Validada">Validada</option>
          <option value="En revisión">En revisión</option>
          <option value="Alerta">Alerta</option>
        </select>
      </div>

      {/* Tabla de Parcelas */}
      <div className="bg-white rounded-2xl border border-[#e2e8e5] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f7faf8] text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
              <tr>
                <th className="py-3.5 px-6 font-bold">Código Parcela</th>
                <th className="py-3.5 px-6 font-bold">Nombre del Predio</th>
                <th className="py-3.5 px-6 font-bold">Tipo Cultivo</th>
                <th className="py-3.5 px-6 font-bold">Municipio</th>
                <th className="py-3.5 px-6 font-bold">Superficie</th>
                <th className="py-3.5 px-6 font-bold">Actualización</th>
                <th className="py-3.5 px-6 font-bold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8e5]">
              {filteredRows.map((row) => (
                <tr key={row.codigo} className="hover:bg-[#f9fbf9] transition-colors">
                  <td className="py-4 px-6 font-mono text-xs font-bold text-[#14231f]">
                    {row.codigo}
                  </td>
                  <td className="py-4 px-6 font-bold text-[#14231f]">{row.predio}</td>
                  <td className="py-4 px-6">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                        row.cultivo === "Fresa"
                          ? "bg-rose-50 text-rose-700 border border-rose-200"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      }`}
                    >
                      {row.cultivo === "Fresa" ? "🍓 Fresa" : "🥑 Aguacate"}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-medium text-gray-700">{row.municipio}</td>
                  <td className="py-4 px-6 font-semibold text-gray-800">{row.superficie}</td>
                  <td className="py-4 px-6 text-xs text-gray-400 font-medium">
                    {row.actualizacion}
                  </td>
                  <td className="py-4 px-6">
                    <BadgeEstadoParcela estado={row.estado} />
                  </td>
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-400 text-sm">
                    No se encontraron parcelas que coincidan con los filtros seleccionados.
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