from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any

class LoanPredictionRequest(BaseModel):
    ApplicantIncome: float = Field(..., ge=0, description="Applicant monthly/annual income in USD")
    CoapplicantIncome: float = Field(0.0, ge=0, description="Co-applicant income")
    LoanAmount: float = Field(..., gt=0, description="Loan amount requested (in thousands USD)")
    Loan_Amount_Term: float = Field(360.0, gt=0, description="Loan repayment term in months")
    Credit_History: float = Field(1.0, description="1.0 for clean credit history, 0.0 for past default")
    Education: str = Field("Graduate", description="Graduate or Not Graduate")
    Self_Employed: str = Field("No", description="Yes or No")
    Dependents: str = Field("0", description="0, 1, 2, or 3+")
    Property_Area: str = Field("Urban", description="Urban, Semiurban, or Rural")
    Gender: Optional[str] = Field("Male", description="Male or Female")
    Married: Optional[str] = Field("Yes", description="Yes or No")

class PositiveNegativeFactor(BaseModel):
    factor: str
    impact: str
    detail: str

class FeatureImportanceItem(BaseModel):
    feature: str
    importance: float

class FinancialMetrics(BaseModel):
    total_income: float
    loan_amount: float
    loan_to_income_ratio: float
    monthly_payment: float
    dti_ratio: float

class LoanPredictionResponse(BaseModel):
    prediction: str
    approval_probability: float
    rejection_probability: float
    risk_category: str
    positive_factors: List[PositiveNegativeFactor]
    negative_factors: List[PositiveNegativeFactor]
    feature_importances: List[FeatureImportanceItem]
    ai_summary: str
    metrics: FinancialMetrics
    application_id: Optional[int] = None

class WhatIfRequest(BaseModel):
    base_input: LoanPredictionRequest
    modified_input: LoanPredictionRequest

class WhatIfResponse(BaseModel):
    base_prediction: LoanPredictionResponse
    modified_prediction: LoanPredictionResponse
    probability_delta: float
    risk_changed: bool
