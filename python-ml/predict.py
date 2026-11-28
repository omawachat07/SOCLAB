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
        """Load persistent models and scaler from disk."""
        try:
            self.scaler = joblib.load(os.path.join(self.model_dir, "scaler.pkl"))
            self.iso_forest = joblib.load(os.path.join(self.model_dir, "isolation_forest.pkl"))
            self.oc_svm = joblib.load(os.path.join(self.model_dir, "one_class_svm.pkl"))
            self.autoencoder = joblib.load(os.path.join(self.model_dir, "autoencoder.pkl"))
        except Exception as e:
            print(f"[AnomalyPredictor] Models not found, running initial training: {e}")
            from trainer import MLTrainer
            trainer = MLTrainer(self.model_dir)
            trainer.train_all_models()
            self.scaler = joblib.load(os.path.join(self.model_dir, "scaler.pkl"))
            self.iso_forest = joblib.load(os.path.join(self.model_dir, "isolation_forest.pkl"))
            self.oc_svm = joblib.load(os.path.join(self.model_dir, "one_class_svm.pkl"))
            self.autoencoder = joblib.load(os.path.join(self.model_dir, "autoencoder.pkl"))

    def predict_anomaly(self, raw_event: Dict[str, Any]) -> Dict[str, Any]:
        """Compute anomaly scores across model ensemble."""
        features_dict = self.extractor.extract_features(raw_event)
        feature_vector = np.array(list(features_dict.values())).reshape(1, -1)
        scaled_vector = self.scaler.transform(feature_vector)

        # 1. Isolation Forest Score (-1 is anomaly, decision_function returns negative for anomalies)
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

        # Forward anomaly to Splunk HEC if score threshold exceeded
        if is_anomaly:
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
