import os
import sys
import unittest
import pandas as pd

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from ml.feature_engineering import FeatureEngineer
from backend.services.ml_service import ml_service
from ml.explain import compute_risk_category

class TestMLPipeline(unittest.TestCase):
    
    def test_feature_engineer(self):
        df_sample = pd.DataFrame([{
            'ApplicantIncome': 5000,
            'CoapplicantIncome': 2000,
            'LoanAmount': 200,
            'Loan_Amount_Term': 360,
            'Credit_History': 1.0,
            'Dependents': '2'
        }])
        fe = FeatureEngineer()
        transformed = fe.transform(df_sample)
        
        self.assertIn('Total_Income', transformed.columns)
        self.assertEqual(transformed['Total_Income'].iloc[0], 7000)
        self.assertIn('DTI_Ratio', transformed.columns)
        self.assertIn('Loan_To_Income_Ratio', transformed.columns)

    def test_risk_category_computation(self):
        self.assertEqual(compute_risk_category(0.85, 1.0, 0.25), 'Low Risk')
        self.assertEqual(compute_risk_category(0.55, 1.0, 0.40), 'Medium Risk')
        self.assertEqual(compute_risk_category(0.20, 0.0, 0.70), 'High Risk')

    def test_ml_service_predict(self):
        self.assertTrue(ml_service.is_loaded, "ML model should be loaded in ml_service")
        sample_input = {
            "ApplicantIncome": 6000,
            "CoapplicantIncome": 2500,
            "LoanAmount": 180,
            "Loan_Amount_Term": 360,
            "Credit_History": 1.0,
            "Education": "Graduate",
            "Self_Employed": "No",
            "Dependents": "0",
            "Property_Area": "Urban",
            "Gender": "Male",
            "Married": "Yes"
        }
        result = ml_service.predict(sample_input)
        
        self.assertIn('approval_probability', result)
        self.assertIn('rejection_probability', result)
        self.assertIn('risk_category', result)
        self.assertIn('positive_factors', result)
        self.assertIn('negative_factors', result)
        self.assertIn('ai_summary', result)
        self.assertGreaterEqual(result['approval_probability'], 0.0)
        self.assertLessEqual(result['approval_probability'], 1.0)

if __name__ == '__main__':
    unittest.main()
