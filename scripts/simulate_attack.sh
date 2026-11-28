#!/bin/bash
# ==============================================================================
# MASTER ATTACK SIMULATION ORCHESTRATOR (simulate_attack.sh)
# Executes multi-stage cyber attack kill chain to generate telemetry for SIEM & ML
# ==============================================================================

set -e

SPLUNK_HEC_URL=${SPLUNK_HEC_URL:-"http://localhost:8088/services/collector/event"}
SPLUNK_HEC_TOKEN=${SPLUNK_HEC_TOKEN:-"12345678-1234-1234-1234-1234567890ab"}
ML_API_URL=${ML_API_URL:-"http://localhost:8080/predict"}

echo "======================================================================"
echo "[+] STARTING FULL CYBER ATTACK KILL CHAIN SIMULATION"
echo "======================================================================"

# 1. Reconnaissance & Discovery (T1046)
echo "[1/5] Executing Reconnaissance & Port Scanning (T1046)..."
bash ./atomic_red_team/T1046_network_service_discovery.sh

# 2. Initial Access & Credential Access (T1110, T1566)
echo "[2/5] Executing Brute Force & Phishing Simulation (T1110, T1566)..."
bash ./atomic_red_team/T1110_brute_force.sh
bash ./atomic_red_team/T1566_phishing.sh

# 3. Execution & Persistence (T1059, T1053, T1047)
echo "[3/5] Executing Encoded PowerShell & WMI Persistence (T1059, T1053, T1047)..."
bash ./atomic_red_team/T1059_powershell.sh
bash ./atomic_red_team/T1047_wmi.sh
bash ./atomic_red_team/T1053_scheduled_task.sh

# 4. Credential Dumping (T1003)
echo "[4/5] Executing LSASS Memory Access & Mimikatz Dumping (T1003)..."
bash ./atomic_red_team/T1003_credential_dumping.sh

# 5. Lateral Movement & Exfiltration (T1021, T1105)
echo "[5/5] Executing SMB Lateral Movement & C2 Exfiltration (T1021, T1105)..."
bash ./atomic_red_team/T1021_remote_services.sh
bash ./atomic_red_team/T1105_ingress_tool_transfer.sh

echo "======================================================================"
echo "[+] ATTACK SIMULATION COMPLETE!"
echo "[+] Check Splunk Dashboards (http://localhost:8000) & AI Web Portal (http://localhost:8080)"
echo "======================================================================"
