import pandas as pd
import numpy as np
import os

def generate_loan_dataset(n_samples=1200, random_state=42):
    np.random.seed(random_state)
    
    # 1. Gender: ~80% Male, 20% Female
    gender = np.random.choice(['Male', 'Female'], size=n_samples, p=[0.80, 0.20])
    
    # 2. Married: ~65% Yes, 35% No
    married = np.random.choice(['Yes', 'No'], size=n_samples, p=[0.65, 0.35])
    
    # 3. Dependents: 0 (57%), 1 (17%), 2 (17%), 3+ (9%)
    dependents = np.random.choice(['0', '1', '2', '3+'], size=n_samples, p=[0.57, 0.17, 0.17, 0.09])
    
    # 4. Education: ~78% Graduate, 22% Not Graduate
    education = np.random.choice(['Graduate', 'Not Graduate'], size=n_samples, p=[0.78, 0.22])
    
    # 5. Self_Employed: ~14% Yes, 86% No
    self_employed = np.random.choice(['Yes', 'No'], size=n_samples, p=[0.14, 0.86])
    
    # 6. ApplicantIncome: Lognormal distribution around 5400 USD/month, std ~ 3500
    applicant_income = np.random.lognormal(mean=8.4, sigma=0.6, size=n_samples).astype(int)
    applicant_income = np.clip(applicant_income, 1000, 80000)
    
    # 7. CoapplicantIncome: ~55% zero, rest lognormal around 2500
    has_coapplicant = np.random.binomial(1, 0.45, size=n_samples)
    coapplicant_income = np.where(
        has_coapplicant == 1,
        np.random.lognormal(mean=7.7, sigma=0.7, size=n_samples).astype(int),
        0
    )
    coapplicant_income = np.clip(coapplicant_income, 0, 40000)
    
    # 8. Total Income
    total_income = applicant_income + coapplicant_income
    
    # 9. LoanAmount (in thousands): depends on Total Income with noise
    loan_amount = (total_income * np.random.uniform(0.015, 0.035, size=n_samples) + np.random.normal(30, 20, size=n_samples)).astype(int)
    loan_amount = np.clip(loan_amount, 15, 700)
    
    # 10. Loan_Amount_Term (in months): 360 (85%), 180 (7%), 480 (3%), 300 (3%), 120 (2%)
    loan_term = np.random.choice([120, 180, 240, 300, 360, 480], size=n_samples, p=[0.02, 0.07, 0.03, 0.03, 0.82, 0.03])
    
    # 11. Credit_History: 1.0 (84%), 0.0 (16%)
    credit_history = np.random.choice([1.0, 0.0], size=n_samples, p=[0.84, 0.16])
    
    # 12. Property_Area: Semiurban (38%), Urban (33%), Rural (29%)
    property_area = np.random.choice(['Semiurban', 'Urban', 'Rural'], size=n_samples, p=[0.38, 0.33, 0.29])
    
    # Target Variable Simulation (Realistic Loan Approval Logic)
    loan_to_income = (loan_amount * 1000) / (total_income * (loan_term / 12) + 1e-5)
    monthly_debt = (loan_amount * 1000) / loan_term
    monthly_income = total_income / 12
    dti_monthly = monthly_debt / (monthly_income + 1e-5)
    
    logit = (
        3.2 * (credit_history - 0.5) -
        2.5 * np.maximum(0, dti_monthly - 0.4) +
        0.5 * (education == 'Graduate') +
        0.4 * (property_area == 'Semiurban') -
        0.3 * (property_area == 'Rural') +
        0.3 * (married == 'Yes') -
        0.4 * (loan_amount > 400) +
        0.3 * (total_income > 8000) -
        0.5 * (dti_monthly > 0.6) +
        np.random.normal(0, 0.65, size=n_samples)
    )
    
    prob_approved = 1 / (1 + np.exp(-logit))
    loan_status = np.where(prob_approved >= 0.50, 'Y', 'N')
    
    # Introduce realistic missing values (~2-4%)
    def inject_missing(arr, rate=0.03, fill_val=np.nan):
        arr = arr.astype(object)
        mask = np.random.rand(len(arr)) < rate
        arr[mask] = fill_val
        return arr
    
    df = pd.DataFrame({
        'Loan_ID': [f'LP{i:05d}' for i in range(1, n_samples + 1)],
        'Gender': inject_missing(gender, rate=0.02),
        'Married': inject_missing(married, rate=0.015),
        'Dependents': inject_missing(dependents, rate=0.025),
        'Education': education,
        'Self_Employed': inject_missing(self_employed, rate=0.03),
        'ApplicantIncome': applicant_income,
        'CoapplicantIncome': coapplicant_income,
        'LoanAmount': inject_missing(loan_amount, rate=0.03, fill_val=np.nan),
        'Loan_Amount_Term': inject_missing(loan_term, rate=0.02, fill_val=np.nan),
        'Credit_History': inject_missing(credit_history, rate=0.05, fill_val=np.nan),
        'Property_Area': property_area,
        'Loan_Status': loan_status
    })
    
    os.makedirs('data/raw', exist_ok=True)
    out_path = 'data/raw/loan_data.csv'
    df.to_csv(out_path, index=False)
    print(f"Dataset generated with {len(df)} rows at {out_path}")
    print(f"Approval Distribution:\n{df['Loan_Status'].value_counts(normalize=True)}")
    return df

if __name__ == '__main__':
    generate_loan_dataset()
