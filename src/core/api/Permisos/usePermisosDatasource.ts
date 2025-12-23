import { useReducer } from 'react';
import { createReducer } from '../../utils';
import { BaseEntity } from "../../entities";
import PermisosDatasource from './PermisosDatasource';
import IPermisosDatasource from './IPermisosDatasource';

const LOAD = 'LOAD';
const ERROR = 'ERROR';
const BREAK_ROLE_INHERITANCE = 'BREAK_ROLE_INHERITANCE';
const ITEM_GRANT_PERMISSIONS = 'ITEM_GRANT_PERMISSIONS';
const ITEM_DELETE_PERMISSIONS = 'ITEM_DELETE_PERMISSIONS';

export interface IPermisosDatasourceOptions {
	listTitle: string;
}

export interface IPermisosDatasourceState {
	item?: BaseEntity;
	isLoading: boolean;
	error: boolean;
}

export type DatasourceHook = [
	IPermisosDatasourceState,
	(itemId: number) => Promise<void>,
	(itemId: number, nivelName: string, groupName?: string, userId?: number) => Promise<void>,
	(itemId: number, nivelName: string, groupName?: string, userId?: number) => Promise<void>
];

export default function usePermisosDatasource({ listTitle }: IPermisosDatasourceOptions): DatasourceHook {

	const datasource: IPermisosDatasource<BaseEntity> = new PermisosDatasource(listTitle);

	const datasourceReducer = createReducer<IPermisosDatasourceState>({
		[LOAD]: (state) => ({ ...state, isLoading: true, error: false }),
		[ERROR]: (state) => ({ ...state, error: true, isLoading: false }),		
        [BREAK_ROLE_INHERITANCE]: (state, action) => ({ ...state, isLoading: false, error: false, item: action.payload }),
        [ITEM_GRANT_PERMISSIONS]: (state, action) => ({ ...state, isLoading: false, error: false, item: action.payload }),
		[ITEM_DELETE_PERMISSIONS]: (state, action) => ({ ...state, isLoading: false, error: false, item: action.payload })
	});

	const [datasourceState, dispatch] = useReducer(datasourceReducer, { isLoading: false, error: false });

	const handleAsync = (asyncFn: (...args: any[]) => Promise<void>) => (
		async (...args: any[]) => {
			try {
				await asyncFn(...args);
			}
			catch (error) {
				dispatch({ type: ERROR });
			}
		}
	);

	const breakRoleInheritance = handleAsync(async (itemId: number) => {
		dispatch({ type: LOAD });
		const itemBreak = await datasource.itemBreakRoleInheritance(itemId);
		dispatch({ type: BREAK_ROLE_INHERITANCE, payload: itemBreak });
	});

    const grantPermissions = handleAsync(async (itemId: number, nivelName: string, groupName?: string, userId?: number) => {
		dispatch({ type: LOAD });
		const itemGrant = await datasource.itemGrantPermissions(itemId, nivelName, groupName, userId);
		dispatch({ type: ITEM_GRANT_PERMISSIONS, payload: itemGrant });
	});

	const deletePermissions = handleAsync(async (itemId: number, nivelName: string, groupName?: string, userId?: number) => {
		dispatch({ type: LOAD });
		const itemDelete = await datasource.itemDeletePermissions(itemId, nivelName, groupName, userId);
		dispatch({ type: ITEM_DELETE_PERMISSIONS, payload: itemDelete });
	});

	return [datasourceState, breakRoleInheritance, grantPermissions, deletePermissions];
}
