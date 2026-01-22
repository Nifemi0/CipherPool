# CipherPool Local Build & Simulation Script

Write-Host "🚀 Starting CipherPool Local Environment Build..." -ForegroundColor Cyan

# 1. Build Contracts
Write-Host "📦 Building Rust Contracts (FHE-optimized)..."
Set-Location .\contracts
cargo build --release
if ($LASTEXITCODE -ne 0) { Write-Error "Contract build failed"; exit }
Set-Location ..

# 2. Setup Backend
Write-Host "⚙️  Installing Orchestrator Dependencies..."
Set-Location .\backend
npm install
Set-Location ..

# 3. Setup Frontend
Write-Host "💻 Preparing Frontend Dashboard..."
Set-Location .\frontend
npm install
Set-Location ..

Write-Host "✅ Environment Ready!" -ForegroundColor Green
Write-Host "-------------------------------------------"
Write-Host "To start the local simulator: docker-compose up"
Write-Host "To start the dashboard: cd frontend; npm run dev"
Write-Host "To run backend tests: cd backend; npm test"
Write-Host "-------------------------------------------"
