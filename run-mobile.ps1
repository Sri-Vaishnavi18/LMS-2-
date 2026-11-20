Set-Location -Path $PSScriptRoot
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  LMS - Starting Mobile View Container                  " -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "Opening mobile.html directly in your default browser..." -ForegroundColor Green
Start-Process "$PSScriptRoot\mobile.html"
