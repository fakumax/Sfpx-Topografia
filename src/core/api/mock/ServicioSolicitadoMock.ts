import { ServicioSolicitado } from "../../entities";
import IServicioSolicitadoDatasource from "../ServicioSolicitado/IServicioSolicitadoDatasource";

// Datos mock de servicios solicitados
const mockServiciosSolicitados: ServicioSolicitado[] = [
  new ServicioSolicitado({
    Id: 1,
    Title: "Relevamiento",
    Created: new Date("2024-01-01").toISOString(),
    Modified: new Date("2024-01-01").toISOString(),
  }),
  new ServicioSolicitado({
    Id: 2,
    Title: "Replanteo",
    Created: new Date("2024-01-01").toISOString(),
    Modified: new Date("2024-01-01").toISOString(),
  }),
  new ServicioSolicitado({
    Id: 3,
    Title: "Control de obra",
    Created: new Date("2024-01-01").toISOString(),
    Modified: new Date("2024-01-01").toISOString(),
  }),
  new ServicioSolicitado({
    Id: 4,
    Title: "Nivelación",
    Created: new Date("2024-01-01").toISOString(),
    Modified: new Date("2024-01-01").toISOString(),
  }),
  new ServicioSolicitado({
    Id: 5,
    Title: "Plano de mensura",
    Created: new Date("2024-01-01").toISOString(),
    Modified: new Date("2024-01-01").toISOString(),
  }),
  new ServicioSolicitado({
    Id: 6,
    Title: "Cálculo de volúmenes",
    Created: new Date("2024-01-01").toISOString(),
    Modified: new Date("2024-01-01").toISOString(),
  }),
  new ServicioSolicitado({
    Id: 7,
    Title: "Modelado 3D",
    Created: new Date("2024-01-01").toISOString(),
    Modified: new Date("2024-01-01").toISOString(),
  }),
  new ServicioSolicitado({
    Id: 8,
    Title: "GPS diferencial",
    Created: new Date("2024-01-01").toISOString(),
    Modified: new Date("2024-01-01").toISOString(),
  }),
  new ServicioSolicitado({
    Id: 9,
    Title: "Estudio de pendientes",
    Created: new Date("2024-01-01").toISOString(),
    Modified: new Date("2024-01-01").toISOString(),
  }),
  new ServicioSolicitado({
    Id: 10,
    Title: "Poligonal cerrada",
    Created: new Date("2024-01-01").toISOString(),
    Modified: new Date("2024-01-01").toISOString(),
  }),
];

let mockData = [...mockServiciosSolicitados];
let nextId = 11;

export default class ServicioSolicitadoMock
  implements IServicioSolicitadoDatasource<ServicioSolicitado>
{
  public listTitle: string = "Servicios Solicitados (MOCK)";

  public getCount(): Promise<number> {
    console.log("📊 [MOCK] Contando servicios solicitados...");
    return Promise.resolve(mockData.length);
  }

  public getItems(): Promise<ServicioSolicitado[]> {
    console.log("📋 [MOCK] Obteniendo servicios solicitados...");
    return Promise.resolve([...mockData]);
  }

  public add(item: ServicioSolicitado): Promise<ServicioSolicitado> {
    console.log("➕ [MOCK] Agregando servicio solicitado...", item);
    const newItem = new ServicioSolicitado({
      ...item,
      Id: nextId++,
      Created: new Date().toISOString(),
      Modified: new Date().toISOString(),
    });
    mockData.push(newItem);
    return Promise.resolve(newItem);
  }

  public edit(item: ServicioSolicitado): Promise<ServicioSolicitado> {
    console.log("✏️ [MOCK] Editando servicio solicitado...", item);
    const index = mockData.findIndex((s) => s.Id === item.Id);
    if (index !== -1) {
      mockData[index] = new ServicioSolicitado({
        ...item,
        Modified: new Date().toISOString(),
      });
    }
    return Promise.resolve(mockData[index]);
  }

  public delete(id: number): Promise<void> {
    console.log("🗑️ [MOCK] Eliminando servicio solicitado...", id);
    mockData = mockData.filter((s) => s.Id !== id);
    return Promise.resolve();
  }

  public getById(id: number): Promise<ServicioSolicitado> {
    console.log("🔍 [MOCK] Obteniendo servicio solicitado por ID...", id);
    const item = mockData.find((s) => s.Id === id);
    return Promise.resolve(item || mockData[0]);
  }

  public getFilteredItems(filter: string): Promise<ServicioSolicitado[]> {
    console.log("🔎 [MOCK] Filtrando servicios solicitados...", filter);
    const filtered = mockData.filter((s) =>
      s.Title.toLowerCase().includes(filter.toLowerCase())
    );
    return Promise.resolve(filtered);
  }
}
