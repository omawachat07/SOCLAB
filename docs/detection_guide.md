# Detection Engineering & SPL Reference Guide

This document catalogs the 25+ production SPL detections configured in `splunk/configs/savedsearches.conf`.

| Detection Rule Name | MITRE ID | Tactic | Risk Score | Severity |
|---------------------|----------|--------|------------|----------|
| Brute Force - High Volume Failed Logons | T1110.001 | Credential Access | 75 | High |
| Password Spray Attack | T1110.003 | Credential Access | 90 | Critical |
| Encoded PowerShell Command Execution | T1059.001 | Execution | 80 | High |
| Credential Dumping - LSASS Process Access | T1003.001 | Credential Access | 95 | Critical |
| Mimikatz Process or Command Keyword Match | T1003.001 | Credential Access | 100 | Critical |
| Active Directory DCSync Replication Request | T1003.006 | Credential Access | 95 | Critical |
| Kerberoasting TGS Request High Ticket Volume | T1558.003 | Credential Access | 85 | High |
| Golden Ticket - Invalid TGT Anomaly | T1558.001 | Credential Access | 95 | Critical |
| PsExec Execution via Sysmon Service / Pipe | T1021.002 | Lateral Movement | 85 | High |
| SMB Admin Share Remote Connection | T1021.002 | Lateral Movement | 70 | Medium |
| WMI Remote Process Invocation | T1047 | Execution | 80 | High |
| RDP Remote Desktop Session External | T1021.001 | Lateral Movement | 65 | Medium |
| Scheduled Task Creation for Persistence | T1053.005 | Persistence | 75 | High |
| Registry Run Keys Modification | T1547.001 | Persistence | 80 | High |
| BITS Jobs Background Copy Execution | T1197 | Persistence | 70 | Medium |
| New Service Created in System | T1543.003 | Persistence | 85 | High |
| Network C2 Beaconing Periodic Intervals | T1071.001 | Command & Control | 85 | High |
| DNS Tunneling High Entropy Subdomains | T1071.004 | Command & Control | 90 | Critical |
| Data Exfiltration Outbound Volume Spike | T1041 | Exfiltration | 85 | High |
| LOLBas Execution - Certutil / Mshta | T1218 | Defense Evasion | 95 | Critical |
| Impossible Travel Geographically Distant | T1078 | Initial Access | 85 | High |
