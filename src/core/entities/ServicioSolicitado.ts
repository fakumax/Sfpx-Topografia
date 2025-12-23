import { BaseEntity } from ".";

export default class ServicioSolicitado extends BaseEntity {
    public Title: string;
    public Created: string;
    public Modified: string;

    constructor(item?: any) {
        super(item);
    }

    protected mapItem(item: any): void {
        if (item) {
            this.Title = item.Title || "";
            this.Created = item.Created || "";
            this.Modified = item.Modified || "";
        }
    }

    public toListItem(): any {
        const listItem = {
            ...super.toListItem(),
            Title: this.Title,
            Created: this.Created,
            Modified: this.Modified,
        };
        return listItem;
    }
}
