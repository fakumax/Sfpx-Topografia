import { Solicitud } from "../../entities";
import { SPFI } from "@pnp/sp";
import { getSP } from "../../pnp/sp/pnpjs-presets";
import ISolicitudDatasource from "./ISolicitudDatasource";
import "@pnp/sp/items";
import "@pnp/sp/lists";
import "@pnp/sp/webs";

export default class SolicitudDataSource implements ISolicitudDatasource<Solicitud> {
    private _sp: SPFI;
    public listTitle: string;
    private selectProperties: Array<string>;
    private expand: Array<string>;
    constructor(
        listTitle: string,
        properties?: Array<string>,
        expand?: Array<string>
    ) {
        this._sp = getSP();
        this.listTitle = listTitle;
        this.selectProperties = [
            "AttachmentFiles",
            "Attachments",
            "Bloque/Id",
            "Bloque/Title",
            "Centro",
            "ComentariosContratista",
            "ComentariosInspector",
            "Created",
            "DescripcionImputacion",
            "DescripcionPedido",
            "Distribuir/EMail",
            "Distribuir/Id",
            "DistribuirId",
            "Distribuir/Title",
            "Estado",
            "FechaDeCampoContratista",
            "FechaDeEntregaContratista",
            "FechaNecesidad",
            "FechaSolicitud",
            "Id",
            "IdGabinete",
            "PepOiCeco",
            "Sector/Id",
            "Sector/Title",
            "Sector/NombreBiblioteca",
            "ServicioSolicitado/Id",
            "ServicioSolicitado/Title",
            "Sociedad",
            "Solicitante/EMail",
            "Solicitante/Id",
            "SolicitanteId",
            "Solicitante/Title",
            "TelefonoDeContacto",
            "TipoDeServicio/Id",
            "TipoDeServicio/Title",
            "Title",
            "Validadores/EMail",
            "Validadores/Id",
            "ValidadoresId",
            "Validadores/Title",
        ];
        this.expand = [
            "Sector",
            "Solicitante",
            "ServicioSolicitado",
            "TipoDeServicio",
            "Distribuir",
            "Bloque",
            "Validadores",
            "AttachmentFiles"
        ];
    }

    public async getCount(): Promise<number> {
        try {
            const items = await this._sp.web.lists
                .getByTitle(this.listTitle)
                .items
                .select("Id").top(5000)();
            return items.length;
        } catch (error) {
            console.error(`Error al obtener el conteo de  ${this.listTitle}:`, error);
            return 0;
        }
    }

    public async getItems(): Promise<Array<Solicitud>> {
        try {
            const items: any[] = await this._sp.web.lists
                .getByTitle(this.listTitle)
                .items
                .select(...this.selectProperties)
                .expand(...this.expand)
                .top(5000)();

            return items.map((item) => new Solicitud(item));
        } catch (error) {
            console.error(`Error al obtener items de ${this.listTitle}:`, error);
            return [];
        }
    }

    public async add(item: Partial<Solicitud>): Promise<Solicitud> {
        try {
            const result = await this._sp.web.lists
                .getByTitle(this.listTitle)
                .items.add(item);

            const id = result.ID || result.Id;
            return await this.getById(id);
        } catch (error) {
            console.error("Error adding item to list:", error);
            throw error;
        }
    }

    public async edit(item: Partial<Solicitud>): Promise<Solicitud> {
        try {
            if (!item.Id) {
                throw new Error("Item ID is required for editing");
            }

            await this._sp.web.lists
                .getByTitle(this.listTitle)
                .items.getById(item.Id)
                .update(item);

            return this.getById(item.Id);
        } catch (error) {
            console.error("Error updating item in list:", error);
            throw error;
        }
    }

    public async delete(itemId: number): Promise<void> {
        await this._sp.web.lists
            .getByTitle(this.listTitle)
            .items.getById(itemId)
            .delete();
    }

    public async getById(itemId: number): Promise<Solicitud> {
        const item = await this._sp.web.lists
            .getByTitle(this.listTitle)
            .items.getById(itemId)
            .select(...this.selectProperties)
            .expand(...this.expand)();
        return new Solicitud(item);
    }

    public async getFilteredItems(filter: string): Promise<Array<Solicitud>> {
        try {
            const items: any[] = await this._sp.web.lists
                .getByTitle(this.listTitle)
                .items.filter(filter)
                .select(...this.selectProperties)
                .expand(...this.expand)
                .top(5000)();
            return items.map((item) => new Solicitud(item));
        } catch (e: unknown) {
            console.error("Error: ", e);
            return [];
        }
    }

    public async getByProvider(): Promise<Array<Solicitud>> {
        return this.getItems();
    }

    public async getChoiceFields(): Promise<{ [key: string]: string[] }> {
        try {
            const fields = await this._sp.web.lists
                .getByTitle(this.listTitle)
                .fields();
            const choiceFields: { [key: string]: string[] } = {};
            fields
                .filter((field) => field.FieldTypeKind === 6)
                .forEach((field) => {
                    choiceFields[field.InternalName] = field.Choices || [];
                });
            return choiceFields;
        } catch (error) {
            console.error(
                `Error al obtener los campos choice de ${this.listTitle}:`,
                error
            );
            return {};
        }
    }
    public async addMultiple(files: File[], itemId: number): Promise<File[]> {
        try {
            const item = await this._sp.web.lists.getByTitle(this.listTitle).items.getById(itemId);

            if (!item.attachmentFiles) {
                throw new Error("Verificar la configuración de la lista.");
            }

            for (const file of files) {
                const fileContent = await file.arrayBuffer();
                await item.attachmentFiles.add(file.name, fileContent);
            }

            return files;
        } catch (error) {
            console.error("Error al subir los archivos:", error);
            throw new Error("Error en la carga de archivos.");
        }
    }
    public async deleteMultipleFiles(fileNames: string[], itemId: number): Promise<void> {
        try {
            const item = await this._sp.web.lists.getByTitle(this.listTitle).items.getById(itemId);

            if (!item.attachmentFiles) {
                throw new Error("Verificar la configuración de la lista.");
            }

            for (const fileName of fileNames) {
                await item.attachmentFiles.getByName(fileName).delete();
            }

        } catch (error) {
            console.error("Error al eliminar los archivos:", error);
            throw new Error("Error en la eliminación de archivos.");
        }
    }

    public async getAttachmentSizeByUrl(url: string): Promise<number> {
        try {
            const response = await fetch(url, { method: "HEAD", credentials: "same-origin" });
            if (!response.ok) return -1;
            const contentLength = response.headers.get("Content-Length");
            return contentLength ? parseInt(contentLength, 10) : -1;
        } catch {
            return -1;
        }
    }
}
