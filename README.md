# AI-Augmented SOC Lab

[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](docker-compose.yml)
[![Splunk](https://img.shields.io/badge/Splunk-Enterprise_9.2-black?logo=splunk&logoColor=white)](splunk/)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](python-ml/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Framework-009688?logo=fastapi&logoColor=white)](python-ml/api.py)
[![MITRE](https://img.shields.io/badge/MITRE-ATT%26CK_Mapped-red)](splunk/lookups/mitre_attack_lookup.csv)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A production-grade, containerized Security Operations Center (SOC) integrating **Splunk Enterprise SIEM**, a **Python 3.12 Machine Learning Engine (FastAPI)**, **Suricata NIDS**, **Zeek NSM**, **Sysmon/Linux Telemetry**, and a **Web SOC Control Portal**.

---

## 🛡️ Architecture Overview

```
                                  +---------------------------------------+
                                  |         Atomic Red Team               |
                                  |    (Attack Simulation Suite)           |
                                  +-------------------+-------------------+
                                                      |
                                                      v
  +-----------------------+               +-----------------------+
  |  Endpoint Telemetry   |               |   Network Telemetry   |
  | (Sysmon / WinEvent /  |               |  (Suricata EVE JSON / |
  |     Linux Syslog)     |               |      Zeek NSM)        |
  +-----------+-----------+               +-----------+-----------+
              |                                       |
              v                                       v
  +---------------------------------------------------------------+
  |                 Splunk Universal Forwarder                    |
  +-------------------------------+-------------------------------+
                                  |
                                  v
  +---------------------------------------------------------------+
  |                      Splunk Enterprise                        |
  |  - Indexes: win_logs, sysmon, nids_zeek, nids_suricata, etc.  |
  |  - 25+ SPL Production Detections & Risk Scoring Engine        |
  |  - 11 Interactive SimpleXML Dashboards                        |
  +---------------+-------------------------------+---------------+
                  |                               ^
     Log Batches  |                               | Anomaly Alerts &
     for Analysis |                               | Risk Scores (HEC)
                  v                               |
  +-----------------------------------------------+---------------+
  |                 Python 3.12 ML Engine & Web Portal            |
  |  - FastAPI REST Server (Port 8080)                            |
  |  - Web SOC Control Portal (Dark mode glassmorphism UI)        |
  |  - Feature Engineering (18+ Behavioral Metrics)               |
  |  - Models: Isolation Forest, One-Class SVM, Autoencoder, RF   |
  |  - Redis Caching & Model Persistence                          |
  +---------------------------------------------------------------+
```

---

## 🚀 Key Features

* **Instant Deployment**: Entire multi-container lab spins up with a single `docker compose up -d` command.
* **Web SOC Command Center**: Dark-mode glassmorphic browser dashboard (`http://localhost:8080`) featuring real-time health telemetry, live ML anomaly score gauge, and one-click attack triggers.
* **Splunk SIEM Core**: Pre-configured with dedicated indexes (`win_logs`, `sysmon`, `nids_zeek`, `nids_suricata`, `ml_anomalies`, `linux_logs`, `risk`), HTTP Event Collector (HEC), and parsing pipelines.
* **25+ Production Detections**: Detection rules covering LSASS memory access, Mimikatz, Kerberoasting, Golden Tickets, Encoded PowerShell, DCSync, Lateral Movement, DNS Tunneling, and Persistence.
* **11 Interactive Splunk Dashboards**: SOC Overview, Executive Posture, Windows Security, Sysmon Telemetry, Linux Syslog, Suricata IDS, Zeek NSM, MITRE Heatmap, Risk Scoring, AI Anomaly Feed, and Threat Hunting Console.
* **AI Machine Learning Engine**: Ensemble containing Isolation Forest, One-Class Support Vector Machine, Multi-Layer Perceptron Autoencoder, and Random Forest classifier.
* **Network & Endpoint Sensors**: Production Sysmon v15 configuration, Linux Rsyslog forwarding, Suricata NIDS signatures, and Zeek NSM JSON scripts.
* **Atomic Red Team Attack Suite**: Scripts mapped to 10 MITRE ATT&CK techniques (T1059, T1003, T1021, T1047, T1053, T1105, T1566, T1078, T1110, T1046).
* **Automated Evaluation Module**: Benchmarks Rule-based SIEM vs. Machine Learning Detection across Accuracy, Precision, Recall, F1-Score, ROC-AUC, and Mean Time to Detect (MTTD).

---

## 📊 Detection Coverage Matrix

| Detection Rule | MITRE Technique | Tactic | Severity | Risk Score |
| :--- | :--- | :--- | :--- | :--- |
| **High Volume Failed Logons** | T1110.001 | Credential Access | High | 75 |
| **Password Spray Attack** | T1110.003 | Credential Access | Critical | 90 |
| **Encoded PowerShell Execution** | T1059.001 | Execution | High | 80 |
| **Suspicious PowerShell Download** | T1059.001 | Execution | High | 85 |
| **LSASS Memory Access** | T1003.001 | Credential Access | Critical | 95 |
| **Mimikatz Keyword Match** | T1003.001 | Credential Access | Critical | 100 |
| **AD DCSync Replication** | T1003.006 | Credential Access | Critical | 95 |
| **Kerberoasting TGS Request** | T1558.003 | Credential Access | High | 85 |
| **Golden Ticket Anomaly** | T1558.001 | Credential Access | Critical | 95 |
| **PsExec Service & Pipe Execution** | T1021.002 | Lateral Movement | High | 85 |
| **SMB Admin Share Remote Access** | T1021.002 | Lateral Movement | Medium | 70 |
| **WMI Remote Process Invocation** | T1047 | Execution | High | 80 |
| **RDP External Session** | T1021.001 | Lateral Movement | Medium | 65 |
| **Scheduled Task Persistence** | T1053.005 | Persistence | High | 75 |
| **Registry Run Keys Modification** | T1547.001 | Persistence | High | 80 |
| **BITS Jobs Background Copy** | T1197 | Persistence | Medium | 70 |
| **New Service Creation** | T1543.003 | Persistence | High | 85 |
| **Multi-Vector Persistence** | T1547 | Persistence | Critical | 90 |
| **C2 Periodic Beaconing** | T1071.001 | Command & Control | High | 85 |
| **DNS Tunneling High Entropy** | T1071.004 | Command & Control | Critical | 90 |
| **Data Exfiltration Volume Spike** | T1041 | Exfiltration | High | 85 |
| **LOLBas Execution (Certutil/Mshta)**| T1218 | Defense Evasion | Critical | 95 |
| **Impossible Travel Geo Anomaly** | T1078 | Initial Access | High | 85 |
| **Privilege Escalation Token** | T1134 | Privilege Escalation| High | 80 |
| **Multi-Host Lateral Movement** | T1021 | Lateral Movement | Critical | 95 |

---

## ⚡ Quickstart Deployment

### 1. Clone Repository
```bash
git clone https://github.com/omawachat07/AI-SOC.git
cd AI-SOC
```

### 2. Start the Stack
```bash
docker compose up -d
```

### 3. Access Lab Portals

| Portal | URL | Credentials / Details |
| :--- | :--- | :--- |
| **Web SOC Control Portal** | `http://localhost:8080` | Interactive Command Center & Attack Simulator |
| **Splunk Enterprise** | `http://localhost:8000` | User: `admin` \| Password: `SOCLabPassword123!` |
| **FastAPI REST API Docs** | `http://localhost:8080/docs` | Interactive OpenAPI Swagger UI |
| **Splunk HEC Ingestion** | `http://localhost:8088` | Pre-configured HEC token in `.env` |

---

## 🧪 Simulating Attacks

### Method 1: Web Interface
Open `http://localhost:8080`, click the **Attack Simulation** tab, and launch techniques directly from your browser.

### Method 2: Shell Scripts
```bash
chmod +x scripts/simulate_attack.sh
./scripts/simulate_attack.sh
```

---

## 📈 Model Performance & Evaluation

Run the automated detection comparison benchmark:
```bash
python tests/evaluator.py
```
This generates comparative performance metrics (Precision, Recall, F1, ROC-AUC, MTTD) and saves a benchmark chart to `docs/benchmark_results.png`.

---

## 📄 License
This project is open-source under the terms of the MIT License.
