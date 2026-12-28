Param(
    [int]$Port = 8000,
    [string]$BindHost = "127.0.0.1",
    [switch]$NoBrowser,
    [switch]$RebuildFrontend
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendDir = Join-Path $RepoRoot "backend"
$FrontendDir = Join-Path $RepoRoot "frontend"
$VenvPython = Join-Path $RepoRoot ".venv\Scripts\python.exe"
$PyBin = if (Test-Path $VenvPython) { $VenvPython } else { "python" }

Write-Host "========================================================================" -ForegroundColor Cyan
Write-Host "  NEXUS ENGINE SPATIAL OS v2.0 — LOCAL LAUNCHER" -ForegroundColor Cyan
Write-Host "  URL:       http://$BindHost`:$Port/" -ForegroundColor Green
Write-Host "  Health:    http://$BindHost`:$Port/api/health" -ForegroundColor Gray
Write-Host "  Guide A4:  http://$BindHost`:$Port/guide" -ForegroundColor Gray
Write-Host "========================================================================" -ForegroundColor Cyan

if ($RebuildFrontend -or -not (Test-Path (Join-Path $FrontendDir "dist\index.html"))) {
    Write-Host "[1/2] Building frontend SPA..." -ForegroundColor Yellow
    Push-Location $FrontendDir
    try {
        npm.cmd run build
    } finally {
        Pop-Location
    }
}

if (-not $NoBrowser) {
    Start-Job -ScriptBlock {
        param($url)
        Start-Sleep -Seconds 2
        Start-Process $url
    } -ArgumentList "http://$BindHost`:$Port/" | Out-Null
}

Write-Host "[2/2] Starting FastAPI server on http://$BindHost`:$Port/ ..." -ForegroundColor Green
Push-Location $BackendDir
try {
    & $PyBin -m uvicorn app.main:app --host $BindHost --port $Port
} finally {
    Pop-Location
}
