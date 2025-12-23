import { TipoServicio } from "../../entities";
import ITipoServicioDatasource from "../TipoServicio/ITipoServicioDatasource";

// Datos mock de tipos de servicio
const mockTiposServicio: TipoServicio[] = [
  new TipoServicio({
    Id: 1,
    Title: "Topografía",
  }),
  new TipoServicio({
    Id: 2,
    Title: "Geodesia",
  }),
  new TipoServicio({
    Id: 3,
    Title: "Cartografía",
  }),
  new TipoServicio({
    Id: 4,
    Title: "Fotogrametría",
  }),
  new TipoServicio({
    Id: 5,
    Title: "Batimetría",
  }),
];

let mockData = [...mockTiposServicio];
let nextId = 6;

export default class TipoServicioMock implements ITipoServicioDatasource<TipoServicio> {
  public listTitle: string = "Tipos de Servicio (MOCK)";

  public getCount(): Promise<number> {
    console.log("📊 [MOCK] Contando tipos de servicio...");
    return Promise.resolve(mockData.length);
  }

  public getItems(): Promise<TipoServicio[]> {
    console.log("📋 [MOCK] Obteniendo tipos de servicio...");
    return Promise.resolve([...mockData]);
  }

  public add(item: Partial<TipoServicio>): Promise<TipoServicio> {
    console.log("➕ [MOCK] Agregando tipo de servicio...", item);
    const newItem = new TipoServicio({
      ...item,
      Id: nextId++,
    });
    mockData.push(newItem);
    return Promise.resolve(newItem);
  }

  public edit(item: Partial<TipoServicio>): Promise<TipoServicio> {
    console.log("✏️ [MOCK] Editando tipo de servicio...", item);
    const index = mockData.findIndex((s) => s.Id === item.Id);
    if (index !== -1) {
      mockData[index] = new TipoServicio({ ...mockData[index], ...item });
    }
    return Promise.resolve(mockData[index]);
  }

  public delete(id: number): Promise<void> {
    console.log("🗑️ [MOCK] Eliminando tipo de servicio...", id);
    mockData = mockData.filter((s) => s.Id !== id);
    return Promise.resolve();
  }

  public getById(id: number): Promise<TipoServicio> {
    console.log("🔍 [MOCK] Obteniendo tipo de servicio por ID...", id);
    const item = mockData.find((s) => s.Id === id);
    return Promise.resolve(item || mockData[0]);
  }

  public getFilteredItems(filter: string): Promise<TipoServicio[]> {
    console.log("🔎 [MOCK] Filtrando tipos de servicio...", filter);
    const filtered = mockData.filter((s) =>
      s.Title.toLowerCase().includes(filter.toLowerCase())
    );
    return Promise.resolve(filtered);
  }

  public getByProvider(): Promise<TipoServicio[]> {
    console.log("🏢 [MOCK] Obteniendo tipos de servicio por proveedor...");
    return Promise.resolve([...mockData]);
  }
}
