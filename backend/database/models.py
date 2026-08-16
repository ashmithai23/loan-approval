from sqlalchemy import Column, Integer, Float, String, DateTime
from sqlalchemy.orm import declarative_base
from datetime import datetime

Base = declarative_base()

class LoanApplication(Base):
    __tablename__ = "loan_applications"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Input Features
    applicant_income = Column(Float, nullable=False)
    coapplicant_income = Column(Float, nullable=False, default=0.0)
    loan_amount = Column(Float, nullable=False)
    loan_amount_term = Column(Float, nullable=False, default=360.0)
    credit_history = Column(Float, nullable=False, default=1.0)
    education = Column(String, nullable=False, default='Graduate')
    employment_status = Column(String, nullable=False, default='Employed')
    dependents = Column(String, nullable=False, default='0')
    property_area = Column(String, nullable=False, default='Urban')
    gender = Column(String, nullable=True, default='Male')
    married = Column(String, nullable=True, default='Yes')
    
    # ML Prediction Outputs
    prediction = Column(String, nullable=False)
    approval_probability = Column(Float, nullable=False)
    rejection_probability = Column(Float, nullable=False)
    risk_category = Column(String, nullable=False)
    ai_summary = Column(String, nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "timestamp": self.timestamp.isoformat() if self.timestamp else None,
            "applicant_income": self.applicant_income,
            "coapplicant_income": self.coapplicant_income,
            "loan_amount": self.loan_amount,
            "loan_amount_term": self.loan_amount_term,
            "credit_history": self.credit_history,
            "education": self.education,
            "employment_status": self.employment_status,
            "dependents": self.dependents,
            "property_area": self.property_area,
            "gender": self.gender,
            "married": self.married,
            "prediction": self.prediction,
            "approval_probability": self.approval_probability,
            "rejection_probability": self.rejection_probability,
            "risk_category": self.risk_category,
            "ai_summary": self.ai_summary
        }
