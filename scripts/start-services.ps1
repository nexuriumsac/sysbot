param(
    [switch]$SkipDocker
)

$ErrorActionPreference = 'Stop'
Write-Host "🚀 Iniciando stack local de SYST..." -ForegroundColor Cyan

Push-Location (Split-Path $MyInvocation.MyCommand.Path -Parent)
cd ..

function Start-DockerServices {
    Write-Host "📦 Levantando contenedores Docker..." -ForegroundColor Yellow
    docker start syst-postgres qdrant vibrant_poincare | Out-Null
    Start-Sleep -Seconds 5
    docker ps --filter "name=syst-postgres" --filter "name=qdrant" --filter "name=vibrant_poincare"
}

function Start-Backend {
    Write-Host "🟢 Iniciando backend (NestJS)..." -ForegroundColor Yellow
    Start-Process powershell -ArgumentList "-NoExit","-Command","cd sysinfo/apps/backend; pnpm dev" | Out-Null
}

function Start-Frontend {
    Write-Host "🔵 Iniciando frontend (Next.js)..." -ForegroundColor Yellow
    Start-Process powershell -ArgumentList "-NoExit","-Command","cd sysinfo/apps/frontend; npm run dev" | Out-Null
}

function Run-HealthChecks {
    Write-Host "🩺 Ejecutando verificaciones..." -ForegroundColor Yellow
    cd sysinfo/apps/backend
    node check-db.js
    node check-rag-status.js
}

try {
    if (-not $SkipDocker) {
        Start-DockerServices
    } else {
        Write-Host "⏭️  Saltando inicio de Docker (SkipDocker)." -ForegroundColor DarkYellow
    }

    Start-Backend
    Start-Sleep -Seconds 8
    Start-Frontend
    Start-Sleep -Seconds 15
    Run-HealthChecks

    Write-Host "✅ Todo iniciado correctamente" -ForegroundColor Green
    Write-Host "Frontend:  http://localhost:3000"
    Write-Host "Admin:     http://localhost:3000/admin"
    Write-Host "Backend:   http://localhost:3001/api/v1"
}
catch {
    Write-Error "❌ Error iniciando servicios: $_"
    exit 1
}
finally {
    Pop-Location
}
