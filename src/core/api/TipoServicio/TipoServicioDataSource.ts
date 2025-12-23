import { SPFI } from "@pnp/sp";
import { getSP } from "../../pnp/sp/pnpjs-presets";
import ITipoServicioDatasource from "./ITipoServicioDatasource";
import { TipoServicio } from "../../entities";

export default class TipoServicioDataSource implements ITipoServicioDatasource<TipoServicio> {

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
            "Id",
            "Title"
        ];
        this.expand = [];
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

    public async getItems(): Promise<TipoServicio[]> {
        try {
            const items: any[] = await this._sp.web.lists
                .getByTitle(this.listTitle)
                .items
                .select(...this.selectProperties)
                .expand(...this.expand)
                .top(5000)();
            return items.map((item) => new TipoServicio(item));
        } catch (error) {
            console.error(`Error al obtener items de ${this.listTitle}:`, error);
            return [];
        }
    }

    public async getById(itemId: number): Promise<TipoServicio> {
        const item = await this._sp.web.lists
            .getByTitle(this.listTitle)
            .items.getById(itemId)
            .select(...this.selectProperties)
            .expand(...this.expand)();
        return new TipoServicio(item);
    }

    public async add(item: Partial<TipoServicio>): Promise<TipoServicio> {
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

    public async edit(item: Partial<TipoServicio>): Promise<TipoServicio> {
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

    public async getFilteredItems(filter: string): Promise<TipoServicio[]> {
        try {
            const items: any[] = await this._sp.web.lists
                .getByTitle(this.listTitle)
                .items.filter(filter)
                .select(...this.selectProperties)
                .expand(...this.expand)
                .top(5000)();
            return items.map((item) => new TipoServicio(item));
        } catch (e: unknown) {
            console.error("Error: ", e);
            return [];
        }
    }

    public async getByProvider(): Promise<TipoServicio[]> {
        return this.getItems();
    }
}
