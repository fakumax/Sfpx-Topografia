import User from "../../../../../../core/entities/User";
import { IFileAdd } from "../../../Files/FilesComponent";

// Tipos para el formulario
export type FormMode = 'edit' | 'create';

export interface IDatosCabecera {
  Titulo: string;
  Distribuir: any[];
  Bloque: string;
  Sector: string;
  FechaCreacion: Date | null;
  FechaSolicitud?: Date | null;
  Estado: string;
}

export interface IDatosSolicitud {
  DescripcionPedido: string;
  FechaNecesidad: Date | null;
  Validadores: any[];
  ServicioSolicitado: string[];
  TipoServicio: string[];
  Solicitante: User;
  TelefonoDeContacto: string;
  ComentariosInspector: string;
}

export interface IDatosImputacion {
  PepOiCeco: string;
  Centro: string;
  Sociedad: string;
  DescripcionImputacion: string;
}


export interface ILocacion {
  Locacion: string;
  CreadoPor: string;
  Creado: Date;
}

export interface IFormularioCompleto {
  cabecera: IDatosCabecera;
  solicitud: IDatosSolicitud;
  imputacion: IDatosImputacion;
  archivos: IFileAdd[];
  locaciones: ILocacion[];
}

export interface IFormErrors {
  cabecera: Partial<Record<keyof IDatosCabecera, string>>;
  solicitud: Partial<Record<keyof IDatosSolicitud, string>>;
  imputacion: Partial<Record<keyof IDatosImputacion, string>>;
  locaciones: Partial<Record<keyof ILocacion, string>>;
}

export interface IPeoplePickerContext {
  absoluteUrl: string;
  msGraphClientFactory: any;
  spHttpClient: any;
}
