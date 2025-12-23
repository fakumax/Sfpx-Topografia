// Formulario/components/EstadoStepper.tsx
import * as React from "react";
import { Stack } from "@fluentui/react";
import styles from "./EstadoStepper.module.scss";
import { Estados } from "../../../../../core/utils/Constants";

export type EstadoType = Estados;

interface IEstadoStepperProps {
  estadoActual: string;
  hasGabinete?: boolean;
}

interface IStep {
  id: number;
  label: string;
  estado: Estados;
}

const STEPS: IStep[] = [
  { id: 0, label: Estados.Borrador.toUpperCase(), estado: Estados.Borrador },
  { id: 1, label: Estados.Solicitado.toUpperCase(), estado: Estados.Solicitado },
  {
    id: 2,
    label: Estados.Entrega_parcial.toUpperCase(),
    estado: Estados.Entrega_parcial,
  },
  {
    id: 3,
    label: Estados.Entrega_completa.toUpperCase(),
    estado: Estados.Entrega_completa,
  },
  { id: 4, label: Estados.Cerrado.toUpperCase(), estado: Estados.Cerrado },
];

export const EstadoStepper: React.FC<IEstadoStepperProps> = ({
  estadoActual,
  hasGabinete,
}) => {
  const estadoNormalizado = estadoActual?.toLowerCase() || "borrador";
  // Encontrar el índice del paso actual
  const currentStepIndex = STEPS.findIndex(
    (step) => step.estado.toLowerCase() === estadoNormalizado
  );

  // Determinar si un paso está activo o completado
  const getStepStatus = (stepIndex: number): "active" | "completed" | "pending" => {
    if (stepIndex === currentStepIndex) return "active";
    if (stepIndex < currentStepIndex) return "completed";
    return "pending";
  };

  return (
    <Stack horizontal className={styles.stepper}>
      {STEPS.map((step, index) => {
        const status = getStepStatus(index);
        const stepClassName = `${styles.step} ${
          status === "active" ? styles.active : ""
        } ${status === "completed" ? styles.completed : ""}`;

        // Lógica para el label del primer paso
        let label = step.label;
        if (index === 0) {
          if (!estadoActual || estadoActual.trim() === "") {
            label = "NUEVO";
          } else {
            label = hasGabinete ? "BORRADOR" : "NUEVO";
          }
        }

        return (
          <React.Fragment key={step.id}>
            <div className={stepClassName}>
              <div className={styles.badge}>{step.id}</div>
              <span className={styles.label}>{label}</span>
            </div>
            {/* Agregar separador excepto después del último paso */}
            {index < STEPS.length - 1 && <div className={styles.separator} />}
          </React.Fragment>
        );
      })}
    </Stack>
  );
};
