import * as React from "react";
import {
  DetailsList,
  IColumn,
  SelectionMode,
  TextField,
  DefaultButton,
  IconButton,
  Stack,
} from "@fluentui/react";
import { FormSection } from "../FormSection";
import { ILocacion } from "../../types/form.types";
import { useEffect, useState } from "react";
import styles from "../FormNewEdit.module.scss";
import { getSP } from "../../../../../../../core/pnp/sp/pnpjs-presets";
import ArchivosDataSource from "../../../../../../../core/api/Archivos/ArchivosDataSource";
import { Carpetas, FormNewEditSection } from "../../../../../../../core/utils/Constants";
import {
  UserProvider,
  useUserContext,
} from "../../../../../../../core/context/UserContext";
import { formateDate } from "../../../../common/utils";

interface ILocacionFolder {
  Locacion: string;
  CreadoPor?: string;
  Creado?: string;
}

interface ILocacionesSectionProps {
  folderRelativePath: string;
  nombreBiblioteca: string;
  siteRelative: string;
  id: number;
  isNewForm?: boolean;
  errors?: Partial<Record<keyof ILocacion, string>>;
  clearFieldError?: (section: FormNewEditSection, field: string) => void;
  locaciones: ILocacion[];
  onChange: (locs: ILocacion[]) => void;
}

export const LocacionesSection: React.FC<ILocacionesSectionProps> = ({
  folderRelativePath,
  nombreBiblioteca,
  siteRelative,
  id,
  isNewForm,
  errors,
  clearFieldError,
  locaciones,
  onChange,
}) => {
  const { context, userGroup, user } = useUserContext();
  const [folders, setFolders] = useState<ILocacionFolder[]>([]);
  const [loading, setLoading] = useState(true);
  // El estado de locaciones ahora es controlado por el padre
  const [inputValue, setInputValue] = useState("");
  const [inputError, setInputError] = useState("");
  const [editIndex, setEditIndex] = useState<number | null>(null);

  React.useEffect(() => {
    if (!isNewForm && !loading) {
      const locacionesMapped = folders.map((f) => ({
        Locacion: f.Locacion,
        CreadoPor: f.CreadoPor || "-",
        Creado: f.Creado ? new Date(f.Creado) : undefined,
      }));
      onChange(locacionesMapped);
    }
  }, [folders, isNewForm, loading]);

  // Limpiar error global si hay al menos una locación
  React.useEffect(() => {
    if (locaciones.length > 0 && errors?.Locacion && clearFieldError) {
      clearFieldError(
        // @ts-ignore
        (window as any).FormNewEditSection?.Locaciones || "locaciones",
        "Locacion"
      );
    }
  }, [locaciones.length]);

  useEffect(() => {
    if (isNewForm) return;
    const fetchFolders = async () => {
      setLoading(true);
      try {
        const ds = new ArchivosDataSource(nombreBiblioteca);
        const foldersWithAuthor = await ds.getFoldersWithAuthorFromFolder(
          folderRelativePath,
          [Carpetas.Gabinetes, Carpetas.Solicitante]
        );
        const mapped = foldersWithAuthor.map((f) => ({
          Locacion: f.Name,
          CreadoPor: f.Author?.Title ?? f.Author?.Name ?? "-",
          Creado: formateDate(f.TimeCreated),
        }));
        setFolders(mapped);
      } catch (err) {
        setFolders([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFolders();
  }, [folderRelativePath, isNewForm]);

  // Columns for read-only DetailsList
  const columns: IColumn[] = [
    {
      key: "locacion",
      name: "Locación",
      fieldName: "Locacion",
      minWidth: 200,
      maxWidth: 300,
      isResizable: true,
    },
    {
      key: "creadoPor",
      name: "Creado por",
      fieldName: "CreadoPor",
      minWidth: 120,
      maxWidth: 180,
      isResizable: true,
    },
    {
      key: "creado",
      name: "Creado",
      fieldName: "Creado",
      minWidth: 100,
      maxWidth: 150,
      isResizable: true,
    },
  ];

  const columnsNews: IColumn[] = [
    {
      key: "locacion",
      name: "Locación",
      fieldName: "Locacion",
      minWidth: 200,
      maxWidth: 300,
      isResizable: true,
    },
    {
      key: "creadoPor",
      name: "Creado por",
      fieldName: "CreadoPor",
      minWidth: 120,
      maxWidth: 180,
      isResizable: true,
    },
    {
      key: "creado",
      name: "Creado",
      fieldName: "Creado",
      minWidth: 100,
      maxWidth: 150,
      isResizable: true,
    },
    {
      key: "acciones",
      name: "Acciones",
      fieldName: "acciones",
      minWidth: 120,
      maxWidth: 160,
      isResizable: false,
      onRender: (item) => {
        const idx = locaciones.findIndex((l) => l.Locacion === item.Locacion);
        return (
          <Stack horizontal tokens={{ childrenGap: 8 }}>
            <IconButton
              iconProps={{ iconName: "Edit" }}
              title="Editar"
              ariaLabel="Editar"
              disabled={editIndex === idx}
              onClick={() => {
                setEditIndex(idx);
                setInputValue(item.Locacion);
              }}
              className={styles.iconButton}
            />
            <IconButton
              iconProps={{ iconName: "Delete" }}
              title="Eliminar"
              ariaLabel="Eliminar"
              onClick={() => {
                const nuevaLista = locaciones.filter((_, i) => i !== idx);
                onChange(nuevaLista);
                if (editIndex === idx) {
                  setEditIndex(null);
                  setInputValue("");
                }
              }}
              className={styles.iconButtonDelete}
            />
          </Stack>
        );
      },
    },
  ];

  return (
    <FormSection title="Locaciones / informes">
      <div className="fullWidth">
        {isNewForm && (
          <div style={{ marginBottom: 24 }}>
            <Stack horizontal tokens={{ childrenGap: 12 }} verticalAlign="center">
              <div style={{ minHeight: 88 }}>
                <TextField
                  label="Nombre de la locación / instalación"
                  value={inputValue}
                  onChange={(_, v) => {
                    setInputValue(v || "");
                    setInputError("");
                  }}
                  errorMessage={errors?.Locacion || inputError}
                  required
                  styles={{ root: { minWidth: 220 } }}
                />
              </div>
              <DefaultButton
                text={editIndex !== null ? "Guardar" : "Agregar"}
                onClick={() => {
                  if (!inputValue.trim()) {
                    setInputError("Este es un campo obligatorio.");
                    return;
                  }
                  const nombreUsuario = user?.Name || (user ? user.toString() : "-");
                  const fechaHoy = formateDate(new Date());
                  let nuevaLista;
                  if (editIndex !== null) {
                    nuevaLista = locaciones.map((l, i) =>
                      i === editIndex
                        ? {
                            ...l,
                            Locacion: inputValue.trim(),
                            CreadoPor: nombreUsuario,
                            Creado: fechaHoy,
                          }
                        : l
                    );
                    onChange(nuevaLista);
                    setEditIndex(null);
                  } else {
                    nuevaLista = [
                      ...locaciones,
                      {
                        Locacion: inputValue.trim(),
                        CreadoPor: nombreUsuario,
                        Creado: fechaHoy,
                      },
                    ];
                    onChange(nuevaLista);
                  }
                  setInputValue("");
                  setInputError("");
                  // Si hay al menos una locación, limpiar error externo
                  if (nuevaLista.length > 0 && errors?.Locacion && clearFieldError) {
                    clearFieldError(FormNewEditSection.Locaciones, "Locacion");
                  }
                }}
                styles={{ root: { fontWeight: 600 } }}
              />
            </Stack>
            {locaciones.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <DetailsList
                  items={locaciones.map((loc, idx) => ({ key: idx, ...loc }))}
                  columns={columnsNews}
                  selectionMode={SelectionMode.none}
                  className={styles.locacionesList}
                  styles={{ root: { marginTop: 8 } }}
                />
              </div>
            )}
          </div>
        )}
        {!isNewForm &&
          (loading ? (
            <div>Cargando...</div>
          ) : folders.length > 0 ? (
            <DetailsList
              items={folders}
              columns={columns}
              selectionMode={SelectionMode.none}
              className={styles.locacionesList}
            />
          ) : (
            <>
              <div className={styles.emptyState}>
                No hay locaciones registradas. No se puede continuar con el envío de la
                solicitud.
              </div>
            </>
          ))}
      </div>
    </FormSection>
  );
};
