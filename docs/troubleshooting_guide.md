# Troubleshooting & Diagnostics Guide - AI-SOC

## 1. Container Inspection Commands

Check container runtime status:
```bash
docker compose ps
```

View container execution logs:
```bash
docker compose logs -f splunk
docker compose logs -f python-ml
docker compose logs -f redis
```

## 2. Common Issues & Resolutions

### Issue: Splunk Web Interface Unreachable (Port 8000)
- **Cause**: Splunk initial seed configuration indexing in progress.
- **Resolution**: Wait 60-90 seconds for Splunk container first-time initialization. Verify health: `docker exec -it ai_soc_splunk curl http://localhost:8000`

### Issue: Python ML API HEC Connection Warning
- **Cause**: HTTP Event Collector token mismatch or port 8088 not yet listening.
- **Resolution**: Verify `.env` file contains `SPLUNK_HEC_TOKEN=12345678-1234-1234-1234-1234567890ab`.
