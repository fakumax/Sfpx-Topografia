import { BaseEntity } from ".";
import User from "./User";

export default class HistorialSolicitud extends BaseEntity {
    public Title: string;
    public IdSolicitud: number;
    public Rol: string;
    public Comentario: string;
    public Created: string;
    public Author: User;

    constructor(item?: any) {
        super(item);
    }

    protected mapItem(item: any): void {
        if (item) {
            this.Title = item.Title || "";
            this.IdSolicitud = item.IdSolicitud?.Id || item.IdSolicitudId || 0;
            this.Rol = item.Rol || "";
            this.Comentario = item.Comentario || "";
            this.Created = item.Created || "";
            this.Author = item.Author ? new User(item.Author) : new User(null);
        }
    }

    public toListItem(): any {
        const listItem = {
            ...super.toListItem(),
            Title: this.Title,
            IdSolicitudId: this.IdSolicitud,
            Rol: this.Rol,
            Comentario: this.Comentario,
        };
        return listItem;
    }
}
