/**
 * Mock de archivos adjuntos para demos
 */

export interface IMockFile {
  name: string;
  size: number;
  type: string;
  lastModified: number;
  solicitudId: number;
  locacion?: string;
  isAttachment: boolean;
}

// Archivos de ejemplo
export const mockArchivos: IMockFile[] = [
  {
    name: "informe-topografico-SOL001.pdf",
    size: 1024000,
    type: "application/pdf",
    lastModified: new Date("2025-01-15").getTime(),
    solicitudId: 1,
    isAttachment: true,
  },
  {
    name: "plano-relevamiento-SOL001.dwg",
    size: 2048000,
    type: "application/acad",
    lastModified: new Date("2025-01-15").getTime(),
    solicitudId: 1,
    isAttachment: true,
  },
  {
    name: "puntos-control-SOL002.csv",
    size: 15000,
    type: "text/csv",
    lastModified: new Date("2025-01-18").getTime(),
    solicitudId: 2,
    locacion: "LOC-PAD-002 - Plataforma Sur",
    isAttachment: true,
  },
  {
    name: "modelo-3d-SOL002.dwg",
    size: 5120000,
    type: "application/acad",
    lastModified: new Date("2025-01-20").getTime(),
    solicitudId: 2,
    locacion: "LOC-DUC-004 - Tramo Ducto Principal",
    isAttachment: true,
  },
  {
    name: "remito-entrega-SOL004.pdf",
    size: 512000,
    type: "application/pdf",
    lastModified: new Date("2024-12-10").getTime(),
    solicitudId: 4,
    locacion: "LOC-ACC-005 - Camino de Acceso",
    isAttachment: true,
  },
  {
    name: "informe-final-SOL005.pdf",
    size: 3072000,
    type: "application/pdf",
    lastModified: new Date("2025-01-18").getTime(),
    solicitudId: 5,
    isAttachment: true,
  },
];

// Archivos por solicitud
export const archivosPorSolicitud: Record<number, IMockFile[]> = {
  1: mockArchivos.filter(f => f.solicitudId === 1),
  2: mockArchivos.filter(f => f.solicitudId === 2),
  4: mockArchivos.filter(f => f.solicitudId === 4),
  5: mockArchivos.filter(f => f.solicitudId === 5),
  6: [], // Borrador - sin archivos aún
  7: [], // Solicitado - sin archivos aún
};

/**
 * Obtiene los archivos de una solicitud
 */
export function getArchivosBySolicitudId(solicitudId: number): IMockFile[] {
  console.log("📎 [MOCK] Obteniendo archivos para solicitud:", solicitudId);
  return archivosPorSolicitud[solicitudId] || [];
}

/**
 * Agrega un archivo a una solicitud (simulado)
 */
export function addArchivoToSolicitud(solicitudId: number, archivo: IMockFile): void {
  console.log("📤 [MOCK] Simulando subida de archivo:", archivo.name);
  if (!archivosPorSolicitud[solicitudId]) {
    archivosPorSolicitud[solicitudId] = [];
  }
  archivosPorSolicitud[solicitudId].push({
    ...archivo,
    solicitudId,
  });
}

/**
 * Simula la descarga de un archivo
 */
export function downloadMockFile(fileName: string): void {
  console.log("📥 [MOCK] Simulando descarga de:", fileName);
  // En una implementación real, aquí se descargaría el archivo
  alert(`[DEMO] Descarga simulada: ${fileName}`);
}
