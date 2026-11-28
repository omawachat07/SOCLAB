#!/bin/bash
# Atomic Red Team Test - T1078 (Valid Accounts / Geographically Distant Login)
echo "[+] Executing T1078 - Valid Accounts / Impossible Travel Simulation"
curl -s -X POST "http://localhost:8080/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "user": "remote_employee",
    "login_frequency": 45.0,
    "failed_logins": 0.0,
    "successful_logins": 12.0,
    "hour_of_day": 3.0,
    "user_baseline_deviation": 0.95,
    "dest_ip": "185.220.101.5"
  }'
