# Scripts de Provisioning para Topografía

Este directorio contiene scripts para configurar el entorno de SharePoint necesario para la aplicación de Topografía.

## Requisitos previos

1. **PnP PowerShell** instalado:
   ```powershell
   Install-Module -Name PnP.PowerShell -Scope CurrentUser
   ```

2. **Permisos de administrador** en el sitio de SharePoint donde se desplegará la aplicación.

## Configuración

Antes de ejecutar los scripts, edita el archivo `config.ts` para configurar las URLs de tu entorno:

```typescript
export const SiteConfig = {
  tenantUrl: "https://raonadev.sharepoint.com",
  siteUrl: "https://raonadev.sharepoint.com/sites/demo-escorial/topografia",
  siteName: "FV-Topografia",
};
```

## Scripts disponibles

### 1. `provision-site.ps1`
Script principal que ejecuta todo el proceso de provisioning:
- Crea los grupos de seguridad
- Crea las listas con sus campos
- Crea las bibliotecas de documentos
- Inserta los datos iniciales en las listas catálogo

### 2. `provision-groups.ps1`
Crea solo los grupos de seguridad de SharePoint.

### 3. `provision-lists.ps1`
Crea solo las listas y sus campos.

### 4. `provision-libraries.ps1`
Crea solo las bibliotecas de documentos.

### 5. `provision-data.ps1`
Inserta solo los datos iniciales en las listas catálogo.

## Uso

### Ejecutar provisioning completo:
```powershell
cd src/scripts
.\provision-site.ps1
```

### Ejecutar scripts individuales:
```powershell
# Solo grupos
.\provision-groups.ps1

# Solo listas
.\provision-lists.ps1

# Solo bibliotecas
.\provision-libraries.ps1

# Solo datos iniciales
.\provision-data.ps1
```

## Notas importantes

- Los scripts solicitarán autenticación interactiva la primera vez.
- Si alguna lista o grupo ya existe, el script lo omitirá y continuará.
- Se recomienda ejecutar primero en un entorno de desarrollo antes de producción.
- Los datos iniciales son de ejemplo y deben ajustarse según las necesidades del proyecto.

## Estructura de la aplicación

### Listas:
| Lista | Descripción |
|-------|-------------|
| Solicitudes | Lista principal con las solicitudes topográficas |
| Historial Solicitudes | Registro de cambios en las solicitudes |
| Sector | Catálogo de sectores (vinculado a bibliotecas) |
| ServicioSolicitado | Catálogo de servicios disponibles |
| TipoServicio | Catálogo de tipos de servicio |
| ZonaBloque | Catálogo de zonas y bloques |
| Correos | Plantillas de emails |

### Grupos:
| Grupo | Descripción |
|-------|-------------|
| Administrador | Acceso total al sistema |
| Contratista | Usuarios contratistas |
| Data Management | Equipo de gestión de datos |
| Inspector de Contratos | Inspectores |
| Solicitante | Usuarios que crean solicitudes |
| Validador | Usuarios que validan informes |
| Visualizador | Solo lectura |
| Sistema Gabinetes | Sistema externo |

### Bibliotecas de documentos:
Se crea una biblioteca por cada sector para almacenar los informes topográficos.
