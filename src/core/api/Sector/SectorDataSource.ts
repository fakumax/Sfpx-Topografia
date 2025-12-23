import { Sector } from '../../entities';
import { SPFI } from '@pnp/sp';
import { getSP } from '../../pnp/sp/pnpjs-presets';
import ISectorDatasource from './ISectorDatasource';
import '@pnp/sp/items';
import '@pnp/sp/lists';
import '@pnp/sp/webs';

export default class SectorDataSource implements ISectorDatasource<Sector> {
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
            'NombreBiblioteca',
            'Created',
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

    public async getItems(): Promise<Sector[]> {
        const items: any[] = await this._sp.web.lists
            .getByTitle(this.listTitle)
            .items.select(...this.selectProperties)();
        return items.map((item) => new Sector(item));
    }

    public async getById(id: number): Promise<Sector> {
        const item = await this._sp.web.lists
            .getByTitle(this.listTitle)
            .items.getById(id)
            .select(...this.selectProperties)();
        return new Sector(item);
    }

    public async add(item: Partial<Sector>): Promise<Sector> {
        const result = await this._sp.web.lists
            .getByTitle(this.listTitle)
            .items.add(item);
        const id = result.ID || result.Id;
        return await this.getById(id);
    }

    public async edit(item: Partial<Sector>): Promise<Sector> {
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
