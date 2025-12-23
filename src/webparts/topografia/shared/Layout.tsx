import * as React from "react";
import styles from "./Layout.module.scss";
import { Separator } from "@fluentui/react";

interface ILayoutProps {
  children: React.ReactNode;
  banner?: React.ReactNode;
  secondaryBanner?: React.ReactNode;
  contentMaxWidth?: number;
  showSeparator?: boolean;
}

export const Layout: React.FC<ILayoutProps> = ({
  children,
  banner,
  secondaryBanner,
  contentMaxWidth = 1200,
  showSeparator = true,
}) => {
  return (
    <div className={styles.pageWrapper}>
      {banner}
      {secondaryBanner}
      <div className={styles.contentWrapper}>
        <div className={styles.content} style={{ maxWidth: `${contentMaxWidth}px` }}>
          {showSeparator && <Separator />}
          {children}
        </div>
      </div>
    </div>
  );
};
