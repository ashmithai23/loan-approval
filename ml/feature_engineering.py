import pandas as pd
import numpy as np
from sklearn.base import BaseEstimator, TransformerMixin

class FeatureEngineer(BaseEstimator, TransformerMixin):
    """
    Scikit-learn compatible transformer for custom feature engineering in Loan Approval Prediction.
    Features engineered:
    - Total_Income = ApplicantIncome + CoapplicantIncome
    - Loan_To_Income_Ratio = (LoanAmount * 1000) / (Total_Income + 1)
    - Monthly_Payment = (LoanAmount * 1000) / (Loan_Amount_Term + 1e-5)
    - Monthly_Income = Total_Income / 12
    - DTI_Ratio (Debt to Income) = Monthly_Payment / (Monthly_Income + 1e-5)
    - Dependents_Num = Numeric conversion of Dependents ('0'->0, '1'->1, '2'->2, '3+'->3)
    - Income_Per_Dependent = Total_Income / (Dependents_Num + 1)
    """
    def __init__(self):
        pass

    def fit(self, X, y=None):
        return self

    def transform(self, X):
        df = X.copy()
        
        # Ensure correct numeric dtypes
        df['ApplicantIncome'] = pd.to_numeric(df['ApplicantIncome'], errors='coerce').fillna(0)
        df['CoapplicantIncome'] = pd.to_numeric(df['CoapplicantIncome'], errors='coerce').fillna(0)
        df['LoanAmount'] = pd.to_numeric(df['LoanAmount'], errors='coerce').fillna(df['LoanAmount'].median() if len(df) > 0 else 150)
        df['Loan_Amount_Term'] = pd.to_numeric(df['Loan_Amount_Term'], errors='coerce').fillna(360)
        df['Credit_History'] = pd.to_numeric(df['Credit_History'], errors='coerce')
        
        # 1. Total Income
        df['Total_Income'] = df['ApplicantIncome'] + df['CoapplicantIncome']
        
        # 2. Loan to Annual Income Ratio (LoanAmount is in thousands)
        df['Loan_To_Income_Ratio'] = (df['LoanAmount'] * 1000) / (df['Total_Income'] + 1e-5)
        
        # 3. Estimated Monthly Payment (Principal divided by term)
        df['Monthly_Payment'] = (df['LoanAmount'] * 1000) / np.maximum(df['Loan_Amount_Term'], 1)
        
        # 4. Monthly Income
        df['Monthly_Income'] = df['Total_Income'] / 12.0
        
        # 5. Debt to Income (DTI) Ratio
        df['DTI_Ratio'] = df['Monthly_Payment'] / (df['Monthly_Income'] + 1e-5)
        
        # 6. Parse Dependents to numeric
        dep_map = {'0': 0, '1': 1, '2': 2, '3+': 3}
        dep_num = df['Dependents'].astype(str).map(dep_map).fillna(0)
        df['Dependents_Num'] = dep_num
        
        # 7. Income per Dependent
        df['Income_Per_Dependent'] = df['Total_Income'] / (dep_num + 1)
        
        return df

def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    fe = FeatureEngineer()
    return fe.transform(df)
