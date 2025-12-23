import * as React from "react";
import { ViewSection } from "../ViewSection";
import styles from "../ViewSection.module.scss";
import { IDatosCabecera } from "../../types/form.types";
import { formateDate, formatNamePeople } from "../../../../common/utils";

interface IDatosCabeceraViewSectionProps {
  data: IDatosCabecera;
  hasGabinete?: boolean;
}

export const DatosCabeceraViewSection: React.FC<IDatosCabeceraViewSectionProps> = ({
  data,
  hasGabinete,
}) => {
  return (
    <ViewSection
      title="Datos de cabecera"
      subtitle={
        hasGabinete ? "Datos provenientes del gabinete aprobado previamente" : undefined
      }
      defaultCollapsed={true}
    >
      <div className={styles.gridTwoColumns}>
        <div className={styles.column}>
          <div className={styles.fieldGroup}>
            <span className={styles.fieldLabel}>ID Solicitud:</span>
            <span className={styles.fieldValue}>{data.Id}</span>
          </div>
          <div className={styles.fieldGroup}>
            <span className={styles.fieldLabel}>Título:</span>
            <span className={styles.fieldValue}>{data.Titulo}</span>
          </div>
          <div className={styles.fieldGroup}>
            <span className={styles.fieldLabel}>Bloque:</span>
            <span className={styles.fieldValue}>{data.Bloque}</span>
          </div>
          <div className={styles.fieldGroup}>
            <span className={styles.fieldLabel}>Fecha de solicitud:</span>
            <span className={styles.fieldValue}>{formateDate(data.FechaSolicitud)}</span>
          </div>
        </div>
        <div className={styles.column}>
          <div className={styles.fieldGroup}>
            <span className={styles.fieldLabel}>Fecha de creación:</span>
            <span className={styles.fieldValue}>{formateDate(data.FechaCreacion)}</span>
          </div>
          <div className={styles.fieldGroup}>
            <span className={styles.fieldLabel}>Sector:</span>
            <span className={styles.fieldValue}>{data.Sector}</span>
          </div>
          <div className={`${styles.fieldGroup} ${styles.alignTop}`}>
            <span className={styles.fieldLabel}>Distribuir:</span>
            <span className={styles.fieldValue}>{formatNamePeople(data.Distribuir)}</span>
          </div>
        </div>
      </div>
    </ViewSection>
  );
};
