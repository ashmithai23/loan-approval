import os
import sys
import json
import joblib
import pandas as pd
import numpy as np

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))

from ml.explain import explain_prediction, compute_risk_category

class MLService:
    def __init__(self, models_dir='models'):
        self.models_dir = os.path.abspath(models_dir)
        self.model_path = os.path.join(self.models_dir, 'loan_approval_model.pkl')
        self.pipeline_path = os.path.join(self.models_dir, 'preprocessing_pipeline.pkl')
        self.metrics_path = os.path.join(self.models_dir, 'metrics.json')
        
        self.model = None
        self.pipeline = None
        self.metrics = None
        self.is_loaded = False
        
        self.load_artifacts()

    def load_artifacts(self):
        if os.path.exists(self.model_path) and os.path.exists(self.pipeline_path):
            self.model = joblib.load(self.model_path)
            self.pipeline = joblib.load(self.pipeline_path)
            self.is_loaded = True
            print(f"MLService successfully loaded model from {self.model_path}")
        else:
            print(f"WARNING: Model artifacts not found at {self.models_dir}. Run ml/train.py first.")

        if os.path.exists(self.metrics_path):
            with open(self.metrics_path, 'r') as f:
                self.metrics = json.load(f)

    def predict(self, input_dict: dict) -> dict:
        if not self.is_loaded:
            raise RuntimeError("ML model is not loaded. Train the model first.")
            
        df_input = pd.DataFrame([input_dict])
        
        # Transform using fitted pipeline
        X_trans = self.pipeline.transform(df_input)
        
        # Calculate probability
        if hasattr(self.model, "predict_proba"):
            probs = self.model.predict_proba(X_trans)[0]
            # Assumes class 1 is Approved 'Y' or 1
            if len(probs) == 2:
                approval_prob = float(probs[1])
            else:
                approval_prob = float(probs[0])
        else:
            pred = self.model.predict(X_trans)[0]
            approval_prob = 1.0 if pred in ['Y', 1] else 0.0

        # Generate explainable AI analysis
        explanation = explain_prediction(self.model, self.pipeline, input_dict, approval_prob)
        return explanation

    def what_if_analysis(self, base_input: dict, modified_input: dict) -> dict:
        base_result = self.predict(base_input)
        mod_result = self.predict(modified_input)
        
        delta = round(mod_result['approval_probability'] - base_result['approval_probability'], 4)
        risk_changed = base_result['risk_category'] != mod_result['risk_category']
        
        return {
            'base_prediction': base_result,
            'modified_prediction': mod_result,
            'probability_delta': delta,
            'risk_changed': risk_changed
        }

    def get_metrics(self) -> dict:
        if self.metrics:
            return self.metrics
        return {"error": "Metrics unavailable"}

ml_service = MLService()
