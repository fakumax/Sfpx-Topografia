import * as React from "react";
import { Panel, PanelType, Icon, Spinner, SpinnerSize } from "@fluentui/react";
import styles from "./HistorialPanel.module.scss";
import HistorialSolicitudDataSource from "../../../../../core/api/HistorialSolicitud/HistorialSolicitudDataSource";
import { HistorialSolicitud } from "../../../../../core/entities";
import { Lista } from "../../../../../core/utils/Constants";

export interface IHistorialPanelProps {
  isOpen: boolean;
  onDismiss: () => void;
  idSolicitud: number;
}

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${day}/${month}/${year} ${hours}:${minutes} hs`;
};

const getInitials = (name: string): string => {
  const parts = name.split(",");
  if (parts.length >= 2) {
    const lastName = parts[0].trim();
    const firstName = parts[1].trim().split(" ")[0];
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }
  const words = name.split(" ");
  return words.slice(0, 2).map(w => w.charAt(0)).join("").toUpperCase();
};

export const HistorialPanel: React.FC<IHistorialPanelProps> = ({
  isOpen,
  onDismiss,
  idSolicitud,
}) => {
  const [historialItems, setHistorialItems] = React.useState<HistorialSolicitud[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    const fetchHistorial = async () => {
      if (!isOpen) return;

      setIsLoading(true);
      try {
        const ds = new HistorialSolicitudDataSource(Lista.HistorialSolicitudes);
        const items = await ds.getBySolicitudId(idSolicitud);
        setHistorialItems(items);
      } catch (error) {
        console.error("Error al obtener historial:", error);
        setHistorialItems([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistorial();
  }, [isOpen, idSolicitud]);

  const onRenderHeader = (): JSX.Element => {
    return (
      <div className={styles.headerContainer}>
        <span className={styles.headerTitle}>Historial de acciones</span>
      </div>
    );
  };

  return (
    <Panel
      isOpen={isOpen}
      onDismiss={onDismiss}
      type={PanelType.medium}
      closeButtonAriaLabel="Cerrar"
      onRenderHeader={onRenderHeader}
      className={styles.historialPanel}
      styles={{
        navigation: { background: "none" },
        header: { padding: "16px 24px" },
      }}
    >
      {isLoading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "40px 0" }}>
          <Spinner size={SpinnerSize.large} label="Cargando historial..." />
        </div>
      ) : (
        <div className={styles.timelineContainer}>
          {historialItems.map((item, index) => (
            <div key={item.Id} className={styles.timelineItem}>
              {/* Línea vertical y punto */}
              <div className={styles.timelineLine}>
                <div className={styles.timelineDot} />
                {index < historialItems.length - 1 && (
                  <div className={styles.timelineConnector} />
                )}
              </div>

              {/* Contenido del item */}
              <div className={styles.timelineContent}>
                {/* Título de la acción */}
                <div className={styles.actionTitle}>{item.Title}</div>

                {/* Info del usuario */}
                <div className={styles.userInfo}>
                  <div className={styles.avatar}>
                    <span className={styles.avatarInitials}>
                      {getInitials(item.Author?.Name || "")}
                    </span>
                  </div>
                  <div className={styles.userDetails}>
                    <div className={styles.userName}>
                      {item.Author?.Name || ""}{" "}
                      <span className={styles.userType}>(Servicio Externo)</span>
                    </div>
                    <div className={styles.userRole}>ROL: {item.Rol}</div>
                  </div>
                </div>

                {/* Fecha */}
                <div className={styles.dateInfo}>
                  <Icon iconName="Calendar" className={styles.calendarIcon} />
                  <span>{formatDate(item.Created)}</span>
                </div>

                {/* Comentario (si existe) */}
                {item.Comentario && (
                  <div className={styles.commentInfo}>
                    <Icon iconName="Comment" className={styles.commentIcon} />
                    <span>Comentario: {item.Comentario}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
};

export default HistorialPanel;
