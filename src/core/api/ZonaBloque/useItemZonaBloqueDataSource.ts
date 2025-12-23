
import useZonaBloqueDataSource from "./useZonaBloqueDataSource";
import ZonaBloqueDataSource from "./ZonaBloqueDataSource";


function useItemZonaBloqueDataSource(listTitle: string,
    properties?: Array<string>,
    expand?: Array<string>) {
    return useZonaBloqueDataSource(new ZonaBloqueDataSource(listTitle, properties, expand));
}

export default useItemZonaBloqueDataSource;
