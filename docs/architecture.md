# System Architecture Guide - AI-SOC Lab

## 1. Core Component Breakdown

The **AI-SOC** laboratory is structured into three primary operational layers:

```
  +-------------------------------------------------------------------+
  |                      TELEMETRY INGESTION LAYER                    |
  |  - Windows Security & Sysmon v15 Operational Logs                 |
  |  - Linux Auth & Auditd Logs                                       |
  |  - Network IDS/NSM Sensors (Suricata 6.0 EVE JSON & Zeek 6.0)     |
  +---------------------------------+---------------------------------+
                                    |
                                    v
  +-------------------------------------------------------------------+
  |                      SIEM & CORRELATION LAYER                     |
  |  - Splunk Enterprise SIEM (Port 8000 / API 8089)                  |
  |  - Splunk Universal Forwarder (Port 9997)                          |
  |  - HTTP Event Collector HEC Token Listener (Port 8088)            |
  |  - 25+ Production SPL Saved Detections & Risk Score Engine        |
  +---------------------------------+---------------------------------+
                                    |
                                    v
  +-------------------------------------------------------------------+
  |                   AI MACHINE LEARNING ENGINE                      |
  |  - Python 3.12 FastAPI Server (Port 8080)                         |
  |  - 18+ Feature Extractor Pipeline (login, entropy, bytes, etc.)   |
  |  - Models: Isolation Forest, One-Class SVM, Autoencoder, RF       |
  |  - Redis Cache & Web Control Portal Interface                     |
  +-------------------------------------------------------------------+
```

## 2. Ingestion & Port Allocation

| Service Component | Internal Port | Host Port | Protocol | Usage / Purpose |
|-------------------|---------------|-----------|----------|-----------------|
| Splunk Web UI | 8000 | 8000 | TCP | SIEM Dashboard Access |
| Splunk API | 8089 | 8089 | TCP | REST Management |
| Splunk HEC | 8088 | 8088 | TCP | ML Anomaly Alert Ingestion |
| Splunk Forwarder | 9997 | 9997 | TCP | Log Agent Forwarding |
| Syslog Receiver | 514 | 514 | TCP/UDP | Linux Log Ingestion |
| Python ML API | 8080 | 8080 | TCP | ML Inference & Web SOC Portal |
| Redis Cache | 6379 | 6379 | TCP | Feature & State Caching |
