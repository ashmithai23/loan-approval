import pandas as pd
import numpy as np
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from ml.feature_engineering import FeatureEngineer

# Define exact feature categories
CATEGORICAL_FEATURES = [
    'Gender',
    'Married',
    'Dependents',
    'Education',
    'Self_Employed',
    'Property_Area'
]

NUMERICAL_FEATURES = [
    'ApplicantIncome',
    'CoapplicantIncome',
    'LoanAmount',
    'Loan_Amount_Term',
    'Credit_History',
    'Total_Income',
    'Loan_To_Income_Ratio',
    'Monthly_Payment',
    'Monthly_Income',
    'DTI_Ratio',
    'Dependents_Num',
    'Income_Per_Dependent'
]

def build_preprocessing_pipeline() -> Pipeline:
    """
    Builds an end-to-end preprocessing pipeline:
    1. Custom Feature Engineering
    2. ColumnTransformer (Numeric scaling & imputation, Categorical OHE & imputation)
    """
    numeric_transformer = Pipeline(steps=[
        ('imputer', SimpleImputer(strategy='median')),
        ('scaler', StandardScaler())
    ])

    categorical_transformer = Pipeline(steps=[
        ('imputer', SimpleImputer(strategy='most_frequent')),
        ('onehot', OneHotEncoder(handle_unknown='ignore', sparse_output=False))
    ])

    preprocessor = ColumnTransformer(
        transformers=[
            ('num', numeric_transformer, NUMERICAL_FEATURES),
            ('cat', categorical_transformer, CATEGORICAL_FEATURES)
        ]
    )

    full_pipeline = Pipeline(steps=[
        ('feature_engineer', FeatureEngineer()),
        ('preprocessor', preprocessor)
    ])

    return full_pipeline

def get_feature_names(fitted_pipeline) -> list:
    """
    Retrieves the transformed feature names from a fitted full pipeline.
    """
    column_transformer = fitted_pipeline.named_steps['preprocessor']
    
    # Numeric feature names
    num_names = NUMERICAL_FEATURES.copy()
    
    # Categorical feature names after OneHotEncoder
    cat_encoder = column_transformer.named_transformers_['cat'].named_steps['onehot']
    cat_names = list(cat_encoder.get_feature_names_out(CATEGORICAL_FEATURES))
    
    return num_names + cat_names
