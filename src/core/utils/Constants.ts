
export const AZURE_URL: string = 'http://localhost:7071';

export const AZURE_ERROR: string = 'AzureError';
export const AZURE_API: string = 'api';

export enum EstadoArchivo {
  Cargado = "Cargado",
  EnRevision = "En revisión",
  Devuelto = "Devuelto para modificaciones",
  Entregado = "Entregado",
  Validado = "Validado"
}

export enum Grupo {
  Ninguno = "Ninguno",
  Contratista = "Contratista",
  DataManagement = "Data Management",
  Inspectores = "Inspector de Contratos",
  Solicitante = "Solicitante",
  Validador = "Validador",
  Visualizador = "Visualizador",
  SistemaGabinetes = "Sistema Gabinetes",
  Administrador = "Administrador",
}

export const enum NivelesDePermisos {
  LEER = "Leer",
  COLABORAR_Y_ASIGNAR_PERMISOS = "Colaborar y asignar permisos",
  CONTROL_TOTAL = "Control total",
}

export enum Lista {
  Correos = "Correos",
  HistorialSolicitudes = "Historial Solicitudes",
  Region = "Region",
  Sector = "Sector",
  ServicioSolicitado = "ServicioSolicitado",
  Solicitudes = "Solicitudes",
  TipoServicio = "TipoServicio",
  ZonaBloque = "ZonaBloque",
}

export enum HistorialTitulo {
  CreacionSolicitud = "Creación de solicitud",
  CargaAdjuntos = "Carga de archivos adjuntos",
  SolicitudEnviada = "Solicitud del estudio topográfico",
  CargaContratista = "Carga de datos contratista",
  CargaInforme = "Carga de informe",
  InformeEnRevision = "Informe en revisión",
  InformeEntregado = "Informe entregado",
  InformeValidado = "Informe validado",
  EntregaParcial = "Entrega parcial de informes",
  EntregaCompleta = "Entrega completa de informes",
  AnulacionSolicitud = "Anulación de solicitud",
  CierreSolicitud = "Cierre de solicitud",
}

export enum Biblioteca {
  InformesSolicitudesEjecucionDeProyectos = "InformesSolicitudesEjecucionDeProyectos",
  InformesSolicitudesGeologia = "InformesSolicitudesGeologia",
  InformesSolicitudesIngenieria = "InformesSolicitudesIngenieria",
  InformesSolicitudesMedioAmbiente = "InformesSolicitudesMedioAmbiente",
  InformesSolicitudesMidstreamGas = "InformesSolicitudesMidstreamGas",
  InformesSolicitudesMidstreamOil = "InformesSolicitudesMidstreamOil",
  InformesSolicitudesObras = "InformesSolicitudesObras",
  InformesSolicitudesOtro = "InformesSolicitudesOtro",
  InformesSolicitudesProyectos = "InformesSolicitudesProyectos",
  InformesSolicitudesServiciosAuxiliares = "InformesSolicitudesServiciosAuxiliares"
}

export enum Estados {
  Borrador = 'Borrador',
  Solicitado = 'Solicitado',
  Entrega_parcial = 'Entrega parcial',
  Entrega_completa = 'Entrega completa',
  Cerrado = 'Cerrado',
  Anulado = 'Anulado'
}

export const GruposAAsignarEnBibliotecaSegunEstado: Record<Estados, Grupo[]> = {
  [Estados.Borrador]: [Grupo.Solicitante],
  [Estados.Solicitado]: [Grupo.Contratista, Grupo.Administrador],
  [Estados.Entrega_parcial]: [Grupo.DataManagement, Grupo.Contratista, Grupo.Validador, Grupo.Solicitante],
  [Estados.Entrega_completa]: [Grupo.DataManagement, Grupo.Contratista, Grupo.Validador, Grupo.Solicitante],
  [Estados.Cerrado]: [],
  [Estados.Anulado]: [],
}

export const GruposAAsignarEnListaSegunEstado: Record<Estados, Grupo[]> = {
  [Estados.Borrador]: [Grupo.Solicitante],
  [Estados.Solicitado]: [Grupo.Contratista, Grupo.Administrador],
  [Estados.Entrega_parcial]: [Grupo.DataManagement, Grupo.Contratista, Grupo.Validador, Grupo.Solicitante],
  [Estados.Entrega_completa]: [Grupo.DataManagement, Grupo.Contratista, Grupo.Validador, Grupo.Solicitante],
  [Estados.Cerrado]: [],
  [Estados.Anulado]: [],
}

export const EstadoColores = {
  Borrador: "#7c90db",
  Solicitado: "#159a8e",
  "Entrega parcial": "#015f7f",
  "Entrega completa": "#015f7f",
  Cerrado: "#7c90db",
  Anulado: "#e53935",
};

export enum Accion {
  GUARDAR = "Guardar",
  GUARDARVIEW = "Guardar datos Locación",
  CANCELAR = "Cancelar",
  VOLVER = "Volver",
  ELIMINAR = "Eliminar",
  RESTAURAR = "Restaurar ítems",
  RESTAURAR_INCOMPLETO = "Debe seleccionar ítems para poder restaurarlos",
  ENTREGA_PARCIAL = "Entrega Parcial",
  ENTREGA_COMPLETA = "Entrega Completa",
  REVISION_ARCHIVO = "Revisión Archivo",
  DEVUELTO = "Devuelto para modificación",
  INFORME_DEVUELTO = "Informe devuelto para modificaciones",
  ENTREGADO = "Entregado",
  VALIDADO = "Validado",
  ANULAR = "Anulado",
}

export const TituloDeAccion: Record<Accion, string> = {
  [Accion.GUARDAR]: "Cargar Solicitud Topográfica",
  [Accion.GUARDARVIEW]: "Guardar cambios en locación",
  [Accion.CANCELAR]: "¿Desea cancelar la operación?",
  [Accion.VOLVER]: "¿Está seguro de que desea salir?",
  [Accion.ELIMINAR]: "¿Está seguro de que desea eliminar el ítem y todos sus datos asociados?",
  [Accion.RESTAURAR]: "¿Está seguro de que desea restaurar el/los ítems seleccionados?",
  [Accion.RESTAURAR_INCOMPLETO]: "Seleccione uno o más ítems.",
  [Accion.ENTREGA_PARCIAL]: "Entrega parcial de Topografía",
  [Accion.ENTREGA_COMPLETA]: "Entrega completa de Topografía",
  [Accion.REVISION_ARCHIVO]: "Cambiar estado",
  [Accion.VALIDADO]: "Cambiar estado",
  [Accion.DEVUELTO]: "Devolver informe",
  [Accion.INFORME_DEVUELTO]: "Informe devuelto",
  [Accion.ENTREGADO]: "Aprobar y entregar archivo",
  [Accion.ANULAR]: "Anular esta solicitud",
}

export const TextoDeAccion: Record<Accion, string> = {
  [Accion.GUARDAR]: "Estás por cargar una nueva solicitud y cambiar el estado de la misma a SOLICITADO ¿Estás seguro?",
  [Accion.GUARDARVIEW]: "Estás por guardar los cambios realizados en locaciones ¿Desea continuar?",
  [Accion.CANCELAR]: "Se perderán todos los cambios que no haya guardado.",
  [Accion.VOLVER]: "Se perderán todos los cambios que no haya guardado.",
  [Accion.ELIMINAR]: `Esta acción dará de baja el ítem, junto con sus anormalidades y acciones definitivas vinculadas. Podrá restaurarlo posteriormente desde la bandeja: "Ítems eliminados".`,
  [Accion.RESTAURAR]: "Esta acción pondrá disponibles nuevamente los ítems seleccionados en la lista de ítems.",
  [Accion.RESTAURAR_INCOMPLETO]: "Para poder restaurar ítems primero debe seleccionarlos.",
  [Accion.ENTREGA_PARCIAL]: "Estás por enviar a Data Management una entrega parcial de informes y cambiar el estado de la solicitud a ENTREGA PARCIAL ¿Estás seguro?",
  [Accion.ENTREGA_COMPLETA]: "Estás por enviar a Data Management una entrega de informes y cambiar el estado de la solicitud a ENTREGA COMPLETA ¿Estás seguro?",
  [Accion.REVISION_ARCHIVO]: "Vas a cambiar el estado del informe a EN REVISIÓN. ¿Estás seguro?",
  [Accion.VALIDADO]: "Vas a cambiar el estado del informe a VALIDADO. ¿Estás seguro?",
  [Accion.DEVUELTO]: "Vas a devolver un informe ¿Estás seguro?",
  [Accion.INFORME_DEVUELTO]: "Este informe precisa modificaciones para ser validado.",
  [Accion.ENTREGADO]: "El archivo será aprobado y entregado. ¿Estás seguro?",
  [Accion.ANULAR]: "La solicitud quedará anulada. ¿Estás seguro?"
}

export const AccionProgresiva: Record<Accion, string> = {
  [Accion.GUARDAR]: "Guardando...",
  [Accion.GUARDARVIEW]: "Guardando...",
  [Accion.CANCELAR]: "Cancelando...",
  [Accion.VOLVER]: "Volviendo...",
  [Accion.ELIMINAR]: "Eliminando...",
  [Accion.RESTAURAR]: "Restaurando...",
  [Accion.RESTAURAR_INCOMPLETO]: "Volviendo...",
  [Accion.ENTREGA_PARCIAL]: "Guardando entrega parcial...",
  [Accion.ENTREGA_COMPLETA]: "Guardando entrega total...",
  [Accion.REVISION_ARCHIVO]: "Guardando estado...",
  [Accion.VALIDADO]: "Guardando estado...",
  [Accion.DEVUELTO]: "Devolviendo archivo para modificación...",
  [Accion.INFORME_DEVUELTO]: "Devolviendo...",
  [Accion.ENTREGADO]: "Entregando archivo...",
  [Accion.ANULAR]: "Anulando solicitud...",
}

export enum Carpetas {
  Gabinetes = 'Gabinetes',
  Solicitante = 'Solicitante'
}

export enum FormNewEditSection {
  Cabecera = 'cabecera',
  Solicitud = 'solicitud',
  Imputacion = 'imputacion',
  Locaciones = 'locaciones',
}

export enum Mode {
  Edit = 'edit',
  Create = 'create'
}

/**
 * Códigos de email para la lista "Correos" en SharePoint
 */
export const CodEmail = {
  SOLICITUD_BORRADOR: "CO001",
  SOLICITUD_SOLICITADO: "CO002",
  ENTREGA_PARCIAL: "CO003",
  ENTREGA_COMPLETA: "CO004",
  INFORME_DEVUELTO: "CO005",
  INFORME_CARGADO: "CO006",
  SOLICITUD_CERRADA: "CO007",
  SOLICITUD_ANULADA: "CO008",
  INFORME_ENTREGADO_VALIDACION: "CO009",
};

export const TokenEmail = {
  Solicitante: "Solicitante",
  Distribuir: "Distribuir",
  Validadores: "Validadores",
  Contratistas: "Contratistas",
  DataManagement: "DataManagement",
  Solicitantes: "Solicitantes",
};

export const LOGO_BASE64 =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHgAAAAjCAYAAABfLc7mAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAutJREFUeNrsW91t2zAQVo281yO4yABRJ4g6QaQJYk+QeALbE8SZoMoE9gZxJog6QAF1A/W9D70DyJYQJJV3pETavQ8gZFv8OfI73h1PcpIIBAKBQCAIgQ/ml6viewaXjNFP+etwXdtWhnEWcFkyxqlgnGOrrxwu6Qhr87HV7xuUBsrRZq4g1xwujwE4PYF8pz9ymHfwBgh2xxRsS6i7YRBcQtl3/L5Q/Y0NrfhPsEYoxw7Wq+mrjPeg3g18zEOQrD/MOgRbw2VF7HADk0ktd2/KIRfkWvUs6DHAAuIGeLeY87fQJnrWo30lg+SvlvWeiP2iSVwN7JQ60Nqh5Xi1VeyoCDZILgl9pTDZ7T92b0708RVD0abEnKDYcRGssFaL7GyqVdBBWQw0x8WQn3NApfyUWSpmX6jYy1gJvhq6qQKFAv2N0lZbU/255/c5QbZiRPO7NiPN1iliwzhJPBCt3RC+OLS9IxGsfRxMHM3kgaDRj9Bu3zLNuSsBY0ONiSeJd+LRK/Usg3P0bGui9aAYqe6IpnrBNM2lqRyBsL6URMeMoFnbLg2xCD4oprkaipgn3sn/F8HaL0Kx9YsZ7N4DwTQ3jv7HX2CirA8B9UUQrCLagtCERO5IETMHD9Sz+llG0T0kVyro8nn+w6CqimDn6vwxNVX706MMGaPZwshduBGsOwJBbhPeA4M29l2CjQzMJzetc3GuF4qIxuMRCfHKbLfzsoNbkWbqeEQ4qdz31GjLnDn09RwwXeo9yOryx1y/WRH9eYwo1ekiuTiCdRIk4eWKUSlWEQVVLJMYw5FuVIKNJAj13PgcQ1DFACo0JmE+xb5zffjgszatUH5QyZ0gGEQFeiHUvzWjaCH4L14izVbVvi3DLBFcNIRgIVggBAuEYIEQLIiY4PmZzXsqeW9Cy+VMsHo4Tn3gcK8ezSUexl8ymt1PRDD1Xw0p42WD4fXxtBv63teqk2nedtgR69cTERzFGyoCgeBc8VuAAQDflAB7yYZFFwAAAABJRU5ErkJggg==";
