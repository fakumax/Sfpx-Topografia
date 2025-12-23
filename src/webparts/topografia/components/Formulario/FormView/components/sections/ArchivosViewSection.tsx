import * as React from "react";
import { ViewSection } from "../ViewSection";
import { DetailsList, IColumn, IconButton } from "@fluentui/react";
import styles from "../ViewSection.module.scss";
import { formateDate } from "../../../../common/utils";
import ArchivosDataSource from "../../../../../../../core/api/Archivos/ArchivosDataSource";
import { useUserContext } from "../../../../../../../core/context/UserContext";
import { downloadFile, openFileInNewTab } from "../../../../common/filesActions";

interface IArchivo {
  name: string;
  size?: number;
  url?: string;
  createdBy?: string;
  created?: Date;
  readOnly?: boolean;
}

interface IArchivosViewSectionProps {
  solicitudData: any;
}

export const ArchivosViewSection: React.FC<IArchivosViewSectionProps> = ({
  solicitudData,
}) => {
  const nombreBiblioteca = solicitudData?.Sector?.NombreBiblioteca;
  const idSolicitud = solicitudData?.Id;

  const { context } = useUserContext();
  const siteRelative = context?.pageContext?.web?.serverRelativeUrl;

  const [archivosGabinetes, setArchivosGabinetes] = React.useState<IArchivo[]>([]);
  const [archivosSolicitante, setArchivosSolicitante] = React.useState<IArchivo[]>([]);
  const [loading, setLoading] = React.useState(true);

  const getOrigin = () => new URL(context.pageContext.web.absoluteUrl).origin;

  React.useEffect(() => {
    setLoading(true);
    const ds = new ArchivosDataSource(nombreBiblioteca);
    // Gabinetes
    const pathGabinetes = `${siteRelative}/${nombreBiblioteca}/${idSolicitud}/Gabinetes`;
    ds.getFilesWithAuthorFromFolder(pathGabinetes)
      .then((files: any[]) => {
        setArchivosGabinetes(
          files.map((f) => {
            return {
              name: f.Name,
              ServerRelativeUrl: f.ServerRelativeUrl,
              creadoPor: f.Author?.Title || f.Author?.Name || "",
              created: f.TimeCreated ? new Date(f.TimeCreated) : undefined,
            };
          })
        );
        setLoading(false);
      })
      .catch(() => setLoading(false));
    // Solicitante
    const pathSolicitante = `${siteRelative}/${nombreBiblioteca}/${idSolicitud}/Solicitante`;
    ds.getFilesWithAuthorFromFolder(pathSolicitante).then((files: any[]) => {
      setArchivosSolicitante(
        files.map((f) => {
          return {
            name: f.Name,
            ServerRelativeUrl: f.ServerRelativeUrl,
            creadoPor: f.Author?.Title || f.Author?.Name || "",
            created: f.TimeCreated ? new Date(f.TimeCreated) : undefined,
          };
        })
      );
    });
  }, [nombreBiblioteca, idSolicitud, siteRelative]);

  const archivos = [...archivosGabinetes, ...archivosSolicitante];

  const columns: IColumn[] = [
    {
      key: "name",
      name: "Nombre del archivo",
      fieldName: "name",
      minWidth: 160,
      maxWidth: 200,
      isResizable: true,
      onRender: (item: any) => item.name || "Sin nombre",
    },
    {
      key: "creadoPor",
      name: "Creado por",
      fieldName: "creadoPor",
      minWidth: 60,
      maxWidth: 100,
      isResizable: true,
      onRender: (item: any) => item.creadoPor || "-",
    },
    {
      key: "creado",
      name: "Creado",
      fieldName: "created",
      minWidth: 40,
      maxWidth: 80,
      isResizable: true,
      onRender: (item: any) => {
        if (item.created) return formateDate(item.created);
        return formateDate(new Date());
      },
    },
    {
      key: "acciones",
      name: "Acciones",
      fieldName: "acciones",
      minWidth: 60,
      maxWidth: 80,
      isResizable: false,
      onRender: (item: any & { readOnly?: boolean }) => (
        <div style={{ display: "flex", gap: 8 }}>
          <IconButton
            iconProps={{ iconName: "RedEye" }}
            onClick={() => openFileInNewTab(item.ServerRelativeUrl, getOrigin())}
            styles={{
              root: { color: "#01225e" },
              rootHovered: { color: "#666" },
            }}
            title="Ver"
            ariaLabel="Ver"
          />
          <IconButton
            iconProps={{ iconName: "Download" }}
            onClick={() => downloadFile(item, getOrigin())}
            styles={{
              root: { color: "#01225e" },
              rootHovered: { color: "#666" },
            }}
            title="Descargar"
            ariaLabel="Descargar"
          />
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <ViewSection title="Archivos Adjuntos">
        <div className={styles.fieldGroup}>
          <span>Cargando archivos...</span>
        </div>
      </ViewSection>
    );
  }

  if (!archivos || archivos.length === 0) {
    return (
      <ViewSection title="Archivos Adjuntos">
        <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
          <span className={styles.fieldValueEmpty}>No hay archivos adjuntos</span>
        </div>
      </ViewSection>
    );
  }

  return (
    <ViewSection title="Archivos Adjuntos">
      <div className={styles.fullWidth}>
        <DetailsList
          items={archivos}
          columns={columns}
          selectionMode={0}
          styles={{ root: { background: "#fff" } }}
        />
      </div>
    </ViewSection>
  );
};
