import React, { useState } from "react";
import adjuntarIcon from "../../../../core/ui/icons/AdjuntarIcon.svg";
import {
  MessageBar,
  MessageBarType,
  DetailsList,
  DetailsListLayoutMode,
  SelectionMode,
  IconButton,
  IColumn,
  Stack,
} from "@fluentui/react";
import styles from "./FilesComponent.module.scss";
import { useUserContext } from "../../../../core/context/UserContext";
import { CustomButton } from "../../../../core/ui/components/Buttons/CustomButton";
import { IUploadFileOptions, UploadFile } from "./UploadFile";
import SolicitudDataSource from "../../../../core/api/Solicitud/SolicitudDataSource";
import { Grupo } from "../../../../core/utils/Constants";
import { formateDate } from "../common/utils";

interface IFilesComponentsProps {
  files: IFileAdd[];
  setFiles: (files: IFileAdd[]) => void;
  disabled?: boolean;
  options?: IUploadFileOptions;
  className?: string;
  message?: string;
  siteUrl?: string;
  errorFiles?: string;
  showDelete?: boolean;
}

export interface IFileAdd {
  id: string;
  file?: File | null;
  name?: string;
  ServerRelativeUrl?: string;
  creadoPor?: string; // Nuevo campo
  creado?: string;
  added: boolean;
  deleted: boolean;
}

const generateUniqueId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const FilesComponent: React.FC<IFilesComponentsProps> = ({
  files,
  setFiles,
  disabled = false,
  options = {},
  className = "",
  message = "",
  errorFiles = "",
  siteUrl,
  showDelete = true, // default true
}) => {
  const getOrigin = () => {
    if (siteUrl) {
      try {
        const urlObj = new URL(siteUrl);
        return urlObj.origin;
      } catch {
        return window.location.origin;
      }
    }
    return window.location.origin;
  };
  const { userGroup, user } = useUserContext();

  const [fileSizes, setFileSizes] = React.useState<{
    [id: string]: number | null;
  }>({});

  const [isAddButtonDisabled, setIsAddButtonDisabled] = React.useState(false);

  React.useEffect(() => {
    const fetchSizes = async () => {
      const sizes: { [id: string]: number | null } = {};
      const origin = getOrigin();
      for (const item of files.filter((f) => !f.deleted)) {
        if (item.file && item.file.size > 0) {
          sizes[item.id] = item.file.size;
        } else if (item.ServerRelativeUrl) {
          try {
            const ds = new SolicitudDataSource("");
            const fullUrl = origin + item.ServerRelativeUrl;
            const realSize = await ds.getAttachmentSizeByUrl(fullUrl);
            sizes[item.id] = realSize > 0 ? realSize : null;
          } catch {
            sizes[item.id] = null;
          }
        } else {
          sizes[item.id] = null;
        }
      }
      setFileSizes(sizes);
    };
    fetchSizes();
  }, [files, siteUrl]);

  React.useEffect(() => {
    if (
      options.maxFiles &&
      files.filter((file) => !file.deleted).length >= options.maxFiles
    ) {
      setIsAddButtonDisabled(true);
    } else {
      setIsAddButtonDisabled(false);
    }
  }, [files, options.maxFiles]);

  const handleFileUpload = async () => {
    try {
      const selectedFiles = await UploadFile("Documentos", options);
      const now = new Date();
      const shortTimestamp = `${now.getFullYear()}${(now.getMonth() + 1)
        .toString()
        .padStart(2, "0")}${now.getDate().toString().padStart(2, "0")}${now
        .getHours()
        .toString()
        .padStart(2, "0")}${now.getMinutes().toString().padStart(2, "0")}${now
        .getSeconds()
        .toString()
        .padStart(2, "0")}`;
      const mappedFiles = selectedFiles.map((file: File) => {
        const ext = file.name.includes(".")
          ? file.name.substring(file.name.lastIndexOf("."))
          : "";
        const base = file.name.includes(".")
          ? file.name.substring(0, file.name.lastIndexOf("."))
          : file.name;
        const newName = `${base}_${shortTimestamp}${ext}`;
        const renamedFile = new File([file], newName, { type: file.type });
        return {
          id: generateUniqueId(),
          file: renamedFile,
          added: true,
          deleted: false,
        };
      });
      const updatedItems = [...files, ...mappedFiles];
      setFiles(updatedItems);
    } catch (error) {
      if (error === "User cancelled") {
        console.log("Selección de archivos cancelada por el usuario");
        return;
      }
      console.error("Error al seleccionar archivos:", error);
    }
  };

  const handleRemoveFile = (fileId: string) => {
    const updatedItems = files.map((fileItem) =>
      fileItem.id === fileId ? { ...fileItem, deleted: true } : fileItem,
    );
    setFiles(updatedItems);
  };

  const visibleFiles = files.filter((fileItem) => !fileItem.deleted);

  const columns: IColumn[] = [
    {
      key: "name",
      name: "Nombre del archivo",
      fieldName: "name",
      minWidth: 160,
      maxWidth: 200,
      isResizable: true,
      onRender: (item: IFileAdd) => item.file?.name || item.name || "Sin nombre",
    },
    {
      key: "creadoPor",
      name: "Creado por",
      fieldName: "creadoPor",
      minWidth: 60,
      maxWidth: 100,
      isResizable: true,
      onRender: (item: IFileAdd) => {
        if (item.creadoPor) return item.creadoPor;
        if (user?.Name) return user.Name;
        return "-";
      },
    },
    {
      key: "creado",
      name: "Creado",
      fieldName: "creado",
      minWidth: 40,
      maxWidth: 80,
      isResizable: true,
      onRender: (item: IFileAdd) => {
        if (item.creado) return formateDate(item.creado);
        return formateDate(new Date());
      },
    },
    {
      key: "acciones",
      name: "Acciones",
      fieldName: "acciones",
      minWidth: 120,
      maxWidth: 160,
      isResizable: false,
      onRender: (item: IFileAdd & { readOnly?: boolean }) => (
        <div style={{ display: "flex", gap: 8 }}>
          <IconButton
            iconProps={{ iconName: "RedEye" }}
            onClick={async () => {
              let url = "";
              if (item.file && item.file.size > 0) {
                url = URL.createObjectURL(item.file);
              } else if (item.ServerRelativeUrl) {
                url = getOrigin() + item.ServerRelativeUrl;
              }
              if (url) {
                window.open(url, "_blank");
              }
            }}
            styles={{
              root: { color: "#666" },
              rootHovered: { color: "#0078d4" },
            }}
            title="Ver"
            ariaLabel="Ver"
          />
          <IconButton
            iconProps={{ iconName: "Download" }}
            onClick={async () => {
              if (item.file && item.file.size > 0) {
                const url = URL.createObjectURL(item.file);
                const a = document.createElement("a");
                a.href = url;
                a.download = item.file.name;
                document.body.appendChild(a);
                a.click();
                requestAnimationFrame(() => {
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                });
                return;
              }
              if (item.ServerRelativeUrl) {
                const fullUrl = getOrigin() + item.ServerRelativeUrl;
                try {
                  const response = await fetch(fullUrl, {
                    credentials: "same-origin",
                  });
                  if (!response.ok) throw new Error("No se pudo descargar el archivo");
                  const blob = await response.blob();
                  const downloadUrl = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = downloadUrl;
                  a.download = item.file.name;
                  document.body.appendChild(a);
                  a.click();
                  requestAnimationFrame(() => {
                    document.body.removeChild(a);
                    URL.revokeObjectURL(downloadUrl);
                  });
                } catch (err) {
                  alert("Error al descargar el archivo");
                }
              }
            }}
            styles={{
              root: { color: "#666" },
              rootHovered: { color: "#0078d4" },
            }}
            title="Descargar"
            ariaLabel="Descargar"
          />
          {showDelete && !item.readOnly && (
            <IconButton
              iconProps={{ iconName: "Delete" }}
              onClick={() => handleRemoveFile(item.id)}
              styles={{
                root: { color: "#666" },
                rootHovered: { color: "#d00" },
              }}
              title="Eliminar"
              ariaLabel="Eliminar"
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <div className={className ? className : styles.fileComponentContainer}>
      <div style={{ display: "flex", width: "100%", gap: "6rem" }}>
        <div style={{ width: "60%" }}>
          {errorFiles && (
            <span style={{ color: "#af4045", fontSize: 12 }}>{errorFiles}</span>
          )}
          <div className={styles.filesList}>
            {visibleFiles.length > 0 && (
              <DetailsList
                items={visibleFiles}
                columns={columns}
                layoutMode={DetailsListLayoutMode.fixedColumns}
                selectionMode={SelectionMode.none}
                isHeaderVisible={true}
                compact={true}
              />
            )}
          </div>
        </div>
        <div style={{ width: "40%", display: "flex", alignItems: "flex-start" }}>
          {userGroup === Grupo.Solicitante && !disabled && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
              }}
            >
              <CustomButton
                text="Adjuntar archivos"
                variant="purple"
                iconSrc={adjuntarIcon}
                iconAlt="Adjuntar archivos"
                iconPosition="left"
                outline
                onClick={handleFileUpload}
                disabled={disabled || isAddButtonDisabled}
              />
              <MessageBar
                messageBarType={MessageBarType.info}
                styles={{ root: { fontSize: 13, background: "none" } }}
              >
                <span style={{ fontStyle: "italic" }}>
                  Podés adjuntar hasta 4 archivos(hasta 5mb cada uno) en formato JPG, PNG,
                  PDF, DOCX.
                </span>
              </MessageBar>
            </div>
          )}
          {message && (
            <MessageBar
              messageBarType={MessageBarType.info}
              styles={{
                root: {
                  background: "transparent",
                  selectors: {
                    ".ms-MessageBar-text": { fontStyle: "italic" },
                  },
                },
              }}
            >
              {message}
            </MessageBar>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilesComponent;
