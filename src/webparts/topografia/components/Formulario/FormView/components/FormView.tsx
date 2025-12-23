import * as React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Modal, Spinner, SpinnerSize, Stack } from "@fluentui/react";
import styles from "./FormView.module.scss";
import viewSectionStyles from "./ViewSection.module.scss";
import { Banner } from "../../../../../../core";
import { Layout, PageHeader } from "../../../../shared";
import { EstadoStepper } from "../../../common/EstadoStepper/EstadoStepper";
import HistorialIcon from "../../../../../../core/ui/icons/HistorialIcon.svg";

import {
  ArchivosViewSection,
  DatosCabeceraViewSection,
  DatosContratistaViewSection,
  DatosImputacionViewSection,
  DatosSolicitudViewSection,
  LocacionesViewSection,
} from "./sections";
import { useUserContext } from "../../../../../../core/context/UserContext";
import { CustomButton } from "../../../../../../core/ui/components/Buttons/CustomButton";
import {
  Accion,
  CodEmail,
  Estados,
  Grupo,
  Lista,
  Carpetas,
  GruposAAsignarEnListaSegunEstado,
  GruposAAsignarEnBibliotecaSegunEstado,
  HistorialTitulo,
} from "../../../../../../core/utils/Constants";
import useEmailManager from "../../../../../../core/api/Email/useEmailManager";
import { useFormValidation } from "../hooks";
import { IDatosContratista } from "../types/form.types";
import PopupDeAcciones from "../../../common/PopupDeAcciones";
import { HistorialPanel } from "../../../common/HistorialPanel/HistorialPanel";
import moment from "moment";
import SolicitudDataSource from "../../../../../../core/api/Solicitud/SolicitudDataSource";
import HistorialSolicitudDataSource from "../../../../../../core/api/HistorialSolicitud/HistorialSolicitudDataSource";
import ArchivosDataSource from "../../../../../../core/api/Archivos/ArchivosDataSource";
import PermisosDatasource from "../../../../../../core/api/Permisos/PermisosDatasource";
import {
  cortarHerenciaYAsignarPermisos,
  eliminarControlTotalUsuario,
  establecerPermisosSoloLectura,
  establecerPermisosSoloLecturaParaGrupos,
} from "../../../../../../core/utils/Utils";

interface IFormViewProps {
  solicitudData?: any;
}

export const FormView: React.FC<IFormViewProps> = ({ solicitudData }) => {
  const navigate = useNavigate();
  const [error, setError] = React.useState<string | null>(null);
  const [isPopupDeAccionesOpen, setIsPopupDeAccionesOpen] = React.useState(false);
  const [showValidationError, setShowValidationError] = React.useState(false);
  const [isCerrandoSolicitud, setIsCerrandoSolicitud] = React.useState(false);

  const { context, userGroup, user, sendEmailConfig } = useUserContext();
  const [, sendEmail] = useEmailManager();
  const [accionRealizada, setAccionRealizada] = React.useState<Accion>(null);
  const [isHistorialOpen, setIsHistorialOpen] = React.useState(false);
  const { errors, validateAll, clearFieldError } = useFormValidation();
  const [solicitudCerrada, setSolicitudCerrada] = React.useState<boolean>(false);
  const [puedeAnular, setPuedeAnular] = React.useState<boolean>(false);

  React.useEffect(() => {
    if (
      userGroup === Grupo.Administrador &&
      !puedeAnular &&
      solicitudData.Estado !== Estados.Anulado &&
      solicitudData.Estado === Estados.Solicitado
    ) {
      (async () => {
        const nombreBiblioteca = solicitudData?.Sector?.NombreBiblioteca;
        const idSolicitud = solicitudData?.Id;
        const siteRelative = context?.pageContext?.web?.serverRelativeUrl;

        const dsArchivos = new ArchivosDataSource(nombreBiblioteca);
        const path = `${siteRelative}/${nombreBiblioteca}/${idSolicitud}`;
        const folders = await dsArchivos.getFoldersWithAuthorFromFolder(path, [
          Carpetas.Solicitante,
          Carpetas.Gabinetes,
        ]);
        if (folders?.length > 0) {
          let existeArchivo = false;

          for (const folder of folders) {
            const files = await dsArchivos.getFilesFromFolder(folder.ServerRelativeUrl);

            if (files.length > 0) {
              existeArchivo = true;
              break;
            }
          }

          if (!existeArchivo) {
            setPuedeAnular(true);
          }
        }
      })();
    }
  }, []);

  React.useEffect(() => {
    if (solicitudCerrada) {
      (async () => {
        setIsCerrandoSolicitud(true);
        try {
          const ds = new SolicitudDataSource(Lista.Solicitudes);
          await ds.edit({ Id: solicitudData.Id, Estado: Estados.Cerrado });

          try {
            await sendEmail({
              codigo: CodEmail.SOLICITUD_CERRADA,
              solicitud: {
                Id: solicitudData?.Id,
                Solicitante: solicitudData?.Solicitante,
                Contratista: solicitudData?.Contratista,
                Distribuir: solicitudData?.Distribuir,
                Validadores: solicitudData?.Validadores,
              },
              linkSolicitud: `${window.location.origin}${context.pageContext.web.serverRelativeUrl}/SitePages/Home.aspx#/solicitudes/${solicitudData?.Id}`,
              sendEmailConfig,
            });
          } catch (emailError) {
            console.error("Error al enviar email CO007:", emailError);
          }

          try {
            const historialDS = new HistorialSolicitudDataSource(
              Lista.HistorialSolicitudes,
            );
            await historialDS.add({
              Title: HistorialTitulo.CierreSolicitud,
              IdSolicitudId: solicitudData.Id,
              Rol: userGroup || Grupo.Validador,
              Comentario: "",
            });
          } catch (historialError) {
            console.error("Error al registrar en historial:", historialError);
          }

          const gruposAExcluir = Array.from(
            new Set([
              Grupo.Administrador,
              ...(userGroup ? [userGroup as unknown as Grupo] : []),
            ]),
          );

          // Preparar operaciones de biblioteca en paralelo si existe
          let bibliotecaPromise: Promise<void> = Promise.resolve();
          if (solicitudData?.Sector?.NombreBiblioteca) {
            bibliotecaPromise = (async () => {
              const bibliotecaDS = new ArchivosDataSource(
                solicitudData.Sector.NombreBiblioteca,
              );
              const bibliotecaIdCerrado = await bibliotecaDS.getLibraryIdByNombre(
                String(solicitudData.Id),
              );

              const permisos = new PermisosDatasource(
                solicitudData.Sector.NombreBiblioteca,
              );
              await permisos.itemBreakRoleInheritance(bibliotecaIdCerrado, false, true);

              // Ejecutar permisos de biblioteca en paralelo
              await Promise.all([
                establecerPermisosSoloLectura(
                  bibliotecaIdCerrado,
                  solicitudData.Sector.NombreBiblioteca,
                  gruposAExcluir,
                ),
                eliminarControlTotalUsuario(
                  bibliotecaIdCerrado,
                  solicitudData.Sector.NombreBiblioteca,
                ),
                establecerPermisosSoloLecturaParaGrupos(
                  bibliotecaIdCerrado,
                  solicitudData.Sector.NombreBiblioteca,
                  gruposAExcluir,
                ),
              ]);
            })();
          }

          // Ejecutar permisos de lista y biblioteca en paralelo
          await Promise.all([
            // Permisos de la lista de solicitudes
            (async () => {
              await Promise.all([
                establecerPermisosSoloLectura(
                  solicitudData.Id,
                  Lista.Solicitudes,
                  gruposAExcluir,
                ),
                eliminarControlTotalUsuario(solicitudData.Id, Lista.Solicitudes),
                establecerPermisosSoloLecturaParaGrupos(
                  solicitudData.Id,
                  Lista.Solicitudes,
                  gruposAExcluir,
                ),
              ]);
            })(),
            // Permisos de la biblioteca
            bibliotecaPromise,
          ]);

          navigate("/solicitudes");
        } finally {
          setIsCerrandoSolicitud(false);
        }
      })();
    }
  }, [solicitudCerrada]);

  const hasGabinete = !!solicitudData?.IdGabinete;

  const formData = React.useMemo(
    () => ({
      cabecera: {
        Id: solicitudData.Id,
        Titulo: solicitudData.Title,
        Distribuir: Array.isArray(solicitudData.Distribuir)
          ? solicitudData.Distribuir
          : [],
        Bloque: solicitudData.Bloque?.Title,
        Sector: solicitudData.Sector?.Title,
        FechaCreacion: new Date(solicitudData.Created),
        FechaSolicitud: solicitudData.FechaSolicitud
          ? new Date(solicitudData.FechaSolicitud)
          : undefined,
        Estado: solicitudData.Estado,
      },
      solicitud: {
        DescripcionPedido: solicitudData.DescripcionPedido || "",
        FechaNecesidad: solicitudData.FechaNecesidad
          ? new Date(solicitudData.FechaNecesidad)
          : null,
        Validadores: Array.isArray(solicitudData.Validadores)
          ? solicitudData.Validadores
          : [],
        ServicioSolicitado: Array.isArray(solicitudData.ServicioSolicitado)
          ? solicitudData.ServicioSolicitado.map((s: any) => s.Title)
          : [],
        TipoServicio: solicitudData.TipoDeServicio?.Title || "",
        Solicitante: solicitudData.Solicitante || null,
        TelefonoDeContacto: solicitudData.TelefonoDeContacto || "",
        ComentariosInspector: solicitudData.ComentariosInspector || "",
      },
      imputacion: {
        PepOiCeco: solicitudData.PepOiCeco || "",
        Centro: solicitudData.Centro || "",
        Sociedad: solicitudData.Sociedad || "",
        DescripcionImputacion: solicitudData.DescripcionImputacion || "",
      },
      locaciones: [],
    }),
    [solicitudData],
  );

  // Estado centralizado de archivos adjuntos
  const [attachedFiles, setAttachedFiles] = React.useState<any[]>([]);
  const [remitoValues, setRemitoValues] = React.useState<Record<string, string>>({});

  const initialContratistaData = React.useMemo<IDatosContratista>(
    () => ({
      ComentariosContratista: solicitudData.ComentariosContratista || "",
      FechaDeCampoContratista: solicitudData.FechaDeCampoContratista
        ? new Date(solicitudData.FechaDeCampoContratista)
        : undefined,
      FechaDeEntregaContratista: solicitudData.FechaDeEntregaContratista
        ? new Date(solicitudData.FechaDeEntregaContratista)
        : undefined,
    }),
    [solicitudData],
  );

  const handleBack = () => {
    navigate("/solicitudes");
  };

  const [contratistaData, setContratistaData] =
    React.useState<IDatosContratista>(initialContratistaData);

  const handleContratistaChange = (field: keyof typeof contratistaData, value: any) => {
    setContratistaData((prev) => ({ ...prev, [field]: value }));
    clearFieldError(field as keyof IDatosContratista);
  };

  const handleCancel = () => {
    navigate(-1);
  };

  const popupCancelar = () => {
    setIsPopupDeAccionesOpen(true);
    setAccionRealizada(Accion.CANCELAR);
  };

  const popupEntregaParcial = () => {
    const isValid = validateAll(contratistaData);
    console.log("DATOS QUE TIENE CONTRATISTA-->", contratistaData);
    if (!isValid) {
      setShowValidationError(true);
      return;
    }
    const archivosPorLocacion = attachedFiles.filter((file) => file.isAttachment);
    if (archivosPorLocacion.length === 0) {
      setError("Debe cargar al menos un archivo adjunto.");
      setTimeout(() => setError(null), 5000);
      return;
    }
    const algunaLocacionConRemito = archivosPorLocacion.some((file) => {
      const remito = remitoValues[file.parentId];
      return remito && remito.trim() !== "";
    });
    if (!algunaLocacionConRemito) {
      setError(
        "Debe ingresar el N° de Remito en al menos una locación con archivo adjunto.",
      );
      setTimeout(() => setError(null), 5000);
      return;
    }
    setIsPopupDeAccionesOpen(true);
    setAccionRealizada(Accion.ENTREGA_PARCIAL);
  };

  const popupEntregaTotal = async () => {
    const isValid = validateAll(contratistaData);
    console.log("DATOS QUE TIENE CONTRATISTA-->", contratistaData);
    if (!isValid) {
      setShowValidationError(true);
      return;
    }
    setIsPopupDeAccionesOpen(true);
    setAccionRealizada(Accion.ENTREGA_COMPLETA);
  };

  const handleAccionAsync = async () => {
    if (
      accionRealizada === Accion.ENTREGA_PARCIAL ||
      accionRealizada === Accion.ENTREGA_COMPLETA
    ) {
      // Obtener folders y adjuntos
      const nombreBiblioteca = solicitudData?.Sector?.NombreBiblioteca;
      const idSolicitud = solicitudData?.Id;
      const siteRelative = context?.pageContext?.web?.serverRelativeUrl;
      let folders = [];
      if (nombreBiblioteca && idSolicitud && siteRelative && remitoValues) {
        const dsArchivos = new ArchivosDataSource(nombreBiblioteca);
        const path = `${siteRelative}/${nombreBiblioteca}/${idSolicitud}`;
        folders = await dsArchivos.getFoldersWithAuthorFromFolder(path, [
          Carpetas.Solicitante,
          Carpetas.Gabinetes,
        ]);
      }
      let remitoError = "";
      if (accionRealizada === Accion.ENTREGA_PARCIAL) {
        const tieneAlMenosUnaLocacionValida = folders.some(
          (folder) =>
            attachedFiles.some((f) => f.parentId === folder.UniqueId && f.isAttachment) &&
            remitoValues[folder.UniqueId] &&
            remitoValues[folder.UniqueId].trim() !== "",
        );
        if (!tieneAlMenosUnaLocacionValida) {
          remitoError =
            "Debe ingresar el N° de Remito en al menos una locación que tenga al menos un archivo adjunto.";
        }
      } else if (accionRealizada === Accion.ENTREGA_COMPLETA) {
        const faltanAdjuntosORemitos = folders.filter(
          (folder) =>
            !(
              attachedFiles.some(
                (f) => f.parentId === folder.UniqueId && f.isAttachment,
              ) &&
              remitoValues[folder.UniqueId] &&
              remitoValues[folder.UniqueId].trim() !== ""
            ),
        );
        if (faltanAdjuntosORemitos.length > 0) {
          remitoError =
            "Para la entrega completa, todas las locaciones deben tener al menos un archivo adjunto y un N° de Remito.";
        }
      }
      if (remitoError) {
        setError(remitoError);
        setTimeout(() => setError(null), 5000);
        return;
      }
    }
    switch (accionRealizada) {
      case Accion.ANULAR:
        try {
          const ds = new SolicitudDataSource(Lista.Solicitudes);
          const camposAGuardar: any = { Id: solicitudData.Id, Estado: Accion.ANULAR };
          await ds.edit(camposAGuardar);

          try {
            await sendEmail({
              codigo: CodEmail.SOLICITUD_ANULADA,
              solicitud: {
                Id: solicitudData?.Id,
                Solicitante: solicitudData?.Solicitante,
                Contratista: solicitudData?.Contratista,
                Distribuir: solicitudData?.Distribuir,
                Validadores: solicitudData?.Validadores,
              },
              linkSolicitud: `${window.location.origin}${context.pageContext.web.serverRelativeUrl}/SitePages/Home.aspx#/solicitudes/${solicitudData?.Id}`,
              sendEmailConfig,
            });
          } catch (emailError) {
            console.error("Error al enviar email CO008:", emailError);
          }

          try {
            const historialDS = new HistorialSolicitudDataSource(
              Lista.HistorialSolicitudes,
            );
            await historialDS.add({
              Title: HistorialTitulo.AnulacionSolicitud,
              IdSolicitudId: solicitudData.Id,
              Rol: Grupo.Administrador,
              Comentario: "",
            });
          } catch (historialError) {
            console.error("Error al registrar en historial:", historialError);
          }

          const gruposAdminOnly = [Grupo.Administrador];

          // Preparar operaciones de biblioteca en paralelo si existe
          let bibliotecaAnularPromise: Promise<void> = Promise.resolve();
          if (solicitudData?.Sector?.NombreBiblioteca) {
            bibliotecaAnularPromise = (async () => {
              const bibliotecaDS = new ArchivosDataSource(
                solicitudData.Sector.NombreBiblioteca,
              );
              const bibliotecaId = await bibliotecaDS.getLibraryIdByNombre(
                String(solicitudData.Id),
              );

              const permisos = new PermisosDatasource(
                solicitudData.Sector.NombreBiblioteca,
              );
              await permisos.itemBreakRoleInheritance(bibliotecaId, false, true);

              // Ejecutar permisos de biblioteca en paralelo
              await Promise.all([
                establecerPermisosSoloLectura(
                  bibliotecaId,
                  solicitudData.Sector.NombreBiblioteca,
                  gruposAdminOnly,
                ),
                eliminarControlTotalUsuario(
                  bibliotecaId,
                  solicitudData.Sector.NombreBiblioteca,
                ),
                establecerPermisosSoloLecturaParaGrupos(
                  bibliotecaId,
                  solicitudData.Sector.NombreBiblioteca,
                  gruposAdminOnly,
                ),
              ]);
            })();
          }

          // Ejecutar permisos de lista y biblioteca en paralelo
          await Promise.all([
            // Permisos de la lista de solicitudes
            (async () => {
              await Promise.all([
                establecerPermisosSoloLectura(
                  solicitudData.Id,
                  Lista.Solicitudes,
                  gruposAdminOnly,
                ),
                eliminarControlTotalUsuario(solicitudData.Id, Lista.Solicitudes),
                establecerPermisosSoloLecturaParaGrupos(
                  solicitudData.Id,
                  Lista.Solicitudes,
                  gruposAdminOnly,
                ),
              ]);
            })(),
            // Permisos de la biblioteca
            bibliotecaAnularPromise,
          ]);

          setIsPopupDeAccionesOpen(false);
          setPuedeAnular(false);
          navigate("/solicitudes");
        } catch (error: unknown) {
          console.warn("Error al actualizar el estado Anular.", error);
        }
        break;
      case Accion.GUARDARVIEW:
        try {
          const camposAEnviar = {
            ComentariosContratista: contratistaData.ComentariosContratista,
            FechaDeCampoContratista: contratistaData.FechaDeCampoContratista
              ? moment(contratistaData.FechaDeCampoContratista).toISOString()
              : undefined,
            FechaDeEntregaContratista: contratistaData.FechaDeEntregaContratista
              ? moment(contratistaData.FechaDeEntregaContratista).toISOString()
              : undefined,
          };
          const ds = new SolicitudDataSource(Lista.Solicitudes);
          await ds.edit({ Id: solicitudData.Id, ...camposAEnviar });

          const historialDS = new HistorialSolicitudDataSource(
            Lista.HistorialSolicitudes,
          );
          await historialDS.add({
            Title: HistorialTitulo.CargaContratista,
            IdSolicitudId: solicitudData.Id,
            Rol: Grupo.Contratista,
            Comentario: "",
          });

          navigate("/solicitudes", { state: { solicitudGuardada: true } });
        } catch (error) {
          console.error("Error al guardar los datos de contratista:", error);
        }
        break;

      case Accion.ENTREGA_PARCIAL:
      case Accion.ENTREGA_COMPLETA: {
        let estadoGuardar = "";
        if (accionRealizada === Accion.ENTREGA_PARCIAL) {
          estadoGuardar = Estados.Entrega_parcial;
        } else if (accionRealizada === Accion.ENTREGA_COMPLETA) {
          estadoGuardar = Estados.Entrega_completa;
        }

        try {
          const nombreBiblioteca = solicitudData?.Sector?.NombreBiblioteca;
          const idSolicitud = solicitudData?.Id;
          const siteRelative = context?.pageContext?.web?.serverRelativeUrl;

          if (nombreBiblioteca && idSolicitud && siteRelative && remitoValues) {
            const dsArchivos = new ArchivosDataSource(nombreBiblioteca);
            const path = `${siteRelative}/${nombreBiblioteca}/${idSolicitud}`;
            const folders = await dsArchivos.getFoldersWithAuthorFromFolder(path, [
              Carpetas.Solicitante,
              Carpetas.Gabinetes,
            ]);

            await Promise.all(
              folders.map(async (folder) => {
                const remito = remitoValues[folder.UniqueId];
                if (remito !== undefined) {
                  try {
                    await dsArchivos.actualizarMetadataCarpeta(folder.ServerRelativeUrl, {
                      Remito: remito,
                    });
                  } catch (e) {
                    console.error(
                      `Error actualizando Remito en carpeta ${folder.Name}:`,
                      e,
                    );
                  }
                }
              }),
            );
          }

          const ds = new SolicitudDataSource(Lista.Solicitudes);
          const camposAGuardar: any = { Id: solicitudData.Id, Estado: estadoGuardar };

          if (
            userGroup === Grupo.Contratista &&
            solicitudData.Estado === Estados.Solicitado
          ) {
            if (
              !solicitudData.FechaDeCampoContratista &&
              contratistaData.FechaDeCampoContratista
            ) {
              camposAGuardar.FechaDeCampoContratista = moment(
                contratistaData.FechaDeCampoContratista,
              ).toISOString();
            }
            if (
              !solicitudData.FechaDeEntregaContratista &&
              contratistaData.FechaDeEntregaContratista
            ) {
              camposAGuardar.FechaDeEntregaContratista = moment(
                contratistaData.FechaDeEntregaContratista,
              ).toISOString();
            }
            if (contratistaData.ComentariosContratista) {
              camposAGuardar.ComentariosContratista =
                contratistaData.ComentariosContratista;
            }
          }

          await ds.edit(camposAGuardar);

          try {
            await sendEmail({
              codigo:
                accionRealizada === Accion.ENTREGA_PARCIAL
                  ? CodEmail.ENTREGA_PARCIAL
                  : CodEmail.ENTREGA_COMPLETA,
              solicitud: {
                Id: solicitudData?.Id,
                Solicitante: solicitudData?.Solicitante,
                Contratista: solicitudData?.Contratista,
                Distribuir: solicitudData?.Distribuir,
                Validadores: solicitudData?.Validadores,
              },
              linkSolicitud: `${window.location.origin}${context.pageContext.web.serverRelativeUrl}/SitePages/Home.aspx#/solicitudes/${solicitudData?.Id}`,
              sendEmailConfig,
            });
          } catch (emailError) {
            console.error(
              `Error al enviar email ${accionRealizada === Accion.ENTREGA_PARCIAL ? "CO003" : "CO004"}:`,
              emailError,
            );
          }

          await cortarHerenciaYAsignarPermisos(
            solicitudData.Id,
            Lista.Solicitudes,
            GruposAAsignarEnListaSegunEstado[estadoGuardar],
          );

          await establecerPermisosSoloLecturaParaGrupos(
            solicitudData.Id,
            Lista.Solicitudes,
            [Grupo.Administrador],
          );

          if (solicitudData?.Sector?.NombreBiblioteca) {
            const bibliotecaDS = new ArchivosDataSource(
              solicitudData.Sector.NombreBiblioteca,
            );
            const bibliotecaId = await bibliotecaDS.getLibraryIdByNombre(
              String(solicitudData.Id),
            );

            await cortarHerenciaYAsignarPermisos(
              bibliotecaId,
              solicitudData.Sector.NombreBiblioteca,
              GruposAAsignarEnBibliotecaSegunEstado[estadoGuardar],
            );

            await eliminarControlTotalUsuario(solicitudData.Id, Lista.Solicitudes);
            await eliminarControlTotalUsuario(
              bibliotecaId,
              solicitudData.Sector.NombreBiblioteca,
            );

            await establecerPermisosSoloLecturaParaGrupos(
              bibliotecaId,
              solicitudData.Sector.NombreBiblioteca,
              [Grupo.Administrador],
            );
          } else {
            await eliminarControlTotalUsuario(solicitudData.Id, Lista.Solicitudes);
          }

          const historialDS = new HistorialSolicitudDataSource(
            Lista.HistorialSolicitudes,
          );
          await historialDS.add({
            Title:
              accionRealizada === Accion.ENTREGA_PARCIAL
                ? HistorialTitulo.EntregaParcial
                : HistorialTitulo.EntregaCompleta,
            IdSolicitudId: solicitudData.Id,
            Rol: Grupo.Contratista,
            Comentario: "",
          });

          navigate("/solicitudes", { state: { solicitudGuardada: true } });
        } catch (error) {
          console.error("Error al actualizar el estado de la solicitud o Remito:", error);
        }
        break;
      }

      default:
        break;
    }
  };

  const allLocacionesHaveAttachmentAndRemito = React.useMemo(() => {
    const locacionIds = Object.keys(remitoValues || {});
    if (locacionIds.length === 0) return false;
    return locacionIds.every(
      (locId) =>
        attachedFiles.some((f) => f.parentId === locId && f.isAttachment) &&
        remitoValues[locId] &&
        remitoValues[locId].trim() !== "",
    );
  }, [remitoValues, attachedFiles]);

  return (
    <Layout
      banner={<Banner />}
      secondaryBanner={
        <PageHeader
          title="Solicitud de Estudio Topográfico"
          userRole={userGroup}
          backUrl="/solicitudes"
        />
      }
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          justifyContent: "flex-end",
          padding: "0 1.5rem",
        }}
      >
        <EstadoStepper
          estadoActual={formData.cabecera.Estado}
          hasGabinete={hasGabinete}
        />
        <CustomButton
          text="Historial"
          variant="greenLight"
          outline
          iconSrc={HistorialIcon}
          iconAlt="Historial"
          iconPosition="left"
          fontWeight={500}
          onClick={() => setIsHistorialOpen(true)}
        />
      </div>
      <HistorialPanel
        isOpen={isHistorialOpen}
        onDismiss={() => setIsHistorialOpen(false)}
        idSolicitud={solicitudData?.Id || 0}
      />
      <Modal
        isOpen={isCerrandoSolicitud}
        isBlocking={true}
        containerClassName="modalContainer"
      >
        <div
          style={{
            background: "#fff",
            borderRadius: 8,
            maxWidth: 380,
            minWidth: 350,
            width: "100%",
            boxShadow: "0 4px 24px rgba(0,0,0,0.18)",
            display: "flex",
            flexDirection: "column",
            padding: "24px 20px",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <Spinner label="Cerrando solicitud..." size={SpinnerSize.large} />
          </div>
        </div>
      </Modal>
      {isPopupDeAccionesOpen && (
        <PopupDeAcciones
          accion={accionRealizada}
          isOpen={isPopupDeAccionesOpen}
          setIsOpen={setIsPopupDeAccionesOpen}
          onDismiss={() => setIsPopupDeAccionesOpen(false)}
          handleConfirmacion={
            accionRealizada === Accion.VOLVER
              ? handleBack
              : accionRealizada === Accion.CANCELAR
                ? handleCancel
                : null
          }
          handleConfirmacionAsync={handleAccionAsync}
        />
      )}
      {/* El mensaje de error se muestra debajo de los botones de envío */}

      <Stack className={styles.container}>
        <DatosCabeceraViewSection data={formData.cabecera} hasGabinete={hasGabinete} />

        <DatosSolicitudViewSection data={formData.solicitud} />

        <div className={viewSectionStyles.gridTwoColumns}>
          <div className={viewSectionStyles.column}>
            <DatosImputacionViewSection data={formData.imputacion} />
          </div>
          <div className={viewSectionStyles.column}>
            <ArchivosViewSection solicitudData={solicitudData} />
          </div>
        </div>

        <DatosContratistaViewSection
          data={contratistaData}
          errors={errors.contratista}
          onChange={handleContratistaChange}
          fechaDeCampoGuardada={!!solicitudData.FechaDeCampoContratista}
          fechaDeEntregaGuardada={!!solicitudData.FechaDeEntregaContratista}
          debeBloquearseComentarioContratista={
            solicitudData.Estado === Estados.Cerrado ||
            solicitudData.Estado === Estados.Anulado ||
            userGroup !== Grupo.Contratista
          }
        />

        <LocacionesViewSection
          solicitudData={solicitudData}
          attachedFiles={attachedFiles}
          setAttachedFiles={setAttachedFiles}
          remitoValues={remitoValues}
          setRemitoValues={setRemitoValues}
          setSolicitudCerrada={setSolicitudCerrada}
        />

        {/* Botones y error */}
        <div className={styles.buttonContainer} style={{ position: "relative" }}>
          {error && (
            <div
              style={{
                color: "#a4262c",
                fontWeight: 400,
                paddingLeft: 4,
                paddingTop: 4,
                position: "absolute",
                left: 0,
                top: 0,
                textAlign: "left",
                fontSize: "12px",
                width: "100%",
                background: "transparent",
                pointerEvents: "none",
                zIndex: 2,
              }}
            >
              {error}
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "flex-start", gap: 20 }}>
            <CustomButton
              text="Cerrar"
              variant="blueDark"
              outline
              type="button"
              fontWeight={500}
              onClick={() => {
                if (userGroup === Grupo.Contratista) {
                  popupCancelar();
                } else {
                  navigate("/solicitudes");
                }
              }}
            />
            {puedeAnular && (
              <CustomButton
                text="Anular"
                variant="redDark"
                type="button"
                fontWeight={500}
                onClick={() => {
                  setIsPopupDeAccionesOpen(true);
                  setAccionRealizada(Accion.ANULAR);
                }}
              />
            )}
            {userGroup === Grupo.Contratista &&
              formData.cabecera.Estado !== Estados.Cerrado &&
              formData.cabecera.Estado !== Estados.Anulado && (
                <CustomButton
                  text="Guardar"
                  variant="blueSecondary"
                  type="button"
                  fontWeight={500}
                  onClick={() => {
                    const isValid = validateAll(contratistaData);
                    if (!isValid) {
                      setShowValidationError(true);
                      return;
                    }
                    setIsPopupDeAccionesOpen(true);
                    setAccionRealizada(Accion.GUARDARVIEW);
                  }}
                />
              )}
            {userGroup === Grupo.Contratista && (
              <>
                {formData.cabecera.Estado !== Estados.Entrega_parcial &&
                  formData.cabecera.Estado !== Estados.Entrega_completa &&
                  formData.cabecera.Estado !== Estados.Cerrado &&
                  formData.cabecera.Estado !== Estados.Anulado &&
                  !(
                    formData.cabecera.Estado === Estados.Solicitado &&
                    allLocacionesHaveAttachmentAndRemito
                  ) && (
                    <CustomButton
                      text="Entrega parcial"
                      variant="blueDark"
                      type="button"
                      fontWeight={500}
                      onClick={popupEntregaParcial}
                    />
                  )}
                {allLocacionesHaveAttachmentAndRemito &&
                  formData.cabecera.Estado !== Estados.Entrega_completa &&
                  formData.cabecera.Estado !== Estados.Cerrado &&
                  formData.cabecera.Estado !== Estados.Anulado && (
                    <CustomButton
                      text="Entrega completa"
                      variant="greenLight"
                      type="button"
                      fontWeight={500}
                      onClick={popupEntregaTotal}
                    />
                  )}
              </>
            )}
          </div>
        </div>
      </Stack>
    </Layout>
  );
};

export default FormView;
