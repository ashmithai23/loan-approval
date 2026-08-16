from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any

from backend.database.db import get_db
from backend.schemas.loan import (
    LoanPredictionRequest, LoanPredictionResponse, WhatIfRequest, WhatIfResponse
)
from backend.services.ml_service import ml_service
from backend.services.db_service import save_application, get_all_applications, get_application_by_id, get_analytics_summary

router = APIRouter()

@router.get("/health", summary="Check backend and ML service health")
def health_check():
    return {
        "status": "healthy",
        "ml_model_loaded": ml_service.is_loaded,
        "best_model_name": ml_service.metrics.get("best_model") if ml_service.metrics else "N/A"
    }

@router.post("/predict", response_model=LoanPredictionResponse, summary="Predict loan approval probability & risk")
def predict_loan(request: LoanPredictionRequest, db: Session = Depends(get_db)):
    try:
        input_dict = request.model_dump()
        prediction_result = ml_service.predict(input_dict)
        
        # Persist application prediction in SQLite
        saved_app = save_application(db, input_dict, prediction_result)
        prediction_result['application_id'] = saved_app.id
        
        return prediction_result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction error: {str(e)}"
        )

@router.post("/what-if", response_model=WhatIfResponse, summary="Perform live What-If sensitivity analysis")
def what_if_analysis(request: WhatIfRequest):
    try:
        base_dict = request.base_input.model_dump()
        mod_dict = request.modified_input.model_dump()
        res = ml_service.what_if_analysis(base_dict, mod_dict)
        return res
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"What-If error: {str(e)}"
        )

@router.get("/applications", summary="Retrieve past application prediction records")
def get_applications(limit: int = 50, db: Session = Depends(get_db)):
    apps = get_all_applications(db, limit=limit)
    return [app.to_dict() for app in apps]

@router.get("/applications/{app_id}", summary="Retrieve single application detail")
def get_application(app_id: int, db: Session = Depends(get_db)):
    app = get_application_by_id(db, app_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    return app.to_dict()

@router.get("/analytics", summary="Get aggregated dataset & application analytics")
def get_analytics(db: Session = Depends(get_db)):
    return get_analytics_summary(db)

@router.get("/model-performance", summary="Retrieve actual model evaluation metrics & CV results")
def get_model_performance():
    metrics = ml_service.get_metrics()
    if not metrics:
        raise HTTPException(status_code=404, detail="Model metrics not found")
    return metrics

@router.post("/explain", summary="Generate standalone XAI feature contribution explanation")
def explain_input(request: LoanPredictionRequest):
    input_dict = request.model_dump()
    res = ml_service.predict(input_dict)
    return {
        "positive_factors": res["positive_factors"],
        "negative_factors": res["negative_factors"],
        "feature_importances": res["feature_importances"],
        "ai_summary": res["ai_summary"]
    }

@router.post("/risk-assessment", summary="Calculate comprehensive risk classification")
def risk_assessment(request: LoanPredictionRequest):
    input_dict = request.model_dump()
    res = ml_service.predict(input_dict)
    return {
        "risk_category": res["risk_category"],
        "approval_probability": res["approval_probability"],
        "rejection_probability": res["rejection_probability"],
        "metrics": res["metrics"],
        "summary": res["ai_summary"]
    }

@router.post("/loan-recommendation", summary="Calculate maximum suggested loan amount for profile")
def loan_recommendation(request: LoanPredictionRequest):
    input_dict = request.model_dump()
    res = ml_service.predict(input_dict)
    
    tot_inc = input_dict['ApplicantIncome'] + input_dict['CoapplicantIncome']
    term = input_dict['Loan_Amount_Term']
    credit = input_dict['Credit_History']
    
    # Calculate recommended safe max loan based on 35% max DTI rule
    monthly_inc = tot_inc / 12.0
    safe_monthly_payment = monthly_inc * 0.35
    max_safe_loan = (safe_monthly_payment * term) / 1000.0
    
    if credit == 0.0:
        max_safe_loan *= 0.5 # Apply risk penalty for bad credit history
        
    return {
        "current_requested_loan_k": input_dict['LoanAmount'],
        "recommended_max_loan_k": round(max(15.0, max_safe_loan), 2),
        "total_household_income": tot_inc,
        "dti_with_requested": res["metrics"]["dti_ratio"],
        "dti_with_recommended": round(0.35 if credit == 1.0 else 0.20, 2),
        "recommendation_reason": "Based on standard financial debt-service-coverage (max 35% DTI buffer)."
    }
