# FRIGL Windows Uninstaller Script
$ErrorActionPreference = "Stop"

$InstallDir = Join-Path $env:LOCALAPPDATA "FRIGL"
$PluginFile = Join-Path $env:LOCALAPPDATA "Roblox\Plugins\FRIGL.rbxmx"

if (Test-Path $PluginFile) {
  Remove-Item -Force $PluginFile
  Write-Host "Removed FRIGL plugin from Roblox Studio Plugins folder."
}

if (Test-Path $InstallDir) {
  Remove-Item -Recurse -Force $InstallDir
  Write-Host "Removed FRIGL companion directory at $InstallDir."
}

Write-Host "Note: Existing AI client config backups (.frigl-*.bak) were preserved so you can inspect or restore them anytime."
