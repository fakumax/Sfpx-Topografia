import * as moment from 'moment';

/**
 * Formatea una fecha para SharePoint (ISO string)
 */
export const formatDateForSharePoint = (date: Date | null): string | null => {
  if (!date) return null;
  return moment(date).toISOString();
};

/**
 * Parsea una fecha desde SharePoint
 */
export const parseSharePointDate = (dateString: string | null): Date | null => {
  if (!dateString) return null;
  return moment(dateString).toDate();
};

/**
 * Sube archivos a SharePoint
 */
export const uploadFilesToSharePoint = async (
  files: File[],
  listName: string,
  itemId: number,
  dataSource: any
): Promise<void> => {
  if (files.length === 0) return;

  try {
    await dataSource.addMultiple(files, itemId);
  } catch (error) {
    console.error('Error subiendo archivos:', error);
    throw error;
  }
};

/**
 * Obtiene el icono de Fluent UI según la extensión del archivo
 */
export const getFileIcon = (fileName: string): string => {
  const extension = fileName.split('.').pop()?.toLowerCase();
  const iconMap: Record<string, string> = {
    pdf: 'PDF',
    doc: 'WordDocument',
    docx: 'WordDocument',
    xls: 'ExcelDocument',
    xlsx: 'ExcelDocument',
    jpg: 'Photo2',
    jpeg: 'Photo2',
    png: 'FileImage',
    gif: 'FileImage',
  };
  return iconMap[extension || ''] || 'Page';
};

/**
 * Valida el tamaño de un archivo (en MB)
 */
export const validateFileSize = (file: File, maxSizeMB: number = 5): boolean => {
  const fileSizeMB = file.size / (1024 * 1024);
  return fileSizeMB <= maxSizeMB;
};

/**
 * Valida la extensión de un archivo
 */
export const validateFileExtension = (
  fileName: string,
  allowedExtensions: string[] = ['jpg', 'jpeg', 'png', 'gif', 'pdf', 'doc', 'docx']
): boolean => {
  const extension = fileName.split('.').pop()?.toLowerCase();
  return extension ? allowedExtensions.includes(extension) : false;
};

/**
 * Formatea el tamaño de un archivo para mostrar
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Transforma datos del formulario a formato SharePoint
 */
export const transformFormToSharePointItem = (formData: any): any => {
  return {
    Title: formData.cabecera.Titulo,
    Bloque: formData.cabecera.Bloque,
    Sector: formData.cabecera.Sector,
    DescripcionPedido: formData.solicitud.DescripcionPedido,
    FechaNecesidad: formatDateForSharePoint(formData.solicitud.FechaNecesidad),
    ServicioSolicitado: formData.solicitud.ServicioSolicitado,
    TipoServicio: formData.solicitud.TipoServicio,
    Solicitante: formData.solicitud.Solicitante,
    TelefonoDeContacto: formData.solicitud.TelefonoDeContacto,
    ComentariosInspector: formData.solicitud.ComentariosInspector,
    PepOiCeco: formData.imputacion.PepOiCeco,
    Centro: formData.imputacion.Centro,
    Sociedad: formData.imputacion.Sociedad,
    DescripcionImputacion: formData.imputacion.DescripcionImputacion,
    // Agregar campos de PeoplePicker
    DistribuirId: formData.cabecera.Distribuir?.map((p: any) => p.id),
    ValidadoresId: formData.solicitud.Validadores?.map((p: any) => p.id),
  };
};

/**
 * Transforma un item de SharePoint a formato del formulario
 */
export const transformSharePointItemToForm = (item: any): any => {
  return {
    cabecera: {
      Titulo: item.Title || '',
      Distribuir: item.Distribuir || [],
      Bloque: item.Bloque || '',
      Sector: item.Sector || '',
      FechaCreacion: parseSharePointDate(item.Created),
    },
    solicitud: {
      DescripcionPedido: item.DescripcionPedido || '',
      FechaNecesidad: parseSharePointDate(item.FechaNecesidad),
      Validadores: item.Validadores || [],
      ServicioSolicitado: item.ServicioSolicitado || '',
      TipoServicio: item.TipoServicio || '',
      Solicitante: item.Solicitante || '',
      TelefonoDeContacto: item.TelefonoDeContacto || '',
      ComentariosInspector: item.ComentariosInspector || '',
    },
    imputacion: {
      PepOiCeco: item.PepOiCeco || '',
      Centro: item.Centro || '',
      Sociedad: item.Sociedad || '',
      DescripcionImputacion: item.DescripcionImputacion || '',
    },
    archivos: [],
    locaciones: item.Locaciones || [],
  };
};
