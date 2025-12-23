import React from "react";
import { Modal, Spinner, SpinnerSize, Stack, Text, IconButton } from "@fluentui/react";
import {
  Accion,
  AccionProgresiva,
  TextoDeAccion,
  TituloDeAccion,
} from "../../../../core/utils/Constants";
import { CustomButton } from "../../../../core/ui/components/Buttons/CustomButton";
import styles from "../Formulario/FormView/components/FormView.module.scss";

interface IPopupProps {
  accion: Accion;
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onDismiss: () => void;
  handleConfirmacionAsync?: () => Promise<void> | null;
  handleConfirmacion?: () => void | null;
  bloqueoModificacion?: boolean;
  modificacion?: string;
  setModificacion?: React.Dispatch<React.SetStateAction<string>>;
}

const PopupDeAcciones = ({
  accion,
  isOpen,
  setIsOpen,
  onDismiss,
  handleConfirmacionAsync = null,
  handleConfirmacion = null,
  bloqueoModificacion = false,
  modificacion = "",
  setModificacion = null,
}: IPopupProps) => {
  const [isLoading, setIsLoading] = React.useState(false);

  const handleConfirmar = async () => {
    setIsLoading(true);
    try {
      if (handleConfirmacion) {
        handleConfirmacion();
      } else if (handleConfirmacionAsync) {
        await handleConfirmacionAsync();
      }
    } catch (error: unknown) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onDismiss={onDismiss}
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
          padding: "0 20px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 0px 4px 0px",
          }}
        >
          <Text
            variant="large"
            style={{ fontWeight: 700, color: "#01225e", fontSize: "14px" }}
          >
            {TituloDeAccion[accion]}
          </Text>
          <IconButton
            iconProps={{ iconName: "Cancel" }}
            ariaLabel="Cerrar"
            onClick={onDismiss}
            styles={{
              root: { color: "#01225e" },
              rootHovered: { color: "#eaeaea", background: "#01225e" },
            }}
          />
        </div>
        {/* Separador */}
        <div style={{ borderBottom: "1px solid #e5e5e5", width: "100%" }} />
        {/* Cuerpo con scroll si es largo */}
        <div
          style={{
            padding: "16px 20px",
            maxHeight: 260,
            overflowY: "auto",
            minHeight: 100,
            placeContent: "center",
          }}
        >
          <Text>{TextoDeAccion[accion]}</Text>

          {
            (accion === Accion.INFORME_DEVUELTO || accion === Accion.DEVUELTO) && (
            <div style={{ marginTop: 24 }}>
              <Text
                style={{
                  fontWeight: 600,
                  fontSize: 13,
                  marginBottom: 6,
                  display: "block",
                }}
              >
                <span className={styles.requiredAsterisk}>*</span> Modificación
              </Text>

              <textarea
                value={modificacion}
                onChange={(e) => setModificacion?.(e.target.value)}
                readOnly={bloqueoModificacion}
                placeholder={bloqueoModificacion ? "" : "Ingresar motivo del rechazo"}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  minHeight: 90,
                  borderRadius: 6,
                  border: bloqueoModificacion ? "1px solid #e2e2e2" : "1px solid #d0d0d0",
                  resize: "vertical",
                  fontSize: 13,
                  lineHeight: "18px",
                  background: bloqueoModificacion ? "#f3f3f3" : "#ffffff",
                  color: bloqueoModificacion ? "#7a7a7a" : "#323130",
                  outline: "none",
                  cursor: bloqueoModificacion ? "not-allowed" : "text",
                }}
              />
            </div>
          )}

          {isLoading && (
            <div style={{ marginTop: 10, textAlign: "center" }}>
              <Spinner label={AccionProgresiva[accion]} size={SpinnerSize.large} />
            </div>
          )}
        </div>

        {/* Separador inferior */}
        <div style={{ borderBottom: "1px solid #e5e5e5", width: "100%" }} />

        {/* Botones alineados a los extremos */}
        {!isLoading && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "12px 24px",
              gap: 16,
            }}
          >
            {accion === Accion.GUARDAR ||
            accion === Accion.REVISION_ARCHIVO ||
            accion === Accion.DEVUELTO ||
            accion === Accion.ENTREGADO ||
            accion === Accion.VALIDADO ||
            accion === Accion.GUARDARVIEW ||
            accion === Accion.INFORME_DEVUELTO ? (
              <CustomButton
                text={accion === Accion.INFORME_DEVUELTO ? "Cerrar" : "Cancelar"}
                variant="blueDark"
                outline
                fontWeight={600}
                onClick={() => {
                  setIsOpen(false);
                  setModificacion?.("");
                }}
              />
            ) : accion !== Accion.RESTAURAR_INCOMPLETO ? (
              <CustomButton
                text="No"
                variant="greyDark"
                onClick={() => setIsOpen(false)}
              />
            ) : (
              <div />
            )}
            { accion !== Accion.INFORME_DEVUELTO && <CustomButton
              text={
                accion === Accion.GUARDAR ||
                accion === Accion.ENTREGA_PARCIAL ||
                accion === Accion.ENTREGA_COMPLETA ||
                accion === Accion.REVISION_ARCHIVO ||
                accion === Accion.DEVUELTO ||
                accion === Accion.ENTREGADO ||
                accion === Accion.VALIDADO ||
                accion === Accion.GUARDARVIEW
                  ? "Aceptar"
                  : accion !== Accion.RESTAURAR_INCOMPLETO
                  ? "Sí"
                  : "Aceptar"
              }
              variant={
                accion === Accion.RESTAURAR ||
                accion === Accion.RESTAURAR_INCOMPLETO ||
                accion === Accion.GUARDAR ||
                accion === Accion.ENTREGA_PARCIAL ||
                accion === Accion.ENTREGA_COMPLETA ||
                accion === Accion.REVISION_ARCHIVO ||
                accion === Accion.DEVUELTO ||
                accion === Accion.ENTREGADO ||
                accion === Accion.VALIDADO ||
                accion === Accion.GUARDARVIEW
                  ? "blueDark"
                  : "redDark"
              }
              fontWeight={600}
              onClick={handleConfirmar}
              type="button"
            />}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default PopupDeAcciones;
