# Production Deployment Guide - AI-SOC Lab

## 1. Environment Prerequisites

- **Host OS**: Ubuntu 24.04 LTS or Windows WSL2
- **RAM**: Minimum 8GB (16GB recommended)
- **Disk**: 30GB free storage space
- **Software**: Docker Engine v24.0+ & Docker Compose v2.20+

## 2. One-Command Deployment

```bash
git clone https://github.com/your-repo/AI-SOC.git
cd AI-SOC
docker compose up -d
```

## 3. Post-Deployment Verification

1. Access Splunk Web UI: `http://localhost:8000` (Login: `admin` / `SOCLabPassword123!`)
2. Access Web SOC Portal: `http://localhost:8080`
3. Execute Attack Simulation: `./scripts/simulate_attack.sh`
4. Run Performance Evaluation: `python tests/evaluator.py`
