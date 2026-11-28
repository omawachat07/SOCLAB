#!/bin/bash
# Atomic Red Team Test - T1110 (Brute Force Password Guessing)
echo "[+] Executing T1110 - High Volume Failed Logons (Password Guessing)"
curl -s -X POST "http://localhost:8080/predict" \
  -H "Content-Type: application/json" \
  -d '{
    "user": "administrator",
    "failed_logins": 50.0,
    "successful_logins": 0.0,
    "login_frequency": 60.0,
    "user_baseline_deviation": 0.90
  }'
