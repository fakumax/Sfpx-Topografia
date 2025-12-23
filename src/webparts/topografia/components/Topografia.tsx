import React, { useEffect, useState } from "react";
import { HashRouter as Router, Route, Routes, useParams } from "react-router-dom";
import SolicitudDataSource from "../../../core/api/Solicitud/SolicitudDataSource";
import { USE_MOCK_DATA, SolicitudMock } from "../../../core/api/mock";
import { ITopografiaProps } from "./ITopografiaProps";
import Home from "./Home/Home";
import styles from "./Topografia.module.scss";
import SolicitudLista from "./SolicitudLista/SolicitudLista";
import { FormNewEdit } from "./Formulario/FormNewEdit";
import { FormView } from "./Formulario/FormView";
import { Estados, Lista } from "../../../core/utils/Constants";
import { Spinner } from "../../../core/ui/components/Spinner/Spinner";

const FormularioCondicional: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const [solicitud, setSolicitud] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSolicitud = async () => {
      if (!id) return;
      setLoading(true);
      try {
        // Usar mock o datasource real según configuración
        const ds = USE_MOCK_DATA 
          ? new SolicitudMock() 
          : new SolicitudDataSource(Lista.Solicitudes);
        const item = await ds.getById(parseInt(id));
        setSolicitud(item);
        console.log("DESDE TOPOGRAFIA:TSX", item);
      } finally {
        setLoading(false);
      }
    };
    fetchSolicitud();
  }, [id]);

  if (loading) {
    return (
      <div style={{ height: "100%", placeContent: "center" }}>
        <Spinner label="Cargando solicitud..." />
      </div>
    );
  }

  if (!solicitud || solicitud.Estado === Estados.Borrador) {
    return <FormNewEdit solicitudData={solicitud} />;
  }
  return <FormView solicitudData={solicitud} />;
};

const Topografia: React.FC<ITopografiaProps> = (props) => {
  return (
    <div className={styles.Container}>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/" element={<Home {...props} />} />
          <Route path="/solicitudes" element={<SolicitudLista />} />
          <Route path="/solicitudes/nueva-solicitud" element={<FormNewEdit />} />
          <Route path="/solicitudes/:id" element={<FormularioCondicional />} />
        </Routes>
      </Router>
    </div>
  );
};

export default Topografia;
