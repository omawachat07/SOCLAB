#!/bin/bash
# Atomic Red Team Test - T1003.001 (Credential Dumping LSASS / Mimikatz)
echo "[+] Executing T1003.001 - LSASS Process Memory Dump & Mimikatz"
curl -s -X POST "http://localhost:8080/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "user": "SYSTEM",
    "command_line": "mimikatz.exe sekurlsa::logonpasswords exit",
    "process_name": "mimikatz.exe",
    "parent_process_name": "cmd.exe",
    "user_baseline_deviation": 0.85,
    "login_frequency": 25.0
  }'
