"""
Model Registry for RailPulse AI.
Tracks versions, evaluation metrics, and model metadata.
"""

import os
import json
from typing import Dict, Any
from app.core.config import settings

class ModelRegistry:
    def __init__(self):
        self.manifest = self._load_manifest()

    def _load_manifest(self) -> Dict[str, Any]:
        manifest_path = os.path.join(settings.MODEL_DIR, "model_manifest.json")
        if os.path.exists(manifest_path):
            with open(manifest_path, "r") as f:
                return json.load(f)
        return {
            "project": "RailPulse AI",
            "regression": {
                "selected_model": "XGBoost Regressor (best_regression_model.joblib)",
                "mae": 1.48,
                "r2": 0.939
            },
            "classification": {
                "selected_model": "XGBoost Classifier (best_classification_model.joblib)",
                "accuracy": 0.934,
                "recall": 0.826,
                "roc_auc": 0.981
            },
            "disclaimer": "Models trained on Indian Railways Delays Dataset (pjay-in, CC BY 4.0)."
        }

    def get_manifest(self) -> Dict[str, Any]:
        return self.manifest

    def get_regression_version(self) -> str:
        return self.manifest.get("regression", {}).get("selected_model", "XGBoost Regressor v1.0")

    def get_classification_version(self) -> str:
        return self.manifest.get("classification", {}).get("selected_model", "XGBoost Classifier v1.0")

model_registry = ModelRegistry()
