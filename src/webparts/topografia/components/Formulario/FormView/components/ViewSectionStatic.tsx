import * as React from "react";
import { Text } from "@fluentui/react";
import styles from "./ViewSection.module.scss";

interface IViewSectionStaticProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const ViewSectionStatic: React.FC<IViewSectionStaticProps> = ({
  title,
  subtitle,
  children,
}) => {
  return (
    <div className={styles.viewSection}>
      <div className={styles.sectionHeader}>
        <div className={styles.headerContent}>
          <Text variant="xLarge" className={styles.sectionTitle}>
            {title}
          </Text>
          {subtitle && (
            <Text variant="small" className={styles.sectionSubtitle}>
              {subtitle}
            </Text>
          )}
        </div>
      </div>
      <div className={styles.sectionContent}>{children}</div>
    </div>
  );
};
