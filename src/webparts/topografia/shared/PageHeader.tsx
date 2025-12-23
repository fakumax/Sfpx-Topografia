import * as React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./PageHeader.module.scss";
import { DefaultButton } from "@fluentui/react";
import volverIcon from "../../../core/ui/icons/VolverIcon.svg";

interface IPageHeaderProps {
  backText?: string;
  title: string;
  showBackButton?: boolean;
  backUrl?: string;
  onBack?: () => void;
  userRole?: string;
  subtitle?: string;
}

export const PageHeader: React.FC<IPageHeaderProps> = ({
  backText = "Volver",
  title,
  showBackButton = true,
  backUrl,
  onBack,
  userRole,
  subtitle,
}) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (backUrl) {
      navigate(backUrl);
    } else {
      navigate(-1);
    }
  };

  return (
    <div className={styles.banner}>
      <div className={styles.bannerContent}>
        <div className={styles.leftSection}>
          {showBackButton && (
            <DefaultButton className={styles.backButton} onClick={handleBack}>
              <img src={volverIcon} alt="Volver" className={styles.icon} />
              <span className={styles.backText}>{backText}</span>
            </DefaultButton>
          )}
          <div className={styles.titleSection}>
            <h1 className={styles.title}>{title}</h1>
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
        </div>

        {userRole && (
          <div className={styles.rightSection}>
            <div className={styles.roleChip}>
              <span className={styles.roleLabel}>ROL:</span>
              <span className={styles.roleValue}>{userRole}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
