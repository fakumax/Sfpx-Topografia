import HistorialSolicitudDataSource from "./HistorialSolicitudDataSource";
import useHistorialSolicitudDataSource from "./useHistorialSolicitudDataSource";

function useItemHistorialSolicitudDataSource(listTitle: string) {
    return useHistorialSolicitudDataSource(new HistorialSolicitudDataSource(listTitle));
}

export default useItemHistorialSolicitudDataSource;
