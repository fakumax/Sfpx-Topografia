import * as React from "react";
import { DefaultButton, IButtonProps } from "@fluentui/react";
import styles from "./BigButton.module.scss";

export type BigButtonVariant =
  | "bluePrimary"
  | "blueSecondary"
  | "blueDark"
  | "green"
  | "purple"
  | "grey"
  | "orange";

interface IBigButtonProps extends IButtonProps {
  text: string;
  variant: BigButtonVariant;
  iconSrc?: string;
  iconAlt?: string;
  iconName?: string;
  subText?: string;
  children?: React.ReactNode;
}

export const BigButton: React.FC<IBigButtonProps> = ({
  text,
  variant,
  iconSrc,
  iconAlt = "",
  iconName,
  className,
  subText,
  children,
  ...props
}) => {
  const buttonClassName = `${styles.bigButton} ${styles[variant]} ${className || ""}`;
  return (
    <DefaultButton className={buttonClassName} {...props}>
      <div className={styles.content}>
        <div className={styles.imageContainer}>
          {iconSrc ? (
            <img src={iconSrc} alt={iconAlt} />
          ) : (
            <span className={styles.title}>{text}</span>
          )}
        </div>
        <span className={styles.subText}>{subText}</span>
        {children}
      </div>
    </DefaultButton>
  );
};
