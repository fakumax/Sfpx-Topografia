import { SPFI } from '@pnp/sp';
import { getSP } from '../../pnp/sp/pnpjs-presets';

export default class ArchivosDataSource {
  private _sp: SPFI;
  public libraryName: string;

  constructor(libraryName: string) {
    this._sp = getSP();
    this.libraryName = libraryName;
  }

  public async getLibraryIdByNombre(nombre: string): Promise<number> {
    const items = await this._sp.web.lists
      .getByTitle(this.libraryName)
      .items
      .select("Id")
      .filter(`FileLeafRef eq '${nombre}'`)();

    if (items.length === 0) {
      throw new Error(`No se encontró ningún registro con el id de solicitud: ${nombre}.`);
    }

    if (items.length > 1) {
      throw new Error(`Existe más de un registro para el id de solicitud: ${nombre}.`);
    }

    return items[0].Id;
  }

  // Obtiene archivos y nombres de una carpeta
  public async getFilesFromFolder(folderRelativePath: string): Promise<Array<{ Name: string; Url: string }>> {
    const files = await this._sp.web.getFolderByServerRelativePath(folderRelativePath).files();
    return files.map((f: any) => ({ Name: f.Name, Url: f.ServerRelativeUrl }));
  }

  // Obtiene archivos, nombres y autor de una carpeta
  public async getFilesWithAuthorFromFolder(folderRelativePath: string): Promise<Array<{ Name: string; Url: string; Author?: any; Created?: string }>> {
    const files = await this._sp.web.getFolderByServerRelativePath(folderRelativePath).files();
    const filesWithAuthor = await Promise.all(
      files.map(async (f: any) => {
        const fileApi = this._sp.web.getFileByServerRelativePath(f.ServerRelativeUrl);
        const listItemIdObj = await fileApi.listItemAllFields.select("Id")();
        const itemId = listItemIdObj?.Id;
        let author = undefined;
        let estado = undefined;
        let remito = undefined;
        if (itemId) {
          const item = await this._sp.web.lists.getByTitle(this.libraryName)
            .items.getById(itemId)
            .select("Author/Id", "Author/Title", "Author/Name", "Author/EMail", "Estado", "Remito")
            .expand("Author")();
          author = item?.Author;
          estado = item?.Estado;
          remito = item?.Remito;
        }
        const result = {
          ...f,
          Author: author,
          Estado: estado,
          Remito: remito,
        };
        return result;
      })
    );
    return filesWithAuthor;
  }

  // Obtiene carpetas y su autor y los campos Remito y Version
  public async getFoldersWithAuthorFromFolder(folderRelativePath: string, excludeNames?: string[]): Promise<any[]> {
    const sp = this._sp;
    const folders = await sp.web.getFolderByServerRelativePath(folderRelativePath).folders();
    const filtered = Array.isArray(excludeNames) && excludeNames.length > 0
      ? folders.filter((f: any) => !excludeNames.includes(f.Name))
      : folders;
    const foldersWithAuthor = await Promise.all(
      filtered.map(async (f: any) => {
        const folderApi = sp.web.getFolderByServerRelativePath(f.ServerRelativeUrl);
        const listItemId = await folderApi.listItemAllFields.select("Id")();
        const itemId = listItemId?.Id;
        let item = {};
        if (itemId) {
          item = await sp.web.lists.getByTitle(this.libraryName)
            .items.getById(itemId)
            .select("Author/Id", "Author/Title", "Author/Name", "Author/EMail", "Remito")
            .expand("Author")();
        }
        const result = {
          ...f,
          ...item
        };
        return result;
      })
    );
    return foldersWithAuthor;
  }

  //  Crea una carpeta en la biblioteca de documentos
  public async createFolderInLibrary(libraryInternalName: string, folderPath: string): Promise<any> {
    const url = `${libraryInternalName}/${folderPath}`;
    try {
      const folderAddResult = await this._sp.web.folders.addUsingPath(url);
      return folderAddResult;
    } catch (error: any) {
      // Si el error es porque ya existe, simplemente continuar
      if (error?.message?.includes("Ya existe un archivo o una carpeta") || error?.message?.includes("already exists")) {
        return null;
      }
      console.error(`Error al crear la carpeta '${folderPath}' en la biblioteca '${libraryInternalName}':`, error);
    }
  }



  // Sube uno o varios archivos a una carpeta específica de una biblioteca.  Crea la carpeta si no existe.
  public async subirArchivo(archivos: File | File[], libraryInternalName: string, folderPath: string): Promise<any[]> {
    await this.createFolderInLibrary(libraryInternalName, folderPath);
    // Obtiene la URL relativa del sitio
    const siteRelative = await this._sp.web.select("ServerRelativeUrl")();
    const fullFolderPath = `${siteRelative.ServerRelativeUrl}/${libraryInternalName}/${folderPath}`;
    const archivosArray = Array.isArray(archivos) ? archivos : [archivos];
    const resultados: any[] = [];
    for (const archivo of archivosArray) {
      const result = await this._sp.web.getFolderByServerRelativePath(fullFolderPath)
        .files.addUsingPath(`${fullFolderPath}/${archivo.name}`, archivo, { Overwrite: true });
      resultados.push(result);
    }
    return resultados;
  }


  public async actualizarMetadataArchivo(itemId: number, campos: Record<string, any>): Promise<any> {
    return this._sp.web.lists.getByTitle(this.libraryName)
      .items.getById(itemId)
      .update(campos);
  }

  public async actualizarMetadataCarpeta(folderServerRelativeUrl: string, campos: Record<string, any>): Promise<any> {
    const folderApi = this._sp.web.getFolderByServerRelativePath(folderServerRelativeUrl);
    const listItemIdObj = await folderApi.listItemAllFields.select("Id")();
    const itemId = listItemIdObj?.Id;
    if (!itemId) throw new Error("No se encontró el itemId de la carpeta");
    return this._sp.web.lists.getByTitle(this.libraryName)
      .items.getById(itemId)
      .update(campos);
  }
  public async publicarVersionArchivo(serverRelativeUrl: string, comment: string = "Publicado") {
    await this._sp.web.getFileByServerRelativePath(serverRelativeUrl).publish(comment);
  }
  public async getFileItemByUrl(serverRelativeUrl: string): Promise<any> {
    const fileApi = this._sp.web.getFileByServerRelativePath(serverRelativeUrl);
    const item = await fileApi.getItem();
    const file = await fileApi.select("MajorVersion", "MinorVersion")();
    return {
      ...item,
      MajorVersion: file.MajorVersion,
      MinorVersion: file.MinorVersion
    };
  }

  public async getFileVersions(serverRelativeUrl: string): Promise<any[]> {
    const fileApi = this._sp.web.getFileByServerRelativePath(serverRelativeUrl);
    const currentFile = await fileApi.select("Name", "ServerRelativeUrl", "TimeCreated", "MajorVersion")();
    const listItemIdObj = await fileApi.listItemAllFields.select("Id", "Created", "Modified")();
    const itemId = listItemIdObj?.Id;

    let authorTitle = "";
    if (itemId) {
      const item = await this._sp.web.lists.getByTitle(this.libraryName)
        .items.getById(itemId)
        .select("Author/Title", "Editor/Title")
        .expand("Author", "Editor")();
      authorTitle = item?.Editor?.Title || item?.Author?.Title || "";
    }

    const versions = await fileApi.versions.select("ID", "VersionLabel", "Created", "CreatedBy/Title", "CreatedBy/Email").expand("CreatedBy")();
    console.log("DEBUG - Versiones obtenidas:", versions);
    const currentVersionLabel = `${currentFile.MajorVersion}.0`;
    const majorVersions = versions.filter((v: any) =>
      v.VersionLabel.endsWith(".0") && v.VersionLabel !== currentVersionLabel
    );
    console.log("DEBUG - Major versions filtradas:", majorVersions);

    const allVersions = [];

    allVersions.push({
      VersionId: 0,
      VersionLabel: String(currentFile.MajorVersion),
      Created: listItemIdObj?.Modified || listItemIdObj?.Created,
      CreatedBy: authorTitle,
      ServerRelativeUrl: serverRelativeUrl,
      IsCurrentVersion: true,
    });

    for (const v of majorVersions) {
      const createdByName = v.CreatedBy?.Title || v.CreatedBy?.Email || "";
      const versionNumber = v.VersionLabel.replace(".0", "");

      allVersions.push({
        VersionId: v.ID,
        VersionLabel: versionNumber,
        Created: v.Created,
        CreatedBy: createdByName,
        ServerRelativeUrl: serverRelativeUrl,
        IsCurrentVersion: false,
        IsOldVersion: true,
      });
    }

    allVersions.sort((a, b) => parseFloat(b.VersionLabel) - parseFloat(a.VersionLabel));

    return allVersions;
  }

}
