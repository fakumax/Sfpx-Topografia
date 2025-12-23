import * as React from "react";
import { Icon, Text } from "@fluentui/react";
import styles from "./ViewSection.module.scss";

interface IViewSectionProps {
  title: string;
  subtitle?: string;
  defaultCollapsed?: boolean;
  children: React.ReactNode;
}

export const ViewSection: React.FC<IViewSectionProps> = ({
  title,
  subtitle,
  defaultCollapsed = true,
  children,
}) => {
  const [isCollapsed, setIsCollapsed] = React.useState(defaultCollapsed);

  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  return (
    <div className={styles.viewSection}>
      <div
        className={styles.sectionHeader}
        onClick={toggleCollapse}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            toggleCollapse();
          }
        }}
      >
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
        <Icon
          iconName={isCollapsed ? "ChevronDown" : "ChevronUp"}
          className={styles.chevronIcon}
        />
      </div>

      {!isCollapsed && <div className={styles.sectionContent}>{children}</div>}
    </div>
  );
};
