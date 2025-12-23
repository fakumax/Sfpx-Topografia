import { BaseEntity } from ".";

export default class ZonaBloque extends BaseEntity {
    public Title: string;
    public Zona: string;
    public Created: string;

    constructor(item?: any) {
        super(item);
    }

    protected mapItem(item: any): void {
        if (item) {
            this.Title = item.Title || "";
            this.Zona = item.Zona || "";
            this.Created = item.Created || "";
        }
    }

    public toListItem(): any {
        const listItem = {
            ...super.toListItem(),
            Title: this.Title,
            Zona: this.Zona,
            Created: this.Created,
        };
        return listItem;
    }
}
