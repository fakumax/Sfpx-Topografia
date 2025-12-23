import { HistorialSolicitud, User } from "../../entities";

// Datos mock de historial de solicitudes
const mockHistorial: HistorialSolicitud[] = [
  new HistorialSolicitud({
    Id: 1,
    Title: "Solicitud creada",
    IdSolicitud: { Id: 1 },
    Rol: "Solicitante",
    Comentario: "Nueva solicitud de relevamiento topográfico",
    Author: { Id: 1, Title: "Juan Pérez", EMail: "juan.perez@demo.com" },
    Created: new Date("2025-01-15T10:00:00").toISOString(),
  }),
  new HistorialSolicitud({
    Id: 2,
    Title: "Solicitud creada",
    IdSolicitud: { Id: 2 },
    Rol: "Solicitante",
    Comentario: "Nueva solicitud de control de obra",
    Author: { Id: 2, Title: "María García", EMail: "maria.garcia@demo.com" },
    Created: new Date("2025-01-10T09:00:00").toISOString(),
  }),
  new HistorialSolicitud({
    Id: 3,
    Title: "Asignación",
    IdSolicitud: { Id: 2 },
    Rol: "Administrador",
    Comentario: "Asignado a equipo de campo",
    Author: { Id: 3, Title: "Admin Sistema", EMail: "admin@demo.com" },
    Created: new Date("2025-01-12T14:30:00").toISOString(),
  }),
  new HistorialSolicitud({
    Id: 4,
    Title: "Entrega parcial",
    IdSolicitud: { Id: 2 },
    Rol: "Administrador",
    Comentario: "Se entregaron planos preliminares",
    Author: { Id: 3, Title: "Admin Sistema", EMail: "admin@demo.com" },
    Created: new Date("2025-01-18T16:00:00").toISOString(),
  }),
  new HistorialSolicitud({
    Id: 5,
    Title: "Solicitud creada",
    IdSolicitud: { Id: 4 },
    Rol: "Solicitante",
    Comentario: "Nueva solicitud de nivelación",
    Author: { Id: 1, Title: "Juan Pérez", EMail: "juan.perez@demo.com" },
    Created: new Date("2024-12-01T08:00:00").toISOString(),
  }),
  new HistorialSolicitud({
    Id: 6,
    Title: "En proceso",
    IdSolicitud: { Id: 4 },
    Rol: "Administrador",
    Comentario: "Trabajo de campo iniciado",
    Author: { Id: 3, Title: "Admin Sistema", EMail: "admin@demo.com" },
    Created: new Date("2024-12-03T10:00:00").toISOString(),
  }),
  new HistorialSolicitud({
    Id: 7,
    Title: "Entrega completa",
    IdSolicitud: { Id: 4 },
    Rol: "Administrador",
    Comentario: "Informe final entregado",
    Author: { Id: 3, Title: "Admin Sistema", EMail: "admin@demo.com" },
    Created: new Date("2024-12-10T15:00:00").toISOString(),
  }),
  new HistorialSolicitud({
    Id: 8,
    Title: "Cerrado",
    IdSolicitud: { Id: 4 },
    Rol: "Solicitante",
    Comentario: "Solicitud cerrada - Trabajo aprobado",
    Author: { Id: 1, Title: "Juan Pérez", EMail: "juan.perez@demo.com" },
    Created: new Date("2024-12-15T09:00:00").toISOString(),
  }),
  new HistorialSolicitud({
    Id: 9,
    Title: "Solicitud creada",
    IdSolicitud: { Id: 5 },
    Rol: "Solicitante",
    Comentario: "Nueva solicitud de replanteo",
    Author: { Id: 2, Title: "María García", EMail: "maria.garcia@demo.com" },
    Created: new Date("2025-01-05T11:00:00").toISOString(),
  }),
  new HistorialSolicitud({
    Id: 10,
    Title: "Entrega completa",
    IdSolicitud: { Id: 5 },
    Rol: "Administrador",
    Comentario: "Trabajo completado y entregado",
    Author: { Id: 3, Title: "Admin Sistema", EMail: "admin@demo.com" },
    Created: new Date("2025-01-15T17:00:00").toISOString(),
  }),
];

let mockData = [...mockHistorial];
let nextId = 11;

export default class HistorialSolicitudMock {
  public listTitle: string = "Historial Solicitudes (MOCK)";

  public getItems(): Promise<HistorialSolicitud[]> {
    console.log("📋 [MOCK] Obteniendo historial de solicitudes...");
    return Promise.resolve([...mockData]);
  }

  public add(item: HistorialSolicitud): Promise<HistorialSolicitud> {
    console.log("➕ [MOCK] Agregando registro de historial...", item);
    const newItem = new HistorialSolicitud({
      ...item,
      Id: nextId++,
      Created: new Date().toISOString(),
    });
    mockData.push(newItem);
    return Promise.resolve(newItem);
  }

  public getById(id: number): Promise<HistorialSolicitud> {
    console.log("🔍 [MOCK] Obteniendo historial por ID...", id);
    const item = mockData.find((s) => s.Id === id);
    return Promise.resolve(item || mockData[0]);
  }

  public getBySolicitudId(solicitudId: number): Promise<HistorialSolicitud[]> {
    console.log("🔍 [MOCK] Obteniendo historial por solicitud...", solicitudId);
    const items = mockData.filter((s) => s.IdSolicitud === solicitudId);
    return Promise.resolve(items);
  }

  public delete(id: number): Promise<void> {
    console.log("🗑️ [MOCK] Eliminando registro de historial...", id);
    mockData = mockData.filter((s) => s.Id !== id);
    return Promise.resolve();
  }
}
