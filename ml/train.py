import os
import json
import joblib
import pandas as pd
import numpy as np

from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.svm import SVC
from xgboost import XGBClassifier

import sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from ml.preprocessing import build_preprocessing_pipeline, get_feature_names
from ml.evaluate import evaluate_classifier

def train_and_evaluate_models(data_path='data/raw/loan_data.csv', output_dir='models'):
    print("=" * 60)
    print("STARTING LOAN APPROVAL MACHINE LEARNING TRAINING PIPELINE")
    print("=" * 60)
    
    if not os.path.exists(data_path):
        raise FileNotFoundError(f"Raw dataset not found at {data_path}. Run ml/data_generator.py first.")
        
    df = pd.read_csv(data_path)
    print(f"Loaded dataset: {df.shape[0]} rows, {df.shape[1]} columns.")
    
    # Target variable
    X = df.drop(columns=['Loan_ID', 'Loan_Status'])
    y = df['Loan_Status']
    
    # Train / Test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )
    print(f"Train split: {len(X_train)} records | Test split: {len(X_test)} records.")
    
    # Build preprocessing pipeline
    pipeline = build_preprocessing_pipeline()
    
    # Fit preprocessing pipeline ONLY on training data
    print("Fitting preprocessing pipeline on X_train...")
    X_train_trans = pipeline.fit_transform(X_train)
    X_test_trans = pipeline.transform(X_test)
    
    feature_names = get_feature_names(pipeline)
    print(f"Engineered & Transformed Features ({len(feature_names)} features):")
    print(feature_names[:10], "... and more.")
    
    # Convert y to binary for algorithms requiring numerical target (e.g. XGBoost)
    y_train_num = (y_train == 'Y').astype(int)
    y_test_num = (y_test == 'Y').astype(int)
    
    # Define models dictionary
    models = {
        'Logistic Regression': LogisticRegression(max_iter=1000, random_state=42),
        'Decision Tree': DecisionTreeClassifier(max_depth=5, random_state=42),
        'Random Forest': RandomForestClassifier(n_estimators=150, max_depth=8, random_state=42),
        'Gradient Boosting': GradientBoostingClassifier(n_estimators=120, learning_rate=0.08, max_depth=4, random_state=42),
        'XGBoost': XGBClassifier(n_estimators=100, learning_rate=0.08, max_depth=4, eval_metric='logloss', random_state=42),
        'Support Vector Machine': SVC(probability=True, kernel='rbf', C=1.0, random_state=42)
    }
    
    results = {}
    best_score = -1.0
    best_model_name = None
    best_model_obj = None
    
    kfold = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

    for name, model in models.items():
        print(f"\nTraining model: {name}...")
        
        # Fit model
        if name == 'XGBoost':
            model.fit(X_train_trans, y_train_num)
            cv_scores = cross_val_score(model, X_train_trans, y_train_num, cv=kfold, scoring='roc_auc')
            # Evaluate using custom helper (wrapper to map string predictions)
            class XGBWrapper:
                def __init__(self, m):
                    self.m = m
                def predict(self, X):
                    preds = self.m.predict(X)
                    return np.where(preds == 1, 'Y', 'N')
                def predict_proba(self, X):
                    return self.m.predict_proba(X)
            
            wrapped_xgb = XGBWrapper(model)
            eval_metrics = evaluate_classifier(wrapped_xgb, X_test_trans, y_test)
            fitted_model_to_save = wrapped_xgb
        else:
            model.fit(X_train_trans, y_train)
            cv_scores = cross_val_score(model, X_train_trans, y_train, cv=kfold, scoring='roc_auc')
            eval_metrics = evaluate_classifier(model, X_test_trans, y_test)
            fitted_model_to_save = model

        eval_metrics['cv_roc_auc_mean'] = round(float(cv_scores.mean()), 4)
        eval_metrics['cv_roc_auc_std'] = round(float(cv_scores.std()), 4)
        
        results[name] = eval_metrics
        
        print(f"  Accuracy : {eval_metrics['accuracy']:.4f} | Precision: {eval_metrics['precision']:.4f} | Recall: {eval_metrics['recall']:.4f}")
        print(f"  F1 Score : {eval_metrics['f1_score']:.4f} | ROC-AUC: {eval_metrics['roc_auc']:.4f} | CV ROC-AUC: {eval_metrics['cv_roc_auc_mean']:.4f}")
        
        # Combined score for model selection (ROC-AUC primary, F1 secondary)
        composite_score = eval_metrics['roc_auc'] * 0.6 + eval_metrics['f1_score'] * 0.4
        if composite_score > best_score:
            best_score = composite_score
            best_model_name = name
            best_model_obj = fitted_model_to_save
            
    print("\n" + "=" * 60)
    print(f"BEST MODEL SELECTED: {best_model_name} (Composite Score: {best_score:.4f})")
    print("=" * 60)
    
    # Save artifacts
    os.makedirs(output_dir, exist_ok=True)
    
    model_save_path = os.path.join(output_dir, 'loan_approval_model.pkl')
    pipeline_save_path = os.path.join(output_dir, 'preprocessing_pipeline.pkl')
    metrics_save_path = os.path.join(output_dir, 'metrics.json')
    
    joblib.dump(best_model_obj, model_save_path)
    joblib.dump(pipeline, pipeline_save_path)
    
    metadata = {
        'best_model': best_model_name,
        'model_version': '1.0',
        'training_date': pd.Timestamp.now().strftime('%Y-%m-%d %H:%M:%S'),
        'dataset_name': 'Loan Approval Prediction Dataset',
        'dataset_size': len(df),
        'features_count': len(feature_names),
        'feature_names': feature_names,
        'results': results
    }
    
    with open(metrics_save_path, 'w') as f:
        json.dump(metadata, f, indent=2)
        
    print(f"Saved best model to {model_save_path}")
    print(f"Saved preprocessing pipeline to {pipeline_save_path}")
    print(f"Saved evaluation metrics to {metrics_save_path}")
    
    # Save processed dataframe for EDA/Analytics API
    processed_df = pd.DataFrame(X_train_trans, columns=feature_names)
    processed_df['Loan_Status'] = y_train.values
    os.makedirs('data/processed', exist_ok=True)
    processed_df.to_csv('data/processed/processed_data.csv', index=False)
    print("Saved processed training data to data/processed/processed_data.csv")

if __name__ == '__main__':
    train_and_evaluate_models()
