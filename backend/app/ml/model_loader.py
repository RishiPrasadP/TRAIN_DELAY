"""
Model Loader for RailPulse AI.
Loads trained and audited ML model artifacts once on startup (Singleton).
"""

import os
import joblib
import logging
from typing import Optional, Any
from app.core.config import settings

logger = logging.getLogger("railpulse.ml.model_loader")

class ModelLoader:
    _instance: Optional["ModelLoader"] = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(ModelLoader, cls).__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if getattr(self, "_initialized", False):
            return
        self.regression_model: Optional[Any] = None
        self.classification_model: Optional[Any] = None
        self.preprocessing_pipeline: Optional[Any] = None
        self.is_loaded: bool = False
        self.load_models()
        self._initialized = True

    def load_models(self) -> bool:
        """Load trained models from persistent artifacts once into memory."""
        model_dir = settings.MODEL_DIR
        reg_path = os.path.join(model_dir, "best_regression_model.joblib")
        clf_path = os.path.join(model_dir, "best_classification_model.joblib")
        pipe_path = os.path.join(model_dir, "preprocessing_pipeline.joblib")

        logger.info(f"Loading ML model artifacts from {model_dir}...")

        try:
            if os.path.exists(reg_path):
                self.regression_model = joblib.load(reg_path)
                logger.info("✓ Loaded best_regression_model.joblib")
            else:
                logger.warning(f"Regression model artifact not found at {reg_path}")

            if os.path.exists(clf_path):
                self.classification_model = joblib.load(clf_path)
                logger.info("✓ Loaded best_classification_model.joblib")
            else:
                logger.warning(f"Classification model artifact not found at {clf_path}")

            if os.path.exists(pipe_path):
                self.preprocessing_pipeline = joblib.load(pipe_path)
                logger.info("✓ Loaded preprocessing_pipeline.joblib")

            self.is_loaded = (self.regression_model is not None) and (self.classification_model is not None)
            return self.is_loaded
        except Exception as e:
            logger.error(f"Error loading ML artifacts: {e}", exc_info=True)
            self.is_loaded = False
            return False

model_loader = ModelLoader()
