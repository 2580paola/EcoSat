export interface ModuleContent {
  title: string;
  subtitle: string;
  action?: string;
  columns: string[];
  rows: string[][];
}

export const moduleData: Record<string, ModuleContent> = {
  monitor: {
    title: "Monitoreo Ambiental en Tiempo Real",
    subtitle: "Parámetros fisicoquímicos e indicadores satelitales por estación.",
    columns: ["Estación / Zona", "Tipo de sensor", "Valor actual", "Estado", "Última lectura"],
    rows: [
      ["Uruapan - Zona Norte", "Calidad de Aire (PM2.5)", "42 µg/m³", "Moderado", "Hace 5 min"],
      ["Cuitzeo - Estación Hídrica", "Nivel de Agua", "1.12 m", "Crítico", "Hace 12 min"],
      ["Pátzcuaro - Embarcadero", "Turbidez / Clorofila", "18 NTU", "Atención", "Hace 20 min"],
      ["Zitácuaro - Reserva", "Temperatura Superficial", "21.4 °C", "Normal", "Hace 2 min"],
    ],
  },
  auditoria: {
    title: "Auditoría Ambiental y Expedientes",
    subtitle: "Registro de inspecciones, procedimientos administrativos y resoluciones.",
    action: "Crear expediente",
    columns: ["Folio", "Materia", "Responsable / Zona", "Estado", "Fecha de inicio"],
    rows: [
      ["EXP-2025-089", "Cambio de Uso de Suelo", "Bosque Uruapan / C. Valdés", "En revisión", "12/10/2025"],
      ["EXP-2025-084", "Descarga de Aguas Residuales", "Cuenca Cuitzeo / A. Ramos", "Dictaminado", "04/10/2025"],
      ["EXP-2025-078", "Tala No Autorizada", "Meseta Purépecha / M. Huerta", "Sancionado", "28/09/2025"],
    ],
  },
  denuncias: {
    title: "Canal de Denuncia Ciudadana",
    subtitle: "Reportes ambientales ingresados por la comunidad con georreferencia.",
    action: "Registrar denuncia",
    columns: ["Folio", "Categoría", "Localidad", "Descripción", "Estatus"],
    rows: [
      ["DEN-00842", "Tala ilegal", "Uruapan", "Corte no autorizado de pinos en área protegida", "En proceso"],
      ["DEN-00839", "Quema de esquilmos", "Tarímbaro", "Humo denso afectando visibilidad en carretera", "Resuelto"],
      ["DEN-00831", "Tiradero clandestino", "Morelia Sur", "Acumulación de escombros cerca del río", "En proceso"],
    ],
  },
  satelital: {
    title: "Catálogo de Imágenes Satelitales",
    subtitle: "Mosaicos Sentinel-2 y Landsat 8 con índices NDVI / NDBI.",
    columns: ["Satélite", "Resolución", "Sensor / Banda", "Fecha de toma", "Cobertura de nubes"],
    rows: [
      ["Sentinel-2B", "10m", "Multi-espectral (NDVI)", "16/10/2025", "2.1 %"],
      ["Landsat 8-9", "30m", "Térmico (TIRS)", "10/10/2025", "5.4 %"],
      ["Sentinel-2A", "10m", "Infrarrojo Cercano (NIR)", "01/10/2025", "0.0 %"],
    ],
  },
  usuarios: {
    title: "Gestión de Usuarios y Roles",
    subtitle: "Directorio de analistas, inspectores y administradores de la plataforma.",
    columns: ["Usuario", "Correo", "Rol", "Dependencia", "Estatus"],
    rows: [
      ["Ana Martínez", "ana.martinez@ecosat.gob.mx", "Administradora", "PROAM Michoacán", "Activo"],
      ["Carlos Valdés", "c.valdes@ecosat.gob.mx", "Inspector Senior", "SECMA", "Activo"],
      ["María Huerta", "m.huerta@ecosat.gob.mx", "Analista GIS", "Universidad Michoacana", "Activo"],
    ],
  },
  configuracion: {
    title: "Configuración del Sistema",
    subtitle: "Parámetros globales de alertas, APIs y frecuencias de monitoreo.",
    columns: ["Parámetro", "Módulo", "Valor configurado", "Última modificación"],
    rows: [
      ["Frecuencia de refresco API Open-Meteo", "Clima / Satelital", "Cada 15 minutos", "01/10/2025"],
      ["Umbral Alerta NDVI (Deforestación)", "Detección Satelital", " < 0.25", "15/09/2025"],
      ["Servidor Geoserver WMS", "Mapas GIS", "https://geoserver.ecosat.gob.mx/wms", "20/08/2025"],
    ],
  },
};