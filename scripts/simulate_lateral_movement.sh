#!/bin/bash
# ==============================================================================
# LATERAL MOVEMENT SIMULATION SCRIPT (simulate_lateral_movement.sh)
# Targets T1021, T1047 & T1003 across Windows enterprise workstations
# ==============================================================================

echo "[+] Simulating Lateral Movement via PsExec, SMB & WMI..."
bash ./atomic_red_team/T1021_remote_services.sh
bash ./atomic_red_team/T1047_wmi.sh
echo "[+] Lateral Movement Simulation Finished."
