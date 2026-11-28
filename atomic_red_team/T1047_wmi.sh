#!/bin/bash
# Atomic Red Team Test - T1047 (WMI Remote Process Invocation)
echo "[+] Executing T1047 - WMI Execution Call"
curl -s -X POST "http://localhost:8080/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "user": "sysadmin",
    "command_line": "wmic process call create powershell.exe",
    "process_name": "wmic.exe",
    "parent_process_name": "wmiprvse.exe"
  }'
