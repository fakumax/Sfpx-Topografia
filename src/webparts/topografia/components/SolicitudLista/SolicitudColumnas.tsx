import * as React from "react";
import { IColumn, Image } from "@fluentui/react";
import { renderWithTooltip } from "../common/renderWithTooltip";
import { formateDate } from "../common/utils";
import flechaAzulIcon from "../../../../core/ui/icons/FlechaAzulIcon.svg";
import { Solicitud } from "../../../../core";
import { EstadoColores } from "../../../../core/utils/Constants";

export const getSolicitudColumns = (navigate: (url: string) => void): IColumn[] => [
  {
    key: "id",
    name: "ID",
    fieldName: "Id",
    minWidth: 30,
    maxWidth: 30,
    isResizable: true,
    onRender: (item: Solicitud) => renderWithTooltip(item.Id?.toString()),
  },
  {
    key: "title",
    name: "Título",
    fieldName: "Title",
    minWidth: 100,
    maxWidth: 200,
    isResizable: true,
    onRender: (item: Solicitud) => renderWithTooltip(item.Title),
  },
  {
    key: "bloque",
    name: "Bloque",
    fieldName: "Bloque",
    minWidth: 110,
    maxWidth: 200,
    isResizable: true,
    onRender: (item: Solicitud) => renderWithTooltip(item.Bloque?.Title),
  },
  {
    key: "fechaSolicitud",
    name: "Fecha de solicitud",
    fieldName: "FechaSolicitud",
    minWidth: 120,
    maxWidth: 200,
    isResizable: true,
    onRender: (item: Solicitud) => formateDate(item.FechaSolicitud),
  },
  {
    key: "fechaNecesidad",
    name: "Fecha Necesidad",
    fieldName: "FechaNecesidad",
    minWidth: 120,
    maxWidth: 200,
    isResizable: true,
    onRender: (item: Solicitud) => formateDate(item.FechaNecesidad),
  },
  {
    key: "sector",
    name: "Sector",
    fieldName: "Sector",
    minWidth: 120,
    maxWidth: 200,
    isResizable: true,
    onRender: (item: Solicitud) => renderWithTooltip(item.Sector?.Title),
  },
  {
    key: "solicitante",
    name: "Solicitante",
    fieldName: "Solicitante",
    minWidth: 120,
    maxWidth: 200,
    isResizable: true,
    onRender: (item: Solicitud) => renderWithTooltip(item.Solicitante?.Name),
  },

  {
    key: "estado",
    name: "Estado",
    fieldName: "Estado",
    minWidth: 140,
    maxWidth: 200,
    isResizable: true,
    onRender: (item: Solicitud) => {
      const color = EstadoColores[item.Estado];
      return (
        <span
          style={{
            color: "#fff",
            background: color,
            fontWeight: 500,
            letterSpacing: 1,
            padding: "4px 16px",
            borderRadius: "16px",
            display: "inline-block",
          }}
        >
          {item.Estado.toUpperCase()}
        </span>
      );
    },
  },
  {
    key: "accion",
    name: "",
    minWidth: 30,
    maxWidth: 70,
    isResizable: true,
    onRender: (item: Solicitud) => (
      <div
        style={{
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        onClick={() => navigate(`/solicitudes/${item.Id}`)}
        title={`Ver solicitud ${item.Id}`}
      >
        <Image src={flechaAzulIcon} alt="Acción" width={20} height={20} />
      </div>
    ),
  },
];
