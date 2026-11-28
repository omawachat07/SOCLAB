#!/bin/bash
# Atomic Red Team Test - T1021.002 (SMB Lateral Movement / PsExec)
echo "[+] Executing T1021.002 - SMB Admin Share & PsExec Remote Execution"
curl -s -X POST "http://localhost:8080/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "user": "domain_admin",
    "command_line": "C:\\Windows\\PSEXESVC.exe",
    "process_name": "psexesvc.exe",
    "parent_process_name": "services.exe",
    "dest_port": 445,
    "bytes_out": 250000
  }'
