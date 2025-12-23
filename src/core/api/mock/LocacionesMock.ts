/**
 * Mock de locaciones para demos
 */

export interface IMockLocacion {
  Locacion: string;
  CreadoPor: string;
  Creado: Date;
}

// Locaciones de ejemplo
export const mockLocaciones: IMockLocacion[] = [
  {
    Locacion: "LOC-PAD-001 - Plataforma Norte",
    CreadoPor: "Juan Pérez",
    Creado: new Date("2025-12-15"),
  },
  {
    Locacion: "LOC-PAD-002 - Plataforma Sur",
    CreadoPor: "Juan Pérez",
    Creado: new Date("2025-12-16"),
  },
  {
    Locacion: "LOC-EST-003 - Estación de Bombeo",
    CreadoPor: "María García",
    Creado: new Date("2025-12-17"),
  },
  {
    Locacion: "LOC-DUC-004 - Tramo Ducto Principal",
    CreadoPor: "Carlos López",
    Creado: new Date("2025-12-18"),
  },
  {
    Locacion: "LOC-ACC-005 - Camino de Acceso",
    CreadoPor: "Juan Pérez",
    Creado: new Date("2025-12-20"),
  },
];

// Locaciones por solicitud
export const locacionesPorSolicitud: Record<number, IMockLocacion[]> = {
  1: [mockLocaciones[0]],
  2: [mockLocaciones[1], mockLocaciones[3]],
  4: [mockLocaciones[4]],
  5: [mockLocaciones[2]],
  6: [mockLocaciones[0], mockLocaciones[1]],
  7: [mockLocaciones[3], mockLocaciones[4]],
};

/**
 * Obtiene las locaciones de una solicitud
 */
export function getLocacionesBySolicitudId(solicitudId: number): IMockLocacion[] {
  console.log("📍 [MOCK] Obteniendo locaciones para solicitud:", solicitudId);
  return locacionesPorSolicitud[solicitudId] || [];
}

/**
 * Agrega una locación a una solicitud
 */
export function addLocacionToSolicitud(solicitudId: number, locacion: IMockLocacion): void {
  console.log("➕ [MOCK] Agregando locación a solicitud:", solicitudId, locacion);
  if (!locacionesPorSolicitud[solicitudId]) {
    locacionesPorSolicitud[solicitudId] = [];
  }
  locacionesPorSolicitud[solicitudId].push(locacion);
}
