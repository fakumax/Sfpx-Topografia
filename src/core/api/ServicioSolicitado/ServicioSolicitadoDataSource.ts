import { ServicioSolicitado } from '../../entities';
import { SPFI } from '@pnp/sp';
import { getSP } from '../../pnp/sp/pnpjs-presets';
import '@pnp/sp/items';
import '@pnp/sp/lists';
import '@pnp/sp/webs';

export default class ServicioSolicitadoDataSource {
    private _sp: SPFI;
    public listTitle: string;
    private selectProperties: Array<string>;
    private expand: Array<string>;


    constructor(listTitle: string,
        properties?: Array<string>,
        expand?: Array<string>) {
        this._sp = getSP();
        this.listTitle = listTitle;
        this.selectProperties = [
            'Id',
            'Title',
            'Created',
            'Modified',
        ];
    }

    public async getCount(): Promise<number> {
        try {
            const items = await this._sp.web.lists
                .getByTitle(this.listTitle)
                .items
                .select('Id')
                .top(5000)();
            return items.length;
        } catch (error) {
            console.error(`Error al obtener el conteo de ${this.listTitle}:`, error);
            return 0;
        }
    }

    public async getItems(): Promise<ServicioSolicitado[]> {
        const items: any[] = await this._sp.web.lists
            .getByTitle(this.listTitle)
            .items.select(...this.selectProperties)();
        return items.map((item) => new ServicioSolicitado(item));
    }

    public async getById(id: number): Promise<ServicioSolicitado> {
        const item = await this._sp.web.lists
            .getByTitle(this.listTitle)
            .items.getById(id)
            .select(...this.selectProperties)();
        return new ServicioSolicitado(item);
    }

    public async add(item: Partial<ServicioSolicitado>): Promise<ServicioSolicitado> {
        const result = await this._sp.web.lists
            .getByTitle(this.listTitle)
            .items.add(item);
        const id = result.ID || result.Id;
        return await this.getById(id);
    }

    public async edit(item: Partial<ServicioSolicitado>): Promise<ServicioSolicitado> {
        if (!item.Id) throw new Error('Item ID is required for editing');
        await this._sp.web.lists
            .getByTitle(this.listTitle)
            .items.getById(item.Id)
            .update(item);
        return this.getById(item.Id);
    }

    public async delete(id: number): Promise<void> {
        await this._sp.web.lists
            .getByTitle(this.listTitle)
            .items.getById(id)
            .delete();
    }
}
