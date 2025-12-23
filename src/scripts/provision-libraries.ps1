# ============================================================
# Script para crear solo las bibliotecas de documentos
# ============================================================
param(
    [string]$SiteUrl = "https://raonadev.sharepoint.com/sites/demo-escorial/topografia"
)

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

Write-Host "Conectando a SharePoint: $SiteUrl" -ForegroundColor Cyan
Connect-PnPOnline -Url $SiteUrl -Interactive

Write-Host "`nCreando bibliotecas de documentos..." -ForegroundColor Cyan

foreach ($biblioteca in $Bibliotecas) {
    try {
        $existingLib = Get-PnPList -Identity $biblioteca.Name -ErrorAction SilentlyContinue
        if ($existingLib) {
            Write-Host "⚠ Biblioteca '$($biblioteca.Name)' ya existe" -ForegroundColor Yellow
        } else {
            New-PnPList -Title $biblioteca.Name -Template DocumentLibrary -Description $biblioteca.Description
            Write-Host "✓ Biblioteca '$($biblioteca.Name)' creada" -ForegroundColor Green
        }
    } catch {
        Write-Host "✗ Error creando biblioteca '$($biblioteca.Name)': $_" -ForegroundColor Red
    }
}

Disconnect-PnPOnline
Write-Host "`n¡Bibliotecas creadas!" -ForegroundColor Green
