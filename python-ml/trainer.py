import os
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.svm import OneClassSVM
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import StandardScaler
from feature_engineering import FeatureExtractor

MODEL_DIR = os.getenv("ML_MODEL_DIR", "/tmp/models" if os.getenv("VERCEL") else os.path.join(os.path.dirname(__file__), "models"))

class MLTrainer:
    """
    Multi-Model Training Pipeline for Unsupervised & Supervised Threat Anomaly Detection.
    """

    def __init__(self, model_dir: str = MODEL_DIR):
        self.model_dir = model_dir
        os.makedirs(self.model_dir, exist_ok=True)
        self.scaler = StandardScaler()

    def generate_synthetic_baseline(self, num_samples: int = 1000) -> pd.DataFrame:
        """Generate normal baseline training telemetry."""
        np.random.seed(42)
        extractor = FeatureExtractor()
        synthetic_events = []

        for _ in range(num_samples):
            event = {
                "login_frequency": np.random.poisson(3),
                "failed_logins": np.random.binomial(1, 0.05),
                "successful_logins": np.random.randint(1, 10),
                "hour_of_day": np.random.randint(8, 18),
                "user_baseline_deviation": np.random.normal(0, 0.1),
                "command_line": "C:\\Windows\\System32\\svchost.exe -k netsvcs",
                "process_name": "svchost.exe",
                "parent_process_name": "services.exe",
                "process_tree_depth": np.random.randint(1, 3),
                "dest_ip": f"192.168.1.{np.random.randint(1, 254)}",
                "bytes_out": np.random.exponential(1000),
                "dest_port": np.random.choice([80, 443, 53, 389]),
                "protocol": "tcp",
                "dns_query": "internal.domain.local",
                "dns_frequency": np.random.randint(1, 50),
                "user": f"user_{np.random.randint(1, 20)}"
            }
            synthetic_events.append(event)

        return extractor.transform_dataframe(synthetic_events)

    def train_all_models(self, df: pd.DataFrame = None):
        """Train Isolation Forest, One-Class SVM, Random Forest, and Autoencoder."""
        if df is None:
            df = self.generate_synthetic_baseline()

        X = self.scaler.fit_transform(df)

        # 1. Isolation Forest
        iso_forest = IsolationForest(contamination=0.05, random_state=42)
        iso_forest.fit(X)
        joblib.dump(iso_forest, os.path.join(self.model_dir, "isolation_forest.pkl"))

        # 2. One-Class SVM
        oc_svm = OneClassSVM(nu=0.05, kernel="rbf", gamma="scale")
        oc_svm.fit(X)
        joblib.dump(oc_svm, os.path.join(self.model_dir, "one_class_svm.pkl"))

        # 3. Random Forest (Supervised baseline classifier)
        y_synthetic = np.zeros(len(df))
        # Label rare outliers as synthetic anomaly target
        y_synthetic[:int(len(df)*0.05)] = 1
        rf_clf = RandomForestClassifier(n_estimators=100, random_state=42)
        rf_clf.fit(X, y_synthetic)
        joblib.dump(rf_clf, os.path.join(self.model_dir, "random_forest.pkl"))

        # 4. Autoencoder (MLP Reconstruction Autoencoder)
        autoencoder = MLPRegressor(hidden_layer_sizes=(12, 6, 12), activation="relu", max_iter=200, random_state=42)
        autoencoder.fit(X, X)
        joblib.dump(autoencoder, os.path.join(self.model_dir, "autoencoder.pkl"))

        # Save Scaler
        joblib.dump(self.scaler, os.path.join(self.model_dir, "scaler.pkl"))
        print(f"[MLTrainer] All models trained and saved to {self.model_dir}")

if __name__ == "__main__":
    trainer = MLTrainer()
    trainer.train_all_models()
