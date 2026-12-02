import math
import re
from typing import Dict, Any, List
import numpy as np
import pandas as pd

class FeatureExtractor:
    """
    Production Feature Engineering Pipeline for SIEM Security Logs & Sensor Telemetry.
    Extracts 18+ behavioral features for ML Anomaly Detection.
    """

    def __init__(self):
        self.known_processes = set(["svchost.exe", "explorer.exe", "chrome.exe", "cmd.exe", "powershell.exe", "lsass.exe", "conhost.exe"])
        self.known_ports = set([80, 443, 53, 389, 88, 445, 135, 3389])

    def calculate_shannon_entropy(self, text: str) -> float:
        """Calculate Shannon entropy for string inputs (e.g. DNS queries, command lines)."""
        if not text:
            return 0.0
        prob = [float(text.count(c)) / len(text) for c in set(text)]
        return -sum(p * math.log2(p) for p in prob)

    def extract_features(self, raw_event: Dict[str, Any]) -> Dict[str, float]:
        """Extract numerical feature vector from raw log payload dictionary."""
        # 1. Login Frequency & Authentication Ratios
        login_freq = float(raw_event.get("login_frequency", 1.0))
        failed_logins = float(raw_event.get("failed_logins", 0.0))
        successful_logins = float(raw_event.get("successful_logins", 1.0))
        total_auth_attempts = max(failed_logins + successful_logins, 1.0)

        failed_login_ratio = failed_logins / total_auth_attempts
        successful_login_ratio = successful_logins / total_auth_attempts
        auth_ratio = successful_logins / max(failed_logins, 1.0)

        # 2. Temporal & User Baseline Features
        hour_of_day = float(raw_event.get("hour_of_day", 12.0))
        user_baseline_dev = float(raw_event.get("user_baseline_deviation", 0.0))
        user_str = str(raw_event.get("user", "anonymous"))
        user_entropy = self.calculate_shannon_entropy(user_str)

        # 3. Process Execution & Command Line Metrics
        cmdline = str(raw_event.get("command_line", raw_event.get("process_commandline", "")))
        cmd_length = float(len(cmdline))
        
        # Check for encoded powershell regex pattern (-e, -en, -enc, -encodedcommand)
        is_encoded_ps = 1.0 if re.search(r"(?i)-e(n(c(odedcommand)?)?)?\s+[A-Za-z0-9+/=]{16,}", cmdline) else 0.0

        proc_name = str(raw_event.get("process_name", "")).lower()
        parent_proc_name = str(raw_event.get("parent_process_name", "")).lower()

        parent_proc_hash = float(hash(parent_proc_name) % 1000) / 1000.0
        child_proc_hash = float(hash(proc_name) % 1000) / 1000.0
        process_tree_depth = float(raw_event.get("process_tree_depth", 1.0))
        rare_process = 0.0 if proc_name in self.known_processes else 1.0

        # 4. Network Telemetry Features
        dest_ip = str(raw_event.get("dest_ip", raw_event.get("dest", "127.0.0.1")))
        dest_entropy = self.calculate_shannon_entropy(dest_ip)
        dest_ip_freq = float(raw_event.get("dest_ip_frequency", 1.0))

        network_bytes = float(raw_event.get("bytes_out", raw_event.get("bytes", 0.0)))
        port = float(raw_event.get("dest_port", 80.0))
        protocol_str = str(raw_event.get("protocol", "tcp")).lower()
        protocol_code = 1.0 if protocol_str == "tcp" else (2.0 if protocol_str == "udp" else 3.0)

        # 5. DNS Features
        dns_query = str(raw_event.get("dns_query", raw_event.get("query", "")))
        dns_freq = float(raw_event.get("dns_frequency", 1.0))

        feature_dict = {
            "login_frequency": login_freq,
            "failed_login_ratio": failed_login_ratio,
            "successful_login_ratio": successful_login_ratio,
            "hour_of_day": hour_of_day,
            "user_baseline_deviation": user_baseline_dev,
            "command_length": cmd_length,
            "encoded_powershell": is_encoded_ps,
            "parent_process": parent_proc_hash,
            "child_process": child_proc_hash,
            "process_tree_depth": process_tree_depth,
            "destination_entropy": dest_entropy,
            "network_bytes": network_bytes,
            "ports": port,
            "protocol": protocol_code,
            "dns_frequency": dns_freq,
            "rare_process_execution": rare_process,
            "authentication_ratio": auth_ratio,
            "user_entropy": user_entropy,
            "destination_ip_frequency": dest_ip_freq
        }

        return feature_dict

    def transform_dataframe(self, events: List[Dict[str, Any]]) -> pd.DataFrame:
        """Transform a list of raw event dicts into a clean Pandas DataFrame."""
        extracted = [self.extract_features(e) for e in events]
        return pd.DataFrame(extracted)
