import { WebPartContext } from "@microsoft/sp-webpart-base";
import User from "../../../core/entities/User";
import { ISendEmailConfig } from "../../../core/entities/ISendEmailConfig";

export interface ITopografiaProps {
  initialUser?: User;
  userGroup?: string;
  context?: WebPartContext;
  sendEmailObj?: ISendEmailConfig;
  urlsConfig?: string | {
    reportes?: string;
    manuales?: string;
    [key: string]: any;
  };
  isDemoMode?: boolean; // Indica si está en modo demo/mock
}

