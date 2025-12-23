import SolicitudDataSource from "./SolicitudDataSource";
import useSolicitudDataSource from "./useSolicitudDataSource";

function useItemSolicitudDataSource(
    listTitle: string,
    properties?: Array<string>,
    expand?: Array<string>
) {
    return useSolicitudDataSource(new SolicitudDataSource(listTitle, properties, expand));
}

export default useItemSolicitudDataSource;
