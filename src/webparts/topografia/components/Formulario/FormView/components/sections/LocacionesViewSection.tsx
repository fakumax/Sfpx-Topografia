import * as React from "react";
import { DetailsList, IColumn, TextField, IconButton, Image } from "@fluentui/react";
import RevisionIcon from "../../../../../../../core/ui/icons/RevisionIcon.svg";
import DevolverIcon from "../../../../../../../core/ui/icons/DevolverIcon.svg";
import ValidarIcon from "../../../../../../../core/ui/icons/ValidarIcon.svg";
import ArchivosDataSource from "../../../../../../../core/api/Archivos/ArchivosDataSource";
import { useUserContext } from "../../../../../../../core/context/UserContext";
import { downloadFile, openFileInNewTab } from "../../../../common/filesActions";
import {
  Accion,
  CodEmail,
  EstadoArchivo,
  Estados,
  Grupo,
  HistorialTitulo,
  Lista,
} from "../../../../../../../core/utils/Constants";
import useEmailManager from "../../../../../../../core/api/Email/useEmailManager";
import PopupDeAcciones from "../../../../common/PopupDeAcciones";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import styles from "../FormView.module.scss";
import { ViewSectionStatic } from "../ViewSectionStatic";
import ComentarioDevolucion from "../../../../../../../core/ui/icons/Comentar.svg";
import VerIcon from "../../../../../../../core/ui/icons/VerIcon.svg";
import HistorialSolicitudDataSource from "../../../../../../../core/api/HistorialSolicitud/HistorialSolicitudDataSource";
import { HistorialVersionesModal } from "../../../../common/HistorialVersionesModal/HistorialVersionesModal";

interface ILocacionesViewSectionProps {
  solicitudData: any;
  locaciones?: any[];
  errors?: Record<string, string>;
  onChange?: (field: string, value: any) => void;
  attachedFiles: any[];
  setAttachedFiles: React.Dispatch<React.SetStateAction<any[]>>;
  remitoValues?: Record<string, string>;
  setRemitoValues?: React.Dispatch<React.SetStateAction<Record<string, string>>>;

  setSolicitudCerrada: React.Dispatch<boolean>;
}

export const LocacionesViewSection: React.FC<ILocacionesViewSectionProps> = ({
  solicitudData,
  locaciones = [],
  errors = {},
  onChange,
  attachedFiles,
  setAttachedFiles,
  remitoValues,
  setRemitoValues,
  setSolicitudCerrada,
}) => {
  const getOrigin = () => new URL(context.pageContext.web.absoluteUrl).origin;

  const nombreBiblioteca = solicitudData?.Sector?.NombreBiblioteca;
  const idSolicitud = solicitudData?.Id;
  const [archivoSeleccionado, setArchivoSeleccionado] = React.useState<any>(null);
  const [isHistorialVersionesOpen, setIsHistorialVersionesOpen] = React.useState(false);
  const [archivoVersiones, setArchivoVersiones] = React.useState<any>(null);
  const [versiones, setVersiones] = React.useState<any[]>([]);
  const [isLoadingVersiones, setIsLoadingVersiones] = React.useState(false);
  const { context, user, userGroup, sendEmailConfig } = useUserContext();
  const [, sendEmail] = useEmailManager();
  const siteRelative = context?.pageContext?.web?.serverRelativeUrl;
  const [isPopupDeAccionesOpen, setIsPopupDeAccionesOpen] = React.useState(false);
  const [accionRealizada, setAccionRealizada] = React.useState<Accion>(null);
  const [modificacion, setModificacion] = React.useState<string>("");
  const [folders, setFolders] = React.useState<any[]>([]);

  // Efecto para traer los archivos de cada carpeta y ubicarlos en su padre
  React.useEffect(() => {
    if (folders.length > 0 && nombreBiblioteca && idSolicitud && siteRelative) {
      const ds = new ArchivosDataSource(nombreBiblioteca);
      const fetchAllFiles = async () => {
        let allFiles: any[] = [];
        for (const folder of folders) {
          const folderPath = `${siteRelative}/${nombreBiblioteca}/${idSolicitud}/${folder.Name}`;
          try {
            const files = await ds.getFilesWithAuthorFromFolder(folderPath);
            console.log("files", files);
            const filesWithParent = files.map((file: any) => ({
              ...file,
              name: file.Name || file.name || "",
              parentId: folder.UniqueId,
              locacion: folder.Name,
              isAttachment: true,
              version: file.MajorVersion,
              creador: file.Author?.Title || "",
              estado: file.Estado || "",
              remito: file.Remito || "",
              acciones: "",
              id: file.UniqueId || Math.random().toString(),
            }));
            allFiles = [...allFiles, ...filesWithParent];
          } catch (err) {
            console.error(`Error obteniendo archivos de carpeta ${folder.Name}:`, err);
          }
        }
        setAttachedFiles(allFiles);
      };
      fetchAllFiles();
    }
  }, [folders, nombreBiblioteca, idSolicitud, siteRelative, setAttachedFiles]);

  React.useEffect(() => {
    setAttachedFiles((prev) =>
      prev.map((file) =>
        file.isAttachment && remitoValues && remitoValues[file.parentId] !== undefined
          ? { ...file, remito: remitoValues[file.parentId] }
          : file,
      ),
    );
  }, [remitoValues]);

  React.useEffect(() => {
    // Cuando se actualizan las carpetas, inicializa remitoValues con el valor de Remito de cada carpeta
    if (folders.length > 0 && setRemitoValues) {
      const initialRemitos: Record<string, string> = {};
      folders.forEach((folder) => {
        initialRemitos[folder.UniqueId] = folder.Remito || "";
      });
      setRemitoValues(initialRemitos);
    }
  }, [folders, setRemitoValues]);

  React.useEffect(() => {
    const ds = new ArchivosDataSource(nombreBiblioteca);
    const path = `${siteRelative}/${nombreBiblioteca}/${idSolicitud}`;
    ds.getFoldersWithAuthorFromFolder(path, ["Solicitante", "Gabinetes"]).then(
      (result) => {
        console.log("Carpetas locaciones:", result);
        result.forEach((folder) => {
          console.log("Carpeta:", folder); // Imprime el objeto completo de cada carpeta
        });
        setFolders(result);
      },
    );
  }, [nombreBiblioteca, idSolicitud, siteRelative]);

  // Estado para locaciones expandidas
  const [expandedLocaciones, setExpandedLocaciones] = React.useState<string[]>([]);

  // Toggle expand/collapse
  const toggleExpandLocacion = (uniqueId: string) => {
    setExpandedLocaciones((prev) =>
      prev.includes(uniqueId)
        ? prev.filter((id) => id !== uniqueId)
        : [...prev, uniqueId],
    );
  };

  const handleDescargarTodos = async (uniqueId: string) => {
    const archivos = attachedFiles.filter(
      (f) => f.parentId === uniqueId && f.isAttachment,
    );

    if (archivos.length === 0) {
      alert("No hay archivos para descargar en esta locación");
      return;
    }

    try {
      const zip = new JSZip();
      const origin = getOrigin();

      // Obtener el nombre de la locación
      const locacion = folders.find((f) => f.UniqueId === uniqueId);
      const nombreLocacion = locacion?.Name || "archivos";

      console.log(`📦 Descargando ${archivos.length} archivos de ${nombreLocacion}...`);

      // Descargar cada archivo y agregarlo al ZIP
      for (const archivo of archivos) {
        try {
          const fileUrl = `${origin}${archivo.ServerRelativeUrl}`;
          const response = await fetch(fileUrl, {
            credentials: "include",
          });

          if (response.ok) {
            const blob = await response.blob();
            zip.file(archivo.name, blob);
            console.log(`✓ Agregado: ${archivo.name}`);
          } else {
            console.error(`❌ Error descargando ${archivo.name}:`, response.statusText);
          }
        } catch (error) {
          console.error(`❌ Error procesando archivo ${archivo.name}:`, error);
        }
      }

      // Generar el ZIP y descargarlo
      console.log("🔄 Generando archivo ZIP...");
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const nombreZip = `${nombreLocacion}_${new Date().toISOString().split("T")[0]}.zip`;
      saveAs(zipBlob, nombreZip);
      console.log(`✅ ZIP descargado: ${nombreZip}`);
    } catch (error) {
      console.error("❌ Error creando ZIP:", error);
      alert("Error al crear el archivo ZIP. Ver consola para detalles.");
    }
  };

  const handleRemitoChange = (uniqueId: string, value: string) => {
    setRemitoValues((prev) => ({ ...prev, [uniqueId]: value }));
  };

  const handleOpenHistorialVersiones = async (archivo: any) => {
    setArchivoVersiones(archivo);
    setVersiones([]);
    setIsHistorialVersionesOpen(true);
    setIsLoadingVersiones(true);
    try {
      const dsArchivos = new ArchivosDataSource(nombreBiblioteca);
      const fileVersions = await dsArchivos.getFileVersions(archivo.ServerRelativeUrl);
      setVersiones(fileVersions);
    } catch (error) {
      console.error("Error obteniendo versiones del archivo:", error);
    } finally {
      setIsLoadingVersiones(false);
    }
  };

  // Handler for Adjuntar button
  const handleAdjuntar = async (locacion: any) => {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.style.display = "none";
    document.body.appendChild(input);

    input.onchange = async (e: any) => {
      const fileList = e.target.files;
      if (fileList && fileList.length > 0) {
        const dsArchivos = new ArchivosDataSource(nombreBiblioteca);
        const files: File[] = Array.from(fileList).filter(
          (f): f is File => f instanceof File,
        );

        // Filtrar archivos que pueden ser reemplazados
        const archivosPermitidos = files.filter((file) => {
          const existente = attachedFiles.find(
            (f) => f.isAttachment && f.locacion === locacion.Name && f.name === file.name,
          );
          // Permitir si no existe, o si existe y su estado es 'Devuelto' o 'Cargado'
          return (
            !existente ||
            existente.estado === EstadoArchivo.Devuelto ||
            existente.estado === EstadoArchivo.Cargado
          );
        });

        if (archivosPermitidos.length === 0) {
          alert(
            "No puedes reemplazar archivos que no estén en estado DEVUELTO o CARGADO.",
          );
          document.body.removeChild(input);
          return;
        }

        // Mostrar los archivos seleccionados inmediatamente con estado 'Subiendo..'
        const tempIds: string[] = [];
        setAttachedFiles((prev) => [
          // Eliminar archivos locales con el mismo nombre y locación
          ...prev.filter(
            (f) =>
              !(
                f.isAttachment &&
                f.locacion === locacion.Name &&
                archivosPermitidos.some((nf) => nf.name === f.name)
              ),
          ),
          ...archivosPermitidos.map((file) => {
            const tempId = Math.random().toString();
            tempIds.push(tempId);
            return {
              parentId: locacion.UniqueId,
              locacion: locacion.Name,
              name: file.name,
              version: "1",
              creador: locacion.Author?.Title || user?.Name,
              estado: "Subiendo..",
              acciones: "",
              isAttachment: true,
              id: tempId,
              file,
            };
          }),
        ]);
        setExpandedLocaciones((prev) =>
          prev.includes(locacion.UniqueId) ? prev : [...prev, locacion.UniqueId],
        );
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const tempId = tempIds[i];
          try {
            const uploadResult = await dsArchivos.subirArchivo(
              file,
              nombreBiblioteca,
              `${idSolicitud}/${locacion.Name}`,
            );
            const fileUrl = uploadResult[0]?.ServerRelativeUrl;
            if (fileUrl) {
              const fileItem = await dsArchivos.getFileItemByUrl(fileUrl);
              const itemId = fileItem?.Id;
              if (itemId) {
                await dsArchivos.actualizarMetadataArchivo(itemId, {
                  Estado: EstadoArchivo.Cargado,
                });
                if (typeof dsArchivos.publicarVersionArchivo === "function") {
                  await dsArchivos.publicarVersionArchivo(fileUrl, "Archivo cargado");
                }
              }
            }
            // Actualizar el estado en la UI
            setAttachedFiles((prev) =>
              prev.map((f) =>
                f.id === tempId ? { ...f, estado: EstadoArchivo.Cargado } : f,
              ),
            );
          } catch (error) {
            console.error(
              `Error subiendo archivo ${file.name} a ${locacion.Name}:`,
              error,
            );
            setAttachedFiles((prev) =>
              prev.map((f) => (f.id === tempId ? { ...f, estado: "Error al subir" } : f)),
            );
          }
        }
        // Al terminar la subida, refrescar los archivos desde SharePoint para la locación
        const folderPath = `${siteRelative}/${nombreBiblioteca}/${idSolicitud}/${locacion.Name}`;
        try {
          const refreshedFiles =
            await dsArchivos.getFilesWithAuthorFromFolder(folderPath);
          const filesWithParent = refreshedFiles.map((file: any) => ({
            ...file,
            name: file.Name || file.name || "",
            parentId: locacion.UniqueId,
            locacion: locacion.Name,
            isAttachment: true,
            version: file.MajorVersion,
            creador: file.Author?.Title || "",
            estado: file.Estado || "",
            remito: file.Remito || "",
            acciones: "",
            id: file.UniqueId || Math.random().toString(),
          }));
          setAttachedFiles((prev) => [
            ...prev.filter((f) => f.parentId !== locacion.UniqueId || !f.isAttachment),
            ...filesWithParent,
          ]);

          const historialDS = new HistorialSolicitudDataSource(
            Lista.HistorialSolicitudes,
          );
          const uploadedFileNames = files.map((f) => f.name);
          const uploadedFilesInfo = filesWithParent.filter((f) =>
            uploadedFileNames.includes(f.name),
          );
          for (const fileInfo of uploadedFilesInfo) {
            await historialDS.add({
              Title: `${HistorialTitulo.CargaInforme} ${fileInfo.name} versión ${fileInfo.version}`,
              IdSolicitudId: idSolicitud,
              Rol: Grupo.Contratista,
              Comentario: "",
            });
          }

          const estadoActual = solicitudData?.Estado;
          if (
            estadoActual === Estados.Entrega_parcial ||
            estadoActual === Estados.Entrega_completa
          ) {
            try {
              await sendEmail({
                codigo: CodEmail.INFORME_CARGADO,
                solicitud: {
                  Id: idSolicitud,
                  Solicitante: solicitudData?.Solicitante,
                  Contratista: solicitudData?.Contratista,
                  Distribuir: solicitudData?.Distribuir,
                  Validadores: solicitudData?.Validadores,
                },
                linkSolicitud: `${window.location.origin}${context.pageContext.web.serverRelativeUrl}/SitePages/Home.aspx#/solicitudes/${idSolicitud}`,
                sendEmailConfig,
              });
            } catch (emailError) {
              console.error("Error al enviar email CO006:", emailError);
            }
          }
        } catch (err) {
          console.error("Error refrescando archivos de la locación:", err);
        }
      }
      document.body.removeChild(input);
    };
    input.click();
  };
  const mappedFolders = React.useMemo(() => {
    return folders
      .map((folder) => ({
        ...folder,
        locacion: folder.Name,
        nombre: "",
        version: "",
        creador: folder.Author?.Title || "",
        estado: "",
        remito: "",
        acciones: "",
        UniqueId: folder.UniqueId,
        isAttachment: false,
      }))
      .sort((a, b) =>
        a.locacion.localeCompare(b.locacion, "es", { sensitivity: "base" }),
      );
  }, [folders]);

  // Generar items para DetailsList: solo muestra attachments si la locación está expandida
  const mergedItems = [];
  for (const loc of mappedFolders) {
    mergedItems.push(loc);
    if (expandedLocaciones.includes(loc.UniqueId)) {
      attachedFiles
        .filter((f) => f.parentId === loc.UniqueId)
        .sort((a, b) =>
          (a.name || "").localeCompare(b.name || "", "es", { sensitivity: "base" }),
        )
        .forEach((f) => mergedItems.push(f));
    }
  }

  const isDataManagement = userGroup === Grupo.DataManagement;
  const isValidador = userGroup === Grupo.Validador;
  const isSolicitante = userGroup === Grupo.Solicitante;

  const baseColumns: IColumn[] = [
    {
      key: "colLocacion",
      name: "Locación",
      fieldName: "locacion",
      minWidth: 120,
      maxWidth: 170,
      isResizable: true,
      onRender: (item: any) => {
        if (item.isAttachment) return null;
        const hasAttachments = attachedFiles.some((f) => f.parentId === item.UniqueId);
        return (
          <div style={{ display: "flex", alignItems: "center" }}>
            {hasAttachments ? (
              <IconButton
                iconProps={{
                  iconName: expandedLocaciones.includes(item.UniqueId)
                    ? "CaretDownSolid8"
                    : "CaretRightSolid8",
                  styles: { root: { fontSize: 10 } },
                }}
                title={
                  expandedLocaciones.includes(item.UniqueId) ? "Colapsar" : "Expandir"
                }
                ariaLabel="Expandir/Colapsar"
                onClick={() => toggleExpandLocacion(item.UniqueId)}
                styles={{
                  root: {
                    marginRight: 4,
                    color: "#01225e",
                    fontSize: 14,
                    height: 24,
                    width: 24,
                    background: "transparent",
                  },
                  rootHovered: { background: "transparent", color: "#01225e" },
                }}
              />
            ) : (
              <div style={{ width: 24, height: 24, marginRight: 4 }} />
            )}
            <span>{item.locacion}</span>
          </div>
        );
      },
    },
    {
      key: "colNombre",
      name: "Nombre",
      fieldName: "name",
      minWidth: 120,
      maxWidth: 200,
      isResizable: true,
    },
    {
      key: "colVersion",
      name: "Versión",
      fieldName: "version",
      minWidth: 50,
      maxWidth: 100,
      isResizable: true,
    },
    {
      key: "colCreador",
      name: "Creador",
      fieldName: "creador",
      minWidth: 120,
      maxWidth: 180,
      isResizable: true,
    },
    {
      key: "colEstado",
      name: "Estado",
      fieldName: "estado",
      minWidth: 230,
      maxWidth: 250,
      isResizable: true,
      onRender: (item: any) => {
        if (
          isDataManagement &&
          item.isAttachment &&
          item.estado === EstadoArchivo.Cargado &&
          solicitudData?.Estado !== Estados.Solicitado
        ) {
          return (
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                textTransform: "uppercase",
              }}
            >
              {item.estado}
              {
                <IconButton
                  title="Cambiar"
                  ariaLabel="Cambiar"
                  onClick={() => {
                    setArchivoSeleccionado(item);
                    setAccionRealizada(Accion.REVISION_ARCHIVO);
                    setIsPopupDeAccionesOpen(true);
                  }}
                  styles={{
                    root: {
                      background: "transparent",
                      width: 24,
                      height: 24,
                      marginLeft: 4,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    },
                    rootHovered: {
                      background: "transparent",
                    },
                  }}
                >
                  <Image src={RevisionIcon} alt="Revisión" width={20} height={20} />
                </IconButton>
              }
            </span>
          );
        }

        return (
          <div
            style={{
              display: "flex",
              gap: 6,
            }}
          >
            <span style={{ textTransform: "uppercase" }}>{item.estado}</span>
            {item.estado === EstadoArchivo.Devuelto && (
              <IconButton
                onRenderIcon={() => (
                  <img src={ComentarioDevolucion} style={{ width: 18, height: 18 }} />
                )}
                onClick={async () => {
                  const historialSolicitudesDS = new HistorialSolicitudDataSource(
                    Lista.HistorialSolicitudes,
                  );
                  const nombreArchivo = item?.name ?? "";
                  const nombreLocacion = item?.locacion ?? "";
                  const version = item?.version ?? "";
                  const filtroItem = `Title eq 'Devolución de informe ${nombreArchivo} ${version} de la locación ${nombreLocacion}' and IdSolicitud/Id eq ${idSolicitud}`;
                  const registrosComentario =
                    await historialSolicitudesDS.getFilteredItems(filtroItem);
                  const ultimoComentarioSobreElArchivo =
                    registrosComentario[0]?.Comentario ?? "";
                  setModificacion(ultimoComentarioSobreElArchivo);
                  setAccionRealizada(Accion.INFORME_DEVUELTO);
                  setIsPopupDeAccionesOpen(true);
                }}
                title="Comentario de devolución"
                ariaLabel="Comentario de devolución"
                styles={{
                  root: {
                    padding: 0,
                    margin: 0,
                  },
                  flexContainer: {
                    alignItems: "flex-start",
                  },
                }}
              />
            )}
          </div>
        );
      },
    },
    {
      key: "colRemito",
      name: "N° Remito",
      fieldName: "remito",
      minWidth: 70,
      maxWidth: 150,
      isResizable: true,
      onRender: (item: any) => {
        if (item.isAttachment) return null;
        const tieneAttachment = attachedFiles.some((f) => f.parentId === item.UniqueId);
        if (!tieneAttachment) return null;
        const isRemitoDisabled =
          solicitudData.Estado === Estados.Cerrado || userGroup !== Grupo.Contratista;
        return (
          <div className={isRemitoDisabled ? styles.readOnlyField : ""}>
            <TextField
              value={remitoValues[item.UniqueId] || ""}
              onChange={(_, newValue) =>
                handleRemitoChange(item.UniqueId, newValue || "")
              }
              placeholder="Ingrese N° Remito"
              styles={{ fieldGroup: { minWidth: 80 } }}
              disabled={isRemitoDisabled}
            />
          </div>
        );
      },
    },
  ];

  const visualizacionColumn: IColumn = {
    key: "colVisualizacion",
    name: "Visualización",
    fieldName: "visualizacion",
    minWidth: 120,
    maxWidth: 180,
    isResizable: true,
    onRender: (item: any) =>
      item.isAttachment ? (
        <div style={{ display: "flex", gap: 8 }}>
          <IconButton
            title="Historial de versiones"
            ariaLabel="Historial de versiones"
            onClick={() => handleOpenHistorialVersiones(item)}
            styles={{
              root: { color: "#01225e" },
              rootHovered: { color: "#666" },
            }}
          >
            <Image src={VerIcon} alt="Ver" width={20} height={20} />
          </IconButton>
          <IconButton
            iconProps={{ iconName: "Download" }}
            title="Descargar"
            ariaLabel="Descargar"
            onClick={() => downloadFile(item, getOrigin())}
            styles={{
              root: { color: "#01225e" },
              rootHovered: { color: "#666" },
            }}
          />
        </div>
      ) : null,
  };

  // Columna Acciones para Data Management (placeholder, luego se ajusta)
  const accionesDataColExtra: IColumn = {
    key: "colAcciones",
    name: "Acciones",
    fieldName: "acciones",
    minWidth: 120,
    maxWidth: 180,
    isResizable: true,
    onRender: (item: any) => {
      if (!item.isAttachment) {
        if (
          userGroup === Grupo.Contratista &&
          solicitudData.Estado !== Estados.Cerrado &&
          solicitudData.Estado !== Estados.Anulado
        ) {
          return (
            <IconButton
              iconProps={{ iconName: "Upload" }}
              title="Adjuntar"
              ariaLabel="Adjuntar"
              onClick={() => handleAdjuntar(item)}
              styles={{
                root: { color: "#01225e" },
                rootHovered: { color: "#666" },
              }}
            />
          );
        } else if (attachedFiles.some((f) => f.parentId === item.UniqueId)) {
          return (
            <IconButton
              iconProps={{ iconName: "Download" }}
              title="Descargar todos"
              ariaLabel="Descargar todos"
              onClick={() => handleDescargarTodos(item.UniqueId)}
              styles={{
                root: { color: "#01225e" },
                rootHovered: { color: "#666" },
              }}
            />
          );
        }
      }
      if (
        (isDataManagement &&
          item.isAttachment &&
          isDataManagement &&
          item.estado === EstadoArchivo.EnRevision) ||
        ((isValidador || isSolicitante) && item.estado === EstadoArchivo.Entregado)
      ) {
        return (
          <div style={{ display: "flex", gap: 8 }}>
            <IconButton
              title="Devolver"
              ariaLabel="Devolver"
              onClick={() => {
                setArchivoSeleccionado(item);
                setAccionRealizada(Accion.DEVUELTO);
                setIsPopupDeAccionesOpen(true);
              }}
              styles={{
                root: {
                  background: "transparent",
                  width: 24,
                  height: 24,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                },
                rootHovered: {
                  background: "transparent",
                },
              }}
            >
              <Image src={DevolverIcon} alt="Devolver" width={20} height={20} />
            </IconButton>
            <IconButton
              title={item.estado === EstadoArchivo.EnRevision ? "Entregar" : "Validar"}
              ariaLabel={
                item.estado === EstadoArchivo.EnRevision ? "Entregar" : "Validar"
              }
              onClick={() => {
                setArchivoSeleccionado(item);
                setAccionRealizada(
                  item.estado === EstadoArchivo.EnRevision
                    ? Accion.ENTREGADO
                    : Accion.VALIDADO,
                );
                setIsPopupDeAccionesOpen(true);
              }}
              styles={{
                root: {
                  background: "transparent",
                  width: 24,
                  height: 24,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                },
                rootHovered: {
                  background: "transparent",
                },
              }}
            >
              <Image src={ValidarIcon} alt="Validar" width={20} height={20} />
            </IconButton>
          </div>
        );
      }
      return null;
    },
  };

  // Construir columnas finales
  const columns: IColumn[] = [...baseColumns, visualizacionColumn, accionesDataColExtra];

  const handleStatusFile = async (accion: Accion) => {
    if (!archivoSeleccionado) return;
    try {
      const dsArchivos = new ArchivosDataSource(nombreBiblioteca);
      const fileItem = await dsArchivos.getFileItemByUrl(
        archivoSeleccionado.ServerRelativeUrl,
      );
      if (fileItem?.Id) {
        let nuevoEstado = "";
        let comentario = "";
        switch (accion) {
          case Accion.REVISION_ARCHIVO:
            nuevoEstado = EstadoArchivo.EnRevision;
            comentario = "Archivo en revisión";
            const historialRevisionDS = new HistorialSolicitudDataSource(
              Lista.HistorialSolicitudes,
            );
            await historialRevisionDS.add({
              Title: `${HistorialTitulo.InformeEnRevision} ${archivoSeleccionado?.name} versión ${archivoSeleccionado?.version}`,
              IdSolicitudId: idSolicitud,
              Rol: Grupo.DataManagement,
              Comentario: "",
            });
            break;
          case Accion.DEVUELTO:
            nuevoEstado = EstadoArchivo.Devuelto;
            comentario = "Archivo devuelto para modificación";
            const historialSolicitudesDS = new HistorialSolicitudDataSource(
              Lista.HistorialSolicitudes,
            );
            const nombreArchivo = archivoSeleccionado?.name ?? "";
            const nombreLocacion = archivoSeleccionado?.locacion ?? "";
            const version = archivoSeleccionado?.version ?? "";
            const title = `Devolución de informe ${nombreArchivo} ${version} de la locación ${nombreLocacion}`;
            const author = archivoSeleccionado.Author;
            const rol = userGroup;

            if (modificacion?.trim() === "") {
              return;
            }

            const nuevoRegistroComentario = {
              Title: title,
              IdSolicitud: idSolicitud,
              Rol: rol,
              Comentario: modificacion,
              Author: author,
            };
            await historialSolicitudesDS.add(nuevoRegistroComentario);

            try {
              await sendEmail({
                codigo: CodEmail.INFORME_DEVUELTO,
                solicitud: {
                  Id: idSolicitud,
                  Solicitante: solicitudData?.Solicitante,
                  Contratista: solicitudData?.Contratista,
                  Distribuir: solicitudData?.Distribuir,
                  Validadores: solicitudData?.Validadores,
                },
                linkSolicitud: `${window.location.origin}${context.pageContext.web.serverRelativeUrl}/SitePages/Home.aspx#/solicitudes/${idSolicitud}`,
                sendEmailConfig,
                comentario: modificacion,
              });
            } catch (emailError) {
              console.error("Error al enviar email CO005:", emailError);
            }
            break;
          case Accion.ENTREGADO:
            nuevoEstado = EstadoArchivo.Entregado;
            comentario = "Archivo entregado";

            const historialEntregadoDS = new HistorialSolicitudDataSource(
              Lista.HistorialSolicitudes,
            );
            await historialEntregadoDS.add({
              Title: `${HistorialTitulo.InformeEntregado} ${archivoSeleccionado?.name} versión ${archivoSeleccionado?.version}`,
              IdSolicitudId: idSolicitud,
              Rol: Grupo.DataManagement,
              Comentario: "",
            });

            try {
              await sendEmail({
                codigo: CodEmail.INFORME_ENTREGADO_VALIDACION,
                solicitud: {
                  Id: idSolicitud,
                  Solicitante: solicitudData?.Solicitante,
                  Contratista: solicitudData?.Contratista,
                  Distribuir: solicitudData?.Distribuir,
                  Validadores: solicitudData?.Validadores,
                },
                linkSolicitud: `${window.location.origin}${context.pageContext.web.serverRelativeUrl}/SitePages/Home.aspx#/solicitudes/${idSolicitud}`,
                sendEmailConfig,
              });
            } catch (emailError) {
              console.error("Error al enviar email CO009:", emailError);
            }
            break;
          case Accion.VALIDADO:
            nuevoEstado = EstadoArchivo.Validado;
            comentario = "Archivo validado";

            const historialValidadoDS = new HistorialSolicitudDataSource(
              Lista.HistorialSolicitudes,
            );
            await historialValidadoDS.add({
              Title: `${HistorialTitulo.InformeValidado} ${archivoSeleccionado?.name} versión ${archivoSeleccionado?.version}`,
              IdSolicitudId: idSolicitud,
              Rol: userGroup,
              Comentario: "",
            });
            break;
          default:
            break;
        }

        const updatedAttachedFiles = attachedFiles.map((f) =>
          f.id === archivoSeleccionado.id
            ? {
                ...f,
                estado: nuevoEstado,
                Estado: nuevoEstado,
              }
            : f,
        );

        const todoArchivoFueValidado = updatedAttachedFiles.every(
          (a) => a.Estado === EstadoArchivo.Validado,
        );

        if (todoArchivoFueValidado) {
          setSolicitudCerrada(true);
        }

        await dsArchivos.actualizarMetadataArchivo(fileItem.Id, {
          Estado: nuevoEstado,
        });
        setAttachedFiles(updatedAttachedFiles);
      }
      setIsPopupDeAccionesOpen(false);
      setArchivoSeleccionado(null);
    } catch (error) {
      console.error("Error cambiando estado del archivo:", error);
    }
  };

  const handleCancel = () => {
    setIsPopupDeAccionesOpen(false);
  };
  return (
    <>
      {isPopupDeAccionesOpen && (
        <PopupDeAcciones
          accion={accionRealizada}
          isOpen={isPopupDeAccionesOpen}
          setIsOpen={setIsPopupDeAccionesOpen}
          onDismiss={() => {
            setIsPopupDeAccionesOpen(false);
            setModificacion("");
          }}
          handleConfirmacion={accionRealizada === Accion.CANCELAR ? handleCancel : null}
          handleConfirmacionAsync={() => handleStatusFile(accionRealizada)}
          bloqueoModificacion={accionRealizada === Accion.INFORME_DEVUELTO}
          modificacion={modificacion}
          setModificacion={setModificacion}
        />
      )}

      <ViewSectionStatic title="Locaciones / informes">
        <DetailsList
          items={mergedItems}
          columns={columns}
          selectionMode={0}
          styles={{ root: { background: "#fff" } }}
        />
      </ViewSectionStatic>

      <HistorialVersionesModal
        isOpen={isHistorialVersionesOpen}
        onDismiss={() => {
          setIsHistorialVersionesOpen(false);
          setArchivoVersiones(null);
          setVersiones([]);
        }}
        fileName={archivoVersiones?.name || ""}
        versions={versiones}
        getOrigin={getOrigin}
        siteAbsoluteUrl={context.pageContext.web.absoluteUrl}
        isLoading={isLoadingVersiones}
      />
    </>
  );
};

export default LocacionesViewSection;
