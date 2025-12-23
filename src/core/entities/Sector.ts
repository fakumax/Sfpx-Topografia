import { BaseEntity } from ".";

export default class Sector extends BaseEntity {
    public Title: string;
    public NombreBiblioteca: string;
    public Created: string;

    constructor(item?: any) {
        super(item);
    }

    protected mapItem(item: any): void {
        if (item) {
            this.Title = item.Title || "";
            this.NombreBiblioteca = item.NombreBiblioteca || "";
            this.Created = item.Created || "";
        }
    }

    public toListItem(): any {
        const listItem = {
            ...super.toListItem(),
            Title: this.Title,
            NombreBiblioteca: this.NombreBiblioteca,
            Created: this.Created,
        };
        return listItem;
    }
}
