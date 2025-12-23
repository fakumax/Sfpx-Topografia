import * as React from "react";
import * as ReactDom from "react-dom";
import { Version } from "@microsoft/sp-core-library";
import {
  type IPropertyPaneConfiguration,
  PropertyPaneTextField,
} from "@microsoft/sp-property-pane";
import { getSP } from "../../core/pnp/sp/pnpjs-presets";
import { BaseClientSideWebPart } from "@microsoft/sp-webpart-base";
import { IReadonlyTheme } from "@microsoft/sp-component-base";
import TopografiaProviderWrapper from "./components/TopografiaProviderWrapper";
import type { ITopografiaProps } from "./components/ITopografiaProps";
import { Grupo } from "../../core/utils/Constants";
import "../../core/ui/scss/global.module.scss";
import { Utils } from "../../core";
import User from "../../core/entities/User";
import { ISendEmailConfig } from "../../core/entities/ISendEmailConfig";
import * as strings from "TopografiaWebPartStrings";
import { USE_MOCK_DATA, UserMock } from "../../core/api/mock";

export interface ITopografiaWebPartProps {
  urlsConfig: string;
  sendEmailObj: ISendEmailConfig
}

export default class TopografiaWebPart extends BaseClientSideWebPart<ITopografiaWebPartProps> {
  private _userGroup: string = "";

  public async render(): Promise<void> {
    Utils.setEditMode();
    
    let userGroup = "";
    let userEntity: User;

    // Si estamos en modo mock, usamos datos falsos
    if (USE_MOCK_DATA) {
      console.log("🎮 [MODO DEMO] Usando datos mock - no se conecta a SharePoint");
      userEntity = await UserMock.getCurrentUser();
      const mockGroups = await UserMock.getCurrentUserGroups();
      userGroup = mockGroups[0] || Grupo.Administrador;
      this._userGroup = userGroup;
    } else {
      // Modo producción - conectar a SharePoint real
      const sp = getSP();
      try {
        const groups = await sp.web.currentUser.groups();
        userGroup = groups[0]?.Title || Grupo.Ninguno;
        this._userGroup = userGroup;
      } catch (error) {
        userGroup = "Error obteniendo grupo";
        this._userGroup = userGroup;
      }

      const currentUserSP = await sp.web.currentUser();
      userEntity = new User({
        Id: currentUserSP.Id,
        EMail: currentUserSP.Email,
        Name: currentUserSP.Title
      });
    }

    const element: React.ReactElement<ITopografiaProps> = React.createElement(
      TopografiaProviderWrapper,
      {
        initialUser: userEntity,
        userGroup: this._userGroup,
        context: this.context,
        urlsConfig: this.properties.urlsConfig,
        sendEmailObj: this.properties.sendEmailObj,
        isDemoMode: USE_MOCK_DATA, // Pasamos el flag para mostrar banner
      }
    );
    ReactDom.render(element, this.domElement);
  }
  protected async onInit(): Promise<void> {
    await super.onInit();
    getSP(this.context);
  }

  protected onThemeChanged(currentTheme: IReadonlyTheme | undefined): void {
    if (!currentTheme) {
      return;
    }
    const { semanticColors } = currentTheme;
    if (semanticColors) {
      this.domElement.style.setProperty(
        "--bodyText",
        semanticColors.bodyText || null
      );
      this.domElement.style.setProperty("--link", semanticColors.link || null);
      this.domElement.style.setProperty(
        "--linkHovered",
        semanticColors.linkHovered || null
      );
    }
  }

  protected onDispose(): void {
    ReactDom.unmountComponentAtNode(this.domElement);
  }

  protected get dataVersion(): Version {
    return Version.parse("1.0");
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [
        {
          groups: [
            {
              groupName: "Configuración",
              groupFields: [
                PropertyPaneTextField("urlsConfig", {
                  label: "Configuración de URLs (JSON)",
                  multiline: true,
                  description: 'Ejemplo: { "reportes": "url1", "manuales": "url2" }'
                }),
                PropertyPaneTextField('sendEmailObj.url', {
                  label: strings.SendEmailURL
                }),
                PropertyPaneTextField('sendEmailObj.key', {
                  label: strings.SendEmailKey
                })
              ],
            },
          ],
        },
      ],
    };
  }
}
