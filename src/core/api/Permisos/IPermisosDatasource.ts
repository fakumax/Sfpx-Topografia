import { BaseEntity } from "../../entities";

export default interface IPermisosDatasource<BaseEntity> {
	itemBreakRoleInheritance(itemId: number): Promise<void>;
    itemGrantPermissions(itemId: number, nivelName: string, groupName?: string, userId?: number): Promise<void>;
    itemDeletePermissions(itemId: number, nivelName: string, groupName?: string, userId?: number): Promise<void>;
    itemHasInheritsPermissions(itemId: number): Promise<boolean>;
}