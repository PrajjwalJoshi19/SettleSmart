import os
import pickle
import numpy as np
from sklearn.naive_bayes import GaussianNB

MODELS_DIR = os.path.join(os.path.dirname(__file__), '..', 'models')
os.makedirs(MODELS_DIR, exist_ok=True)

CATEGORY_MAP = {'food': 0, 'travel': 1, 'rent': 2, 'utilities': 3, 'entertainment': 4, 'other': 5}
SPLIT_TYPE_MAP = {'equal': 0, 'percentage': 1, 'exact': 2}
SPLIT_TYPE_REVERSE = {v: k for k, v in SPLIT_TYPE_MAP.items()}

def amount_to_bucket(amount_paise):
    if amount_paise < 10000:
        return 0
    elif amount_paise < 100000:
        return 1
    return 2

def train_recommender(group_id, expenses):
    if len(expenses) < 15:
        return {'success': False, 'reason': 'insufficient_data', 'message': f'Need 15 expenses. Have {len(expenses)}.'}
    split_counts = {}
    for e in expenses:
        st = e.get('splitType', 'equal')
        split_counts[st] = split_counts.get(st, 0) + 1
    qualified = [st for st, count in split_counts.items() if count >= 5]
    if len(qualified) < 2:
        return {'success': False, 'reason': 'insufficient_data', 'message': 'Need 2 split types each used >=5 times.'}
    X, y = [], []
    for e in expenses:
        cat = CATEGORY_MAP.get(e.get('category', 'other'), 5)
        bucket = amount_to_bucket(int(e.get('amountPaise', 0)))
        members = int(e.get('memberCount', 2))
        split = SPLIT_TYPE_MAP.get(e.get('splitType', 'equal'), 0)
        X.append([cat, bucket, members])
        y.append(split)
    X = np.array(X, dtype=float)
    y = np.array(y)
    model = GaussianNB()
    model.fit(X, y)
    model_path = os.path.join(MODELS_DIR, f'recommender_{group_id}.pkl')
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)
    return {'success': True, 'trained_on': len(expenses), 'split_distribution': split_counts}

def recommend_split(group_id, category, amount_paise, member_count):
    model_path = os.path.join(MODELS_DIR, f'recommender_{group_id}.pkl')
    if not os.path.exists(model_path):
        return {'recommendation': None, 'reason': 'no_model_trained'}
    with open(model_path, 'rb') as f:
        model = pickle.load(f)
    cat = CATEGORY_MAP.get(category, 5)
    bucket = amount_to_bucket(amount_paise)
    X = np.array([[cat, bucket, member_count]], dtype=float)
    prediction = int(model.predict(X)[0])
    probabilities = model.predict_proba(X)[0]
    classes = list(model.classes_)
    confidence = float(probabilities[classes.index(prediction)]) * 100 if prediction in classes else 0.0
    recommended = SPLIT_TYPE_REVERSE.get(prediction, 'equal')
    return {'recommendation': recommended, 'confidence': round(confidence, 1), 'reason': 'model_prediction'}
