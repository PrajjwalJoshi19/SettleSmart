import os
import pickle
import numpy as np
from sklearn.ensemble import IsolationForest

MODELS_DIR = os.path.join(os.path.dirname(__file__), '..', 'models')
os.makedirs(MODELS_DIR, exist_ok=True)
MIN_EXPENSES = 5  # Need at least 5 expenses per category for anomaly detection to be statistically meaningful

def train_anomaly_detector(group_id, category, expenses):
    if len(expenses) < MIN_EXPENSES:
        return {'success': False, 'reason': 'insufficient_data', 'message': f'Need {MIN_EXPENSES} expenses in category. Have {len(expenses)}.'}
    X = np.array([[int(e.get('amountPaise', 0)), int(e.get('memberCount', 2))] for e in expenses], dtype=float)
    model = IsolationForest(n_estimators=100, contamination=0.05, random_state=42)
    model.fit(X)
    model_path = os.path.join(MODELS_DIR, f'anomaly_{group_id}_{category}.pkl')
    with open(model_path, 'wb') as f:
        pickle.dump({'model': model, 'trained_on': len(expenses)}, f)
    return {'success': True, 'trained_on': len(expenses)}

def check_anomaly(group_id, category, amount_paise, member_count, historical_expenses):
    if len(historical_expenses) < MIN_EXPENSES:
        return {'is_anomaly': False, 'reason': 'insufficient_data'}
    model_path = os.path.join(MODELS_DIR, f'anomaly_{group_id}_{category}.pkl')
    if not os.path.exists(model_path):
        result = train_anomaly_detector(group_id, category, historical_expenses)
        if not result['success']:
            return {'is_anomaly': False, 'reason': 'insufficient_data'}
    try:
        with open(model_path, 'rb') as f:
            saved = pickle.load(f)
        model = saved['model']
    except Exception:
        return {'is_anomaly': False, 'reason': 'model_load_error'}
    X_new = np.array([[amount_paise, member_count]], dtype=float)
    prediction = model.predict(X_new)[0]
    score = float(model.decision_function(X_new)[0])
    is_anomaly = bool(prediction == -1)
    if is_anomaly:
        amounts = [int(e.get('amountPaise', 0)) for e in historical_expenses]
        avg_amount = int(np.mean(amounts))
        severity = 'high' if amount_paise > avg_amount * 3 else 'medium'
        return {'is_anomaly': True, 'severity': severity, 'anomaly_score': round(score, 4), 'group_average_paise': avg_amount, 'reason': 'statistical_outlier'}
    return {'is_anomaly': False, 'anomaly_score': round(score, 4)}
