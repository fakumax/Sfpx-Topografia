import * as React from "react";

import TopografiaIcon from "../../icons/TopografiaIcon.svg";
import CompanyLogo from "../../icons/company-logo.png";
import styles from "./Banner.module.scss";

export interface IBannerProps {
  backgroundSrc?: string;
  title?: string;
  description?: string;
}

const Banner: React.FunctionComponent = () => (
  <div className={styles.banner}>
    <div className={styles.container}>
      <img src={CompanyLogo} alt="Logo" className={styles.icon} />
      <img src={TopografiaIcon} alt="Topografía Icon" className={styles.icon} />
      <span className={styles.separator}></span>
      <span className={styles.text}>
        Sistema de registro y control de trabajos topográficos
      </span>
    </div>
  </div>
);

export default Banner;
