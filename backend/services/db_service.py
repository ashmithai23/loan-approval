from sqlalchemy.orm import Session
from backend.database.models import LoanApplication
import pandas as pd
import numpy as np

def save_application(db: Session, input_data: dict, prediction_result: dict) -> LoanApplication:
    app = LoanApplication(
        applicant_income=input_data.get('ApplicantIncome', 0.0),
        coapplicant_income=input_data.get('CoapplicantIncome', 0.0),
        loan_amount=input_data.get('LoanAmount', 150.0),
        loan_amount_term=input_data.get('Loan_Amount_Term', 360.0),
        credit_history=input_data.get('Credit_History', 1.0),
        education=input_data.get('Education', 'Graduate'),
        employment_status=input_data.get('Self_Employed', 'No'),
        dependents=input_data.get('Dependents', '0'),
        property_area=input_data.get('Property_Area', 'Urban'),
        gender=input_data.get('Gender', 'Male'),
        married=input_data.get('Married', 'Yes'),
        prediction=prediction_result.get('prediction', 'Rejected'),
        approval_probability=prediction_result.get('approval_probability', 0.0),
        rejection_probability=prediction_result.get('rejection_probability', 1.0),
        risk_category=prediction_result.get('risk_category', 'High Risk'),
        ai_summary=prediction_result.get('ai_summary', '')
    )
    db.add(app)
    db.commit()
    db.refresh(app)
    return app

def get_all_applications(db: Session, limit: int = 100):
    return db.query(LoanApplication).order_by(LoanApplication.timestamp.desc()).limit(limit).all()

def get_application_by_id(db: Session, app_id: int):
    return db.query(LoanApplication).filter(LoanApplication.id == app_id).first()

def get_analytics_summary(db: Session, raw_data_path: str = 'data/raw/loan_data.csv'):
    # Fetch database count
    db_apps = db.query(LoanApplication).all()
    
    # Load dataset for aggregate distributions
    if pd.io.common.file_exists(raw_data_path):
        df = pd.read_csv(raw_data_path)
    else:
        df = pd.DataFrame()
        
    total_records = len(df) + len(db_apps)
    
    if len(df) > 0:
        approval_counts = df['Loan_Status'].value_counts().to_dict()
        approved_count = approval_counts.get('Y', 0)
        rejected_count = approval_counts.get('N', 0)
        
        # Add database apps
        for app in db_apps:
            if app.prediction == 'Approved':
                approved_count += 1
            else:
                rejected_count += 1
        
        total_all = approved_count + rejected_count
        approval_rate = round((approved_count / total_all) * 100, 2) if total_all > 0 else 0
        rejection_rate = round((rejected_count / total_all) * 100, 2) if total_all > 0 else 0
        
        avg_loan = float(df['LoanAmount'].mean())
        avg_income = float((df['ApplicantIncome'] + df['CoapplicantIncome']).mean())
        
        # Distributions for frontend charts
        property_area_dist = df.groupby(['Property_Area', 'Loan_Status']).size().unstack(fill_value=0).to_dict(orient='index')
        education_dist = df.groupby(['Education', 'Loan_Status']).size().unstack(fill_value=0).to_dict(orient='index')
        credit_dist = df.groupby(['Credit_History', 'Loan_Status']).size().unstack(fill_value=0).to_dict(orient='index')
        
    else:
        approved_count = len([a for a in db_apps if a.prediction == 'Approved'])
        rejected_count = len(db_apps) - approved_count
        total_all = len(db_apps)
        approval_rate = round((approved_count / total_all) * 100, 2) if total_all > 0 else 0
        rejection_rate = round((rejected_count / total_all) * 100, 2) if total_all > 0 else 0
        avg_loan = 150.0
        avg_income = 5400.0
        property_area_dist = {}
        education_dist = {}
        credit_dist = {}

    return {
        "total_applications": total_all,
        "approved_applications": approved_count,
        "rejected_applications": rejected_count,
        "approval_rate_pct": approval_rate,
        "rejection_rate_pct": rejection_rate,
        "average_loan_amount_k": round(avg_loan, 2),
        "average_total_income": round(avg_income, 2),
        "property_area_distribution": property_area_dist,
        "education_distribution": education_dist,
        "credit_history_distribution": credit_dist
    }
