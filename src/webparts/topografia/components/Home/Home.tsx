import * as React from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import styles from "./Home.module.scss";
import { Footer, Utils } from "../../../../core";
import TopografiaHomeIcon from "../../../../core/ui/icons/TopografiaHomeIcon.svg";
import BandejaTrabajoIcon from "../../../../core/ui/icons/BandejaTrabajoIcon.svg";
import ReporteIcon from "../../../../core/ui/icons/ReporteIcon.svg";
import ManualIcon from "../../../../core/ui/icons/ManualIcon.svg";
import SolicitarTopoIcon from "../../../../core/ui/icons/SolicitarTopoIcon.svg";
import homeImage from "../../../../core/ui/img/homeImage.png";
import { Text } from "@fluentui/react";
import { ITopografiaProps } from "../ITopografiaProps";
import { useUserContext } from "../../../../core/context/UserContext";
import { TitleButton } from "../../../../core/ui/components/Buttons/TitleButton";
import { Grupo } from "../../../../core/utils/Constants";

const Home: React.FunctionComponent<ITopografiaProps> = (props) => {
  const { user, userGroup } = useUserContext();
  
  // Parsear urlsConfig de forma segura (puede ser undefined en workbench local)
  const urlsConfigParsed = React.useMemo(() => {
    try {
      if (typeof props.urlsConfig === 'string' && props.urlsConfig) {
        return JSON.parse(props.urlsConfig);
      }
      if (typeof props.urlsConfig === 'object' && props.urlsConfig) {
        return props.urlsConfig;
      }
    } catch (e) {
      console.warn('Error parseando urlsConfig:', e);
    }
    // Valores por defecto para modo demo/workbench
    return { reportes: '#', manuales: '#' };
  }, [props.urlsConfig]);

  const { reportes, manuales } = urlsConfigParsed;

  const navigate = useNavigate();

  const handleSolicitudesClick = () => {
    navigate("/solicitudes");
  };

  const renderProprietaryButtons = () => (
    <>
      <TitleButton
        text="Bandeja de trabajo"
        variant="greenDarkCustom"
        style={{ width: "100%" }}
        iconSrc={BandejaTrabajoIcon}
        iconAlt="Bandeja de Trabajo"
        onClick={handleSolicitudesClick}
      />
      {userGroup === Grupo.Solicitante && (
        <TitleButton
          text="Crear solicitud topográfica"
          variant="greenDarkCustom"
          style={{ width: "100%" }}
          iconSrc={SolicitarTopoIcon}
          iconAlt="Crear Solicitud Topográfica"
          onClick={() => navigate("/solicitudes/nueva-solicitud")}
        />
      )}
      <TitleButton
        text="Reportes"
        variant="greenDarkCustom"
        style={{ width: "100%" }}
        iconSrc={ReporteIcon}
        iconAlt="Reportes"
        onClick={() => reportes && Utils.openInNewTab(reportes)}
      />
    </>
  );

  return (
    <>
      <section className={styles.ContainerHome}>
        <section className={styles.adminContainer}>
          <div className={styles.leftPanel}>
            <div
              className={styles.leftContentWrapper}
              style={{
                background: `url(${homeImage}) center center no-repeat`,
                backgroundSize: "cover",
              }}
            >
              <div style={{ height: "100%", placeContent: "center", padding: "0 1rem" }}>
                <div className={styles.leftPanelHeader}>
                  <img
                    src={TopografiaHomeIcon}
                    alt="Topografía Icon"
                    className={styles.TopografiaHomeIcon}
                  />
                </div>
                <div className={styles.leftPanelText}>
                  <Text
                    variant="large"
                    className={styles.welcomeText}
                    style={{ fontWeight: 500 }}
                  >
                    ¡Hola{" "}
                    {user.Name ? user.Name.replace(/\s*\(.*?\)\s*$/, "") : "Usuario"}!
                  </Text>
                  <Text
                    variant="large"
                    className={styles.welcomeText}
                    style={{ fontWeight: 400, fontSize: 16 }}
                  >
                    Rol: {userGroup}
                  </Text>

                  <Text
                    variant="large"
                    className={styles.welcomeText}
                    style={{ fontWeight: 300 }}
                  >
                    Para comenzar, por favor seleccioná una de las opciones de la derecha
                  </Text>
                </div>
              </div>
              <TitleButton
                text="Manual de usuario"
                variant="grey"
                style={{ position: "absolute", bottom: "-120px", left: 0 }}
                iconSrc={ManualIcon}
                iconAlt="Manuales"
                onClick={() => manuales && Utils.openInNewTab(manuales)}
              />
            </div>
          </div>
          <div className={styles.rightPanel}>
            <div className={styles.buttonsWrapper}>
              <div className={styles.buttonsContainer}>{renderProprietaryButtons()}</div>
            </div>
          </div>
        </section>
        <Footer version={Utils.getVersion()} />
      </section>
    </>
  );
};

export default Home;
