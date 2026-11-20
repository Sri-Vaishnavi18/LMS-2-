Set-Location -Path $PSScriptRoot
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  LMS - Starting Desktop Web Portal                     " -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "Opening desktop.html directly in your default browser..." -ForegroundColor Green
Start-Process "$PSScriptRoot\desktop.html"
