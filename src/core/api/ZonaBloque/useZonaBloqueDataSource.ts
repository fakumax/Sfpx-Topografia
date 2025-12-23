
import { useReducer } from "react";
import { Environment, EnvironmentType } from "@microsoft/sp-core-library";
import ZonaBloque from "../../entities/ZonaBloque";
import { createReducer } from "../../utils";
import IZonaBloqueDatasource from "./IZonaBloqueDatasource";
import { stringIsNullOrEmpty } from "@pnp/common";

const ADD = "ADD";
const EDIT = "EDIT";
const DELETE = "DELETE";
const GET_ALL = "GET_ALL";
const LOAD = "LOAD";
const ERROR = "ERROR";
const GET_BY_ID = "GET_BY_ID";

interface IDatasourceState {
    items: Array<ZonaBloque>;
    item?: ZonaBloque;
    isLoading: boolean;
    error: boolean;
}

export type DatasourceHook = [
    IDatasourceState,
    () => Promise<void>,
    (item: ZonaBloque) => Promise<void>,
    (item: ZonaBloque) => Promise<void>,
    (itemId: number) => Promise<void>,
    (itemId: number) => Promise<void>
];

function useZonaBloqueDataSource(
    entityDatasource: IZonaBloqueDatasource<ZonaBloque>
): DatasourceHook {
    const datasource: IZonaBloqueDatasource<ZonaBloque> =
        Environment.type === EnvironmentType.SharePoint &&
            entityDatasource &&
            !stringIsNullOrEmpty(entityDatasource.listTitle)
            ? entityDatasource
            : null;

    const datasourceReducer = createReducer<IDatasourceState>({
        [LOAD]: (state) => ({ ...state, isLoading: true, error: false }),
        [ERROR]: (state) => ({ ...state, error: true }),
        [ADD]: (state, action) => ({
            items: [...state.items, action.payload],
            item: action.payload,
            isLoading: false,
            error: false,
        }),
        [EDIT]: (state, action) => ({
            items: state.items.map((entity) =>
                entity.Id === action.payload.Id ? action.payload : entity
            ),
            item: action.payload,
            isLoading: false,
            error: false,
        }),
        [DELETE]: (state, action) => ({
            items: state.items.filter((entity) => entity.Id !== action.payload),
            isLoading: false,
            error: false,
        }),
        [GET_ALL]: (state, action) => ({
            ...state,
            items: action.payload,
            isLoading: false,
            error: false,
        }),
        [GET_BY_ID]: (state, action) => ({
            ...state,
            item: action.payload,
            isLoading: false,
            error: false,
        }),
    });

    const [datasourceState, dispatch] = useReducer(datasourceReducer, {
        items: [],
        isLoading: false,
        error: false,
    });

    const handleAsync =
        (asyncFn: (...args: any[]) => Promise<void>) =>
            async (...args: any[]) => {
                try {
                    await asyncFn(...args);
                } catch (error) {
                    console.error(error);
                    dispatch({ type: ERROR });
                }
            };

    const addItem = handleAsync(async (item: ZonaBloque) => {
        dispatch({ type: LOAD });
        const itemResult = await datasource.add(item);
        dispatch({ type: ADD, payload: itemResult });
    });

    const editItem = handleAsync(async (item: ZonaBloque) => {
        dispatch({ type: LOAD });
        const itemResult = await datasource.edit(item);
        dispatch({ type: EDIT, payload: itemResult });
    });

    const deleteItem = handleAsync(async (itemId: number) => {
        dispatch({ type: LOAD });
        await datasource.delete(itemId);
        dispatch({ type: DELETE, payload: itemId });
    });

    const getItems = handleAsync(async () => {
        dispatch({ type: LOAD });
        const itemsResult = await datasource.getItems();
        dispatch({ type: GET_ALL, payload: itemsResult });
    });

    const getById = handleAsync(async (itemId: number) => {
        dispatch({ type: LOAD });
        const item = await datasource.getById(itemId);
        dispatch({ type: GET_BY_ID, payload: item });
    });

    return [datasourceState, getItems, addItem, editItem, deleteItem, getById];
}

export default useZonaBloqueDataSource;
