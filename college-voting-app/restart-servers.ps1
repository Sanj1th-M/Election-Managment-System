# =====================================================
# Server Restart Script
# Restarts both backend and frontend servers
# =====================================================

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "College Voting System - Server Restart" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "This script will help you restart both servers to apply security updates.`n" -ForegroundColor Yellow

# Stop existing Node processes on ports 5000 and 5173
Write-Host "Checking for running servers..." -ForegroundColor Yellow

# Find and kill processes on port 5000 (backend)
$backend = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
if ($backend) {
    Write-Host "✓ Found backend server on port 5000 (PID: $backend)" -ForegroundColor Green
    Write-Host "  Stopping backend server..." -ForegroundColor Yellow
    Stop-Process -Id $backend -Force
    Start-Sleep -Seconds 2
    Write-Host "  ✓ Backend server stopped" -ForegroundColor Green
} else {
    Write-Host "✗ No backend server running on port 5000" -ForegroundColor Red
}

# Find and kill processes on port 5173 (frontend)
$frontend = Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
if ($frontend) {
    Write-Host "✓ Found frontend server on port 5173 (PID: $frontend)" -ForegroundColor Green
    Write-Host "  Stopping frontend server..." -ForegroundColor Yellow
    Stop-Process -Id $frontend -Force
    Start-Sleep -Seconds 2
    Write-Host "  ✓ Frontend server stopped" -ForegroundColor Green
} else {
    Write-Host "✗ No frontend server running on port 5173" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "1. Start the backend server:" -ForegroundColor Yellow
Write-Host "   cd backend" -ForegroundColor White
Write-Host "   npm start`n" -ForegroundColor White

Write-Host "2. Start the frontend server (in a new terminal):" -ForegroundColor Yellow
Write-Host "   cd frontend" -ForegroundColor White
Write-Host "   npm run dev`n" -ForegroundColor White

Write-Host "3. Test the application at http://localhost:5173`n" -ForegroundColor Yellow

Write-Host "Server restart preparation complete!`n" -ForegroundColor Green

