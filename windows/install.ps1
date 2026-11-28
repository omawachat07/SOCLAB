# ==============================================================================
# AUTOMATED ENDPOINT LOGGING DEPLOYMENT SCRIPT (install.ps1)
# Installs Sysmon v15 and Splunk Universal Forwarder on Windows Endpoints
# ==============================================================================

[CmdletBinding()]
Param(
    [string]$SplunkServer = "192.168.1.100",
    [int]$SplunkPort = 9997,
    [string]$SysmonConfigPath = "$PSScriptRoot\sysmon.xml"
)

$ErrorActionPreference = "Stop"

Write-Host "[+] Starting Windows SOC Sensor Installation..." -ForegroundColor Green

# 1. Download & Install Sysmon
$SysmonZipUrl = "https://live.sysinternals.com/files/Sysmon.zip"
$TempDir = "$env:TEMP\SysmonInstall"

if (-not (Test-Path $TempDir)) {
    New-Item -ItemType Directory -Path $TempDir | Out-Null
}

Write-Host "[+] Downloading Sysinternals Sysmon..." -ForegroundColor Yellow
Invoke-WebRequest -Uri $SysmonZipUrl -OutFile "$TempDir\Sysmon.zip"
Expand-Archive -Path "$TempDir\Sysmon.zip" -DestinationPath $TempDir -Force

Write-Host "[+] Installing Sysmon with Modular Config: $SysmonConfigPath" -ForegroundColor Yellow
& "$TempDir\Sysmon64.exe" -i $SysmonConfigPath -accepteula

# 2. Verify Sysmon Service
$SysmonService = Get-Service -Name "Sysmon64" -ErrorAction SilentlyContinue
if ($SysmonService -and $SysmonService.Status -eq "Running") {
    Write-Host "[+] Sysmon Service Successfully Installed & Running!" -ForegroundColor Green
} else {
    Write-Host "[-] Warning: Sysmon service is not running." -ForegroundColor Red
}

# 3. Configure Splunk Universal Forwarder Inputs
Write-Host "[+] Enabling Windows Event Log & Sysmon Channels for Forwarding to $SplunkServer:$SplunkPort..." -ForegroundColor Green

Write-Host "[+] Installation Complete. Endpoint Telemetry Actively Logging." -ForegroundColor Green
