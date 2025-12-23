import TipoServicioDataSource from "./TipoServicioDataSource";
import useTipoServicioDataSource from "./useTipoServicioDataSource";

function useItemTipoServicioDataSource(
    listTitle: string,
    properties?: Array<string>,
    expand?: Array<string>
) {
    return useTipoServicioDataSource(new TipoServicioDataSource(listTitle, properties, expand));
}

export default useItemTipoServicioDataSource;
