export interface ParcelImage {
  id: string;
  year: number;
  url: string;
  type: 'stable' | 'modified';
  label: string;
}

export interface Parcel {
  id: string;
  name: string;
  cropType: 'aguacate' | 'fresa';
  status: 'normal' | 'warning' | 'critical';
  areaHa: number;
  coordinates: { x: number; y: number }; // Posición porcentual en el mapa
  history: {
    period: string;
    affectedArea: number;
    changeType: string;
    level: 'BAJO' | 'MEDIO' | 'ALTO';
    description: string;
  };
  images: {
    before: ParcelImage;
    after: ParcelImage;
  };
}

export const INITIAL_PARCELS: Parcel[] = [
  {
    id: 'p1',
    name: 'Huerta Los Reyes (Aguacate)',
    cropType: 'aguacate',
    status: 'critical',
    areaHa: 12.4,
    coordinates: { x: 35, y: 40 },
    history: {
      period: '2024 — 2026',
      affectedArea: 8.4,
      changeType: 'Pérdida de Cobertura Forestal',
      level: 'ALTO',
      description: 'Cambio de uso de suelo no autorizado detectado en zona colindante.',
    },
    images: {
      before: {
        id: 'img1',
        year: 2024,
        url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600',
        type: 'stable',
        label: 'Bosque Nativo / Cobertura Estable',
      },
      after: {
        id: 'img2',
        year: 2026,
        url: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb23659?w=600',
        type: 'modified',
        label: 'Apertura de Huerta Aguacatera',
      },
    },
  },
  {
    id: 'p2',
    name: 'Sector Zamora (Fresa Macrotúnel)',
    cropType: 'fresa',
    status: 'normal',
    areaHa: 6.2,
    coordinates: { x: 65, y: 60 },
    history: {
      period: '2024 — 2026',
      affectedArea: 0.0,
      changeType: 'Sin Alteraciones',
      level: 'BAJO',
      description: 'Cumplimiento normativo ambiental verificado.',
    },
    images: {
      before: {
        id: 'img3',
        year: 2024,
        url: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?w=600',
        type: 'stable',
        label: 'Zona Agrícola Autorizada',
      },
      after: {
        id: 'img4',
        year: 2026,
        url: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?w=600',
        type: 'stable',
        label: 'Cultivo de Fresa Estable',
      },
    },
  },
];