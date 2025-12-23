import { Sector } from "../../entities";
import ISectorDatasource from "../Sector/ISectorDatasource";

// Datos mock de sectores
const mockSectores: Sector[] = [
  new Sector({
    Id: 1,
    Title: "Geología",
    NombreBiblioteca: "InformesSolicitudesGeologia",
    Created: new Date("2024-01-01").toISOString(),
  }),
  new Sector({
    Id: 2,
    Title: "Ingeniería",
    NombreBiblioteca: "InformesSolicitudesIngenieria",
    Created: new Date("2024-01-01").toISOString(),
  }),
  new Sector({
    Id: 3,
    Title: "Proyectos",
    NombreBiblioteca: "InformesSolicitudesProyectos",
    Created: new Date("2024-01-01").toISOString(),
  }),
  new Sector({
    Id: 4,
    Title: "Perforación",
    NombreBiblioteca: "InformesSolicitudesPerforacion",
    Created: new Date("2024-01-01").toISOString(),
  }),
  new Sector({
    Id: 5,
    Title: "Producción",
    NombreBiblioteca: "InformesSolicitudesProduccion",
    Created: new Date("2024-01-01").toISOString(),
  }),
  new Sector({
    Id: 6,
    Title: "Medio Ambiente",
    NombreBiblioteca: "InformesSolicitudesMedioAmbiente",
    Created: new Date("2024-01-01").toISOString(),
  }),
  new Sector({
    Id: 7,
    Title: "Obras",
    NombreBiblioteca: "InformesSolicitudesObras",
    Created: new Date("2024-01-01").toISOString(),
  }),
];

let mockData = [...mockSectores];
let nextId = 8;

export default class SectorMock implements ISectorDatasource<Sector> {
  public listTitle: string = "Sectores (MOCK)";

  public getCount(): Promise<number> {
    console.log("📊 [MOCK] Contando sectores...");
    return Promise.resolve(mockData.length);
  }

  public getItems(): Promise<Sector[]> {
    console.log("📋 [MOCK] Obteniendo sectores...");
    return Promise.resolve([...mockData]);
  }

  public add(item: Sector): Promise<Sector> {
    console.log("➕ [MOCK] Agregando sector...", item);
    const newItem = new Sector({
      ...item,
      Id: nextId++,
      Created: new Date().toISOString(),
    });
    mockData.push(newItem);
    return Promise.resolve(newItem);
  }

  public edit(item: Sector): Promise<Sector> {
    console.log("✏️ [MOCK] Editando sector...", item);
    const index = mockData.findIndex((s) => s.Id === item.Id);
    if (index !== -1) {
      mockData[index] = item;
    }
    return Promise.resolve(item);
  }

  public delete(itemId: number): Promise<void> {
    console.log("🗑️ [MOCK] Eliminando sector...", itemId);
    mockData = mockData.filter((s) => s.Id !== itemId);
    return Promise.resolve();
  }

  public getById(itemId: number): Promise<Sector> {
    console.log("🔍 [MOCK] Obteniendo sector por ID...", itemId);
    const item = mockData.find((s) => s.Id === itemId);
    return Promise.resolve(item || mockData[0]);
  }

  public getFilteredItems(filter: string): Promise<Sector[]> {
    console.log("🔎 [MOCK] Filtrando sectores...", filter);
    const filtered = mockData.filter((s) =>
      s.Title.toLowerCase().includes(filter.toLowerCase())
    );
    return Promise.resolve(filtered);
  }

  public getByProvider(providerId: number): Promise<Sector[]> {
    console.log("🏢 [MOCK] Obteniendo sectores por proveedor...", providerId);
    return Promise.resolve([...mockData]);
  }
}
