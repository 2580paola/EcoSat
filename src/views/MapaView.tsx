import React, { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Polygon, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { supabase } from "../lib/supabase";

const ZOOM_MINIMO_DIBUJO = 15;

type CultivoZona = "AGUACATE" | "FRESA" | "BOSQUE";
type PrioridadZona = "ALTA" | "MEDIA" | "ESTÁNDAR";

interface ZonaMichoacan {
  id: string;
  nombre: string;
  municipio: string;
  cultivo: CultivoZona;
  prioridad: PrioridadZona;
  coords: [number, number];
  zoomDestino: number;
  descripcion: string;
}

const ZONAS_MICHOACAN: ZonaMichoacan[] = [
  {
    id: "URU-AGU-01",
    nombre: "Franja Aguacatera Uruapan Norte",
    municipio: "Uruapan",
    cultivo: "AGUACATE",
    prioridad: "ALTA",
    coords: [19.422, -102.058],
    zoomDestino: 15,
    descripcion: "Alta densidad de huertas de aguacate en transición con ladera forestal; prioridad alta de auditoría.",
  },
  {
    id: "URU-AGU-02",
    nombre: "Sector Este · Rancho El Fresno (Uruapan)",
    municipio: "Uruapan",
    cultivo: "AGUACATE",
    prioridad: "MEDIA",
    coords: [19.431, -102.034],
    zoomDestino: 15,
    descripcion: "Parcelas productivas de aguacate bajo vigilancia por estrés hídrico y cambios de cobertura.",
  },
  {
    id: "ZAM-FRE-01",
    nombre: "Valle de Zamora · Corredor Fresero",
    municipio: "Zamora",
    cultivo: "FRESA",
    prioridad: "ALTA",
    coords: [19.985, -102.284],
    zoomDestino: 15,
    descripcion: "Zona agrícola intensiva de fresa y berries; prioridad alta para monitoreo hídrico y uso de suelo.",
  },
  {
    id: "LRE-FRE-01",
    nombre: "Zona Fresera Los Reyes",
    municipio: "Los Reyes",
    cultivo: "FRESA",
    prioridad: "ALTA",
    coords: [19.589, -102.473],
    zoomDestino: 15,
    descripcion: "Corredor de producción de fresa y zarzamora en la región de Los Reyes con alta demanda de agua.",
  },
  {
    id: "MAR-FRE-01",
    nombre: "Sector Agrícola y Fresero Maravatío",
    municipio: "Maravatío",
    cultivo: "FRESA",
    prioridad: "MEDIA",
    coords: [19.893, -100.443],
    zoomDestino: 15,
    descripcion: "Parcelas de fresa y cultivos de riego en el oriente michoacano con seguimiento de cobertura.",
  },
  {
    id: "MOR-AGU-01",
    nombre: "Lomerío Sur / Periferia Aguacatera Morelia",
    municipio: "Morelia",
    cultivo: "AGUACATE",
    prioridad: "MEDIA",
    coords: [19.655, -101.215],
    zoomDestino: 15,
    descripcion: "Zona de transición agroforestal y expansión de huertos hacia el sur de Morelia.",
  },
];

const iconoZonaBuscada = L.divIcon({
  className: "ecosat-pin-busqueda",
  html: `<div style="background:#14231f;color:#ffffff;border:2px solid #5cb838;border-radius:9999px;padding:4px 8px;font-size:11px;font-weight:800;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,0.35);">📍 Objetivo</div>`,
  iconSize: [76, 26],
  iconAnchor: [38, 13],
});

function MapController({
  targetView,
}: {
  targetView: { center: [number, number]; zoom: number; seq: number } | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (targetView) {
      map.setView(targetView.center, targetView.zoom);
    }
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 180);
    return () => clearTimeout(timer);
  }, [map, targetView]);

  useEffect(() => {
    const container = map.getContainer();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);

  return null;
}

function DrawController({
  isDrawing,
  minZoom,
  onAddPoint,
  onZoomChange,
}: {
  isDrawing: boolean;
  minZoom: number;
  onAddPoint: (latlng: [number, number]) => void;
  onZoomChange: (zoom: number) => void;
}) {
  const map = useMapEvents({
    zoomend() {
      onZoomChange(map.getZoom());
    },
    click(e) {
      if (isDrawing && map.getZoom() >= minZoom) {
        onAddPoint([e.latlng.lat, e.latlng.lng]);
      }
    },
  });

  useEffect(() => {
    onZoomChange(map.getZoom());
  }, [map, onZoomChange]);

  return null;
}

type NivelAlerta = "ALTO" | "MEDIO" | "NORMAL";
type TipoEntornoZona = "BOSCOSA" | "AGRICOLA" | "EXTERNA";

interface InfoZonaDetallada {
  zona: string;
  dentroAreaTrabajo: boolean;
  tipoEntorno: TipoEntornoZona;
  detalleEcologico: string;
}

interface AnalisisPoligono {
  nombre: string;
  zona: string;
  periodo: string;
  tipo: string;
  areaAfectada: string;
  cambioDetectado: string;
  nivel: NivelAlerta;
  imagen2024: string;
  imagen2026: string;
  ndvi2024: string;
  ndvi2026: string;
  estadoFormal: string;
}

interface PoligonoUsuario {
  id: string;
  coords: [number, number][];
  nombre: string;
  zona: string;
  dentroAreaTrabajo: boolean;
  hectareas: number;
  nivel: NivelAlerta;
}

interface OpcionExportacion {
  id: string;
  titulo: string;
  zona: string;
  hectareas: string;
  nivel: NivelAlerta;
  coords: [number, number][];
  origen: "Usuario" | "Alerta GIS";
}

const STORAGE_KEY_POLIGONOS = "ecosat_user_polygons_v1";
const STORAGE_KEY_IMAGENES = "ecosat_imagenes_satelitales_v1";
export const EVENTO_IMAGENES_ACTUALIZADAS = "ecosat:imagenes-actualizadas";

function calcularHectareas(coords: [number, number][]): number {
  if (coords.length < 3) return 0;
  const radioTierra = 6378137;
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  let area = 0;
  for (let i = 0; i < coords.length; i++) {
    const [lat1, lng1] = coords[i];
    const [lat2, lng2] = coords[(i + 1) % coords.length];
    area +=
      toRad(lng2 - lng1) *
      (2 + Math.sin(toRad(lat1)) + Math.sin(toRad(lat2)));
  }

  const m2 = Math.abs((area * radioTierra * radioTierra) / 2);
  return Number((m2 / 10000).toFixed(2));
}

function detectarZonaAutomatica(coords: [number, number][]): InfoZonaDetallada {
  if (!coords || coords.length === 0) {
    return {
      zona: "Uruapan - Área de Trabajo Activa",
      dentroAreaTrabajo: true,
      tipoEntorno: "AGRICOLA",
      detalleEcologico: "Zona agroforestal de aguacate y transición con parcelas monitoreadas",
    };
  }

  const suma = coords.reduce(
    (acc, [lat, lng]) => [acc[0] + lat, acc[1] + lng],
    [0, 0]
  );
  const lat = suma[0] / coords.length;
  const lng = suma[1] / coords.length;

  // Valle de Zamora (fresa y berries)
  if (lat >= 19.93 && lat <= 20.04 && lng >= -102.36 && lng <= -102.21) {
    return {
      zona: "Valle de Zamora · Zona Fresera (Michoacán)",
      dentroAreaTrabajo: true,
      tipoEntorno: "AGRICOLA",
      detalleEcologico: "Producción intensiva de fresa y cultivos de riego en valle agrícola",
    };
  }

  // Los Reyes (fresa y zarzamora)
  if (lat >= 19.53 && lat <= 19.65 && lng >= -102.54 && lng <= -102.41) {
    return {
      zona: "Los Reyes · Corredor de Fresa (Michoacán)",
      dentroAreaTrabajo: true,
      tipoEntorno: "AGRICOLA",
      detalleEcologico: "Zona de fresa y berries con alta vigilancia hídrica y de cobertura",
    };
  }

  // Maravatío (fresa y riego)
  if (lat >= 19.83 && lat <= 19.95 && lng >= -100.52 && lng <= -100.38) {
    return {
      zona: "Maravatío · Sector Fresero (Michoacán)",
      dentroAreaTrabajo: true,
      tipoEntorno: "AGRICOLA",
      detalleEcologico: "Parcelas de fresa y transición agrícola en el oriente de Michoacán",
    };
  }

  // Morelia sur (aguacate / transición)
  if (lat >= 19.60 && lat <= 19.72 && lng >= -101.28 && lng <= -101.14) {
    return {
      zona: "Morelia Sur · Zona Aguacatera (Michoacán)",
      dentroAreaTrabajo: true,
      tipoEntorno: "AGRICOLA",
      detalleEcologico: "Franja de transición agroforestal y huertos de aguacate en Morelia",
    };
  }

  // Sector norte / boscoso de Uruapan
  if (lat >= 19.42 && lat <= 19.46 && lng >= -102.09 && lng <= -102.02) {
    return {
      zona: "Zona Boscosa Norte · Uruapan",
      dentroAreaTrabajo: true,
      tipoEntorno: "BOSCOSA",
      detalleEcologico: "Cobertura forestal de pino-encino y ladera de conservación",
    };
  }

  // Área general de Uruapan / zona aguacatera y de monitoreo
  if (lat >= 19.38 && lat < 19.42 && lng >= -102.09 && lng <= -102.01) {
    return {
      zona: "Uruapan - Área de Trabajo Activa (Aguacate)",
      dentroAreaTrabajo: true,
      tipoEntorno: "AGRICOLA",
      detalleEcologico: "Zona agroforestal de aguacate y transición con parcelas monitoreadas",
    };
  }

  // Meseta Purépecha (zona serrana / periférica)
  if (lat >= 19.30 && lat <= 19.55 && lng >= -102.25 && lng <= -101.95) {
    return {
      zona: "Meseta Purépecha (Zona Periférica)",
      dentroAreaTrabajo: false,
      tipoEntorno: "BOSCOSA",
      detalleEcologico: "Entorno serrano de bosque templado fuera de tu área activa",
    };
  }

  return {
    zona: `Zona Externa Michoacán (${lat.toFixed(3)}, ${lng.toFixed(3)})`,
    dentroAreaTrabajo: false,
    tipoEntorno: "EXTERNA",
    detalleEcologico: "Sector fuera del área de trabajo configurada",
  };
}

function obtenerFraseCondicionZona(
  infoZona: InfoZonaDetallada,
  nivel: NivelAlerta
): { badge: string; frase: string; acento: string } {
  if (infoZona.dentroAreaTrabajo && infoZona.tipoEntorno === "AGRICOLA" && nivel !== "ALTO") {
    return {
      badge: "BUENA ZONA DE TRABAJO",
      frase: "Condición favorable: buena zona de trabajo con cobertura y monitoreo activo.",
      acento: "#4ade80",
    };
  }

  if (infoZona.dentroAreaTrabajo && infoZona.tipoEntorno === "BOSCOSA") {
    return {
      badge: "ZONA BOSCOSA PROTEGIDA",
      frase: "Condición de conservación: zona boscosa de alto valor ambiental en tu área.",
      acento: "#34d399",
    };
  }

  if (!infoZona.dentroAreaTrabajo) {
    return {
      badge: "FUERA DE ÁREA PRIORITARIA",
      frase: "Condición de alerta: sector fuera de tu área de trabajo, requiere validación.",
      acento: "#fbbf24",
    };
  }

  return {
    badge: "REVISIÓN RECOMENDADA",
    frase: "Condición de seguimiento: se sugiere verificar cambios en la cobertura del terreno.",
    acento: "#fb7185",
  };
}

function generarImagenPoligonoEnZona(opcion: OpcionExportacion): string {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext("2d");

  if (!ctx) return "";

  const infoZona = detectarZonaAutomatica(opcion.coords);
  const condicion = obtenerFraseCondicionZona(infoZona, opcion.nivel);

  const grad = ctx.createLinearGradient(0, 0, 960, 540);
  grad.addColorStop(0, "#0b1713");
  grad.addColorStop(0.5, "#132920");
  grad.addColorStop(1, "#0d1b16");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 960, 540);

  ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
  ctx.fillRect(36, 22, 888, 66);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 22, 888, 66);

  ctx.fillStyle = condicion.acento;
  ctx.font = "bold 12px sans-serif";
  ctx.fillText(`ECOSAT MICHOACÁN · ${infoZona.zona.toUpperCase()}`, 54, 45);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText(opcion.titulo, 54, 73);

  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.fillRect(640, 36, 268, 38);
  ctx.strokeStyle = condicion.acento;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(640, 36, 268, 38);

  ctx.fillStyle = condicion.acento;
  ctx.font = "bold 12px sans-serif";
  ctx.fillText(condicion.badge, 656, 60);

  const visorX = 36;
  const visorY = 102;
  const visorW = 888;
  const visorH = 305;

  ctx.save();
  ctx.beginPath();
  ctx.rect(visorX, visorY, visorW, visorH);
  ctx.clip();

  if (infoZona.tipoEntorno === "BOSCOSA") {
    ctx.fillStyle = "#122b1d";
    ctx.fillRect(visorX, visorY, visorW, visorH);

    const arboles = [
      [95, 140, 34], [145, 125, 28], [200, 150, 36], [265, 132, 30],
      [755, 142, 35], [815, 128, 32], [870, 160, 38], [115, 345, 34],
      [180, 365, 40], [775, 355, 36], [845, 338, 32], [490, 125, 26],
      [545, 140, 30], [455, 370, 28], [600, 368, 32],
    ];
    arboles.forEach(([ax, ay, ar], idx) => {
      ctx.fillStyle = idx % 2 === 0 ? "rgba(74, 222, 128, 0.16)" : "rgba(22, 163, 74, 0.22)";
      ctx.beginPath();
      ctx.arc(ax, ay, ar, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (infoZona.tipoEntorno === "AGRICOLA") {
    ctx.fillStyle = "#192914";
    ctx.fillRect(visorX, visorY, visorW, visorH);

    ctx.strokeStyle = "rgba(163, 230, 53, 0.15)";
    ctx.lineWidth = 2;
    for (let y = visorY + 18; y < visorY + visorH; y += 24) {
      ctx.beginPath();
      ctx.moveTo(visorX, y);
      ctx.lineTo(visorX + visorW, y);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = "#19222b";
    ctx.fillRect(visorX, visorY, visorW, visorH);
  }

  ctx.strokeStyle = "rgba(255, 255, 255, 0.07)";
  ctx.lineWidth = 1;
  for (let x = visorX; x <= visorX + visorW; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x, visorY);
    ctx.lineTo(x, visorY + visorH);
    ctx.stroke();
  }
  for (let y = visorY; y <= visorY + visorH; y += 44) {
    ctx.beginPath();
    ctx.moveTo(visorX, y);
    ctx.lineTo(visorX + visorW, y);
    ctx.stroke();
  }

  if (opcion.coords.length >= 3) {
    const lats = opcion.coords.map((c) => c[0]);
    const lngs = opcion.coords.map((c) => c[1]);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const spanLat = Math.max(maxLat - minLat, 0.002);
    const spanLng = Math.max(maxLng - minLng, 0.002);

    const puntosCanvas = opcion.coords.map(([lat, lng]) => {
      const normX = (lng - minLng) / spanLng;
      const normY = 1 - (lat - minLat) / spanLat;
      const px = visorX + 145 + normX * (visorW - 290);
      const py = visorY + 48 + normY * (visorH - 96);
      return [px, py] as [number, number];
    });

    const colorBorde =
      opcion.nivel === "ALTO"
        ? "#fb7185"
        : opcion.nivel === "MEDIO"
        ? "#fbbf24"
        : "#4ade80";
    const colorRelleno =
      opcion.nivel === "ALTO"
        ? "rgba(244, 63, 94, 0.34)"
        : opcion.nivel === "MEDIO"
        ? "rgba(245, 158, 11, 0.34)"
        : "rgba(74, 222, 128, 0.34)";

    ctx.fillStyle = colorRelleno;
    ctx.strokeStyle = colorBorde;
    ctx.lineWidth = 3.5;

    ctx.beginPath();
    puntosCanvas.forEach(([px, py], idx) => {
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    puntosCanvas.forEach(([px, py], idx) => {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText(`V${idx + 1}`, px + 8, py - 6);
    });

    const cLat = (lats.reduce((a, b) => a + b, 0) / lats.length).toFixed(4);
    const cLng = (lngs.reduce((a, b) => a + b, 0) / lngs.length).toFixed(4);

    ctx.fillStyle = "rgba(11, 23, 19, 0.78)";
    ctx.fillRect(visorX, visorY + visorH - 30, visorW, 30);

    ctx.fillStyle = "#ecfdf5";
    ctx.font = "12px monospace";
    ctx.fillText(
      `Centroide: ${cLat}, ${cLng} · Vértices: ${opcion.coords.length} · Entorno: ${infoZona.tipoEntorno}`,
      visorX + 16,
      visorY + visorH - 11
    );
  }

  ctx.restore();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(visorX, visorY, visorW, visorH);

  ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
  ctx.fillRect(36, 421, 888, 96);
  ctx.strokeStyle = condicion.acento;
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 421, 888, 96);

  ctx.fillStyle = condicion.acento;
  ctx.font = "bold 16px sans-serif";
  ctx.fillText(condicion.frase, 54, 451);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "14px sans-serif";
  ctx.fillText(infoZona.detalleEcologico, 54, 478);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "13px sans-serif";
  ctx.fillText(
    `Zona: ${opcion.zona} · Superficie: ${opcion.hectareas} · Nivel: ${opcion.nivel}`,
    54,
    503
  );

  return canvas.toDataURL("image/png");
}

export function MapaView() {
  const initialCenter: [number, number] = [19.418, -102.055];
  const initialZoom = 13;

  const [targetView, setTargetView] = useState<{
    center: [number, number];
    zoom: number;
    seq: number;
  } | null>(null);
  const [currentZoom, setCurrentZoom] = useState<number>(initialZoom);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);

  // Buscador de zonas de fresa y aguacate en Michoacán
  const [busquedaZona, setBusquedaZona] = useState("");
  const [filtroCultivo, setFiltroCultivo] = useState<"TODOS" | CultivoZona>("TODOS");
  const [zonaActivaMichoacan, setZonaActivaMichoacan] = useState<ZonaMichoacan | null>(null);

  const zonasFiltradas = useMemo(() => {
    const term = busquedaZona.trim().toLowerCase();
    return ZONAS_MICHOACAN.filter((z) => {
      const coincideCultivo = filtroCultivo === "TODOS" || z.cultivo === filtroCultivo;
      const coincideTexto =
        !term ||
        z.nombre.toLowerCase().includes(term) ||
        z.municipio.toLowerCase().includes(term) ||
        z.cultivo.toLowerCase().includes(term) ||
        z.prioridad.toLowerCase().includes(term);
      return coincideCultivo && coincideTexto;
    });
  }, [busquedaZona, filtroCultivo]);

  const irAZonaMichoacan = (zona: ZonaMichoacan) => {
    setZonaActivaMichoacan(zona);
    setTargetView((prev) => ({
      center: zona.coords,
      zoom: zona.zoomDestino,
      seq: (prev?.seq ?? 0) + 1,
    }));

    const nivelDerivado: NivelAlerta =
      zona.prioridad === "ALTA" ? "ALTO" : zona.prioridad === "MEDIA" ? "MEDIO" : "NORMAL";

    setPoligonoSeleccionado({
      nombre: `${zona.nombre} (${zona.cultivo})`,
      zona: `${zona.municipio}, Michoacán · Prioridad ${zona.prioridad}`,
      periodo: "2024 → 2026",
      tipo: `AGRICOLA · Cultivo de ${zona.cultivo === "AGUACATE" ? "Aguacate" : "Fresa"}`,
      areaAfectada: "Zona objetivo",
      cambioDetectado: zona.descripcion,
      nivel: nivelDerivado,
      imagen2024: `Sentinel-2B Referencia · ${zona.municipio}`,
      imagen2026: `Sentinel-2A Inspección · ${zona.cultivo}`,
      ndvi2024: "0.72 (Referencia)",
      ndvi2026: zona.prioridad === "ALTA" ? "0.44 (Prioridad Alta)" : "0.61 (Seguimiento)",
      estadoFormal: `Ubicación de prioridad ${zona.prioridad} para cultivo de ${zona.cultivo.toLowerCase()} en ${zona.municipio}.`,
    });
  };

  const handleBuscarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (zonasFiltradas.length > 0) {
      irAZonaMichoacan(zonasFiltradas[0]);
    }
  };

  const [capasVisibles, setCapasVisibles] = useState({
    alertas: true,
    estaciones: true,
    cobertura: true,
    humedales: true,
    limites: true,
  });

  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<[number, number][]>([]);

  const [userPolygons, setUserPolygons] = useState<PoligonoUsuario[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_POLIGONOS);
      return saved ? (JSON.parse(saved) as PoligonoUsuario[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_POLIGONOS, JSON.stringify(userPolygons));
    } catch (err) {
      console.error("Error al guardar en localStorage:", err);
    }
  }, [userPolygons]);

  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [nombreEdit, setNombreEdit] = useState("");
  const [nivelEdit, setNivelEdit] = useState<NivelAlerta>("MEDIO");

  const [modalExportarAbierto, setModalExportarAbierto] = useState(false);
  const [opcionExportarId, setOpcionExportarId] = useState<string>("");

  const poligonoCriticoCoords: [number, number][] = [
    [19.418, -102.065],
    [19.422, -102.060],
    [19.419, -102.052],
    [19.415, -102.058],
  ];

  const poligonoAtencionCoords: [number, number][] = [
    [19.430, -102.040],
    [19.435, -102.035],
    [19.432, -102.028],
    [19.427, -102.033],
  ];

  const humedalesCoords: [number, number][] = [
    [19.400, -102.080],
    [19.410, -102.075],
    [19.405, -102.065],
    [19.395, -102.070],
  ];

  const limitesComunalesCoords: [number, number][] = [
    [19.445, -102.085],
    [19.455, -102.050],
    [19.435, -102.015],
    [19.415, -102.025],
  ];

  const estacionesData = [
    { id: "EST-043", coords: [19.416, -102.050] as [number, number], nombre: "Estación Uruapan Norte", estado: "Crítico" },
    { id: "EST-099", coords: [19.428, -102.045] as [number, number], nombre: "Estación San José", estado: "Atención" },
    { id: "EST-030", coords: [19.408, -102.042] as [number, number], nombre: "Estación Los Reyes", estado: "Normal" },
  ];

  const [poligonoSeleccionado, setPoligonoSeleccionado] = useState<AnalisisPoligono | null>({
    nombre: "Polígono Crítico (8.4 ha)",
    zona: "Comunidad X - Sector Norte (Uruapan) · Tu área de trabajo",
    periodo: "2024 → 2026",
    tipo: "BOSCOSA · Cambio de cobertura vegetal",
    areaAfectada: "8.4 ha",
    cambioDetectado: "Pérdida severa de biomasa por tala no autorizada en ladera de conservación",
    nivel: "ALTO",
    imagen2024: "Sentinel-2B NDVI (0.78 - Cobertura Densa)",
    imagen2026: "Sentinel-2A NDVI (0.31 - Deforestación Detectada)",
    ndvi2024: "0.78 (Óptimo)",
    ndvi2026: "0.31 (Alerta)",
    estadoFormal: "Prioridad de Inspección en Campo",
  });

  const puedeAgregarPuntos = currentZoom >= ZOOM_MINIMO_DIBUJO;

  const opcionesDisponiblesParaExportar: OpcionExportacion[] = [
    ...userPolygons.map((p) => ({
      id: p.id,
      titulo: p.nombre,
      zona: `${p.zona} · ${p.dentroAreaTrabajo ? "Tu área de trabajo" : "Fuera de tu área de trabajo"}`,
      hectareas: `${p.hectareas} ha`,
      nivel: p.nivel,
      coords: p.coords,
      origen: "Usuario" as const,
    })),
    {
      id: "ALERTA-CRITICO",
      titulo: "Polígono Crítico (8.4 ha)",
      zona: "Comunidad X - Sector Norte (Uruapan) · Tu área de trabajo",
      hectareas: "8.4 ha",
      nivel: "ALTO",
      coords: poligonoCriticoCoords,
      origen: "Alerta GIS",
    },
    {
      id: "ALERTA-ATENCION",
      titulo: "Polígono Atención (4.2 ha)",
      zona: "Sector Este - Rancho El Fresno · Tu área de trabajo",
      hectareas: "4.2 ha",
      nivel: "MEDIO",
      coords: poligonoAtencionCoords,
      origen: "Alerta GIS",
    },
  ];

  const abrirModalExportacion = () => {
    const porDefecto =
      opcionesDisponiblesParaExportar.find((o) => o.titulo === poligonoSeleccionado?.nombre)?.id ||
      opcionesDisponiblesParaExportar[0]?.id ||
      "";
    setOpcionExportarId(porDefecto);
    setModalExportarAbierto(true);
  };

  const confirmarYExportarPoligono = () => {
    const seleccionada =
      opcionesDisponiblesParaExportar.find((o) => o.id === opcionExportarId) ||
      opcionesDisponiblesParaExportar[0];

    if (!seleccionada) return;

    const infoZona = detectarZonaAutomatica(seleccionada.coords);
    const condicion = obtenerFraseCondicionZona(infoZona, seleccionada.nivel);
    const idImg = `IMG-${Date.now().toString().slice(-5)}`;
    const dataUrl = generarImagenPoligonoEnZona(seleccionada);

    const nuevaTarjetaSatelital = {
      id: idImg,
      satelite: `${seleccionada.titulo} (${idImg})`,
      resolucion: seleccionada.hectareas,
      sensor: `${condicion.badge} · ${seleccionada.titulo}`,
      fecha_toma: new Date().toLocaleDateString("es-MX"),
      cobertura_nubes: "0.0 %",
      municipio: `${seleccionada.zona} — ${condicion.frase}`,
      imagen_url: dataUrl,
    };

    try {
      const prevGuardadas = JSON.parse(localStorage.getItem(STORAGE_KEY_IMAGENES) || "[]");
      localStorage.setItem(
        STORAGE_KEY_IMAGENES,
        JSON.stringify([nuevaTarjetaSatelital, ...prevGuardadas])
      );
      window.dispatchEvent(new Event(EVENTO_IMAGENES_ACTUALIZADAS));
    } catch (err) {
      console.error("Error al guardar captura satelital:", err);
    }

    if (dataUrl) {
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `${seleccionada.id.toLowerCase()}-${idImg.toLowerCase()}.png`;
      link.click();
    }

    setModalExportarAbierto(false);
  };

  const construirAnalisisDesdeUsuario = (poly: PoligonoUsuario): AnalisisPoligono => {
    const infoZona = detectarZonaAutomatica(poly.coords);
    const esNormal = poly.nivel === "NORMAL";
    const esMedio = poly.nivel === "MEDIO";

    return {
      nombre: poly.nombre,
      zona: `${poly.zona} · ${poly.dentroAreaTrabajo ? "Tu área de trabajo" : "Fuera de tu área de trabajo"}`,
      periodo: "2024 → 2026",
      tipo: `${infoZona.tipoEntorno} · ${poly.dentroAreaTrabajo ? "Monitoreo en área asignada" : "Alerta fuera de jurisdicción"}`,
      areaAfectada: `${poly.hectareas} ha`,
      cambioDetectado: `${infoZona.detalleEcologico} (Análisis multitemporal automatizado)`,
      nivel: poly.nivel,
      imagen2024: "Sentinel-2B Multi-espectral (Base 2024)",
      imagen2026: `Sentinel-2A Teledetección (${poly.hectareas} ha evaluadas)`,
      ndvi2024: esNormal ? "0.74 (Vigoroso)" : esMedio ? "0.62 (Estable)" : "0.55 (Estrés)",
      ndvi2026: esNormal ? "0.72 (Conservado)" : esMedio ? "0.48 (Modificación Leve)" : "0.29 (Alteración Fuerte)",
      estadoFormal: poly.dentroAreaTrabajo
        ? esNormal
          ? "Área bajo parámetros óptimos de conservación"
          : "Requiere verificación técnica regular"
        : "Registro externo a la jurisdicción estándar",
    };
  };

  const toggleCapa = (capa: keyof typeof capasVisibles) => {
    setCapasVisibles((prev) => ({ ...prev, [capa]: !prev[capa] }));
  };

  const handleResetView = () => {
    setZonaActivaMichoacan(null);
    setTargetView((prev) => ({
      center: initialCenter,
      zoom: initialZoom,
      seq: (prev?.seq ?? 0) + 1,
    }));
  };

  const handleAddPoint = (latlng: [number, number]) => {
    setCurrentPoints((prev) => [...prev, latlng]);
  };

  const handleFinishDrawing = async () => {
    if (currentPoints.length >= 3) {
      const nuevoId = `POL-${Date.now().toString().slice(-4)}`;
      const hectareas = calcularHectareas(currentPoints);
      const { zona, dentroAreaTrabajo } = detectarZonaAutomatica(currentPoints);
      const nivelAutomatico: NivelAlerta = !dentroAreaTrabajo
        ? "ALTO"
        : hectareas >= 5
        ? "MEDIO"
        : "NORMAL";

      const nuevoPoligono: PoligonoUsuario = {
        id: nuevoId,
        coords: currentPoints,
        nombre: `Polígono ${userPolygons.length + 1} (${nuevoId})`,
        zona,
        dentroAreaTrabajo,
        hectareas,
        nivel: nivelAutomatico,
      };

      setUserPolygons((prev) => [...prev, nuevoPoligono]);
      setPoligonoSeleccionado(construirAnalisisDesdeUsuario(nuevoPoligono));

      try {
        await supabase.from("parcelas").insert([
          {
            nombre: nuevoPoligono.nombre,
            hectareas: nuevoPoligono.hectareas,
            nivel_alerta: nuevoPoligono.nivel,
          },
        ]);
      } catch (e) {
        console.warn("Información guardada localmente. Error al sincronizar con Supabase:", e);
      }
    }
    setCurrentPoints([]);
    setIsDrawingMode(false);
  };

  const handleCancelDrawing = () => {
    setCurrentPoints([]);
    setIsDrawingMode(false);
  };

  const handleSeleccionarPoligonoUsuario = (poly: PoligonoUsuario) => {
    setPoligonoSeleccionado(construirAnalisisDesdeUsuario(poly));
    if (poly.coords.length > 0) {
      const lat = poly.coords.reduce((acc, c) => acc + c[0], 0) / poly.coords.length;
      const lng = poly.coords.reduce((acc, c) => acc + c[1], 0) / poly.coords.length;
      setTargetView((prev) => ({
        center: [lat, lng],
        zoom: Math.max(currentZoom, ZOOM_MINIMO_DIBUJO),
        seq: (prev?.seq ?? 0) + 1,
      }));
    }
  };

  const iniciarEdicion = (poly: PoligonoUsuario, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditandoId(poly.id);
    setNombreEdit(poly.nombre);
    setNivelEdit(poly.nivel);
  };

  const guardarEdicion = async (id: string, e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!nombreEdit.trim()) return;

    const actualizado = userPolygons.map((p) =>
      p.id === id ? { ...p, nombre: nombreEdit.trim(), nivel: nivelEdit } : p
    );
    setUserPolygons(actualizado);

    const target = actualizado.find((p) => p.id === id);
    if (target) {
      setPoligonoSeleccionado(construirAnalisisDesdeUsuario(target));
    }

    try {
      await supabase
        .from("parcelas")
        .update({ nombre: nombreEdit.trim(), nivel_alerta: nivelEdit })
        .eq("nombre", userPolygons.find((p) => p.id === id)?.nombre ?? "");
    } catch (e) {
      console.warn("Actualización guardada localmente.", e);
    }

    setEditandoId(null);
  };

  const handleEliminarPoligono = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const eliminado = userPolygons.find((p) => p.id === id);
    setUserPolygons((prev) => prev.filter((p) => p.id !== id));

    if (eliminado && poligonoSeleccionado?.nombre === eliminado.nombre) {
      setPoligonoSeleccionado({
        nombre: "Polígono Crítico (8.4 ha)",
        zona: "Comunidad X - Sector Norte (Uruapan) · Tu área de trabajo",
        periodo: "2024 → 2026",
        tipo: "BOSCOSA · Cambio de cobertura vegetal",
        areaAfectada: "8.4 ha",
        cambioDetectado: "Pérdida severa de biomasa por tala no autorizada en ladera de conservación",
        nivel: "ALTO",
        imagen2024: "Sentinel-2B NDVI (0.78 - Cobertura Densa)",
        imagen2026: "Sentinel-2A NDVI (0.31 - Deforestación Detectada)",
        ndvi2024: "0.78 (Óptimo)",
        ndvi2026: "0.31 (Alerta)",
        estadoFormal: "Prioridad de Inspección en Campo",
      });
    }

    if (eliminado) {
      try {
        await supabase.from("parcelas").delete().eq("nombre", eliminado.nombre);
      } catch (err) {
        console.warn("Eliminación realizada localmente.", err);
      }
    }
  };

  const superficieTotal = (
    17.7 + userPolygons.reduce((acc, p) => acc + p.hectareas, 0)
  ).toFixed(1);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="text-[11px] sm:text-xs font-semibold text-gray-400 tracking-wider block">
            ECO SAT / PLATAFORMA GIS · MICHOACÁN
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14231f] mt-0.5">Mapa interactivo</h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Busca zonas de fresa y aguacate en Michoacán, revisa su prioridad y traza polígonos.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={abrirModalExportacion}
            className="w-full sm:w-auto justify-center bg-[#14231f] hover:bg-[#253932] text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm transition shadow-sm flex items-center gap-2 cursor-pointer"
          >
            📥 Exportar vista
          </button>
        </div>
      </div>

      {/* Buscador de Zonas de Fresa y Aguacate en Michoacán */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#e2e8e5] shadow-sm space-y-3">
        <form onSubmit={handleBuscarSubmit} className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={busquedaZona}
              onChange={(e) => setBusquedaZona(e.target.value)}
              placeholder="Buscar zona en Michoacán por municipio o cultivo (ej. Uruapan, Zamora, Los Reyes, aguacate, fresa)..."
              className="w-full rounded-xl border border-gray-300 bg-[#f9fbf9] px-4 py-2.5 text-xs sm:text-sm text-[#14231f] focus:outline-none focus:border-[#5cb838]"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {(["TODOS", "AGUACATE", "FRESA"] as const).map((cult) => (
              <button
                key={cult}
                type="button"
                onClick={() => setFiltroCultivo(cult)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  filtroCultivo === cult
                    ? "bg-[#14231f] text-white border-[#14231f]"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                }`}
              >
                {cult === "TODOS" ? "Todos" : cult === "AGUACATE" ? "🥑 Aguacate" : "🍓 Fresa"}
              </button>
            ))}

            <button
              type="submit"
              className="bg-[#5cb838] hover:bg-[#4ea22e] text-[#14231f] font-bold px-4 py-2 rounded-xl text-xs transition shadow-sm cursor-pointer"
            >
              Ir a zona
            </button>
          </div>
        </form>

        {/* Resultados rápidos con prioridad */}
        <div className="flex flex-wrap gap-2">
          {zonasFiltradas.length === 0 ? (
            <p className="text-xs text-gray-500">No se encontraron zonas con ese filtro en Michoacán.</p>
          ) : (
            zonasFiltradas.map((zona) => {
              const activa = zonaActivaMichoacan?.id === zona.id;
              return (
                <button
                  key={zona.id}
                  type="button"
                  onClick={() => irAZonaMichoacan(zona)}
                  className={`text-left px-3 py-2 rounded-xl border text-xs transition flex items-center gap-2 max-w-full cursor-pointer ${
                    activa
                      ? "border-[#5cb838] bg-emerald-50/80"
                      : "border-gray-200 bg-[#f9fbf9] hover:border-gray-300"
                  }`}
                >
                  <span className="shrink-0">{zona.cultivo === "AGUACATE" ? "🥑" : "🍓"}</span>
                  <div className="min-w-0">
                    <div className="font-bold text-[#14231f] truncate">{zona.nombre}</div>
                    <div className="text-[11px] text-gray-600 truncate">
                      {zona.municipio} ·{" "}
                      <span
                        className={`font-extrabold ${
                          zona.prioridad === "ALTA" ? "text-rose-600" : "text-amber-700"
                        }`}
                      >
                        Prioridad {zona.prioridad}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* MODAL PARA ELEGIR QUÉ POLÍGONO EXPORTAR */}
      {modalExportarAbierto && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-[#e2e8e5]">
            <div className="p-4 bg-[#14231f] text-white flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-bold text-base truncate">Seleccionar polígono para exportar</h2>
                <p className="text-xs text-gray-300">Elige qué polígono y zona deseas generar en el catálogo.</p>
              </div>
              <button
                type="button"
                onClick={() => setModalExportarAbierto(false)}
                className="text-gray-300 hover:text-white text-lg font-bold px-2 cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-3 max-h-80 overflow-y-auto">
              {opcionesDisponiblesParaExportar.map((op) => {
                const infoZ = detectarZonaAutomatica(op.coords);
                const condZ = obtenerFraseCondicionZona(infoZ, op.nivel);
                return (
                  <label
                    key={op.id}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                      opcionExportarId === op.id
                        ? "border-emerald-500 bg-emerald-50/70"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="poligonoExportar"
                      checked={opcionExportarId === op.id}
                      onChange={() => setOpcionExportarId(op.id)}
                      className="mt-1 accent-[#5cb838]"
                    />
                    <div className="flex-1 text-xs min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-bold text-[#14231f]">{op.titulo}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                          {condZ.badge} · {op.hectareas}
                        </span>
                      </div>
                      <p className="text-gray-600 mt-0.5">{op.zona}</p>
                      <p className="text-[11px] font-semibold text-gray-500 mt-1">
                        {condZ.frase}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="p-4 bg-gray-50 border-t flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalExportarAbierto(false)}
                className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-bold transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarYExportarPoligono}
                className="px-4 py-2 rounded-xl bg-[#5cb838] hover:bg-[#4ea22e] text-[#14231f] text-xs font-bold transition cursor-pointer"
              >
                Generar y enviar al catálogo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resumen Superior */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase">Polígonos / Alertas</span>
            <p className="text-xl sm:text-2xl font-bold text-rose-600 mt-0.5">{2 + userPolygons.length} Registros</p>
          </div>
          <span className="text-2xl p-2 bg-rose-50 rounded-xl shrink-0">🚨</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase">Estaciones Operativas</span>
            <p className="text-xl sm:text-2xl font-bold text-[#14231f] mt-0.5">3 Conectadas</p>
          </div>
          <span className="text-2xl p-2 bg-emerald-50 rounded-xl shrink-0">📡</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase">Superficie Monitoreada</span>
            <p className="text-xl sm:text-2xl font-bold text-emerald-700 mt-0.5">{superficieTotal} Hectáreas</p>
          </div>
          <span className="text-2xl p-2 bg-blue-50 rounded-xl shrink-0">🌿</span>
        </div>
      </div>

      {/* Contenedor Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 lg:gap-6">
        {/* Panel Izquierdo */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#e2e8e5] shadow-sm space-y-5 lg:col-span-1">
          <div>
            <h3 className="font-bold text-[#14231f] text-sm sm:text-base mb-3">Capas visibles</h3>
            <div className="space-y-3">
              {[
                { id: "alertas", label: "Alertas ambientales", active: capasVisibles.alertas },
                { id: "estaciones", label: "Estaciones de monitoreo", active: capasVisibles.estaciones },
                { id: "cobertura", label: "Cobertura vegetal (NDVI)", active: capasVisibles.cobertura },
                { id: "humedales", label: "Humedales protegidos", active: capasVisibles.humedales },
                { id: "limites", label: "Límites comunales", active: capasVisibles.limites },
              ].map((capa) => (
                <label key={capa.id} className="flex items-center gap-3 text-xs sm:text-sm text-gray-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={capa.active}
                    onChange={() => toggleCapa(capa.id as keyof typeof capasVisibles)}
                    className="w-4 h-4 accent-[#5cb838] rounded border-gray-300 shrink-0"
                  />
                  <span className={capa.active ? "font-semibold text-[#14231f]" : "text-gray-500"}>
                    {capa.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Botón para Dibujar / Eliminar Polígono */}
          <div className="pt-4 border-t border-gray-100 space-y-3">
            <h4 className="font-bold text-xs uppercase text-gray-400 tracking-wider">Herramienta de Captura</h4>
            {!isDrawingMode ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setIsDrawingMode(true)}
                  className="w-full bg-[#5cb838] hover:bg-[#4ea22e] text-[#14231f] font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  ✏️ Dibujar nuevo polígono
                </button>
                {userPolygons.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleEliminarPoligono(userPolygons[userPolygons.length - 1].id)}
                    className="w-full bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold py-2 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 border border-rose-200 cursor-pointer"
                  >
                    🗑️ Eliminar último polígono
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2 bg-[#f4f7f5] p-3 rounded-xl border border-[#d8e2dc]">
                <p className="text-xs font-bold text-[#14231f]">
                  Zoom actual: {currentZoom} / {ZOOM_MINIMO_DIBUJO} mínimo
                </p>
                {!puedeAgregarPuntos ? (
                  <p className="text-xs text-amber-800 font-semibold">
                    Acerca más el mapa (zoom {ZOOM_MINIMO_DIBUJO} o superior) para poder agregar vértices del polígono.
                  </p>
                ) : (
                  <p className="text-xs text-emerald-800 font-bold animate-pulse">
                    Zoom listo: haz clic en el mapa para marcar los vértices ({currentPoints.length} puntos).
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleFinishDrawing}
                    disabled={currentPoints.length < 3}
                    className="flex-1 bg-[#14231f] text-white font-bold py-1.5 rounded-lg text-xs disabled:opacity-50 cursor-pointer"
                  >
                    Guardar
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelDrawing}
                    className="flex-1 bg-gray-200 text-gray-700 font-bold py-1.5 rounded-lg text-xs cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
            <p className="text-[11px] text-gray-400">
              Al cerrar el polígono se detecta la zona, el área de trabajo y se registra en el análisis.
            </p>
          </div>

          {/* Apartado de Polígonos Guardados */}
          <div className="pt-4 border-t border-gray-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs uppercase text-gray-400 tracking-wider">Polígonos guardados</h4>
              <span className="text-[11px] font-bold bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">
                {userPolygons.length}
              </span>
            </div>

            {userPolygons.length === 0 ? (
              <p className="text-xs text-gray-400">No has guardado polígonos aún.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {userPolygons.map((poly) => (
                  <div
                    key={poly.id}
                    onClick={() => handleSeleccionarPoligonoUsuario(poly)}
                    className={`p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                      poligonoSeleccionado?.nombre === poly.nombre
                        ? "border-emerald-500 bg-emerald-50/60"
                        : "border-gray-200 hover:border-gray-300 bg-[#f9fbf9]"
                    }`}
                  >
                    {editandoId === poly.id ? (
                      <form onSubmit={(e) => guardarEdicion(poly.id, e)} className="space-y-2">
                        <input
                          type="text"
                          value={nombreEdit}
                          onChange={(e) => setNombreEdit(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full rounded border border-gray-300 px-2 py-1 text-xs bg-white"
                        />
                        <select
                          value={nivelEdit}
                          onChange={(e) => setNivelEdit(e.target.value as NivelAlerta)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full rounded border border-gray-300 px-2 py-1 text-xs bg-white"
                        >
                          <option value="NORMAL">NORMAL</option>
                          <option value="MEDIO">MEDIO</option>
                          <option value="ALTO">ALTO</option>
                        </select>
                        <div className="flex gap-1.5">
                          <button
                            type="submit"
                            className="flex-1 bg-[#14231f] text-white font-bold py-1 rounded text-[11px] cursor-pointer"
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditandoId(null);
                            }}
                            className="flex-1 bg-gray-200 text-gray-700 font-bold py-1 rounded text-[11px] cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-1">
                          <span className="font-bold text-[#14231f] leading-tight">{poly.nombre}</span>
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                              poly.dentroAreaTrabajo
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {poly.dentroAreaTrabajo ? "Tu área" : "Fuera de área"}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-600">{poly.zona}</p>
                        <div className="flex items-center justify-between pt-1 gap-2 flex-wrap">
                          <span className="text-[11px] font-semibold text-gray-500">
                            {poly.hectareas} ha · {poly.nivel}
                          </span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={(e) => iniciarEdicion(poly, e)}
                              className="px-2 py-0.5 rounded bg-white border border-gray-200 text-[11px] font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleEliminarPoligono(poly.id, e)}
                              className="px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-[11px] font-semibold text-rose-600 hover:bg-rose-100 cursor-pointer"
                            >
                              Eliminar
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mapa GIS Interactivo */}
        <div
          ref={mapContainerRef}
          className="lg:col-span-3 bg-[#13231e] rounded-2xl border border-[#e2e8e5] overflow-hidden shadow-sm relative h-[400px] sm:h-[500px] lg:h-[600px]"
        >
          <button
            type="button"
            onClick={handleResetView}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 z-[400] bg-white hover:bg-gray-100 text-[#14231f] font-bold text-xs px-3 py-2 rounded-xl shadow-md border border-gray-200 transition flex items-center gap-1.5 cursor-pointer"
          >
            📍 Vista inicial
          </button>

          <MapContainer
            center={initialCenter}
            zoom={initialZoom}
            className="w-full h-full z-10"
            zoomControl={true}
          >
            <MapController targetView={targetView} />
            <DrawController
              isDrawing={isDrawingMode}
              minZoom={ZOOM_MINIMO_DIBUJO}
              onAddPoint={handleAddPoint}
              onZoomChange={setCurrentZoom}
            />

            <TileLayer
              attribution='&copy; Esri'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />

            {zonaActivaMichoacan && (
              <Marker position={zonaActivaMichoacan.coords} icon={iconoZonaBuscada}>
                <Popup>
                  <strong>
                    {zonaActivaMichoacan.cultivo === "AGUACATE" ? "🥑" : "🍓"}{" "}
                    {zonaActivaMichoacan.nombre}
                  </strong>
                  <br />
                  <span>
                    {zonaActivaMichoacan.municipio}, Michoacán · Prioridad {zonaActivaMichoacan.prioridad}
                  </span>
                  <br />
                  <span>{zonaActivaMichoacan.descripcion}</span>
                </Popup>
              </Marker>
            )}

            {capasVisibles.alertas && (
              <>
                <Polygon
                  positions={poligonoCriticoCoords}
                  pathOptions={{ color: "#ef4444", fillColor: "#ef4444", fillOpacity: 0.5, dashArray: "6, 6" }}
                  eventHandlers={{
                    click: () => {
                      setPoligonoSeleccionado({
                        nombre: "Polígono Crítico (8.4 ha)",
                        zona: "Comunidad X - Sector Norte (Uruapan) · Tu área de trabajo",
                        periodo: "2024 → 2026",
                        tipo: "BOSCOSA · Cambio de cobertura vegetal",
                        areaAfectada: "8.4 ha",
                        cambioDetectado: "Pérdida de biomasa por tala no autorizada",
                        nivel: "ALTO",
                        imagen2024: "Sentinel-2B Multi-espectral (Base 2024)",
                        imagen2026: "Sentinel-2A Teledetección (8.4 ha evaluadas)",
                        ndvi2024: "0.78 (Óptimo)",
                        ndvi2026: "0.31 (Alerta Crítica)",
                        estadoFormal: "Prioridad de Inspección en Campo",
                      });
                    },
                  }}
                >
                  <Popup><strong>🔴 Polígono Crítico (8.4 ha)</strong></Popup>
                </Polygon>

                <Polygon
                  positions={poligonoAtencionCoords}
                  pathOptions={{ color: "#f59e0b", fillColor: "#f59e0b", fillOpacity: 0.5, dashArray: "6, 6" }}
                  eventHandlers={{
                    click: () => {
                      setPoligonoSeleccionado({
                        nombre: "Polígono Atención (4.2 ha)",
                        zona: "Sector Este - Rancho El Fresno · Tu área de trabajo",
                        periodo: "2024 → 2026",
                        tipo: "AGRICOLA · Estrés hídrico leve",
                        areaAfectada: "4.2 ha",
                        cambioDetectado: "Disminución del vigor vegetativo e índice de clorofila",
                        nivel: "MEDIO",
                        imagen2024: "Sentinel-2B Multi-espectral (Base 2024)",
                        imagen2026: "Sentinel-2A Teledetección (4.2 ha evaluadas)",
                        ndvi2024: "0.68 (Normal)",
                        ndvi2026: "0.46 (Atención Leve)",
                        estadoFormal: "Seguimiento Periódico Programado",
                      });
                    },
                  }}
                >
                  <Popup><strong>🟠 Polígono Atención (4.2 ha)</strong></Popup>
                </Polygon>
              </>
            )}

            {capasVisibles.estaciones &&
              estacionesData.map((est) => (
                <Marker key={est.id} position={est.coords}>
                  <Popup>
                    <span className="font-bold">{est.id}</span> - {est.nombre}
                  </Popup>
                </Marker>
              ))}

            {capasVisibles.humedales && (
              <Polygon
                positions={humedalesCoords}
                pathOptions={{ color: "#3b82f6", fillColor: "#60a5fa", fillOpacity: 0.35, weight: 2 }}
              >
                <Popup><strong>💧 Humedal Protegido</strong><br />Zona de conservación hidrológica.</Popup>
              </Polygon>
            )}

            {capasVisibles.limites && (
              <Polygon
                positions={limitesComunalesCoords}
                pathOptions={{ color: "#8b5cf6", fillColor: "#a78bfa", fillOpacity: 0.15, dashArray: "4, 4", weight: 2 }}
              >
                <Popup><strong>🛡️ Límite Comunal / Ejidal</strong></Popup>
              </Polygon>
            )}

            {userPolygons.map((poly) => (
              <Polygon
                key={poly.id}
                positions={poly.coords}
                pathOptions={{
                  color: poly.dentroAreaTrabajo ? "#10b981" : "#f59e0b",
                  fillColor: poly.dentroAreaTrabajo ? "#34d399" : "#fbbf24",
                  fillOpacity: 0.5,
                }}
                eventHandlers={{
                  click: () => setPoligonoSeleccionado(construirAnalisisDesdeUsuario(poly)),
                }}
              >
                <Popup>
                  <strong>{poly.dentroAreaTrabajo ? "🟢" : "🟠"} {poly.nombre}</strong>
                  <br />
                  <span>{poly.zona}</span>
                </Popup>
              </Polygon>
            ))}

            {currentPoints.length > 0 && (
              <Polygon positions={currentPoints} pathOptions={{ color: "#ffffff", fillColor: "#5cb838", fillOpacity: 0.6 }} />
            )}
          </MapContainer>

          <div className="hidden sm:flex absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-xl text-xs font-semibold flex-wrap items-center justify-between z-20 border border-[#e2e8e5] text-gray-700 gap-2 shadow-sm">
            <span className="text-gray-400 font-bold uppercase tracking-wider">Leyenda GIS:</span>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Normal / Área</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Atención / Fuera de área</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Crítico</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Humedales</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span> Comunales</span>
            </div>
          </div>
        </div>

        {/* Leyenda compacta en móviles debajo del mapa */}
        <div className="sm:hidden bg-white p-3.5 rounded-2xl border border-[#e2e8e5] shadow-sm space-y-2 text-xs">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
            Leyenda GIS
          </span>
          <div className="flex items-center gap-x-3 gap-y-1.5 flex-wrap font-semibold text-gray-700">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Normal / Área</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Atención / Fuera</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Crítico</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Humedales</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span> Comunales</span>
          </div>
        </div>
      </div>

      {/* Panel Inferior: Teledetección y Análisis Multitemporal en Tiempo Real */}
      {poligonoSeleccionado && (
        <div className="bg-white rounded-2xl border border-[#e2e8e5] p-4 sm:p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#e2e8e5] pb-4 gap-3">
            <div className="min-w-0">
              <span className="text-xs font-semibold text-gray-400 tracking-wider">TELEDETECCIÓN / ANÁLISIS TEMPORAL</span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#14231f] mt-0.5">DETECCIÓN DE CAMBIOS</h2>
              <p className="text-xs text-gray-500">Comparación satelital entre 2024 y 2026 para identificar cambios significativos en cobertura vegetal.</p>
            </div>
            <span className={`px-4 py-1.5 rounded-full text-xs font-extrabold uppercase border w-max shrink-0 shadow-sm ${
              poligonoSeleccionado.nivel === "ALTO"
                ? "bg-rose-100 text-rose-800 border-rose-300"
                : poligonoSeleccionado.nivel === "MEDIO"
                ? "bg-amber-100 text-amber-800 border-amber-300"
                : "bg-emerald-100 text-emerald-800 border-emerald-300"
            }`}>
              NIVEL: {poligonoSeleccionado.nivel}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Visores de Comparación Visual Formales */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-bold text-xs sm:text-sm text-[#14231f] uppercase tracking-wider">COMPARACIÓN VISUAL MULTITEMPORAL</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Cuadro 2024 */}
                <div className="bg-[#0f241a] text-white p-4 sm:p-5 rounded-2xl min-h-[210px] sm:h-56 flex flex-col justify-between border border-emerald-800 relative overflow-hidden shadow-inner">
                  <div className="absolute inset-0 bg-[radial-gradient(#22c55e_1px,transparent_1px)] [background-size:16px_16px] opacity-15"></div>

                  <div className="flex items-center justify-between gap-2 flex-wrap z-10">
                    <span className="text-xs font-bold bg-black/50 backdrop-blur-md px-3 py-1 rounded-lg border border-emerald-500/30 text-emerald-300">
                      2024 · Línea Base
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-800">
                      NDVI: {poligonoSeleccionado.ndvi2024}
                    </span>
                  </div>

                  <div className="z-10 my-2">
                    <p className="text-xs text-emerald-400 font-semibold tracking-wide">MOSAICO MULTISPECTRAL</p>
                    <p className="text-sm sm:text-base font-bold text-white mt-0.5">{poligonoSeleccionado.imagen2024}</p>
                  </div>

                  <div className="pt-2 border-t border-emerald-800/60 z-10 flex items-center justify-between gap-2 text-[11px] text-emerald-300">
                    <span>Masa Vegetal Consolidada</span>
                    <span className="font-bold text-emerald-400 shrink-0">Sensor: Sentinel-2B</span>
                  </div>
                </div>

                {/* Cuadro 2026 */}
                <div className={`text-white p-4 sm:p-5 rounded-2xl min-h-[210px] sm:h-56 flex flex-col justify-between border relative overflow-hidden shadow-inner ${
                  poligonoSeleccionado.nivel === "ALTO"
                    ? "bg-[#291114] border-rose-800/80"
                    : poligonoSeleccionado.nivel === "MEDIO"
                    ? "bg-[#281d0c] border-amber-800/80"
                    : "bg-[#0f241a] border-emerald-800/80"
                }`}>
                  <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] opacity-10"></div>

                  <div className="flex items-center justify-between gap-2 flex-wrap z-10">
                    <span className="text-xs font-bold bg-black/50 backdrop-blur-md px-3 py-1 rounded-lg border border-white/20">
                      2026 · Monitoreo Actual
                    </span>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                      poligonoSeleccionado.nivel === "ALTO"
                        ? "bg-rose-900/80 text-rose-200 border-rose-700"
                        : poligonoSeleccionado.nivel === "MEDIO"
                        ? "bg-amber-900/80 text-amber-200 border-amber-700"
                        : "bg-emerald-900/80 text-emerald-200 border-emerald-700"
                    }`}>
                      {poligonoSeleccionado.areaAfectada} evaluadas
                    </span>
                  </div>

                  <div className="z-10 my-2">
                    <p className="text-xs text-gray-300 font-semibold tracking-wide">EVALUACIÓN DE CAMBIO</p>
                    <p className="text-sm sm:text-base font-bold text-white mt-0.5">{poligonoSeleccionado.imagen2026}</p>
                  </div>

                  <div className="pt-2 border-t border-white/10 z-10 flex items-center justify-between gap-2 text-[11px] text-gray-300">
                    <span>NDVI: <strong className="text-white">{poligonoSeleccionado.ndvi2026}</strong></span>
                    <span className="font-bold shrink-0">Sensor: Sentinel-2A</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Resultado del Análisis Dinámico */}
            <div className="bg-[#f9fbf9] p-4 sm:p-5 rounded-2xl border border-[#e2e8e5] flex flex-col justify-between shadow-sm">
              <div>
                <h3 className="font-bold text-xs sm:text-sm text-[#14231f] mb-3 uppercase tracking-wider">RESULTADO DEL ANÁLISIS</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-gray-200 gap-2">
                    <span className="text-gray-500 shrink-0">Polígono / Zona</span>
                    <span className="font-bold text-[#14231f] text-right">{poligonoSeleccionado.nombre}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-gray-200 gap-2">
                    <span className="text-gray-500 shrink-0">Zona y Prioridad</span>
                    <span className="font-bold text-[#14231f] text-right">{poligonoSeleccionado.zona}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-gray-200 gap-2">
                    <span className="text-gray-500">Periodo</span>
                    <span className="font-bold text-[#14231f]">{poligonoSeleccionado.periodo}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-gray-200 gap-2">
                    <span className="text-gray-500 shrink-0">Tipo / Cultivo</span>
                    <span className="font-bold text-[#14231f] text-right">{poligonoSeleccionado.tipo}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-gray-200 gap-2">
                    <span className="text-gray-500">Área / Referencia</span>
                    <span className="font-bold text-[#14231f]">{poligonoSeleccionado.areaAfectada}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-gray-200 gap-2">
                    <span className="text-gray-500 shrink-0">Cambio / Diagnóstico</span>
                    <span className="font-bold text-[#14231f] text-right">{poligonoSeleccionado.cambioDetectado}</span>
                  </div>
                  <div className="flex justify-between py-1.5 gap-2">
                    <span className="text-gray-500">Nivel de alerta</span>
                    <span className={`font-bold ${
                      poligonoSeleccionado.nivel === "ALTO"
                        ? "text-rose-600"
                        : poligonoSeleccionado.nivel === "MEDIO"
                        ? "text-amber-600"
                        : "text-emerald-600"
                    }`}>
                      {poligonoSeleccionado.nivel}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 p-3 bg-white rounded-xl border border-gray-200 text-[11px] text-gray-600">
                <span className="font-bold text-[#14231f] block mb-0.5">DIAGNÓSTICO FORMAL:</span>
                {poligonoSeleccionado.estadoFormal}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}