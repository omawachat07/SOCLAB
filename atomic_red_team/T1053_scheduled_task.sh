#!/bin/bash
# Atomic Red Team Test - T1053.005 (Scheduled Task Creation)
echo "[+] Executing T1053.005 - Persistence via Scheduled Task"
curl -s -X POST "http://localhost:8080/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "user": "attacker",
    "command_line": "schtasks /create /tn Updates /tr C:\\Users\\Public\\backdoor.exe /sc daily /st 09:00",
    "process_name": "schtasks.exe",
    "parent_process_name": "cmd.exe"
  }'
