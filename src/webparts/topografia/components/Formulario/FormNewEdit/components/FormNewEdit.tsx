import * as React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Stack } from "@fluentui/react";
import { useFormMode, useFormValidation } from "../hooks";
import { IFormularioCompleto } from "../types/form.types";
import {
  DatosCabeceraSection,
  DatosSolicitudSection,
  DatosImputacionSection,
  ArchivosAdjuntosSection,
  LocacionesSection,
} from "./sections";
import styles from "./FormNewEdit.module.scss";
import {
  Accion,
  CodEmail,
  Estados,
  FormNewEditSection,
  Grupo,
  GruposAAsignarEnBibliotecaSegunEstado,
  GruposAAsignarEnListaSegunEstado,
  HistorialTitulo,
  Lista,
  Mode,
} from "../../../../../../core/utils/Constants";
import { useUserContext } from "../../../../../../core/context/UserContext";
import { CustomButton } from "../../../../../../core/ui/components/Buttons/CustomButton";
import SolicitudDataSource from "../../../../../../core/api/Solicitud/SolicitudDataSource";
import ArchivosDataSource from "../../../../../../core/api/Archivos/ArchivosDataSource";
import HistorialSolicitudDataSource from "../../../../../../core/api/HistorialSolicitud/HistorialSolicitudDataSource";
import { IFileAdd } from "../../../Files/FilesComponent";
import { EstadoStepper } from "../../../common/EstadoStepper/EstadoStepper";
import { Layout, PageHeader } from "../../../../shared";
import { Banner } from "../../../../../../core";
import PopupDeAcciones from "../../../common/PopupDeAcciones";
import moment from "moment";
import {
  cortarHerenciaYAsignarPermisos,
  eliminarControlTotalUsuario,
} from "../../../../../../core/utils/Utils";
import useEmailManager from "../../../../../../core/api/Email/useEmailManager";

interface IFormNewEditProps {
  solicitudData?: any;
}

export const FormNewEdit: React.FC<IFormNewEditProps> = ({ solicitudData }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const parsedId = id ? parseInt(id) : undefined;
  const { context, userGroup, user, sendEmailConfig } = useUserContext();
  const [, sendEmail] = useEmailManager();
  const [archivosSolicitante, setArchivosSolicitante] = React.useState<IFileAdd[]>([]);
  const [archivosGabinetes, setArchivosGabinetes] = React.useState<any[]>([]);
  const [isPopupDeAccionesOpen, setIsPopupDeAccionesOpen] = React.useState(false);
  const [accionRealizada, setAccionRealizada] = React.useState<Accion>(null);
  const [nombreBiblioteca, setNombreBiblioteca] = React.useState("");
  const [nombreBloque, setNombreBloque] = React.useState("");
  const { mode } = useFormMode(id ? Mode.Edit : Mode.Create);
  const { errors, validateAll, clearFieldError } = useFormValidation();

  const INITIAL_FORM_STATE: IFormularioCompleto = {
    cabecera: {
      Titulo: "",
      Distribuir: [],
      Bloque: "",
      Sector: "",
      FechaCreacion: undefined,
      Estado: "",
    },
    solicitud: {
      DescripcionPedido: "",
      FechaNecesidad: null,
      Validadores: [],
      ServicioSolicitado: [],
      TipoServicio: [],
      Solicitante: { EMail: user.EMail, Name: user.Name, Id: user.Id },
      TelefonoDeContacto: "",
      ComentariosInspector: "",
    },
    imputacion: {
      PepOiCeco: "",
      Centro: "",
      Sociedad: "",
      DescripcionImputacion: "",
    },
    archivos: [],
    locaciones: [],
  };

  const hasGabinete = !!solicitudData?.IdGabinete;
  const isReadOnly = userGroup !== Grupo.Solicitante;

  const initialFormData: IFormularioCompleto = React.useMemo(() => {
    if (!solicitudData) return INITIAL_FORM_STATE;

    return {
      cabecera: {
        Titulo: solicitudData.Title || "",
        Distribuir: Array.isArray(solicitudData.Distribuir)
          ? solicitudData.Distribuir
          : [],
        Bloque: solicitudData.Bloque?.Id?.toString() || "",
        Sector: solicitudData.Sector?.Id?.toString() || "",
        FechaCreacion: new Date(solicitudData.Created) || new Date(),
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
          ? solicitudData.ServicioSolicitado.map((s: any) => s.Id?.toString())
          : [],
        TipoServicio: Array.isArray(solicitudData.TipoDeServicio)
          ? solicitudData.TipoDeServicio.map((t: any) => t.Id?.toString())
          : solicitudData.TipoDeServicio?.Id
            ? [solicitudData.TipoDeServicio.Id.toString()]
            : [],
        Solicitante: solicitudData?.Solicitante
          ? {
              EMail: solicitudData.Solicitante.EMail,
              Name: solicitudData.Solicitante.Name,
              Id: solicitudData.Solicitante.Id,
            }
          : { EMail: user.EMail, Name: user.Name, Id: user.Id },
        TelefonoDeContacto: solicitudData.TelefonoDeContacto || "",
        ComentariosInspector: solicitudData.ComentariosInspector || "",
      },
      imputacion: {
        PepOiCeco: solicitudData.PepOiCeco || "",
        Centro: solicitudData.Centro || "",
        Sociedad: solicitudData.Sociedad || "",
        DescripcionImputacion: solicitudData.DescripcionImputacion || "",
      },
      archivos: [],
      locaciones: [],
    };
  }, [solicitudData, user]);

  const [formData, setFormData] = React.useState<IFormularioCompleto>(initialFormData);

  const [showValidationError, setShowValidationError] = React.useState(false);

  const siteRelative = context?.pageContext?.web?.serverRelativeUrl ?? "";

  const popupCancelar = () => {
    setIsPopupDeAccionesOpen(true);
    setAccionRealizada(Accion.CANCELAR);
  };

  const handleCerrar = () => {
    if (userGroup !== Grupo.Solicitante) {
      navigate("/solicitudes");
      return;
    }
    if (
      mode === Mode.Edit &&
      formData.locaciones.length > 0 &&
      archivosGabinetes.length > 0
    ) {
      popupCancelar();
    } else {
      navigate("/solicitudes");
    }
  };

  React.useEffect(() => {
    setFormData(initialFormData);
  }, [initialFormData]);

  const peoplePickerContext = React.useMemo(
    () => ({
      absoluteUrl: context.pageContext.web.absoluteUrl,
      msGraphClientFactory: context.msGraphClientFactory,
      spHttpClient: context.spHttpClient,
    }),
    [context],
  );

  const handleCabeceraChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      cabecera: { ...prev.cabecera, [field]: value },
    }));
    clearFieldError(FormNewEditSection.Cabecera, field);
  };

  const handleSolicitudChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      solicitud: { ...prev.solicitud, [field]: value },
    }));
    clearFieldError(FormNewEditSection.Solicitud, field);
  };

  const handleImputacionChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      imputacion: { ...prev.imputacion, [field]: value },
    }));
    clearFieldError(FormNewEditSection.Imputacion, field);
  };

  const handleLocacionesChange = (locs) => {
    setFormData((prev) => ({ ...prev, locaciones: locs }));
    clearFieldError(FormNewEditSection.Locaciones, "Locacion");
  };

  const handleSubmit = async () => {
    let camposAEnviar;
    const fechaSolicitudHoy = moment().toISOString();
    if (mode === Mode.Edit) {
      camposAEnviar = {
        DistribuirId: formData.cabecera.Distribuir?.map((u: any) => u.id || u.Id) || [],
        DescripcionPedido: formData.solicitud.DescripcionPedido,
        FechaNecesidad: formData.solicitud.FechaNecesidad
          ? moment(formData.solicitud.FechaNecesidad).toISOString()
          : undefined,
        FechaSolicitud: fechaSolicitudHoy,
        ValidadoresId:
          formData.solicitud.Validadores?.map((u: any) => u.id || u.Id) || [],
        ServicioSolicitadoId: formData.solicitud.ServicioSolicitado.map((id) =>
          Number(id),
        ),
        TipoDeServicioId: formData.solicitud.TipoServicio[0]
          ? Number(formData.solicitud.TipoServicio[0])
          : null,

        SolicitanteId: formData.solicitud.Solicitante?.Id,
        TelefonoDeContacto: formData.solicitud.TelefonoDeContacto,
        ComentariosInspector: formData.solicitud.ComentariosInspector,
        PepOiCeco: formData.imputacion.PepOiCeco,
        Centro: formData.imputacion.Centro,
        Sociedad: formData.imputacion.Sociedad,
        DescripcionImputacion: formData.imputacion.DescripcionImputacion,
        Estado: Estados.Solicitado,
      };
      if (archivosSolicitante && archivosSolicitante.length > 0) {
        const archivosDS = new ArchivosDataSource(nombreBiblioteca);
        const filesToUpload = archivosSolicitante
          .map((a) => (a instanceof File ? a : a.file))
          .filter(Boolean);
        if (filesToUpload.length > 0) {
          await archivosDS.subirArchivo(
            filesToUpload,
            nombreBiblioteca,
            `${parsedId}/Solicitante`,
          );
        }
      }
      const ds = new SolicitudDataSource(Lista.Solicitudes);
      try {
        const result = await ds.edit({ Id: parsedId, ...camposAEnviar });
        await cortarHerenciaYAsignarPermisos(
          parsedId,
          Lista.Solicitudes,
          GruposAAsignarEnListaSegunEstado[Estados.Solicitado],
        );

        if (nombreBiblioteca) {
          const bibliotecaDS = new ArchivosDataSource(nombreBiblioteca);
          const bibliotecaId = await bibliotecaDS.getLibraryIdByNombre(String(parsedId));

          await cortarHerenciaYAsignarPermisos(
            bibliotecaId,
            nombreBiblioteca,
            GruposAAsignarEnBibliotecaSegunEstado[Estados.Solicitado],
          );

          // Eliminar Control total del usuario en Lista y Biblioteca al final
          await eliminarControlTotalUsuario(parsedId, Lista.Solicitudes);
          await eliminarControlTotalUsuario(bibliotecaId, nombreBiblioteca);
        } else {
          await eliminarControlTotalUsuario(parsedId, Lista.Solicitudes);
        }
        const historialDS = new HistorialSolicitudDataSource(Lista.HistorialSolicitudes);
        if (archivosSolicitante && archivosSolicitante.length > 0) {
          await historialDS.add({
            Title: HistorialTitulo.CargaAdjuntos,
            IdSolicitudId: parsedId,
            Rol: Grupo.Solicitante,
            Comentario: "",
          });
        }
        await historialDS.add({
          Title: HistorialTitulo.SolicitudEnviada,
          IdSolicitudId: parsedId,
          Rol: Grupo.Solicitante,
          Comentario: "",
        });

        // Enviar email CO002
        try {
          await sendEmail({
            codigo: CodEmail.SOLICITUD_SOLICITADO,
            solicitud: {
              Id: parsedId,
              Title: solicitudData?.Title,
              Estado: Estados.Solicitado,
              Solicitante: solicitudData?.Solicitante,
              Sector: solicitudData?.Sector,
              Bloque: solicitudData?.Bloque,
              Distribuir: formData.cabecera.Distribuir,
              Validadores: formData.solicitud.Validadores,
            },
            linkSolicitud: `${window.location.origin}${context.pageContext.web.serverRelativeUrl}/SitePages/Home.aspx#/solicitudes/${parsedId}`,
            sendEmailConfig,
          });
        } catch (emailError) {
          console.error("Error al enviar email:", emailError);
        }

        navigate("/solicitudes", { state: { solicitudGuardada: true } });
      } catch (error) {
        console.error("Error al actualizar la solicitud:", error);
      }
    } else {
      camposAEnviar = {
        Title: formData.cabecera.Titulo,
        Estado: Estados.Solicitado,
        FechaSolicitud: fechaSolicitudHoy,
        DistribuirId: formData.cabecera.Distribuir?.map((u: any) => u.id || u.Id) || [],
        BloqueId: formData.cabecera.Bloque ? Number(formData.cabecera.Bloque) : undefined,
        SectorId: formData.cabecera.Sector ? Number(formData.cabecera.Sector) : undefined,
        DescripcionPedido: formData.solicitud.DescripcionPedido,
        FechaNecesidad: formData.solicitud.FechaNecesidad
          ? moment(formData.solicitud.FechaNecesidad).toISOString()
          : undefined,
        ValidadoresId:
          formData.solicitud.Validadores?.map((u: any) => u.id || u.Id) || [],
        ServicioSolicitadoId: formData.solicitud.ServicioSolicitado.map((id) =>
          Number(id),
        ),
        TipoDeServicioId: formData.solicitud.TipoServicio[0]
          ? Number(formData.solicitud.TipoServicio[0])
          : null,
        SolicitanteId: formData.solicitud.Solicitante?.Id,
        TelefonoDeContacto: formData.solicitud.TelefonoDeContacto,
        ComentariosInspector: formData.solicitud.ComentariosInspector,
        PepOiCeco: formData.imputacion.PepOiCeco,
        Centro: formData.imputacion.Centro,
        Sociedad: formData.imputacion.Sociedad,
        DescripcionImputacion: formData.imputacion.DescripcionImputacion,
      };
      const ds = new SolicitudDataSource(Lista.Solicitudes);
      try {
        const result = await ds.add(camposAEnviar);
        const nuevoId = result?.Id;
        const archivosDS = new ArchivosDataSource(nombreBiblioteca);
        await archivosDS.createFolderInLibrary(nombreBiblioteca, `${nuevoId}`);

        // Guardar archivos adjuntos del solicitante
        if (archivosSolicitante && archivosSolicitante.length > 0) {
          const filesToUpload = archivosSolicitante
            .map((a) => (a instanceof File ? a : a.file))
            .filter(Boolean);
          if (filesToUpload.length > 0) {
            await archivosDS.subirArchivo(
              filesToUpload,
              nombreBiblioteca,
              `${nuevoId}/Solicitante`,
            );
          }
        }

        // Guardar carpetas de locaciones
        if (Array.isArray(formData.locaciones)) {
          for (const loc of formData.locaciones) {
            if (loc?.Locacion) {
              await archivosDS.createFolderInLibrary(
                nombreBiblioteca,
                `${nuevoId}/${loc.Locacion}`,
              );
            }
          }
        }

        await cortarHerenciaYAsignarPermisos(
          nuevoId,
          Lista.Solicitudes,
          GruposAAsignarEnListaSegunEstado[Estados.Solicitado],
        );

        if (nombreBiblioteca) {
          const bibliotecaDS = new ArchivosDataSource(nombreBiblioteca);
          const bibliotecaId = await bibliotecaDS.getLibraryIdByNombre(String(nuevoId));

          await cortarHerenciaYAsignarPermisos(
            bibliotecaId,
            nombreBiblioteca,
            GruposAAsignarEnBibliotecaSegunEstado[Estados.Solicitado],
          );

          // Eliminar Control total del usuario en Lista y Biblioteca al final
          await eliminarControlTotalUsuario(nuevoId, Lista.Solicitudes);
          await eliminarControlTotalUsuario(bibliotecaId, nombreBiblioteca);
        } else {
          await eliminarControlTotalUsuario(nuevoId, Lista.Solicitudes);
        }

        const historialDS = new HistorialSolicitudDataSource(Lista.HistorialSolicitudes);
        await historialDS.add({
          Title: HistorialTitulo.CreacionSolicitud,
          IdSolicitudId: nuevoId,
          Rol: Grupo.Solicitante,
          Comentario: "",
        });

        if (archivosSolicitante && archivosSolicitante.length > 0) {
          await historialDS.add({
            Title: HistorialTitulo.CargaAdjuntos,
            IdSolicitudId: nuevoId,
            Rol: Grupo.Solicitante,
            Comentario: "",
          });
        }

        // Enviar email CO002
        try {
          await sendEmail({
            codigo: CodEmail.SOLICITUD_SOLICITADO,
            solicitud: {
              Id: nuevoId,
              Title: formData.cabecera.Titulo,
              Estado: Estados.Solicitado,
              Solicitante: { Title: user.Name, EMail: user.EMail },
              Sector: { Title: nombreBiblioteca },
              Bloque: { Title: nombreBloque },
              Distribuir: formData.cabecera.Distribuir,
              Validadores: formData.solicitud.Validadores,
            },
            linkSolicitud: `${window.location.origin}${context.pageContext.web.serverRelativeUrl}/SitePages/Home.aspx#/solicitudes/${nuevoId}`,
            sendEmailConfig,
          });
        } catch (emailError) {
          console.error("Error al enviar email:", emailError);
        }

        navigate("/solicitudes", { state: { solicitudGuardada: true } });
      } catch (error) {
        console.error("Error al crear la solicitud:", error);
      }
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  const popupGuardar = async () => {
    const isValid = validateAll(formData, mode === Mode.Create);

    if (
      mode === Mode.Edit &&
      (!formData.locaciones || formData.locaciones.length === 0)
    ) {
      setShowValidationError(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (!isValid) {
      setShowValidationError(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setIsPopupDeAccionesOpen(true);
    setAccionRealizada(Accion.GUARDAR);
  };

  const handleBack = () => {
    navigate("/solicitudes");
  };

  const handleSectorChange = (nombre) => {
    setNombreBiblioteca(nombre);
  };

  const handleBloqueChange = (nombre: string) => {
    setNombreBloque(nombre);
  };

  return (
    <Layout
      banner={<Banner />}
      secondaryBanner={
        <PageHeader
          title={
            mode === Mode.Create
              ? "Solicitud Manual de Estudio Topográfico"
              : "Solicitud de Estudio Topográfico"
          }
          userRole={userGroup}
          backUrl="/solicitudes"
        />
      }
    >
      <EstadoStepper estadoActual={formData.cabecera.Estado} hasGabinete={hasGabinete} />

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
          handleConfirmacionAsync={
            accionRealizada === Accion.GUARDAR ? handleSubmit : null
          }
        />
      )}

      <Stack className={styles.stack}>
        <Stack className={styles.containerStack}>
          <form>
            <Stack tokens={{ childrenGap: 20 }}>
              {/* Datos de Cabecera */}
              <DatosCabeceraSection
                data={formData.cabecera}
                errors={errors.cabecera}
                onChange={handleCabeceraChange}
                peoplePickerContext={peoplePickerContext}
                isEditMode={mode === Mode.Edit}
                onSectorChange={handleSectorChange}
                onBloqueChange={handleBloqueChange}
                readOnly={isReadOnly}
                id={parsedId}
              />

              {/* Datos de Solicitud */}
              <DatosSolicitudSection
                data={formData.solicitud}
                errors={errors.solicitud}
                onChange={handleSolicitudChange}
                peoplePickerContext={peoplePickerContext}
                isEditMode={mode === Mode.Edit}
                readOnly={isReadOnly}
              />

              {/* Datos de Imputación */}
              <DatosImputacionSection
                data={formData.imputacion}
                errors={errors.imputacion}
                onChange={handleImputacionChange}
                isEditMode={mode === Mode.Edit}
                readOnly={isReadOnly}
              />

              {/* Archivos Adjuntos */}
              <ArchivosAdjuntosSection
                id={parsedId}
                nombreBiblioteca={nombreBiblioteca}
                siteRelative={siteRelative}
                archivosSolicitante={archivosSolicitante}
                onChange={setArchivosSolicitante}
                isEditMode={mode === Mode.Edit}
                setArchivosGabinetes={setArchivosGabinetes}
              />

              {/* Locaciones */}
              <LocacionesSection
                folderRelativePath={`${siteRelative}/${nombreBiblioteca}/${parsedId}`}
                nombreBiblioteca={nombreBiblioteca}
                siteRelative={siteRelative}
                id={parsedId}
                isNewForm={mode === Mode.Create}
                errors={errors.locaciones}
                locaciones={formData.locaciones}
                onChange={handleLocacionesChange}
              />

              {/* Botones */}
              <div className={styles.buttonContainer}>
                <div style={{ display: "flex", justifyContent: "flex-start", gap: 20 }}>
                  <CustomButton
                    text="Cerrar"
                    variant="blueDark"
                    outline
                    type="button"
                    fontWeight={500}
                    onClick={handleCerrar}
                  />
                  {userGroup === Grupo.Solicitante &&
                    !(
                      mode === Mode.Edit &&
                      (formData.locaciones.length === 0 || archivosGabinetes.length === 0)
                    ) && (
                      <CustomButton
                        text="Enviar Solicitud"
                        variant="blueDark"
                        type="button"
                        fontWeight={500}
                        onClick={popupGuardar}
                      />
                    )}
                </div>
              </div>
            </Stack>
          </form>
        </Stack>
      </Stack>
    </Layout>
  );
};
