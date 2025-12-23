import BaseEntity from "./BaseEntity";

export interface ITipoServicio {
  Id: number;
  Title: string;
}
export default class Solicitud extends BaseEntity {
  public Id?: number;
  public Title: string;

  constructor(item?: any) {
    super(item);
  }

  protected mapItem(item: any): void {
    if (item) {
      this.Id = item.Id;
      this.Title = item.Title || "";
    }
  }

  public toListItem(): any {
    const listItem = {
      ...super.toListItem(),
      Id: this.Id,
      Title: this.Title,
    };
    return listItem;
  }
}