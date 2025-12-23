import SectorDataSource from "./SectorDataSource";
import useSectorDataSource from "./useSectorDataSource";

function useItemSectorDataSource(
    listTitle: string,
    properties?: Array<string>,
    expand?: Array<string>
) {
    return useSectorDataSource(new SectorDataSource(listTitle, properties, expand));
}

export default useItemSectorDataSource;