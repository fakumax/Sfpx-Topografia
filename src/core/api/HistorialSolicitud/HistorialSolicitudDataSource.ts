import { HistorialSolicitud } from "../../entities";
import { SPFI } from "@pnp/sp";
import { getSP } from "../../pnp/sp/pnpjs-presets";
import IHistorialSolicitudDatasource from "./IHistorialSolicitudDatasource";
import "@pnp/sp/items";
import "@pnp/sp/lists";
import "@pnp/sp/webs";

export default class HistorialSolicitudDataSource implements IHistorialSolicitudDatasource<HistorialSolicitud> {
    private _sp: SPFI;
    public listTitle: string;
    private selectProperties: Array<string>;
    private expand: Array<string>;

    constructor(listTitle: string) {
        this._sp = getSP();
        this.listTitle = listTitle;
        this.selectProperties = [
            "Id",
            "Title",
            "IdSolicitud/Id",
            "Rol",
            "Comentario",
            "Created",
            "Author/Id",
            "Author/Title",
            "Author/EMail",
        ];
        this.expand = ["Author", "IdSolicitud"];
    }

    public async getCount(): Promise<number> {
        try {
            const items = await this._sp.web.lists
                .getByTitle(this.listTitle)
                .items.select("Id")
                .top(5000)();
            return items.length;
        } catch (error) {
            console.error(`Error al obtener el conteo de ${this.listTitle}:`, error);
            return 0;
        }
    }

    public async getItems(): Promise<Array<HistorialSolicitud>> {
        try {
            const items: any[] = await this._sp.web.lists
                .getByTitle(this.listTitle)
                .items.select(...this.selectProperties)
                .expand(...this.expand)
                .orderBy("Created", false)
                .top(5000)();

            return items.map((item) => new HistorialSolicitud(item));
        } catch (error) {
            console.error(`Error al obtener items de ${this.listTitle}:`, error);
            return [];
        }
    }

    public async add(item: Partial<HistorialSolicitud> & { IdSolicitudId?: number }): Promise<HistorialSolicitud> {
        try {
            const itemToAdd = {
                Title: item.Title,
                IdSolicitudId: item.IdSolicitudId || item.IdSolicitud,
                Rol: item.Rol,
                Comentario: item.Comentario || "",
            };

            const result = await this._sp.web.lists
                .getByTitle(this.listTitle)
                .items.add(itemToAdd);

            const id = result.ID || result.Id;
            return await this.getById(id);
        } catch (error) {
            console.error("Error adding item to list:", error);
            throw error;
        }
    }

    public async edit(item: Partial<HistorialSolicitud>): Promise<HistorialSolicitud> {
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

    public async getById(itemId: number): Promise<HistorialSolicitud> {
        const item = await this._sp.web.lists
            .getByTitle(this.listTitle)
            .items.getById(itemId)
            .select(...this.selectProperties)
            .expand(...this.expand)();
        return new HistorialSolicitud(item);
    }

    public async getFilteredItems(filter: string): Promise<Array<HistorialSolicitud>> {
        try {
            const items: any[] = await this._sp.web.lists
                .getByTitle(this.listTitle)
                .items.filter(filter)
                .select(...this.selectProperties)
                .expand(...this.expand)
                .orderBy("Created", false)
                .top(5000)();
            return items.map((item) => new HistorialSolicitud(item));
        } catch (e: unknown) {
            console.error("Error: ", e);
            return [];
        }
    }

    public async getBySolicitudId(solicitudId: number): Promise<Array<HistorialSolicitud>> {
        return this.getFilteredItems(`IdSolicitudId eq ${solicitudId}`);
    }
}
