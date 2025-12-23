import * as React from "react";
import {
  Modal,
  IconButton,
  Text,
  DetailsList,
  IColumn,
  SelectionMode,
  Icon,
  Spinner,
  SpinnerSize,
} from "@fluentui/react";

interface IVersion {
  VersionId: number;
  VersionLabel: string;
  Created: string;
  CreatedBy: string;
  ServerRelativeUrl: string;
  IsCurrentVersion: boolean;
  IsOldVersion?: boolean;
}

interface IHistorialVersionesModalProps {
  isOpen: boolean;
  onDismiss: () => void;
  fileName: string;
  versions: IVersion[];
  getOrigin: () => string;
  siteAbsoluteUrl: string;
  isLoading: boolean;
}

export const HistorialVersionesModal: React.FC<IHistorialVersionesModalProps> = ({
  isOpen,
  onDismiss,
  fileName,
  versions,
  getOrigin,
  siteAbsoluteUrl,
  isLoading,
}) => {
  const columns: IColumn[] = [
    {
      key: "version",
      name: "Versión",
      fieldName: "VersionLabel",
      minWidth: 60,
      maxWidth: 80,
    },
    {
      key: "createdBy",
      name: "Creado por",
      fieldName: "CreatedBy",
      minWidth: 120,
      maxWidth: 180,
    },
    {
      key: "created",
      name: "Creado",
      fieldName: "Created",
      minWidth: 100,
      maxWidth: 120,
      onRender: (item: IVersion) => {
        const date = new Date(item.Created);
        return <span>{date.toLocaleDateString("es-AR")}</span>;
      },
    },
    {
      key: "download",
      name: "",
      minWidth: 80,
      maxWidth: 80,
      onRender: (item: IVersion) => (
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <IconButton
            iconProps={{ iconName: "Download" }}
            title="Descargar versión"
            ariaLabel="Descargar versión"
            onClick={async () => {
              const origin = getOrigin();
              if (item.IsOldVersion && item.VersionId > 0) {
                const apiUrl = `${siteAbsoluteUrl}/_api/web/getfilebyserverrelativeurl('${encodeURIComponent(item.ServerRelativeUrl)}')/versions(${item.VersionId})/$value`;
                try {
                  const response = await fetch(apiUrl, {
                    method: "GET",
                    headers: { Accept: "application/octet-stream" },
                    credentials: "include",
                  });
                  if (response.ok) {
                    const blob = await response.blob();
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = fileName;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    window.URL.revokeObjectURL(url);
                  } else {
                    console.error("Error descargando versión:", response.statusText);
                  }
                } catch (error) {
                  console.error("Error descargando versión:", error);
                }
              } else {
                const url = `${origin}${item.ServerRelativeUrl}`;
                const a = document.createElement("a");
                a.href = url;
                a.download = fileName;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
              }
            }}
            styles={{
              root: { color: "#01225e" },
              rootHovered: { color: "#666" },
            }}
          />
          {item.IsCurrentVersion && (
            <Icon
              iconName="CheckMark"
              title="Versión actual"
              styles={{ root: { color: "#107c10", fontSize: 16 } }}
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onDismiss={onDismiss}
      isBlocking={false}
      containerClassName="modalContainer"
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 8,
          minWidth: 500,
          maxWidth: 600,
          width: "100%",
          boxShadow: "0 4px 24px rgba(0,0,0,0.18)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 20px",
            borderBottom: "1px solid #eee",
          }}
        >
          <Text variant="large" styles={{ root: { fontWeight: 600, color: "#01225e" } }}>
            Historial de informe: {fileName}
          </Text>
          <IconButton
            iconProps={{ iconName: "Cancel" }}
            ariaLabel="Cerrar"
            onClick={onDismiss}
            styles={{
              root: { color: "#666" },
              rootHovered: { color: "#333" },
            }}
          />
        </div>

        <div style={{ padding: "16px 20px", minHeight: 100 }}>
          {isLoading ? (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: 100,
              }}
            >
              <Spinner
                size={SpinnerSize.medium}
                label="Cargando versiones..."
                labelPosition="right"
                styles={{ label: { color: "#01225e" } }}
              />
            </div>
          ) : (
            <DetailsList
              items={versions}
              columns={columns}
              selectionMode={SelectionMode.none}
              styles={{ root: { background: "#fff" } }}
            />
          )}
        </div>

        <div
          style={{
            padding: "16px 20px",
            borderTop: "1px solid #eee",
            display: "flex",
            justifyContent: "flex-start",
          }}
        >
          <button
            onClick={onDismiss}
            style={{
              padding: "8px 24px",
              background: "#01225e",
              color: "#fff",
              border: "none",
              borderRadius: 4,
              cursor: "pointer",
              fontWeight: 500,
            }}
          >
            Cerrar
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default HistorialVersionesModal;
