#!/bin/bash
# Atomic Red Team Test - T1566 (Phishing Link / Malicious Attachment Execution)
echo "[+] Executing T1566 - Malicious Document Attachment Macro Launch"
curl -s -X POST "http://localhost:8080/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "user": "finance_user",
    "command_line": "winword.exe /x malicious_invoice.doc",
    "process_name": "winword.exe",
    "parent_process_name": "outlook.exe"
  }'
