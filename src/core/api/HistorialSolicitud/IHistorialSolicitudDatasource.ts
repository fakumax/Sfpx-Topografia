import { BaseEntity } from "../../entities";

export default interface IHistorialSolicitudDatasource<TItem extends BaseEntity> {
    listTitle: string;

    getCount(): Promise<number>;

    getItems(): Promise<TItem[]>;

    add(item: TItem): Promise<TItem>;

    edit(item: TItem): Promise<TItem>;

    delete(itemId: number): Promise<void>;

    getById(itemId: number): Promise<TItem>;

    getFilteredItems(filter: string): Promise<TItem[]>;

    getBySolicitudId(solicitudId: number): Promise<TItem[]>;
}
