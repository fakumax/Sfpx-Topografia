# ============================================================
# Script para crear solo los grupos de SharePoint
# ============================================================
param(
    [string]$SiteUrl = "https://raonadev.sharepoint.com/sites/demo-escorial/topografia"
)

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

Write-Host "Conectando a SharePoint: $SiteUrl" -ForegroundColor Cyan
Connect-PnPOnline -Url $SiteUrl -Interactive

Write-Host "`nCreando grupos..." -ForegroundColor Cyan

foreach ($grupo in $Grupos) {
    try {
        $existingGroup = Get-PnPGroup -Identity $grupo.Name -ErrorAction SilentlyContinue
        if ($existingGroup) {
            Write-Host "⚠ Grupo '$($grupo.Name)' ya existe" -ForegroundColor Yellow
        } else {
            New-PnPGroup -Title $grupo.Name -Description $grupo.Description
            Write-Host "✓ Grupo '$($grupo.Name)' creado" -ForegroundColor Green
        }
    } catch {
        Write-Host "✗ Error creando grupo '$($grupo.Name)': $_" -ForegroundColor Red
    }
}

Disconnect-PnPOnline
Write-Host "`n¡Grupos creados!" -ForegroundColor Green
