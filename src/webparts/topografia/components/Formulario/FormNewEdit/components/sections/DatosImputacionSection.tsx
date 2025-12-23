import * as React from "react";
import { TextField, IconButton, Icon } from "@fluentui/react";
import { FormSection } from "../FormSection";
import { IDatosImputacion } from "../../types/form.types";
import styles from "../FormNewEdit.module.scss";

interface IDatosImputacionSectionProps {
  data: IDatosImputacion;
  errors: Partial<Record<keyof IDatosImputacion, string>>;
  onChange: (field: keyof IDatosImputacion, value: any) => void;
  isEditMode?: boolean;
  readOnly?: boolean;
}

export const DatosImputacionSection: React.FC<IDatosImputacionSectionProps> = ({
  data,
  errors,
  onChange,
  isEditMode = false,
  readOnly = false,
}) => {
  return (
    <FormSection title="Datos de imputación">
      <div className={readOnly ? styles.readOnlyField : ""}>
        <TextField
          label="PEP/OI/CECO"
          placeholder="Ingresar detalle"
          required
          multiline
          rows={3}
          value={data.PepOiCeco}
          onChange={(_, value) => onChange("PepOiCeco", value || "")}
          errorMessage={errors.PepOiCeco}
          disabled={readOnly}
          readOnly={readOnly}
        />
      </div>

      <div className={readOnly ? styles.readOnlyField : ""}>
        <TextField
          label="Centro"
          placeholder="Ingresar centro"
          required
          value={data.Centro}
          onChange={(_, value) => onChange("Centro", value || "")}
          errorMessage={errors.Centro}
          disabled={readOnly}
          readOnly={readOnly}
        />
      </div>

      <div className={readOnly ? styles.readOnlyField : ""}>
        <TextField
          label="Sociedad"
          placeholder="Ingresar sociedad"
          required
          value={data.Sociedad}
          onChange={(_, value) => onChange("Sociedad", value || "")}
          errorMessage={errors.Sociedad}
          disabled={readOnly}
          readOnly={readOnly}
        />
      </div>

      <div className={readOnly ? styles.readOnlyField : ""}>
        <TextField
          label="Descripción de imputación"
          placeholder="Ingresar detalle"
          value={data.DescripcionImputacion}
          onChange={(_, value) => onChange("DescripcionImputacion", value || "")}
          multiline
          required
          rows={3}
          errorMessage={errors.DescripcionImputacion}
          disabled={readOnly}
          readOnly={readOnly}
        />
      </div>
    </FormSection>
  );
};
