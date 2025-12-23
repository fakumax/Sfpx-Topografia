import * as React from "react";
import { TextField, DatePicker, Dropdown } from "@fluentui/react";
import { PeoplePicker, PrincipalType } from "@pnp/spfx-controls-react/lib/PeoplePicker";
import { FormSection } from "../FormSection";
import { IDatosSolicitud, IPeoplePickerContext } from "../../types/form.types";
import {
  useItemTipoServicioDataSource,
  useItemServicioSolicitadoDataSource,
} from "../../../../../../../core";
import {
  renderDropdownOptionWithTooltip,
  renderDropdownTitleWithTooltip,
} from "../../../../common/renderWithTooltip";
import { datePickerStrings } from "../../../../common/utils";
import { Lista } from "../../../../../../../core/utils/Constants";
import styles from "../FormNewEdit.module.scss";
import { useUserContext } from "../../../../../../../core/context/UserContext";

interface IDatosSolicitudSectionProps {
  data: IDatosSolicitud;
  errors: Partial<Record<keyof IDatosSolicitud, string>>;
  onChange: (field: keyof IDatosSolicitud, value: any) => void;
  peoplePickerContext: IPeoplePickerContext;
  isEditMode?: boolean;
  readOnly?: boolean;
}

export const DatosSolicitudSection: React.FC<IDatosSolicitudSectionProps> = ({
  data,
  errors,
  onChange,
  peoplePickerContext,
  isEditMode = false,
  readOnly = false,
}) => {
  const { user } = useUserContext();
  const [{ items: tipoServicioState }, getTipoServicios] = useItemTipoServicioDataSource(
    Lista.TipoServicio,
  );

  const [{ items: servicioSolicitadoState }, getServicioSolicitados] =
    useItemServicioSolicitadoDataSource(Lista.ServicioSolicitado);

  React.useEffect(() => {
    getTipoServicios();
    getServicioSolicitados();
  }, []);

  React.useEffect(() => {
    if (!data.Solicitante && user?.Id && user?.EMail) {
      onChange("Solicitante", { Id: user.Id, EMail: user.EMail, Name: user.Name });
    }
  }, []);

  const tipoServicioOptions = tipoServicioState.map((item: any) => ({
    key: item.Id?.toString(),
    text: item.Title,
  }));

  const servicioSolicitadoOptions = servicioSolicitadoState.map((item: any) => ({
    key: item.Id?.toString(),
    text: item.Title,
    title: item.Title,
  }));

  return (
    <FormSection title="Datos de la solicitud">
      {/* Primera fila */}
      <div className={readOnly ? styles.readOnlyField : ""}>
        <TextField
          label="Descripción del pedido"
          placeholder="Ingresar detalle"
          required
          value={data.DescripcionPedido}
          onChange={(_, value) => onChange("DescripcionPedido", value || "")}
          errorMessage={errors.DescripcionPedido}
          multiline
          rows={4}
          disabled={readOnly}
          readOnly={readOnly}
        />
      </div>
      <div
        className={`${styles.labelFieldContainer} ${readOnly ? styles.readOnlyField : ""}`}
      >
        <label className={readOnly ? styles.readOnlyLabel : styles.labelField}>
          Fecha de necesidad
          <span className={styles.requiredAsterisk}>*</span>
        </label>
        <DatePicker
          value={data.FechaNecesidad || undefined}
          onSelectDate={(date) => {
            onChange("FechaNecesidad", date);
          }}
          formatDate={(date) => date?.toLocaleDateString("es-AR") || ""}
          placeholder="Seleccionar fecha"
          strings={datePickerStrings}
          disabled={readOnly}
        />
        {errors.FechaNecesidad && !readOnly && (
          <span
            style={{
              color: "#a4262c",
              fontSize: 12,
            }}
          >
            {errors.FechaNecesidad}
          </span>
        )}
      </div>

      <div className={`halfWidth ${readOnly ? styles.readOnlyField : ""}`}>
        <div className={styles.labelFieldContainer}>
          <label className={readOnly ? styles.readOnlyLabel : styles.labelField}>
            Validadores
            <span className={styles.requiredAsterisk}>*</span>
          </label>
          <PeoplePicker
            context={peoplePickerContext}
            placeholder={
              data.Validadores && data.Validadores.length > 0
                ? ""
                : "Seleccionar usuario/s"
            }
            ensureUser
            personSelectionLimit={10}
            showtooltip={true}
            required={true}
            principalTypes={[PrincipalType.User]}
            onChange={(items) => {
              const updatedItems = items || [];
              onChange("Validadores", updatedItems);
            }}
            defaultSelectedUsers={
              data.Validadores && data.Validadores?.length > 0
                ? data.Validadores.map((p: any) => p.EMail || p.secondaryText)
                : []
            }
            disabled={readOnly}
          />
          {errors.Validadores && !readOnly && (
            <span className={styles.errorMessage}>{errors.Validadores}</span>
          )}
        </div>
      </div>

      {/* Segunda fila */}
      <div className={readOnly ? styles.readOnlyField : ""}>
        <Dropdown
          label="Servicio solicitado"
          required
          selectedKeys={data.ServicioSolicitado}
          onChange={(_, option) => {
            let newSelected = Array.isArray(data.ServicioSolicitado)
              ? [...data.ServicioSolicitado]
              : [];
            if (option) {
              if (option.selected) {
                newSelected.push(option.key as string);
              } else {
                newSelected = newSelected.filter((k) => k !== option.key);
              }
              onChange("ServicioSolicitado", newSelected);
            }
          }}
          options={servicioSolicitadoOptions}
          placeholder="Seleccionar una opción"
          errorMessage={errors.ServicioSolicitado}
          multiSelect
          onRenderOption={renderDropdownOptionWithTooltip}
          onRenderTitle={renderDropdownTitleWithTooltip}
          disabled={readOnly}
        />
      </div>
      <div className={readOnly ? styles.readOnlyField : ""}>
        <Dropdown
          label="Tipo de servicio"
          required
          selectedKey={data.TipoServicio}
          onChange={(_, option) => {
            onChange("TipoServicio", (option?.key as string) || "");
          }}
          options={tipoServicioOptions}
          placeholder="Seleccionar una opción"
          errorMessage={errors.TipoServicio}
          disabled={readOnly}
        />
      </div>
      <div className={`${styles.labelFieldContainer} ${styles.readOnlyField}`}>
        <label className={styles.readOnlyLabel}>
          Solicitante
          <span className={styles.requiredAsterisk}>*</span>
        </label>
        <PeoplePicker
          context={peoplePickerContext}
          ensureUser
          placeholder="Seleccionar un solicitante"
          personSelectionLimit={1}
          showtooltip={true}
          required={true}
          defaultSelectedUsers={[data.Solicitante?.EMail]}
          resolveDelay={1000}
          disabled={true}
        />
        {errors.Solicitante && (
          <span className={styles.errorMessage}>{errors.Solicitante}</span>
        )}
      </div>
      <div className={readOnly ? styles.readOnlyField : ""}>
        <TextField
          label="Teléfono de contacto"
          value={data.TelefonoDeContacto}
          onChange={(_, value) => onChange("TelefonoDeContacto", value || "")}
          placeholder="Ingresar un teléfono"
          disabled={readOnly}
          readOnly={readOnly}
        />
      </div>

      {/* Tercera fila */}
      <div className={`halfWidth ${readOnly ? styles.readOnlyField : ""}`}>
        <TextField
          label="Comentarios Inspector"
          placeholder="Ingresar detalle"
          value={data.ComentariosInspector}
          onChange={(_, value) => onChange("ComentariosInspector", value || "")}
          multiline
          rows={3}
          disabled={readOnly}
          readOnly={readOnly}
        />
      </div>
    </FormSection>
  );
};
