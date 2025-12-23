import { BaseEntity } from '../../entities';

export default interface IServicioSolicitadoDatasource<TItem extends BaseEntity> {
    listTitle: string;
    getItems(): Promise<TItem[]>;
    getById(id: number): Promise<TItem>;
    add(item: TItem): Promise<TItem>;
    edit(item: TItem): Promise<TItem>;
    delete(id: number): Promise<void>;
    getFilteredItems?(filter: string): Promise<TItem[]>;
    getCount(): Promise<number>;
}
