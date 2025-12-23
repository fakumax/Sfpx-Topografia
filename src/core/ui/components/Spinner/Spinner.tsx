import * as React from "react";
import styles from "./Spinner.module.scss";
import { Spinner as FluentSpinner, SpinnerSize } from "@fluentui/react";

interface ISpinnerProps {
  label?: string;
}

export const Spinner: React.FC<ISpinnerProps> = ({ label }) => (
  <div className={styles.spinnerContainer}>
    <FluentSpinner size={3} />
    <span style={{ fontSize: 12, color: "#01225e", marginTop: 8 }}>{label}</span>
  </div>
);
