import * as React from "react";
import { useEffect, useState } from "react";
import {
  Stack,
  IStackTokens,
  DetailsList,
  IColumn,
  SelectionMode,
  DetailsListLayoutMode,
  Image,
  Spinner,
  CheckboxVisibility,
  IObjectWithKey,
  DetailsRow,
  Selection,
  MessageBar,
  MessageBarType,
} from "@fluentui/react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import Paginado from "./Paginado";
import { Grupo, Lista } from "../../../../core/utils/Constants";
import { useUserContext } from "../../../../core/context/UserContext";
import recargarIcon from "../../../../core/ui/icons/RecargarIcon.svg";
import filtroIcon from "../../../../core/ui/icons/FiltroIcon.svg";
import agregarIcon from "../../../../core/ui/icons/AgregarIcon.svg";
import styles from "./SolicitudLista.module.scss";
import { Banner, Solicitud, Utils } from "../../../../core";
import { BackButton } from "../../../../core/ui/components/Buttons/BackButton";
import { CustomButton } from "../../../../core/ui/components/Buttons/CustomButton";
import SolicitudDataSource from "../../../../core/api/Solicitud/SolicitudDataSource";
import { USE_MOCK_DATA, SolicitudMock } from "../../../../core/api/mock";
import { getSolicitudColumns } from "./SolicitudColumnas";
import { Layout, PageHeader } from "../../shared";
import SolicitudFiltro from "./SolicitudFiltro";

const SolicitudLista: React.FC = () => {
  const location = useLocation();
  const [showSuccessBar, setShowSuccessBar] = useState(false);
  const { proveedorNombre } = useParams<{ proveedorNombre: string }>();
  const { context, userGroup } = useUserContext();
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [obiraFlags, setObiraFlags] = useState<
    Record<number, { hasAnormalidades: boolean; hasAcciones: boolean }>
  >({});
  const [loading, setLoading] = useState(true);
  const [accionesPorObira, setAccionesPorObira] = useState<Record<number, any[]>>({});
  const [hayItemSeleccionado, setHayItemSeleccionado] = useState(false);
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [filteredSolicitudes, setFilteredSolicitudes] = useState<Solicitud[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const [selectionsPerPage, setSelectionsPerPage] = useState<Record<number, string[]>>(
    {},
  );
  const [paginatedItems, setPaginatedItems] = useState<Solicitud[]>([]);
  const [lastClickedId, setLastClickedId] = useState<number | null>(null);

  const [restaurarItems, setRestaurarItems] = useState(false);
  const [isPopupDeAccionesOpen, setIsPopupDeAccionesOpen] = React.useState(false);
  const [limpiarFiltrosPorRecarga, setLimpiarFiltrosPorRecarga] =
    useState<boolean>(false);

  const navigate = useNavigate();

  React.useEffect(() => {
    if (location.state?.solicitudGuardada) {
      setShowSuccessBar(true);

      navigate(location.pathname, { replace: true, state: {} });

      const timer = setTimeout(() => setShowSuccessBar(false), 6000);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    setHayItemSeleccionado(
      !Object.values(selectionsPerPage).every((arr) => (arr?.length ?? 0) === 0),
    );
  }, [selectionsPerPage]);

  const stackTokens: IStackTokens = { childrenGap: 20 };

  const cargarSolicitudes = async () => {
    setLoading(true);
    try {
      // Usar mock o datasource real según configuración
      const ds = USE_MOCK_DATA 
        ? new SolicitudMock() 
        : new SolicitudDataSource(Lista.Solicitudes);
      const items = await ds.getItems();
      items.sort((a, b) => b.Id - a.Id);
      setSolicitudes(items);
    } catch (error) {
      setSolicitudes([]);
      console.error("Error al cargar solicitudes:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarSolicitudes();
  }, []);

  const handleBack = () => {
    navigate("/");
  };

  const handleSolicitud = () => navigate(`/solicitudes/nueva-solicitud`);

  const handleRecargar = () => {
    SelectSolicitud.current.setAllSelected(false);
    setLastClickedId(null);
    setLimpiarFiltrosPorRecarga(true);
    cargarSolicitudes();
  };

  const siteUrl = context.pageContext.web.absoluteUrl;
  const planesBase = `${siteUrl}/PlanesDeAccion/Forms/AllItems.aspx`;
  const proveedorFolder = decodeURIComponent(proveedorNombre || "").replace(/-/g, " ");
  const folderPath = `${siteUrl}/PlanesDeAccion/${proveedorFolder}`;
  const encodedFolderPath = encodeURIComponent(folderPath);
  const planesUrl = `${planesBase}?id=${encodedFolderPath}&rootFolder=${encodeURIComponent(
    proveedorFolder,
  )}`;

  useEffect(() => {}, [restaurarItems]);

  useEffect(() => {
    const newPaginatedItems = filteredSolicitudes.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize,
    );
    setPaginatedItems(newPaginatedItems);
  }, [currentPage, pageSize, filteredSolicitudes]);

  useEffect(() => {
    setFilteredSolicitudes(solicitudes);
  }, [solicitudes]);

  const SelectSolicitud = React.useRef<Selection<IObjectWithKey>>(
    new Selection({
      getKey: (item: unknown) => (item as Solicitud)?.Id?.toString(),
      selectionMode: SelectionMode.multiple,
      canSelectItem: () => true,
      onSelectionChanged: () => {
        if (isRestoringSelectionRef.current) return;

        const selection = SelectSolicitud.current;
        const selected = selection.getSelection() as Solicitud[];
        const selectedIds = selected.map((item) => item.Id.toString());
        setSelectionsPerPage((prev) => {
          const newSelections = {
            ...prev,
            [currentPageRef.current]: selectedIds,
          };
          return newSelections;
        });
      },
    }),
  );

  const currentPageRef = React.useRef(currentPage);
  const isRestoringSelectionRef = React.useRef(false);

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  useEffect(() => {
    isRestoringSelectionRef.current = true;

    SelectSolicitud.current.setItems(paginatedItems as unknown as IObjectWithKey[]);
    const savedSelections = selectionsPerPage[currentPage] || [];
    paginatedItems.forEach((item) => {
      const idStr = item.Id.toString();
      if (savedSelections.includes(idStr)) {
        SelectSolicitud.current.setKeySelected(idStr, true, false);
      } else {
        SelectSolicitud.current.setKeySelected(idStr, false, false);
      }
    });

    setTimeout(() => {
      isRestoringSelectionRef.current = false;
    }, 0);
  }, [currentPage, paginatedItems]);

  const handleFiltroChange = (result: Solicitud[]) => {
    setFilteredSolicitudes(result);
    setIsFilterPanelOpen(false);
    setLoading(false);
    setCurrentPage(1);
  };

  const columns = getSolicitudColumns(navigate);

  return (
    <Layout
      showSeparator={false}
      banner={<Banner />}
      secondaryBanner={
        <PageHeader title="Bandeja de trabajo" backUrl="/" userRole={userGroup} />
      }
    >
      <Stack className={styles.stack}>
        <Stack className={styles.containerStack} tokens={stackTokens}>
          <Stack.Item>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <CustomButton
                text="Recargar"
                variant="greenLight"
                iconSrc={recargarIcon}
                iconAlt="Recargar"
                iconPosition="left"
                fontWeight={500}
                onClick={handleRecargar}
              />
              <CustomButton
                text="Filtros"
                variant="greenLight"
                iconSrc={filtroIcon}
                iconAlt="Filtros"
                iconPosition="left"
                fontWeight={500}
                onClick={() => setIsFilterPanelOpen(true)}
              />
              {userGroup === Grupo.Solicitante && (
                <CustomButton
                  text="Crear Solicitud"
                  variant="greenDark"
                  iconSrc={agregarIcon}
                  iconAlt="Crear Solicitud"
                  iconPosition="left"
                  fontWeight={500}
                  onClick={handleSolicitud}
                />
              )}
            </div>
          </Stack.Item>
        </Stack>

        {showSuccessBar && (
          <Stack.Item style={{ marginTop: "1rem" }}>
            <MessageBar
              messageBarType={MessageBarType.success}
              isMultiline={false}
              onDismiss={() => setShowSuccessBar(false)}
              dismissButtonAriaLabel="Cerrar"
            >
              Se ha cargado la solicitud correctamente
            </MessageBar>
          </Stack.Item>
        )}
        {loading ? (
          <Stack.Item>
            <div className={styles.loading}>
              <Spinner size={3} />
              <span style={{ fontSize: 12, color: "#01225e", marginTop: 8 }}>
                Buscando resultados...
              </span>
            </div>
          </Stack.Item>
        ) : solicitudes.length === 0 ? (
          <Stack.Item>
            <div
              className={styles.loading}
              style={{
                position: "absolute",
                height: "80%",
              }}
            >
              <span style={{ fontSize: 12, color: "#01225e", marginTop: 8 }}>
                No hay solicitudes para mostrar.
              </span>
            </div>
          </Stack.Item>
        ) : (
          <Stack.Item
            style={{
              width: "100%",
              marginTop: "2rem",
              display: "flex",
              flexDirection: "column",
              minHeight: "440px",
              flex: 1,
            }}
          >
            <DetailsList
              items={paginatedItems}
              columns={columns}
              selectionMode={SelectionMode.none}
              selectionPreservedOnEmptyClick={true}
              layoutMode={DetailsListLayoutMode.justified}
              isHeaderVisible={true}
              onRenderRow={(props) => {
                if (!props) return null;
                const isLast = props.item?.Id === lastClickedId;
                return (
                  <DetailsRow
                    {...props}
                    className={`${props.className ?? ""} ${
                      isLast ? styles.lastClickedRow : ""
                    }`}
                  />
                );
              }}
              styles={{ root: { flex: 1, minHeight: 0 } }}
            />

            <div
              style={{
                marginTop: "auto",
                paddingTop: "2rem",
                display: "flex",
                justifyContent: "center",
              }}
            >
              {filteredSolicitudes.length > pageSize && (
                <Paginado
                  currentPage={currentPage}
                  totalPages={Math.max(
                    1,
                    Math.ceil(filteredSolicitudes.length / pageSize),
                  )}
                  onPageChange={setCurrentPage}
                />
              )}
            </div>
          </Stack.Item>
        )}

        {/* Panel de filtros */}
        <SolicitudFiltro
          isOpen={isFilterPanelOpen}
          onCancel={() => setIsFilterPanelOpen(false)}
          solicitudes={solicitudes}
          solicitudFlags={obiraFlags}
          limpiarFiltrosPorRecarga={limpiarFiltrosPorRecarga}
          setLimpiarFiltrosPorRecarga={setLimpiarFiltrosPorRecarga}
          onChange={handleFiltroChange}
          onStartLoading={() => setLoading(true)}
          onEndLoading={() => setLoading(false)}
        />
      </Stack>
    </Layout>
  );
};

export default SolicitudLista;
