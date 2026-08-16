import os
import sys
import unittest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from backend.main import app

class TestAPIEndpoints(unittest.TestCase):
    
    def setUp(self):
        self.client = TestClient(app)

    def test_health_endpoint(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "healthy")
        self.assertTrue(data["ml_model_loaded"])

    def test_predict_endpoint(self):
        payload = {
            "ApplicantIncome": 5500,
            "CoapplicantIncome": 1500,
            "LoanAmount": 160,
            "Loan_Amount_Term": 360,
            "Credit_History": 1.0,
            "Education": "Graduate",
            "Self_Employed": "No",
            "Dependents": "1",
            "Property_Area": "Semiurban",
            "Gender": "Male",
            "Married": "Yes"
        }
        response = self.client.post("/api/predict", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("prediction", data)
        self.assertIn("approval_probability", data)
        self.assertIn("risk_category", data)
        self.assertIn("application_id", data)

    def test_analytics_endpoint(self):
        response = self.client.get("/api/analytics")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("total_applications", data)
        self.assertIn("approval_rate_pct", data)

    def test_model_performance_endpoint(self):
        response = self.client.get("/api/model-performance")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("best_model", data)
        self.assertIn("results", data)

    def test_what_if_endpoint(self):
        base_payload = {
            "ApplicantIncome": 3000,
            "CoapplicantIncome": 0,
            "LoanAmount": 250,
            "Loan_Amount_Term": 360,
            "Credit_History": 0.0,
            "Education": "Graduate",
            "Self_Employed": "No",
            "Dependents": "0",
            "Property_Area": "Rural",
            "Gender": "Male",
            "Married": "No"
        }
        modified_payload = base_payload.copy()
        modified_payload["Credit_History"] = 1.0
        modified_payload["LoanAmount"] = 140

        response = self.client.post("/api/what-if", json={
            "base_input": base_payload,
            "modified_input": modified_payload
        })
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("probability_delta", data)
        self.assertGreater(data["probability_delta"], 0) # Increasing credit & lowering loan should increase approval prob

if __name__ == '__main__':
    unittest.main()
