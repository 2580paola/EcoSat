import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export interface SatelitalRow {
  id: string;
  satelite: string;
  resolucion: string;
  sensor: string;
  fecha_toma: string;
  cobertura_nubes: string;
  imagen_url?: string;
  municipio?: string;
}

const STORAGE_KEY_IMAGENES = "ecosat_imagenes_satelitales_v1";
const EVENTO_IMAGENES_ACTUALIZADAS = "ecosat:imagenes-actualizadas";

export function SatelitalView() {
  const [rows, setRows] = useState<SatelitalRow[]>([]);
  const [selectedImage, setSelectedImage] = useState<SatelitalRow | null>(null);

  useEffect(() => {
    const cargarDatos = async () => {
      let exportadasLocales: SatelitalRow[] = [];
      try {
        const raw = localStorage.getItem(STORAGE_KEY_IMAGENES);
        if (raw) {
          exportadasLocales = JSON.parse(raw) as SatelitalRow[];
        }
      } catch (err) {
        console.error("Error al leer capturas locales:", err);
      }

      let datosSupabase: SatelitalRow[] = [];
      try {
        const { data, error } = await supabase
          .from("imagenes_satelitales")
          .select("*")
          .order("created_at", { ascending: false });

        if (!error && data && data.length > 0) {
          datosSupabase = data as SatelitalRow[];
        }
      } catch (err) {
        console.error("Error al consultar imágenes en Supabase:", err);
      }

      const idsExportadas = new Set(exportadasLocales.map((e) => e.id));
      const supabaseSinDuplicar = datosSupabase.filter((d) => !idsExportadas.has(d.id));

      setRows([...exportadasLocales, ...supabaseSinDuplicar]);
    };

    cargarDatos();

    window.addEventListener(EVENTO_IMAGENES_ACTUALIZADAS, cargarDatos);
    window.addEventListener("storage", cargarDatos);

    return () => {
      window.removeEventListener(EVENTO_IMAGENES_ACTUALIZADAS, cargarDatos);
      window.removeEventListener("storage", cargarDatos);
    };
  }, []);

  const handleEliminarCaptura = (id: string) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_IMAGENES);
      const guardadas: SatelitalRow[] = raw ? (JSON.parse(raw) as SatelitalRow[]) : [];
      const filtradas = guardadas.filter((item) => item.id !== id);
      localStorage.setItem(STORAGE_KEY_IMAGENES, JSON.stringify(filtradas));
    } catch (err) {
      console.error("Error al eliminar captura:", err);
    }

    setRows((prev) => prev.filter((item) => item.id !== id));
    if (selectedImage?.id === id) {
      setSelectedImage(null);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Encabezado */}
      <div className="min-w-0">
        <span className="text-[11px] sm:text-xs font-semibold text-gray-400 tracking-wider block">
          ECO SAT / PLATAFORMA
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#14231f] mt-0.5">
          Catálogo de Imágenes Satelitales
        </h1>
        <p className="text-xs sm:text-sm text-gray-500">
          Mosaicos Sentinel-2 y Landsat 8 con índices NDVI / NDBI y verificación visual.
        </p>
      </div>

      {/* GALERÍA VISUAL DE TARJETAS */}
      {rows.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#e2e8e5] p-6 sm:p-8 text-center text-xs sm:text-sm text-gray-500">
          Aún no hay imágenes exportadas en el catálogo. Ve a{" "}
          <strong className="text-[#14231f]">Mapa interactivo</strong>, elige un polígono y pulsa{" "}
          <strong className="text-[#14231f]">Exportar vista</strong>.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {rows.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-[#e2e8e5] shadow-sm overflow-hidden hover:shadow-md transition flex flex-col min-w-0"
            >
              {/* Contenedor de la Imagen / Miniatura */}
              <div className="relative h-44 sm:h-48 bg-gray-900 group overflow-hidden">
                {item.imagen_url ? (
                  <img
                    src={item.imagen_url}
                    alt={item.satelite}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-95"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-gray-400 px-4 text-center">
                    Sin vista previa disponible
                  </div>
                )}
                <span className="absolute top-3 left-3 max-w-[58%] truncate bg-[#14231f]/85 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                  {item.satelite}
                </span>
                <span className="absolute top-3 right-3 max-w-[35%] truncate bg-emerald-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                  {item.resolucion}
                </span>
              </div>

              {/* Información Técnica */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="min-w-0">
                  <h3 className="font-bold text-[#14231f] text-sm sm:text-base break-words">
                    {item.sensor}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 break-words">
                    Ubicación:{" "}
                    <span className="font-semibold text-gray-700">
                      {item.municipio || "Michoacán"}
                    </span>
                  </p>
                  <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-gray-100 text-xs">
                    <div className="min-w-0">
                      <span className="text-gray-400 block">Fecha Toma</span>
                      <span className="font-medium text-gray-800 truncate block">
                        {item.fecha_toma}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-gray-400 block">Nubes</span>
                      <span className="font-medium text-gray-800 truncate block">
                        {item.cobertura_nubes}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Acciones de Tarjeta */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedImage(item)}
                    className="flex-1 bg-[#5cb838] hover:bg-[#4ea22e] text-[#14231f] font-bold py-2.5 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    🔍 Verificación Visual Ampliada
                  </button>
                  {item.id.startsWith("IMG-") && (
                    <button
                      type="button"
                      onClick={() => handleEliminarCaptura(item.id)}
                      className="px-3 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold py-2.5 rounded-xl text-xs transition cursor-pointer shrink-0"
                      title="Eliminar captura"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL DE INSPECCIÓN VISUAL */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[92dvh]">
            <div className="p-4 bg-[#14231f] text-white flex justify-between items-start sm:items-center gap-3">
              <div className="min-w-0">
                <h2 className="font-bold text-base sm:text-lg break-words">
                  {selectedImage.satelite} - Inspección de Espectro
                </h2>
                <p className="text-xs text-gray-300 break-words">
                  {selectedImage.sensor} | Toma: {selectedImage.fecha_toma}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="text-gray-400 hover:text-white text-xl font-bold px-2 cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="p-3 sm:p-4 bg-gray-900 flex-1 overflow-auto flex items-center justify-center min-h-[240px] sm:min-h-[350px]">
              {selectedImage.imagen_url ? (
                <img
                  src={selectedImage.imagen_url}
                  alt="Vista ampliada"
                  className="max-h-[55dvh] sm:max-h-[60vh] max-w-full w-auto object-contain rounded-lg border border-gray-700 shadow-lg"
                />
              ) : (
                <p className="text-xs text-gray-400">Sin imagen ampliada disponible.</p>
              )}
            </div>

            <div className="p-4 bg-gray-50 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 text-xs text-gray-600 border-t">
              <div className="break-words">
                <strong>Resolución de píxel:</strong> {selectedImage.resolucion} |{" "}
                <strong>Cobertura nubosa:</strong> {selectedImage.cobertura_nubes}
              </div>
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold px-4 py-2 rounded-xl transition cursor-pointer shrink-0"
              >
                Cerrar Inspección
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}