# AI-Based Loan Approval Predictor and Risk Assessment System

![Python](https://img.shields.io/badge/Python-3.12-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green)
![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.3+-orange)
![React](https://img.shields.io/badge/React-18-cyan)
![SQLite](https://img.shields.io/badge/SQLite-3-lightgrey)

A production-quality **AI/ML-based financial decision-support application** that predicts loan approval probabilities, classifies applicant risk tiers, provides explainable AI (XAI) feature contribution factors, and allows live sensitivity ("What-If") simulations.

---

## 🌟 Key Features

1. **Machine Learning Pipeline**:
   - Automated preprocessing pipeline (`ColumnTransformer`, `SimpleImputer`, `StandardScaler`, `OneHotEncoder`).
   - Feature Engineering (`Total_Income`, `Loan_To_Income_Ratio`, `Monthly_Payment`, `DTI_Ratio`, `Income_Per_Dependent`).
   - Cross-validation with 5-fold Stratified K-Fold.
   - Evaluates 6 classification architectures (Logistic Regression, Decision Tree, Random Forest, Gradient Boosting, XGBoost, Support Vector Machine).
   - Automated best model selection based on composite ROC-AUC and F1-score.

2. **Explainable AI (XAI)**:
   - Identifies top positive factors supporting loan approval.
   - Identifies top negative factors increasing credit default risk.
   - Generates natural language AI insights grounded strictly in feature values.

3. **Risk Tier Assessment**:
   - Categorizes applicants into **Low Risk (Tier 1)**, **Medium Risk (Tier 2)**, or **High Risk (Tier 3)** based on probability thresholds, credit history, and Debt-to-Income (DTI) ratio.

4. **Live What-If Sensitivity Simulator**:
   - Allows users to adjust income, loan amount, and credit history in real-time to observe instant shifts in approval probability.

5. **Maximum Safe Loan Recommendation**:
   - Dynamically calculates the recommended maximum loan cap based on debt-service-coverage principles (35% max DTI buffer).

6. **Fintech Dashboard & Analytics**:
   - Interactive charts built with Recharts (Approval ratio, Property area breakdown, Education breakdown, Credit history impact).
   - Real-time model evaluation benchmark page (Accuracy, Precision, Recall, F1, ROC-AUC, 5-fold CV, Confusion Matrix).
   - SQLite persistent history log with search and inspection drawer.

---

## 🏗️ System Architecture

```
User Input Form
       │
       ▼
React Dashboard (Vite Frontend)
       │
       ▼ REST API (HTTP / JSON)
FastAPI Backend Server
       │
       ├──► Scikit-Learn Preprocessing Pipeline
       │           │
       │           ▼
       ├──► Serialized ML Model (`loan_approval_model.pkl`)
       │           │
       │           ▼
       ├──► Explainable AI & Risk Classifier (`ml/explain.py`)
       │
       ▼
SQLite Database (`loan_approval.db`)
```

---

## 📊 ML Model Evaluation Benchmark

Evaluation metrics generated from training on 1,200 records:

| Model Architecture | Accuracy | Precision | Recall | F1-Score | Test ROC-AUC | 5-Fold CV Mean ROC-AUC |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Logistic Regression (Best)** | **80.8%** | **76.5%** | **83.5%** | **79.8%** | **91.7%** | **92.6% ± 1.3%** |
| **Gradient Boosting** | 82.9% | 77.4% | 88.1% | 82.4% | 88.4% | 91.6% ± 1.2% |
| **XGBoost Classifier** | 80.4% | 75.0% | 85.3% | 79.8% | 89.0% | 92.0% ± 1.5% |
| **Random Forest** | 81.7% | 76.9% | 85.3% | 80.9% | 89.5% | 91.4% ± 1.3% |
| **Support Vector Machine** | 79.2% | 74.0% | 83.5% | 78.5% | 90.6% | 91.1% ± 1.8% |
| **Decision Tree** | 78.8% | 73.4% | 83.5% | 78.1% | 85.7% | 90.4% ± 1.2% |

---

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.11 or 3.12
- Node.js 18+ & npm

### Step 1: Clone and Navigate
```bash
git clone <repository_url>
cd loan-approval-predictor
```

### Step 2: Set Up Python Environment & Run ML Pipeline
```bash
# Generate raw dataset
python ml/data_generator.py

# Train & evaluate all ML models
python ml/train.py

# Run unit test suite
python -m unittest discover tests
```

### Step 3: Start FastAPI Backend
```bash
python backend/main.py
```
Backend API will run at `http://localhost:8000`. Access Swagger UI at `http://localhost:8000/docs`.

### Step 4: Start React Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend application will launch at `http://localhost:5173`.

---

## 📡 API Endpoints Summary

- `GET  /api/health` — System status & active ML model check.
- `POST /api/predict` — Perform loan approval prediction & save record.
- `POST /api/what-if` — Run sensitivity simulation.
- `GET  /api/applications` — Fetch SQLite application history.
- `GET  /api/analytics` — Dataset & prediction distributions.
- `GET  /api/model-performance` — Actual trained model comparison metrics.
- `POST /api/explain` — Standalone XAI feature importance breakdown.
- `POST /api/risk-assessment` — Calculate risk category & financial ratios.
- `POST /api/loan-recommendation` — Compute safe maximum loan cap.

---

## ⚖️ Responsible AI & Disclaimer

> [!IMPORTANT]
> **Educational Decision-Support Disclaimer**: This software is built strictly as an educational AI/ML demonstration. Its probability outputs and risk classifications represent statistical patterns in training data and do NOT constitute a binding credit decision or financial advice.
