import { BaseEntity } from ".";
import User from "./User";

export default class Solicitud extends BaseEntity {
    public Title: string;
    public Created: string;
    public FechaNecesidad: string;
    public Sector: { Id: number; Title: string };
    public Solicitante: User;
    public TelefonoDeContacto: string;
    public ServicioSolicitado: { Id: number; Title: string }[];
    public TipoDeServicio: { Id: number; Title: string };
    public DescripcionImputacion: string;
    public Distribuir?: User[];
    public ComentariosContratista: string;
    public ComentariosInspector: string;
    public FechaDeCampoContratista: string;
    public FechaDeEntregaContratista: string;
    public DescripcionPedido: string;
    public Bloque: { Id: number; Title: string };
    public Estado: string;
    public IdGabinete: string;
    public PepOiCeco: string;
    public Centro: string;
    public Sociedad: string;
    public FechaSolicitud: string;
    public Validadores: User[];


    constructor(item?: any) {
        super(item);
    }

    protected mapItem(item: any): void {
        if (item) {
            this.Title = item.Title || "";
            this.Created = item.Created || "";
            this.FechaNecesidad = item.FechaNecesidad || "";
            this.Sector = item.Sector || { Id: 0, Title: "" };
            this.Solicitante = item.Solicitante ? new User(item.Solicitante) : new User(null);
            this.TelefonoDeContacto = item.TelefonoDeContacto || "";
            this.ServicioSolicitado = item.ServicioSolicitado ? [].concat(item.ServicioSolicitado) : [];
            this.TipoDeServicio = item.TipoDeServicio || { Id: 0, Title: "" };
            this.DescripcionImputacion = item.DescripcionImputacion || "";
            this.Distribuir = item.Distribuir ? [].concat(item.Distribuir).map((u: any) => new User(u)) : [];
            this.ComentariosContratista = item.ComentariosContratista || "";
            this.ComentariosInspector = item.ComentariosInspector || "";
            this.FechaDeCampoContratista = item.FechaDeCampoContratista || "";
            this.FechaDeEntregaContratista = item.FechaDeEntregaContratista || "";
            this.DescripcionPedido = item.DescripcionPedido || "";
            this.Bloque = item.Bloque || { Id: 0, Title: "" };
            this.Estado = item.Estado || "";
            this.IdGabinete = item.IdGabinete || "";
            this.PepOiCeco = item.PepOiCeco || "";
            this.Centro = item.Centro || "";
            this.Sociedad = item.Sociedad || "";
            this.FechaSolicitud = item.FechaSolicitud || "";
            this.Validadores = item.Validadores ? [].concat(item.Validadores).map((u: any) => new User(u)) : [];


        }
    }

    public toListItem(): any {
        const listItem = {
            ...super.toListItem(),
            Title: this.Title,
            Created: this.Created,
            FechaNecesidad: this.FechaNecesidad,
            SectorId: this.Sector?.Id,
            SolicitanteId: this.Solicitante && this.Solicitante.Id ? this.Solicitante.Id : null,
            TelefonoDeContacto: this.TelefonoDeContacto,
            ServicioSolicitadoId: this.ServicioSolicitado?.length > 0 ? this.ServicioSolicitado.map(s => s.Id) : [],
            TipoDeServicioId: this.TipoDeServicio?.Id,
            DescripcionImputacion: this.DescripcionImputacion,
            DistribuirId: this.Distribuir ? this.Distribuir.map(u => u.Id) : [],
            ComentariosContratista: this.ComentariosContratista,
            ComentariosInspector: this.ComentariosInspector,
            FechaDeCampoContratista: this.FechaDeCampoContratista,
            FechaDeEntregaContratista: this.FechaDeEntregaContratista,
            DescripcionPedido: this.DescripcionPedido,
            BloqueId: this.Bloque?.Id,
            Estado: this.Estado,
            IdGabinete: this.IdGabinete,
            PepOiCeco: this.PepOiCeco,
            Centro: this.Centro,
            Sociedad: this.Sociedad,
            FechaSolicitud: this.FechaSolicitud,
            ValidadoresId: this.Validadores ? this.Validadores.map(u => u.Id) : [],

        };
        return listItem;
    }
}
