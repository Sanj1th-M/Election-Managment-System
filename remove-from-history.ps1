# Script to remove unwanted files from Git history
# Run this from the Git repository root: Election-Managment-System

$filesToRemove = @(
    "college-voting-app/lint-frontend.json",
    "college-voting-app/lint-backend.json",
    "college-voting-app/lint_results_new.txt",
    "college-voting-app/lint_error.log",
    "college-voting-app/scan-output.txt",
    "college-voting-app/restart-servers.ps1"
)

Write-Host "Starting Git history cleanup..." -ForegroundColor Cyan
Write-Host "Files to remove:" -ForegroundColor Yellow
$filesToRemove | ForEach-Object { Write-Host "  - $_" -ForegroundColor Gray }

# Set environment variable to suppress warning
$env:FILTER_BRANCH_SQUELCH_WARNING = "1"

# Build the git rm command
$gitRmCommand = "git rm --cached --ignore-unmatch " + ($filesToRemove -join " ")

Write-Host "`nRunning git filter-branch (this may take a few minutes)..." -ForegroundColor Cyan

# Run filter-branch
git filter-branch --force --index-filter $gitRmCommand --prune-empty --tag-name-filter cat -- --all

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✓ Successfully removed files from Git history!" -ForegroundColor Green
    
    Write-Host "`nCleaning up references and running garbage collection..." -ForegroundColor Cyan
    
    # Clean up
    git for-each-ref --format="delete %(refname)" refs/original | git update-ref --stdin
    git reflog expire --expire=now --all
    git gc --prune=now --aggressive
    
    Write-Host "`n✓ Cleanup complete!" -ForegroundColor Green
    Write-Host "`n" + "="*60 -ForegroundColor Cyan
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "="*60 -ForegroundColor Cyan
    Write-Host "1. Verify files are removed:" -ForegroundColor White
    Write-Host "   git log --all --full-history -- college-voting-app/lint-frontend.json" -ForegroundColor Gray
    Write-Host ""
    Write-Host "2. Check repository size:" -ForegroundColor White
    Write-Host "   git count-objects -vH" -ForegroundColor Gray
    Write-Host ""
    Write-Host "3. Force push to remote (⚠️  DESTRUCTIVE):" -ForegroundColor White  
    Write-Host "   git push origin --force --all" -ForegroundColor Red
    Write-Host "   git push origin --force --tags" -ForegroundColor Red
    Write-Host ""
    Write-Host "⚠️  WARNING: Force push will rewrite history on the remote!" -ForegroundColor Red
    Write-Host "   Team members will need to re-clone the repository." -ForegroundColor Red
    Write-Host "="*60 -ForegroundColor Cyan
}
else {
    Write-Host "`n✗ Error occurred during filter-branch" -ForegroundColor Red
    Write-Host "Exit code: $LASTEXITCODE" -ForegroundColor Red
}
