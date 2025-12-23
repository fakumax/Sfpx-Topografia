import PermisosDatasource from "../api/Permisos/PermisosDatasource";
import UserInfo from "../api/UserInfo";
import { Grupo, NivelesDePermisos } from "./Constants";

export default class Utils {
  public static getVersion() {
    var json = require('../../../config/package-solution.json');
    return json["solution"]["version"];
  }

  public static validateAndSanitizeUrl(url: string): string {
    if (!url || typeof url !== 'string') {
      return '';
    }
    //limpia potenciales scripts
    const sanitized = url.replace(/javascript:/gi, '')
      .replace(/data:/gi, '')
      .replace(/vbscript:/gi, '')
      .replace(/on\w+=/gi, '')
      .replace(/<script[^>]*>.*?<\/script>/gi, '')
      .replace(/<[^>]*>/g, '');

    if (sanitized.indexOf('/') === 0 || sanitized.indexOf('SitePages/') !== -1 || sanitized.indexOf('_layouts/') !== -1) {
      return sanitized;
    }

    try {
      const urlObj = new URL(sanitized);
      //lista de domionios válidos para URLs absolutas
      const trustedDomains = [
        'sharepoint.com',
        'office.com',
        'microsoft.com',
        'powerbi.com'
      ].filter(domain => domain !== '');

      const isValidDomain = trustedDomains.some(domain =>
        urlObj.hostname === domain || (urlObj.hostname.length > domain.length && urlObj.hostname.substr(urlObj.hostname.length - domain.length - 1) === '.' + domain)
      );

      if (isValidDomain && (urlObj.protocol === 'https:' || urlObj.protocol === 'http:')) {
        return sanitized;
      }
    } catch (e) {
      if (sanitized.indexOf('://') === -1 && sanitized.indexOf('//') !== 0) {
        return sanitized;
      }
    }

    return '';
  }

  public static openInSelfTab(url: string) {
    const validatedUrl = Utils.validateAndSanitizeUrl(url);
    if (validatedUrl) {
      window.location.assign(validatedUrl);
    }
  }

  public static openInNewTab(url: string) {
    const validatedUrl = Utils.validateAndSanitizeUrl(url);
    if (validatedUrl) {
      window.open(validatedUrl, '_blank');
    }
  }

  public static setEditMode() {
    if (typeof window !== 'undefined' && window.location && window.location.href) {
      if (window.location.href.includes('Mode=Edit')) {
        document.body.classList.add('edit-mode');
      } else {
        document.body.classList.remove('edit-mode');
      }
    }
  }
}


export const cortarHerenciaYAsignarPermisos = async (
  idRegistro: number,
  nombreDeListaOBiblioteca: string,
  gruposAAsignarPermisoColaborarYAsignar: string[]
): Promise<void> => {
  try {
    const permisos: PermisosDatasource = new PermisosDatasource(nombreDeListaOBiblioteca);
    const tienePermisosHeredados: boolean = await permisos.itemHasInheritsPermissions(idRegistro);

    if (tienePermisosHeredados) {
      await permisos.itemBreakRoleInheritance(idRegistro, false);

      // Ejecutar en paralelo para todos los grupos
      const gruposParaLeer = Object.values(Grupo).filter(g => g !== Grupo.Ninguno);
      await Promise.all(
        gruposParaLeer.map(grupo =>
          permisos.itemGrantPermissions(idRegistro, NivelesDePermisos.LEER, grupo, null).catch(() => { })
        )
      );
    }

    // Ejecutar en paralelo para grupos con permisos especiales
    await Promise.all(
      gruposAAsignarPermisoColaborarYAsignar.map(grupo =>
        permisos.itemGrantPermissions(idRegistro, NivelesDePermisos.COLABORAR_Y_ASIGNAR_PERMISOS, grupo, null).catch(() => { })
      )
    );
  } catch (error: unknown) {
    console.error("Hubo un error en cortar herencia y asignar permisos:", error);
  }
}

export const eliminarControlTotalUsuario = async (
  idRegistro: number,
  nombreDeListaOBiblioteca: string
): Promise<void> => {
  try {
    const user = new UserInfo(nombreDeListaOBiblioteca);
    const userInfo = await user.getLoggedUser();
    const permisos: PermisosDatasource = new PermisosDatasource(nombreDeListaOBiblioteca);

    await permisos.itemDeletePermissions(
      idRegistro,
      NivelesDePermisos.CONTROL_TOTAL,
      null,
      userInfo.Id
    );
  } catch (error: unknown) {
    console.error("Hubo un error al eliminar Control total del usuario:", error);
  }
}

export const establecerPermisosSoloLectura = async (
  idRegistro: number,
  nombreDeListaOBiblioteca: string,
  gruposAExcluir: Grupo[] = [],
): Promise<void> => {
  try {
    const permisos: PermisosDatasource = new PermisosDatasource(nombreDeListaOBiblioteca);

    // Filtrar grupos que no están excluidos
    const gruposAProcesar = Object.values(Grupo).filter(
      grupo => grupo !== Grupo.Ninguno && !gruposAExcluir.includes(grupo as Grupo)
    );

    // Ejecutar todas las operaciones en paralelo para cada grupo
    await Promise.all(
      gruposAProcesar.map(async grupo => {
        // Las 3 operaciones por grupo también se ejecutan en paralelo
        await Promise.all([
          permisos.itemDeletePermissions(idRegistro, NivelesDePermisos.COLABORAR_Y_ASIGNAR_PERMISOS, grupo, null).catch(() => { }),
          permisos.itemDeletePermissions(idRegistro, NivelesDePermisos.CONTROL_TOTAL, grupo, null).catch(() => { }),
          permisos.itemGrantPermissions(idRegistro, NivelesDePermisos.LEER, grupo, null).catch(() => { }),
        ]);
      })
    );
  } catch (error: unknown) {
    console.error("Hubo un error al establecer permisos de solo lectura:", error);
  }
};

export const establecerPermisosSoloLecturaParaGrupos = async (
  idRegistro: number,
  nombreDeListaOBiblioteca: string,
  grupos: Grupo[],
): Promise<void> => {
  try {
    const permisos: PermisosDatasource = new PermisosDatasource(nombreDeListaOBiblioteca);

    // Filtrar grupos válidos
    const gruposValidos = grupos.filter(g => g !== Grupo.Ninguno);

    // Ejecutar todas las operaciones en paralelo para cada grupo
    await Promise.all(
      gruposValidos.map(async grupo => {
        // Las 3 operaciones por grupo también se ejecutan en paralelo
        await Promise.all([
          permisos.itemDeletePermissions(idRegistro, NivelesDePermisos.COLABORAR_Y_ASIGNAR_PERMISOS, grupo, null).catch(() => { }),
          permisos.itemDeletePermissions(idRegistro, NivelesDePermisos.CONTROL_TOTAL, grupo, null).catch(() => { }),
          permisos.itemGrantPermissions(idRegistro, NivelesDePermisos.LEER, grupo, null).catch(() => { }),
        ]);
      })
    );
  } catch (error: unknown) {
    console.error(
      "Hubo un error al establecer permisos de solo lectura para grupos:",
      error,
    );
  }
};
