import { BaseEntity } from "../../entities";


export default interface ITipoServicioDatasource<TItem extends BaseEntity> {

    listTitle: string;
    getCount(): Promise<number>;
    getItems(): Promise<TItem[]>;
    add(item: Partial<TItem>): Promise<TItem>;
    edit(item: Partial<TItem>): Promise<TItem>;
    delete(id: number): Promise<void>;
    getById(id: number): Promise<TItem>;
    getFilteredItems?(filter: string): Promise<TItem[]>;
    getByProvider?(): Promise<TItem[]>;
}
