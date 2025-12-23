import * as React from "react";
import { ViewSection } from "../ViewSection";
import { IDatosSolicitud } from "../../types/form.types";
import styles from "../ViewSection.module.scss";
import { formateDate, formatNamePeople } from "../../../../common/utils";

interface IDatosSolicitudViewSectionProps {
  data: IDatosSolicitud;
  serviciosSolicitados?: string[];
  tiposServicio?: string[];
}

export const DatosSolicitudViewSection: React.FC<IDatosSolicitudViewSectionProps> = ({
  data,
}) => {
  const formatList = (items: string[]) => {
    if (!items || items.length === 0) {
      return <span className={styles.fieldValueEmpty}>Sin selección</span>;
    }
    return (
      <>
        {items.map((item, idx) => (
          <div key={idx}>{item}</div>
        ))}
      </>
    );
  };

  return (
    <ViewSection title="Datos de la solicitud">
      <div className={styles.gridTwoColumns}>
        <div className={styles.column}>
          <div className={`${styles.fieldGroup} ${styles.alignTop}`}>
            <span className={styles.fieldLabel}>Descripción del pedido:</span>
            <span className={styles.fieldValue}>
              {data.DescripcionPedido || (
                <span className={styles.fieldValueEmpty}>Sin descripción</span>
              )}
            </span>
          </div>
          <div className={styles.fieldGroup}>
            <span className={styles.fieldLabel}>Fecha de necesidad:</span>
            <span className={styles.fieldValue}>{formateDate(data.FechaNecesidad)}</span>
          </div>
          <div className={`${styles.fieldGroup} ${styles.alignTop}`}>
            <span className={styles.fieldLabel}>Servicio solicitado:</span>
            <span className={styles.fieldValue}>
              {formatList(data.ServicioSolicitado)}
            </span>
          </div>
          <div className={styles.fieldGroup}>
            <span className={styles.fieldLabel}>Tipo de servicio:</span>
            <span className={styles.fieldValue}>{data.TipoServicio}</span>
          </div>
        </div>
        <div className={styles.column}>
          <div className={styles.fieldGroup}>
            <span className={styles.fieldLabel}>Solicitante:</span>
            <span className={styles.fieldValue}>
              {data.Solicitante?.Name || data.Solicitante?.EMail || (
                <span className={styles.fieldValueEmpty}>Sin solicitante</span>
              )}
            </span>
          </div>
          <div className={styles.fieldGroup}>
            <span className={styles.fieldLabel}>Teléfono de contacto:</span>
            <span className={styles.fieldValue}>
              {data.TelefonoDeContacto || (
                <span className={styles.fieldValueEmpty}>Sin teléfono</span>
              )}
            </span>
          </div>
          <div className={`${styles.fieldGroup} ${styles.alignTop}`}>
            <span className={styles.fieldLabel}>Validadores:</span>
            <span className={styles.fieldValue}>
              {data.Validadores && data.Validadores.length > 0 ? (
                formatNamePeople(data.Validadores)
              ) : (
                <span className={styles.fieldValueEmpty}>Sin validadores asignados</span>
              )}
            </span>
          </div>
          <div className={styles.fieldGroup}>
            <span className={styles.fieldLabel}>Comentarios del inspector:</span>
            <span className={styles.fieldValue}>
              {data.ComentariosInspector || (
                <span className={styles.fieldValueEmpty}>Sin comentarios</span>
              )}
            </span>
          </div>
        </div>
      </div>
    </ViewSection>
  );
};
