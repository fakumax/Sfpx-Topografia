/**
 * Configuración del sitio SharePoint para provisioning
 * Cambiar estas URLs según el entorno de destino
 */

export const SiteConfig = {
  // URL del tenant de SharePoint
  tenantUrl: "https://raonadev.sharepoint.com",
  
  // URL del sitio donde se desplegará la aplicación
  siteUrl: "https://raonadev.sharepoint.com/sites/demo-escorial/topografia",
  
  // Nombre del sitio
  siteName: "FV-Topografia",
};

/**
 * Grupos de SharePoint a crear
 */
export const Grupos = {
  Administrador: "Administrador",
  Contratista: "Contratista",
  DataManagement: "Data Management",
  Inspectores: "Inspector de Contratos",
  Solicitante: "Solicitante",
  Validador: "Validador",
  Visualizador: "Visualizador",
  SistemaGabinetes: "Sistema Gabinetes",
};

/**
 * Listas a crear con sus campos
 */
export const Listas = {
  Correos: {
    title: "Correos",
    description: "Lista de plantillas de correos electrónicos",
    fields: [
      { name: "Codigo", type: "Text", required: true },
      { name: "From", type: "Text", required: false },
      { name: "To", type: "Note", required: false },
      { name: "Subject", type: "Text", required: false },
      { name: "Body", type: "Note", required: false },
    ],
  },
  HistorialSolicitudes: {
    title: "Historial Solicitudes",
    description: "Historial de cambios en las solicitudes",
    fields: [
      { name: "IdSolicitud", type: "Lookup", lookupList: "Solicitudes", lookupField: "Id", required: false },
      { name: "Rol", type: "Text", required: false },
      { name: "Comentario", type: "Note", required: false },
    ],
  },
  Sector: {
    title: "Sector",
    description: "Catálogo de sectores",
    fields: [
      { name: "NombreBiblioteca", type: "Text", required: false },
    ],
  },
  ServicioSolicitado: {
    title: "ServicioSolicitado",
    description: "Catálogo de servicios solicitados",
    fields: [],
  },
  TipoServicio: {
    title: "TipoServicio",
    description: "Catálogo de tipos de servicio",
    fields: [],
  },
  ZonaBloque: {
    title: "ZonaBloque",
    description: "Catálogo de zonas y bloques",
    fields: [
      { name: "Zona", type: "Text", required: false },
    ],
  },
  Solicitudes: {
    title: "Solicitudes",
    description: "Lista principal de solicitudes topográficas",
    fields: [
      { name: "FechaNecesidad", type: "DateTime", required: false },
      { name: "FechaSolicitud", type: "DateTime", required: false },
      { name: "Sector", type: "Lookup", lookupList: "Sector", lookupField: "Title", required: false },
      { name: "Solicitante", type: "User", required: false },
      { name: "TelefonoDeContacto", type: "Text", required: false },
      { name: "ServicioSolicitado", type: "LookupMulti", lookupList: "ServicioSolicitado", lookupField: "Title", required: false },
      { name: "TipoDeServicio", type: "Lookup", lookupList: "TipoServicio", lookupField: "Title", required: false },
      { name: "DescripcionImputacion", type: "Note", required: false },
      { name: "Distribuir", type: "UserMulti", required: false },
      { name: "ComentariosContratista", type: "Note", required: false },
      { name: "ComentariosInspector", type: "Note", required: false },
      { name: "FechaDeCampoContratista", type: "DateTime", required: false },
      { name: "FechaDeEntregaContratista", type: "DateTime", required: false },
      { name: "DescripcionPedido", type: "Note", required: false },
      { name: "Bloque", type: "Lookup", lookupList: "ZonaBloque", lookupField: "Title", required: false },
      { name: "Estado", type: "Choice", choices: ["Borrador", "Solicitado", "Entrega parcial", "Entrega completa", "Cerrado", "Anulado"], required: false },
      { name: "IdGabinete", type: "Text", required: false },
      { name: "PepOiCeco", type: "Text", required: false },
      { name: "Centro", type: "Text", required: false },
      { name: "Sociedad", type: "Text", required: false },
      { name: "Validadores", type: "UserMulti", required: false },
    ],
  },
};

/**
 * Bibliotecas de documentos a crear
 */
export const Bibliotecas = {
  InformesSolicitudesEjecucionDeProyectos: {
    title: "InformesSolicitudesEjecucionDeProyectos",
    description: "Biblioteca para informes de Ejecución de Proyectos",
  },
  InformesSolicitudesGeologia: {
    title: "InformesSolicitudesGeologia",
    description: "Biblioteca para informes de Geología",
  },
  InformesSolicitudesIngenieria: {
    title: "InformesSolicitudesIngenieria",
    description: "Biblioteca para informes de Ingeniería",
  },
  InformesSolicitudesMedioAmbiente: {
    title: "InformesSolicitudesMedioAmbiente",
    description: "Biblioteca para informes de Medio Ambiente",
  },
  InformesSolicitudesMidstreamGas: {
    title: "InformesSolicitudesMidstreamGas",
    description: "Biblioteca para informes de Midstream Gas",
  },
  InformesSolicitudesMidstreamOil: {
    title: "InformesSolicitudesMidstreamOil",
    description: "Biblioteca para informes de Midstream Oil",
  },
  InformesSolicitudesObras: {
    title: "InformesSolicitudesObras",
    description: "Biblioteca para informes de Obras",
  },
  InformesSolicitudesOtro: {
    title: "InformesSolicitudesOtro",
    description: "Biblioteca para informes de Otro",
  },
  InformesSolicitudesProyectos: {
    title: "InformesSolicitudesProyectos",
    description: "Biblioteca para informes de Proyectos",
  },
  InformesSolicitudesServiciosAuxiliares: {
    title: "InformesSolicitudesServiciosAuxiliares",
    description: "Biblioteca para informes de Servicios Auxiliares",
  },
};

/**
 * Datos iniciales para las listas catálogo
 */
export const DatosIniciales = {
  Sector: [
    { Title: "Ejecución de Proyectos", NombreBiblioteca: "InformesSolicitudesEjecucionDeProyectos" },
    { Title: "Geología", NombreBiblioteca: "InformesSolicitudesGeologia" },
    { Title: "Ingeniería", NombreBiblioteca: "InformesSolicitudesIngenieria" },
    { Title: "Medio Ambiente", NombreBiblioteca: "InformesSolicitudesMedioAmbiente" },
    { Title: "Midstream Gas", NombreBiblioteca: "InformesSolicitudesMidstreamGas" },
    { Title: "Midstream Oil", NombreBiblioteca: "InformesSolicitudesMidstreamOil" },
    { Title: "Obras", NombreBiblioteca: "InformesSolicitudesObras" },
    { Title: "Otro", NombreBiblioteca: "InformesSolicitudesOtro" },
    { Title: "Proyectos", NombreBiblioteca: "InformesSolicitudesProyectos" },
    { Title: "Servicios Auxiliares", NombreBiblioteca: "InformesSolicitudesServiciosAuxiliares" },
  ],
  TipoServicio: [
    { Title: "Topografía" },
    { Title: "Geodesia" },
    { Title: "Cartografía" },
    { Title: "Fotogrametría" },
  ],
  ServicioSolicitado: [
    { Title: "Relevamiento" },
    { Title: "Replanteo" },
    { Title: "Control de obra" },
    { Title: "Nivelación" },
    { Title: "Plano de mensura" },
  ],
  ZonaBloque: [
    { Title: "Loma Campana", Zona: "Neuquén" },
    { Title: "El Orejano", Zona: "Neuquén" },
    { Title: "Bandurria Sur", Zona: "Neuquén" },
    { Title: "La Amarga Chica", Zona: "Neuquén" },
  ],
  Correos: [
    { Codigo: "CO001", From: "noreply@topografia.com", To: "[Solicitante]", Subject: "Solicitud [ID] - Borrador creado", Body: "Estimado/a [NombreDestinatario],<br><br>Se ha creado un borrador de solicitud con ID: [ID].<br><br>Saludos." },
    { Codigo: "CO002", From: "noreply@topografia.com", To: "[Contratistas]", Subject: "Solicitud [ID] - Nueva solicitud", Body: "Estimado/a [NombreDestinatario],<br><br>Se ha enviado una nueva solicitud topográfica con ID: [ID].<br><br>Link: [LinkSolicitud]<br><br>Saludos." },
    { Codigo: "CO003", From: "noreply@topografia.com", To: "[DataManagement];[Validadores]", Subject: "Solicitud [ID] - Entrega parcial", Body: "Estimado/a [NombreDestinatario],<br><br>Se ha realizado una entrega parcial para la solicitud [ID].<br><br>Link: [LinkSolicitud]<br><br>Saludos." },
    { Codigo: "CO004", From: "noreply@topografia.com", To: "[DataManagement];[Validadores]", Subject: "Solicitud [ID] - Entrega completa", Body: "Estimado/a [NombreDestinatario],<br><br>Se ha completado la entrega para la solicitud [ID].<br><br>Link: [LinkSolicitud]<br><br>Saludos." },
    { Codigo: "CO005", From: "noreply@topografia.com", To: "[Contratistas]", Subject: "Solicitud [ID] - Informe devuelto", Body: "Estimado/a [NombreDestinatario],<br><br>El informe de la solicitud [ID] ha sido devuelto para modificaciones.<br><br>Comentario: [Comentario]<br><br>Link: [LinkSolicitud]<br><br>Saludos." },
    { Codigo: "CO006", From: "noreply@topografia.com", To: "[Validadores]", Subject: "Solicitud [ID] - Nuevo informe cargado", Body: "Estimado/a [NombreDestinatario],<br><br>Se ha cargado un nuevo informe para la solicitud [ID].<br><br>Link: [LinkSolicitud]<br><br>Saludos." },
    { Codigo: "CO007", From: "noreply@topografia.com", To: "[Solicitante];[Distribuir]", Subject: "Solicitud [ID] - Cerrada", Body: "Estimado/a [NombreDestinatario],<br><br>La solicitud [ID] ha sido cerrada.<br><br>Saludos." },
    { Codigo: "CO008", From: "noreply@topografia.com", To: "[Solicitante]", Subject: "Solicitud [ID] - Anulada", Body: "Estimado/a [NombreDestinatario],<br><br>La solicitud [ID] ha sido anulada.<br><br>Saludos." },
    { Codigo: "CO009", From: "noreply@topografia.com", To: "[Validadores]", Subject: "Solicitud [ID] - Informe para validación", Body: "Estimado/a [NombreDestinatario],<br><br>Hay un informe pendiente de validación para la solicitud [ID].<br><br>Link: [LinkSolicitud]<br><br>Saludos." },
  ],
};
