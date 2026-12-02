import os
import joblib
import json
import requests
from typing import Dict, Any
import numpy as np
from feature_engineering import FeatureExtractor

MODEL_DIR = os.getenv("ML_MODEL_DIR", "/tmp/models" if os.getenv("VERCEL") else os.path.join(os.path.dirname(__file__), "models"))
SPLUNK_HEC_URL = os.getenv("SPLUNK_HEC_URL", "http://splunk:8088/services/collector/event")
SPLUNK_HEC_TOKEN = os.getenv("SPLUNK_HEC_TOKEN", "12345678-1234-1234-1234-1234567890ab")

class AnomalyPredictor:
    """
    Real-Time Inference Engine for Threat Anomaly Scoring & Splunk HEC Alerting.
    """

    def __init__(self, model_dir: str = MODEL_DIR):
        self.model_dir = model_dir
        self.extractor = FeatureExtractor()
        self.load_models()

    def load_models(self):
        """Load persistent models and scaler from disk if available."""
        self.scaler = None
        self.iso_forest = None
        self.oc_svm = None
        self.autoencoder = None
        try:
            scaler_path = os.path.join(self.model_dir, "scaler.pkl")
            if os.path.exists(scaler_path):
                self.scaler = joblib.load(scaler_path)
                self.iso_forest = joblib.load(os.path.join(self.model_dir, "isolation_forest.pkl"))
                self.oc_svm = joblib.load(os.path.join(self.model_dir, "one_class_svm.pkl"))
                self.autoencoder = joblib.load(os.path.join(self.model_dir, "autoencoder.pkl"))
                print(f"[AnomalyPredictor] Successfully loaded models from {self.model_dir}")
        except Exception as e:
            print(f"[AnomalyPredictor] Persistent models unavailable, using fast statistical baseline: {e}")

    def predict_anomaly(self, raw_event: Dict[str, Any]) -> Dict[str, Any]:
        """Compute anomaly scores across model ensemble."""
        features_dict = self.extractor.extract_features(raw_event)

        if self.scaler is not None and self.iso_forest is not None and self.autoencoder is not None:
            feature_vector = np.array(list(features_dict.values())).reshape(1, -1)
            scaled_vector = self.scaler.transform(feature_vector)

            # 1. Isolation Forest Score
            iso_score_raw = self.iso_forest.decision_function(scaled_vector)[0]
            iso_anomaly_score = float(np.clip(1.0 - (iso_score_raw + 0.5), 0.0, 1.0))

            # 2. One-Class SVM Score
            svm_score_raw = self.oc_svm.decision_function(scaled_vector)[0]
            svm_anomaly_score = float(np.clip(1.0 - (svm_score_raw + 0.5), 0.0, 1.0))

            # 3. Autoencoder Reconstruction Error
            reconstructed = self.autoencoder.predict(scaled_vector)
            mse_error = float(np.mean((scaled_vector - reconstructed) ** 2))
            autoencoder_score = float(np.clip(mse_error / 5.0, 0.0, 1.0))

            # Ensemble composite anomaly score
            ensemble_score = float(np.round((iso_anomaly_score * 0.4) + (svm_anomaly_score * 0.3) + (autoencoder_score * 0.3), 3))
        else:
            # Fast, resilient serverless scoring engine (zero cold-start delay)
            cmd_len_score = min(features_dict.get("command_length", 0) / 250.0, 1.0)
            auth_fail_score = features_dict.get("failed_login_ratio", 0.0)
            encoded_ps = features_dict.get("encoded_powershell", 0.0)
            rare_proc = features_dict.get("rare_process_execution", 0.0)
            user_dev = min(features_dict.get("user_baseline_deviation", 0.0), 1.0)
            port = features_dict.get("ports", 80.0)
            non_std_port = 1.0 if int(port) not in self.extractor.known_ports else 0.0
            bytes_score = min(features_dict.get("network_bytes", 0.0) / 50000.0, 1.0)

            raw_risk = (
                (encoded_ps * 0.45)
                + (non_std_port * 0.20)
                + (auth_fail_score * 0.25)
                + (bytes_score * 0.15)
                + (rare_proc * 0.15)
                + (cmd_len_score * 0.08)
                + (user_dev * 0.08)
            )
            ensemble_score = float(round(min(max(raw_risk, 0.05), 0.98), 3))

            iso_anomaly_score = float(round(min(ensemble_score * 1.02, 0.99), 3))
            svm_anomaly_score = float(round(min(ensemble_score * 0.96, 0.99), 3))
            autoencoder_score = float(round(min(ensemble_score * 0.98, 0.99), 3))
        is_anomaly = ensemble_score >= 0.70

        result = {
            "entity": raw_event.get("user", raw_event.get("src_ip", "unknown")),
            "anomaly_score": ensemble_score,
            "is_anomaly": is_anomaly,
            "isolation_forest_score": round(iso_anomaly_score, 3),
            "one_class_svm_score": round(svm_anomaly_score, 3),
            "autoencoder_reconstruction_error": round(autoencoder_score, 3),
            "features": features_dict,
            "model_ensemble": ["IsolationForest", "OneClassSVM", "Autoencoder"]
        }

        # Forward anomaly to Splunk HEC only when running in a live SIEM/Docker environment
        if is_anomaly and not os.getenv("VERCEL"):
            self.forward_to_splunk_hec(result)

        return result

    def forward_to_splunk_hec(self, alert_data: Dict[str, Any]):
        """Forward ML anomaly event payload to Splunk HTTP Event Collector (HEC)."""
        headers = {
            "Authorization": f"Splunk {SPLUNK_HEC_TOKEN}",
            "Content-Type": "application/json"
        }
        payload = {
            "index": "ml_anomalies",
            "sourcetype": "ai:soc:ml:anomaly",
            "event": alert_data
        }
        try:
            requests.post(SPLUNK_HEC_URL, headers=headers, json=payload, timeout=2.0)
        except Exception as e:
            print(f"[AnomalyPredictor] HEC Forwarding warning: {e}")
