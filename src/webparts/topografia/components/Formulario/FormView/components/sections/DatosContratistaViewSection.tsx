import * as React from "react";
import { ViewSection } from "../ViewSection";
import styles from "../FormView.module.scss";
import { TextField, DatePicker } from "@fluentui/react";
import { datePickerStrings, formateDate } from "../../../../common/utils";
import { IDatosContratista } from "../../types/form.types";

interface IDatosContratistaViewSectionProps {
  data: IDatosContratista;
  errors?: Partial<Record<keyof IDatosContratista, string>>;
  onChange?: (field: keyof IDatosContratista, value: any) => void;
  fechaDeCampoGuardada?: boolean;
  fechaDeEntregaGuardada?: boolean;
  debeBloquearseComentarioContratista: boolean;
}

export const DatosContratistaViewSection: React.FC<IDatosContratistaViewSectionProps> = ({
  data,
  errors = {},
  onChange,
  fechaDeCampoGuardada = false,
  fechaDeEntregaGuardada = false,
  debeBloquearseComentarioContratista = false,
}) => {
  const isFechaCampoDisabled =
    debeBloquearseComentarioContratista || fechaDeCampoGuardada;
  const isFechaEntregaDisabled =
    debeBloquearseComentarioContratista || fechaDeEntregaGuardada;
  const isComentarioDisabled = debeBloquearseComentarioContratista;

  return (
    <ViewSection title="Datos del contratista" defaultCollapsed={false}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 2fr",
          gap: 18,
          alignItems: "start",
        }}
      >
        <div
          className={`${styles.labelFieldContainer} ${isFechaCampoDisabled ? styles.readOnlyField : ""}`}
        >
          <label
            className={isFechaCampoDisabled ? styles.readOnlyLabel : styles.labelField}
          >
            Fecha de Campo
            <span className={styles.requiredAsterisk}>*</span>
          </label>
          <DatePicker
            value={data.FechaDeCampoContratista}
            placeholder="Seleccionar una fecha"
            styles={{ root: { width: "100%" } }}
            strings={datePickerStrings}
            formatDate={formateDate}
            disabled={isFechaCampoDisabled}
            onSelectDate={(date) => onChange("FechaDeCampoContratista", date)}
          />
          {errors.FechaDeCampoContratista && !isFechaCampoDisabled && (
            <span
              style={{
                color: "#a4262c",
                fontSize: 12,
              }}
            >
              {errors.FechaDeCampoContratista}
            </span>
          )}
        </div>
        <div
          className={`${styles.labelFieldContainer} ${isFechaEntregaDisabled ? styles.readOnlyField : ""}`}
        >
          <label
            className={isFechaEntregaDisabled ? styles.readOnlyLabel : styles.labelField}
          >
            Fecha de Entrega
            <span className={styles.requiredAsterisk}>*</span>
          </label>
          <DatePicker
            value={data.FechaDeEntregaContratista}
            placeholder="Seleccionar una fecha"
            styles={{ root: { width: "100%" } }}
            strings={datePickerStrings}
            formatDate={formateDate}
            disabled={isFechaEntregaDisabled}
            onSelectDate={(date) => onChange("FechaDeEntregaContratista", date)}
          />
          {errors.FechaDeEntregaContratista && !isFechaEntregaDisabled && (
            <span
              style={{
                color: "#a4262c",
                fontSize: 12,
              }}
            >
              {errors.FechaDeEntregaContratista}
            </span>
          )}
        </div>
        <div style={{ gridColumn: "3 / span 2" }}>
          <div
            className={`${styles.labelFieldContainer} ${isComentarioDisabled ? styles.readOnlyField : ""}`}
          >
            <label
              className={isComentarioDisabled ? styles.readOnlyLabel : styles.labelField}
            >
              Comentarios contratista
              <span className={styles.requiredAsterisk}>*</span>
            </label>
            <TextField
              value={data.ComentariosContratista || ""}
              placeholder="Ingresar detalle"
              errorMessage={
                isComentarioDisabled ? undefined : errors.ComentariosContratista
              }
              onChange={(_, value) => onChange("ComentariosContratista", value || "")}
              multiline
              rows={4}
              styles={{ root: { width: "100%" } }}
              disabled={isComentarioDisabled}
            />
          </div>
        </div>
      </div>
    </ViewSection>
  );
};

export default DatosContratistaViewSection;
