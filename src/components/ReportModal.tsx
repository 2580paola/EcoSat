import React, { useState, useEffect } from "react";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: string;
  onSubmit: (formData: string[]) => void;
}

export function ReportModal({
  isOpen,
  onClose,
  type,
  onSubmit,
}: ReportModalProps) {
  const [campo1, setCampo1] = useState("");
  const [campo2, setCampo2] = useState("");
  const [campo3, setCampo3] = useState("");
  const [campo4, setCampo4] = useState("");

  useEffect(() => {
    if (isOpen) {
      setCampo1("");
      if (type === "parcelas") {
        setCampo2("Aguacate");
        setCampo3("");
        setCampo4("En revisión");
      } else if (type === "usuarios") {
        setCampo2("");
        setCampo3("Técnico");
        setCampo4("");
      } else if (type === "denuncias") {
        setCampo1("Tala ilegal");
        setCampo2("");
        setCampo3("Nueva");
        setCampo4("");
      } else {
        // MONITOREO AMBIENTAL
        setCampo2("Turbidez del agua");
        setCampo3("Normal");
        setCampo4("");
      }
    }
  }, [isOpen, type]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit([campo1, campo2, campo3, campo4]);
  };

  let titulo = "Nuevo Registro";
  let subtitulo = "Completa la información para agregar el registro en el sistema.";
  let botonTexto = "Guardar Registro";

  if (type === "parcelas") {
    titulo = "Registrar nueva parcela";
    subtitulo = "Ingresa los detalles del predio y cultivo en Michoacán.";
    botonTexto = "Guardar Parcela";
  } else if (type === "usuarios") {
    titulo = "Agregar nuevo usuario";
    subtitulo = "Registra un nuevo integrante dentro del sistema EcoSat.";
    botonTexto = "Guardar Usuario";
  } else if (type === "denuncias") {
    titulo = "Nueva denuncia ciudadana";
    subtitulo = "Reporta una anomalía ambiental o tala no autorizada.";
    botonTexto = "Enviar Denuncia";
  } else {
    titulo = "Nuevo punto de monitoreo";
    subtitulo = "Registra una estación o punto de control ambiental.";
    botonTexto = "Guardar Registro";
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-[#e2e8e5] max-h-[90dvh] flex flex-col">
        <div className="p-4 bg-[#14231f] text-white flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <h2 className="font-bold text-base">{titulo}</h2>
            <p className="text-xs text-gray-300">{subtitulo}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-300 hover:text-white text-lg font-bold px-2 cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 sm:p-5 space-y-4 text-xs overflow-y-auto"
        >
          {type === "parcelas" && (
            <>
              <div>
                <label className="block font-bold text-[#14231f] mb-1">
                  Nombre del predio / huerto
                </label>
                <input
                  type="text"
                  required
                  value={campo1}
                  onChange={(e) => setCampo1(e.target.value)}
                  placeholder="Ej. Huerto San Francisco"
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-[#14231f] focus:outline-none focus:border-[#5cb838]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#14231f] mb-1">
                  Tipo de cultivo
                </label>
                <select
                  value={campo2}
                  onChange={(e) => setCampo2(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs font-bold text-gray-700 bg-white focus:outline-none focus:border-[#5cb838]"
                >
                  <option value="Aguacate">🥑 Aguacate</option>
                  <option value="Fresa">🍓 Fresa</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#14231f] mb-1">
                  Municipio
                </label>
                <input
                  type="text"
                  required
                  value={campo3}
                  onChange={(e) => setCampo3(e.target.value)}
                  placeholder="Ej. Uruapan, Zamora, Los Reyes..."
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-[#14231f] focus:outline-none focus:border-[#5cb838]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#14231f] mb-1">
                  Estado inicial
                </label>
                <select
                  value={campo4}
                  onChange={(e) => setCampo4(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs font-bold text-gray-700 bg-white"
                >
                  <option value="En revisión">En revisión</option>
                  <option value="Validada">Validada</option>
                  <option value="Alerta">Alerta</option>
                </select>
              </div>
            </>
          )}

          {type === "usuarios" && (
            <>
              <div>
                <label className="block font-bold text-[#14231f] mb-1">
                  Nombre completo
                </label>
                <input
                  type="text"
                  required
                  value={campo1}
                  onChange={(e) => setCampo1(e.target.value)}
                  placeholder="Ej. Sofía Mendoza"
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-[#14231f] focus:outline-none focus:border-[#5cb838]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#14231f] mb-1">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  required
                  value={campo2}
                  onChange={(e) => setCampo2(e.target.value)}
                  placeholder="Ej. sofia.mendoza@ecosat.mich"
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-[#14231f] focus:outline-none focus:border-[#5cb838]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#14231f] mb-1">
                  Rol asignado
                </label>
                <select
                  value={campo3}
                  onChange={(e) => setCampo3(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs font-bold text-gray-700 bg-white"
                >
                  <option value="Técnico">Técnico</option>
                  <option value="Auditora">Auditora</option>
                  <option value="Analista">Analista</option>
                  <option value="Administrador">Administrador</option>
                </select>
              </div>
            </>
          )}

          {type === "denuncias" && (
            <>
              <div>
                <label className="block font-bold text-[#14231f] mb-1">
                  Categoría de la denuncia
                </label>
                <select
                  value={campo1}
                  onChange={(e) => setCampo1(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs font-bold text-gray-700 bg-white"
                >
                  <option value="Tala ilegal">Tala ilegal</option>
                  <option value="Contaminación hídrica">Contaminación hídrica</option>
                  <option value="Cambio de uso de suelo">Cambio de uso de suelo</option>
                  <option value="Quema no autorizada">Quema no autorizada</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#14231f] mb-1">
                  Ubicación / Municipio
                </label>
                <input
                  type="text"
                  required
                  value={campo2}
                  onChange={(e) => setCampo2(e.target.value)}
                  placeholder="Ej. Uruapan, Michoacán"
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-[#14231f] focus:outline-none focus:border-[#5cb838]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#14231f] mb-1">
                  Estado de atención
                </label>
                <select
                  value={campo3}
                  onChange={(e) => setCampo3(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs font-bold text-gray-700 bg-white"
                >
                  <option value="Nueva">Nueva</option>
                  <option value="En análisis">En análisis</option>
                  <option value="Asignada">Asignada</option>
                </select>
              </div>
            </>
          )}

          {type !== "parcelas" && type !== "usuarios" && type !== "denuncias" && (
            <>
              <div>
                <label className="block font-bold text-[#14231f] mb-1">
                  Ubicación / Sector
                </label>
                <input
                  type="text"
                  required
                  value={campo1}
                  onChange={(e) => setCampo1(e.target.value)}
                  placeholder="Ej. Tlalpujahua Mich, Contepec, Zamora..."
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-[#14231f] focus:outline-none focus:border-[#5cb838]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#14231f] mb-1">
                  Variable Ambiental
                </label>
                <select
                  value={campo2}
                  onChange={(e) => setCampo2(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs font-bold text-gray-700 bg-white focus:outline-none focus:border-[#5cb838]"
                >
                  <option value="Turbidez del agua">💧 Turbidez del agua</option>
                  <option value="Humedad del suelo">🌱 Humedad del suelo</option>
                  <option value="Cobertura vegetal">🌲 Cobertura vegetal</option>
                  <option value="Crecimiento de Clorofila">🍃 Crecimiento de Clorofila</option>
                  <option value="Estrés hídrico">☀️ Estrés hídrico</option>
                  <option value="Incendio">🔥 Incendio</option>
                  <option value="Tala ilegal">🪓 Tala ilegal</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#14231f] mb-1">
                  Estado / Estatus
                </label>
                <select
                  value={campo3}
                  onChange={(e) => setCampo3(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs font-bold text-gray-700 bg-white"
                >
                  <option value="Normal">Normal</option>
                  <option value="Atención">Atención</option>
                  <option value="Crítico">Crítico</option>
                </select>
              </div>
            </>
          )}

          <div className="pt-3 flex flex-col-reverse sm:flex-row justify-end gap-2 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#5cb838] hover:bg-[#4ea22e] text-[#14231f] font-bold transition cursor-pointer"
            >
              {botonTexto}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}