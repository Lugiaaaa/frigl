# FRIGL Windows Development Installer Script
# Installs the companion source/build and copies FRIGL.rbxmx directly into Roblox Studio's Plugins folder.
$ErrorActionPreference = "Stop"

$InstallDir = Join-Path $env:LOCALAPPDATA "FRIGL"
$PluginsDir = Join-Path $env:LOCALAPPDATA "Roblox\Plugins"

Write-Host "Installing FRIGL Companion to $InstallDir..."
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
Copy-Item -Recurse -Force ".\companion", ".\shared" $InstallDir

Write-Host "Checking Roblox Studio Plugins directory..."
if (!(Test-Path $PluginsDir)) {
  New-Item -ItemType Directory -Force -Path $PluginsDir | Out-Null
}

if (Test-Path ".\FRIGL.rbxmx") {
  Copy-Item -Force ".\FRIGL.rbxmx" (Join-Path $PluginsDir "FRIGL.rbxmx")
  Write-Host "Installed FRIGL.rbxmx into $PluginsDir (no Rojo needed)."
} else {
  Write-Host "Download FRIGL.rbxmx directly from the FRIGL Download page and copy it into $PluginsDir"
}

Write-Host "Next steps:"
Write-Host "1. Open PowerShell in $InstallDir\companion and run: npm run build && npm start"
Write-Host "2. Open Roblox Studio -> Game Settings -> Security -> Allow HTTP Requests."
Write-Host "3. Works on free Roblox accounts and free AI tiers (Claude Desktop Free, OpenCode + Ollama, Cline)."
