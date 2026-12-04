import { useState, useEffect } from "react";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: string;
  onSubmit: (data: string[]) => void;
}

export function ReportModal({ isOpen, onClose, type, onSubmit }: ReportModalProps) {
  // 1. Estado para Parcelas
  const [predio, setPredio] = useState("");
  const [cultivo, setCultivo] = useState("Aguacate");
  const [municipio, setMunicipio] = useState("Uruapan");
  const [estadoParcela, setEstadoParcela] = useState("En revisión");

  // 2. Estado para Denuncias Ciudadanas
  const [categoriaDenuncia, setCategoriaDenuncia] = useState("Contaminación hídrica");
  const [ubicacionDenuncia, setUbicacionDenuncia] = useState("Uruapan");
  const [estadoDenuncia, setEstadoDenuncia] = useState("Nueva");

  // 3. Estado para Monitoreo Ambiental
  const [ubicacionMonitoreo, setUbicacionMonitoreo] = useState("");
  const [variableMonitoreo, setVariableMonitoreo] = useState("Turbidez del agua");
  const [estadoMonitoreo, setEstadoMonitoreo] = useState("Atención");

  // 4. Estado para Usuarios y Formularios Estándar
  const [campo1, setCampo1] = useState("");
  const [campo2, setCampo2] = useState("");
  const [campo3, setCampo3] = useState("Técnico");

  // Reiniciar valores al abrir el modal
  useEffect(() => {
    if (isOpen) {
      setPredio("");
      setCultivo("Aguacate");
      setMunicipio("Uruapan");
      setEstadoParcela("En revisión");

      setCategoriaDenuncia("Contaminación hídrica");
      setUbicacionDenuncia("Uruapan");
      setEstadoDenuncia("Nueva");

      setUbicacionMonitoreo("");
      setVariableMonitoreo("Turbidez del agua");
      setEstadoMonitoreo("Atención");

      setCampo1("");
      setCampo2("");
      setCampo3("Técnico");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (type === "parcelas") {
      onSubmit([predio, cultivo, municipio, estadoParcela]);
    } else if (type === "denuncias") {
      onSubmit([categoriaDenuncia, ubicacionDenuncia, estadoDenuncia]);
    } else if (type === "monitor") {
      onSubmit([ubicacionMonitoreo, variableMonitoreo, estadoMonitoreo]);
    } else {
      onSubmit([campo1, campo2, campo3]);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 font-bold"
        >
          ✕
        </button>

        <h2 className="text-xl font-bold text-[#14231f] mb-4">
          {type === "parcelas" && "Registrar nueva parcela"}
          {type === "denuncias" && "Registrar nueva denuncia ciudadana"}
          {type === "monitor" && "Nuevo punto de monitoreo"}
          {type !== "parcelas" && type !== "denuncias" && type !== "monitor" && "Nuevo registro"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* SECCIÓN A: PARCELAS */}
          {type === "parcelas" && (
            <>
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Nombre del Predio / Rancho</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Huerto San José"
                  value={predio}
                  onChange={(e) => setPredio(e.target.value)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#5cb838]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Tipo de Cultivo</label>
                <select
                  value={cultivo}
                  onChange={(e) => setCultivo(e.target.value)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#5cb838]"
                >
                  <option value="Aguacate">🥑 Aguacate</option>
                  <option value="Fresa">🍓 Fresa</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Municipio (Ubicación)</label>
                <select
                  value={municipio}
                  onChange={(e) => setMunicipio(e.target.value)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#5cb838]"
                >
                  <option value="Uruapan">Uruapan</option>
                  <option value="Zamora">Zamora</option>
                  <option value="Los Reyes">Los Reyes</option>
                  <option value="Maravatío">Maravatío</option>
                  <option value="Tlalpujahua">Tlalpujahua</option>
                  <option value="Morelia">Morelia</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Estado</label>
                <select
                  value={estadoParcela}
                  onChange={(e) => setEstadoParcela(e.target.value)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#5cb838]"
                >
                  <option value="En revisión">En revisión</option>
                  <option value="Validada">Validada</option>
                  <option value="Alerta">Alerta</option>
                </select>
              </div>
            </>
          )}

          {/* SECCIÓN B: DENUNCIAS CIUDADANAS */}
          {type === "denuncias" && (
            <>
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Categoría del Reporte</label>
                <select
                  value={categoriaDenuncia}
                  onChange={(e) => setCategoriaDenuncia(e.target.value)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#5cb838]"
                >
                  <option value="Contaminación hídrica">Contaminación hídrica</option>
                  <option value="Tala no autorizada">Tala no autorizada</option>
                  <option value="Cambio de uso de suelo">Cambio de uso de suelo</option>
                  <option value="Incendio forestal">Incendio forestal</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Ubicación / Municipio</label>
                <select
                  value={ubicacionDenuncia}
                  onChange={(e) => setUbicacionDenuncia(e.target.value)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#5cb838]"
                >
                  <option value="Uruapan">Uruapan</option>
                  <option value="Zamora">Zamora</option>
                  <option value="Los Reyes">Los Reyes</option>
                  <option value="Maravatío">Maravatío</option>
                  <option value="Tlalpujahua">Tlalpujahua</option>
                  <option value="Morelia">Morelia</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Estado de la Denuncia</label>
                <select
                  value={estadoDenuncia}
                  onChange={(e) => setEstadoDenuncia(e.target.value)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#5cb838]"
                >
                  <option value="Nueva">Nueva</option>
                  <option value="En análisis">En análisis</option>
                  <option value="Asignada">Asignada</option>
                  <option value="Crítico">Crítico</option>
                </select>
              </div>
            </>
          )}

          {/* SECCIÓN C: MONITOREO AMBIENTAL */}
          {type === "monitor" && (
            <>
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Ubicación / Sector</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Río Valle Colín o Mich Zitacuaro"
                  value={ubicacionMonitoreo}
                  onChange={(e) => setUbicacionMonitoreo(e.target.value)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#5cb838]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Variable Ambiental</label>
                <select
                  value={variableMonitoreo}
                  onChange={(e) => setVariableMonitoreo(e.target.value)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#5cb838]"
                >
                  <option value="Turbidez del agua">💧 Turbidez del agua</option>
                  <option value="Tala ilegal">🪓 Tala ilegal</option>
                  <option value="Incendio">🔥 Incendio</option>
                  <option value="Crecimiento de Clorofila">🌿 Crecimiento de Clorofila</option>
                  <option value="Cobertura vegetal">🌿 Cobertura vegetal</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Estado / Estatus</label>
                <select
                  value={estadoMonitoreo}
                  onChange={(e) => setEstadoMonitoreo(e.target.value)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#5cb838]"
                >
                  <option value="Atención">Atención</option>
                  <option value="Normal">Normal</option>
                  <option value="Crítico">Crítico</option>
                </select>
              </div>
            </>
          )}

          {/* SECCIÓN D: OTROS FORMULARIOS (Usuarios, etc.) */}
          {type !== "parcelas" && type !== "denuncias" && type !== "monitor" && (
            <>
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Nombre / Usuario</label>
                <input
                  type="text"
                  required
                  placeholder="Nombre completo"
                  value={campo1}
                  onChange={(e) => setCampo1(e.target.value)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#5cb838]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  placeholder="correo@ecosat.mich"
                  value={campo2}
                  onChange={(e) => setCampo2(e.target.value)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#5cb838]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Rol</label>
                <select
                  value={campo3}
                  onChange={(e) => setCampo3(e.target.value)}
                  className="w-full bg-[#f4f7f5] border border-[#d8e2dc] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#5cb838]"
                >
                  <option value="Técnico">Técnico</option>
                  <option value="Auditora">Auditora</option>
                  <option value="Analista">Analista</option>
                </select>
              </div>
            </>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#d8e2dc] text-gray-600 font-semibold rounded-xl text-sm hover:bg-gray-100 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#5cb838] hover:bg-[#4ea22e] text-[#14231f] font-bold rounded-xl text-sm transition shadow-sm"
            >
              Guardar Registro
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}