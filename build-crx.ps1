$ErrorActionPreference = "Stop"

$extensionDir = Join-Path $PSScriptRoot "extension"
$outputDir = Join-Path $PSScriptRoot "dist"
$pemPath = Join-Path $PSScriptRoot "extension.pem"
$crxName = "boss-helper-extension.crx"

if (-not (Test-Path $extensionDir)) {
    Write-Error "Extension directory not found: $extensionDir"
    exit 1
}

if (-not (Test-Path $pemPath)) {
    Write-Error "PEM key file not found: $pemPath"
    Write-Host "Please generate a PEM key first using: npx crx3 $extensionDir" -ForegroundColor Yellow
    exit 1
}

if (-not (Get-Command npx -ErrorAction SilentlyContinue)) {
    Write-Error "npx not found. Please install Node.js first."
    exit 1
}

if (Test-Path $outputDir) {
    Remove-Item -Path $outputDir -Recurse -Force
}

New-Item -ItemType Directory -Path $outputDir | Out-Null

$crxPath = Join-Path $outputDir $crxName

Write-Host "Packing CRX extension..." -ForegroundColor Cyan
npx crx3 $extensionDir --keyPath $pemPath --crxPath $crxPath

if (Test-Path $crxPath) {
    Write-Host "CRX build completed: $crxPath" -ForegroundColor Green
} else {
    Write-Error "Failed to create CRX file"
    exit 1
}

Write-Host ""
Write-Host "Installation Guide:" -ForegroundColor Yellow
Write-Host "1. Open Chrome browser" -ForegroundColor Cyan
Write-Host "2. Go to chrome://extensions/" -ForegroundColor Cyan
Write-Host "3. Enable Developer mode (top right)" -ForegroundColor Cyan
Write-Host "4. Drag and drop the CRX file to install" -ForegroundColor Cyan
