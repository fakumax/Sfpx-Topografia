import { ZonaBloque } from "../../entities";
import IZonaBloqueDatasource from "../ZonaBloque/IZonaBloqueDatasource";

// Datos mock de zonas/bloques (típicos de operaciones petroleras en Argentina)
const mockZonasBloques: ZonaBloque[] = [
  new ZonaBloque({
    Id: 1,
    Title: "Loma Campana",
    Zona: "Neuquén",
    Created: new Date("2024-01-01").toISOString(),
  }),
  new ZonaBloque({
    Id: 2,
    Title: "El Orejano",
    Zona: "Neuquén",
    Created: new Date("2024-01-01").toISOString(),
  }),
  new ZonaBloque({
    Id: 3,
    Title: "Bandurria Sur",
    Zona: "Neuquén",
    Created: new Date("2024-01-01").toISOString(),
  }),
  new ZonaBloque({
    Id: 4,
    Title: "La Amarga Chica",
    Zona: "Neuquén",
    Created: new Date("2024-01-01").toISOString(),
  }),
  new ZonaBloque({
    Id: 5,
    Title: "Aguada Pichana Este",
    Zona: "Neuquén",
    Created: new Date("2024-01-01").toISOString(),
  }),
  new ZonaBloque({
    Id: 6,
    Title: "Rincón de Aranda",
    Zona: "Neuquén",
    Created: new Date("2024-01-01").toISOString(),
  }),
  new ZonaBloque({
    Id: 7,
    Title: "Fortín de Piedra",
    Zona: "Neuquén",
    Created: new Date("2024-01-01").toISOString(),
  }),
  new ZonaBloque({
    Id: 8,
    Title: "Cerro Dragón",
    Zona: "Chubut",
    Created: new Date("2024-01-01").toISOString(),
  }),
  new ZonaBloque({
    Id: 9,
    Title: "Manantiales Behr",
    Zona: "Chubut",
    Created: new Date("2024-01-01").toISOString(),
  }),
  new ZonaBloque({
    Id: 10,
    Title: "San Sebastián",
    Zona: "Tierra del Fuego",
    Created: new Date("2024-01-01").toISOString(),
  }),
];

let mockData = [...mockZonasBloques];
let nextId = 11;

export default class ZonaBloqueMock implements IZonaBloqueDatasource<ZonaBloque> {
  public listTitle: string = "Zonas y Bloques (MOCK)";

  public getCount(): Promise<number> {
    console.log("📊 [MOCK] Contando zonas/bloques...");
    return Promise.resolve(mockData.length);
  }

  public getItems(): Promise<ZonaBloque[]> {
    console.log("📋 [MOCK] Obteniendo zonas/bloques...");
    return Promise.resolve([...mockData]);
  }

  public add(item: ZonaBloque): Promise<ZonaBloque> {
    console.log("➕ [MOCK] Agregando zona/bloque...", item);
    const newItem = new ZonaBloque({
      ...item,
      Id: nextId++,
      Created: new Date().toISOString(),
    });
    mockData.push(newItem);
    return Promise.resolve(newItem);
  }

  public edit(item: ZonaBloque): Promise<ZonaBloque> {
    console.log("✏️ [MOCK] Editando zona/bloque...", item);
    const index = mockData.findIndex((s) => s.Id === item.Id);
    if (index !== -1) {
      mockData[index] = item;
    }
    return Promise.resolve(item);
  }

  public delete(itemId: number): Promise<void> {
    console.log("🗑️ [MOCK] Eliminando zona/bloque...", itemId);
    mockData = mockData.filter((s) => s.Id !== itemId);
    return Promise.resolve();
  }

  public getById(itemId: number): Promise<ZonaBloque> {
    console.log("🔍 [MOCK] Obteniendo zona/bloque por ID...", itemId);
    const item = mockData.find((s) => s.Id === itemId);
    return Promise.resolve(item || mockData[0]);
  }

  public getFilteredItems(filter: string): Promise<ZonaBloque[]> {
    console.log("🔎 [MOCK] Filtrando zonas/bloques...", filter);
    const filtered = mockData.filter(
      (s) =>
        s.Title.toLowerCase().includes(filter.toLowerCase()) ||
        s.Zona.toLowerCase().includes(filter.toLowerCase())
    );
    return Promise.resolve(filtered);
  }

  public getByProvider(providerId: number): Promise<ZonaBloque[]> {
    console.log("🏢 [MOCK] Obteniendo zonas/bloques por proveedor...", providerId);
    return Promise.resolve([...mockData]);
  }
}
