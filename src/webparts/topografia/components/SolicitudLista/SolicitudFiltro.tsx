import * as React from "react";
import { useState } from "react";
import {
  Dropdown,
  IDropdownOption,
  DefaultButton,
  PrimaryButton,
  PanelType,
  DatePicker,
} from "@fluentui/react";
import { PeoplePicker } from "@pnp/spfx-controls-react/lib/PeoplePicker";
import { TextField } from "@fluentui/react/lib/TextField";
import styles from "./SolicitudFiltro.module.scss";
import {
  FormPanel,
  useItemZonaBloqueDataSource,
  useZonaBloqueDataSource,
  useItemSectorDataSource,
} from "../../../../core";
import { datePickerStrings, formateDate } from "../common/utils";
import { useUserContext } from "../../../../core/context/UserContext";
import { Lista } from "../../../../core/utils/Constants";
import { IPrincipal } from "@pnp/spfx-controls-react";

interface SolicitudFiltroProps {
  isOpen: boolean;
  onCancel: () => void;
  solicitudes: any[];
  solicitudFlags: Record<number, { hasAnormalidades: boolean; hasAcciones: boolean }>;
  limpiarFiltrosPorRecarga: boolean;
  setLimpiarFiltrosPorRecarga: React.Dispatch<React.SetStateAction<boolean>>;
  onChange: (result: any[]) => void;
  onStartLoading?: () => void;
  onEndLoading?: () => void;
}
interface IPeoplePickerContext {
  absoluteUrl: string;
  msGraphClientFactory: any;
  spHttpClient: any;
}

const SolicitudFiltro: React.FC<SolicitudFiltroProps> = ({
  isOpen,
  onCancel,
  solicitudes,
  solicitudFlags,
  limpiarFiltrosPorRecarga,
  setLimpiarFiltrosPorRecarga,
  onChange,
  onStartLoading,
  onEndLoading,
}) => {
  const { context, userGroup } = useUserContext();
  const [id, setId] = useState<string>("");
  const [titulo, setTitulo] = useState<string>("");
  const [bloque, setBloque] = useState<string>("");
  const [fechaSolicitudDesde, setFechaSolicitudDesde] = useState<Date | null>(null);
  const [fechaSolicitudHasta, setFechaSolicitudHasta] = useState<Date | null>(null);
  const [estado, setEstado] = useState<string>("");
  const [proveedor, setProveedor] = useState<string>("");
  const [created, setCreated] = useState<Date | null>(null);
  const [fechaNecesidadDesde, setFechaNecesidadDesde] = useState<Date | null>(null);
  const [fechaNecesidadHasta, setFechaNecesidadHasta] = useState<Date | null>(null);
  const [solicitanteEmail, setSolicitanteEmail] = useState<string>("");
  const [sector, setSector] = useState<string>("");

  const peoplePickerContext: IPeoplePickerContext = {
    absoluteUrl: context.pageContext.web.absoluteUrl,
    msGraphClientFactory: context.msGraphClientFactory,
    spHttpClient: context.spHttpClient,
  };

  const [{ items: zonaBloqueOptions }, getZonaBloque] = useItemZonaBloqueDataSource(
    Lista.ZonaBloque
  );
  const [{ items: sectorOptions }, getSector] = useItemSectorDataSource(Lista.Sector);

  React.useEffect(() => {
    getZonaBloque();
    getSector();
  }, []);

  React.useEffect(() => {
    if (limpiarFiltrosPorRecarga) {
      handleClearFilters();
      setLimpiarFiltrosPorRecarga(false);
    }
  }, [limpiarFiltrosPorRecarga]);

  const getOptions = (key: string) => {
    const values = Array.from(new Set(solicitudes.map((s) => s[key]).filter(Boolean)));
    return [
      { key: "", text: "Todos" },
      ...values.map((v) => ({ key: v, text: String(v) })),
    ];
  };

  const handleFilter = () => {
    if (onStartLoading) onStartLoading();
    let result = solicitudes.filter((s) => {
      const idNormalizado: string = id?.trim() || "";
      if (
        idNormalizado
        && String(s.Id) !== idNormalizado
      ) {
        return false;
      }

      const tituloNormalizado: string = titulo?.trim()?.toLocaleLowerCase() || "";
      if (
        tituloNormalizado
        && !String(s.Title).toLowerCase().trim().includes(tituloNormalizado)
      ) {
        return false;
      }

      if (
        bloque
        && s.Bloque.Title !== bloque
      ) {
        return false;
      }

      const fechaSolicitudDesdeZulu: string = fechaSolicitudDesde?.toISOString().split("T")[0];
      if (
        fechaSolicitudDesdeZulu && !s.FechaSolicitud
        || fechaSolicitudDesdeZulu && new Date((s.FechaSolicitud.split("T"))[0]).getTime() < new Date(fechaSolicitudDesdeZulu).getTime() // compara timestamp
      ) {
        return false;
      }

      const fechaSolicitudHastaZulu: string = fechaSolicitudHasta?.toISOString().split("T")[0];
      if (
        fechaSolicitudHastaZulu && !s.FechaSolicitud
        || fechaSolicitudHastaZulu && new Date((s.FechaSolicitud.split("T"))[0]).getTime() > new Date(fechaSolicitudHastaZulu).getTime()
      ) {
        return false;
      }

      const fechaNecesidadDesdeZulu: string = fechaNecesidadDesde?.toISOString().split("T")[0];
      if (
        fechaNecesidadDesdeZulu && !s.FechaNecesidad
        || fechaNecesidadDesdeZulu && new Date((s.FechaNecesidad.split("T"))[0]).getTime() < new Date(fechaNecesidadDesdeZulu).getTime()
      ) {
        return false;
      }

      const fechaNecesidadHastaZulu: string = fechaNecesidadHasta?.toISOString().split("T")[0];
      if (
        fechaNecesidadHastaZulu && !s.FechaNecesidad
        || fechaNecesidadHastaZulu && new Date((s.FechaNecesidad.split("T"))[0]).getTime() > new Date(fechaNecesidadHastaZulu).getTime()
      ) {
        return false;
      }

      if (
        sector
        && s.Sector.Title !== sector
      ) {
        return false;
      }

      if (
        solicitanteEmail
        && s.Solicitante.EMail !== solicitanteEmail
      ) {
        return false;
      }

      if (
        estado
        && String(s.Estado) !== estado
      ) {
        return false;
      }

      return true;
    });

    if (onEndLoading) onEndLoading();
    onChange(result);
  };

  const handleClearFilters = () => {
    setId("");
    setTitulo("");
    setBloque("");
    setFechaSolicitudDesde(null);
    setFechaSolicitudHasta(null);
    setEstado("");
    setProveedor("");
    setCreated(null);
    setFechaNecesidadDesde(null);
    setFechaNecesidadHasta(null);
    setSolicitanteEmail("");
    setSector("");
  };

  const handlePanelClose = () => {
    handleClearFilters();
    onChange(solicitudes);
    if (onCancel) onCancel();
  };

  return (
    <FormPanel
      isOpen={isOpen}
      onCancel={handlePanelClose}
      panelType={PanelType.smallFixedNear}
      headerContent={
        <div className={styles.header}>
          <span className={styles.title}>Filtros</span>
        </div>
      }
    >
      <div className={styles.panelContent}>
        <TextField
          label="ID"
          value={id}
          onChange={(_, newValue) => {
            const soloNumeros = (newValue || "").replace(/[^0-9]/g, "");
            setId(soloNumeros);
          }}
          placeholder="Ingresar ID"
          inputMode="numeric"
          pattern="[0-9]*"
        />
        <TextField
          label="Título"
          value={titulo}
          onChange={(_, newValue) => setTitulo(newValue || "")}
          placeholder="Ingresar título"
        />
        <Dropdown
          label="Bloque"
          options={[{ key: "", text: "Todos" }].concat(
            (zonaBloqueOptions || [])
              .sort((a, b) => a.Title.localeCompare(b.Title, 'es', { sensitivity: 'base' }))
              .map((item: any) => ({
                key: item.Title,
                text: item.Title,
              }))
          )}
          selectedKey={bloque}
          onChange={(_, option) => {
            setBloque(option?.text);
          }}
          placeholder="Seleccionar bloque"
        />
        <div>
          <label style={{ display: "block", fontWeight: 600, marginBottom: 4 }}>
            Fecha solicitud
          </label>
          <div style={{ display: "flex", gap: 8 }}>
            <DatePicker
              value={fechaSolicitudDesde}
              onSelectDate={(date) => {
                setFechaSolicitudDesde(date);
              }}
              formatDate={formateDate}
              strings={datePickerStrings}
              placeholder="Desde"
              style={{ flex: 1 }}
            />
            <DatePicker
              value={fechaSolicitudHasta}
              onSelectDate={(date) => {
                setFechaSolicitudHasta(date);
              }}
              formatDate={formateDate}
              strings={datePickerStrings}
              placeholder="Hasta"
              style={{ flex: 1 }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: "block", fontWeight: 600, marginBottom: 4 }}>
            Fecha necesidad
          </label>
          <div style={{ display: "flex", gap: 8 }}>
            <DatePicker
              value={fechaNecesidadDesde}
              onSelectDate={(date) => {
                setFechaNecesidadDesde(date);
              }}
              formatDate={formateDate}
              strings={datePickerStrings}
              placeholder="Desde"
              style={{ flex: 1 }}
            />
            <DatePicker
              value={fechaNecesidadHasta}
              onSelectDate={(date) => {
                setFechaNecesidadHasta(date);
              }}
              formatDate={formateDate}
              strings={datePickerStrings}
              placeholder="Hasta"
              style={{ flex: 1 }}
            />
          </div>
        </div>

        <Dropdown
          label="Sector"
          options={[{ key: "", text: "Todos" }].concat(
            (sectorOptions || [])
              .sort((a, b) => a.Title.localeCompare(b.Title, 'es', { sensitivity: 'base' }))
              .map((item: any) => ({
                key: item.Title,
                text: item.Title,
              }))
          )}
          selectedKey={sector}
          onChange={(_, option) => {
            setSector(option?.text);
          }}
          placeholder="Seleccionar sector"
        />
        <div>
          <label style={{ display: "block", fontWeight: 600, marginBottom: 4 }}>
            Solicitante
          </label>

          <PeoplePicker
            context={peoplePickerContext}
            titleText=""
            personSelectionLimit={1}
            showtooltip={true}
            required={false}
            onChange={(items) => {
              const seleccionado = items[0] as any;
              const email = seleccionado?.secondaryText ?? "";
              setSolicitanteEmail(email);
            }}
            placeholder="Ingresar solicitanteEmail"
            defaultSelectedUsers={solicitanteEmail ? [solicitanteEmail] : []}
            principalTypes={[1]}
            resolveDelay={300}
          />
        </div>

        <Dropdown
          label="Estado"
          options={[
            { key: "", text: "Todos" },
            ...getOptions("Estado")
              .filter((o) => o.text.toLowerCase() !== "todos")
              .sort((a, b) =>
                a.text.localeCompare(b.text, "es", { sensitivity: "base" })
              ),
          ]}
          selectedKey={estado}
          onChange={(_, option) => setEstado(option?.key as string)}
          placeholder="Seleccionar estado"
        />
      </div>
      <div className={styles.footerButtons}>
        <DefaultButton
          text="Limpiar Filtros"
          onClick={handleClearFilters}
          type="button"
          styles={{
            root: {
              borderColor: "#01225e",
              color: "#01225e",
              background: "#fff",
            },
            label: { color: "#01225e" },
          }}
        />
        <PrimaryButton
          text="Filtrar"
          onClick={handleFilter}
          styles={{
            root: { background: "#01225e", borderColor: "#01225e" },
            label: { color: "#fff" },
          }}
        />
      </div>
    </FormPanel>
  );
};

export default SolicitudFiltro;
