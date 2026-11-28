#!/bin/bash
# ==============================================================================
# PHISHING ATTACK SIMULATION SCRIPT (simulate_phishing.sh)
# Targets T1566 & T1059 via simulated malicious email attachment & download cradle
# ==============================================================================

echo "[+] Simulating Initial Access via Phishing Attachment (T1566)..."
bash ./atomic_red_team/T1566_phishing.sh
bash ./atomic_red_team/T1059_powershell.sh
echo "[+] Phishing Simulation Finished."
