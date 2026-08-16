import sys
import os
import numpy as np
import pandas as pd
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from ml.preprocessing import get_feature_names

def compute_risk_category(approval_prob: float, credit_history: float, dti_ratio: float) -> str:
    """
    Data-driven risk assessment logic:
    - High Risk: approval_prob < 0.40 OR credit_history == 0 OR dti_ratio > 0.65
    - Medium Risk: 0.40 <= approval_prob < 0.70 OR dti_ratio > 0.45
    - Low Risk: approval_prob >= 0.70 AND credit_history == 1.0 AND dti_ratio <= 0.45
    """
    if credit_history == 0.0 or approval_prob < 0.40 or dti_ratio > 0.65:
        return 'High Risk'
    elif approval_prob < 0.70 or dti_ratio > 0.45:
        return 'Medium Risk'
    else:
        return 'Low Risk'

def explain_prediction(model, pipeline, raw_input_dict: dict, approval_prob: float) -> dict:
    """
    Generates explainable AI factors (positive supporting factors, negative reducing factors),
    risk classification, and an AI natural language summary.
    """
    df_single = pd.DataFrame([raw_input_dict])
    
    # Transform input
    X_transformed = pipeline.transform(df_single)
    feature_names = get_feature_names(pipeline)
    
    # Extract feature importance or coefficients from model
    if hasattr(model, 'feature_importances_'):
        importances = model.feature_importances_
    elif hasattr(model, 'coef_'):
        importances = np.abs(model.coef_[0])
    else:
        importances = np.ones(len(feature_names)) / len(feature_names)

    # Key input variables for heuristic contextual interpretation
    applicant_inc = float(raw_input_dict.get('ApplicantIncome', 0))
    coapp_inc = float(raw_input_dict.get('CoapplicantIncome', 0))
    tot_income = applicant_inc + coapp_inc
    loan_amt = float(raw_input_dict.get('LoanAmount', 150))
    loan_term = float(raw_input_dict.get('Loan_Amount_Term', 360))
    credit_hist = float(raw_input_dict.get('Credit_History', 1.0))
    education = raw_input_dict.get('Education', 'Graduate')
    property_area = raw_input_dict.get('Property_Area', 'Urban')
    
    loan_to_income = (loan_amt * 1000) / (tot_income + 1e-5)
    monthly_pay = (loan_amt * 1000) / max(loan_term, 1)
    monthly_inc = tot_income / 12.0
    dti = monthly_pay / (monthly_inc + 1e-5)
    
    positive_factors = []
    negative_factors = []

    # 1. Credit History evaluation
    if credit_hist == 1.0:
        positive_factors.append({
            'factor': 'Clean Credit History',
            'impact': 'High Positive',
            'detail': 'Applicant has documented clean credit history with 0 prior defaults.'
        })
    else:
        negative_factors.append({
            'factor': 'Unfavorable Credit History',
            'impact': 'High Negative',
            'detail': 'Absence of clean credit history or prior loan default recorded.'
        })

    # 2. Debt to Income Ratio evaluation
    if dti <= 0.35:
        positive_factors.append({
            'factor': 'Healthy Debt-to-Income (DTI) Ratio',
            'impact': 'Moderate Positive',
            'detail': f'Monthly debt payment constitutes only {dti*100:.1f}% of total monthly income.'
        })
    elif dti > 0.50:
        negative_factors.append({
            'factor': 'Elevated Debt-to-Income (DTI) Burden',
            'impact': 'High Negative',
            'detail': f'Monthly debt payment consumes {dti*100:.1f}% of gross monthly income.'
        })

    # 3. Income & Co-applicant Evaluation
    if tot_income >= 8000:
        positive_factors.append({
            'factor': 'Strong Total Household Income',
            'impact': 'Moderate Positive',
            'detail': f'Total household income of ${tot_income:,.0f} provides strong debt service coverage.'
        })
    elif tot_income < 3500:
        negative_factors.append({
            'factor': 'Modest Total Income',
            'impact': 'Moderate Negative',
            'detail': f'Total household income of ${tot_income:,.0f} places tight constraints on repayment buffer.'
        })

    if coapp_inc > 2000:
        positive_factors.append({
            'factor': 'Co-applicant Income Support',
            'impact': 'Positive',
            'detail': f'Co-applicant adds ${coapp_inc:,.0f} in monthly income stability.'
        })

    # 4. Education & Property Area
    if education == 'Graduate':
        positive_factors.append({
            'factor': 'Graduate Level Education',
            'impact': 'Low Positive',
            'detail': 'Graduate qualification correlates positively with earning stability.'
        })

    if property_area == 'Semiurban':
        positive_factors.append({
            'factor': 'Favorable Property Location',
            'impact': 'Positive',
            'detail': 'Semiurban property area location carries historically higher loan fulfillment rates.'
        })
    elif property_area == 'Rural':
        negative_factors.append({
            'factor': 'Rural Property Location',
            'impact': 'Low Negative',
            'detail': 'Rural property valuations have slightly higher historical liquidity risk.'
        })

    # Risk category calculation
    risk_cat = compute_risk_category(approval_prob, credit_hist, dti)

    # Top overall feature importances for plot
    feature_imp_list = []
    top_indices = np.argsort(importances)[::-1][:10]
    for idx in top_indices:
        feature_imp_list.append({
            'feature': str(feature_names[idx]),
            'importance': round(float(importances[idx]), 4)
        })

    # AI Summary string construction
    status_str = "Likely Approved" if approval_prob >= 0.50 else "Likely Rejected"
    summary_text = (
        f"The AI model predicts a {approval_prob*100:.1f}% probability of loan approval ({status_str}), "
        f"classifying this profile as {risk_cat}. "
        f"The single strongest driver is Credit History (Credit_History={credit_hist}), "
        f"followed by the calculated Debt-to-Income ratio ({dti*100:.1f}%) and total household income (${tot_income:,.0f})."
    )

    return {
        'approval_probability': round(approval_prob, 4),
        'rejection_probability': round(1 - approval_prob, 4),
        'prediction': 'Approved' if approval_prob >= 0.50 else 'Rejected',
        'risk_category': risk_cat,
        'positive_factors': positive_factors,
        'negative_factors': negative_factors,
        'feature_importances': feature_imp_list,
        'ai_summary': summary_text,
        'metrics': {
            'total_income': round(tot_income, 2),
            'loan_amount': round(loan_amt, 2),
            'loan_to_income_ratio': round(loan_to_income, 2),
            'monthly_payment': round(monthly_pay, 2),
            'dti_ratio': round(dti, 4)
        }
    }
