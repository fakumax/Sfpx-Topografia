import * as React from "react";
import {
  TextField,
  DatePicker,
  Dropdown,
  IDropdownOption,
  DayOfWeek,
} from "@fluentui/react";
import { PeoplePicker, PrincipalType } from "@pnp/spfx-controls-react/lib/PeoplePicker";
import { FormSection } from "../FormSection";
import { IDatosCabecera, IPeoplePickerContext } from "../../types/form.types";
import SectorDataSource from "../../../../../../../core/api/Sector/SectorDataSource";
import ZonaBloqueDataSource from "../../../../../../../core/api/ZonaBloque/ZonaBloqueDataSource";
import { Lista } from "../../../../../../../core/utils/Constants";
import { datePickerStrings, formateDate } from "../../../../common/utils";
import styles from "../FormNewEdit.module.scss";

interface IDatosCabeceraSectionProps {
  data: IDatosCabecera;
  errors: Partial<Record<keyof IDatosCabecera, string>>;
  onChange: (field: keyof IDatosCabecera, value: any) => void;
  peoplePickerContext: IPeoplePickerContext;
  isEditMode?: boolean;
  onSectorChange: (nombre: string) => void;
  onBloqueChange?: (nombre: string) => void;
  readOnly?: boolean;
  id?: number;
}

interface ISectorOption extends IDropdownOption {
  nombrebiblioteca?: string;
}

export const DatosCabeceraSection: React.FC<IDatosCabeceraSectionProps> = ({
  data,
  errors,
  onChange,
  peoplePickerContext,
  isEditMode,
  onSectorChange,
  onBloqueChange,
  readOnly = false,
  id,
}) => {
  const [sectores, setSectores] = React.useState<ISectorOption[]>([]);
  const [bloques, setBloques] = React.useState<IDropdownOption[]>([]);
  const [loadingSectores, setLoadingSectores] = React.useState(true);
  const [loadingBloques, setLoadingBloques] = React.useState(true);

  React.useEffect(() => {
    if (data.Sector) {
      const selectedSector = sectores.find((s) => s.key === data.Sector);
      if (selectedSector) {
        onSectorChange(selectedSector.nombrebiblioteca || "");
      }
    }
  }, [data.Sector, sectores]);

  React.useEffect(() => {
    const fetchSectores = async () => {
      try {
        const ds = new SectorDataSource(Lista.Sector);
        const items = await ds.getItems();
        let options: ISectorOption[] = items.map((sector) => ({
          key: sector.Id.toString(),
          text: sector.Title,
          nombrebiblioteca: sector.NombreBiblioteca,
        }));
        if (!isEditMode) {
          options = options.filter((option) => option.text !== "Ingeniería");
        }
        setSectores(options);
      } catch (error) {
        console.error("Error al cargar sectores:", error);
      } finally {
        setLoadingSectores(false);
      }
    };
    fetchSectores();
  }, []);

  React.useEffect(() => {
    const fetchBloques = async () => {
      try {
        const ds = new ZonaBloqueDataSource(Lista.ZonaBloque);
        const items = await ds.getItems();
        const options = items.map((bloque) => ({
          key: bloque.Id.toString(),
          text: `${bloque.Title}${bloque.Zona ? ` (${bloque.Zona})` : ""}`,
        }));
        setBloques(options);
      } catch (error) {
        console.error("Error al cargar bloques:", error);
      } finally {
        setLoadingBloques(false);
      }
    };
    fetchBloques();
  }, []);

  const handleSectorChange = (_, option) => {
    onChange("Sector", option?.key || "");
    const selectedSector = sectores.find((s) => s.key === option?.key);
    onSectorChange(selectedSector?.nombrebiblioteca || "");
  };

  return (
    <FormSection
      title="Datos de cabecera"
      subtitle={
        isEditMode ? "Datos provenientes del gabinete aprobado previamente" : undefined
      }
    >
      {isEditMode && id && (
        <div className={styles.readOnlyField}>
          <div className={styles.labelFieldContainer}>
            <label className={styles.readOnlyLabel}>ID Solicitud:</label>
            <span style={{ paddingLeft: 8 }}>{id}</span>
          </div>
        </div>
      )}
      <div className={`halfWidth ${readOnly || isEditMode ? styles.readOnlyField : ""}`}>
        <TextField
          label="Título"
          placeholder="Ingresar Título"
          required
          value={data.Titulo}
          onChange={(_, value) => onChange("Titulo", value || "")}
          errorMessage={errors.Titulo}
          disabled={isEditMode || readOnly}
          readOnly={readOnly || isEditMode}
        />
      </div>
      <div className={readOnly || isEditMode ? styles.readOnlyField : ""}>
        <Dropdown
          label="Bloque"
          required
          options={bloques}
          selectedKey={data.Bloque || undefined}
          onChange={(_, option) => {
            onChange("Bloque", option?.key || "");
            onBloqueChange?.(option?.text || "");
          }}
          errorMessage={errors.Bloque}
          placeholder="Seleccionar un bloque"
          disabled={loadingBloques || isEditMode || readOnly}
        />
      </div>

      {isEditMode && (
        <div className={`${styles.labelFieldContainer} ${styles.readOnlyField}`}>
          <label className={styles.readOnlyLabel}>
            Fecha de creación
            <span className={styles.requiredAsterisk}>*</span>
          </label>
          <DatePicker
            value={data.FechaCreacion}
            strings={datePickerStrings}
            placeholder="Seleccionar una fecha"
            firstDayOfWeek={DayOfWeek.Monday}
            formatDate={formateDate}
            disabled={true}
          />
        </div>
      )}

      {/* Segunda fila: Distribuir (2 cols), Sector (1 col) */}

      <div className={`halfWidth ${readOnly ? styles.readOnlyField : ""}`}>
        <div className={styles.labelFieldContainer}>
          <label className={readOnly ? styles.readOnlyLabel : styles.labelField}>
            Distribuir
            <span className={styles.requiredAsterisk}>*</span>
          </label>
          <PeoplePicker
            context={peoplePickerContext}
            placeholder={
              data.Distribuir && data.Distribuir.length > 0 ? "" : "Seleccionar usuario/s"
            }
            ensureUser
            personSelectionLimit={10}
            showtooltip={true}
            required={true}
            principalTypes={[PrincipalType.User]}
            onChange={(items) => {
              const updatedItems = items || [];
              onChange("Distribuir", updatedItems);
            }}
            defaultSelectedUsers={
              data.Distribuir && data.Distribuir?.length > 0
                ? data.Distribuir.map((p: any) => p.EMail || p.secondaryText)
                : []
            }
            disabled={readOnly}
          />
          {errors.Distribuir && !readOnly && (
            <span className={styles.errorMessage}>{errors.Distribuir}</span>
          )}
        </div>
      </div>
      <div className={readOnly || isEditMode ? styles.readOnlyField : ""}>
        <Dropdown
          label="Sector"
          required
          options={sectores}
          selectedKey={data.Sector || undefined}
          onChange={handleSectorChange}
          errorMessage={errors.Sector}
          placeholder="Seleccionar un sector"
          disabled={loadingSectores || isEditMode || readOnly}
        />
      </div>
    </FormSection>
  );
};
