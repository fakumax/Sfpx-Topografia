import { ISiteGroupInfo } from "@pnp/sp/presets/all";
import { SPFI } from "@pnp/sp";
import { getSP } from '../../pnp/sp/pnpjs-presets';
import { BaseEntity } from "../../entities";
import IPermisosDatasource from './IPermisosDatasource';

export default class PermisosDatasource implements IPermisosDatasource<BaseEntity> {
  private _sp: SPFI;
  public listTitle: string;

  constructor(listTitle: string) {
    this._sp = getSP();
    this.listTitle = listTitle;
  }

  public async itemBreakRoleInheritance(
    itemId: number,
    copyRoleAssignments: boolean = true,
    clearSubscopes: boolean = false,
  ): Promise<void> {
    return await this._sp.web.lists
      .getByTitle(this.listTitle)
      .items.getById(itemId)
      .breakRoleInheritance(copyRoleAssignments, clearSubscopes)
      .catch((err) => {
        throw err;
      });
  }

  private async resolvePrincipalId(groupName?: string, userId?: number): Promise<number> {
    if (groupName != null) {
      const group: ISiteGroupInfo = await this._sp.web.siteGroups
        .getByName(groupName)()
        .catch((err) => {
          throw err;
        });
      return group.Id;
    }

    if (userId != null) return userId;

    throw new Error("PermisosDatasource: debe especificarse groupName o userId");
  }

  public async itemGrantPermissions(
    itemId: number,
    nivelName: string,
    groupName?: string,
    userId?: number,
  ): Promise<void> {
    const principalId = await this.resolvePrincipalId(groupName, userId);
    const nivel = await this._sp.web.roleDefinitions.getByName(nivelName)().catch((err) => {
      throw err;
    });

    try {
      await this._sp.web.lists
        .getByTitle(this.listTitle)
        .items.getById(itemId)
        .roleAssignments.add(principalId, nivel.Id);
    } catch {
      return;
    }
  }

  public async itemDeletePermissions(
    itemId: number,
    nivelName: string,
    groupName?: string,
    userId?: number,
  ): Promise<void> {
    const principalId = await this.resolvePrincipalId(groupName, userId);
    const nivel = await this._sp.web.roleDefinitions.getByName(nivelName)().catch((err) => {
      throw err;
    });

    try {
      await this._sp.web.lists
        .getByTitle(this.listTitle)
        .items.getById(itemId)
        .roleAssignments.remove(principalId, nivel.Id);
    } catch {
      return;
    }
  }

  public async itemHasInheritsPermissions(itemId: number): Promise<boolean> {
    try {
      const item = await this._sp.web.lists.getByTitle(this.listTitle).items.getById(itemId).firstUniqueAncestorSecurableObject();
      if (item["ParentWebUrl"])
        return true;
      else
        return false;
    } catch (err) {
      throw err;
    }
  }
}
