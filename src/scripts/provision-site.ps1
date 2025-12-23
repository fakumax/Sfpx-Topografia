# ============================================================
# CONFIGURACIÓN - Cambiar estas variables según tu entorno
# ============================================================
$TenantUrl = "https://raonadev.sharepoint.com"
$SiteUrl = "https://raonadev.sharepoint.com/sites/demo-escorial/topografia"
$SiteName = "FV-Topografia"

# ============================================================
# GRUPOS DE SHAREPOINT
# ============================================================
$Grupos = @(
    @{ Name = "Administrador"; Description = "Administradores del sistema de Topografía" },
    @{ Name = "Contratista"; Description = "Usuarios contratistas" },
    @{ Name = "Data Management"; Description = "Equipo de gestión de datos" },
    @{ Name = "Inspector de Contratos"; Description = "Inspectores de contratos" },
    @{ Name = "Solicitante"; Description = "Usuarios que crean solicitudes" },
    @{ Name = "Validador"; Description = "Usuarios que validan informes" },
    @{ Name = "Visualizador"; Description = "Usuarios con acceso de solo lectura" },
    @{ Name = "Sistema Gabinetes"; Description = "Sistema externo de gabinetes" }
)

# ============================================================
# BIBLIOTECAS DE DOCUMENTOS
# ============================================================
$Bibliotecas = @(
    @{ Name = "InformesSolicitudesEjecucionDeProyectos"; Description = "Biblioteca para informes de Ejecución de Proyectos" },
    @{ Name = "InformesSolicitudesGeologia"; Description = "Biblioteca para informes de Geología" },
    @{ Name = "InformesSolicitudesIngenieria"; Description = "Biblioteca para informes de Ingeniería" },
    @{ Name = "InformesSolicitudesMedioAmbiente"; Description = "Biblioteca para informes de Medio Ambiente" },
    @{ Name = "InformesSolicitudesMidstreamGas"; Description = "Biblioteca para informes de Midstream Gas" },
    @{ Name = "InformesSolicitudesMidstreamOil"; Description = "Biblioteca para informes de Midstream Oil" },
    @{ Name = "InformesSolicitudesObras"; Description = "Biblioteca para informes de Obras" },
    @{ Name = "InformesSolicitudesOtro"; Description = "Biblioteca para informes de Otro" },
    @{ Name = "InformesSolicitudesProyectos"; Description = "Biblioteca para informes de Proyectos" },
    @{ Name = "InformesSolicitudesServiciosAuxiliares"; Description = "Biblioteca para informes de Servicios Auxiliares" }
)

# ============================================================
# FUNCIONES AUXILIARES
# ============================================================
function Write-Step {
    param([string]$Message)
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host $Message -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
}

function Write-Success {
    param([string]$Message)
    Write-Host "✓ $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "⚠ $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "✗ $Message" -ForegroundColor Red
}

# ============================================================
# CONEXIÓN AL SITIO
# ============================================================
Write-Step "Conectando a SharePoint: $SiteUrl"

try {
    Connect-PnPOnline -Url $SiteUrl -Interactive
    Write-Success "Conectado exitosamente"
} catch {
    Write-Error "Error al conectar: $_"
    exit 1
}

# ============================================================
# CREAR GRUPOS
# ============================================================
Write-Step "Creando grupos de SharePoint..."

foreach ($grupo in $Grupos) {
    try {
        $existingGroup = Get-PnPGroup -Identity $grupo.Name -ErrorAction SilentlyContinue
        if ($existingGroup) {
            Write-Warning "Grupo '$($grupo.Name)' ya existe, omitiendo..."
        } else {
            New-PnPGroup -Title $grupo.Name -Description $grupo.Description
            Write-Success "Grupo '$($grupo.Name)' creado"
        }
    } catch {
        Write-Error "Error creando grupo '$($grupo.Name)': $_"
    }
}

# ============================================================
# CREAR LISTA: Sector (primero para los lookups)
# ============================================================
Write-Step "Creando lista: Sector..."

try {
    $existingList = Get-PnPList -Identity "Sector" -ErrorAction SilentlyContinue
    if ($existingList) {
        Write-Warning "Lista 'Sector' ya existe"
    } else {
        New-PnPList -Title "Sector" -Template GenericList
        Add-PnPField -List "Sector" -DisplayName "NombreBiblioteca" -InternalName "NombreBiblioteca" -Type Text -AddToDefaultView
        Write-Success "Lista 'Sector' creada"
    }
} catch {
    Write-Error "Error creando lista 'Sector': $_"
}

# ============================================================
# CREAR LISTA: ServicioSolicitado
# ============================================================
Write-Step "Creando lista: ServicioSolicitado..."

try {
    $existingList = Get-PnPList -Identity "ServicioSolicitado" -ErrorAction SilentlyContinue
    if ($existingList) {
        Write-Warning "Lista 'ServicioSolicitado' ya existe"
    } else {
        New-PnPList -Title "ServicioSolicitado" -Template GenericList
        Write-Success "Lista 'ServicioSolicitado' creada"
    }
} catch {
    Write-Error "Error creando lista 'ServicioSolicitado': $_"
}

# ============================================================
# CREAR LISTA: TipoServicio
# ============================================================
Write-Step "Creando lista: TipoServicio..."

try {
    $existingList = Get-PnPList -Identity "TipoServicio" -ErrorAction SilentlyContinue
    if ($existingList) {
        Write-Warning "Lista 'TipoServicio' ya existe"
    } else {
        New-PnPList -Title "TipoServicio" -Template GenericList
        Write-Success "Lista 'TipoServicio' creada"
    }
} catch {
    Write-Error "Error creando lista 'TipoServicio': $_"
}

# ============================================================
# CREAR LISTA: ZonaBloque
# ============================================================
Write-Step "Creando lista: ZonaBloque..."

try {
    $existingList = Get-PnPList -Identity "ZonaBloque" -ErrorAction SilentlyContinue
    if ($existingList) {
        Write-Warning "Lista 'ZonaBloque' ya existe"
    } else {
        New-PnPList -Title "ZonaBloque" -Template GenericList
        Add-PnPField -List "ZonaBloque" -DisplayName "Zona" -InternalName "Zona" -Type Text -AddToDefaultView
        Write-Success "Lista 'ZonaBloque' creada"
    }
} catch {
    Write-Error "Error creando lista 'ZonaBloque': $_"
}

# ============================================================
# CREAR LISTA: Correos
# ============================================================
Write-Step "Creando lista: Correos..."

try {
    $existingList = Get-PnPList -Identity "Correos" -ErrorAction SilentlyContinue
    if ($existingList) {
        Write-Warning "Lista 'Correos' ya existe"
    } else {
        New-PnPList -Title "Correos" -Template GenericList
        Add-PnPField -List "Correos" -DisplayName "Codigo" -InternalName "Codigo" -Type Text -AddToDefaultView
        Add-PnPField -List "Correos" -DisplayName "From" -InternalName "From" -Type Text -AddToDefaultView
        Add-PnPField -List "Correos" -DisplayName "To" -InternalName "To" -Type Note -AddToDefaultView
        Add-PnPField -List "Correos" -DisplayName "Subject" -InternalName "Subject" -Type Text -AddToDefaultView
        Add-PnPField -List "Correos" -DisplayName "Body" -InternalName "Body" -Type Note -AddToDefaultView
        Write-Success "Lista 'Correos' creada"
    }
} catch {
    Write-Error "Error creando lista 'Correos': $_"
}

# ============================================================
# CREAR LISTA: Solicitudes (principal)
# ============================================================
Write-Step "Creando lista: Solicitudes..."

try {
    $existingList = Get-PnPList -Identity "Solicitudes" -ErrorAction SilentlyContinue
    if ($existingList) {
        Write-Warning "Lista 'Solicitudes' ya existe"
    } else {
        New-PnPList -Title "Solicitudes" -Template GenericList
        
        # Campos de fecha
        Add-PnPField -List "Solicitudes" -DisplayName "FechaNecesidad" -InternalName "FechaNecesidad" -Type DateTime -AddToDefaultView
        Add-PnPField -List "Solicitudes" -DisplayName "FechaSolicitud" -InternalName "FechaSolicitud" -Type DateTime -AddToDefaultView
        Add-PnPField -List "Solicitudes" -DisplayName "FechaDeCampoContratista" -InternalName "FechaDeCampoContratista" -Type DateTime
        Add-PnPField -List "Solicitudes" -DisplayName "FechaDeEntregaContratista" -InternalName "FechaDeEntregaContratista" -Type DateTime
        
        # Campos de texto
        Add-PnPField -List "Solicitudes" -DisplayName "TelefonoDeContacto" -InternalName "TelefonoDeContacto" -Type Text
        Add-PnPField -List "Solicitudes" -DisplayName "IdGabinete" -InternalName "IdGabinete" -Type Text
        Add-PnPField -List "Solicitudes" -DisplayName "PepOiCeco" -InternalName "PepOiCeco" -Type Text
        Add-PnPField -List "Solicitudes" -DisplayName "Centro" -InternalName "Centro" -Type Text
        Add-PnPField -List "Solicitudes" -DisplayName "Sociedad" -InternalName "Sociedad" -Type Text
        
        # Campos de texto largo
        Add-PnPField -List "Solicitudes" -DisplayName "DescripcionImputacion" -InternalName "DescripcionImputacion" -Type Note
        Add-PnPField -List "Solicitudes" -DisplayName "DescripcionPedido" -InternalName "DescripcionPedido" -Type Note
        Add-PnPField -List "Solicitudes" -DisplayName "ComentariosContratista" -InternalName "ComentariosContratista" -Type Note
        Add-PnPField -List "Solicitudes" -DisplayName "ComentariosInspector" -InternalName "ComentariosInspector" -Type Note
        
        # Campo de opción
        Add-PnPField -List "Solicitudes" -DisplayName "Estado" -InternalName "Estado" -Type Choice -Choices "Borrador","Solicitado","Entrega parcial","Entrega completa","Cerrado","Anulado" -AddToDefaultView
        
        # Campos de usuario
        Add-PnPField -List "Solicitudes" -DisplayName "Solicitante" -InternalName "Solicitante" -Type User
        Add-PnPField -List "Solicitudes" -DisplayName "Distribuir" -InternalName "Distribuir" -Type UserMulti
        Add-PnPField -List "Solicitudes" -DisplayName "Validadores" -InternalName "Validadores" -Type UserMulti
        
        # Campos de lookup (después de crear las listas relacionadas)
        $sectorList = Get-PnPList -Identity "Sector"
        Add-PnPFieldFromXml -List "Solicitudes" -FieldXml "<Field Type='Lookup' DisplayName='Sector' Required='FALSE' List='{$($sectorList.Id)}' ShowField='Title' />"
        
        $tipoServicioList = Get-PnPList -Identity "TipoServicio"
        Add-PnPFieldFromXml -List "Solicitudes" -FieldXml "<Field Type='Lookup' DisplayName='TipoDeServicio' Required='FALSE' List='{$($tipoServicioList.Id)}' ShowField='Title' />"
        
        $servicioSolicitadoList = Get-PnPList -Identity "ServicioSolicitado"
        Add-PnPFieldFromXml -List "Solicitudes" -FieldXml "<Field Type='LookupMulti' DisplayName='ServicioSolicitado' Required='FALSE' List='{$($servicioSolicitadoList.Id)}' ShowField='Title' Mult='TRUE' />"
        
        $zonaBloqueList = Get-PnPList -Identity "ZonaBloque"
        Add-PnPFieldFromXml -List "Solicitudes" -FieldXml "<Field Type='Lookup' DisplayName='Bloque' Required='FALSE' List='{$($zonaBloqueList.Id)}' ShowField='Title' />"
        
        Write-Success "Lista 'Solicitudes' creada"
    }
} catch {
    Write-Error "Error creando lista 'Solicitudes': $_"
}

# ============================================================
# CREAR LISTA: Historial Solicitudes
# ============================================================
Write-Step "Creando lista: Historial Solicitudes..."

try {
    $existingList = Get-PnPList -Identity "Historial Solicitudes" -ErrorAction SilentlyContinue
    if ($existingList) {
        Write-Warning "Lista 'Historial Solicitudes' ya existe"
    } else {
        New-PnPList -Title "Historial Solicitudes" -Template GenericList
        Add-PnPField -List "Historial Solicitudes" -DisplayName "Rol" -InternalName "Rol" -Type Text -AddToDefaultView
        Add-PnPField -List "Historial Solicitudes" -DisplayName "Comentario" -InternalName "Comentario" -Type Note -AddToDefaultView
        
        # Lookup a Solicitudes
        $solicitudesList = Get-PnPList -Identity "Solicitudes"
        Add-PnPFieldFromXml -List "Historial Solicitudes" -FieldXml "<Field Type='Lookup' DisplayName='IdSolicitud' Required='FALSE' List='{$($solicitudesList.Id)}' ShowField='ID' />"
        
        Write-Success "Lista 'Historial Solicitudes' creada"
    }
} catch {
    Write-Error "Error creando lista 'Historial Solicitudes': $_"
}

# ============================================================
# CREAR BIBLIOTECAS DE DOCUMENTOS
# ============================================================
Write-Step "Creando bibliotecas de documentos..."

foreach ($biblioteca in $Bibliotecas) {
    try {
        $existingLib = Get-PnPList -Identity $biblioteca.Name -ErrorAction SilentlyContinue
        if ($existingLib) {
            Write-Warning "Biblioteca '$($biblioteca.Name)' ya existe"
        } else {
            New-PnPList -Title $biblioteca.Name -Template DocumentLibrary -Description $biblioteca.Description
            Write-Success "Biblioteca '$($biblioteca.Name)' creada"
        }
    } catch {
        Write-Error "Error creando biblioteca '$($biblioteca.Name)': $_"
    }
}

# ============================================================
# INSERTAR DATOS INICIALES
# ============================================================
Write-Step "Insertando datos iniciales..."

# Datos de Sector
$sectores = @(
    @{ Title = "Ejecución de Proyectos"; NombreBiblioteca = "InformesSolicitudesEjecucionDeProyectos" },
    @{ Title = "Geología"; NombreBiblioteca = "InformesSolicitudesGeologia" },
    @{ Title = "Ingeniería"; NombreBiblioteca = "InformesSolicitudesIngenieria" },
    @{ Title = "Medio Ambiente"; NombreBiblioteca = "InformesSolicitudesMedioAmbiente" },
    @{ Title = "Midstream Gas"; NombreBiblioteca = "InformesSolicitudesMidstreamGas" },
    @{ Title = "Midstream Oil"; NombreBiblioteca = "InformesSolicitudesMidstreamOil" },
    @{ Title = "Obras"; NombreBiblioteca = "InformesSolicitudesObras" },
    @{ Title = "Otro"; NombreBiblioteca = "InformesSolicitudesOtro" },
    @{ Title = "Proyectos"; NombreBiblioteca = "InformesSolicitudesProyectos" },
    @{ Title = "Servicios Auxiliares"; NombreBiblioteca = "InformesSolicitudesServiciosAuxiliares" }
)

Write-Host "`nInsertando sectores..." -ForegroundColor Gray
foreach ($sector in $sectores) {
    try {
        Add-PnPListItem -List "Sector" -Values $sector | Out-Null
        Write-Host "  + $($sector.Title)" -ForegroundColor DarkGreen
    } catch {
        Write-Host "  - Error: $($sector.Title)" -ForegroundColor DarkRed
    }
}

# Datos de TipoServicio
$tiposServicio = @(
    @{ Title = "Topografía" },
    @{ Title = "Geodesia" },
    @{ Title = "Cartografía" },
    @{ Title = "Fotogrametría" }
)

Write-Host "`nInsertando tipos de servicio..." -ForegroundColor Gray
foreach ($tipo in $tiposServicio) {
    try {
        Add-PnPListItem -List "TipoServicio" -Values $tipo | Out-Null
        Write-Host "  + $($tipo.Title)" -ForegroundColor DarkGreen
    } catch {
        Write-Host "  - Error: $($tipo.Title)" -ForegroundColor DarkRed
    }
}

# Datos de ServicioSolicitado
$servicios = @(
    @{ Title = "Relevamiento" },
    @{ Title = "Replanteo" },
    @{ Title = "Control de obra" },
    @{ Title = "Nivelación" },
    @{ Title = "Plano de mensura" }
)

Write-Host "`nInsertando servicios solicitados..." -ForegroundColor Gray
foreach ($servicio in $servicios) {
    try {
        Add-PnPListItem -List "ServicioSolicitado" -Values $servicio | Out-Null
        Write-Host "  + $($servicio.Title)" -ForegroundColor DarkGreen
    } catch {
        Write-Host "  - Error: $($servicio.Title)" -ForegroundColor DarkRed
    }
}

# Datos de ZonaBloque
$zonas = @(
    @{ Title = "Loma Campana"; Zona = "Neuquén" },
    @{ Title = "El Orejano"; Zona = "Neuquén" },
    @{ Title = "Bandurria Sur"; Zona = "Neuquén" },
    @{ Title = "La Amarga Chica"; Zona = "Neuquén" }
)

Write-Host "`nInsertando zonas/bloques..." -ForegroundColor Gray
foreach ($zona in $zonas) {
    try {
        Add-PnPListItem -List "ZonaBloque" -Values $zona | Out-Null
        Write-Host "  + $($zona.Title)" -ForegroundColor DarkGreen
    } catch {
        Write-Host "  - Error: $($zona.Title)" -ForegroundColor DarkRed
    }
}

# Datos de Correos
$correos = @(
    @{ Title = "Borrador creado"; Codigo = "CO001"; From = "noreply@topografia.com"; To = "[Solicitante]"; Subject = "Solicitud [ID] - Borrador creado"; Body = "Estimado/a [NombreDestinatario],<br><br>Se ha creado un borrador de solicitud con ID: [ID].<br><br>Saludos." },
    @{ Title = "Nueva solicitud"; Codigo = "CO002"; From = "noreply@topografia.com"; To = "[Contratistas]"; Subject = "Solicitud [ID] - Nueva solicitud"; Body = "Estimado/a [NombreDestinatario],<br><br>Se ha enviado una nueva solicitud topográfica con ID: [ID].<br><br>Link: [LinkSolicitud]<br><br>Saludos." },
    @{ Title = "Entrega parcial"; Codigo = "CO003"; From = "noreply@topografia.com"; To = "[DataManagement];[Validadores]"; Subject = "Solicitud [ID] - Entrega parcial"; Body = "Estimado/a [NombreDestinatario],<br><br>Se ha realizado una entrega parcial para la solicitud [ID].<br><br>Link: [LinkSolicitud]<br><br>Saludos." },
    @{ Title = "Entrega completa"; Codigo = "CO004"; From = "noreply@topografia.com"; To = "[DataManagement];[Validadores]"; Subject = "Solicitud [ID] - Entrega completa"; Body = "Estimado/a [NombreDestinatario],<br><br>Se ha completado la entrega para la solicitud [ID].<br><br>Link: [LinkSolicitud]<br><br>Saludos." },
    @{ Title = "Informe devuelto"; Codigo = "CO005"; From = "noreply@topografia.com"; To = "[Contratistas]"; Subject = "Solicitud [ID] - Informe devuelto"; Body = "Estimado/a [NombreDestinatario],<br><br>El informe de la solicitud [ID] ha sido devuelto para modificaciones.<br><br>Comentario: [Comentario]<br><br>Link: [LinkSolicitud]<br><br>Saludos." },
    @{ Title = "Nuevo informe cargado"; Codigo = "CO006"; From = "noreply@topografia.com"; To = "[Validadores]"; Subject = "Solicitud [ID] - Nuevo informe cargado"; Body = "Estimado/a [NombreDestinatario],<br><br>Se ha cargado un nuevo informe para la solicitud [ID].<br><br>Link: [LinkSolicitud]<br><br>Saludos." },
    @{ Title = "Solicitud cerrada"; Codigo = "CO007"; From = "noreply@topografia.com"; To = "[Solicitante];[Distribuir]"; Subject = "Solicitud [ID] - Cerrada"; Body = "Estimado/a [NombreDestinatario],<br><br>La solicitud [ID] ha sido cerrada.<br><br>Saludos." },
    @{ Title = "Solicitud anulada"; Codigo = "CO008"; From = "noreply@topografia.com"; To = "[Solicitante]"; Subject = "Solicitud [ID] - Anulada"; Body = "Estimado/a [NombreDestinatario],<br><br>La solicitud [ID] ha sido anulada.<br><br>Saludos." },
    @{ Title = "Informe para validación"; Codigo = "CO009"; From = "noreply@topografia.com"; To = "[Validadores]"; Subject = "Solicitud [ID] - Informe para validación"; Body = "Estimado/a [NombreDestinatario],<br><br>Hay un informe pendiente de validación para la solicitud [ID].<br><br>Link: [LinkSolicitud]<br><br>Saludos." }
)

Write-Host "`nInsertando plantillas de correos..." -ForegroundColor Gray
foreach ($correo in $correos) {
    try {
        Add-PnPListItem -List "Correos" -Values $correo | Out-Null
        Write-Host "  + $($correo.Codigo) - $($correo.Title)" -ForegroundColor DarkGreen
    } catch {
        Write-Host "  - Error: $($correo.Codigo)" -ForegroundColor DarkRed
    }
}

# ============================================================
# RESUMEN FINAL
# ============================================================
Write-Step "PROVISIONING COMPLETADO"
Write-Host "`nResumen:" -ForegroundColor White
Write-Host "  - Sitio: $SiteUrl" -ForegroundColor Gray
Write-Host "  - Grupos creados: $($Grupos.Count)" -ForegroundColor Gray
Write-Host "  - Listas creadas: 7" -ForegroundColor Gray
Write-Host "  - Bibliotecas creadas: $($Bibliotecas.Count)" -ForegroundColor Gray
Write-Host "`n¡Listo! Ahora puedes desplegar el WebPart de Topografía." -ForegroundColor Green

# Desconectar
Disconnect-PnPOnline
