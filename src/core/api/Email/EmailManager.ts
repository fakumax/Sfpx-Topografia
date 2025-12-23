import { SPFI } from "@pnp/sp";
import { getSP } from "../../pnp/sp/pnpjs-presets";
import Email from "../../entities/Email";
import { ISendEmailConfig } from "../../entities/ISendEmailConfig";
import { Grupo, Lista, LOGO_BASE64, TokenEmail } from "../../utils/Constants";

export interface ISolicitudEmailData {
  Id: number;
  Title?: string;
  Estado?: string;
  Solicitante?: { Title?: string; Name?: string; DisplayName?: string; EMail?: string };
  Contratista?: { Title?: string; Name?: string; DisplayName?: string; EMail?: string };
  Sector?: { Title?: string };
  Bloque?: { Title?: string };
  Distribuir?: { Title?: string; Name?: string; DisplayName?: string; EMail?: string; Email?: string; secondaryText?: string; text?: string }[];
  Validadores?: { Title?: string; Name?: string; DisplayName?: string; EMail?: string; Email?: string; secondaryText?: string; text?: string }[];
}

export interface IEmailParams {
  codigo: string;
  solicitud: ISolicitudEmailData;
  linkSolicitud: string;
  sendEmailConfig: ISendEmailConfig;
  comentario?: string;
}

export default class EmailManager {
  private _sp: SPFI;
  private bodyTokens: Set<string> = new Set();
  private toTokens: Set<string> = new Set();

  constructor() {
    this._sp = getSP();
  }

  public async sendEmail(params: IEmailParams): Promise<void> {
    const { codigo, solicitud, linkSolicitud, sendEmailConfig, comentario } = params;

    try {
      const filter = `Codigo eq '${codigo}'`;
      const correos = await this._sp.web.lists
        .getByTitle(Lista.Correos)
        .items.select("From", "To", "Subject", "Body")
        .filter(filter)();

      if (correos.length === 0) {
        throw new Error(`No se encontró el correo con código: ${codigo}`);
      }

      const correo = correos[0];

      this.extractTokens(correo.To, "To");
      this.extractTokens(correo.Body, "Body");

      const destinatarios = await this.resolveDestinatarios(solicitud);
      const subject = correo.Subject?.replace(/\[ID\]/g, String(solicitud.Id)) || "";

      await Promise.all(
        destinatarios.map(async (destinatario) => {
          const bodyPersonalizado = this.replaceBodyTokens(
            correo.Body,
            solicitud,
            linkSolicitud,
            comentario,
            destinatario.name
          );

          const email = new Email();
          email.From = correo.From || "";
          email.To = [destinatario.email];
          email.Subject = subject;
          email.Body = bodyPersonalizado;

          await this.send(email, sendEmailConfig);
        })
      );

      this.bodyTokens.clear();
      this.toTokens.clear();

    } catch (error) {
      console.error("Error al enviar el correo:", error);
      throw error;
    }
  }

  private getNombrePersona(persona: any): string {
    if (!persona) return "";
    return persona.Title || persona.Name || persona.DisplayName || persona.text || "";
  }

  private getEmailPersona(persona: any): string {
    if (!persona) return "";
    return persona.EMail || persona.Email || persona.secondaryText || persona.mail || "";
  }

  private extractTokens(text: string, type: "To" | "Body"): void {
    if (!text || typeof text !== "string") return;

    const matches = text.match(/\[[^\]]+\]/g);
    if (matches) {
      for (const match of matches) {
        if (type === "To") {
          const cleanMatch = match.replace(/\[|\]/g, "");
          this.toTokens.add(cleanMatch);
        } else {
          this.bodyTokens.add(match);
        }
      }
    }
  }

  private async resolveDestinatarios(solicitud: ISolicitudEmailData): Promise<{ email: string; name: string }[]> {
    const destinatariosMap: Map<string, string> = new Map();

    for (const token of Array.from(this.toTokens)) {
      switch (token) {
        case TokenEmail.Solicitante:
          {
            const emailSolicitante = this.getEmailPersona(solicitud.Solicitante);
            if (emailSolicitante) {
              const nombreSolicitante = this.getNombrePersona(solicitud.Solicitante);
              destinatariosMap.set(emailSolicitante, nombreSolicitante);
            }
          }
          break;

        case TokenEmail.Distribuir:
          if (solicitud.Distribuir && Array.isArray(solicitud.Distribuir)) {
            solicitud.Distribuir.forEach((d) => {
              const email = this.getEmailPersona(d);
              if (email) destinatariosMap.set(email, this.getNombrePersona(d));
            });
          }
          break;

        case TokenEmail.Validadores:
          if (solicitud.Validadores && Array.isArray(solicitud.Validadores)) {
            solicitud.Validadores.forEach((v) => {
              const email = this.getEmailPersona(v);
              if (email) destinatariosMap.set(email, this.getNombrePersona(v));
            });
          }
          break;

        case TokenEmail.Contratistas:
        case TokenEmail.DataManagement:
        case TokenEmail.Solicitantes:
          try {
            const groupName = this.getSharePointGroupName(token);
            const usuarios = await this._sp.utility.expandGroupsToPrincipals([groupName]);
            usuarios.forEach((u: any) => {
              if (u.Email) destinatariosMap.set(u.Email, u.DisplayName || u.Title || "");
            });
          } catch (error) {
            console.error(`Error expandiendo grupo ${token}:`, error);
          }
          break;

        default:
          try {
            const usuarios = await this._sp.utility.expandGroupsToPrincipals([token]);
            usuarios.forEach((u: any) => {
              if (u.Email) destinatariosMap.set(u.Email, u.DisplayName || u.Title || "");
            });
          } catch (error) {
            console.warn(`Token no reconocido: ${token}`);
          }
          break;
      }
    }

    return Array.from(destinatariosMap.entries()).map(([email, name]) => ({ email, name }));
  }

  private getSharePointGroupName(token: string): string {
    const groupMap: Record<string, string> = {
      Contratistas: Grupo.Contratista,
      DataManagement: Grupo.DataManagement,
      Solicitantes: Grupo.Solicitante,
      Validadores: Grupo.Validador,
    };
    return groupMap[token] || token;
  }

  private replaceBodyTokens(
    body: string,
    solicitud: ISolicitudEmailData,
    linkSolicitud: string,
    comentario?: string,
    nombreDestinatario?: string
  ): string {
    if (!body) return "";

    let result = body;

    for (const token of Array.from(this.bodyTokens)) {
      let value = "";

      switch (token) {
        case "[ID]":
          value = String(solicitud.Id);
          break;
        case "[TITULO]":
          value = solicitud.Title || "-";
          break;
        case "[ESTADO]":
          value = solicitud.Estado || "-";
          break;
        case "[USUARIO]":
          value = nombreDestinatario || "-";
          break;
        case "[SOLICITANTE]":
          value =
            solicitud.Solicitante?.Title ||
            solicitud.Solicitante?.Name ||
            solicitud.Solicitante?.DisplayName ||
            "-";
          break;
        case "[SECTOR]":
          value = solicitud.Sector?.Title || "-";
          break;
        case "[BLOQUE]":
          value = solicitud.Bloque?.Title || "-";
          break;
        case "[CONTRATISTA]":
          value = solicitud.Contratista?.Title || "-";
          break;
        case "[LINK]":
          value = `<a href="${linkSolicitud}" target="_blank">Ver Solicitud</a>`;
          break;
        case "[COMENTARIO]":
          value = comentario || "-";
          break;
        case "[LOGO_BASE64]":
          value = LOGO_BASE64;
          break;
        default:
          value = "-";
          break;
      }

      const escapedToken = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      result = result.replace(new RegExp(escapedToken, "g"), value);
    }

    return result;
  }

  private async send(email: Email, sendEmailConfig: ISendEmailConfig): Promise<void> {
    try {
      const bodyData = {
        to: email.To,
        subject: email.Subject,
        body: email.Body,
        isHtml: true,
      };

      const response = await fetch(`${sendEmailConfig.url}/api/Graph/sendMail`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": sendEmailConfig.key,
        },
        body: JSON.stringify(bodyData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Error al enviar email: ${response.status} ${response.statusText} - ${errorText}`);
      }

      console.log("Email enviado correctamente");
    } catch (error) {
      console.error("Error enviando email:", error);
      throw error;
    }
  }
}
