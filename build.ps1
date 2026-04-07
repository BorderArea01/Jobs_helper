$ErrorActionPreference = "Stop"

$extensionDir = Join-Path $PSScriptRoot "extension"
$outputDir = Join-Path $PSScriptRoot "dist"
$zipName = "boss-helper-extension.zip"

if (Test-Path $outputDir) {
    Remove-Item -Path $outputDir -Recurse -Force
}

New-Item -ItemType Directory -Path $outputDir | Out-Null

$zipPath = Join-Path $outputDir $zipName

Compress-Archive -Path "$extensionDir\*" -DestinationPath $zipPath -CompressionLevel Optimal

Write-Host "Build completed: $zipPath" -ForegroundColor Green
Write-Host ""
Write-Host "Installation Guide:" -ForegroundColor Yellow
Write-Host "1. Open Chrome browser" -ForegroundColor Cyan
Write-Host "2. Go to chrome://extensions/" -ForegroundColor Cyan
Write-Host "3. Enable Developer mode (top right)" -ForegroundColor Cyan
Write-Host "4. Click Load unpacked" -ForegroundColor Cyan
Write-Host "5. Select the extension folder" -ForegroundColor Cyan
