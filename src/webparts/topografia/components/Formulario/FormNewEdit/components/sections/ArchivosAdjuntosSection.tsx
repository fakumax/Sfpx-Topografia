import * as React from "react";
import { FormSection } from "../FormSection";
import FilesComponent, { IFileAdd } from "../../../../Files/FilesComponent";
import ArchivosDataSource from "../../../../../../../core/api/Archivos/ArchivosDataSource";
import styles from "../FormNewEdit.module.scss";

interface IFileAddWithReadOnly extends IFileAdd {
  readOnly?: boolean;
}

interface IArchivosAdjuntosSectionProps {
  id?: number;
  nombreBiblioteca: string;
  siteRelative: string;
  archivosSolicitante: IFileAdd[];
  onChange: (archivos: IFileAdd[]) => void;
  isEditMode?: boolean;
  setArchivosGabinetes?: (archivos: IFileAdd[]) => void;
}

export const ArchivosAdjuntosSection: React.FC<IArchivosAdjuntosSectionProps> = ({
  id,
  nombreBiblioteca,
  siteRelative,
  archivosSolicitante,
  onChange,
  isEditMode,
  setArchivosGabinetes,
}) => {
  const folderRelativePath = `${siteRelative}/${nombreBiblioteca}/${id}/Gabinetes`;
  const [archivosGabinetes, setArchivosGabinetesState] = React.useState<IFileAdd[]>([]);

  React.useEffect(() => {
    if (!id) return;
    const ds = new ArchivosDataSource(nombreBiblioteca);
    ds.getFilesFromFolder(folderRelativePath).then((files) => {
      const archivos = files.map((f) => ({
        id: f.Name,
        name: f.Name,
        ServerRelativeUrl: f.Url,
        creadoPor: "Sist de Gabinetes",
        added: false,
        deleted: false,
      }));
      setArchivosGabinetesState(archivos);
      setArchivosGabinetes(archivos);
    });
  }, [folderRelativePath]);

  // Marca los archivos de Gabinetes como solo lectura
  const archivosGabinetesReadOnly: IFileAddWithReadOnly[] = (archivosGabinetes || []).map(
    (f) => ({ ...f, readOnly: true })
  );
  const archivosSolicitanteWritable: IFileAddWithReadOnly[] = (
    archivosSolicitante || []
  ).map((f) => ({ ...f, readOnly: false }));

  // Array combinado para mostrar en un solo DetailsList
  const archivosCombinados = [
    ...archivosGabinetesReadOnly,
    ...archivosSolicitanteWritable,
  ];

  // Solo permite modificar los archivos nuevos
  const handleSetFiles = (newFiles: IFileAddWithReadOnly[]) => {
    const nuevos = newFiles.filter((f) => !f.readOnly);
    onChange(nuevos);
  };

  return (
    <FormSection title="Archivos adjuntos">
      <div className="fullWidth">
        {isEditMode && archivosGabinetes.length === 0 ? (
          <>
            <div className={styles.emptyState}>
              No se adjuntaron archivos desde Sistema Gabinetes.
            </div>
          </>
        ) : (
          <FilesComponent files={archivosCombinados} setFiles={handleSetFiles} />
        )}
      </div>
    </FormSection>
  );
};
