import { Solicitud } from "../../entities";
import ISolicitudDatasource from "../Solicitud/ISolicitudDatasource";

// Datos mock de solicitudes
const mockSolicitudes: Solicitud[] = [
  new Solicitud({
    Id: 1,
    Title: "SOL-001",
    Estado: "Solicitado",
    FechaSolicitud: new Date("2025-01-15").toISOString(),
    FechaNecesidad: new Date("2025-02-01").toISOString(),
    Created: new Date("2025-01-15").toISOString(),
    DescripcionPedido: "Relevamiento topográfico de terreno para nuevo pozo exploratorio",
    DescripcionImputacion: "CAPEX - Exploración Loma Campana 2025",
    TelefonoDeContacto: "11-4567-8900",
    Solicitante: { Id: 1, Title: "Juan Pérez", EMail: "juan.perez@demo.com" },
    Sector: { Id: 1, Title: "Geología", NombreBiblioteca: "InformesSolicitudesGeologia" },
    TipoDeServicio: { Id: 1, Title: "Topografía" },
    ServicioSolicitado: [{ Id: 1, Title: "Relevamiento" }],
    Bloque: { Id: 1, Title: "Loma Campana" },
    PepOiCeco: "PEP-2025-001",
    Centro: "Centro Norte",
    Sociedad: "Energía Patagonia S.A.",
    IdGabinete: "GAB-2025-001",
    Distribuir: [{ Id: 1, Title: "Juan Pérez", EMail: "juan.perez@demo.com" }],
    Validadores: [{ Id: 5, Title: "Roberto Sánchez", EMail: "roberto.sanchez@demo.com" }],
    ComentariosContratista: "",
    ComentariosInspector: "",
    FechaDeCampoContratista: "",
    FechaDeEntregaContratista: "",
  }),
  new Solicitud({
    Id: 2,
    Title: "SOL-002",
    Estado: "Entrega parcial",
    FechaSolicitud: new Date("2025-01-10").toISOString(),
    FechaNecesidad: new Date("2025-01-25").toISOString(),
    Created: new Date("2025-01-10").toISOString(),
    DescripcionPedido: "Control de obra en zona de ductos - Tramo 3",
    DescripcionImputacion: "OPEX - Mantenimiento de ductos",
    TelefonoDeContacto: "11-2345-6789",
    Solicitante: { Id: 2, Title: "María García", EMail: "maria.garcia@demo.com" },
    Sector: { Id: 2, Title: "Ingeniería", NombreBiblioteca: "InformesSolicitudesIngenieria" },
    TipoDeServicio: { Id: 2, Title: "Geodesia" },
    ServicioSolicitado: [{ Id: 2, Title: "Control de obra" }],
    Bloque: { Id: 2, Title: "El Orejano" },
    PepOiCeco: "PEP-2025-002",
    Centro: "Centro Sur",
    Sociedad: "Energía Patagonia S.A.",
    IdGabinete: "GAB-2025-002",
    Distribuir: [
      { Id: 2, Title: "María García", EMail: "maria.garcia@demo.com" },
      { Id: 4, Title: "Ana Martínez", EMail: "ana.martinez@demo.com" }
    ],
    Validadores: [{ Id: 5, Title: "Roberto Sánchez", EMail: "roberto.sanchez@demo.com" }],
    ComentariosContratista: "Primera entrega realizada el 20/01",
    ComentariosInspector: "Pendiente entrega de planos finales",
    FechaDeCampoContratista: new Date("2025-01-18").toISOString(),
    FechaDeEntregaContratista: new Date("2025-01-20").toISOString(),
  }),
  new Solicitud({
    Id: 3,
    Title: "SOL-003",
    Estado: "Borrador",
    FechaSolicitud: new Date("2025-01-20").toISOString(),
    FechaNecesidad: new Date("2025-02-15").toISOString(),
    Created: new Date("2025-01-20").toISOString(),
    DescripcionPedido: "Plano de mensura para nueva locación de pozo horizontal",
    DescripcionImputacion: "CAPEX - Desarrollo Bandurria Sur",
    TelefonoDeContacto: "11-9876-5432",
    Solicitante: { Id: 3, Title: "Carlos López", EMail: "carlos.lopez@demo.com" },
    Sector: { Id: 3, Title: "Proyectos", NombreBiblioteca: "InformesSolicitudesProyectos" },
    TipoDeServicio: { Id: 1, Title: "Topografía" },
    ServicioSolicitado: [{ Id: 5, Title: "Plano de mensura" }],
    Bloque: { Id: 3, Title: "Bandurria Sur" },
    PepOiCeco: "PEP-2025-003",
    Centro: "Centro Norte",
    Sociedad: "Energía Patagonia S.A.",
    IdGabinete: "",
    Distribuir: [{ Id: 3, Title: "Carlos López", EMail: "carlos.lopez@demo.com" }],
    Validadores: [],
    ComentariosContratista: "",
    ComentariosInspector: "",
    FechaDeCampoContratista: "",
    FechaDeEntregaContratista: "",
  }),
  new Solicitud({
    Id: 4,
    Title: "SOL-004",
    Estado: "Cerrado",
    FechaSolicitud: new Date("2024-12-01").toISOString(),
    FechaNecesidad: new Date("2024-12-15").toISOString(),
    Created: new Date("2024-12-01").toISOString(),
    DescripcionPedido: "Nivelación de camino de acceso a locación PAD-15",
    DescripcionImputacion: "OPEX - Infraestructura vial",
    TelefonoDeContacto: "11-1111-2222",
    Solicitante: { Id: 1, Title: "Juan Pérez", EMail: "juan.perez@demo.com" },
    Sector: { Id: 7, Title: "Obras", NombreBiblioteca: "InformesSolicitudesObras" },
    TipoDeServicio: { Id: 1, Title: "Topografía" },
    ServicioSolicitado: [{ Id: 4, Title: "Nivelación" }],
    Bloque: { Id: 4, Title: "La Amarga Chica" },
    PepOiCeco: "PEP-2024-050",
    Centro: "Centro Sur",
    Sociedad: "Energía Patagonia S.A.",
    IdGabinete: "GAB-2024-050",
    Distribuir: [{ Id: 1, Title: "Juan Pérez", EMail: "juan.perez@demo.com" }],
    Validadores: [{ Id: 5, Title: "Roberto Sánchez", EMail: "roberto.sanchez@demo.com" }],
    ComentariosContratista: "Trabajo finalizado sin observaciones",
    ComentariosInspector: "Aprobado - Cumple especificaciones técnicas",
    FechaDeCampoContratista: new Date("2024-12-05").toISOString(),
    FechaDeEntregaContratista: new Date("2024-12-10").toISOString(),
  }),
  new Solicitud({
    Id: 5,
    Title: "SOL-005",
    Estado: "Entrega completa",
    FechaSolicitud: new Date("2025-01-05").toISOString(),
    FechaNecesidad: new Date("2025-01-20").toISOString(),
    Created: new Date("2025-01-05").toISOString(),
    DescripcionPedido: "Replanteo de instalaciones de superficie - Estación de bombeo",
    DescripcionImputacion: "CAPEX - Instalaciones de superficie",
    TelefonoDeContacto: "11-3333-4444",
    Solicitante: { Id: 2, Title: "María García", EMail: "maria.garcia@demo.com" },
    Sector: { Id: 1, Title: "Geología", NombreBiblioteca: "InformesSolicitudesGeologia" },
    TipoDeServicio: { Id: 1, Title: "Topografía" },
    ServicioSolicitado: [{ Id: 2, Title: "Replanteo" }],
    Bloque: { Id: 1, Title: "Loma Campana" },
    PepOiCeco: "PEP-2025-005",
    Centro: "Centro Norte",
    Sociedad: "Energía Patagonia S.A.",
    IdGabinete: "GAB-2025-005",
    Distribuir: [
      { Id: 2, Title: "María García", EMail: "maria.garcia@demo.com" },
      { Id: 1, Title: "Juan Pérez", EMail: "juan.perez@demo.com" }
    ],
    Validadores: [{ Id: 6, Title: "Laura Fernández", EMail: "laura.fernandez@demo.com" }],
    ComentariosContratista: "Entrega completa de documentación",
    ComentariosInspector: "Conforme - Listo para cierre",
    FechaDeCampoContratista: new Date("2025-01-12").toISOString(),
    FechaDeEntregaContratista: new Date("2025-01-18").toISOString(),
  }),
  // === SOLICITUDES DEL USUARIO ACTUAL (Juan Pérez) - COMPLETAS ===
  new Solicitud({
    Id: 6,
    Title: "SOL-006",
    Estado: "Borrador",
    FechaSolicitud: new Date("2025-12-20").toISOString(),
    FechaNecesidad: new Date("2026-01-15").toISOString(),
    Created: new Date("2025-12-20").toISOString(),
    DescripcionPedido: "Relevamiento para nueva plataforma de perforación en zona norte del yacimiento",
    DescripcionImputacion: "Imputación a proyecto CAPEX 2025 - Desarrollo Aguada Pichana",
    TelefonoDeContacto: "11-4567-8900",
    Solicitante: { Id: 1, Title: "Juan Pérez", EMail: "juan.perez@demo.com" },
    Sector: { Id: 1, Title: "Geología", NombreBiblioteca: "InformesSolicitudesGeologia" },
    TipoDeServicio: { Id: 1, Title: "Topografía" },
    ServicioSolicitado: [{ Id: 1, Title: "Relevamiento" }, { Id: 7, Title: "Modelado 3D" }],
    Bloque: { Id: 5, Title: "Aguada Pichana Este" },
    PepOiCeco: "PEP-2025-006",
    Centro: "Centro Norte",
    Sociedad: "Energía Patagonia S.A.",
    IdGabinete: "",
    Distribuir: [
      { Id: 1, Title: "Juan Pérez", EMail: "juan.perez@demo.com" },
      { Id: 4, Title: "Ana Martínez", EMail: "ana.martinez@demo.com" }
    ],
    Validadores: [
      { Id: 5, Title: "Roberto Sánchez", EMail: "roberto.sanchez@demo.com" }
    ],
    ComentariosContratista: "",
    ComentariosInspector: "",
    FechaDeCampoContratista: "",
    FechaDeEntregaContratista: "",
  }),
  new Solicitud({
    Id: 7,
    Title: "SOL-007",
    Estado: "Solicitado",
    FechaSolicitud: new Date("2025-12-22").toISOString(),
    FechaNecesidad: new Date("2026-01-10").toISOString(),
    Created: new Date("2025-12-22").toISOString(),
    DescripcionPedido: "Control de movimiento de suelos en zona de construcción de planta compresora",
    DescripcionImputacion: "OPEX - Mantenimiento área Fortín de Piedra",
    TelefonoDeContacto: "11-4567-8900",
    Solicitante: { Id: 1, Title: "Juan Pérez", EMail: "juan.perez@demo.com" },
    Sector: { Id: 2, Title: "Ingeniería", NombreBiblioteca: "InformesSolicitudesIngenieria" },
    TipoDeServicio: { Id: 1, Title: "Topografía" },
    ServicioSolicitado: [{ Id: 3, Title: "Control de obra" }, { Id: 6, Title: "Cálculo de volúmenes" }],
    Bloque: { Id: 7, Title: "Fortín de Piedra" },
    PepOiCeco: "PEP-2025-007",
    Centro: "Centro Sur",
    Sociedad: "Energía Patagonia S.A.",
    IdGabinete: "GAB-2025-101",
    Distribuir: [
      { Id: 1, Title: "Juan Pérez", EMail: "juan.perez@demo.com" },
      { Id: 2, Title: "María García", EMail: "maria.garcia@demo.com" },
      { Id: 3, Title: "Carlos López", EMail: "carlos.lopez@demo.com" }
    ],
    Validadores: [
      { Id: 5, Title: "Roberto Sánchez", EMail: "roberto.sanchez@demo.com" },
      { Id: 6, Title: "Laura Fernández", EMail: "laura.fernandez@demo.com" }
    ],
    ComentariosContratista: "Pendiente de asignación de equipo de campo",
    ComentariosInspector: "Prioridad alta por cronograma de obra",
    FechaDeCampoContratista: "",
    FechaDeEntregaContratista: "",
  }),
];

let mockData = [...mockSolicitudes];
let nextId = 8;

export default class SolicitudMock implements ISolicitudDatasource<Solicitud> {
  public listTitle: string = "Solicitudes (MOCK)";

  public getCount(): Promise<number> {
    console.log("📊 [MOCK] Contando solicitudes...");
    return Promise.resolve(mockData.length);
  }

  public getItems(): Promise<Solicitud[]> {
    console.log("📋 [MOCK] Obteniendo solicitudes...");
    return Promise.resolve([...mockData]);
  }

  public add(item: Solicitud): Promise<Solicitud> {
    console.log("➕ [MOCK] Agregando solicitud...", item);
    const newItem = new Solicitud({
      ...item,
      Id: nextId++,
      Title: `SOL-${String(nextId).padStart(3, "0")}`,
      Created: new Date().toISOString(),
    });
    mockData.push(newItem);
    return Promise.resolve(newItem);
  }

  public edit(item: Solicitud): Promise<Solicitud> {
    console.log("✏️ [MOCK] Editando solicitud...", item);
    const index = mockData.findIndex((s) => s.Id === item.Id);
    if (index !== -1) {
      mockData[index] = item;
    }
    return Promise.resolve(item);
  }

  public delete(itemId: number): Promise<void> {
    console.log("🗑️ [MOCK] Eliminando solicitud...", itemId);
    mockData = mockData.filter((s) => s.Id !== itemId);
    return Promise.resolve();
  }

  public getById(itemId: number): Promise<Solicitud> {
    console.log("🔍 [MOCK] Obteniendo solicitud por ID...", itemId);
    const item = mockData.find((s) => s.Id === itemId);
    return Promise.resolve(item || mockData[0]);
  }

  public getFilteredItems(filter: string): Promise<Solicitud[]> {
    console.log("🔎 [MOCK] Filtrando solicitudes...", filter);
    const filtered = mockData.filter(
      (s) =>
        s.Title?.toLowerCase().includes(filter.toLowerCase()) ||
        s.Estado?.toLowerCase().includes(filter.toLowerCase()) ||
        s.DescripcionPedido?.toLowerCase().includes(filter.toLowerCase())
    );
    return Promise.resolve(filtered);
  }

  public getByProvider(providerId: number): Promise<Solicitud[]> {
    console.log("🏢 [MOCK] Obteniendo solicitudes por proveedor...", providerId);
    return Promise.resolve([...mockData]);
  }

  public getByIdGabinete(idGabinete: string): Promise<Solicitud> {
    console.log("🔍 [MOCK] Obteniendo solicitud por IdGabinete...", idGabinete);
    const item = mockData.find((s) => s.IdGabinete === idGabinete);
    return Promise.resolve(item || mockData[0]);
  }
}

