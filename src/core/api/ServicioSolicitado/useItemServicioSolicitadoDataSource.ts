import ServicioSolicitadoDataSource from "./ServicioSolicitadoDataSource";
import useServicioSolicitadoDataSource from "./useServicioSolicitadoDataSource";

function useItemServicioSolicitadoDataSource(
  listTitle: string,
  properties?: Array<string>,
  expand?: Array<string>
) {
  return useServicioSolicitadoDataSource(new ServicioSolicitadoDataSource(listTitle, properties, expand));
}

export default useItemServicioSolicitadoDataSource;
