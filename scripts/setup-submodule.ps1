# PowerShell script: Setup MemEcho SDK as git submodule

$ErrorActionPreference = "Stop"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Setting up MemEcho SDK git submodule..." -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan

# Check if git repository is initialized
if (-not (Test-Path ".git")) {
    Write-Host "Warning: Git repository not initialized" -ForegroundColor Yellow
    Write-Host "Initializing git repository..." -ForegroundColor Yellow
    git init
    Write-Host "Git repository initialized" -ForegroundColor Green
}

$submodulePath = "packages/memecho-sdk"
$submoduleUrl = "https://github.com/KristoffLiu/memecho-sdk.git"

# Check if submodule directory exists and is not empty
if ((Test-Path $submodulePath) -and ((Get-ChildItem $submodulePath -ErrorAction SilentlyContinue | Measure-Object).Count -gt 0)) {
    # Check if it's a valid git repository
    if (Test-Path "$submodulePath/.git") {
        Write-Host "Submodule already exists: $submodulePath" -ForegroundColor Green
        Write-Host "Updating submodule..." -ForegroundColor Yellow
        git submodule update --init --recursive $submodulePath
        if ($LASTEXITCODE -eq 0) {
            Write-Host "Submodule updated successfully" -ForegroundColor Green
        } else {
            Write-Host "Submodule update failed" -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host "Directory exists but is not a valid git repository, reinitializing..." -ForegroundColor Yellow
        Remove-Item -Recurse -Force $submodulePath -ErrorAction SilentlyContinue
        git submodule add $submoduleUrl $submodulePath
        git submodule update --init --recursive $submodulePath
        Write-Host "Submodule added successfully" -ForegroundColor Green
    }
} elseif (Test-Path ".gitmodules") {
    Write-Host ".gitmodules file exists, initializing submodule..." -ForegroundColor Yellow
    # Try to initialize all submodules first
    git submodule init
    # Then update the specific submodule
    git submodule update --init --recursive $submodulePath
    if ($LASTEXITCODE -ne 0) {
        # If failed, try to add directly
        Write-Host "Initialization failed, trying to add submodule directly..." -ForegroundColor Yellow
        if (Test-Path $submodulePath) {
            Remove-Item -Recurse -Force $submodulePath -ErrorAction SilentlyContinue
        }
        git submodule add $submoduleUrl $submodulePath
        git submodule update --init --recursive $submodulePath
    }
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Submodule initialized successfully" -ForegroundColor Green
    } else {
        Write-Host "Submodule initialization failed. Please check network connection and git configuration" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "Adding new submodule..." -ForegroundColor Yellow
    git submodule add $submoduleUrl $submodulePath
    git submodule update --init --recursive $submodulePath
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Submodule added successfully" -ForegroundColor Green
    } else {
        Write-Host "Submodule add failed" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Submodule setup completed!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Run: pnpm install"
Write-Host "2. To update SDK: pnpm update:submodule"
Write-Host ""
