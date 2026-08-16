import numpy as np
import pandas as pd
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, confusion_matrix, classification_report
)

def evaluate_classifier(model, X_test, y_test) -> dict:
    """
    Evaluates a trained classifier on test data and returns detailed metrics.
    """
    y_pred = model.predict(X_test)
    
    if hasattr(model, "predict_proba"):
        y_prob = model.predict_proba(X_test)[:, 1]
    else:
        y_prob = y_pred

    acc = float(accuracy_score(y_test, y_pred))
    prec = float(precision_score(y_test, y_pred, pos_label='Y', zero_division=0))
    rec = float(recall_score(y_test, y_pred, pos_label='Y', zero_division=0))
    f1 = float(f1_score(y_test, y_pred, pos_label='Y', zero_division=0))
    
    try:
        y_test_binary = (y_test == 'Y').astype(int)
        roc_auc = float(roc_auc_score(y_test_binary, y_prob))
    except Exception:
        roc_auc = 0.5

    cm = confusion_matrix(y_test, y_pred, labels=['N', 'Y'])
    
    # Structure Confusion Matrix: [[TN, FP], [FN, TP]]
    tn, fp, fn, tp = int(cm[0, 0]), int(cm[0, 1]), int(cm[1, 0]), int(cm[1, 1])

    report = classification_report(y_test, y_pred, output_dict=True, zero_division=0)

    return {
        'accuracy': round(acc, 4),
        'precision': round(prec, 4),
        'recall': round(rec, 4),
        'f1_score': round(f1, 4),
        'roc_auc': round(roc_auc, 4),
        'confusion_matrix': {
            'tn': tn,
            'fp': fp,
            'fn': fn,
            'tp': tp
        },
        'classification_report': report
    }
