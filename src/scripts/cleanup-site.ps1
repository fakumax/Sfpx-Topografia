# ============================================================
# Script para limpiar/eliminar todas las listas y bibliotecas
# ¡CUIDADO! Este script elimina datos permanentemente
# ============================================================
param(
    [string]$SiteUrl = "https://raonadev.sharepoint.com/sites/demo-escorial/topografia",
    [switch]$Force
)

$Listas = @(
    "Historial Solicitudes",
    "Solicitudes",
    "Correos",
    "Sector",
    "ServicioSolicitado",
    "TipoServicio",
    "ZonaBloque"
)

$Bibliotecas = @(
    "InformesSolicitudesEjecucionDeProyectos",
    "InformesSolicitudesGeologia",
    "InformesSolicitudesIngenieria",
    "InformesSolicitudesMedioAmbiente",
    "InformesSolicitudesMidstreamGas",
    "InformesSolicitudesMidstreamOil",
    "InformesSolicitudesObras",
    "InformesSolicitudesOtro",
    "InformesSolicitudesProyectos",
    "InformesSolicitudesServiciosAuxiliares"
)

$Grupos = @(
    "Administrador",
    "Contratista",
    "Data Management",
    "Inspector de Contratos",
    "Solicitante",
    "Validador",
    "Visualizador",
    "Sistema Gabinetes"
)

if (-not $Force) {
    Write-Host "⚠️  ADVERTENCIA: Este script eliminará TODAS las listas, bibliotecas y grupos del sitio." -ForegroundColor Red
    Write-Host "   Sitio: $SiteUrl" -ForegroundColor Yellow
    Write-Host ""
    $confirm = Read-Host "¿Estás seguro? Escribe 'SI' para continuar"
    if ($confirm -ne "SI") {
        Write-Host "Operación cancelada." -ForegroundColor Yellow
        exit
    }
}

Write-Host "`nConectando a SharePoint: $SiteUrl" -ForegroundColor Cyan
Connect-PnPOnline -Url $SiteUrl -Interactive

# Eliminar listas
Write-Host "`nEliminando listas..." -ForegroundColor Cyan
foreach ($lista in $Listas) {
    try {
        $existingList = Get-PnPList -Identity $lista -ErrorAction SilentlyContinue
        if ($existingList) {
            Remove-PnPList -Identity $lista -Force
            Write-Host "✓ Lista '$lista' eliminada" -ForegroundColor Green
        } else {
            Write-Host "⚠ Lista '$lista' no existe" -ForegroundColor Yellow
        }
    } catch {
        Write-Host "✗ Error eliminando lista '$lista': $_" -ForegroundColor Red
    }
}

# Eliminar bibliotecas
Write-Host "`nEliminando bibliotecas..." -ForegroundColor Cyan
foreach ($biblioteca in $Bibliotecas) {
    try {
        $existingLib = Get-PnPList -Identity $biblioteca -ErrorAction SilentlyContinue
        if ($existingLib) {
            Remove-PnPList -Identity $biblioteca -Force
            Write-Host "✓ Biblioteca '$biblioteca' eliminada" -ForegroundColor Green
        } else {
            Write-Host "⚠ Biblioteca '$biblioteca' no existe" -ForegroundColor Yellow
        }
    } catch {
        Write-Host "✗ Error eliminando biblioteca '$biblioteca': $_" -ForegroundColor Red
    }
}

# Eliminar grupos
Write-Host "`nEliminando grupos..." -ForegroundColor Cyan
foreach ($grupo in $Grupos) {
    try {
        $existingGroup = Get-PnPGroup -Identity $grupo -ErrorAction SilentlyContinue
        if ($existingGroup) {
            Remove-PnPGroup -Identity $grupo -Force
            Write-Host "✓ Grupo '$grupo' eliminado" -ForegroundColor Green
        } else {
            Write-Host "⚠ Grupo '$grupo' no existe" -ForegroundColor Yellow
        }
    } catch {
        Write-Host "✗ Error eliminando grupo '$grupo': $_" -ForegroundColor Red
    }
}

Disconnect-PnPOnline
Write-Host "`n¡Limpieza completada!" -ForegroundColor Green
