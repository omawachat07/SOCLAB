#!/bin/bash
# Atomic Red Team Test - T1046 (Network Service Discovery / Port Scan)
echo "[+] Executing T1046 - Network Port Scan & Discovery"
curl -s -X POST "http://localhost:8080/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "user": "recon_bot",
    "dest_ip": "10.0.0.1",
    "dest_port": 445,
    "bytes_out": 500,
    "dns_frequency": 120.0
  }'
