import * as React from "react";
import { ViewSection } from "../ViewSection";
import { IDatosImputacion } from "../../types/form.types";
import styles from "../ViewSection.module.scss";

interface IDatosImputacionViewSectionProps {
  data: IDatosImputacion;
}

export const DatosImputacionViewSection: React.FC<IDatosImputacionViewSectionProps> = ({
  data,
}) => {
  return (
    <ViewSection title="Datos de imputación" defaultCollapsed={true}>
      <div
        className={styles.column}
        style={{ gap: 18, display: "flex", flexDirection: "column" }}
      >
        <div className={`${styles.fieldGroup} ${styles.alignTop}`}>
          <span className={styles.fieldLabel}>PEP/OI/CECO</span>
          <span className={styles.fieldValue} style={{ whiteSpace: "pre-line" }}>
            {data.PepOiCeco}
          </span>
        </div>
        <div className={styles.fieldGroup}>
          <span className={styles.fieldLabel}>Centro</span>
          <span className={styles.fieldValue}>{data.Centro}</span>
        </div>
        <div className={styles.fieldGroup}>
          <span className={styles.fieldLabel}>Sociedad</span>
          <span className={styles.fieldValue}>{data.Sociedad}</span>
        </div>
        <div className={`${styles.fieldGroup} ${styles.alignTop}`}>
          <span className={styles.fieldLabel}>Descripción de imputación</span>
          <span className={styles.fieldValue}>{data.DescripcionImputacion}</span>
        </div>
      </div>
    </ViewSection>
  );
};
